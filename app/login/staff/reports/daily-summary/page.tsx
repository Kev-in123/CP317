"use client";

import { useState } from "react";
import { StaffPage } from "@/Components/ui";
import { reservations } from "@/lib/store";
import { findVehicle, isCancelled } from "@/lib/staff";

type Summary = {
  starting: number;
  availability: number;
  cancelled: number;
  revenue: number;
};

const today = (): string => new Date().toISOString().slice(0, 10);

export default function DailySummary() {
  const [date, setDate] = useState(today());
  const [summary, setSummary] = useState<Summary | null>(null);

  const generate = () => {
    const starting = reservations.filter((r) => r.start === date && !isCancelled(r));
    const active = reservations.filter((r) => !isCancelled(r) && r.start <= date && r.end >= date);
    const cancelled = reservations.filter((r) => r.start === date && isCancelled(r));
    const revenue = active.reduce((sum, r) => sum + (findVehicle(r.vehicleId)?.rate ?? 0), 0);
    setSummary({
      starting: starting.length,
      availability: active.length,
      cancelled: cancelled.length,
      revenue,
    });
  };

  return (
    <StaffPage title="Daily Summary" backHref="/login/staff/reports">
      <div className="report-form">
        <label className="field">
          Date
          <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
        <button className="btn btn-primary" onClick={generate}>Generate Summary</button>
      </div>

      {summary && (
        <dl className="stats">
          <div><dt>Reservations</dt><dd>{summary.starting}</dd></div>
          <div><dt>Active Rentals</dt><dd>{summary.availability}</dd></div>
          <div><dt>Cancellations</dt><dd>{summary.cancelled}</dd></div>
          <div><dt>Revenue</dt><dd>${summary.revenue.toFixed(2)}</dd></div>
        </dl>
      )}
      <p className="muted center small">
        Reservations and cancellations are counted by start date. Revenue is the daily rate of every active rental on that date.
      </p>
    </StaffPage>
  );
}