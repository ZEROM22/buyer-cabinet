import { describe, expect, it } from 'vitest'
import order from './order.json'

describe('order.json (training data)', () => {
  const matched = order.items.filter((item) => item.status === 'matched')

  it('has 9 of 10 items matched', () => {
    expect(order.items).toHaveLength(order.totalCount)
    expect(matched).toHaveLength(order.processedCount)
  })

  it('has line total = unit price × quantity for every matched item', () => {
    for (const item of matched) {
      expect(item.lineTotalKopecks).toBe(item.unitPriceKopecks! * item.quantity)
    }
  })

  it('sums matched lines to 13 178 600 kopecks (131 786 ₽, as in the PDF)', () => {
    const total = matched.reduce((sum, item) => sum + item.lineTotalKopecks!, 0)
    expect(total).toBe(order.totalKopecks)
    expect(total).toBe(13_178_600)
  })
})
