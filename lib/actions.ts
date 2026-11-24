"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { vehicles, users } from "./store";
import { addVehicle, updateVehicle, setVehicleAvailability } from "./vehicles";
import { checkLogin } from "./auth";

const FLEET = "/login/staff/fleet";

function readForm(f: FormData) {
    return {
        make: String(f.get("make") ?? ""),
        model: String(f.get("model") ?? ""),
        category: String(f.get("category") ?? ""),
        rate: String(f.get("rate") ?? ""),
    };
}

export async function loginAction(email: string, password: string) {
    return checkLogin(users, email, password);
}

export async function addVehicleAction(formData: FormData) {
    if (!addVehicle(vehicles, readForm(formData)).ok) {
        return;
    };

    revalidatePath(FLEET);
    redirect(FLEET);
}

export async function updateVehicleAction(id: number, formData: FormData) {
    if (!updateVehicle(vehicles, id, readForm(formData)).ok) {
        return;
    };
    revalidatePath(FLEET);
    redirect(FLEET);
}

export async function toggleActiveAction(id: number, availability: boolean) {
    setVehicleAvailability(vehicles, id, availability);
    revalidatePath(FLEET);
}