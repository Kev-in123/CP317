import Link from "next/link";

export default function ReportsPage() {
  return (
    <main className="staff-dashboard">
      <div className="dashboard-window">

        <h1>REPORTS</h1>

        <p className="dashboard-subtitle">
          Reports and Analytics
        </p>

        <p>Coming Soon...</p>

        <div className="dashboard-buttons">
          <Link
            href="/login/staff"
            className="dashboard-button"
          >
            Back to Dashboard
          </Link>
        </div>

      </div>
    </main>
  );
}