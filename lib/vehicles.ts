// Vehicle type + the rules for adding and editing vehicles (ADM-2).
// Pure functions: they change the list they are given, and are used by the server actions in app/action.ts.

export const CATEGORIES = ["Sedan", "SUV", "Truck"] as const;
export type Category = (typeof CATEGORIES)[number];

// data of a vehicle
export interface Vehicle {
    id: number;
    make: string;
    model: string;
    category: string;
    rate: number;
    availability: boolean;   // false = inactive, hidden from customers
}

// inputs required to create or edit a vehicle
export type VehicleInput = {
    make: string;
    model: string;
    category: string;
    rate: string | number;
    availability?: boolean;
};

// Returns an error message, or "" if the input is valid.
export function validateVehicle(data: VehicleInput): string {
    if (!data.make || !data.make.trim() || !data.model || !data.model.trim()) {
        return "Make and model are required.";
    }
    if (!(CATEGORIES as readonly string[]).includes(data.category)) {
        return "Choose a valid vehicle type.";
    }
    const rate = Number(data.rate);
    if (!Number.isFinite(rate) || rate <= 0) {
        return "Enter a valid daily rate.";
    }
    return "";
}

export function addVehicle(vehicles: Vehicle[], data: VehicleInput) {
    const error = validateVehicle(data);
    if (error) return { ok: false as const, error };

    const vehicle: Vehicle = {
        id: vehicles.length > 0 ? Math.max(...vehicles.map(v => v.id)) + 1 : 1,
        make: data.make.trim(),
        model: data.model.trim(),
        category: data.category,
        rate: Number(data.rate),
        availability: data.availability ?? true,
    };
    vehicles.push(vehicle);
    return { ok: true as const, vehicle };
}

export function updateVehicle(vehicles: Vehicle[], id: number, data: VehicleInput) {
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return { ok: false as const, error: "Vehicle not found." };

    const error = validateVehicle(data);
    if (error) return { ok: false as const, error };

    vehicle.make = data.make.trim();
    vehicle.model = data.model.trim();
    vehicle.category = data.category;
    vehicle.rate = Number(data.rate);
    if (data.availability !== undefined) vehicle.availability = data.availability;
    return { ok: true as const, vehicle };
}

// "Remove" = make inactive, so old reservations still show the car's name.
export function setVehicleAvailability(vehicles: Vehicle[], id: number, availability: boolean) {
    const vehicle = vehicles.find(v => v.id === id);
    if (!vehicle) return { ok: false as const, error: "Vehicle not found." };
    vehicle.availability = availability;
    return { ok: true as const, vehicle };
}
