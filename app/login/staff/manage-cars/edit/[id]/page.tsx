"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { StaffPage } from "@/Components/ui";
import VehicleForm from "@/Components/VehicleForm";
import { findVehicle, updateVehicle } from "@/lib/staff";

export default function EditVehicle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const vehicle = findVehicle(Number(id));

  return (
    <StaffPage title="Edit Vehicle" backHref="/login/staff/manage-cars/edit">
      {vehicle ? (
        <VehicleForm
          key={vehicle.id}
          initial={vehicle}
          showActive
          submitLabel="Save Changes"
          onSubmit={(f) => {
            updateVehicle(vehicle.id, f);
            router.push("/login/staff/manage-cars/edit");
          }}
        />
      ) : (
        <p className="muted center">Vehicle not found.</p>
      )}
    </StaffPage>
  );
}