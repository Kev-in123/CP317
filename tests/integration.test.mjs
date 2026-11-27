// Automated tests for the shared rules used by both the customer and staff sides.
// Run with:  npm test
import { test } from "node:test";
import assert from "node:assert/strict";
import { createReservation, cancelReservation, dailySummary, utilizationReport, isVehicleAvailable } from "../lib/rental.ts";
import { addVehicle, updateVehicle, setVehicleAvailability, CATEGORIES } from "../lib/vehicles.ts";
import { checkLogin, hashPassword } from "../lib/auth.ts";
import { seedUsers as users } from "../lib/store.ts";

const TODAY = "2026-11-27";
const CUSTOMER = "JohnCustomer@gmail.com";
const OTHER = "Other@gmail.com";

function freshData() {
  return {
    vehicles: [
      { id: 1, make: "Toyota", model: "Corolla", category: "Sedan", rate: 80, availability: true },
      { id: 2, make: "Ford", model: "Escape", category: "SUV", rate: 90, availability: true },
      { id: 3, make: "Ram", model: "1500", category: "Truck", rate: 100, availability: false },
    ],
    reservations: [],
  };
}

// ---------- AUTH-1 ----------
test("AUTH-1 customer login returns customer role", () => {
  assert.deepEqual(checkLogin(users, "johncustomer@gmail.com ", "Password123"), { ok: true, email: CUSTOMER, role: "customer" });
});
test("AUTH-1 staff login returns staff role", () => {
  assert.equal(checkLogin(users, "JohnStaff@gmail.com", "Staff123").role, "staff");
});
test("AUTH-1 wrong password and unknown email give the same error", () => {
  const a = checkLogin(users, CUSTOMER, "nope");
  const b = checkLogin(users, "nobody@gmail.com", "nope");
  assert.equal(a.ok, false);
  assert.equal(a.error, b.error);
});

test("AUTH-1 passwords are stored hashed, not as plain text", () => {
  for (const u of users) assert.ok(!("password" in u) && /^[0-9a-f]{32}:[0-9a-f]{64}$/.test(u.passwordHash));
  const h1 = hashPassword("Secret1"), h2 = hashPassword("Secret1");
  assert.notEqual(h1, h2, "random salt each time");
  assert.equal(checkLogin([{ email: "a@b.com", passwordHash: h1, role: "customer" }], "a@b.com", "Secret1").ok, true);
});

// ---------- ADM-2 ----------
test("ADM-2 add vehicle with valid data", () => {
  const d = freshData();
  const r = addVehicle(d.vehicles, { make: " Honda ", model: "CR-V", category: "SUV", rate: "95" });
  assert.equal(r.ok, true);
  assert.deepEqual(r.vehicle, { id: 4, make: "Honda", model: "CR-V", category: "SUV", rate: 95, availability: true });
});
test("ADM-2 add vehicle rejects missing make, bad rate and bad type", () => {
  const d = freshData();
  assert.equal(addVehicle(d.vehicles, { make: "", model: "X", category: "SUV", rate: 50 }).ok, false);
  assert.equal(addVehicle(d.vehicles, { make: "A", model: "X", category: "SUV", rate: 0 }).ok, false);
  assert.equal(addVehicle(d.vehicles, { make: "A", model: "X", category: "SUV", rate: "abc" }).ok, false);
  assert.equal(addVehicle(d.vehicles, { make: "A", model: "X", category: "TRUCK", rate: 50 }).ok, false);
  assert.equal(d.vehicles.length, 3);
});
test("ADM-2 edit vehicle keeps make and model separate", () => {
  const d = freshData();
  updateVehicle(d.vehicles, 1, { make: "Toyota", model: "Camry", category: "Sedan", rate: 85, availability: true });
  assert.equal(d.vehicles[0].model, "Camry");
  assert.equal(d.vehicles[0].make, "Toyota");
  assert.equal(d.vehicles[0].rate, 85);
});
test("Integration: car added by staff can be booked by a customer", () => {
  const d = freshData();
  const added = addVehicle(d.vehicles, { make: "Honda", model: "CR-V", category: "SUV", rate: 95 });
  const r = createReservation(d, CUSTOMER, added.vehicle.id, "2026-12-01", "2026-12-03", TODAY);
  assert.equal(r.ok, true);
  assert.equal(r.reservation.total, 190);
});
test("Integration: car removed by staff can't be booked", () => {
  const d = freshData();
  setVehicleAvailability(d.vehicles, 1, false);
  assert.equal(createReservation(d, CUSTOMER, 1, "2026-12-01", "2026-12-03", TODAY).ok, false);
});

// ---------- RES-1 / RES-2 ----------
test("RES-1 booking blocks overlapping dates for other customers", () => {
  const d = freshData();
  assert.equal(createReservation(d, CUSTOMER, 2, "2026-12-20", "2026-12-27", TODAY).ok, true);
  assert.equal(createReservation(d, OTHER, 2, "2026-12-25", "2026-12-28", TODAY).ok, false);
  assert.equal(createReservation(d, OTHER, 2, "2026-12-27", "2026-12-30", TODAY).ok, true, "return day is free");
});
test("RES-1 rejects past dates, end before start and inactive cars", () => {
  const d = freshData();
  assert.equal(createReservation(d, CUSTOMER, 1, "2026-11-01", "2026-11-03", TODAY).ok, false);
  assert.equal(createReservation(d, CUSTOMER, 1, "2026-12-05", "2026-12-05", TODAY).ok, false);
  assert.equal(createReservation(d, CUSTOMER, 3, "2026-12-05", "2026-12-07", TODAY).ok, false);
  assert.equal(createReservation(d, "", 1, "2026-12-05", "2026-12-07", TODAY).ok, false);
});
test("RES-2 cancel frees the car; other customers and repeats are rejected", () => {
  const d = freshData();
  const { reservation } = createReservation(d, CUSTOMER, 2, "2026-12-20", "2026-12-27", TODAY);
  assert.equal(cancelReservation(d, OTHER, reservation.id, TODAY).ok, false);
  assert.equal(cancelReservation(d, CUSTOMER, reservation.id, TODAY).ok, true);
  assert.equal(cancelReservation(d, CUSTOMER, reservation.id, TODAY).ok, false);
  assert.equal(isVehicleAvailable(d, 2, "2026-12-20", "2026-12-27"), true);
  assert.equal(d.reservations[0].status, "Cancelled", "kept for history");
});
test("RES-2 can't cancel on or after the start date", () => {
  const d = freshData();
  const { reservation } = createReservation(d, CUSTOMER, 1, TODAY, "2026-11-30", TODAY);
  assert.equal(cancelReservation(d, CUSTOMER, reservation.id, TODAY).ok, false);
});

// ---------- REP-1 / REP-2 (reports see customer bookings) ----------
test("REP-1 daily summary counts customer bookings, active rentals, cancellations and revenue", () => {
  const d = freshData();
  createReservation(d, CUSTOMER, 2, "2026-12-20", "2026-12-27", TODAY);        // SUV $90/day
  createReservation(d, OTHER, 1, "2026-12-18", "2026-12-22", TODAY);           // Sedan $80/day
  const c = createReservation(d, OTHER, 1, "2026-12-22", "2026-12-24", TODAY);
  cancelReservation(d, OTHER, c.reservation.id, TODAY);
  assert.deepEqual(dailySummary(d, "2026-12-20"), { reservations: 1, activeRentals: 2, cancellations: 0, revenue: 170 });
  assert.deepEqual(dailySummary(d, "2026-12-22"), { reservations: 0, activeRentals: 1, cancellations: 1, revenue: 90 });
});
test("REP-1 empty day gives zeros", () => {
  assert.deepEqual(dailySummary(freshData(), "2026-12-01"), { reservations: 0, activeRentals: 0, cancellations: 0, revenue: 0 });
});
test("REP-2 utilization groups confirmed rentals by type and ignores cancelled", () => {
  const d = freshData();
  createReservation(d, CUSTOMER, 2, "2026-12-20", "2026-12-27", TODAY);
  createReservation(d, OTHER, 2, "2026-12-01", "2026-12-03", TODAY);
  const c = createReservation(d, OTHER, 1, "2026-12-10", "2026-12-12", TODAY);
  cancelReservation(d, OTHER, c.reservation.id, TODAY);
  createReservation(d, OTHER, 1, "2027-01-05", "2027-01-07", TODAY);           // outside period
  assert.deepEqual(utilizationReport(d, "2026-12-01", "2026-12-31", CATEGORIES),
    [{ type: "Sedan", rentals: 0 }, { type: "SUV", rentals: 2 }, { type: "Truck", rentals: 0 }]);
});
