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

export function getStatus(waitTime: number): StatusInfo {
  if (waitTime <= 30)
    return { label: "Low Wait", color: "bg-emerald-500", bg: "bg-emerald-50", text: "text-emerald-700", ring: "ring-emerald-200" };
  if (waitTime <= 60)
    return { label: "Moderate", color: "bg-amber-500", bg: "bg-amber-50", text: "text-amber-700", ring: "ring-amber-200" };
  return { label: "Busy", color: "bg-red-500", bg: "bg-red-50", text: "text-red-700", ring: "ring-red-200" };
}
