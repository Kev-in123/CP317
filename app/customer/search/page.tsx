'use client';
// Search Vehicles at "/customer/search" (UI-1 search, UI-2 filter).
// Layout follows the wireframe: filter sidebar on the left, search bar + results on the right.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getVehicles, type Vehicle } from '../data';

// The checkboxes in the sidebar (same categories as lib/vehicles.ts)
const VEHICLE_TYPES = ['Sedan', 'SUV', 'Truck'];

export default function SearchVehiclesPage() {
  // All active cars, loaded from data.ts when the page opens.
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);

  // What the customer is typing / ticking right now.
  const [keyword, setKeyword] = useState('');                        // top search bar
  const [checkedTypes, setCheckedTypes] = useState<string[]>([]);    // sidebar checkboxes
  const [makeModel, setMakeModel] = useState('');                    // sidebar text box

  // The sidebar filters that are actually being used (saved when "Apply Filters" is clicked).
  const [appliedTypes, setAppliedTypes] = useState<string[]>([]);
  const [appliedMakeModel, setAppliedMakeModel] = useState('');

  useEffect(() => {
    getVehicles().then(setVehicles);
  }, []);

  // Tick or untick one checkbox.
  function toggleType(type: string) {
    if (checkedTypes.includes(type)) {
      setCheckedTypes(checkedTypes.filter(t => t !== type));   // remove it
    } else {
      setCheckedTypes([...checkedTypes, type]);                // add it
    }
  }
  // save the sidebar choices so the results update
  function applyFilters() {
    setAppliedTypes(checkedTypes);
    setAppliedMakeModel(makeModel);
  }
  // reset everything back to showing all cars
  function clearFilters() {
    setKeyword('');
    setCheckedTypes([]);
    setMakeModel('');
    setAppliedTypes([]);
    setAppliedMakeModel('');
  }

  // Does this car match all the filters? (An empty filter matches every car.)
  function matchesFilters(v: Vehicle) {
    const name = (v.make + ' ' + v.model).toLowerCase();
    const allInfo = (v.year + ' ' + v.make + ' ' + v.model + ' ' + v.category + ' ' + v.fuel).toLowerCase();

    // 1. Search bar: the typed word must appear somewhere in the car's info.
    if (!allInfo.includes(keyword.toLowerCase().trim())) {
      return false;
    }
    // 2. Checkboxes: if any are applied, the car's type must be one of them.
    if (appliedTypes.length > 0 && !appliedTypes.includes(v.category)) {
      return false;
    }
    // 3. Make / Model box: the car's name must contain what was typed.
    if (!name.includes(appliedMakeModel.toLowerCase().trim())) {
      return false;
    }
    return true;
  }

  const results = vehicles.filter(matchesFilters);

  return (
    <main className="flex-1 bg-slate-100 p-6">
      <div className="mx-auto max-w-6xl">
        <Link href="/customer" className="text-sm text-blue-700 hover:underline">← Back to dashboard</Link>
        <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-800">Search Vehicles</h1>

        <div className="flex flex-col gap-6 md:flex-row">
          {/* ---------- Filter sidebar ---------- */}
          <aside className="h-fit w-full shrink-0 rounded-xl bg-white p-5 shadow md:w-60">
            <h2 className="mb-4 text-lg font-semibold text-slate-800">Filters</h2>

            <h3 className="mb-2 text-sm font-semibold text-slate-600">Vehicle Type</h3>
            <div className="mb-5 flex flex-col gap-2">
              {VEHICLE_TYPES.map(type => (
                <label key={type} className="flex items-center gap-2 text-slate-700">
                  <input
                    type="checkbox"
                    checked={checkedTypes.includes(type)}
                    onChange={() => toggleType(type)}
                    className="h-4 w-4"
                  />
                  {type}
                </label>
              ))}
            </div>

            <h3 className="mb-2 text-sm font-semibold text-slate-600">Make / Model</h3>
            <input
              value={makeModel}
              onChange={e => setMakeModel(e.target.value)}
              placeholder="Ex: Honda"
              className="mb-5 w-full rounded-lg border border-slate-300 px-3 py-2"
            />

            <button
              onClick={applyFilters}
              className="w-full rounded-lg bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800"
            >
              Apply Filters
            </button>
            <button
              onClick={clearFilters}
              className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50"
            >
              Clear
            </button>
          </aside>

          {/* ---------- Search bar + results ---------- */}
          <section className="flex-1">
            <input
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder="Search cars or keywords"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 shadow-sm"
            />
            <p className="my-3 text-sm text-slate-500">{results.length} results</p>

            {results.length === 0 && (
              <p className="rounded-xl bg-white p-6 text-slate-600 shadow">
                No vehicles match your search. Try different filters.
              </p>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {results.map(v => (
                <article key={v.id} className="overflow-hidden rounded-xl bg-white shadow">
                  <img src={v.image} alt={v.make + ' ' + v.model} className="h-40 w-full object-cover" />
                  <div className="p-4">
                    <h3 className="text-lg font-semibold text-slate-800">{v.make} {v.model}</h3>
                    <p className="text-sm text-slate-500">{v.year} · {v.category} · {v.seats} seats</p>
                    <p className="mt-2 font-medium text-slate-800">${v.rate} / day</p>
                    <Link
                      href={'/customer/vehicles/' + v.id}
                      className="mt-3 block rounded-lg bg-blue-700 px-4 py-2 text-center font-medium text-white hover:bg-blue-800"
                    >
                      View Details
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}