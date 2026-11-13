import type { User } from "./auth";
import { users } from "./store";

const KEY = "carRentalSessionEmail";

/** Call this from your login page when a user logs in successfully. */
export function saveSession(user: User): void {
  try {
    sessionStorage.setItem(KEY, user.email);
  } catch {}
}

export function getSessionUser(): User | null {
  try {
    const email = sessionStorage.getItem(KEY);
    return users.find((u) => u.email === email) ?? null;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {}
}