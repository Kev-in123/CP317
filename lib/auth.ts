export type User = {email: string; password: string; role: "staff" | "customer"};

export function checkLogin(users: User[], email: string, password: string) {
    const user = users.find(u => u.email.toLowerCase() === email.trim().toLowerCase())

    if (!user || user.password !== password) {
        return {ok: false as const, error: "Wrong email or password."};
    };

    return {ok: true as const, role: user.role};
};