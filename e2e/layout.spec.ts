import { expect, test, type Page } from '@playwright/test'
import { openState, PAY_TITLE, section, STATES } from './fixtures'

const top = async (page: Page, name: string | RegExp) => (await section(page, name).boundingBox())!.y

for (const width of [320, 375, 768, 1024, 1440]) {
  test(`no sideways scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const state of STATES) {
      await openState(page, state)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow, `${state} at ${width}px`).toBeLessThanOrEqual(0)
    }
  })
}

test('phone: blocks go by importance, and the pay button is on the first screen', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 })
  await openState(page, 'invoiced')
  const order = [
    await top(page, PAY_TITLE),
    await top(page, /Сумма счёта/),
    await top(page, 'Этапы'),
    await top(page, /Товары/),
    await top(page, 'Покупатель'),
  ]
  expect(order).toEqual([...order].sort((a, b) => a - b))
  await expect(page.getByRole('link', { name: 'Скачать счёт (PDF)' }).first()).toBeInViewport()
})

test('desktop: the sum sits beside the first block, items run full width below', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openState(page, 'invoiced')
  const action = (await section(page, PAY_TITLE).boundingBox())!
  const total = (await section(page, /Сумма счёта/).boundingBox())!
  const items = (await section(page, /Товары/).boundingBox())!
  expect(total.x).toBeGreaterThan(action.x + action.width)
  expect(Math.abs(total.y - action.y)).toBeLessThan(2)
  expect(items.width).toBeGreaterThan(action.width + total.width)
})

test('items: a table on wide screens, cards on narrow ones', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await openState(page, 'invoiced')
  const items = section(page, /Товары/)
  await expect(items.getByRole('table')).toBeVisible()
  await expect(items.getByRole('row')).toHaveCount(12) // header, 10 items, total

  await page.setViewportSize({ width: 375, height: 800 })
  await expect(items.getByRole('table')).toBeHidden()
  await expect(items.getByRole('listitem')).toHaveCount(10)
})

test('long names wrap instead of being cut', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await openState(page, 'invoiced')
  const cut = await page.evaluate(() =>
    [...document.querySelectorAll('main p, main td, main span')]
      .filter((el) => (el as HTMLElement).offsetParent !== null && !el.closest('.visually-hidden'))
      .filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')
      .map((el) => el.textContent),
  )
  expect(cut).toEqual([])
})
