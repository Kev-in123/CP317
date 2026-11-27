'use client';
// Reservation details at "/customer/reservations/[id]" - opened from View Details on My Reservations.

import { use, useEffect, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { getMyRentals, getVehicle, rentalStatus, countDays, type Rental, type Vehicle } from '../../data';

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <>
      <dt className="text-slate-500">{label}</dt>
      <dd>{value}</dd>
    </>
  );
}

export default function ReservationDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [rental, setRental] = useState<Rental | null | undefined>(undefined); // undefined = still loading
  const [vehicle, setVehicle] = useState<Vehicle | null>(null);

  useEffect(() => {
    async function load() {
      const { current, history } = await getMyRentals();
      const found = [...current, ...history].find((r) => r.id === Number(id)) ?? null;
      setRental(found);
      if (found) setVehicle(await getVehicle(found.vehicleId));
    }
    load();
  }, [id]);

  if (rental === undefined) return null;

  return (
    <main className="flex-1 bg-slate-100 p-6">
      <div className="mx-auto max-w-2xl">
        <Link href="/customer/reservations" className="text-sm text-blue-700 hover:underline">
          ← Back to my reservations
        </Link>
        <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-800">Reservation Details</h1>

        {rental === null ? (
          <p className="rounded-xl bg-white p-6 text-slate-600 shadow">Reservation not found.</p>
        ) : (
          <section className="flex flex-col gap-5 rounded-xl bg-white p-6 shadow sm:flex-row">
            <img
              src="/cars/placeholder.svg"
              alt={rental.vehicleName}
              className="h-40 w-full rounded-lg object-cover sm:w-56"
            />
            <dl className="grid flex-1 grid-cols-[130px_1fr] gap-y-3 text-slate-800">
              <Row label="Reservation #" value={rental.id} />
              <Row label="Status" value={rentalStatus(rental)} />
              <Row label="Vehicle" value={rental.vehicleName} />
              <Row label="Type" value={rental.category} />
              {vehicle && <Row label="Year" value={vehicle.year} />}
              {vehicle && <Row label="Seats" value={vehicle.seats} />}
              {vehicle && <Row label="Transmission" value={vehicle.transmission} />}
              {vehicle && <Row label="Fuel" value={vehicle.fuel} />}
              <Row label="Start date" value={rental.start} />
              <Row label="End date" value={rental.end} />
              <Row label="Days" value={countDays(rental.start, rental.end)} />
              {vehicle && <Row label="Rate" value={`$${vehicle.rate} / day`} />}
              <Row label="Total" value={`$${rental.total}`} />
            </dl>
          </section>
        )}
      </div>
    </main>
  );
}