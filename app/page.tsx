import Link from "next/link";

const FEATURES = [
  {
    title: "Find a vehicle",
    text: "Browse available sedans, SUVs and trucks and filter by type or make.",
  },
  {
    title: "Book in minutes",
    text: "Pick your dates, review the total and confirm your reservation.",
  },
  {
    title: "Manage your trips",
    text: "See current reservations and rental history, and cancel upcoming bookings.",
  },
];

// Homepage: the first screen of the app.
export default function Home() {
  return (
    <main className="min-h-screen bg-slate-100 p-6">
      <div className="mx-auto max-w-4xl">
        <header className="mb-6 flex items-center justify-between">
          <span className="font-bold tracking-wider text-slate-800">CAR RENTAL SYSTEM</span>
          <Link
            href="/login"
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm text-slate-700 hover:bg-slate-50"
          >
            Login
          </Link>
        </header>

        <section className="rounded-xl bg-white px-6 py-14 text-center shadow">
          <h1 className="text-3xl font-bold leading-tight text-slate-800 sm:text-4xl">
            Rent the right car for your trip
          </h1>
          <p className="mx-auto mt-3 max-w-lg text-slate-500">
            Find and reserve a vehicle, or manage the fleet as staff. Everything in one place.
          </p>
          <Link
            href="/login"
            className="mt-7 inline-block rounded-lg bg-blue-700 px-8 py-3 font-medium text-white hover:bg-blue-800"
          >
            Login to get started
          </Link>
        </section>

        <section className="mt-4 flex flex-wrap gap-4">
          {FEATURES.map((f) => (
            <article key={f.title} className="min-w-60 flex-1 rounded-xl bg-white p-5 shadow">
              <h2 className="text-lg font-semibold text-slate-800">{f.title}</h2>
              <p className="mt-1 text-sm text-slate-500">{f.text}</p>
            </article>
          ))}
        </section>

        <p className="mt-6 text-center text-sm text-slate-500">
          Staff? Use the same login page with your staff account.
        </p>
      </div>
    </main>
  );
}