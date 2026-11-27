// Who is logged in (server only). After login the server sets a signed cookie,
// so every server action can check the user's role; the browser can't fake it.
import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { Role } from "./auth";

export type SessionUser = { email: string; role: Role };

const COOKIE = "carRentalSession";
// Set SESSION_SECRET in .env.local to keep people logged in across restarts.
const SECRET = process.env.SESSION_SECRET ?? crypto.randomBytes(32).toString("hex");

function sign(value: string): string {
    return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export async function startSession(user: SessionUser): Promise<void> {
    const value = Buffer.from(JSON.stringify(user)).toString("base64url");
    (await cookies()).set(COOKIE, value + "." + sign(value), {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 8,   // 8 hours
    });
}

export async function endSession(): Promise<void> {
    (await cookies()).delete(COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
    const raw = (await cookies()).get(COOKIE)?.value;
    if (!raw) return null;
    const [value, signature] = raw.split(".");
    if (!value || !signature) return null;
    const expected = sign(value);
    if (signature.length !== expected.length ||
        !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
        return null;
    }
    try {
        return JSON.parse(Buffer.from(value, "base64url").toString()) as SessionUser;
    } catch {
        return null;
    }
}

// Throws unless the logged-in user has this role. Used at the top of every server action.
export async function requireRole(role: Role): Promise<SessionUser> {
    const user = await getSession();
    if (!user || user.role !== role) throw new Error("Not authorized.");
    return user;
}
