'use client';
// Vehicle Details / Reservation at "/customer/vehicles/1", "/customer/vehicles/2", ... (UI-3, RES-1)
// Shows car and lets the customer book it.
import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  getVehicle, getCurrentCustomer, createReservation, countDays, todayString,
  type Vehicle, type Customer, type Reservation,
} from '../../data';

// The car's id comes from the web address, which Next.js only knows once the page opens,
// so the page waits for it inside <Suspense> (the project's next.config.ts requires this).
export default function VehicleDetailsPage() {
  return (
    <Suspense fallback={null}>
      <VehicleDetails />
    </Suspense>
  );
}

function VehicleDetails() {
  const params = useParams();
  const vehicleId = Number(params.id);   // "/customer/vehicles/2" → 2

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [loading, setLoading] = useState(true);

  // The booking form.
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');

  // Filled in once the booking works. Switches the page to the confirmation
  const [booked, setBooked] = useState<Reservation | null>(null);

  // When the page opens, load the car and the logged-in customer.
  useEffect(() => {
    getVehicle(vehicleId).then(v => {
      setVehicle(v);
      setLoading(false);
    });
    getCurrentCustomer().then(setCustomer);

    // When the customer leaves this page, empty the form.
    // (Next.js remembers a page's old state, so without this the old booking would still show next time.)
    return () => {
      setStart('');
      setEnd('');
      setAgreed(false);
      setError('');
      setBooked(null);
    };
  }, [vehicleId]);

  async function handleReserve() {
    const result = await createReservation(vehicleId, start, end);
    if (result.ok) {
      setError('');
      setBooked(result.reservation);
    } else {
      setError(result.error);
    }
  }

  if (loading) {
    return null;
  }

  // Car doesnt exist or is inactive.
  if (!vehicle) {
    return (
      <main className="flex flex-1 items-center justify-center bg-slate-100 p-6">
        <section className="rounded-xl bg-white p-8 text-center shadow">
          <p className="text-slate-700">Sorry, that vehicle could not be found.</p>
          <Link href="/customer/search" className="mt-4 inline-block text-blue-700 hover:underline">
            ← Back to search
          </Link>
        </section>
      </main>
    );
  }

  // Confirmation (after Create Reservation works)
  if (booked) {
    return (
      <main className="flex flex-1 items-center justify-center bg-slate-100 p-6">
        <section className="w-full max-w-md rounded-xl bg-white p-8 shadow">
          <h1 className="text-2xl font-bold text-slate-800">Reservation confirmed</h1>
          <p className="mt-1 text-green-700">Your {vehicle.make} {vehicle.model} is booked.</p>

          <dl className="mt-6 grid grid-cols-2 gap-y-2 text-slate-700">
            <dt className="text-slate-500">Reservation #</dt> <dd>{booked.id}</dd>
            <dt className="text-slate-500">Vehicle</dt>       <dd>{vehicle.make} {vehicle.model}</dd>
            <dt className="text-slate-500">Start date</dt>    <dd>{booked.start}</dd>
            <dt className="text-slate-500">End date</dt>      <dd>{booked.end}</dd>
            <dt className="text-slate-500">Total</dt>         <dd className="font-semibold">${booked.total}</dd>
          </dl>

          <div className="mt-8 flex flex-col gap-3">
            <Link href="/customer/reservations" className="rounded-lg bg-blue-700 px-4 py-3 text-center font-medium text-white hover:bg-blue-800">
              View My Reservations
            </Link>
            <Link href="/customer/search" className="rounded-lg border border-slate-300 px-4 py-3 text-center font-medium text-slate-700 hover:bg-slate-50">
              Back to search
            </Link>
          </div>
        </section>
      </main>
    );
  }

  // Car details + booking form
  // Days is 0 until both dates are picked and the end is after the start
  const days = start && end && end > start ? countDays(start, end) : 0;

  return (
    <main className="flex-1 bg-slate-100 p-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/customer/search" className="text-sm text-blue-700 hover:underline">← Back to search</Link>

        <section className="mt-2 flex flex-col gap-6 rounded-xl bg-white p-6 shadow md:flex-row">
          {/* Left: picture + details */}
          <div className="md:w-80">
            <img src={vehicle.image} alt={vehicle.make + ' ' + vehicle.model} className="w-full rounded-lg" />
            <ul className="mt-4 space-y-1 text-sm text-slate-600">
              <li>Year: {vehicle.year}</li>
              <li>Seats: {vehicle.seats}</li>
              <li>Transmission: {vehicle.transmission}</li>
              <li>Fuel: {vehicle.fuel}</li>
            </ul>
          </div>

          {/* Right: reservation form */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-slate-800">Vehicle Details / Reservation</h1>

            <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-1 text-slate-700">
              <dt className="text-slate-500">Customer:</dt> <dd>{customer ? customer.name : 'Not logged in'}</dd>
              <dt className="text-slate-500">Vehicle:</dt>  <dd>{vehicle.make} {vehicle.model}</dd>
              <dt className="text-slate-500">Type:</dt>     <dd>{vehicle.category}</dd>
              <dt className="text-slate-500">Rate:</dt>     <dd>${vehicle.rate} / day</dd>
            </dl>

            <div className="mt-6 flex flex-wrap gap-4">
              <label className="flex flex-col text-sm text-slate-600">
                Start Date
                <input
                  type="date"
                  min={todayString()}
                  value={start}
                  onChange={e => { setStart(e.target.value); setError(''); }}
                  className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                />
              </label>
              <label className="flex flex-col text-sm text-slate-600">
                End Date
                <input
                  type="date"
                  min={start || todayString()}
                  value={end}
                  onChange={e => { setEnd(e.target.value); setError(''); }}
                  className="mt-1 rounded-lg border border-slate-300 px-3 py-2 text-slate-800"
                />
              </label>
            </div>

            {days > 0 && (
              <p className="mt-4 text-slate-700">
                {days} {days === 1 ? 'day' : 'days'} × ${vehicle.rate} = <span className="font-semibold">${days * vehicle.rate}</span>
              </p>
            )}

            <label className="mt-6 flex items-center gap-2 text-slate-700">
              <input
                type="checkbox"
                checked={agreed}
                onChange={e => setAgreed(e.target.checked)}
                className="h-4 w-4"
              />
              I agree to the rental terms.
            </label>

            {error && <p className="mt-4 text-red-700">{error}</p>}

            <button
              onClick={handleReserve}
              disabled={!agreed}
              className="mt-4 rounded-lg bg-blue-700 px-6 py-3 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Create Reservation
            </button>
            {!agreed && <p className="mt-2 text-sm text-slate-500">Tick the box above to enable this button.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}