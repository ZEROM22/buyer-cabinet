import type { MatchedItem, Order } from '../data/types'

const RANGE = /^(\d+)\s*[-–]\s*(\d+)/
const SINGLE = /^(\d+)/

/** "2-3 рабочих дня после оплаты" → "2–3 рабочих дня после оплаты" (typographic dash, words untouched). */
export function formatEta(eta: string): string {
  return eta.replace(RANGE, '$1–$2')
}

/** Upper bound in days, or null when the text has no leading number. */
export function etaMaxDays(eta: string): number | null {
  const range = RANGE.exec(eta)
  if (range) return Number(range[2])
  const single = SINGLE.exec(eta)
  return single ? Number(single[1]) : null
}

export interface OrderLeadTime {
  /** Formatted lead time of the slowest items, e.g. "5–7 рабочих дней после оплаты". */
  text: string
  /** Items that define it (the slowest ones). */
  itemIds: number[]
}

/**
 * The order ships when its slowest matched item is ready, so the order lead time is the longest item lead time.
 * Items with an unknown or unparseable lead time are ignored; null when none is known.
 */
export function orderLeadTime(order: Pick<Order, 'items'>): OrderLeadTime | null {
  let best: { days: number; items: MatchedItem[] } | null = null
  for (const item of order.items) {
    if (item.status !== 'matched' || item.shippingEta === null) continue
    const days = etaMaxDays(item.shippingEta)
    if (days === null) continue
    if (best === null || days > best.days) best = { days, items: [item] }
    else if (days === best.days) best.items.push(item)
  }
  if (best === null) return null
  return { text: formatEta(best.items[0].shippingEta!), itemIds: best.items.map((item) => item.id) }
}
