const NBSP = '\u00a0'

const rubles = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})

function assertKopecks(value: number): void {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError(`Money must be an integer number of kopecks, got ${value}`)
  }
}

/**
 * Formats integer kopecks as roubles: 13178600 → "131 786 ₽", 12345 → "123,45 ₽".
 * Kopecks appear only when non-zero. All spaces are non-breaking, so «₽» never wraps away from the number.
 */
export function formatMoney(kopecks: number): string {
  assertKopecks(kopecks)
  // Division happens only for display; arithmetic stays in integer kopecks.
  return rubles.format(kopecks / 100).replace(/\s/g, NBSP)
}

export function sumKopecks(values: readonly number[]): number {
  return values.reduce((sum, value) => {
    assertKopecks(value)
    return sum + value
  }, 0)
}

/** "8 шт." with a non-breaking space. */
export function formatQuantity(quantity: number, unit: string): string {
  return `${quantity}${NBSP}${unit}`
}
