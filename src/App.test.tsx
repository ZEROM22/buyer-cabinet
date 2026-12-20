import { cleanup, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { DEMO_STATES } from './data/scenarios'
import { plain } from './test/text'

function openState(state: string | null) {
  window.history.replaceState(null, '', state ? `/?state=${state}` : '/')
  return render(<App />)
}

const invoiceLinks = () => screen.queryAllByRole('link', { name: /Скачать счёт/ })

describe('App', () => {
  beforeEach(() => window.history.replaceState(null, '', '/'))
  afterEach(cleanup)

  it('renders every demo state without errors and names the order', () => {
    for (const { state } of DEMO_STATES) {
      openState(state)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('853933')
      cleanup()
    }
  })

  it('default state asks to pay and offers the real PDF for download', () => {
    openState(null)
    expect(screen.getByRole('heading', { name: 'Оплатите счёт DEMO-853933' })).toBeInTheDocument()
    const links = invoiceLinks()
    expect(links.length).toBeGreaterThan(0)
    for (const link of links) {
      expect(link).toHaveAttribute('href', `${import.meta.env.BASE_URL}invoice-demo.pdf`)
      expect(link).toHaveAttribute('download', 'DEMO-853933.pdf')
    }
    expect(document.title).toBe('Заявка № 853933 — Счёт выставлен')
  })

  it('shows the total of 131 786 ₽ and never prices the pending item as zero', () => {
    const { container } = openState('invoiced')
    const text = plain(container.textContent)
    expect(text).toContain('131 786 ₽')
    expect(text).not.toMatch(/(^|\D)0 ₽/)
    expect(text).not.toMatch(/NaN|null|undefined/)
    expect(text).toContain('Подбираем товар')
    expect(text).toContain('Не входит в итог и счёт')
  })

  it('has no invoice download before the invoice exists', () => {
    for (const state of ['received', 'matching']) {
      openState(state)
      expect(invoiceLinks()).toHaveLength(0)
      expect(screen.getByText(/Счёт появится здесь/)).toBeInTheDocument()
      cleanup()
    }
  })

  it('marks the current step for assistive technology', () => {
    const { container } = openState('assembling')
    const current = container.querySelectorAll('[aria-current="step"]')
    expect(current).toHaveLength(1)
    expect(current[0]).toHaveTextContent('Сборка')
  })

  it('switches demo state via the switcher and updates the URL', async () => {
    openState('invoiced')
    const nav = screen.getByRole('navigation', { name: 'Демо: состояние заявки' })
    await userEvent.click(within(nav).getByRole('link', { name: /Отгружено/ }))
    expect(window.location.search).toBe('?state=shipped')
    expect(screen.getByRole('heading', { name: 'От вас ничего не нужно: заказ отгружен' })).toBeInTheDocument()
    expect(within(nav).getByRole('link', { name: /Отгружено/ })).toHaveAttribute('aria-current', 'page')
  })

  it('falls back to the default state for an unknown ?state', () => {
    openState('bogus')
    expect(screen.getByRole('heading', { name: 'Оплатите счёт DEMO-853933' })).toBeInTheDocument()
  })
})
