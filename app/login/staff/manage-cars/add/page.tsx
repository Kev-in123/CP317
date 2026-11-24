"use client";

import { useRouter } from "next/navigation";
import { StaffPage } from "../../../../../Components/ui";
import VehicleForm from "@/Components/VehicleForm";
import { addVehicleAction } from "@/app/action";

export default function AddVehicle() {
  const router = useRouter();

  return (
    <StaffPage title="Add Vehicle" backHref="/login/staff/manage-cars">
      <VehicleForm
        submitLabel="Add Vehicle"
        onSubmit={async (f) => {
          try {
            await addVehicleAction(f);
            router.push("/login/staff/manage-cars");
          } catch (error) {
            console.error("Failed to add vehicle:", error);
            alert("Failed to add vehicle. Please try again.");
          }
        }}
      />
    </StaffPage>
  );
}