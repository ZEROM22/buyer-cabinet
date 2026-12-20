import { expect, test, type Page } from '@playwright/test'
import { openState, STATES } from './fixtures'

const WIDTHS = [320, 375, 768, 1024, 1440]

const region = (page: Page, name: string | RegExp) => page.getByRole('region', { name })
const top = async (page: Page, name: string | RegExp) => (await region(page, name).boundingBox())!.y

test.describe('responsive layout', () => {
  for (const width of WIDTHS) {
    test(`no horizontal scroll at ${width}px in any state`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const state of STATES) {
        await openState(page, state)
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
        expect(overflow, `${state} at ${width}px`).toBeLessThanOrEqual(0)
      }
    })
  }

  test('phone: blocks follow importance — action, total, progress, items, payer', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 })
    await openState(page, 'invoiced')
    const order = [
      await top(page, 'Оплатите счёт DEMO-853933'),
      await top(page, /Итого по счёту/),
      await top(page, 'Ход заявки'),
      await top(page, /Позиции заявки/),
      await top(page, 'Покупатель и плательщик'),
    ]
    expect(order).toEqual([...order].sort((a, b) => a - b))
    // The primary invoice button is on the first screen.
    await expect(page.getByRole('link', { name: 'Скачать счёт (PDF)' }).first()).toBeInViewport()
  })

  test('desktop: total and payer sit beside the action, items run full width below', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openState(page, 'invoiced')
    const action = (await region(page, 'Оплатите счёт DEMO-853933').boundingBox())!
    const totals = (await region(page, /Итого по счёту/).boundingBox())!
    const items = (await region(page, /Позиции заявки/).boundingBox())!
    expect(totals.x).toBeGreaterThan(action.x + action.width)
    expect(Math.abs(totals.y - action.y)).toBeLessThan(2)
    expect(items.width).toBeGreaterThan(action.width + totals.width)
  })

  test('items: a table on wide screens, cards on narrow ones', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await openState(page, 'invoiced')
    const items = region(page, /Позиции заявки/)
    await expect(items.getByRole('table')).toBeVisible()
    await expect(items.getByRole('row')).toHaveCount(12) // head + 10 items + total
    await expect(items.getByRole('columnheader', { name: 'Сумма' })).toBeVisible()

    await page.setViewportSize({ width: 375, height: 800 })
    await expect(items.getByRole('table')).toBeHidden()
    await expect(items.getByRole('list').getByRole('listitem')).toHaveCount(10)
  })

  test('long product names wrap instead of being cut', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 })
    await openState(page, 'invoiced')
    const clipped = await page.evaluate(() =>
      [...document.querySelectorAll('main p, main td, main span')]
        .filter((el) => (el as HTMLElement).offsetParent !== null && !el.closest('.visually-hidden'))
        .filter((el) => el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflow !== 'visible')
        .map((el) => el.textContent),
    )
    expect(clipped).toEqual([])
  })
})
