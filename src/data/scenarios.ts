import rawOrder from './order.json'
import { parseOrder } from './parseOrder'
import type { Order, OrderItem, SourceOrder, Stage } from './types'

export const SOURCE_ORDER: SourceOrder = parseOrder(rawOrder)

/** Demo states in process order. The default one shows order.json as it is. */
export const DEMO_STATES: readonly { stage: Stage; label: string }[] = [
  { stage: 'received', label: 'Принята' },
  { stage: 'matching', label: 'Подбор' },
  { stage: 'invoiced', label: 'Счёт выставлен' },
  { stage: 'assembling', label: 'Оплачена' },
  { stage: 'shipped', label: 'Отгружена' },
]

export const DEFAULT_STAGE: Stage = 'invoiced'

/** Items already matched in the "matching" demo. */
const MATCHING_DEMO_IDS = [1, 2, 3, 4, 5, 6]

export function parseStage(value: string | null): Stage {
  return DEMO_STATES.find((state) => state.stage === value)?.stage ?? DEFAULT_STAGE
}

function asPending({ id, clientName, quantity, unit }: OrderItem): OrderItem {
  return { id, clientName, quantity, unit, status: 'pending' }
}

/** Builds the order for a demo state. Only statuses change; names, quantities and prices come from order.json. */
export function getOrder(stage: Stage, source: SourceOrder = SOURCE_ORDER): Order {
  const order = { number: source.number, payer: source.payer, stage }
  switch (stage) {
    case 'received':
      return { ...order, payment: 'not_invoiced', invoice: null, items: source.items.map(asPending) }
    case 'matching':
      return {
        ...order,
        payment: 'not_invoiced',
        invoice: null,
        items: source.items.map((item) => (MATCHING_DEMO_IDS.includes(item.id) ? item : asPending(item))),
      }
    case 'invoiced':
      return { ...order, payment: source.paid ? 'paid' : 'awaiting', invoice: source.invoice, items: source.items }
    case 'assembling':
    case 'shipped':
      return { ...order, payment: 'paid', invoice: source.invoice, items: source.items }
  }
}
