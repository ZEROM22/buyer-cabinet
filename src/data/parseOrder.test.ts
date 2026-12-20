import { describe, expect, it } from 'vitest'
import rawOrder from './order.json'
import { parseOrder } from './parseOrder'

// Loose type: tests break the data on purpose.
const copy = (): any => structuredClone(rawOrder)

describe('parseOrder', () => {
  const order = parseOrder(rawOrder)

  it('reads all 10 items, 9 matched and item 10 pending', () => {
    expect(order.items).toHaveLength(10)
    expect(order.items.filter((item) => item.status === 'matched')).toHaveLength(9)
    expect(order.items.at(-1)).toMatchObject({ id: 10, status: 'pending' })
  })

  it('reads the total of 131 786 ₽ (as in the PDF)', () => {
    expect(order.totalKopecks).toBe(13_178_600)
  })

  it('reads buyer and invoice', () => {
    expect(order.buyer.inn).toBe('0000000000')
    expect(order.invoice).toMatchObject({ number: 'DEMO-853933', filename: 'invoice-demo.pdf' })
    expect(order.paid).toBe(false)
  })

  it.each([
    ['a wrong line total', (raw: any) => (raw.items[0].lineTotalKopecks += 100), /items\[0\]\.lineTotalKopecks/],
    ['a wrong order total', (raw: any) => (raw.totalKopecks -= 100), /totalKopecks/],
    ['a price on a pending item', (raw: any) => (raw.items[9].unitPriceKopecks = 100), /items\[9\]\.unitPriceKopecks/],
    ['duplicate ids', (raw: any) => (raw.items[1].id = 1), /unique ids/],
    ['a wrong matched count', (raw: any) => (raw.processedCount = 10), /processedCount/],
    ['a fractional price', (raw: any) => (raw.items[0].unitPriceKopecks = 10.5), /unitPriceKopecks/],
  ])('rejects %s', (_, breakData, error) => {
    const raw = copy()
    breakData(raw)
    expect(() => parseOrder(raw)).toThrow(error)
  })
})
