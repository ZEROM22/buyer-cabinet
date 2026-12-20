import { describe, expect, it } from 'vitest'
import { DEFAULT_DEMO_STATE, DEMO_STATES, getOrder, parseDemoState, SOURCE_ORDER } from './scenarios'
import type { MatchedItem } from './types'

const sourceMatched = new Map(
  SOURCE_ORDER.items.filter((item): item is MatchedItem => item.status === 'matched').map((item) => [item.id, item]),
)

describe('parseDemoState', () => {
  it('accepts every demo state', () => {
    for (const { state } of DEMO_STATES) expect(parseDemoState(state)).toBe(state)
  })

  it('falls back to the default for unknown or missing values', () => {
    expect(DEFAULT_DEMO_STATE).toBe('invoiced')
    for (const value of [null, undefined, '', 'paid', 'INVOICED', 'cancelled']) {
      expect(parseDemoState(value)).toBe('invoiced')
    }
  })
})

describe('getOrder scenarios', () => {
  it('default state is exactly the training data', () => {
    const order = getOrder('invoiced')
    expect(order.stage).toBe('invoiced')
    expect(order.payment).toBe('awaiting')
    expect(order.invoice?.number).toBe('DEMO-853933')
    expect(order.items).toEqual(SOURCE_ORDER.items)
  })

  it('received: nothing matched yet, no invoice', () => {
    const order = getOrder('received')
    expect(order.payment).toBe('not_invoiced')
    expect(order.invoice).toBeNull()
    expect(order.items.every((item) => item.status === 'pending')).toBe(true)
  })

  it('matching: items 1–6 matched, 7–10 pending, no invoice', () => {
    const order = getOrder('matching')
    expect(order.invoice).toBeNull()
    expect(order.items.filter((item) => item.status === 'matched').map((item) => item.id)).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('assembling and shipped are paid and keep the invoice', () => {
    for (const state of ['assembling', 'shipped'] as const) {
      const order = getOrder(state)
      expect(order.payment).toBe('paid')
      expect(order.invoice?.number).toBe('DEMO-853933')
    }
  })

  it('never changes numbers or names — only statuses', () => {
    for (const { state } of DEMO_STATES) {
      const order = getOrder(state)
      expect(order.items).toHaveLength(SOURCE_ORDER.items.length)
      order.items.forEach((item, index) => {
        const source = SOURCE_ORDER.items[index]
        expect(item).toMatchObject({
          id: source.id,
          clientName: source.clientName,
          quantity: source.quantity,
          unit: source.unit,
        })
        if (item.status === 'matched') expect(item).toEqual(sourceMatched.get(item.id))
      })
      expect(order.payer).toEqual(SOURCE_ORDER.payer)
    }
  })

  it('item 10 is still being matched in every state', () => {
    for (const { state } of DEMO_STATES) {
      expect(getOrder(state).items.find((item) => item.id === 10)?.status).toBe('pending')
    }
  })
})
