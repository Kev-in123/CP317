// Starting data. lib/db.ts copies this into data/db.json the first time the app runs.
// To reset the demo data, stop the app and delete data/db.json.
import type { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";
import type { User } from "./auth";

export const seedVehicles: Vehicle[] = [
    { id: 1, make: "Toyota", model: "Corolla", category: "Sedan", rate: 80, availability: true },
    { id: 2, make: "Ford", model: "Escape", category: "SUV", rate: 90, availability: true },
    { id: 3, make: "Ram", model: "1500", category: "Truck", rate: 100, availability: false },
];

export const seedReservations: Reservation[] = [
    { id: 101, vehicleId: 2, userEmail: "JohnCustomer@gmail.com", start: "2026-12-20", end: "2026-12-27", total: 630, status: "Confirmed" },
];

// Demo accounts (passwords are stored hashed):
//   staff:    JohnStaff@gmail.com    / Staff123
//   customer: JohnCustomer@gmail.com / Password123
export const seedUsers: User[] = [
    { email: "JohnStaff@gmail.com", role: "staff",
      passwordHash: "1d8c4a53d2c0538915a22988236ede8f:1dc39ee2662bc132c7cc987ae0e29e4cfe2b3197dc44dfbc204981866446fe67" },
    { email: "JohnCustomer@gmail.com", role: "customer",
      passwordHash: "2a341ee2a88f622124aff5d968684e02:2a3f629faf77b8085d9abede6e6db0383075daea547a67258406e78963d16114" },
];
