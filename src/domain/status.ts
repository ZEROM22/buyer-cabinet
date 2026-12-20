import { STAGES, type Order, type Payment, type Stage } from '../data/types'
import { longestEta } from './eta'
import { getTotal, splitItems } from './totals'

export const STAGE_LABELS: Record<Stage, string> = {
  received: 'Заявка принята',
  matching: 'Подбор товаров',
  invoiced: 'Счёт выставлен',
  assembling: 'Сборка заказа',
  shipped: 'Заказ отгружен',
}

/** Short titles: five steps must fit in one row. */
const STEP_TITLES: Record<Stage, string> = {
  received: 'Принята',
  matching: 'Подбор',
  invoiced: 'Счёт',
  assembling: 'Сборка',
  shipped: 'Отгрузка',
}

export const PAYMENT_LABELS: Record<Payment, string> = {
  not_invoiced: 'Счёт не выставлен',
  awaiting: 'Ожидает оплаты',
  paid: 'Оплачено',
}

export const PAYMENT_TONES = { not_invoiced: 'neutral', awaiting: 'action', paid: 'done' } as const

export type StepState = 'done' | 'current' | 'upcoming'

export function getSteps(order: Order) {
  const current = STAGES.indexOf(order.stage)
  const { matched } = splitItems(order.items)
  return STAGES.map((stage, index) => {
    const state: StepState = index < current ? 'done' : index === current ? 'current' : 'upcoming'
    let detail: string | null = null
    if (state !== 'upcoming' && stage === 'matching') detail = `${matched.length}\u00a0из\u00a0${order.items.length}`
    if (state !== 'upcoming' && stage === 'invoiced') detail = order.invoice?.number ?? null
    return { stage, title: STEP_TITLES[stage], state, detail }
  })
}

export interface NextStep {
  title: string
  text: string
  /** The buyer has to act: pay the invoice. */
  needsPayment: boolean
}

/** The first block on the page: what happens now and whether the buyer has to act. */
export function getNextStep(order: Order): NextStep {
  const email = order.buyer.email
  switch (order.stage) {
    case 'received':
      return { title: 'Заявка принята', text: `Счёт придёт на ${email} после подбора товаров.`, needsPayment: false }
    case 'matching':
      return { title: 'Идёт подбор товаров', text: `Счёт придёт на ${email} после подбора.`, needsPayment: false }
    case 'invoiced': {
      if (order.payment === 'paid') {
        return { title: 'Оплата получена', text: 'Заказ передан в сборку.', needsPayment: false }
      }
      const total = getTotal(order)
      // Name the scope only when some items are left out of the invoice.
      const scope = total.excluded ? ` за ${total.scope}` : ''
      return {
        title: `Оплатите счёт №\u00a0${order.invoice?.number}`,
        text: `К оплате ${total.amount}${scope}. Сборка начнётся после оплаты. Банковский перевод занимает 1–3 рабочих дня.`,
        needsPayment: true,
      }
    }
    case 'assembling': {
      const eta = longestEta(order.items)
      return {
        title: 'Идёт сборка заказа',
        text: eta ? `Срок отгрузки: ${eta}.` : 'Срок отгрузки уточняется.',
        needsPayment: false,
      }
    }
    case 'shipped':
      return { title: 'Заказ отгружен', text: 'Заказ передан в доставку.', needsPayment: false }
  }
}

/** «Заявка» until it is paid, «Заказ» after: the same words as the stage labels. */
export function getOrderTitle(order: Order): string {
  return `${order.payment === 'paid' ? 'Заказ' : 'Заявка'}\u00a0№\u00a0${order.number}`
}

export function getDocumentTitle(order: Order): string {
  return `${getOrderTitle(order)} — ${STAGE_LABELS[order.stage]}`.replace(/\u00a0/g, ' ')
}
