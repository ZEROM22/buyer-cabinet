import { describe, expect, it } from 'vitest'
import { DEMO_STATES, getOrder } from '../data/scenarios'
import { plain } from '../test/text'
import { getDocumentTitle, getNextStep, getOrderTitle, getSteps } from './status'

const next = (stage: Parameters<typeof getOrder>[0]) => {
  const step = getNextStep(getOrder(stage))
  return { ...step, title: plain(step.title), text: plain(step.text) }
}

describe('getSteps', () => {
  it('marks steps before the current one as done', () => {
    expect(getSteps(getOrder('invoiced')).map((step) => step.state)).toEqual([
      'done',
      'done',
      'current',
      'upcoming',
      'upcoming',
    ])
  })

  it('shows matching progress and the invoice number', () => {
    const steps = getSteps(getOrder('invoiced'))
    expect(plain(steps[1].detail)).toBe('9 из 10')
    expect(steps[2].detail).toBe('DEMO-853933')
    expect(getSteps(getOrder('received'))[1].detail).toBeNull()
  })
})

describe('getNextStep', () => {
  it('asks to pay only while the invoice is unpaid', () => {
    for (const { stage } of DEMO_STATES) expect(next(stage).needsPayment).toBe(stage === 'invoiced')
  })

  it('invoiced: amount, the items it covers and timing', () => {
    expect(next('invoiced')).toEqual({
      title: 'Оплатите счёт № DEMO-853933',
      text: 'К оплате 131 786 ₽ за 9 из 10 позиций. Сборка начнётся после оплаты. Банковский перевод занимает 1–3 рабочих дня.',
      needsPayment: true,
    })
  })

  it('invoiced and paid: the order goes to assembly', () => {
    const order = { ...getOrder('invoiced'), payment: 'paid' as const }
    expect(getNextStep(order)).toMatchObject({ title: 'Оплата получена', needsPayment: false })
  })

  it('assembling: the longest lead time', () => {
    expect(next('assembling').text).toBe('Срок отгрузки: 5–7 рабочих дней после оплаты.')
  })

  it('before the invoice: says where the invoice will come', () => {
    expect(next('received')).toMatchObject({
      title: 'Заявка принята',
      text: 'Счёт придёт на buyer@example.com после подбора товаров.',
    })
    expect(next('matching').text).toBe('Счёт придёт на buyer@example.com после подбора.')
  })
})

it('getOrderTitle says «Заявка» until payment and «Заказ» after it', () => {
  expect(plain(getOrderTitle(getOrder('invoiced')))).toBe('Заявка № 853933')
  expect(plain(getOrderTitle(getOrder('assembling')))).toBe('Заказ № 853933')
})

it('getDocumentTitle names the order and its stage', () => {
  expect(getDocumentTitle(getOrder('shipped'))).toBe('Заказ № 853933 — Заказ отгружен')
})
