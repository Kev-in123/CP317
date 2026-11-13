import type { Vehicle as FleetVehicle } from '@/lib/vehicles';
import type { Reservation as Booking } from '@/lib/booking';

// The logged-in customer (never includes the password).
export interface Customer {
  name: string;
  email: string;
}

export interface Vehicle extends FleetVehicle {
  year: number;
  seats: number;
  transmission: string;
  fuel: string;
  image: string;        // picture in the public/ folder
}

export interface Reservation extends Booking {
  id: number;           // needed to cancel a specific booking
  userEmail: string;    // who booked it, so customers only see their own
  total: number;        // price shown in My Reservations
  status: 'Confirmed' | 'Cancelled';
}

let currentCustomer: Customer | null = {
  name: 'John Customer',
  email: 'JohnCustomer@gmail.com'
};

const vehicles: Vehicle[] = [
  { id: 1, make: 'Toyota',   model: 'Corolla',  category: 'Sedan', rate: 80,  active: true,  year: 2026, seats: 5, transmission: 'Automatic', fuel: 'Gasoline', image: '/cars/placeholder.svg' },
  { id: 2, make: 'Ford',     model: 'Escape',   category: 'SUV',   rate: 90,  active: true,  year: 2024, seats: 5, transmission: 'Automatic', fuel: 'Gasoline', image: '/cars/placeholder.svg' },
  { id: 3, make: 'Ram',      model: '1500',     category: 'Truck', rate: 100, active: false, year: 2023, seats: 5, transmission: 'Automatic', fuel: 'Gasoline', image: '/cars/placeholder.svg' },
  { id: 4, make: 'Honda',    model: 'CR-V',     category: 'SUV',   rate: 85,  active: true,  year: 2025, seats: 5, transmission: 'Automatic', fuel: 'Hybrid',   image: '/cars/placeholder.svg' },
  { id: 5, make: 'Hyundai',  model: 'Elantra',  category: 'Sedan', rate: 70,  active: true,  year: 2025, seats: 5, transmission: 'Automatic', fuel: 'Gasoline', image: '/cars/placeholder.svg' },
  { id: 6, make: 'Ford',     model: 'F-150',    category: 'Truck', rate: 110, active: true,  year: 2025, seats: 5, transmission: 'Automatic', fuel: 'Gasoline', image: '/cars/placeholder.svg' },
];

const reservations: Reservation[] = [
  { id: 101, vehicleId: 2, userEmail: 'JohnCustomer@gmail.com', start: '2026-12-20', end: '2026-12-27', total: 630, status: 'Confirmed' },
  { id: 102, vehicleId: 1, userEmail: 'JohnCustomer@gmail.com', start: '2026-10-10', end: '2026-10-13', total: 240, status: 'Confirmed' },
  { id: 103, vehicleId: 5, userEmail: 'JohnCustomer@gmail.com', start: '2026-10-25', end: '2026-10-27', total: 140, status: 'Cancelled' },
];

export async function getCurrentCustomer(): Promise<Customer | null> {
  return currentCustomer;
}

export async function logout(): Promise<void> {
  currentCustomer = null;
}


export async function getVehicles(): Promise<Vehicle[]> {
  return vehicles.filter(v => v.active);   // inactive cars are hidden from customers
}

export async function getMyReservations(): Promise<Reservation[]> {
  return reservations.filter(r => r.userEmail === currentCustomer?.email);   // only this customer's
}
