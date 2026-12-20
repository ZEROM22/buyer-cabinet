/** Processing track: what the company is doing with the request (docs/STATUSES.md). */
export type ProcessingStage = 'received' | 'matching' | 'invoiced' | 'assembling' | 'shipped' | 'cancelled'

/** Payment track, independent from processing. */
export type PaymentStatus = 'not_invoiced' | 'awaiting' | 'paid'

/** Demo states selectable via `?state=`. */
export type DemoState = 'received' | 'matching' | 'invoiced' | 'assembling' | 'shipped'

interface ItemBase {
  id: number
  /** The item as the buyer wrote it in the request. */
  clientName: string
  quantity: number
  unit: string
}

export interface MatchedItem extends ItemBase {
  status: 'matched'
  supplierName: string
  supplierSku: string
  unitPriceKopecks: number
  lineTotalKopecks: number
  /** Free text from the accounting system, e.g. "2-3 рабочих дня после оплаты"; null when unknown. */
  shippingEta: string | null
}

export interface PendingItem extends ItemBase {
  status: 'pending'
}

export type OrderItem = MatchedItem | PendingItem

export interface Payer {
  name: string
  inn: string
  kpp: string
  address: string
  email: string
  isFictional: boolean
  note: string
}

export interface Invoice {
  number: string
  filename: string
  isTraining: boolean
  note: string
}

/** The order exactly as it comes from order.json, validated by parseOrder. */
export interface SourceOrder {
  number: string
  currency: 'RUB'
  paymentStatus: 'unpaid' | 'paid'
  payer: Payer
  invoice: Invoice
  items: OrderItem[]
  totalKopecks: number
}

/** The order as the cabinet shows it for one demo state. */
export interface Order {
  number: string
  currency: 'RUB'
  stage: ProcessingStage
  payment: PaymentStatus
  payer: Payer
  /** null until the invoice is issued. */
  invoice: Invoice | null
  items: OrderItem[]
}
