"use client";

import { StaffPage } from "@/Components/ui";
import VehicleBrowser from "@/Components/VehicleBrowser";

export default function RemoveList() {
  return (
    <StaffPage title="Remove Vehicle" backHref="/login/staff/manage-cars" wide bare>
      <VehicleBrowser
        actionLabel="Remove"
        danger
        onlyActive
        hrefFor={(id) => `/login/staff/manage-cars/remove/${id}`}
      />
    </StaffPage>
  );
}