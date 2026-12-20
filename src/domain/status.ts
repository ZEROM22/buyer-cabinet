import type { Order, PaymentStatus, PendingItem, ProcessingStage } from '../data/types'
import { orderLeadTime } from './eta'
import { formatQuantity } from './money'
import { getTotals, getTotalsView, itemNumberList } from './totals'

/** Buyer-facing stage names (badges, page title). Source: docs/STATUSES.md. */
export const STAGE_LABELS: Record<ProcessingStage, string> = {
  received: 'Заявка получена',
  matching: 'Подбираем товары',
  invoiced: 'Счёт выставлен',
  assembling: 'Собираем заказ',
  shipped: 'Заказ отгружен',
  cancelled: 'Заявка отменена',
}

export const PAYMENT_LABELS: Record<PaymentStatus, string> = {
  not_invoiced: 'Счёт ещё не выставлен',
  awaiting: 'Ожидает оплаты',
  paid: 'Оплачено',
}

/** The linear processing track; `cancelled` is off-track. */
export const STEP_ORDER: readonly Exclude<ProcessingStage, 'cancelled'>[] = [
  'received',
  'matching',
  'invoiced',
  'assembling',
  'shipped',
]

/** Short on purpose: five columns must fit the main column without wrapping. */
const STEP_TITLES: Record<Exclude<ProcessingStage, 'cancelled'>, string> = {
  received: 'Получена',
  matching: 'Подбор',
  invoiced: 'Счёт',
  assembling: 'Сборка',
  shipped: 'Отгрузка',
}

export type StepState = 'done' | 'current' | 'upcoming'

export interface Step {
  stage: Exclude<ProcessingStage, 'cancelled'>
  title: string
  state: StepState
  /** Short progress note under the title, e.g. "9 из 10 подобрано". */
  detail: string | null
}

/** Stepper model: steps before the current stage are done, the current one is current, the rest upcoming. */
export function getSteps(order: Order): Step[] {
  const currentIndex = order.stage === 'cancelled' ? -1 : STEP_ORDER.indexOf(order.stage)
  const { matched, totalCount } = getTotals(order)

  return STEP_ORDER.map((stage, index) => {
    const state: StepState =
      currentIndex === -1 ? 'upcoming' : index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'upcoming'
    let detail: string | null = null
    if (stage === 'matching' && state !== 'upcoming') detail = `${matched.length} из ${totalCount} подобрано`
    if (stage === 'invoiced' && order.invoice && state !== 'upcoming') detail = order.invoice.number
    return { stage, title: STEP_TITLES[stage], state, detail }
  })
}

export type PaymentTone = 'neutral' | 'action' | 'done'

export interface PaymentView {
  status: PaymentStatus
  label: string
  tone: PaymentTone
}

export function getPaymentView(order: Order): PaymentView {
  const tone: PaymentTone = order.payment === 'paid' ? 'done' : order.payment === 'awaiting' ? 'action' : 'neutral'
  return { status: order.payment, label: PAYMENT_LABELS[order.payment], tone }
}

export type NextActionKind = 'pay' | 'wait' | 'none'

export interface NextAction {
  /** `pay` — the buyer must act; `wait` — the company is working; `none` — nothing left to do. */
  kind: NextActionKind
  /** Answers "do I need to do anything?" */
  title: string
  /** Why, and what happens next. */
  text: string
  showInvoice: boolean
  /** Present when some items are still being matched after the invoice was issued. */
  pendingNote: string | null
}

/** "Ещё в подборе: позиция 10 — Тройник DN160/110 45°, 4 шт." */
function pendingNote(pending: PendingItem[], payment: PaymentStatus): string {
  const listed =
    pending.length === 1
      ? `позиция\u00a0${pending[0].id} — ${pending[0].clientName}, ${formatQuantity(pending[0].quantity, pending[0].unit)}`
      : `позиции ${itemNumberList(pending)}`
  const pronoun = pending.length === 1 ? 'её' : 'их'
  const later = `Выставим ${pronoun} отдельным счётом после подбора.`
  const notNow = payment === 'awaiting' ? ` Оплачивать ${pronoun} сейчас не нужно.` : ''
  // A unit like «шт.» already ends the sentence; avoid «шт..».
  const end = listed.endsWith('.') ? '' : '.'
  return `Ещё в подборе: ${listed}${end} ${later}${notNow}`
}

/** "What we need from you" — derived from both tracks (docs/STATUSES.md). */
export function getNextAction(order: Order): NextAction {
  const { pending } = getTotals(order)
  const note = order.invoice && pending.length > 0 ? pendingNote(pending, order.payment) : null
  const email = order.payer.email

  switch (order.stage) {
    case 'received':
      return {
        kind: 'wait',
        title: 'От вас ничего не нужно: заявка принята',
        text: `Подберём товары у поставщиков и сообщим на ${email}, когда счёт будет готов.`,
        showInvoice: false,
        pendingNote: null,
      }
    case 'matching':
      return {
        kind: 'wait',
        title: 'От вас ничего не нужно: мы подбираем товары',
        text: `Сообщим на ${email}, когда счёт будет готов.`,
        showInvoice: false,
        pendingNote: null,
      }
    case 'invoiced': {
      if (order.payment === 'paid') {
        return {
          kind: 'wait',
          title: 'От вас ничего не нужно: оплата получена',
          text: 'Передаём заказ в сборку.',
          showInvoice: true,
          pendingNote: note,
        }
      }
      const amount = getTotalsView(order).amount
      const invoiceNumber = order.invoice?.number ?? ''
      return {
        kind: 'pay',
        title: `Оплатите счёт ${invoiceNumber}`.trim(),
        text:
          `Сумма к оплате — ${amount}. После оплаты начнём сборку заказа. ` +
          'Банковский перевод идёт 1–3 рабочих дня, статус оплаты сменится, когда деньги поступят.',
        showInvoice: true,
        pendingNote: note,
      }
    }
    case 'assembling': {
      const lead = orderLeadTime(order)
      return {
        kind: 'wait',
        title: 'От вас ничего не нужно: собираем заказ',
        text: lead
          ? `Срок отгрузки — ${lead.text}: это самый долгий срок среди позиций.`
          : 'Сообщим, когда заказ будет отгружен.',
        showInvoice: true,
        pendingNote: note,
      }
    }
    case 'shipped':
      return {
        kind: 'none',
        title: 'От вас ничего не нужно: заказ отгружен',
        text: 'Заказ передан в доставку.',
        showInvoice: true,
        pendingNote: note,
      }
    case 'cancelled':
      return {
        kind: 'none',
        title: 'Заявка отменена',
        text: 'Работа по заявке остановлена, оплачивать ничего не нужно.',
        showInvoice: false,
        pendingNote: null,
      }
  }
}

/** Document title for the current state: "Заявка № 853933 — Счёт выставлен". */
export function getDocumentTitle(order: Order): string {
  return `Заявка № ${order.number} — ${STAGE_LABELS[order.stage]}`
}
