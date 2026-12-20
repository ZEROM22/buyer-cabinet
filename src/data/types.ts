/** What the company is doing with the request. */
export type Stage = 'received' | 'matching' | 'invoiced' | 'assembling' | 'shipped'

/** Payment runs separately from processing. */
export type Payment = 'not_invoiced' | 'awaiting' | 'paid'

interface ItemBase {
  id: number
  /** The item as the buyer wrote it. */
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
  /** For example "2-3 рабочих дня после оплаты"; null if unknown. */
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
  note: string
}

export interface Invoice {
  number: string
  filename: string
  note: string
}

/** order.json after validation. */
export interface SourceOrder {
  number: string
  paid: boolean
  payer: Payer
  invoice: Invoice
  items: OrderItem[]
  totalKopecks: number
}

/** The order as the page shows it. */
export interface Order {
  number: string
  stage: Stage
  payment: Payment
  payer: Payer
  /** null until the invoice is issued. */
  invoice: Invoice | null
  items: OrderItem[]
}
