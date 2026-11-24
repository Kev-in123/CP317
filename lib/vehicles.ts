// categories
export const CATEGORIES = ["All", "Sedan", "SUV", "TRUCK"];

// data of a vehicle
export interface Vehicle {
    id: number;
    make: string;
    model: string;
    category: string;
    rate: number;
    availability: boolean;
}

// inputs required to create a new vehicle
export type VehicleInput = {
    make: string;
    model: string;
    category: string;
    rate: string | number;
};

export function addVehicle(vehicles: Vehicle[], data: VehicleInput) {
    // checks for any missing data
    if (!data.make || !data.model || !data.category || Number(data.rate)) {
        return { ok: false as const };
    };

    // create an object vehicle
    const vehicle: Vehicle = {
        id: vehicles.length > 0 ? Math.max(...vehicles.map(v => v.id)) + 1 : 1,
        make: data.make.trim(),
        model: data.model.trim(),
        category: data.category,
        rate: Number(data.rate),
        availability: true,
    };

    // pushes the vehicle onto the current list of vehicles
    vehicles.push(vehicle);

    return { ok: true as const, vehicle };
}

export function updateVehicle(vehicles: Vehicle[], id: number, data: VehicleInput) {
    // find the vehicle that needs to be updated
    const vehicle = vehicles.find(v => v.id === id);

    // check for any missing data
    if (!vehicle || !data.make || !data.model || !data.category || Number(data.rate) <= 0) {
        return { ok: false as const }
    };

    // update the data
    vehicle.make = data.make.trim();
    vehicle.model = data.make.trim();
    vehicle.category = data.category;
    vehicle.rate = Number(data.rate);

    return { ok: true as const, vehicle }
}

export function setVehicleAvailability(vehicles: Vehicle[], id: number, availability: boolean) {
    const vehicle = vehicles.find(v => v.id === id);

    if (!vehicle) {
        return { ok: false as const };
    };

    vehicle.availability = availability;

    return { ok: true as const, vehicle };
}
