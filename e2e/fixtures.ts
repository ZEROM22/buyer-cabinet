import { expect, type Page } from '@playwright/test'

export const STATES = ['received', 'matching', 'invoiced', 'assembling', 'shipped'] as const

/** Labels in the demo strip. */
export const LABELS = {
  received: 'Принята',
  matching: 'Подбор',
  invoiced: 'Счёт выставлен',
  assembling: 'Оплачена',
  shipped: 'Отгружена',
}

export const PENDING_ITEM = 'Тройник DN160/110 45°'
export const PAY_TITLE = 'Оплатите счёт № DEMO-853933'

export async function openState(page: Page, state?: (typeof STATES)[number]) {
  await page.goto(state ? `./?state=${state}` : './')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('853933')
}

/** Visible page text with non-breaking spaces turned into plain ones. */
export async function visibleText(page: Page) {
  return (await page.locator('body').innerText()).replace(/[\u00a0\u202f]/g, ' ')
}

export const invoiceLinks = (page: Page) => page.getByRole('link', { name: 'Скачать счёт (PDF)' })
export const demoStrip = (page: Page) => page.getByRole('navigation', { name: 'Демо-состояние' })

/** Picks a demo state the way the user would: a link on wide screens, the list on phones. */
export async function pickState(page: Page, state: (typeof STATES)[number]) {
  const select = demoStrip(page).getByRole('combobox', { name: 'Демо-состояние' })
  if (await select.isVisible()) await select.selectOption(state)
  else await demoStrip(page).getByRole('link', { name: LABELS[state] }).click()
}

/** The current demo state as the strip shows it. */
export async function expectState(page: Page, state: (typeof STATES)[number]) {
  const select = demoStrip(page).getByRole('combobox', { name: 'Демо-состояние' })
  if (await select.isVisible()) await expect(select).toHaveValue(state)
  else await expect(demoStrip(page).getByRole('link', { name: LABELS[state] })).toHaveAttribute('aria-current', 'page')
}
export const section = (page: Page, name: string | RegExp) => page.getByRole('region', { name })

/** Item 10 as the user sees it: a table row on wide screens, a card on narrow ones. */
export const pendingItem = (page: Page) =>
  page.locator('tr, li').filter({ hasText: PENDING_ITEM }).filter({ visible: true })
