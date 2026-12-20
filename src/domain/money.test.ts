import { describe, expect, it } from 'vitest'
import { plain } from '../test/text'
import { formatMoney, formatQuantity } from './money'

describe('formatMoney', () => {
  it('formats kopecks as roubles', () => {
    expect(plain(formatMoney(13_178_600))).toBe('131 786 ₽')
    expect(plain(formatMoney(12_345))).toBe('123,45 ₽')
    expect(plain(formatMoney(0))).toBe('0 ₽')
  })

  it('always shows two kopeck digits when there are kopecks', () => {
    expect(plain(formatMoney(10_955_152_270))).toBe('109 551 522,70 ₽')
    expect(plain(formatMoney(1_050))).toBe('10,50 ₽')
  })

  it('keeps "₽" on the same line as the number', () => {
    expect(formatMoney(13_178_600)).not.toMatch(/ /)
  })

  it('rejects fractional kopecks', () => {
    expect(() => formatMoney(10.5)).toThrow(TypeError)
  })
})

it('formatQuantity joins number and unit with a non-breaking space', () => {
  expect(formatQuantity(8, 'шт.')).toBe('8\u00a0шт.')
})
