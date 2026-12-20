import { describe, expect, it } from 'vitest'
import { DEMO_STATES, getOrder } from '../data/scenarios'
import { plain } from '../test/text'
import { getDocumentTitle, getNextStep, getSteps } from './status'

const next = (stage: Parameters<typeof getOrder>[0]) => {
  const step = getNextStep(getOrder(stage))
  return { ...step, title: plain(step.title), text: plain(step.text), note: step.note && plain(step.note) }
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
    expect(steps[1].detail).toBe('9 из 10')
    expect(steps[2].detail).toBe('DEMO-853933')
    expect(getSteps(getOrder('received'))[1].detail).toBeNull()
  })
})

describe('getNextStep', () => {
  it('asks to pay only while the invoice is unpaid', () => {
    for (const { stage } of DEMO_STATES) expect(next(stage).needsPayment).toBe(stage === 'invoiced')
  })

  it('invoiced: amount, timing and a note about item 10', () => {
    expect(next('invoiced')).toEqual({
      title: 'Оплатите счёт № DEMO-853933',
      text: 'К оплате 131 786 ₽. Сборку начнём, когда поступит оплата. Банковский перевод идёт 1–3 рабочих дня.',
      note: 'Позиция 10 (Тройник DN160/110 45°, 4 шт.) ещё в подборе. Её выставим отдельным счётом, оплачивать её сейчас не нужно.',
      needsPayment: true,
    })
  })

  it('assembling: the longest lead time, no note', () => {
    expect(next('assembling')).toMatchObject({
      text: 'Оплата получена. Отгрузим в течение 5–7 рабочих дней после оплаты.',
      note: null,
    })
  })

  it('before the invoice: says where the invoice will come and adds no note', () => {
    expect(next('received')).toMatchObject({ title: 'Заявка принята', note: null })
    expect(next('matching').text).toBe('Счёт пришлём на buyer@example.com, когда закончим подбор.')
  })
})

it('getDocumentTitle names the order and its stage', () => {
  expect(getDocumentTitle(getOrder('shipped'))).toBe('Заявка № 853933 — Заказ отгружен')
})
