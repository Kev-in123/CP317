import Link from "next/link";

export default function StaffDashboard(){
    return(
        <main className="staff-dashboard">
            <div className="dashboard-container">
                <h1>STAFF DASHBOARD</h1>
                <p className="dashboard-subtitle"> Welcome to the Staff Portal</p>

                <div className="button-container">
                    <Link href="/login/staff/manage-cars" className="dashboard-button">Manage Vehicles</Link>
                    <Link href="/login/staff/manage-reservations" className="dashboard-button">Manage Reservations</Link>
                    <Link href="/login/staff/reports" className="dashboard-button">Reports</Link>
                    <Link href="/login/" className="dashboard-button">Logout</Link>
                </div>
            </div>
        </main>
    )
}