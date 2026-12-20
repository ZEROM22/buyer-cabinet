import type { Order, Payment, Stage } from '../data/types'
import { longestEta } from './eta'
import { formatQuantity } from './money'
import { capitalize, getTotal, itemNumbers, splitItems } from './totals'

export const STAGES: Stage[] = ['received', 'matching', 'invoiced', 'assembling', 'shipped']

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
    if (state !== 'upcoming' && stage === 'matching') detail = `${matched.length} из ${order.items.length}`
    if (state !== 'upcoming' && stage === 'invoiced') detail = order.invoice?.number ?? null
    return { stage, title: STEP_TITLES[stage], state, detail }
  })
}

export interface NextStep {
  title: string
  text: string
  /** Shown while payment is awaited: items still being matched are not part of this invoice. */
  note: string | null
  /** The buyer has to act: pay the invoice. */
  needsPayment: boolean
}

function pendingNote(order: Order): string | null {
  const { pending } = splitItems(order.items)
  if (pending.length === 0) return null
  const one = pending.length === 1
  const what = one
    ? `Позиция\u00a0${pending[0].id} (${pending[0].clientName}, ${formatQuantity(pending[0].quantity, pending[0].unit)})`
    : capitalize(itemNumbers(pending))
  return `${what} ещё в подборе. ${one ? 'Её' : 'Их'} выставим отдельным счётом, оплачивать ${one ? 'её' : 'их'} сейчас не нужно.`
}

/** The first block on the page: what happens now and whether the buyer has to act. */
export function getNextStep(order: Order): NextStep {
  const email = order.payer.email
  switch (order.stage) {
    case 'received':
      return { title: 'Заявка принята', text: `Подберём товары и пришлём счёт на ${email}.`, note: null, needsPayment: false }
    case 'matching':
      return {
        title: 'Подбираем товары',
        text: `Счёт пришлём на ${email}, когда закончим подбор.`,
        note: null,
        needsPayment: false,
      }
    case 'invoiced':
      if (order.payment === 'paid') {
        return { title: 'Оплата получена', text: 'Передаём заказ в сборку.', note: null, needsPayment: false }
      }
      return {
        title: `Оплатите счёт №\u00a0${order.invoice?.number}`,
        text:
          `К оплате ${getTotal(order).amount}. Сборку начнём, когда поступит оплата. ` +
          'Банковский перевод идёт 1–3 рабочих дня.',
        note: pendingNote(order),
        needsPayment: true,
      }
    case 'assembling': {
      const eta = longestEta(order.items)
      return {
        title: 'Собираем заказ',
        text: eta ? `Оплата получена. Отгрузим в течение ${eta}.` : 'Оплата получена. Сообщим, когда отгрузим заказ.',
        note: null,
        needsPayment: false,
      }
    }
    case 'shipped':
      return { title: 'Заказ отгружен', text: 'Заказ передан в доставку.', note: null, needsPayment: false }
  }
}

export function getDocumentTitle(order: Order): string {
  return `Заявка № ${order.number} — ${STAGE_LABELS[order.stage]}`
}
