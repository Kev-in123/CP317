import fs from 'node:fs/promises';
import path from 'node:path';
import type { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";
import { vehicles, reservations } from "./store";

const DB_PATH = path.join(process.cwd(), 'data', 'vehicles.json');

export const CATEGORIES = ["Sedan", "SUV", "Truck"] as const;
export type Category = (typeof CATEGORIES)[number];

export type VehicleFields = {
    make: string;
    model: string;
    category: Category;
    rate: number;
    availability: boolean;
};




export async function getVehicles(): Promise<Vehicle[]> {
    try {
        const data = await fs.readFile(DB_PATH, 'utf-8');
        return JSON.parse(data) as Vehicle[];
    } catch (error) {
        console.error('Error reading vehicles:', error);
        return [];
    }
}



export async function addVehicle(f: VehicleFields): Promise<Vehicle> {
    const vehicles = await getVehicles();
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
    await fs.writeFile(DB_PATH, JSON.stringify(vehicles, null, 2), 'utf-8');

    return v;
}

export async function removeVehicle(id: number): Promise<boolean> {
    const vehicles = await getVehicles();

    const initialLength = vehicles.length;
    const updatedVehicles = vehicles.filter((v) => v.id !== id);

    if (updatedVehicles.length === initialLength) {
        return false;
    }

    await fs.writeFile(DB_PATH, JSON.stringify(updatedVehicles, null, 2), 'utf-8');
    return true;
}
