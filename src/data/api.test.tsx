import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { parseApiOrder } from './parseOrder'
import { getOrder } from './scenarios'

const API = 'https://api.example.test'

/** The API's JSON for a demo state: the same shape as the page's Order. */
const apiJson = (stage: Parameters<typeof getOrder>[0]) => JSON.parse(JSON.stringify(getOrder(stage)))

describe('parseApiOrder', () => {
  it('accepts the API answer', () => {
    expect(parseApiOrder(apiJson('matching'))).toEqual(getOrder('matching'))
  })

  it('rejects an unknown stage and a broken line total', () => {
    expect(() => parseApiOrder({ ...apiJson('invoiced'), stage: 'lost' })).toThrow(/stage/)
    const broken = apiJson('invoiced')
    broken.items[0].lineTotalKopecks += 1
    expect(() => parseApiOrder(broken)).toThrow(/lineTotalKopecks/)
  })
})

describe('App with an API', () => {
  beforeEach(() => {
    vi.stubEnv('VITE_API_URL', API)
    window.history.replaceState(null, '', '/?state=assembling')
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
  })

  it('loads the order and links the invoice from the API', async () => {
    const fetchMock = vi.fn(async () => Response.json(apiJson('assembling')))
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    expect(screen.getByText('Загрузка заявки…')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('853933')
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/orders/853933?state=assembling`, expect.anything())
    expect(screen.getByRole('link', { name: 'Скачать счёт (PDF)' })).toHaveAttribute(
      'href',
      `${API}/api/orders/853933/invoice.pdf?state=assembling`,
    )
    const source = screen.getByRole('group', { name: 'Источник данных' })
    expect(source.querySelector('[aria-current]')).toHaveTextContent('API')
  })

  it('opens the order given by ?order= and keeps it when the state changes', async () => {
    window.history.replaceState(null, '', '/?order=42&state=assembling')
    const fetchMock = vi.fn(async () => Response.json(apiJson('assembling')))
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    await screen.findByRole('heading', { level: 1 })
    expect(fetchMock).toHaveBeenCalledWith(`${API}/api/orders/42?state=assembling`, expect.anything())
    fireEvent.click(screen.getByRole('link', { name: /Отгружена/ }))
    expect(window.location.search).toBe('?order=42&state=shipped')
  })

  it('shows an error and loads again on retry', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(Response.json(apiJson('assembling')))
    vi.stubGlobal('fetch', fetchMock)
    render(<App />)

    expect(await screen.findByRole('alert')).toHaveTextContent('Не удалось загрузить заявку.')
    fireEvent.click(screen.getByRole('button', { name: 'Повторить' }))
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('853933')
  })
})
