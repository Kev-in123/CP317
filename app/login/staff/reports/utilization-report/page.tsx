"use client";

import { useState } from "react";
import { StaffPage } from "@/Components/ui";
import { reservations } from "@/lib/store";
import { CATEGORIES, findVehicle, isCancelled } from "@/lib/staff";

type Row = { type: string; rentals: number };

export default function UtilizationReport() {
  const [start, setStart] = useState("2026-12-01");
  const [end, setEnd] = useState("2026-12-31");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const generate = () => {
    if (!start || !end || start > end) {
      setError("Choose a valid start and end date.");
      return;
    }
    setError("");
    const counts: Record<string, number> = Object.fromEntries(CATEGORIES.map((c) => [c, 0]));
    reservations.forEach((r) => {
      if (isCancelled(r)) return;
      if (r.start > end || r.end < start) return;
      const v = findVehicle(r.vehicleId);
      const cat = v ? String(v.category) : "";
      if (cat in counts) counts[cat] += 1;
    });
    setRows(CATEGORIES.map((c) => ({ type: c, rentals: counts[c] })));
  };

  return (
    <StaffPage title="Utilization Report" backHref="/login/staff/reports">
      <div className="report-form">
        <label className="field">
          Start Date
          <input className="input" type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </label>
        <label className="field">
          End Date
          <input className="input" type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </label>
        <button className="btn btn-primary" onClick={generate}>Generate Summary</button>
      </div>
      {error && <p className="error center">{error}</p>}

      {rows && (
        <table className="table">
          <thead>
            <tr><th>Vehicle Type</th><th>Rentals</th></tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.type}><td>{r.type}</td><td>{r.rentals}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </StaffPage>
  );
}