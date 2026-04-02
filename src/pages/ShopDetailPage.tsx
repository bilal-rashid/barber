import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useShops } from "../context/ShopsContext";
import { deriveMetrics, getStatus } from "../utils/status";
import ChairMap from "../components/ChairMap";
import QueuePeople from "../components/QueuePeople";

export default function ShopDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { shops } = useShops();
  const shop = shops.find((s) => s.id === id);

  // customers tracks both live context changes and manual button presses
  const [manualOffset, setManualOffset] = useState(0);
  const customers = (shop?.customers ?? 0) + manualOffset;
  const prevCustomersRef = useRef(customers);
  const [flash, setFlash] = useState<"in" | "out" | null>(null);

  // Trigger flash animation on customer count change
  useEffect(() => {
    if (customers !== prevCustomersRef.current) {
      setFlash(customers > prevCustomersRef.current ? "in" : "out");
      prevCustomersRef.current = customers;
      const timer = setTimeout(() => setFlash(null), 400);
      return () => clearTimeout(timer);
    }
  }, [customers]);

  if (!shop) {
    return (
      <div className="py-20 text-center">
        <p className="text-lg font-medium text-gray-500">Shop not found</p>
        <Link to="/" className="mt-4 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-500">
          &larr; Back to all shops
        </Link>
      </div>
    );
  }

  // Derived values — single source of truth is `customers`
  const effectiveCustomers = Math.max(0, customers);
  const metrics = deriveMetrics(effectiveCustomers, shop.chairs, shop.avgTime);
  const { nowServing, inQueue, freeChairs, waitTime } = metrics;
  const status = getStatus(metrics);

  return (
    <section className="mx-auto max-w-2xl">
      {/* Back link */}
      <Link
        to="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-gray-500 hover:text-indigo-600 transition-colors"
      >
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
        </svg>
        All Shops
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          {shop.name}
        </h2>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium ring-1 ring-inset ${status.bg} ${status.text} ${status.ring}`}
        >
          <span className={`h-2 w-2 rounded-full ${status.color}`} />
          {status.label}
        </span>
      </div>

      {/* Stats grid */}
      <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-5">
        <StatCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
            </svg>
          }
          label="Now Serving"
          value={nowServing === 0 ? "—" : String(nowServing)}
        />
        <StatCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          }
          label="In Queue"
          value={inQueue === 0 ? "None" : String(inQueue)}
          highlight={flash}
        />
        <StatCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
            </svg>
          }
          label="Free Chairs"
          value={String(freeChairs)}
        />
        <StatCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          }
          label="Est. Wait"
          value={waitTime === 0 ? "No wait" : `${waitTime} min`}
        />
        <StatCard
          icon={
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 0 0 .75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 0 0-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0 1 12 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 0 1-.673-.38m0 0A2.18 2.18 0 0 1 3 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 0 1 3.413-.387m7.5 0V5.25A2.25 2.25 0 0 0 13.5 3h-3a2.25 2.25 0 0 0-2.25 2.25v.894m7.5 0a48.667 48.667 0 0 0-7.5 0" />
            </svg>
          }
          label="Total Chairs"
          value={String(shop.chairs)}
        />
      </div>

      {/* Chair map visualization */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-1 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
            Chair Status
          </h3>
          <span className="text-xs text-gray-400">
            {nowServing} / {shop.chairs} occupied
          </span>
        </div>
        <div className="mt-3 flex justify-center">
          <ChairMap totalChairs={shop.chairs} occupiedChairs={nowServing} size="lg" />
        </div>
        <div className="mt-3 flex items-center justify-center gap-4 text-xs text-gray-400">
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded bg-indigo-100 ring-1 ring-indigo-200" />
            Occupied
          </span>
          <span className="flex items-center gap-1.5">
            <span className="inline-block h-3 w-3 rounded bg-white ring-1 ring-gray-200" />
            Free
          </span>
        </div>
      </div>

      {/* Queue visualization */}
      <div className="mt-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-400">
          Waiting in Queue
        </h3>
        <div
          className={`mt-3 flex justify-center transition-transform duration-200 ${
            flash === "in" ? "scale-105" : flash === "out" ? "scale-95" : ""
          }`}
        >
          <span className="text-7xl font-extrabold tabular-nums text-gray-900 sm:text-8xl">
            {inQueue}
          </span>
        </div>
        <p className="mt-2 text-center text-sm text-gray-500">
          {inQueue === 0
            ? freeChairs > 0
              ? `No one waiting — ${freeChairs} chair${freeChairs > 1 ? "s" : ""} free!`
              : "All chairs occupied — next person will queue"
            : inQueue === 1
              ? "1 person waiting for a chair"
              : `${inQueue} people waiting for a chair`}
        </p>

        {/* Waiting people icons */}
        {inQueue > 0 && (
          <div className="mt-4">
            <QueuePeople count={inQueue} />
          </div>
        )}

        {/* Progress bar */}
        <div className="mx-auto mt-5 h-2 max-w-xs overflow-hidden rounded-full bg-gray-100">
          <div
            className={`h-full rounded-full transition-all duration-500 ease-out ${status.color}`}
            style={{ width: `${Math.min((inQueue / 10) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Demo control panel */}
      <div className="mt-6 rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-6">
        <div className="mb-4 flex items-center gap-2">
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17 17.25 21A2.652 2.652 0 0 0 21 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 1 1-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 0 0 4.486-6.336l-3.276 3.277a3.004 3.004 0 0 1-2.25-2.25l3.276-3.276a4.5 4.5 0 0 0-6.336 4.486c.049.58.025 1.192-.14 1.743" />
          </svg>
          <h3 className="text-sm font-semibold uppercase tracking-wider text-gray-500">
            Demo Control Panel
          </h3>
        </div>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => setManualOffset((o) => o + 1)}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-indigo-500 active:scale-95"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
            </svg>
            Customer IN
          </button>
          <button
            type="button"
            onClick={() => setManualOffset((o) => o - 1)}
            disabled={effectiveCustomers === 0}
            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 transition-all hover:bg-gray-50 active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:active:scale-100"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M22 10.5h-6m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM4 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 10.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
            </svg>
            Customer OUT
          </button>
        </div>
      </div>

      {/* Avg time footnote */}
      <p className="mt-4 text-center text-xs text-gray-400">
        Average service time: {shop.avgTime} min per customer
      </p>
    </section>
  );
}

function StatCard({
  icon,
  label,
  value,
  highlight,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  highlight?: "in" | "out" | null;
}) {
  return (
    <div
      className={`rounded-xl border bg-white px-4 py-3 shadow-sm transition-colors duration-300 ${
        highlight === "in"
          ? "border-emerald-300 bg-emerald-50"
          : highlight === "out"
            ? "border-amber-300 bg-amber-50"
            : "border-gray-200"
      }`}
    >
      <div className="flex items-center gap-1.5 text-gray-400">{icon}<span className="text-xs">{label}</span></div>
      <p className="mt-1 text-lg font-bold text-gray-900">{value}</p>
    </div>
  );
}
