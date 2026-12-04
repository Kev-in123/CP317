"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CATEGORIES, vehicleName } from "../lib/staff";
import { getAllVehiclesAction } from "@/app/action";
import type { Vehicle } from "../lib/vehicles";
import { VehicleImage } from "@/Components/ui";

type Props = {
  actionLabel: string;
  hrefFor: (id: number) => string;
  danger?: boolean;
  /** only list vehicles that are currently active */
  onlyActive?: boolean;
};

type Applied = { cats: string[]; make: string };

/** Filter sidebar + search + grid, used by both Edit and Remove vehicle pages. */
export default function VehicleBrowser({ actionLabel, hrefFor, danger, onlyActive }: Props) {
  const [query, setQuery] = useState("");
  const [cats, setCats] = useState<string[]>([]);
  const [make, setMake] = useState("");
  const [applied, setApplied] = useState<Applied>({ cats: [], make: "" });
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  useEffect(() => {
    getAllVehiclesAction().then(setVehicles).catch(() => setVehicles([]));
  }, []);

  const q = query.trim().toLowerCase();
  const results = vehicles.filter((v) => {
    if (onlyActive && !v.availability) return false;
    if (applied.cats.length && !applied.cats.includes(String(v.category))) return false;
    const name = vehicleName(v).toLowerCase();
    if (applied.make && !name.includes(applied.make.toLowerCase())) return false;
    if (q && !(name + " " + String(v.category).toLowerCase()).includes(q)) return false;
    return true;
  });

  const toggle = (c: string) =>
    setCats((l) => (l.includes(c) ? l.filter((x) => x !== c) : [...l, c]));

  const clear = () => {
    setCats([]);
    setMake("");
    setQuery("");
    setApplied({ cats: [], make: "" });
  };

  return (
    <div className="browser">
      <aside className="filters">
        <h2>Filters</h2>
        <h3>Vehicle Type</h3>
        {CATEGORIES.map((c) => (
          <label key={c} className="check">
            <input type="checkbox" checked={cats.includes(c)} onChange={() => toggle(c)} />
            {c}
          </label>
        ))}
        <h3>Make / Model</h3>
        <input
          className="input"
          placeholder="Ex: Honda"
          value={make}
          onChange={(e) => setMake(e.target.value)}
        />
        <button className="btn btn-primary" onClick={() => setApplied({ cats, make })}>
          Apply Filters
        </button>
        <button className="btn" onClick={clear}>
          Clear
        </button>
      </aside>

      <section>
        <input
          className="input search"
          placeholder="Search cars or keywords"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <p className="count">{results.length} results</p>
        <div className="vehicle-grid">
          {results.map((v) => (
            <article key={v.id} className="card">
              <VehicleImage />
              <div className="card-body">
                <div className="row-title">
                  <h4>{vehicleName(v)}</h4>
                  {!v.availability && <span className="pill">Inactive</span>}
                </div>
                <p className="meta">{String(v.category)}</p>
                <p className="price">${v.rate} / day</p>
                <Link href={hrefFor(v.id)} className={"btn " + (danger ? "btn-danger" : "btn-primary")}>
                  {actionLabel}
                </Link>
              </div>
            </article>
          ))}
        </div>
        {results.length === 0 && <p className="muted">No vehicles match your filters.</p>}
      </section>
    </div>
  );
}