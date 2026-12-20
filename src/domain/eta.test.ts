import { describe, expect, it } from 'vitest'
import { getOrder } from '../data/scenarios'
import { etaMaxDays, formatEta, orderLeadTime } from './eta'

describe('formatEta', () => {
  it('replaces the range hyphen with an en dash and keeps the words', () => {
    expect(formatEta('2-3 рабочих дня после оплаты')).toBe('2–3 рабочих дня после оплаты')
    expect(formatEta('5 - 7 рабочих дней')).toBe('5–7 рабочих дней')
    expect(formatEta('по запросу')).toBe('по запросу')
  })
})

describe('etaMaxDays', () => {
  it('reads the upper bound', () => {
    expect(etaMaxDays('2-3 рабочих дня после оплаты')).toBe(3)
    expect(etaMaxDays('5–7 рабочих дней после оплаты')).toBe(7)
    expect(etaMaxDays('10 дней')).toBe(10)
    expect(etaMaxDays('по запросу')).toBeNull()
  })
})

describe('orderLeadTime', () => {
  it('is the slowest matched item: 5–7 days (items 8 and 9)', () => {
    expect(orderLeadTime(getOrder('invoiced'))).toEqual({
      text: '5–7 рабочих дней после оплаты',
      itemIds: [8, 9],
    })
  })

  it('only counts matched items', () => {
    // In the matching demo items 7–10 are pending, so only the 2–3 day items remain.
    expect(orderLeadTime(getOrder('matching'))?.text).toBe('2–3 рабочих дня после оплаты')
  })

  it('is null when nothing is matched', () => {
    expect(orderLeadTime(getOrder('received'))).toBeNull()
  })
})
