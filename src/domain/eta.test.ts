import { describe, expect, it } from 'vitest'
import { getOrder } from '../data/scenarios'
import { formatEta, longestEta, maxDays } from './eta'

describe('eta', () => {
  it('uses an en dash in ranges', () => {
    expect(formatEta('2-3 рабочих дня после оплаты')).toBe('2–3 рабочих дня после оплаты')
  })

  it('reads the upper bound in days', () => {
    expect(maxDays('5-7 рабочих дней')).toBe(7)
    expect(maxDays('3 рабочих дня')).toBe(3)
    expect(maxDays('по запросу')).toBeNull()
  })

  it('takes the longest lead time of the order', () => {
    expect(longestEta(getOrder('invoiced').items)).toBe('5–7 рабочих дней после оплаты')
    expect(longestEta(getOrder('received').items)).toBeNull()
  })
})
