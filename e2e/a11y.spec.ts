import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { openState, STATE_LABEL, STATES } from './fixtures'

test.describe('accessibility', () => {
  for (const state of STATES) {
    test(`${state}: no axe violations (WCAG 2.2 A/AA)`, async ({ page }) => {
      await openState(page, state)
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
    })
  }
})

test.describe('keyboard', () => {
  test.skip(({ isMobile }) => isMobile, 'keyboard checks run on the desktop project')

  test('skip link is the first stop and moves focus to the order', async ({ page }) => {
    await openState(page, 'invoiced')
    await page.keyboard.press('Tab')
    const skip = page.getByRole('link', { name: 'Перейти к заявке' })
    await expect(skip).toBeFocused()
    await expect(skip).toBeInViewport()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
    // The next Tab lands on the primary invoice button, not back in the header.
    await page.keyboard.press('Tab')
    await expect(page.getByRole('link', { name: 'Скачать счёт (PDF)' }).first()).toBeFocused()
  })

  test('the state switcher works from the keyboard', async ({ page }) => {
    await openState(page, 'invoiced')
    const switcher = page.getByRole('navigation', { name: 'Демо: состояние заявки' })
    const target = switcher.getByRole('link', { name: STATE_LABEL.matching })
    for (let i = 0; i < 10 && !(await target.evaluate((el) => el === document.activeElement)); i += 1) {
      await page.keyboard.press('Tab')
    }
    await expect(target).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page).toHaveURL(/\?state=matching$/)
    await expect(target).toHaveAttribute('aria-current', 'page')
  })

  test('every focusable element shows a visible focus ring', async ({ page }) => {
    await openState(page, 'invoiced')
    const count = await page.locator('a[href]:visible, button:visible').count()
    for (let i = 0; i < count; i += 1) {
      await page.keyboard.press('Tab')
      const outline = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement
        const style = getComputedStyle(el)
        return { tag: el.tagName, text: el.textContent?.trim(), style: style.outlineStyle, width: parseFloat(style.outlineWidth) }
      })
      expect(outline.style, `${outline.tag} «${outline.text}»`).not.toBe('none')
      expect(outline.width).toBeGreaterThanOrEqual(2)
    }
  })
})

test('no console errors and no failed requests', async ({ page }) => {
  const problems: string[] = []
  page.on('console', (msg) => {
    if (msg.type() === 'error' || msg.type() === 'warning') problems.push(`${msg.type()}: ${msg.text()}`)
  })
  page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`))
  page.on('response', (res) => {
    if (res.status() >= 400) problems.push(`${res.status()} ${res.url()}`)
  })
  for (const state of STATES) await openState(page, state)
  await page.evaluate(() => document.fonts.ready)
  expect(problems).toEqual([])
  expect(await page.evaluate(() => document.fonts.check('16px "Golos Text"'))).toBe(true)
})
