'use client';
// My Reservations / Rental History at "/customer/reservations" (RES-3 my rentals, RES-2 cancel).
// Layout follows the wireframe: CURRENT RESERVATIONS on top, RENTAL HISTORY below.

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMyRentals, cancelReservation, rentalStatus, canCancel, type Rental } from '../data';

export default function MyReservationsPage() {
  const [current, setCurrent] = useState<Rental[]>([]);
  const [history, setHistory] = useState<Rental[]>([]);
  const [loading, setLoading] = useState(true);

  const [confirmingId, setConfirmingId] = useState<number | null>(null);   // which booking asks "are you sure?"
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  // Load (or reload) this customer's reservations.
  function loadRentals() {
    getMyRentals().then(result => {
      setCurrent(result.current);
      setHistory(result.history);
      setLoading(false);
    });
  }
// Load the bookings when the page opens
  useEffect(() => {
    loadRentals();
  }, []);
// "Yes, cancel" button
  async function handleCancel(id: number) {
    const result = await cancelReservation(id);
    setConfirmingId(null);
    if (result.ok) {
      setError('');
      setMessage('Reservation #' + id + ' was cancelled. The vehicle is available to others again.');
      loadRentals();   // the booking moves down to Rental History
    } else {
      setMessage('');
      setError(result.error);
    }
  }

  // One reservation card (used in both sections).
  function rentalCard(r: Rental) {
    const status = rentalStatus(r);
    return (
      <article key={r.id} className="flex flex-col gap-4 rounded-xl bg-white p-4 shadow sm:flex-row">
        <img src="/cars/placeholder.svg" alt={r.vehicleName} className="h-28 w-full rounded-lg object-cover sm:w-44" />

        <div className="flex-1">
          <div className="flex items-center gap-3">
            <h3 className="text-lg font-semibold text-slate-800">{r.vehicleName}</h3>
            <span className={
              'rounded-full px-3 py-0.5 text-xs font-medium ' +
              (status === 'Cancelled' ? 'bg-slate-200 text-slate-600' :
               status === 'Completed' ? 'bg-green-100 text-green-800' :
               'bg-blue-100 text-blue-800')
            }>
              {status}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">Reservation #{r.id} · {r.category}</p>
          <p className="mt-2 text-slate-700">{r.start} → {r.end}</p>
          <p className="font-medium text-slate-800">Total: ${r.total}</p>
        </div>

        <div className="flex flex-col justify-end gap-2 sm:w-48">
          <Link
            href={'/customer/vehicles/' + r.vehicleId}
            className="rounded-lg border border-slate-300 px-4 py-2 text-center text-slate-700 hover:bg-slate-50"
          >
            View Details
          </Link>

          {canCancel(r) && confirmingId !== r.id && (
            <button
              onClick={() => setConfirmingId(r.id)}
              className="rounded-lg border border-red-300 px-4 py-2 text-red-700 hover:bg-red-50"
            >
              Cancel Reservation
            </button>
          )}

          {confirmingId === r.id && (
            <div className="rounded-lg bg-red-50 p-2 text-center text-sm text-red-800">
              Cancel this booking?
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => handleCancel(r.id)}
                  className="flex-1 rounded-lg bg-red-700 px-2 py-1 text-white hover:bg-red-800"
                >
                  Yes, cancel
                </button>
                <button
                  onClick={() => setConfirmingId(null)}
                  className="flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1 text-slate-700"
                >
                  Keep it
                </button>
              </div>
            </div>
          )}
        </div>
      </article>
    );
  }

  if (loading) {
    return null;
  }

  return (
    <main className="flex-1 bg-slate-100 p-6">
      <div className="mx-auto max-w-4xl">
        <Link href="/customer" className="text-sm text-blue-700 hover:underline">← Back to dashboard</Link>
        <h1 className="mt-2 mb-4 text-2xl font-bold text-slate-800">My Reservations</h1>

        {message && <p className="mb-4 rounded-lg bg-green-50 p-3 text-green-800">{message}</p>}
        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}

        <h2 className="mb-3 text-sm font-bold tracking-wide text-slate-600">CURRENT RESERVATIONS</h2>
        {current.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-slate-600 shadow">
            You have no upcoming reservations.{' '}
            <Link href="/customer/search" className="text-blue-700 hover:underline">Search vehicles</Link>
          </p>
        ) : (
          <div className="flex flex-col gap-3">{current.map(rentalCard)}</div>
        )}

        <h2 className="mt-8 mb-3 text-sm font-bold tracking-wide text-slate-600">RENTAL HISTORY</h2>
        {history.length === 0 ? (
          <p className="rounded-xl bg-white p-6 text-slate-600 shadow">No past rentals yet.</p>
        ) : (
          <div className="flex flex-col gap-3">{history.map(rentalCard)}</div>
        )}
      </div>
    </main>
  );
}