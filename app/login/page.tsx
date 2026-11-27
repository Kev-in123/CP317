"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { users } from "@/lib/store";
import { saveSession } from "@/lib/session";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const user = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!user) {
      setError("Incorrect email or password.");
      return;
    }
    saveSession(user);
    router.push(user.role === "staff" ? "/login/staff" : "/customer"); // change to your customer route
  };

  return (
    <main className="page page-center">
      <div className="shell shell-narrow">
        <div className="panel panel-center">
          <form className="login" onSubmit={submit}>
            <h1>CAR RENTAL SYSTEM</h1>
            <p className="subtitle login-subtitle">Login to your account</p>

            <label className="field">
              Email / Username
              <input className="input" type="text" value={email} onChange={(e) => setEmail(e.target.value)} />
            </label>

            <label className="field">
              Password
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>

            {error && <p className="error">{error}</p>}

            <button type="submit" className="btn btn-primary">
              Login
            </button>
          </form>

          <Link href="/" className="btn btn-block login-back">
            Back to Homepage
          </Link>
        </div>
      </div>
    </main>
  );
}