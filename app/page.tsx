import Link from "next/link";

// Homepage: the first screen of the app.
export default function Home() {
  return (
    <main className="page page-center">
      <div className="shell shell-narrow">
        <div className="panel panel-center">
          <h1 className="center-title">Car Rental System</h1>
          <p className="subtitle">Find and reserve a vehicle, or manage the fleet as staff.</p>
          <nav className="menu" style={{ marginTop: 24 }}>
            <Link href="/login" className="btn btn-primary btn-block">Login</Link>
          </nav>
        </div>
      </div>
    </main>
  );
}
