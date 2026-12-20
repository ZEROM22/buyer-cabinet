import rawOrder from './order.json'
import { parseOrder } from './parseOrder'
import type { DemoState, Order, OrderItem, PendingItem, SourceOrder } from './types'

/** The training order, validated once at startup. */
export const SOURCE_ORDER: SourceOrder = parseOrder(rawOrder)

export const DEFAULT_DEMO_STATE: DemoState = 'invoiced'

/** Demo states in process order, with switcher labels (UI language: Russian). */
export const DEMO_STATES: readonly { state: DemoState; label: string }[] = [
  { state: 'received', label: 'Заявка получена' },
  { state: 'matching', label: 'Идёт подбор' },
  { state: 'invoiced', label: 'Счёт выставлен' },
  { state: 'assembling', label: 'Оплачено, сборка' },
  { state: 'shipped', label: 'Отгружено' },
]

/** In the `matching` demo the first six items are already matched; 7–10 are still being matched. */
export const MATCHING_DEMO_MATCHED_IDS: readonly number[] = [1, 2, 3, 4, 5, 6]

export function parseDemoState(value: string | null | undefined): DemoState {
  const found = DEMO_STATES.find((entry) => entry.state === value)
  return found ? found.state : DEFAULT_DEMO_STATE
}

function toPending(item: OrderItem): PendingItem {
  return { id: item.id, clientName: item.clientName, quantity: item.quantity, unit: item.unit, status: 'pending' }
}

/**
 * Builds the order for a demo state. Scenarios change statuses only — matching progress, stage, payment and
 * whether the invoice exists. Prices, quantities and names always come from order.json unchanged.
 */
export function getOrder(state: DemoState, source: SourceOrder = SOURCE_ORDER): Order {
  const base = {
    number: source.number,
    currency: source.currency,
    payer: source.payer,
  }
  const paidFromSource = source.paymentStatus === 'paid' ? 'paid' : 'awaiting'

  switch (state) {
    case 'received':
      return { ...base, stage: 'received', payment: 'not_invoiced', invoice: null, items: source.items.map(toPending) }
    case 'matching':
      return {
        ...base,
        stage: 'matching',
        payment: 'not_invoiced',
        invoice: null,
        items: source.items.map((item) => (MATCHING_DEMO_MATCHED_IDS.includes(item.id) ? item : toPending(item))),
      }
    case 'invoiced':
      // Exactly the training data: invoice for the matched items, payment status as in order.json.
      return { ...base, stage: 'invoiced', payment: paidFromSource, invoice: source.invoice, items: source.items }
    case 'assembling':
      return { ...base, stage: 'assembling', payment: 'paid', invoice: source.invoice, items: source.items }
    case 'shipped':
      return { ...base, stage: 'shipped', payment: 'paid', invoice: source.invoice, items: source.items }
  }
}
