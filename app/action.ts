'use server';
// Server actions for the STAFF pages. Every one checks the user is logged in as staff,
// and reads/writes the same data as the customer pages (lib/db.ts).

import { loadDb, updateDb, todayToronto } from '@/lib/db';
import { requireRole } from '@/lib/session';
import { CATEGORIES, addVehicle, updateVehicle, setVehicleAvailability, type Vehicle } from '@/lib/vehicles';
import { dailySummary, utilizationReport } from '@/lib/rental';
import type { Reservation } from '@/lib/booking';
import type { VehicleFields } from '@/lib/staff';

// ---------- Vehicles (ADM-2) ----------

export async function getAllVehiclesAction(): Promise<Vehicle[]> {
    await requireRole('staff');
    return (await loadDb()).vehicles;
}

export async function getVehicleAction(id: number): Promise<Vehicle | null> {
    await requireRole('staff');
    return (await loadDb()).vehicles.find(v => v.id === id) ?? null;
}

export async function addVehicleAction(f: VehicleFields) {
    await requireRole('staff');
    return updateDb(data => addVehicle(data.vehicles, f));
}

export async function updateVehicleAction(id: number, f: VehicleFields) {
    await requireRole('staff');
    return updateDb(data => updateVehicle(data.vehicles, id, f));
}

// "Remove" hides the car from customers (inactive). It can be brought back from Edit Vehicle.
export async function removeVehicleAction(id: number) {
    await requireRole('staff');
    return updateDb(data => setVehicleAvailability(data.vehicles, id, false));
}

// Number of upcoming/current confirmed bookings for a car (warning on the Remove page).
export async function currentBookingCountAction(vehicleId: number): Promise<number> {
    await requireRole('staff');
    const today = todayToronto();
    return (await loadDb()).reservations
        .filter(r => r.vehicleId === vehicleId && r.status === 'Confirmed' && r.end > today).length;
}

// ---------- Reservations (ADM-1) ----------

export type ReviewRow = Reservation & { vehicleName: string; category: string; rate: number };

// All current (confirmed, not yet returned) reservations from every customer.
export async function getCurrentReservationsAction(): Promise<ReviewRow[]> {
    await requireRole('staff');
    const data = await loadDb();
    const today = todayToronto();
    return data.reservations
        .filter(r => r.status === 'Confirmed' && r.end > today)
        .sort((a, b) => (a.start < b.start ? -1 : 1))
        .map(r => {
            const v = data.vehicles.find(x => x.id === r.vehicleId);
            return {
                ...r,
                vehicleName: v ? v.make + ' ' + v.model : 'Removed vehicle',
                category: v ? v.category : '',
                rate: v ? v.rate : 0,
            };
        });
}

// ---------- Reports (REP-1, REP-2) ----------

export async function todayAction(): Promise<string> {
    return todayToronto();
}

export async function dailySummaryAction(date: string) {
    await requireRole('staff');
    return dailySummary(await loadDb(), date);
}

export async function utilizationReportAction(start: string, end: string) {
    await requireRole('staff');
    return utilizationReport(await loadDb(), start, end, CATEGORIES);
}
