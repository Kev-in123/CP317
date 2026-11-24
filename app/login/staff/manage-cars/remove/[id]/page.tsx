"use client";

import { use } from "react";
import { useRouter } from "next/navigation";
import { StaffPage, VehicleImage } from "@/Components/ui";
import { findVehicle, removeVehicle, reservationsFor, vehicleName } from "@/lib/staff";

export default function RemoveVehicle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const v = findVehicle(Number(id));
  const booked = v ? reservationsFor(v.id).length : 0;

  return (
    <StaffPage title="Remove Vehicle" backHref="/login/staff/manage-cars/remove">
      {v ? (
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
              onClick={() => {
                removeVehicle(v.id);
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