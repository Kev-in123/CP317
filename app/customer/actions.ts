"use server";
// app/customer/actions.ts - server actions for the CUSTOMER pages (Tyler).
//
// They use the logged-in customer from the session cookie (not an email sent by the page),
// and read/write the same data as the staff pages (lib/db.ts), so a booking shows up
// in staff Review Reservations and the reports, and a car staff deactivate disappears from search.
// The customer pages don't call these directly - they go through app/customer/data.ts.

import { loadDb, updateDb, todayToronto } from "@/lib/db";
import { requireRole } from "@/lib/session";
import { createReservation, cancelReservation } from "@/lib/rental";
import type { Vehicle } from "@/lib/vehicles";
import type { Reservation } from "@/lib/booking";

export type CustomerReservation = Reservation;

// One row on the My Reservations page = the reservation + the car's name.
export type RentalRow = CustomerReservation & {
    vehicleName: string;
    category: string;
};

// Vehicles: customers never see inactive cars.
export async function getActiveVehiclesAction(): Promise<Vehicle[]> {
    await requireRole("customer");
    return (await loadDb()).vehicles.filter(v => v.availability);
}

// RES-3: this customer's reservations only.
export async function getMyRentalsAction(): Promise<RentalRow[]> {
    const user = await requireRole("customer");
    const data = await loadDb();
    return data.reservations
        .filter(r => r.userEmail === user.email)
        .map(r => {
            const vehicle = data.vehicles.find(v => v.id === r.vehicleId);   // includes inactive cars, for old rentals
            return {
                ...r,
                vehicleName: vehicle ? vehicle.make + " " + vehicle.model : "Unknown vehicle",
                category: vehicle ? vehicle.category : "",
            };
        });
}

// RES-2: cancel (own, confirmed, before the start date). Kept as "Cancelled" for history.
export async function cancelReservationAction(reservationId: number) {
    const user = await requireRole("customer");
    return updateDb(data => cancelReservation(data, user.email, reservationId, todayToronto()));
}

// RES-1: book a car. Checked on the server, so two customers can't book the same dates.
export async function createReservationAction(vehicleId: number, start: string, end: string) {
    const user = await requireRole("customer");
    return updateDb(data => createReservation(data, user.email, vehicleId, start, end, todayToronto()));
}
