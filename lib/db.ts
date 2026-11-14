import fs from 'fs/promises';
import path from 'path';

const DB_PATH = path.join(process.cwd(), 'data', 'data.json');

export interface Vehicle {
    id: number;
    make: string;
    model: string;
    category: string;
    rate: number;
    availability: boolean;
}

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

export async function addVehicle(input: { make: string; model: string; category: string; rate: number; availability: boolean }): Promise<Vehicle> {
    const vehicles = await readAll();

    const vehicle: Vehicle = {
        id: vehicles.length > 0 ? Math.max(...vehicles.map((u) => u.id)) + 1 : 1,
        make: input.make,
        model: input.model,
        category: input.category,
        rate: input.rate,
        availability: input.availability
    };

    vehicles.push(vehicle);
    await writeAll(vehicles);
    return vehicle;
}

export async function removeVehicle(id: number): Promise<Vehicle> {
    const users = await readAll();
    const index = users.findIndex((u) => u.id === id);

    if (index === -1) {
        throw new Error(`Vehicle not found: ${id}`);
    }

    const [removed] = users.splice(index, 1);
    await writeAll(users);
    return removed;
}