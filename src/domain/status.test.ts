import { describe, expect, it } from 'vitest'
import { DEMO_STATES, getOrder } from '../data/scenarios'
import type { Order } from '../data/types'
import { plain } from '../test/text'
import { getDocumentTitle, getNextAction, getPaymentView, getSteps, STEP_ORDER } from './status'

const states = (order: Order) => getSteps(order).map((step) => step.state)

describe('getSteps', () => {
  it('has the 5 linear stages in order', () => {
    expect(getSteps(getOrder('invoiced')).map((step) => step.stage)).toEqual([...STEP_ORDER])
  })

  it.each([
    ['received', ['current', 'upcoming', 'upcoming', 'upcoming', 'upcoming']],
    ['matching', ['done', 'current', 'upcoming', 'upcoming', 'upcoming']],
    ['invoiced', ['done', 'done', 'current', 'upcoming', 'upcoming']],
    ['assembling', ['done', 'done', 'done', 'current', 'upcoming']],
    ['shipped', ['done', 'done', 'done', 'done', 'current']],
  ] as const)('%s', (state, expected) => {
    expect(states(getOrder(state))).toEqual(expected)
  })

  it('exactly one current step in every demo state', () => {
    for (const { state } of DEMO_STATES) {
      expect(states(getOrder(state)).filter((s) => s === 'current')).toHaveLength(1)
    }
  })

  it('shows matching progress and the invoice number as details', () => {
    const steps = getSteps(getOrder('invoiced'))
    expect(steps[1].detail).toBe('9 из 10 подобрано')
    expect(steps[2].detail).toBe('DEMO-853933')
    expect(getSteps(getOrder('matching'))[1].detail).toBe('6 из 10 подобрано')
    expect(getSteps(getOrder('received'))[1].detail).toBeNull()
  })

  it('cancelled has no current step', () => {
    const order: Order = { ...getOrder('matching'), stage: 'cancelled' }
    expect(states(order).every((s) => s === 'upcoming')).toBe(true)
  })
})

describe('getPaymentView', () => {
  it('is a separate track from processing', () => {
    expect(getPaymentView(getOrder('received'))).toMatchObject({ label: 'Счёт ещё не выставлен', tone: 'neutral' })
    expect(getPaymentView(getOrder('matching'))).toMatchObject({ label: 'Счёт ещё не выставлен', tone: 'neutral' })
    expect(getPaymentView(getOrder('invoiced'))).toMatchObject({ label: 'Ожидает оплаты', tone: 'action' })
    expect(getPaymentView(getOrder('assembling'))).toMatchObject({ label: 'Оплачено', tone: 'done' })
    expect(getPaymentView(getOrder('shipped'))).toMatchObject({ label: 'Оплачено', tone: 'done' })
  })
})

describe('getNextAction', () => {
  it('invoiced + awaiting: the buyer must pay the invoice', () => {
    const action = getNextAction(getOrder('invoiced'))
    expect(action.kind).toBe('pay')
    expect(action.title).toBe('Оплатите счёт DEMO-853933')
    expect(plain(action.text)).toContain('131 786 ₽')
    expect(action.showInvoice).toBe(true)
    expect(plain(action.pendingNote)).toBe(
      'Ещё в подборе: позиция 10 — Тройник DN160/110 45°, 4 шт. Выставим её отдельным счётом после подбора. ' +
        'Оплачивать её сейчас не нужно.',
    )
  })

  it('received and matching: nothing to do, no invoice yet', () => {
    for (const state of ['received', 'matching'] as const) {
      const action = getNextAction(getOrder(state))
      expect(action.kind).toBe('wait')
      expect(action.title.startsWith('От вас ничего не нужно')).toBe(true)
      expect(action.showInvoice).toBe(false)
      expect(action.pendingNote).toBeNull()
      expect(action.text).toContain('buyer@example.com')
    }
  })

  it('assembling: nothing to do, lead time is the slowest item', () => {
    const action = getNextAction(getOrder('assembling'))
    expect(action.kind).toBe('wait')
    expect(action.text).toContain('5–7 рабочих дней после оплаты')
    expect(action.pendingNote).not.toContain('Оплачивать')
  })

  it('shipped: nothing left to do', () => {
    const action = getNextAction(getOrder('shipped'))
    expect(action.kind).toBe('none')
    expect(action.title).toBe('От вас ничего не нужно: заказ отгружен')
  })

  it('only the invoiced + awaiting state asks the buyer to act', () => {
    const paying = DEMO_STATES.filter(({ state }) => getNextAction(getOrder(state)).kind === 'pay')
    expect(paying.map(({ state }) => state)).toEqual(['invoiced'])
  })
})

describe('getDocumentTitle', () => {
  it('names the order and its stage', () => {
    expect(getDocumentTitle(getOrder('invoiced'))).toBe('Заявка № 853933 — Счёт выставлен')
  })
})
