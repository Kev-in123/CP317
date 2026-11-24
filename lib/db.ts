import fs from 'node:fs/promises';
import path from 'node:path';
import type { Vehicle } from "./vehicles";
import type { Reservation } from "./booking";
import { vehicles, reservations } from "./store";

const DB_PATH = path.join(process.cwd(), 'data', 'vehicles.json');



async function readAll(): Promise<Vehicle[]> {
    try {
        const raw = await fs.readFile(DB_PATH, 'utf-8');
        return JSON.parse(raw) as Vehicle[];
    } catch (err) {
        if ((err as NodeJS.ErrnoException).code === 'ENOENT') return [];
        throw err;
    }
}

async function writeAll(vehicles: Vehicle[]): Promise<void> {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(vehicles, null, 2), 'utf-8');
}

export async function getVehicles(): Promise<Vehicle[]> {
    return readAll();
}



export const CATEGORIES = ["Sedan", "SUV", "Truck"] as const;
export type Category = (typeof CATEGORIES)[number];

export type VehicleFields = {
    make: string;
    model: string;
    category: Category;
    rate: number;
    availability: boolean;
};


export async function addVehicle(f: VehicleFields): Promise<Vehicle> {
    const id = vehicles.reduce((max, v) => Math.max(max, v.id), 0) + 1;
    const v: Vehicle = {
        id,
        make: f.make,
        model: f.model,
        category: f.category,
        rate: f.rate,
        availability: f.availability,
    };
    const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(v),
    });

    if (!res.ok) {
        const err = await res.json().catch(() => ({ error: 'Unknown error' }));
        throw new Error(err.error ?? `Request failed: ${res.status}`);
    }

    return res.json() as Promise<Vehicle>;
}


export async function removeVehicle(id: number): Promise<Vehicle> {
    const vehicles = await readAll();
    const index = vehicles.findIndex((u) => u.id === id);

    if (index === -1) {
        throw new Error(`Vehicle not found: ${id}`);
    }

    const [removed] = vehicles.splice(index, 1);
    await writeAll(vehicles);
    return removed;
}
