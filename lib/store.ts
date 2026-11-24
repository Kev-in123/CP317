import { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";
import type { User } from "./auth";

export const vehicles: Vehicle[] = [
    { id: 1, make: "Toyota", model: "Corolla", category: "Sedan", rate: 80, availability: true },
    { id: 2, make: "Ford", model: "Escape", category: "SUV", rate: 90, availability: true },
    { id: 3, make: "Ram", model: "1500", category: "Truck", rate: 100, availability: false },
];

export const reservations: Reservation[] = [
    { vehicleId: 2, start: "2026-12-20", end: "2026-12-27", status: "Confirmed" },
];

export const users: User[] = [
    { email: "JohnStaff@gmail.com", password: "Staff123", role: "staff" },
    { email: "JohnCustomer@gmail.com", password: "Password123", role: "customer" },
];
