import { describe, expect, it } from 'vitest'
import rawOrder from './order.json'
import { OrderDataError, parseOrder } from './parseOrder'

const clone = (): any => structuredClone(rawOrder)

describe('parseOrder on the training data', () => {
  const order = parseOrder(rawOrder)
  const matched = order.items.filter((item) => item.status === 'matched')

  it('keeps all 10 items, 9 of them matched', () => {
    expect(order.items).toHaveLength(10)
    expect(matched).toHaveLength(9)
    expect(order.items.find((item) => item.id === 10)?.status).toBe('pending')
  })

  it('has line total = unit price × quantity for every matched item', () => {
    for (const item of matched) expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks * item.quantity)
  })

  it('sums matched lines to 13 178 600 kopecks (131 786 ₽, as in the PDF)', () => {
    expect(matched.reduce((sum, item) => sum + item.lineTotalKopecks, 0)).toBe(13_178_600)
    expect(order.totalKopecks).toBe(13_178_600)
  })

  it('reads payer and invoice details', () => {
    expect(order.payer.name).toBe('ООО Учебный покупатель')
    expect(order.payer.inn).toBe('0000000000')
    expect(order.invoice).toMatchObject({ number: 'DEMO-853933', filename: 'invoice-demo.pdf', isTraining: true })
    expect(order.paymentStatus).toBe('unpaid')
  })
})

describe('parseOrder rejects inconsistent data', () => {
  it('rejects a broken line total', () => {
    const raw = clone()
    raw.items[0].lineTotalKopecks += 100
    expect(() => parseOrder(raw)).toThrow(/items\[0\]\.lineTotalKopecks/)
  })

  it('rejects a total that differs from the sum of lines', () => {
    const raw = clone()
    raw.totalKopecks = 13_178_500
    expect(() => parseOrder(raw)).toThrow(/totalKopecks/)
  })

  it('rejects a pending item that has a price', () => {
    const raw = clone()
    raw.items[9].unitPriceKopecks = 0
    expect(() => parseOrder(raw)).toThrow(/items\[9\]\.unitPriceKopecks/)
  })

  it('rejects a matched item without a supplier product', () => {
    const raw = clone()
    raw.items[0].supplierName = null
    expect(() => parseOrder(raw)).toThrow(/items\[0\]\.supplierName/)
  })

  it('rejects fractional kopecks', () => {
    const raw = clone()
    raw.items[0].unitPriceKopecks = 2038.5
    expect(() => parseOrder(raw)).toThrow(OrderDataError)
  })

  it('rejects counts that disagree with the items', () => {
    const raw = clone()
    raw.processedCount = 10
    expect(() => parseOrder(raw)).toThrow(/processedCount/)
  })

  it('rejects an unknown status', () => {
    const raw = clone()
    raw.items[0].status = 'unknown'
    expect(() => parseOrder(raw)).toThrow(/items\[0\]\.status/)
  })
})
