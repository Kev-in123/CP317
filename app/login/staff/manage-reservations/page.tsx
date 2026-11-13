import Link from "next/link";

export default function ReservationsPage() {
  return (
    <main className="staff-dashboard">
      <div className="dashboard-window">

        <h1>REVIEW RESERVATIONS</h1>

        <p className="dashboard-subtitle">
          Customer Reservations
        </p>

        <p>No reservations to display yet.</p>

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