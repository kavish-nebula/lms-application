/* Grading a written answer against its criteria. No imports, so the content checker
   (scripts/content/check.mjs) can load it straight into Node. */

/** Lower case, straight quotes and plain hyphens (phone keyboards type curly ones), single spaces. */
const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[\u2018\u2019\u02bc]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2010-\u2015]/g, '-')
    .replace(/\s+/g, ' ')

/** Which criteria a written answer meets. A phrase must start where a word starts, so "test" finds
    "tests" and "testing" but not "latest", and "no" does not hide inside "know". */
export function criteriaMet(text: string, criteria: { any: string[] }[]): boolean[] {
  const t = plain(text)
  const found = (p: string) => {
    const q = plain(p).trim()
    if (!q) return false
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return new RegExp(/^\w/.test(q) ? `(?<![\\w])${esc}` : esc).test(t)
  }
  return criteria.map((c) => c.any.some(found))
}
