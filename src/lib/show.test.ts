import { describe, expect, it } from 'vitest'
import type { TvmazeShow } from '../api/tvmaze'
import { toShowCard } from './show'

describe('toShowCard', () => {
  it('maps a full show', () => {
    const show: TvmazeShow = {
      id: 1,
      name: 'Under the Dome',
      premiered: '2013-06-24',
      rating: { average: 6.5 },
      image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
    }

    expect(toShowCard(show)).toEqual({
      id: 1,
      name: 'Under the Dome',
      year: '2013',
      rating: 6.5,
      posterUrl: 'https://example.com/m.jpg',
    })
  })

  it('maps missing premiere, rating and image to null', () => {
    const show: TvmazeShow = {
      id: 2,
      name: 'Unknown',
      premiered: null,
      rating: { average: null },
      image: null,
    }

    expect(toShowCard(show)).toEqual({
      id: 2,
      name: 'Unknown',
      year: null,
      rating: null,
      posterUrl: null,
    })
  })
})
