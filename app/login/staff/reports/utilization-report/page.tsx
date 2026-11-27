"use client";
// REP-2: rentals per vehicle type for a period, calculated on the server from the shared data.

import { useState } from "react";
import { StaffPage } from "@/Components/ui";
import { utilizationReportAction } from "@/app/action";

type Row = { type: string; rentals: number };

export default function UtilizationReport() {
  const [start, setStart] = useState("2026-12-01");
  const [end, setEnd] = useState("2026-12-31");
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState("");

  const generate = async () => {
    if (!start || !end || start > end) {
      setError("Choose a valid start and end date.");
      return;
    }
    setError("");
    setRows(await utilizationReportAction(start, end));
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
        <button className="btn btn-primary" onClick={generate}>Generate Report</button>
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
      <p className="muted center small">Counts confirmed rentals that overlap the chosen dates.</p>
    </StaffPage>
  );
}
