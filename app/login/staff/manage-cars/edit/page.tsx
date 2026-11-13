"use client";

import { StaffPage } from "@/Components/ui";
import VehicleBrowser from "@/Components/VehicleBrowser";

export default function EditList() {
  return (
    <StaffPage title="Edit Vehicle" backHref="/login/staff/manage-cars" wide bare>
      <VehicleBrowser actionLabel="Edit" hrefFor={(id) => `/login/staff/manage-cars/edit/${id}`} />
    </StaffPage>
  );
}