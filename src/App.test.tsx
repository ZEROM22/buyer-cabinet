import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { App } from './App'
import { DEMO_STATES } from './data/scenarios'
import { plain } from './test/text'

function open(state?: string) {
  window.history.replaceState(null, '', state ? `/?state=${state}` : '/')
  return render(<App />)
}

const invoiceLinks = () => screen.queryAllByRole('link', { name: 'Скачать счёт (PDF)' })

describe('App', () => {
  afterEach(cleanup)

  it('renders every state', () => {
    for (const { stage } of DEMO_STATES) {
      open(stage)
      expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('853933')
      cleanup()
    }
  })

  it('default state: asks to pay and links the PDF', () => {
    open()
    expect(screen.getByRole('heading', { level: 2, name: /Оплатите счёт/ })).toBeInTheDocument()
    expect(invoiceLinks()).toHaveLength(2)
    for (const link of invoiceLinks()) {
      expect(link).toHaveAttribute('href', `${import.meta.env.BASE_URL}invoice-demo.pdf`)
      expect(link).toHaveAttribute('download', 'DEMO-853933.pdf')
    }
    expect(document.title).toBe('Заявка № 853933 — Счёт выставлен')
  })

  it('never shows item 10 as free or broken', () => {
    for (const { stage } of DEMO_STATES) {
      const { container } = open(stage)
      const text = plain(container.textContent)
      expect(text).not.toMatch(/(?<!\d)0 ₽/)
      expect(text).not.toMatch(/NaN|null|undefined/)
      cleanup()
    }
  })

  it('has no invoice before matching ends', () => {
    open('matching')
    expect(invoiceLinks()).toHaveLength(0)
    expect(screen.getByText('Счёт появится после подбора товаров.')).toBeInTheDocument()
  })

  it('shows only the items left out of the sum', () => {
    const { container } = open('invoiced')
    const rows = () => container.querySelectorAll('tbody tr')
    expect(rows()).toHaveLength(10)
    fireEvent.click(screen.getByRole('link', { name: 'Показать' }))
    expect(rows()).toHaveLength(1)
    expect(screen.getByRole('button', { name: /В подборе/ })).toHaveAttribute('aria-pressed', 'true')
    fireEvent.click(screen.getByRole('button', { name: /Все/ }))
    expect(rows()).toHaveLength(10)
  })

  it('switches state from the demo strip and updates the URL', () => {
    open('invoiced')
    const demo = screen.getByRole('navigation', { name: 'Демо-состояние' })
    fireEvent.click(within(demo).getByRole('link', { name: /Отгружена/ }))
    expect(window.location.search).toBe('?state=shipped')
    expect(screen.getByRole('heading', { level: 2, name: 'Заказ отгружен' })).toBeInTheDocument()
    expect(within(demo).getByRole('link', { name: /Отгружена/ })).toHaveAttribute('aria-current', 'page')
  })
})
