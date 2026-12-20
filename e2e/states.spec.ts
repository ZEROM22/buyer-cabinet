import { expect, test } from '@playwright/test'
import { invoiceLinks, openState, PENDING_ITEM, STATE_LABEL, STATES, visibleText } from './fixtures'

test.describe('demo states', () => {
  for (const state of STATES) {
    test(`${state} opens by its own link`, async ({ page }) => {
      await openState(page, state)
      const switcher = page.getByRole('navigation', { name: 'Демо: состояние заявки' })
      await expect(switcher.getByRole('link', { name: STATE_LABEL[state] })).toHaveAttribute('aria-current', 'page')
      await expect(page).toHaveTitle(/^Заявка № 853933 — /)
      // Exactly one step is current in the progress list.
      await expect(page.locator('[aria-current="step"]')).toHaveCount(1)
    })
  }

  test('the default state is "invoice issued" with the training data total', async ({ page }) => {
    await openState(page)
    await expect(page.getByRole('heading', { level: 2, name: 'Оплатите счёт DEMO-853933' })).toBeVisible()
    const totals = page.getByRole('region', { name: /Итого по счёту/ })
    await expect(totals).toContainText('131 786 ₽'.replace(' ', '\u00a0'))
    await expect(totals).toContainText('Без позиции 10')
  })

  test('an unknown ?state falls back to the default', async ({ page }) => {
    await page.goto('./?state=nope')
    await expect(page.getByRole('heading', { level: 2, name: 'Оплатите счёт DEMO-853933' })).toBeVisible()
  })

  test('switching states keeps the URL and the Back button in step', async ({ page }) => {
    await openState(page, 'invoiced')
    const switcher = page.getByRole('navigation', { name: 'Демо: состояние заявки' })
    await switcher.getByRole('link', { name: STATE_LABEL.shipped }).click()
    await expect(page).toHaveURL(/\?state=shipped$/)
    await expect(page.getByRole('heading', { level: 2, name: /заказ отгружен/ })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\?state=invoiced$/)
    await expect(page.getByRole('heading', { level: 2, name: 'Оплатите счёт DEMO-853933' })).toBeVisible()
  })
})

test.describe('item 10 is pending, never free or broken', () => {
  for (const state of STATES) {
    test(`${state}: no zero prices, NaN or empty values`, async ({ page }) => {
      await openState(page, state)
      const text = await visibleText(page)
      expect(text).not.toMatch(/(?<!\d)0 ₽/)
      expect(text).not.toMatch(/NaN|undefined|null|Infinity/)

      // The visible rendering of item 10: a table row on wide screens, a card on narrow ones.
      const item = page.locator('tr, li').filter({ hasText: PENDING_ITEM }).filter({ visible: true })
      await expect(item).toHaveCount(1)
      await expect(item).toContainText('Подбираем товар')
      await expect(item).not.toContainText('₽')
    })
  }

  test('after invoicing, item 10 is explicitly left out of the total', async ({ page }) => {
    await openState(page, 'invoiced')
    const item = page.locator('tr, li').filter({ hasText: PENDING_ITEM }).filter({ visible: true })
    await expect(item).toContainText('Не входит в итог и счёт')
    const action = page.getByRole('region', { name: 'Оплатите счёт DEMO-853933' })
    await expect(action).toContainText('Оплачивать её сейчас не нужно')
  })
})

test.describe('invoice', () => {
  for (const state of ['received', 'matching'] as const) {
    test(`${state}: no invoice yet, and the page says when it appears`, async ({ page }) => {
      await openState(page, state)
      await expect(invoiceLinks(page)).toHaveCount(0)
      await expect(page.getByText('Счёт появится здесь, когда мы подберём товары.')).toBeVisible()
    })
  }

  for (const state of ['invoiced', 'assembling', 'shipped'] as const) {
    test(`${state}: the invoice can be downloaded`, async ({ page }) => {
      await openState(page, state)
      // While payment is awaited there are two (primary in the action block, secondary in totals); later only one.
      await expect(invoiceLinks(page)).toHaveCount(state === 'invoiced' ? 2 : 1)
    })
  }

  test('every download button saves a real PDF named after the invoice', async ({ page }) => {
    await openState(page, 'invoiced')
    const links = invoiceLinks(page)
    for (let i = 0; i < (await links.count()); i += 1) {
      const [download] = await Promise.all([page.waitForEvent('download'), links.nth(i).click()])
      expect(download.suggestedFilename()).toBe('DEMO-853933.pdf')
      const stream = await download.createReadStream()
      const chunks: Buffer[] = []
      for await (const chunk of stream) chunks.push(chunk as Buffer)
      const file = Buffer.concat(chunks)
      expect(file.subarray(0, 5).toString()).toBe('%PDF-')
      expect(file.length).toBeGreaterThan(10_000)
    }
  })

  test('the PDF is served as application/pdf', async ({ page, request }) => {
    await openState(page, 'invoiced')
    const href = await invoiceLinks(page).first().getAttribute('href')
    const response = await request.get(new URL(href!, page.url()).toString())
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/pdf')
  })
})
