const NBSP = '\u00a0'

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

/** 13178600 → "131 786 ₽". Money is kept in whole kopecks; spaces are non-breaking so "₽" never wraps. */
export function formatMoney(kopecks: number): string {
  if (!Number.isSafeInteger(kopecks)) throw new TypeError(`Expected whole kopecks, got ${kopecks}`)
  return rubles.format(kopecks / 100).replace(/\s/g, NBSP)
}

/** "8 шт." */
export function formatQuantity(quantity: number, unit: string): string {
  return `${quantity}${NBSP}${unit}`
}
