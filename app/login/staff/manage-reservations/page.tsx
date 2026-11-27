"use client";
// ADM-1: staff see every customer's current reservations (from the shared server data).

import { useEffect, useState } from "react";
import { StaffPage, VehicleImage } from "@/Components/ui";
import { getCurrentReservationsAction, type ReviewRow } from "@/app/action";
import { dayCount, displayName } from "@/lib/staff";

export default function ReviewReservations() {
  const [open, setOpen] = useState<number | null>(null);
  const [list, setList] = useState<ReviewRow[] | null>(null);

  useEffect(() => {
    getCurrentReservationsAction().then(setList).catch(() => setList([]));
  }, []);

  return (
    <StaffPage title="Review Reservations" backHref="/login/staff" bare>
      <h2 className="section-label">Current Reservations</h2>
      <div className="list">
        {(list ?? []).map((r) => {
          const days = dayCount(r.start, r.end);
          const expanded = open === r.id;
          return (
            <article key={r.id} className="row-card">
              <VehicleImage size="sm" />
              <div className="row-body">
                <div className="row-title">
                  <h3>{r.vehicleName}</h3>
                  <span className="pill pill-active">{r.status}</span>
                </div>
                <p className="meta">{r.category} · Reservation #{r.id} · {displayName(r.userEmail)}</p>
                <p className="row-dates">{r.start} → {r.end}</p>
                <p>Total: ${r.total}</p>
                {expanded && (
                  <p className="meta">
                    {days} day{days === 1 ? "" : "s"} at ${r.rate} / day · Vehicle #{r.vehicleId} · {r.userEmail}
                  </p>
                )}
              </div>
              <div className="row-actions">
                <button className="btn" onClick={() => setOpen(expanded ? null : r.id)}>
                  {expanded ? "Hide Details" : "View Details"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {list && list.length === 0 && <p className="empty">No current reservations.</p>}
    </StaffPage>
  );
}
