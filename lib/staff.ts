// Small display helpers for the staff pages (no data access here, that's in app/action.ts).
import type { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";

export { CATEGORIES, type Category } from "./vehicles";

// What the Add / Edit vehicle form sends.
export type VehicleFields = {
  make: string;
  model: string;
  category: string;
  rate: number;
  availability: boolean;
};

export const vehicleName = (v: Pick<Vehicle, "make" | "model">): string => `${v.make} ${v.model}`;

export const statusOf = (r: Reservation): string => String(r.status).toLowerCase();
export const isCancelled = (r: Reservation): boolean => statusOf(r) === "cancelled";

export const dayCount = (start: string, end: string): number =>
  Math.max(1, Math.round((new Date(end).getTime() - new Date(start).getTime()) / 86400000));

/** "JohnStaff@gmail.com" -> "John Staff" */
export const displayName = (email: string): string =>
  email.split("@")[0].replace(/([a-z])([A-Z])/g, "$1 $2");
