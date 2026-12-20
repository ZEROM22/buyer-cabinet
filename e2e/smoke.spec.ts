import { expect, test } from '@playwright/test'
import { readFileSync } from 'node:fs'

test('page opens and shows the order number', async ({ page }) => {
  await page.goto('./')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('853933')
})

test('invoice downloads as a PDF', async ({ page }) => {
  await page.goto('./')
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('link', { name: /Скачать счёт/ }).first().click(),
  ])
  expect(download.suggestedFilename()).toBe('DEMO-853933.pdf')
  const file = readFileSync((await download.path())!)
  expect(file.subarray(0, 4).toString()).toBe('%PDF')
})
