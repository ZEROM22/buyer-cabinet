import { expect, test } from '@playwright/test'
import { demoStrip, expectState, invoiceLinks, openState, pickState, PAY_TITLE, pendingItem, section, STATES, visibleText } from './fixtures'

test.describe('demo states', () => {
  for (const state of STATES) {
    test(`${state} opens by its link`, async ({ page }) => {
      await openState(page, state)
      await expectState(page, state)
      await expect(page).toHaveTitle(/^(Заявка|Заказ) № 853933 — /)
      await expect(page.locator('[aria-current="step"]')).toHaveCount(1)
    })
  }

  test('the default state shows the order as it is: invoice issued, 131 786 ₽', async ({ page }) => {
    await openState(page)
    await expect(section(page, PAY_TITLE)).toBeVisible()
    const total = section(page, /Сумма счёта/)
    await expect(total).toContainText('131\u00a0786\u00a0₽')
    await expect(total).toContainText('Без учёта позиций в подборе: №\u00a010')
  })

  test('an unknown state opens the default one', async ({ page }) => {
    await page.goto('./?state=nope')
    await expect(section(page, PAY_TITLE)).toBeVisible()
  })

  test('the demo strip stays on screen while the page scrolls', async ({ page }) => {
    await openState(page, 'invoiced')
    await page.mouse.wheel(0, 2000)
    await expect(demoStrip(page)).toBeInViewport()
  })

  test('the data source switch links to the other version in the same state', async ({ page }) => {
    await openState(page, 'assembling')
    const source = demoStrip(page).getByRole('group', { name: 'Источник данных' })
    await expect(source.locator('[aria-current]')).toHaveText(/Файл|API/)
    const other = source.getByRole('link')
    if ((await other.count()) > 0) await expect(other).toHaveAttribute('href', /\?state=assembling$/)
  })

  test('the link next to the sum shows only the items left out of it', async ({ page }) => {
    await openState(page, 'invoiced')
    await section(page, /Сумма счёта/).getByRole('link', { name: 'Показать' }).click()
    const items = section(page, /Товары/)
    await expect(items.getByRole('button', { name: /В подборе/ })).toHaveAttribute('aria-pressed', 'true')
    await expect(items.locator('tbody tr, ol > li').filter({ visible: true })).toHaveCount(1)
    await expect(pendingItem(page)).toBeInViewport()
  })

  test('the demo strip changes the URL, and Back returns', async ({ page }) => {
    await openState(page, 'invoiced')
    await pickState(page, 'shipped')
    await expect(page).toHaveURL(/\?state=shipped$/)
    await expect(page.getByRole('heading', { level: 2, name: 'Заказ отгружен' })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\?state=invoiced$/)
    await expect(section(page, PAY_TITLE)).toBeVisible()
  })
})

test.describe('item 10 is never free or broken', () => {
  for (const state of STATES) {
    test(`${state}: no zero price, NaN or empty value`, async ({ page }) => {
      await openState(page, state)
      const text = await visibleText(page)
      expect(text).not.toMatch(/(?<!\d)0 ₽/)
      expect(text).not.toMatch(/NaN|undefined|null|Infinity/)
      await expect(pendingItem(page)).toHaveCount(1)
      await expect(pendingItem(page)).toContainText('Идёт подбор товара')
      await expect(pendingItem(page)).not.toContainText('₽')
    })
  }

  test('after the invoice it is marked as left out', async ({ page }) => {
    await openState(page, 'invoiced')
    await expect(pendingItem(page)).toContainText('Не входит в счёт')
    await expect(section(page, PAY_TITLE)).toContainText('за 9 из 10 позиций')
  })
})

test.describe('invoice', () => {
  for (const state of ['received', 'matching'] as const) {
    test(`${state}: no invoice yet`, async ({ page }) => {
      await openState(page, state)
      await expect(invoiceLinks(page)).toHaveCount(0)
      await expect(page.getByText('Счёт появится после подбора товаров.')).toBeVisible()
    })
  }

  test('one button after payment, two while it is awaited', async ({ page }) => {
    await openState(page, 'invoiced')
    await expect(invoiceLinks(page)).toHaveCount(2)
    await openState(page, 'assembling')
    await expect(invoiceLinks(page)).toHaveCount(1)
  })

  test('every button saves a real PDF', async ({ page }) => {
    await openState(page, 'invoiced')
    for (const link of await invoiceLinks(page).all()) {
      const [download] = await Promise.all([page.waitForEvent('download'), link.click()])
      expect(download.suggestedFilename()).toBe('DEMO-853933.pdf')
      const chunks: Buffer[] = []
      for await (const chunk of await download.createReadStream()) chunks.push(chunk as Buffer)
      const file = Buffer.concat(chunks)
      expect(file.subarray(0, 5).toString()).toBe('%PDF-')
      expect(file.length).toBeGreaterThan(10_000)
    }
  })

  test('the server sends it as application/pdf', async ({ page, request }) => {
    await openState(page, 'invoiced')
    const href = await invoiceLinks(page).first().getAttribute('href')
    const response = await request.get(new URL(href!, page.url()).toString())
    expect(response.status()).toBe(200)
    expect(response.headers()['content-type']).toContain('application/pdf')
  })
})
