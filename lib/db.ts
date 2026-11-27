// The one place the app's data lives (server only).
// Customer and staff pages both read and write through here, via server actions,
// so a booking made by a customer shows up for staff, and a car staff edit or remove changes for customers.
// Data is saved in data/db.json (ignored by git, so everyone has their own local copy).
import fs from "node:fs/promises";
import path from "node:path";
import type { Data } from "./rental";
import type { User } from "./auth";
import { seedVehicles, seedReservations, seedUsers } from "./store";

export type DbData = Data & { users: User[] };

const DB_PATH = path.join(process.cwd(), "data", "db.json");

export async function loadDb(): Promise<DbData> {
    let data: DbData;
    try {
        data = JSON.parse(await fs.readFile(DB_PATH, "utf-8")) as DbData;
    } catch {
        // First run: create data/db.json from the starting data in lib/store.ts.
        data = {
            vehicles: structuredClone(seedVehicles),
            reservations: structuredClone(seedReservations),
            users: structuredClone(seedUsers),
        };
        await saveDb(data);
        return data;
    }
    if (!data.users) {   // a db.json made before users were added
        data.users = structuredClone(seedUsers);
        await saveDb(data);
    }
    return data;
}

export async function saveDb(data: Data): Promise<void> {
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

// Read, change, save in one step. Calls run one at a time so two requests can't overwrite each other.
let queue: Promise<unknown> = Promise.resolve();
export function updateDb<T>(change: (data: DbData) => T): Promise<T> {
    const run = queue.then(async () => {
        const data = await loadDb();
        const result = change(data);
        await saveDb(data);
        return result;
    });
    queue = run.catch(() => undefined);
    return run;
}

// Today's date in Toronto as 'YYYY-MM-DD' (UTC would be a day ahead in the evening).
export function todayToronto(): string {
    return new Date().toLocaleDateString("en-CA", { timeZone: "America/Toronto" });
}
