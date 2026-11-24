import { NextResponse } from 'next/server';

import { getVehicles, addVehicle, removeVehicle } from '../../lib/db';
import type { Vehicle } from "../../lib/vehicles";

export const CATEGORIES = ["Sedan", "SUV", "Truck"] as const;
export type Category = (typeof CATEGORIES)[number];

export async function GET(): Promise<NextResponse> {
    try {
        const vehicles = await getVehicles();
        return NextResponse.json(vehicles);
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

function isCategory(value: unknown): value is Category {
    return typeof value === "string" && (CATEGORIES as readonly string[]).includes(value);
}

export async function POST(request: Request): Promise<NextResponse> {
    try {
        const body = (await request.json()) as { make: string, model: string, category: string, rate: number, availability: boolean };
        if (
            !body.make ||
            !body.model ||
            !isCategory(body.category) ||
            typeof body.rate !== 'number' ||
            typeof body.availability !== 'boolean'
        ) {
            return NextResponse.json({ error: 'invalid or missing fields' }, { status: 400 });
        }
        const user = await addVehicle({ make: body.make, model: body.model, category: body.category, rate: body.rate, availability: body.availability });
        return NextResponse.json(user, { status: 201 });
    } catch (err) {
        const message = err instanceof Error ? err.message : 'Unknown error';
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

