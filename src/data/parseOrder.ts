import type { Invoice, OrderItem, Payer, SourceOrder } from './types'

type Json = Record<string, unknown>

export class OrderDataError extends Error {
  constructor(path: string, problem: string) {
    super(`order.json: ${path} ${problem}`)
    this.name = 'OrderDataError'
  }
}

function asObject(value: unknown, path: string): Json {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new OrderDataError(path, 'must be an object')
  }
  return value as Json
}

function str(obj: Json, key: string, path: string): string {
  const value = obj[key]
  if (typeof value !== 'string' || value.trim() === '') {
    throw new OrderDataError(`${path}.${key}`, 'must be a non-empty string')
  }
  return value
}

function int(obj: Json, key: string, path: string): number {
  const value = obj[key]
  if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < 0) {
    throw new OrderDataError(`${path}.${key}`, 'must be a non-negative integer')
  }
  return value
}

function bool(obj: Json, key: string, path: string): boolean {
  const value = obj[key]
  if (typeof value !== 'boolean') throw new OrderDataError(`${path}.${key}`, 'must be a boolean')
  return value
}

function nullish(obj: Json, key: string): boolean {
  return obj[key] === null || obj[key] === undefined
}

function parseItem(raw: unknown, index: number): OrderItem {
  const path = `items[${index}]`
  const obj = asObject(raw, path)
  const base = {
    id: int(obj, 'id', path),
    clientName: str(obj, 'clientName', path),
    quantity: int(obj, 'quantity', path),
    unit: str(obj, 'unit', path),
  }
  if (base.quantity === 0) throw new OrderDataError(`${path}.quantity`, 'must be positive')

  if (obj.status === 'pending') {
    for (const key of ['supplierName', 'supplierSku', 'unitPriceKopecks', 'lineTotalKopecks', 'shippingEta']) {
      if (!nullish(obj, key)) throw new OrderDataError(`${path}.${key}`, 'must be null for a pending item')
    }
    return { ...base, status: 'pending' }
  }

  if (obj.status !== 'matched') {
    throw new OrderDataError(`${path}.status`, 'must be "matched" or "pending"')
  }
  const unitPriceKopecks = int(obj, 'unitPriceKopecks', path)
  const lineTotalKopecks = int(obj, 'lineTotalKopecks', path)
  if (lineTotalKopecks !== unitPriceKopecks * base.quantity) {
    throw new OrderDataError(`${path}.lineTotalKopecks`, 'must equal unitPriceKopecks × quantity')
  }
  return {
    ...base,
    status: 'matched',
    supplierName: str(obj, 'supplierName', path),
    supplierSku: str(obj, 'supplierSku', path),
    unitPriceKopecks,
    lineTotalKopecks,
    shippingEta: nullish(obj, 'shippingEta') ? null : str(obj, 'shippingEta', path),
  }
}

function parsePayer(raw: unknown): Payer {
  const obj = asObject(raw, 'payer')
  return {
    name: str(obj, 'name', 'payer'),
    inn: str(obj, 'inn', 'payer'),
    kpp: str(obj, 'kpp', 'payer'),
    address: str(obj, 'address', 'payer'),
    email: str(obj, 'email', 'payer'),
    isFictional: bool(obj, 'isFictional', 'payer'),
    note: str(obj, 'note', 'payer'),
  }
}

function parseInvoice(raw: unknown): Invoice {
  const obj = asObject(raw, 'invoice')
  return {
    number: str(obj, 'number', 'invoice'),
    filename: str(obj, 'filename', 'invoice'),
    isTraining: bool(obj, 'isTraining', 'invoice'),
    note: str(obj, 'note', 'invoice'),
  }
}

/**
 * Validates order.json and narrows it into typed data. Fails loudly on any inconsistency
 * (broken line total, wrong counts, total ≠ sum of matched lines) so bad data breaks a test, not the screen.
 */
export function parseOrder(raw: unknown): SourceOrder {
  const obj = asObject(raw, '(root)')

  if (obj.currency !== 'RUB') throw new OrderDataError('currency', 'must be "RUB"')
  if (obj.paymentStatus !== 'unpaid' && obj.paymentStatus !== 'paid') {
    throw new OrderDataError('paymentStatus', 'must be "unpaid" or "paid"')
  }
  if (!Array.isArray(obj.items) || obj.items.length === 0) {
    throw new OrderDataError('items', 'must be a non-empty array')
  }

  const items = obj.items.map(parseItem)
  const ids = new Set(items.map((item) => item.id))
  if (ids.size !== items.length) throw new OrderDataError('items', 'must have unique ids')

  const matched = items.filter((item) => item.status === 'matched')
  if (int(obj, 'totalCount', '(root)') !== items.length) {
    throw new OrderDataError('totalCount', 'must equal the number of items')
  }
  if (int(obj, 'processedCount', '(root)') !== matched.length) {
    throw new OrderDataError('processedCount', 'must equal the number of matched items')
  }

  const totalKopecks = int(obj, 'totalKopecks', '(root)')
  const sum = matched.reduce((acc, item) => acc + item.lineTotalKopecks, 0)
  if (sum !== totalKopecks) {
    throw new OrderDataError('totalKopecks', `must equal the sum of matched lines (${sum})`)
  }

  return {
    number: str(obj, 'number', '(root)'),
    currency: 'RUB',
    paymentStatus: obj.paymentStatus,
    payer: parsePayer(obj.payer),
    invoice: parseInvoice(obj.invoice),
    items,
    totalKopecks,
  }
}
