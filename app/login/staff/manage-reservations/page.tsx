"use client";

import { useState } from "react";
import { StaffPage, VehicleImage } from "@/Components/ui";
import { reservations } from "@/lib/store";
import { dayCount, findVehicle, isCurrent, statusOf, vehicleName } from "@/lib/staff";

export default function ReviewReservations() {
  const [open, setOpen] = useState<number | null>(null);

  const list = reservations.map((r, index) => ({ r, index })).filter(({ r }) => isCurrent(r));

  return (
    <StaffPage title="Review Reservations" backHref="/login/staff" bare>
      <h2 className="section-label">Current Reservations</h2>
      <div className="list">
        {list.map(({ r, index }) => {
          const v = findVehicle(r.vehicleId);
          const days = dayCount(r.start, r.end);
          const expanded = open === index;
          return (
            <article key={index} className="row-card">
              <VehicleImage size="sm" />
              <div className="row-body">
                <div className="row-title">
                  <h3>{v ? vehicleName(v) : "Removed vehicle"}</h3>
                  <span className={"pill" + (statusOf(r) === "confirmed" ? " pill-active" : "")}>
                    {String(r.status)}
                  </span>
                </div>
                <p className="meta">{v ? String(v.category) : ""}</p>
                <p className="row-dates">{r.start} → {r.end}</p>
                <p>Total: ${days * (v ? v.rate : 0)}</p>
                {expanded && (
                  <p className="meta">
                    {days} day{days === 1 ? "" : "s"} at ${v ? v.rate : 0} / day · Vehicle #{r.vehicleId}
                  </p>
                )}
              </div>
              <div className="row-actions">
                <button className="btn" onClick={() => setOpen(expanded ? null : index)}>
                  {expanded ? "Hide Details" : "View Details"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {list.length === 0 && <p className="empty">No current reservations.</p>}
    </StaffPage>
  );
}