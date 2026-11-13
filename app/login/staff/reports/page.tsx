"use client";

import Link from "next/link";
import { StaffPage } from "@/Components/ui";

export default function Reports() {
  return (
    <StaffPage center title="REPORTS" backHref="/login/staff">
      <nav className="menu">
        <Link href="/login/staff/reports/daily-summary" className="btn btn-primary btn-block">Daily Summary</Link>
        <Link href="/login/staff/reports/utilization-report" className="btn btn-primary btn-block">Utilization Report</Link>
      </nav>
    </StaffPage>
  );
}