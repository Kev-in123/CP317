export default function StaffDashboard(){
    return(
        <main className="staff-dashboard">
            <div className="dashboard-window">
                <header className="window-header">
                    <span> Car Rental System</span>
                </header>
                <div className="dashboard-content">
                    <h2> STAFF DASHBOARD </h2>
                    <button>Manage Vehicles</button>
                    <button>Manage Reservations</button>
                    <button>Reports</button>
                    <button>Logout</button>
                </div>
            </div>
            
        </main>
    )
}