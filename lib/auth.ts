// User accounts and password checking (AUTH-1). Server only.
// Passwords are never stored as plain text: each one is saved as "salt:hash" using scrypt.
import crypto from "node:crypto";

export type Role = "staff" | "customer";
export type User = { email: string; passwordHash: string; role: Role };

export function hashPassword(password: string): string {
    const salt = crypto.randomBytes(16).toString("hex");
    return salt + ":" + crypto.scryptSync(password, salt, 32).toString("hex");
}

export function verifyPassword(password: string, stored: string): boolean {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) return false;
    const attempt = crypto.scryptSync(password, salt, 32);
    const expected = Buffer.from(hash, "hex");
    return expected.length === attempt.length && crypto.timingSafeEqual(attempt, expected);
}

// Same message for an unknown email and a wrong password, so it doesn't reveal which accounts exist.
export function checkLogin(users: User[], email: string, password: string) {
    const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());

    if (!user || !verifyPassword(password, user.passwordHash)) {
        return { ok: false as const, error: "Wrong email or password." };
    }

    return { ok: true as const, email: user.email, role: user.role };
}
