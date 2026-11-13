"use client";

import { useRouter } from "next/navigation";
import { StaffPage } from "../../../../../Components/ui";
import VehicleForm from "@/Components/VehicleForm";
import { addVehicle } from "../../../../../lib/staff";

export default function AddVehicle() {
  const router = useRouter();

  return (
    <StaffPage title="Add Vehicle" backHref="/login/staff/manage-cars">
      <VehicleForm
        submitLabel="Add Vehicle"
        onSubmit={(f) => {
          addVehicle(f);
          router.push("/login/staff/manage-cars");
        }}
      />
    </StaffPage>
  );
}