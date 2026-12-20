import { describe, expect, it } from 'vitest'
import { plain } from '../test/text'
import { formatMoney, formatQuantity, sumKopecks } from './money'

describe('formatMoney', () => {
  it('formats the order total like the invoice: 131 786 ₽', () => {
    expect(plain(formatMoney(13_178_600))).toBe('131 786 ₽')
  })

  it('shows kopecks only when they are non-zero', () => {
    expect(plain(formatMoney(203_800))).toBe('2 038 ₽')
    expect(plain(formatMoney(12_345))).toBe('123,45 ₽')
    expect(plain(formatMoney(12_340))).toBe('123,4 ₽')
    expect(plain(formatMoney(0))).toBe('0 ₽')
  })

  it('uses only non-breaking spaces, so «₽» never wraps away', () => {
    expect(formatMoney(13_178_600)).not.toMatch(/ /)
  })

  it('refuses fractional kopecks', () => {
    expect(() => formatMoney(100.5)).toThrow(TypeError)
    expect(() => formatMoney(Number.NaN)).toThrow(TypeError)
  })
})

describe('sumKopecks', () => {
  it('adds integer kopecks', () => {
    expect(sumKopecks([1_630_400, 2_896_000, 492_000])).toBe(5_018_400)
    expect(sumKopecks([])).toBe(0)
  })

  it('refuses non-integers', () => {
    expect(() => sumKopecks([1, 0.1])).toThrow(TypeError)
  })
})

describe('formatQuantity', () => {
  it('joins number and unit with a non-breaking space', () => {
    expect(formatQuantity(8, 'шт.')).toBe('8\u00a0шт.')
  })
})
