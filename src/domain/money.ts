const NBSP = '\u00a0'

const rubles = (fractionDigits: number) =>
  new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
const WHOLE = rubles(0)
const WITH_KOPECKS = rubles(2)

/** 13178600 → "131 786 ₽", 1050 → "10,50 ₽". Money is kept in whole kopecks; spaces are non-breaking so "₽" never
 * wraps. */
export function formatMoney(kopecks: number): string {
  if (!Number.isSafeInteger(kopecks)) throw new TypeError(`Expected whole kopecks, got ${kopecks}`)
  const format = kopecks % 100 === 0 ? WHOLE : WITH_KOPECKS
  return format.format(kopecks / 100).replace(/\s/g, NBSP)
}

/** "8 шт." */
export function formatQuantity(quantity: number, unit: string): string {
  return `${quantity}${NBSP}${unit}`
}
