import { describe, expect, it } from 'vitest'
import { countOf, POSITION, POSITION_GENITIVE, pluralRu } from './plural'

describe('pluralRu', () => {
  it.each([
    [1, 'позиция'],
    [2, 'позиции'],
    [4, 'позиции'],
    [5, 'позиций'],
    [10, 'позиций'],
    [11, 'позиций'],
    [14, 'позиций'],
    [21, 'позиция'],
    [22, 'позиции'],
    [25, 'позиций'],
    [0, 'позиций'],
  ])('%i → %s', (count, expected) => {
    expect(pluralRu(count, POSITION)).toBe(expected)
  })

  it('genitive forms after «из»', () => {
    expect(pluralRu(1, POSITION_GENITIVE)).toBe('позиции')
    expect(pluralRu(10, POSITION_GENITIVE)).toBe('позиций')
    expect(pluralRu(21, POSITION_GENITIVE)).toBe('позиции')
  })

  it('countOf joins with a non-breaking space', () => {
    expect(countOf(4, POSITION)).toBe('4\u00a0позиции')
  })
})
