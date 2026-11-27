"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StaffPage } from "@/Components/ui";
import VehicleForm from "@/Components/VehicleForm";
import { addVehicleAction } from "@/app/action";

export default function AddVehicle() {
  const router = useRouter();
  const [error, setError] = useState("");

  return (
    <StaffPage title="Add Vehicle" backHref="/login/staff/manage-cars">
      {error && <p className="error center">{error}</p>}
      <VehicleForm
        submitLabel="Add Vehicle"
        onSubmit={async (f) => {
          const result = await addVehicleAction(f);
          if (result.ok) router.push("/login/staff/manage-cars/edit");
          else setError(result.error);
        }}
      />
    </StaffPage>
  );
}
