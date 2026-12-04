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


// Sign up (AUTH-2): new accounts are always customers. Staff accounts are only added by the company.
export const MIN_PASSWORD_LENGTH = 8;

export function registerUser(users: User[], email: string, password: string, confirm: string) {
    const cleanEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        return { ok: false as const, error: "Enter a valid email address." };
    }
    if (password.length < MIN_PASSWORD_LENGTH || !/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
        return { ok: false as const, error: `Password must be at least ${MIN_PASSWORD_LENGTH} characters and include a letter and a number.` };
    }
    if (password !== confirm) {
        return { ok: false as const, error: "Passwords do not match." };
    }
    if (users.some(u => u.email.toLowerCase() === cleanEmail.toLowerCase())) {
        return { ok: false as const, error: "An account with this email already exists. Try logging in." };
    }
    const user: User = { email: cleanEmail, passwordHash: hashPassword(password), role: "customer" };
    users.push(user);
    return { ok: true as const, email: user.email, role: user.role };
}


