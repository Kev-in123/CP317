"use client";
// Login page for customers and staff (AUTH-1). After login, each role goes to its own dashboard.
import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginAction, registerAction } from "../auth-actions";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("login");

  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const signingUp = mode === "signup";

  function switchMode() {
    setMode(signingUp ? "login" : "signup");
    setPassword("");
    setConfirm("");
    setError("");
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!email.trim() || !password || (signingUp && !confirm)) {
      setError(signingUp ? "Fill in all three fields." : "Enter your email and password.");
      return;
    }
    setBusy(true);
    const result = signingUp
      ? await registerAction(email, password, confirm)
      : await loginAction(email, password);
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
          <p className="subtitle">{signingUp ? "Create a customer account" : "Login to your account"}</p>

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
                        {signingUp && (
              <label className="field">
                Confirm password
                <input
                  className="input"
                  type="password"
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </label>
            )}      

            {error && <p className="error" role="alert">{error}</p>}

            <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
              {busy ? "Please wait..." : signingUp ? "Create Account" : "Login"}
            </button>
            <button type="button" className="btn btn-block" onClick={switchMode}>
              {signingUp ? "Back to Login" : "Create an Account"}
            </button>
            <Link href="/" className="btn btn-block">Back to Homepage</Link>
          </form>
        </div>
      </div>
    </main>
  );
}
