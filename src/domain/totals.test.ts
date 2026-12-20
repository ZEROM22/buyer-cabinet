import { describe, expect, it } from 'vitest'
import { getOrder } from '../data/scenarios'
import type { Order } from '../data/types'
import { plain } from '../test/text'
import { getTotal, itemNumbers } from './totals'

const total = (order: Order) => {
  const { label, scope, amount, note, canGrow } = getTotal(order)
  return { label, scope: plain(scope), amount: amount && plain(amount), note: plain(note), canGrow }
}

describe('getTotal', () => {
  it('invoiced: 131 786 ₽ for 9 of 10 items, and says why it can grow', () => {
    expect(total(getOrder('invoiced'))).toEqual({
      label: 'Сумма счёта',
      scope: '9 из 10 позиций',
      amount: '131 786 ₽',
      note: 'Позиция 10 ещё в подборе и в счёт не вошла. Её выставим отдельным счётом, общая сумма заявки может вырасти.',
      canGrow: true,
    })
  })

  it('uses plural wording for several pending items', () => {
    const order = getOrder('invoiced')
    const items = order.items.map((item) => (item.id === 7 ? { ...order.items[9], id: 7 } : item))
    expect(plain(getTotal({ ...order, items }).note)).toMatch(/^Позиции 7 и 10 ещё в подборе и в счёт не вошли\. Их/)
  })

  it('matching: a preliminary sum of six items', () => {
    expect(total(getOrder('matching'))).toMatchObject({
      label: 'Предварительная сумма',
      scope: '6 из 10 позиций',
      amount: '64 324 ₽',
      note: 'Цены зафиксируем в счёте. В подборе ещё 4 позиции.',
    })
  })

  it('received: no sum until items are priced', () => {
    expect(total(getOrder('received'))).toMatchObject({ amount: null, note: 'Рассчитаем после подбора.' })
  })

  it('all matched: says every item is in the invoice', () => {
    const order = getOrder('invoiced')
    const items = order.items.filter((item) => item.status === 'matched')
    expect(total({ ...order, items })).toMatchObject({ note: 'В счёт вошли все позиции заявки.', canGrow: false })
  })
})

it('itemNumbers lists item numbers', () => {
  expect(plain(itemNumbers([{ id: 10 }]))).toBe('позиция 10')
  expect(plain(itemNumbers([{ id: 7 }, { id: 8 }, { id: 10 }]))).toBe('позиции 7, 8 и 10')
})
