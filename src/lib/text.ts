/**
 * Turns an HTML fragment into plain text: removes tags, decodes entities and
 * collapses whitespace. Returns null when no text is left.
 */
export function htmlToText(html: string | null | undefined): string | null {
  if (!html) return null

  // DOMParser does not run scripts or load images, so the HTML is safe to parse.
  const doc = new DOMParser().parseFromString(html, 'text/html')
  // Keep a space between blocks, so "<p>One</p><p>Two</p>" gives "One Two", not "OneTwo".
  doc.body.querySelectorAll('p, br, li, div').forEach((element) => element.append(' '))

  const text = (doc.body.textContent ?? '').replace(/\s+/g, ' ').trim()
  return text || null
}
