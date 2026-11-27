"use client";
// Login page for customers and staff (AUTH-1). After login, each role goes to its own dashboard.
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginAction } from "../auth-actions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password) {
      setError("Enter your email and password.");
      return;
    }
    setBusy(true);
    const result = await loginAction(email, password);
    setBusy(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(result.role === "staff" ? "/login/staff" : "/customer");
  }

  return (
    <main className="page page-center">
      <div className="shell shell-narrow">
        <div className="panel panel-center">
          <h1 className="center-title">Car Rental System</h1>
          <p className="subtitle">Login to your account</p>

          <form className="menu" onSubmit={handleSubmit} style={{ marginTop: 24 }}>
            <label className="field">
              Email
              <input
                className="input"
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              Password
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {error && <p className="error" role="alert">{error}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? "Logging in..." : "Login"}
            </button>
            <Link href="/" className="btn btn-block">Back to Homepage</Link>
          </form>
        </div>
      </div>
    </main>
  );
}
