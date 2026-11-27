'use client';
// Customer dashboard (/customer) - the first page after a customer logs in.
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { getCurrentCustomer, logout, type Customer } from './data';

export default function CustomerDashboard() {
  const router = useRouter();
  const [customer, setCustomer] = useState<Customer | null>(null);

  // When the page opens, ask who is logged in.
  useEffect(() => {
    getCurrentCustomer().then(setCustomer);
  }, []);

  async function handleLogout() {
    await logout();
    router.push('/login');
  }

  return (
    <main className="flex flex-1 items-center justify-center bg-slate-100 p-6">
      <section className="w-full max-w-md rounded-xl bg-white p-8 text-center shadow">
        <h1 className="text-2xl font-bold tracking-wide text-slate-800">CUSTOMER DASHBOARD</h1>
        {customer && <p className="mt-2 text-slate-500">Welcome, {customer.name}</p>}

        <div className="mt-8 flex flex-col gap-3">
          <Link
            href="/customer/search"
            className="rounded-lg bg-blue-700 px-4 py-3 font-medium text-white hover:bg-blue-800"
          >
            Search Vehicles
          </Link>
          <Link
            href="/customer/reservations"
            className="rounded-lg bg-blue-700 px-4 py-3 font-medium text-white hover:bg-blue-800"
          >
            My Reservations / Rental History
          </Link>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-slate-300 px-4 py-3 font-medium text-slate-700 hover:bg-slate-50"
          >
            Logout
          </button>
        </div>
      </section>
    </main>
  );
}