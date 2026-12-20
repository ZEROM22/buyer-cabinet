import { cleanup, render } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { getOrder } from '../../data/scenarios'
import type { Order } from '../../data/types'
import { ProgressSteps } from './ProgressSteps'

afterEach(cleanup)

/** The sample order with its items repeated `times` times. */
function bigOrder(times: number): Order {
  const order = getOrder('invoiced')
  const items = Array.from({ length: times }, (_, round) =>
    order.items.map((item) => ({ ...item, id: round * order.items.length + item.id })),
  ).flat()
  return { ...order, items }
}

it('gives each item a segment in a short order', () => {
  const { container } = render(<ProgressSteps order={bigOrder(1)} />)
  expect(container.querySelectorAll('ol[aria-hidden] > li')).toHaveLength(10)
})

it('turns a long order into one continuous bar', () => {
  const { container } = render(<ProgressSteps order={bigOrder(10)} />)
  expect(container.querySelectorAll('ol[aria-hidden] > li')).toHaveLength(0)
  expect(container.textContent).toContain('Подобрано 90\u00a0из\u00a0100')
})
