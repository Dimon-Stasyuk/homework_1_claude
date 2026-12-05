import { describe, expect, it } from 'vitest'
import type { TvmazeShow } from '../api/tvmaze'
import { nameContains, pickCast, pickCreators, toShowCard } from './show'

describe('toShowCard', () => {
  it('maps a full show', () => {
    const show: TvmazeShow = {
      id: 1,
      name: 'Under the Dome',
      premiered: '2013-06-24',
      rating: { average: 6.5 },
      image: { medium: 'https://example.com/m.jpg', original: 'https://example.com/o.jpg' },
      genres: ['Drama', 'Sci-Fi'],
      summary: '<p><b>Under the Dome</b> is a story &amp; more.</p>',
    }

    expect(toShowCard(show)).toEqual({
      id: 1,
      name: 'Under the Dome',
      year: '2013',
      rating: 6.5,
      posterUrl: 'https://example.com/m.jpg',
      posterLargeUrl: 'https://example.com/o.jpg',
      genres: ['Drama', 'Sci-Fi'],
      summary: 'Under the Dome is a story & more.',
    })
  })

  it('maps missing premiere, rating, image and summary to null', () => {
    const show: TvmazeShow = {
      id: 2,
      name: 'Unknown',
      premiered: null,
      rating: { average: null },
      image: null,
      genres: [],
      summary: null,
    }

    expect(toShowCard(show)).toEqual({
      id: 2,
      name: 'Unknown',
      year: null,
      rating: null,
      posterUrl: null,
      posterLargeUrl: null,
      genres: [],
      summary: null,
    })
  })
})

describe('nameContains', () => {
  it('ignores case and spaces around the query', () => {
    expect(nameContains('Gilmore Girls', '  GIRLS ')).toBe(true)
    expect(nameContains('Lost Girl', 'girls')).toBe(false)
  })
})

describe('pickCreators', () => {
  const crew = (type: string, name: string) => ({ type, person: { name } })

  it('takes the creators, without repeats', () => {
    expect(
      pickCreators([
        crew('Executive Producer', 'Producer'),
        crew('Creator', 'Brian K. Vaughan'),
        crew('Developer', 'Developer'),
        crew('Creator', 'Brian K. Vaughan'),
        crew('Creator', 'Stephen King'),
      ]),
    ).toEqual(['Brian K. Vaughan', 'Stephen King'])
  })

  it('falls back to the developers when there are no creators', () => {
    expect(pickCreators([crew('Producer', 'P'), crew('Developer', 'D')])).toEqual(['D'])
  })

  it('returns an empty list when there are neither', () => {
    expect(pickCreators([crew('Director', 'X')])).toEqual([])
  })
})

describe('pickCast', () => {
  const actor = (name: string) => ({ person: { name } })

  it('takes the first five actors, without repeats', () => {
    expect(pickCast(['A', 'B', 'A', 'C', 'D', 'E', 'F'].map(actor))).toEqual(['A', 'B', 'C', 'D', 'E'])
  })
})
