import { expect, type Page } from '@playwright/test'

export const STATES = ['received', 'matching', 'invoiced', 'assembling', 'shipped'] as const
export type State = (typeof STATES)[number]

/** Switcher labels and the document title suffix for each state (src/data/scenarios.ts, src/domain/status.ts). */
export const STATE_LABEL: Record<State, string> = {
  received: 'Заявка получена',
  matching: 'Идёт подбор',
  invoiced: 'Счёт выставлен',
  assembling: 'Оплачено, сборка',
  shipped: 'Отгружено',
}

export const PENDING_ITEM = 'Тройник DN160/110 45°'

/** Opens a state by its link and waits until the page has rendered. */
export async function openState(page: Page, state?: State) {
  await page.goto(state ? `./?state=${state}` : './')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('853933')
}

/** Visible text with NBSP / narrow NBSP normalised to plain spaces. */
export async function visibleText(page: Page, selector = 'body'): Promise<string> {
  const text = await page.locator(selector).innerText()
  return text.replace(/[\u00a0\u202f]/g, ' ')
}

export const invoiceLinks = (page: Page) => page.getByRole('link', { name: 'Скачать счёт (PDF)' })
