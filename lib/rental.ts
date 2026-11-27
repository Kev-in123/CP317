// Reservation rules and staff reports. Pure functions (no files, no server code),
// so the same logic is used by the server actions and by the automated tests.

import type { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";
import type { User } from "./auth";

// Everything saved in data/db.json. (users is optional here so the rule functions can be tested without it.)
export type Data = { vehicles: Vehicle[]; reservations: Reservation[]; users?: User[] };

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export function countDays(start: string, end: string): number {
    return Math.round((new Date(end).getTime() - new Date(start).getTime()) / MS_PER_DAY);
}

// Two date ranges overlap when each one starts before the other ends.
// The return day is free again, so Dec 20-27 and Dec 27-30 do not overlap.
export function datesOverlap(start1: string, end1: string, start2: string, end2: string): boolean {
    return start1 < end2 && start2 < end1;
}

export function isVehicleAvailable(data: Data, vehicleId: number, start: string, end: string): boolean {
    return !data.reservations.some(r =>
        r.vehicleId === vehicleId && r.status === "Confirmed" && datesOverlap(start, end, r.start, r.end));
}

// RES-1: book a car.
export function createReservation(data: Data, email: string, vehicleId: number, start: string, end: string, today: string) {
    if (!email) return { ok: false as const, error: "Please log in first." };
    if (!start || !end) return { ok: false as const, error: "Please choose both a start and an end date." };
    if (start < today) return { ok: false as const, error: "The start date cannot be in the past." };
    if (end <= start) return { ok: false as const, error: "The end date must be after the start date." };

    const vehicle = data.vehicles.find(v => v.id === vehicleId && v.availability);
    if (!vehicle) return { ok: false as const, error: "This vehicle is not available." };

    if (!isVehicleAvailable(data, vehicleId, start, end)) {
        return { ok: false as const, error: "Sorry, this vehicle is already booked for those dates." };
    }

    const highestId = data.reservations.reduce((max, r) => Math.max(max, r.id), 100);
    const reservation: Reservation = {
        id: highestId + 1,
        vehicleId,
        userEmail: email,
        start,
        end,
        total: countDays(start, end) * vehicle.rate,
        status: "Confirmed",
    };
    data.reservations.push(reservation);
    return { ok: true as const, reservation };
}

// RES-2: cancel. Only the customer's own confirmed booking, before the start date.
// The record is kept as "Cancelled" so it stays in rental history and reports.
export function cancelReservation(data: Data, email: string, reservationId: number, today: string) {
    const r = data.reservations.find(x => x.id === reservationId);
    if (!r || r.userEmail !== email) return { ok: false as const, error: "Reservation not found." };
    if (r.status !== "Confirmed") return { ok: false as const, error: "This reservation is already cancelled." };
    if (r.start <= today) return { ok: false as const, error: "Reservations can only be cancelled before the start date." };
    r.status = "Cancelled";
    return { ok: true as const };
}

// REP-1: daily summary for one date.
// - reservations / cancellations: bookings whose pickup date is that day
// - active rentals: confirmed bookings where the car is out that day (pickup <= date < return)
// - revenue: daily rate of every active rental that day
export function dailySummary(data: Data, date: string) {
    const confirmed = data.reservations.filter(r => r.status === "Confirmed");
    const active = confirmed.filter(r => r.start <= date && date < r.end);
    const rate = (r: Reservation) => {
        const days = countDays(r.start, r.end);
        return days > 0 ? r.total / days : 0;
    };
    return {
        reservations: confirmed.filter(r => r.start === date).length,
        activeRentals: active.length,
        cancellations: data.reservations.filter(r => r.status === "Cancelled" && r.start === date).length,
        revenue: active.reduce((sum, r) => sum + rate(r), 0),
    };
}

// REP-2: confirmed rentals per vehicle type that overlap the period (both dates included).
export function utilizationReport(data: Data, start: string, end: string, categories: readonly string[]) {
    const counts: Record<string, number> = Object.fromEntries(categories.map(c => [c, 0]));
    for (const r of data.reservations) {
        if (r.status !== "Confirmed") continue;
        if (!(r.start <= end && r.end > start)) continue;
        const v = data.vehicles.find(x => x.id === r.vehicleId);
        if (v && v.category in counts) counts[v.category] += 1;
    }
    return categories.map(c => ({ type: c, rentals: counts[c] }));
}
