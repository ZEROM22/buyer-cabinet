import { describe, expect, it } from 'vitest'
import { getOrder } from '../data/scenarios'
import type { Order, OrderItem } from '../data/types'
import { plain } from '../test/text'
import { formatItemIds, getTotal } from './totals'

const total = (order: Order) => {
  const { label, scope, amount, note, excluded } = getTotal(order)
  return { label, scope: plain(scope), amount: amount && plain(amount), note, excluded: excluded && plain(excluded) }
}

/** An order of `count` items where the listed ids are still pending. */
function orderWith(count: number, pendingIds: number[]): Order {
  const order = getOrder('invoiced')
  const [matched, pending] = [order.items[0], order.items[9]]
  const items: OrderItem[] = Array.from({ length: count }, (_, index) => {
    const id = index + 1
    return pendingIds.includes(id) ? { ...pending, id } : { ...matched, id }
  })
  return { ...order, items }
}

describe('getTotal', () => {
  it('invoiced: 131 786 ₽ for 9 of 10 items, without item 10', () => {
    expect(total(getOrder('invoiced'))).toEqual({
      label: 'Сумма счёта',
      scope: '9 из 10 позиций',
      amount: '131 786 ₽',
      note: null,
      excluded: 'Без учёта позиций в подборе: № 10',
    })
  })

  it('matching: a preliminary sum of six items', () => {
    expect(total(getOrder('matching'))).toEqual({
      label: 'Предварительная сумма',
      scope: '6 из 10 позиций',
      amount: '64 324 ₽',
      note: 'Цены фиксируются в счёте.',
      excluded: 'Без учёта позиций в подборе: № 7–10',
    })
  })

  it('received: no sum until items are priced', () => {
    expect(total(getOrder('received'))).toMatchObject({ amount: null, note: 'Сумма появится после подбора товаров.', excluded: null })
  })

  it('all matched: nothing is left out', () => {
    expect(total(orderWith(3, []))).toMatchObject({ scope: '3 из 3 позиций', excluded: null })
  })

  it('many pending items: a count instead of a long list', () => {
    const pending = Array.from({ length: 50 }, (_, index) => index * 2 + 1)
    expect(total(orderWith(100, pending)).excluded).toBe('Без учёта позиций в подборе: 50 из 100')
  })
})

describe('formatItemIds', () => {
  it('lists numbers and joins three or more in a row into a range', () => {
    expect(plain(formatItemIds([10]))).toBe('№ 10')
    expect(plain(formatItemIds([8, 7, 10]))).toBe('№ 7, 8, 10')
    expect(plain(formatItemIds([2, 5, 7, 8, 9, 10]))).toBe('№ 2, 5, 7–10')
  })

  it('returns null when the list would be too long', () => {
    expect(formatItemIds([1, 3, 5, 7, 9, 11])).toBeNull()
    expect(plain(formatItemIds([1, 3, 5, 7, 9]))).toBe('№ 1, 3, 5, 7, 9')
  })
})
