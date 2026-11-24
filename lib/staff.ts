import type { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";
import { vehicles, reservations } from "./store";

export const CATEGORIES = ["Sedan", "SUV", "Truck"] as const;
export type Category = (typeof CATEGORIES)[number];

export type VehicleFields = {
  make: string;
  model: string;
  category: Category;
  rate: number;
  availability: boolean;
};

export const vehicleName = (v: Pick<Vehicle, "make" | "model">): string => `${v.make} ${v.model}`;

export const findVehicle = (id: number): Vehicle | undefined => vehicles.find((v) => v.id === id);

export function addVehicle(f: VehicleFields): void {
  const id = vehicles.reduce((max, v) => Math.max(max, v.id), 0) + 1;
  const v: Vehicle = {
    id,
    make: f.make,
    model: f.model,
    category: f.category,
    rate: f.rate,
    availability: f.availability,
  };
  vehicles.push(v);
}

export function updateVehicle(id: number, f: VehicleFields): void {
  const v = findVehicle(id);
  if (v) Object.assign(v, f);
}

/** "Remove" hides the vehicle from customers by marking it inactive. */
export function removeVehicle(id: number): void {
  const v = findVehicle(id);
  if (v) v.availability = false;
}

export const statusOf = (r: Reservation): string => String(r.status).toLowerCase();
export const isCancelled = (r: Reservation): boolean => statusOf(r) === "cancelled";
export const isCurrent = (r: Reservation): boolean => !["cancelled", "completed"].includes(statusOf(r));

export const reservationsFor = (vehicleId: number): Reservation[] =>
  reservations.filter((r) => r.vehicleId === vehicleId && isCurrent(r));

export const dayCount = (start: string, end: string): number =>
  Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000));

/** "JohnStaff@gmail.com" -> "John Staff" */
export const displayName = (email: string): string =>
  email.split("@")[0].replace(/([a-z])([A-Z])/g, "$1 $2");