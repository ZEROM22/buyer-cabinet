import type { MatchedItem, Order, OrderItem, PendingItem } from '../data/types'
import { formatMoney } from './money'
import { countOf, OF_POSITIONS } from './plural'

export function splitItems(items: OrderItem[]) {
  return {
    matched: items.filter((item): item is MatchedItem => item.status === 'matched'),
    pending: items.filter((item): item is PendingItem => item.status === 'pending'),
  }
}

/** More groups than this turn into a count, so a long list does not flood the page. */
const MAX_GROUPS = 5

/** «№ 10», «№ 2, 5, 7–10». Three or more numbers in a row become a range. null if the list is too long. */
export function formatItemIds(ids: number[]): string | null {
  const sorted = [...ids].sort((a, b) => a - b)
  const groups: string[] = []
  for (let i = 0; i < sorted.length; i++) {
    let end = i
    while (end + 1 < sorted.length && sorted[end + 1] === sorted[end] + 1) end++
    if (end - i >= 2) {
      // Word joiners keep «7–10» on one line.
      groups.push(`${sorted[i]}\u2060–\u2060${sorted[end]}`)
      i = end
    } else {
      groups.push(String(sorted[i]))
    }
  }
  return groups.length <= MAX_GROUPS ? `№\u00a0${groups.join(', ')}` : null
}

export interface Total {
  label: string
  /** «9 из 10 позиций». */
  scope: string
  /** null while nothing has a price. */
  amount: string | null
  note: string | null
  /** Which items the sum leaves out, or null if it covers them all. */
  excluded: string | null
}

export function getTotal(order: Order): Total {
  const { matched, pending } = splitItems(order.items)
  const scope = `${matched.length}\u00a0из ${countOf(order.items.length, OF_POSITIONS)}`

  if (matched.length === 0) {
    return { label: 'Сумма', scope, amount: null, note: 'Сумма появится после подбора товаров.', excluded: null }
  }

  const amount = formatMoney(matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0))
  const ids = formatItemIds(pending.map((item) => item.id))
  const count = `${pending.length}\u00a0из\u00a0${order.items.length}`
  const excluded = pending.length > 0 ? `Без учёта позиций в подборе: ${ids ?? count}` : null

  return order.invoice
    ? { label: 'Сумма счёта', scope, amount, note: null, excluded }
    : { label: 'Предварительная сумма', scope, amount, note: 'Цены фиксируются в счёте.', excluded }
}
