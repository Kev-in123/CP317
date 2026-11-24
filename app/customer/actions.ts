"use server";
// app/customer/actions.ts - server actions for the CUSTOMER pages (Tyler).
//
// These run on the server and read/write the same shared data as the staff pages (lib/store.ts),
// so a car staff deactivate disappears from customer search, and a customer's booking
// goes into the same reservations list staff will review.
// The customer pages don't call these directly - they go through app/customer/data.ts.

import { vehicles, reservations } from "@/lib/store";
import type { Vehicle } from "@/lib/vehicles";
import type { Reservation } from "@/lib/booking";

// What the customer pages need on top of Kanav's Reservation type.
// TODO(backend): if Kanav adds id, userEmail and total to lib/booking.ts, this can just be `Reservation`.
export type CustomerReservation = Reservation & {
    id: number;
    userEmail: string;
    total: number;
};

// Today's date in Toronto as 'YYYY-MM-DD' (the server may be in another time zone).
function todayString(): string {
    return new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
}

// Number of days between two dates, used for the price.
function countDays(start: string, end: string): number {
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((new Date(end).getTime() - new Date(start).getTime()) / msPerDay);
}

// Two date ranges overlap when each one starts before the other ends.
function datesOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    return start1 < end2 && start2 < end1;
}

// The reservations list, with an id on every entry (older entries in store.ts don't have one yet).
function allReservations(): CustomerReservation[] {
    const list = reservations as CustomerReservation[];
    let highestId = 100;
    for (const r of list) {
        if (r.id > highestId) highestId = r.id;
    }
    for (const r of list) {
        if (!r.id) {
            highestId = highestId + 1;
            r.id = highestId;
        }
    }
    return list;
}

// Vehicles

export async function getActiveVehiclesAction(): Promise<Vehicle[]> {
    return vehicles.filter(v => v.availability);   // customers never see inactive cars
}

// Reservations

// One row on the My Reservations page = the reservation + the car's name.
export type RentalRow = CustomerReservation & {
    vehicleName: string;
    category: string;
};

// RES-3: this customer's reservations only (other customers' rentals arent seen).
export async function getMyRentalsAction(email: string): Promise<RentalRow[]> {
    const mine = allReservations().filter(r => r.userEmail === email);
    return mine.map(r => {
        const vehicle = vehicles.find(v => v.id === r.vehicleId);   // includes inactive cars, for old rentals
        return {
            ...r,
            vehicleName: vehicle ? vehicle.make + " " + vehicle.model : "Unknown vehicle",
            category: vehicle ? vehicle.category : "",
        };
    });
}

// RES-2: cancel a reservation. Only the customer's own, confirmed booking, before the start date.
// The booking is kept with status "Cancelled" (not deleted) so it still shows in rental history,
// and the car becomes available again because only "Confirmed" bookings block dates.
export async function cancelReservationAction(email: string, reservationId: number) {
    const reservation = allReservations().find(r => r.id === reservationId);

    if (!reservation || reservation.userEmail !== email) {
        return { ok: false as const, error: "Reservation not found." };
    }
    if (reservation.status !== "Confirmed") {
        return { ok: false as const, error: "This reservation is already cancelled." };
    }
    if (reservation.start <= todayString()) {
        return { ok: false as const, error: "Reservations can only be cancelled before the start date." };
    }

    reservation.status = "Cancelled";
    return { ok: true as const };
}

// RES-1: book a car. Checked here on the server, so two customers can't book the same dates.
export async function createReservationAction(email: string, vehicleId: number, start: string, end: string) {
    if (!email) {
        return { ok: false as const, error: "Please log in first." };
    }
    if (!start || !end) {
        return { ok: false as const, error: "Please choose both a start and an end date." };
    }
    if (start < todayString()) {
        return { ok: false as const, error: "The start date cannot be in the past." };
    }
    if (end <= start) {
        return { ok: false as const, error: "The end date must be after the start date." };
    }

    const vehicle = vehicles.find(v => v.id === vehicleId && v.availability);
    if (!vehicle) {
        return { ok: false as const, error: "This vehicle is not available." };
    }

    // Is this car already booked for any of those days?
    const list = allReservations();
    for (const r of list) {
        if (r.vehicleId === vehicleId && r.status === "Confirmed" && datesOverlap(start, end, r.start, r.end)) {
            return { ok: false as const, error: "Sorry, this vehicle is already booked for those dates." };
        }
    }

    let highestId = 100;
    for (const r of list) {
        if (r.id > highestId) highestId = r.id;
    }
    const reservation: CustomerReservation = {
        id: highestId + 1,
        vehicleId: vehicleId,
        userEmail: email,
        start: start,
        end: end,
        total: countDays(start, end) * vehicle.rate,
        status: "Confirmed",
    };
    reservations.push(reservation);
    return { ok: true as const, reservation: reservation };
}