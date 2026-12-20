import type { MatchedItem, Order, PendingItem } from '../data/types'
import { formatMoney, sumKopecks } from './money'
import { countOf, POSITION, POSITION_GENITIVE, pluralRu } from './plural'

export interface Totals {
  matched: MatchedItem[]
  pending: PendingItem[]
  totalCount: number
  matchedKopecks: number
  /** Every item is matched, nothing can be added to the sum. */
  isComplete: boolean
  /** No invoice yet: prices are not fixed. */
  isPreliminary: boolean
}

export function getTotals(order: Order): Totals {
  const matched = order.items.filter((item): item is MatchedItem => item.status === 'matched')
  const pending = order.items.filter((item): item is PendingItem => item.status === 'pending')
  return {
    matched,
    pending,
    totalCount: order.items.length,
    matchedKopecks: sumKopecks(matched.map((item) => item.lineTotalKopecks)),
    isComplete: pending.length === 0,
    isPreliminary: order.invoice === null,
  }
}

/** "10" / "7, 8 и 10" — item numbers for running text. */
export function itemNumberList(items: readonly { id: number }[]): string {
  const ids = items.map((item) => String(item.id))
  return ids.length > 1 ? `${ids.slice(0, -1).join(', ')} и ${ids[ids.length - 1]}` : (ids[0] ?? '')
}

export interface TotalsView {
  /** "Итого по счёту: 9 из 10 позиций". */
  label: string
  /** Formatted sum, or null when nothing is priced yet. */
  amount: string | null
  /** Why the sum is what it is and whether it can still change. */
  caption: string
  isPreliminary: boolean
  isFinal: boolean
}

export function getTotalsView(order: Order): TotalsView {
  const totals = getTotals(order)
  const { matched, pending, totalCount } = totals
  const ofTotal = `${matched.length} из ${totalCount}\u00a0${pluralRu(totalCount, POSITION_GENITIVE)}`

  if (matched.length === 0) {
    return {
      label: 'Итого',
      amount: null,
      caption: 'Сумма появится, когда мы подберём товары и назовём цены.',
      isPreliminary: true,
      isFinal: false,
    }
  }

  if (totals.isPreliminary) {
    const rest = pending.length > 0 ? ` Ещё ${countOf(pending.length, POSITION)} в подборе — сумма вырастет.` : ''
    return {
      label: `Предварительно: ${ofTotal}`,
      amount: formatMoney(totals.matchedKopecks),
      caption: `Цены зафиксируем в счёте.${rest}`,
      isPreliminary: true,
      isFinal: false,
    }
  }

  if (pending.length === 0) {
    return {
      label: `Итого по счёту: ${ofTotal}`,
      amount: formatMoney(totals.matchedKopecks),
      caption: 'Все позиции заявки вошли в счёт.',
      isPreliminary: false,
      isFinal: true,
    }
  }

  const numbers = itemNumberList(pending)
  const caption =
    pending.length === 1
      ? `Без позиции\u00a0${numbers}: она ещё в подборе. Её стоимость придёт отдельным счётом, поэтому сумма заявки может вырасти.`
      : `Без позиций ${numbers}: они ещё в подборе. Их стоимость придёт отдельным счётом, поэтому сумма заявки может вырасти.`
  return {
    label: `Итого по счёту: ${ofTotal}`,
    amount: formatMoney(totals.matchedKopecks),
    caption,
    isPreliminary: false,
    isFinal: false,
  }
}
