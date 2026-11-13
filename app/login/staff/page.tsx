"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { StaffPage } from "@/Components/ui";
import { clearSession } from "@/lib/session";

export default function StaffDashboard() {
  const router = useRouter();

  return (
    <StaffPage center welcome title="STAFF DASHBOARD">
      <nav className="menu">
        <Link href="/login/staff/manage-cars" className="btn btn-primary btn-block">Manage Vehicles</Link>
        <Link href="/login/staff/manage-reservations" className="btn btn-primary btn-block">Review Reservations</Link>
        <Link href="/login/staff/reports" className="btn btn-primary btn-block">Reports</Link>
        <button
          className="btn btn-block"
          onClick={() => {
            clearSession();
            router.push("/login");
          }}
        >
          Logout
        </button>
      </nav>
    </StaffPage>
  );
}