import { describe, expect, it } from 'vitest'
import { formatShowCount } from './plural'

describe('formatShowCount', () => {
  it.each([
    [1, '1 серіал'],
    [2, '2 серіали'],
    [4, '4 серіали'],
    [5, '5 серіалів'],
    [11, '11 серіалів'],
    [12, '12 серіалів'],
    [20, '20 серіалів'],
    [21, '21 серіал'],
    [22, '22 серіали'],
    [0, '0 серіалів'],
  ])('%i → %s', (count, expected) => {
    expect(formatShowCount(count)).toBe(expected)
  })
})
