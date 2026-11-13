import Link from "next/link";

export default function ManageCarsPage() {
  return (
    <main className="staff-dashboard">

      <div className="dashboard-window">

        <h1>MANAGE CARS</h1>

        <p className="dashboard-subtitle">
          Vehicle Fleet Management
        </p>

        <div className="dashboard-buttons">

          <button className="dashboard-button">
            Add Vehicle
          </button>

          <button className="dashboard-button">
            Update Vehicle
          </button>

          <button className="dashboard-button">
            Remove Vehicle
          </button>

          <button className="dashboard-button">
            View All Vehicles
          </button>

          <Link
            href="/login/staff"
            className="dashboard-button logout-button"
          >
            Back to Dashboard
          </Link>

        </div>

      </div>

    </main>
  );
}