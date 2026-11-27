"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StaffPage } from "@/Components/ui";
import VehicleForm from "@/Components/VehicleForm";
import { getVehicleAction, updateVehicleAction } from "@/app/action";
import type { Vehicle } from "@/lib/vehicles";

// The id comes from the URL, so the page waits for it inside <Suspense> (required by next.config.ts).
export default function EditVehicle() {
  return (
    <Suspense fallback={null}>
      <EditVehicleForm />
    </Suspense>
  );
}

function EditVehicleForm() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [vehicle, setVehicle] = useState<Vehicle | null | undefined>(undefined);
  const [error, setError] = useState("");

  useEffect(() => {
    getVehicleAction(Number(id)).then(setVehicle).catch(() => setVehicle(null));
  }, [id]);

  return (
    <StaffPage title="Edit Vehicle" backHref="/login/staff/manage-cars/edit">
      {error && <p className="error center">{error}</p>}
      {vehicle === undefined ? null : vehicle ? (
        <VehicleForm
          key={vehicle.id}
          initial={vehicle}
          showActive
          submitLabel="Save Changes"
          onSubmit={async (f) => {
            const result = await updateVehicleAction(vehicle.id, f);
            if (result.ok) router.push("/login/staff/manage-cars/edit");
            else setError(result.error);
          }}
        />
      ) : (
        <p className="muted center">Vehicle not found.</p>
      )}
    </StaffPage>
  );
}
