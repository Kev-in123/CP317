"use client";

import Link from "next/link";
import { StaffPage } from "@/Components/ui";

export default function ManageCars() {
  return (
    <StaffPage center title="MANAGE VEHICLES" backHref="/login/staff">
      <nav className="menu">
        <Link href="/login/staff/manage-cars/add" className="btn btn-primary btn-block">Add Vehicle</Link>
        <Link href="/login/staff/manage-cars/edit" className="btn btn-primary btn-block">Edit Vehicle</Link>
        <Link href="/login/staff/manage-cars/remove" className="btn btn-primary btn-block">Remove Vehicle</Link>
      </nav>
    </StaffPage>
  );
}
