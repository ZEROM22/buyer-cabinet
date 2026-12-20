import { expect, it } from 'vitest'
import { countOf, OF_POSITIONS, plural, POSITION } from './plural'

it('picks Russian plural forms', () => {
  expect([1, 2, 5, 11, 21, 22].map((n) => plural(n, POSITION))).toEqual([
    'позиция',
    'позиции',
    'позиций',
    'позиций',
    'позиция',
    'позиции',
  ])
  expect(plural(1, OF_POSITIONS)).toBe('позиции')
  expect(plural(10, OF_POSITIONS)).toBe('позиций')
  expect(countOf(4, POSITION)).toBe('4\u00a0позиции')
})
