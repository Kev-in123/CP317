"use client";
// REP-1: daily summary, calculated on the server from the shared reservation data.

import { useEffect, useState } from "react";
import { StaffPage } from "@/Components/ui";
import { dailySummaryAction, todayAction } from "@/app/action";

type Summary = Awaited<ReturnType<typeof dailySummaryAction>>;

export default function DailySummary() {
  const [date, setDate] = useState("");
  const [summary, setSummary] = useState<Summary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    todayAction().then((d) => setDate((cur) => cur || d));
  }, []);

  const generate = async () => {
    if (!date) {
      setError("Choose a date.");
      return;
    }
    setError("");
    setSummary(await dailySummaryAction(date));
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
      {error && <p className="error center">{error}</p>}

      {summary && (
        <dl className="stats">
          <div><dt>Reservations</dt><dd>{summary.reservations}</dd></div>
          <div><dt>Active Rentals</dt><dd>{summary.activeRentals}</dd></div>
          <div><dt>Cancellations</dt><dd>{summary.cancellations}</dd></div>
          <div><dt>Revenue</dt><dd>${summary.revenue.toFixed(2)}</dd></div>
        </dl>
      )}
      <p className="muted center small">
        Reservations and cancellations are counted by pickup date. Active rentals are cars out on that date;
        revenue is their daily rate.
      </p>
    </StaffPage>
  );
}
