"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { StaffPage, VehicleImage } from "@/Components/ui";
import { currentBookingCountAction, getVehicleAction, removeVehicleAction } from "@/app/action";
import { vehicleName } from "@/lib/staff";
import type { Vehicle } from "@/lib/vehicles";

// The id comes from the URL, so the page waits for it inside <Suspense> (required by next.config.ts).
export default function RemoveVehicle() {
  return (
    <Suspense fallback={null}>
      <RemoveVehicleDetails />
    </Suspense>
  );
}

function RemoveVehicleDetails() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [v, setV] = useState<Vehicle | null | undefined>(undefined);
  const [booked, setBooked] = useState(0);

  useEffect(() => {
    getVehicleAction(Number(id)).then(setV).catch(() => setV(null));
    currentBookingCountAction(Number(id)).then(setBooked).catch(() => setBooked(0));
  }, [id]);

  return (
    <StaffPage title="Remove Vehicle" backHref="/login/staff/manage-cars/remove">
      {v === undefined ? null : v ? (
        <div className="vform">
          <div className="vform-left">
            <VehicleImage size="lg" />
          </div>
          <div className="vform-right">
            <dl className="kv">
              <dt>Vehicle:</dt><dd>{vehicleName(v)}</dd>
              <dt>Type:</dt><dd>{String(v.category)}</dd>
              <dt>Rate:</dt><dd>${v.rate} / day</dd>
              <dt>Status:</dt><dd>{v.availability ? "Active" : "Inactive"}</dd>
            </dl>
            {booked > 0 && (
              <p className="warn">
                This vehicle has {booked} current reservation{booked === 1 ? "" : "s"}.
              </p>
            )}
            <p className="muted" style={{ marginBottom: 16 }}>
              Removing hides the vehicle from customers. You can bring it back from Edit Vehicle.
            </p>
            <button
              className="btn btn-danger"
              onClick={async () => {
                await removeVehicleAction(v.id);
                router.push("/login/staff/manage-cars/remove");
              }}
            >
              Remove Vehicle
            </button>
          </div>
        </div>
      ) : (
        <p className="muted center">Vehicle not found.</p>
      )}
    </StaffPage>
  );
}
