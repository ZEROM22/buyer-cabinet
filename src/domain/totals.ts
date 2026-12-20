import type { MatchedItem, Order, OrderItem, PendingItem } from '../data/types'
import { formatMoney } from './money'
import { countOf, OF_POSITIONS, plural, POSITION } from './plural'

export function splitItems(items: OrderItem[]) {
  return {
    matched: items.filter((item): item is MatchedItem => item.status === 'matched'),
    pending: items.filter((item): item is PendingItem => item.status === 'pending'),
  }
}

/** «позиция 10» or «позиции 7 и 10». */
export function itemNumbers(items: { id: number }[]): string {
  const ids = items.map((item) => item.id)
  const list = ids.length > 1 ? `${ids.slice(0, -1).join(', ')} и ${ids.at(-1)}` : String(ids[0])
  return `${plural(ids.length, POSITION)}\u00a0${list}`
}

export interface Total {
  label: string
  /** «9 из 10 позиций». */
  scope: string
  /** null while nothing has a price. */
  amount: string | null
  note: string
  /** The sum can still grow: some items are not priced yet. */
  canGrow: boolean
}

export function getTotal(order: Order): Total {
  const { matched, pending } = splitItems(order.items)
  const scope = `${matched.length} из ${countOf(order.items.length, OF_POSITIONS)}`
  const amount = formatMoney(matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0))
  const canGrow = pending.length > 0

  if (matched.length === 0) {
    return { label: 'Сумма', scope, amount: null, note: 'Рассчитаем после подбора.', canGrow }
  }
  if (!order.invoice) {
    const rest = canGrow ? ` В подборе ещё ${countOf(pending.length, POSITION)}.` : ''
    return { label: 'Предварительная сумма', scope, amount, note: `Цены зафиксируем в счёте.${rest}`, canGrow }
  }
  if (!canGrow) {
    return { label: 'Сумма счёта', scope, amount, note: 'В счёт вошли все позиции заявки.', canGrow }
  }
  const one = pending.length === 1
  const note =
    `${capitalize(itemNumbers(pending))} ещё в подборе и в счёт не ${one ? 'вошла' : 'вошли'}. ` +
    `${one ? 'Её' : 'Их'} выставим отдельным счётом, общая сумма заявки может вырасти.`
  return { label: 'Сумма счёта', scope, amount, note, canGrow }
}

export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1)
}
