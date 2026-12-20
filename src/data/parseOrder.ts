import type { Buyer, Invoice, Order, OrderItem, Payment, SourceOrder, Stage } from './types'

type Json = Record<string, unknown>

function fail(path: string, problem: string): never {
  throw new Error(`order data: ${path} ${problem}`)
}

function object(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) fail(path, 'must be an object')
  return value as Json
}

function text(obj: Json, key: string, path: string): string {
  const value = obj[key]
  if (typeof value !== 'string' || value.trim() === '') fail(`${path}.${key}`, 'must be a non-empty string')
  return value
}

function integer(obj: Json, key: string, path: string): number {
  const value = obj[key]
  if (!Number.isSafeInteger(value) || (value as number) < 0) fail(`${path}.${key}`, 'must be a non-negative integer')
  return value as number
}

const isEmpty = (obj: Json, key: string) => obj[key] === null || obj[key] === undefined

function parseItem(raw: unknown, index: number): OrderItem {
  const path = `items[${index}]`
  const obj = object(raw, path)
  const base = {
    id: integer(obj, 'id', path),
    clientName: text(obj, 'clientName', path),
    quantity: integer(obj, 'quantity', path),
    unit: text(obj, 'unit', path),
  }
  if (base.quantity === 0) fail(`${path}.quantity`, 'must be positive')

  if (obj.status === 'pending') {
    for (const key of ['supplierName', 'supplierSku', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta']) {
      if (!isEmpty(obj, key)) fail(`${path}.${key}`, 'must be empty for a pending item')
    }
    return { ...base, status: 'pending' }
  }
  if (obj.status !== 'matched') fail(`${path}.status`, 'must be "matched" or "pending"')

  const unitPriceKopecks = integer(obj, 'unitPriceKopecks', path)
  const lineTotalKopecks = integer(obj, 'lineTotalKopecks', path)
  if (lineTotalKopecks !== unitPriceKopecks * base.quantity) {
    fail(`${path}.lineTotalKopecks`, 'must equal unitPriceKopecks × quantity')
  }
  return {
    ...base,
    status: 'matched',
    supplierName: text(obj, 'supplierName', path),
    supplierSku: text(obj, 'supplierSku', path),
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta: isEmpty(obj, 'shippingEta') ? null : text(obj, 'shippingEta', path),
  }
}

function parseBuyer(raw: unknown): Buyer {
  const obj = object(raw, 'buyer')
  const [name, inn, kpp, address, email] = ['name', 'inn', 'kpp', 'address', 'email'].map((key) => text(obj, key, 'buyer'))
  return { name, inn, kpp, address, email }
}

function parseInvoice(raw: unknown): Invoice {
  const obj = object(raw, 'invoice')
  return { number: text(obj, 'number', 'invoice'), filename: text(obj, 'filename', 'invoice') }
}

/** Checks order.json and returns typed data. Any broken sum throws, so bad data fails a test, not the page. */
export function parseOrder(raw: unknown): SourceOrder {
  const obj = object(raw, 'root')
  if (obj.currency !== 'RUB') fail('currency', 'must be "RUB"')
  if (obj.paymentStatus !== 'unpaid' && obj.paymentStatus !== 'paid') fail('paymentStatus', 'must be "unpaid" or "paid"')
  if (!Array.isArray(obj.items) || obj.items.length === 0) fail('items', 'must be a non-empty array')

  const items = obj.items.map(parseItem)
  if (new Set(items.map((item) => item.id)).size !== items.length) fail('items', 'must have unique ids')

  const matched = items.filter((item) => item.status === 'matched')
  if (integer(obj, 'totalCount', 'root') !== items.length) fail('totalCount', 'must equal the number of items')
  if (integer(obj, 'processedCount', 'root') !== matched.length) fail('processedCount', 'must equal the matched items')

  const totalKopecks = integer(obj, 'totalKopecks', 'root')
  const sum = matched.reduce((total, item) => total + item.lineTotalKopecks, 0)
  if (sum !== totalKopecks) fail('totalKopecks', `must equal the sum of matched lines (${sum})`)

  return {
    number: text(obj, 'number', 'root'),
    paid: obj.paymentStatus === 'paid',
    buyer: parseBuyer(obj.buyer),
    invoice: parseInvoice(obj.invoice),
    items,
    totalKopecks,
  }
}

const STAGES: Stage[] = ['received', 'matching', 'invoiced', 'assembling', 'shipped']
const PAYMENTS: Payment[] = ['not_invoiced', 'awaiting', 'paid']

/** Checks an order from the API: the same item rules as order.json, for one demo state. */
export function parseApiOrder(raw: unknown): Order {
  const obj = object(raw, 'root')
  const stage = obj.stage as Stage
  const payment = obj.payment as Payment
  if (!STAGES.includes(stage)) fail('stage', 'is unknown')
  if (!PAYMENTS.includes(payment)) fail('payment', 'is unknown')
  if (!Array.isArray(obj.items) || obj.items.length === 0) fail('items', 'must be a non-empty array')
  return {
    number: text(obj, 'number', 'root'),
    stage,
    payment,
    buyer: parseBuyer(obj.buyer),
    invoice: isEmpty(obj, 'invoice') ? null : parseInvoice(obj.invoice),
    items: obj.items.map(parseItem),
  }
}
