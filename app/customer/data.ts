// app/customer/data.ts - where the customer pages get their data.
//
// Every customer page calls the functions in this file - never the backend directly.
// page -> data.ts -> actions.ts (server) -> lib/store.ts (shared with staff)


import type { Vehicle as FleetVehicle } from '@/lib/vehicles';
import {
  getActiveVehiclesAction,
  getMyRentalsAction,
  createReservationAction,
  cancelReservationAction,
  type CustomerReservation,
  type RentalRow,
} from './actions';

// Types

// The logged-in customer (never includes the password).
export interface Customer {
  name: string;
  email: string;
}

// Kanav's Vehicle extended
export interface Vehicle extends FleetVehicle {
  year: number;
  seats: number;
  transmission: string;
  fuel: string;
  image: string;        // picture in the public/ folder
}

// A reservation as the customer pages see it (Kanav's Reservation + id, userEmail, total).
export type Reservation = CustomerReservation;

// One row on the My Reservations page (a reservation + the car's name and type).
export type Rental = RentalRow;

// Extra vehicle details
// The team's cars don't have year/seats/transmission/fuel/picture yet remove once these are added to lib/vehicles.ts.

const EXTRA_DETAILS: Record<string, { year: number; seats: number; transmission: string; fuel: string }> = {
  'Toyota Corolla': { year: 2026, seats: 5, transmission: 'Automatic', fuel: 'Gasoline' },
  'Ford Escape':    { year: 2024, seats: 5, transmission: 'Automatic', fuel: 'Gasoline' },
  'Ram 1500':       { year: 2023, seats: 5, transmission: 'Automatic', fuel: 'Gasoline' },
};
const DEFAULT_DETAILS = { year: 2025, seats: 5, transmission: 'Automatic', fuel: 'Gasoline' };

function withDetails(v: FleetVehicle): Vehicle {
  const details = EXTRA_DETAILS[v.make + ' ' + v.model] ?? DEFAULT_DETAILS;
  return { ...v, ...details, image: '/cars/placeholder.svg' };
}

// The logged-in customer

let currentCustomer: Customer | null = {
  name: 'John Customer',
  email: 'JohnCustomer@gmail.com',
};

export async function getCurrentCustomer(): Promise<Customer | null> {
  return currentCustomer;
}

export async function logout(): Promise<void> {
  currentCustomer = null;
}

// Vehicles 
// All bookable cars w the extra details added.
export async function getVehicles(): Promise<Vehicle[]> {
  const fleet = await getActiveVehiclesAction();   // only active cars
  return fleet.map(withDetails);
}
// One car by its id or null if doesnt exist or is inactive
export async function getVehicle(id: number): Promise<Vehicle | null> {
  const all = await getVehicles();
  const vehicle = all.find(v => v.id === id);
  return vehicle ?? null;   // null = no such car (or it's inactive)
}

// Reservations

// RES-3: Gets this customer's bookings and splits them into the two sections of My Reservations.
// current = confirmed bookings whose end date hasn't passed yet (upcoming or in progress)
// history = bookings whose end date has passed, or that were cancelled
export async function getMyRentals(): Promise<{ current: Rental[]; history: Rental[] }> {
  if (!currentCustomer) return { current: [], history: [] };
  const rentals = await getMyRentalsAction(currentCustomer.email);
  const today = todayString();

  const current = rentals.filter(r => r.status === 'Confirmed' && r.end > today);
  const history = rentals.filter(r => r.status === 'Cancelled' || r.end <= today);

  current.sort((a, b) => (a.start < b.start ? -1 : 1));
  history.sort((a, b) => (a.start < b.start ? 1 : -1));
  return { current, history };
}

// The label shown on each reservation card.
export function rentalStatus(r: Rental): string {
  const today = todayString();
  if (r.status === 'Cancelled') return 'Cancelled';
  if (r.end <= today) return 'Completed';
  if (r.start <= today) return 'In progress';
  return 'Upcoming';
}

// RES-2: a booking can be cancelled if it's confirmed and hasn't started yet.
export function canCancel(r: Rental): boolean {
  return r.status === 'Confirmed' && r.start > todayString();
}

export async function cancelReservation(reservationId: number) {
  const email = currentCustomer ? currentCustomer.email : '';
  return cancelReservationAction(email, reservationId);
}

// Tries to book a car (RES-1). The checks run on the server.
// Returns { ok: true, reservation } or { ok: false, error: 'why not' }.
export async function createReservation(vehicleId: number, start: string, end: string) {
  const email = currentCustomer ? currentCustomer.email : '';
  return createReservationAction(email, vehicleId, start, end);
}

// Date helpers

// Today's date on this computer as 'YYYY-MM-DD' (the same format as the date boxes).
export function todayString(): string {
  return new Date().toLocaleDateString('en-CA');
}

// Number of days between two 'YYYY-MM-DD' dates.
export function countDays(start: string, end: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(end).getTime() - new Date(start).getTime()) / msPerDay);
}