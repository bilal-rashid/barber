import { useNavigate } from "react-router-dom";
import type { Shop } from "../types/shop";
import { deriveMetrics, getStatus } from "../utils/status";
import ChairMap from "./ChairMap";
import QueuePeople from "./QueuePeople";

interface ShopCardProps {
  shop: Shop;
}

export default function ShopCard({ shop }: ShopCardProps) {
  const navigate = useNavigate();

  const metrics = deriveMetrics(shop.customers, shop.chairs, shop.avgTime);
  const { inQueue, freeChairs, waitTime } = metrics;
  const status = getStatus(metrics);

  return (
    <button
      type="button"
      onClick={() => navigate(`/shop/${shop.id}`)}
      className="group w-full cursor-pointer rounded-2xl border border-gray-200 bg-white p-5 text-left shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500"
    >
      {/* Top row: name + status badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h3 className="truncate text-lg font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">
            {shop.name}
          </h3>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${status.bg} ${status.text} ${status.ring}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.color}`} />
          {status.label}
        </span>
      </div>

      {/* Stats row */}
      <div className="mt-4 grid grid-cols-3 gap-3">
        <Stat
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
            </svg>
          }
          label="In Queue"
          value={inQueue === 0 ? "None" : String(inQueue)}
        />
        <Stat
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.813 15.904 9 18.75l-.813-2.846a4.5 4.5 0 0 0-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 0 0 3.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 0 0 3.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 0 0-3.09 3.09ZM18.259 8.715 18 9.75l-.259-1.035a3.375 3.375 0 0 0-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 0 0 2.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 0 0 2.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 0 0-2.455 2.456Z" />
            </svg>
          }
          label="Free Chairs"
          value={String(freeChairs)}
        />
        <Stat
          icon={
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
            </svg>
          }
          label="Est. Wait"
          value={waitTime === 0 ? "No wait" : `${waitTime} min`}
        />
      </div>

      {/* Chair map */}
      <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2.5">
        <p className="mb-1.5 text-xs text-gray-400">Chairs</p>
        <ChairMap totalChairs={shop.chairs} occupiedChairs={Math.min(shop.customers, shop.chairs)} />
      </div>

      {/* Waiting queue */}
      {inQueue > 0 && (
        <div className="mt-3 rounded-xl bg-gray-50 px-3 py-2.5">
          <p className="mb-1.5 text-xs text-gray-400">Waiting ({inQueue})</p>
          <QueuePeople count={inQueue} size="sm" />
        </div>
      )}

      {/* Bottom CTA hint */}
      <div className="mt-4 flex items-center gap-1 text-xs font-medium text-gray-400 group-hover:text-indigo-500 transition-colors">
        View details
        <svg className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 4.5l7.5 7.5-7.5 7.5" />
        </svg>
      </div>
    </button>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-gray-50 px-3 py-2.5">
      <div className="flex items-center gap-1.5 text-gray-400">
        {icon}
        <span className="text-xs">{label}</span>
      </div>
      <p className="mt-1 text-sm font-semibold text-gray-900">{value}</p>
    </div>
  );
}
