export interface StatusInfo {
  label: string;
  color: string;
  bg: string;
  text: string;
  ring: string;
}

export interface ShopMetrics {
  nowServing: number;
  inQueue: number;
  freeChairs: number;
  waitTime: number;
}

/**
 * Derive all KPIs from total customers, chair count, and avg service time.
 * Wait time accounts for parallel chairs:
 *   e.g. 4 in queue + 2 chairs + 25 min avg → ceil(4/2) × 25 = 50 min
 */
export function deriveMetrics(customers: number, chairs: number, avgTime: number): ShopMetrics {
  const nowServing = Math.min(customers, chairs);
  const inQueue = Math.max(0, customers - chairs);
  const freeChairs = Math.max(0, chairs - customers);
  const waitTime = chairs > 0 ? Math.ceil(inQueue / chairs) * avgTime : 0;
  return { nowServing, inQueue, freeChairs, waitTime };
}

export function getStatus(metrics: ShopMetrics): StatusInfo {
  const { inQueue, freeChairs, waitTime, nowServing } = metrics;
  const chairs = nowServing + freeChairs; // total chairs

  // Nobody in the shop at all
  if (nowServing === 0 && inQueue === 0)
    return { label: "Empty", color: "bg-gray-400", bg: "bg-gray-50", text: "text-gray-600", ring: "ring-gray-200" };

  // Chairs available, no queue — walk right in
  if (freeChairs > 0 && inQueue === 0)
    return { label: "Available", color: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200" };

  // All chairs taken but nobody waiting yet — hurry up
  if (freeChairs === 0 && inQueue === 0)
    return { label: "Filling Up", color: "bg-sky-500", bg: "bg-sky-50", text: "text-sky-700", ring: "ring-sky-200" };

  // Queue exists — use WORSE of two signals (wait time OR queue-to-chairs ratio)
  // Busy: queue exceeds chair count OR wait > 30 min
  if (inQueue > chairs || waitTime > 30)
    return { label: "Busy", color: "bg-red-500", bg: "bg-red-50", text: "text-red-700", ring: "ring-red-200" };

  // Moderate Wait: queue is over half of chairs OR wait > 15 min
  if (inQueue > Math.ceil(chairs / 2) || waitTime > 15)
    return { label: "Moderate Wait", color: "bg-orange-500", bg: "bg-orange-50", text: "text-orange-700", ring: "ring-orange-200" };

  // Short Wait: small queue, manageable turnaround
  return { label: "Short Wait", color: "bg-amber-400", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200" };
}
