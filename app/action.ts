'use server';

import { addVehicle, removeVehicle, type VehicleFields } from '@/lib/db';
import { revalidatePath } from 'next/cache';

export async function addVehicleAction(f: VehicleFields) {
    const newVehicle = await addVehicle(f);
    revalidatePath('/login/staff/manage-cars');
    return newVehicle;
}

export async function removeVehicleAction(id: number) {
    const success = await removeVehicle(id);
    revalidatePath('/login/staff/manage-cars');
    return success;
}