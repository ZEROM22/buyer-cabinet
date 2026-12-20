import type { OrderItem } from '../data/types'

const RANGE = /^(\d+)\s*[-–]\s*(\d+)/

/** "2-3 рабочих дня" → "2–3 рабочих дня". */
export function formatEta(eta: string): string {
  return eta.replace(RANGE, '$1–$2')
}

/** Upper bound in days: "5-7 …" → 7, "3 …" → 3, no number → null. */
export function maxDays(eta: string): number | null {
  const match = /^(\d+)(?:\s*[-–]\s*(\d+))?/.exec(eta)
  return match ? Number(match[2] ?? match[1]) : null
}

/** The order ships when its slowest item is ready, so its lead time is the longest one. */
export function longestEta(items: OrderItem[]): string | null {
  let longest: { days: number; eta: string } | null = null
  for (const item of items) {
    if (item.status !== 'matched' || item.shippingEta === null) continue
    const days = maxDays(item.shippingEta)
    if (days !== null && (longest === null || days > longest.days)) longest = { days, eta: item.shippingEta }
  }
  return longest && formatEta(longest.eta)
}
