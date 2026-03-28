import { useState, useMemo } from "react";
import { useShops } from "../context/ShopsContext";
import ShopCard from "../components/ShopCard";
import { deriveMetrics } from "../utils/status";

type SortOption = "name" | "freeChairs" | "waitTime" | "queueLength";
type ChairFilter = "all" | "available" | "1+" | "2+" | "3+";

const SORT_OPTIONS: { value: SortOption; label: string }[] = [
  { value: "name", label: "Name (A–Z)" },
  { value: "freeChairs", label: "Most Free Chairs" },
  { value: "waitTime", label: "Shortest Wait" },
  { value: "queueLength", label: "Shortest Queue" },
];

const CHAIR_FILTERS: { value: ChairFilter; label: string }[] = [
  { value: "all", label: "All Shops" },
  { value: "available", label: "Has Free Chairs" },
  { value: "1+", label: "1+ Free" },
  { value: "2+", label: "2+ Free" },
  { value: "3+", label: "3+ Free" },
];

export default function ShopListPage() {
  const { shops } = useShops();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortOption>("name");
  const [chairFilter, setChairFilter] = useState<ChairFilter>("all");

  const results = useMemo(() => {
    let list = [...shops];

    // Search
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((s) => s.name.toLowerCase().includes(q));
    }

    // Filter by free chairs
    if (chairFilter !== "all") {
      const minFree = chairFilter === "available" ? 1 : parseInt(chairFilter);
      list = list.filter((s) => deriveMetrics(s.customers, s.chairs, s.avgTime).freeChairs >= minFree);
    }

    // Sort
    list.sort((a, b) => {
      const da = deriveMetrics(a.customers, a.chairs, a.avgTime);
      const db = deriveMetrics(b.customers, b.chairs, b.avgTime);
      switch (sort) {
        case "name":
          return a.name.localeCompare(b.name);
        case "freeChairs":
          return db.freeChairs - da.freeChairs;
        case "waitTime":
          return da.waitTime - db.waitTime;
        case "queueLength":
          return da.inQueue - db.inQueue;
      }
    });

    return list;
  }, [shops, query, sort, chairFilter]);

  return (
    <section>
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight text-gray-900">
          Nearby Barber Shops
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          See live queue status before you visit
        </p>
      </div>

      {/* Search bar */}
      <div className="relative mb-4">
        <svg
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          strokeWidth={1.5}
          stroke="currentColor"
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search barber shops..."
          className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-10 pr-4 text-sm shadow-sm placeholder:text-gray-400 focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
        />
      </div>

      {/* Filters & Sort row */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        {/* Chair filter pills */}
        <div className="flex flex-wrap gap-2">
          {CHAIR_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              onClick={() => setChairFilter(f.value)}
              className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                chairFilter === f.value
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "bg-white text-gray-600 ring-1 ring-inset ring-gray-200 hover:bg-gray-50"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Sort dropdown */}
        <div className="flex items-center gap-2">
          <svg className="h-4 w-4 shrink-0 text-gray-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 7.5 7.5 3m0 0L12 7.5M7.5 3v13.5m13.5-3L16.5 18m0 0L12 13.5m4.5 4.5V4.5" />
          </svg>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as SortOption)}
            className="cursor-pointer rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-xs font-medium text-gray-600 shadow-sm focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results */}
      {results.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((shop) => (
            <ShopCard key={shop.id} shop={shop} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center">
          <p className="text-sm text-gray-500">
            No shops match your filters
          </p>
          <button
            type="button"
            onClick={() => { setQuery(""); setChairFilter("all"); setSort("name"); }}
            className="mt-3 cursor-pointer text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Clear all filters
          </button>
        </div>
      )}

      {/* Result count */}
      <p className="mt-6 text-center text-xs text-gray-400">
        Showing {results.length} of {shops.length} shops
      </p>
    </section>
  );
}
