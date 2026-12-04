"use server";
// Login / logout / "who am I" for both customer and staff pages (AUTH-1).
import { loadDb, updateDb } from "@/lib/db";
import { checkLogin, registerUser } from "@/lib/auth";
import { startSession, endSession, getSession, type SessionUser } from "@/lib/session";

export async function loginAction(email: string, password: string) {
    const { users } = await loadDb();
    const result = checkLogin(users, email, password);
    if (!result.ok) return result;
    await startSession({ email: result.email, role: result.role });
    return { ok: true as const, role: result.role };
}

// AUTH-2: create a customer account, then log the new customer in.
export async function registerAction(email: string, password: string, confirm: string) {
    const result = await updateDb(data => registerUser(data.users, email, password, confirm));
    if (!result.ok) return result;
    await startSession({ email: result.email, role: result.role });
    return { ok: true as const, role: result.role };
}

export async function logoutAction(): Promise<void> {
    await endSession();
}

export async function getSessionAction(): Promise<SessionUser | null> {
    return getSession();
}
