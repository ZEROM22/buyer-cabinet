import { describe, expect, it } from 'vitest'
import { DEMO_STATES, getOrder, parseStage, SOURCE_ORDER } from './scenarios'

const matchedIds = (stage: Parameters<typeof getOrder>[0]) =>
  getOrder(stage).items.filter((item) => item.status === 'matched').map((item) => item.id)

describe('parseStage', () => {
  it('accepts known states and falls back to "invoiced"', () => {
    for (const { stage } of DEMO_STATES) expect(parseStage(stage)).toBe(stage)
    for (const value of [null, '', 'paid', 'INVOICED']) expect(parseStage(value)).toBe('invoiced')
  })
})

describe('getOrder', () => {
  it('shows order.json as it is in the default state', () => {
    const order = getOrder('invoiced')
    expect(order.payment).toBe('awaiting')
    expect(order.invoice?.number).toBe('DEMO-853933')
    expect(order.items).toEqual(SOURCE_ORDER.items)
  })

  it('has no invoice before matching ends', () => {
    expect(getOrder('received')).toMatchObject({ payment: 'not_invoiced', invoice: null })
    expect(getOrder('matching')).toMatchObject({ payment: 'not_invoiced', invoice: null })
    expect(matchedIds('received')).toEqual([])
    expect(matchedIds('matching')).toEqual([1, 2, 3, 4, 5, 6])
  })

  it('is paid after the invoice stage', () => {
    expect(getOrder('assembling').payment).toBe('paid')
    expect(getOrder('shipped').payment).toBe('paid')
  })

  it('changes statuses only, never names, quantities or prices', () => {
    for (const { stage } of DEMO_STATES) {
      getOrder(stage).items.forEach((item, index) => {
        const source = SOURCE_ORDER.items[index]
        expect(item).toMatchObject({ id: source.id, clientName: source.clientName, quantity: source.quantity })
        if (item.status === 'matched') expect(item).toEqual(source)
      })
    }
  })

  it('keeps item 10 pending in every state', () => {
    for (const { stage } of DEMO_STATES) expect(getOrder(stage).items[9].status).toBe('pending')
  })
})
