import { describe, expect, it } from 'vitest'
import { getOrder, SOURCE_ORDER } from '../data/scenarios'
import type { Order } from '../data/types'
import { plain } from '../test/text'
import { getTotals, getTotalsView, itemNumberList } from './totals'

describe('getTotals', () => {
  it('invoiced: 9 of 10 matched, 131 786 ₽, not complete, not preliminary', () => {
    const totals = getTotals(getOrder('invoiced'))
    expect(totals.matched).toHaveLength(9)
    expect(totals.pending.map((item) => item.id)).toEqual([10])
    expect(totals.matchedKopecks).toBe(13_178_600)
    expect(totals.matchedKopecks).toBe(SOURCE_ORDER.totalKopecks)
    expect(totals.isComplete).toBe(false)
    expect(totals.isPreliminary).toBe(false)
  })

  it('matching: preliminary sum of items 1–6 = 64 324 ₽', () => {
    const totals = getTotals(getOrder('matching'))
    expect(totals.matchedKopecks).toBe(6_432_400)
    expect(totals.isPreliminary).toBe(true)
  })

  it('received: nothing priced', () => {
    expect(getTotals(getOrder('received')).matchedKopecks).toBe(0)
  })
})

describe('getTotalsView', () => {
  it('invoiced: total for 9 of 10 with a caption about item 10', () => {
    const view = getTotalsView(getOrder('invoiced'))
    expect(plain(view.label)).toBe('Итого по счёту: 9 из 10 позиций')
    expect(plain(view.amount)).toBe('131 786 ₽')
    expect(plain(view.caption)).toContain('Без позиции 10')
    expect(view.caption).toContain('может вырасти')
    expect(view.isFinal).toBe(false)
  })

  it('matching: preliminary label and a "will grow" caption', () => {
    const view = getTotalsView(getOrder('matching'))
    expect(plain(view.label)).toBe('Предварительно: 6 из 10 позиций')
    expect(plain(view.amount)).toBe('64 324 ₽')
    expect(plain(view.caption)).toContain('Ещё 4 позиции в подборе')
    expect(view.isPreliminary).toBe(true)
  })

  it('received: no amount at all (never 0 ₽)', () => {
    const view = getTotalsView(getOrder('received'))
    expect(view.amount).toBeNull()
    expect(view.caption).toContain('Сумма появится')
  })

  it('all items matched and invoiced: final total', () => {
    const base = getOrder('invoiced')
    const order: Order = { ...base, items: base.items.filter((item) => item.status === 'matched') }
    const view = getTotalsView(order)
    expect(view.isFinal).toBe(true)
    expect(plain(view.label)).toBe('Итого по счёту: 9 из 9 позиций')
  })

  it('several pending items after invoicing use plural wording', () => {
    const base = getOrder('invoiced')
    const order: Order = {
      ...base,
      items: base.items.map((item) =>
        item.id === 7 ? { id: 7, clientName: item.clientName, quantity: item.quantity, unit: item.unit, status: 'pending' } : item,
      ),
    }
    expect(plain(getTotalsView(order).caption)).toMatch(/^Без позиций 7 и 10: они ещё в подборе\. Их стоимость/)
  })
})

describe('itemNumberList', () => {
  it('lists item numbers for running text', () => {
    expect(itemNumberList([{ id: 10 }])).toBe('10')
    expect(itemNumberList([{ id: 7 }, { id: 10 }])).toBe('7 и 10')
    expect(itemNumberList([{ id: 7 }, { id: 8 }, { id: 10 }])).toBe('7, 8 и 10')
  })
})
