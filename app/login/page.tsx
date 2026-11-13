import Link from "next/link";

export default function LoginPage() {
  return (
    <main className="staff-dashboard">
      <div className="dashboard-window">

        <h1>CAR RENTAL SYSTEM</h1>

        <p className="dashboard-subtitle">
          Login to your account
        </p>

        <form className="login-form">
          <input
            type="text"
            placeholder="Email / Username"
          />

          <input
            type="password"
            placeholder="Password"
          />

          <button type="button">
            Login
          </button>
        </form>

        <Link href="/" className="dashboard-button">
          Back to Homepage
        </Link>

      </div>
    </main>
  );
}