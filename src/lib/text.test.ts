import { describe, expect, it } from 'vitest'
import { htmlToText } from './text'

describe('htmlToText', () => {
  it('removes tags and decodes entities', () => {
    expect(htmlToText('<p><b>Girls</b> is a show about Hannah &amp; her friends.</p>')).toBe(
      'Girls is a show about Hannah & her friends.',
    )
  })

  it('keeps a space between paragraphs and line breaks', () => {
    expect(htmlToText('<p>One.</p><p>Two.<br>Three.</p>')).toBe('One. Two. Three.')
  })

  it('returns null when there is no text', () => {
    expect(htmlToText(null)).toBeNull()
    expect(htmlToText('')).toBeNull()
    expect(htmlToText('<p> </p>')).toBeNull()
  })
})
