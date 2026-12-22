/* Text a learner types about their own work must not carry details that point to a person. This catches
   the plain cases (an email address, a long number such as a phone, record or account number). It cannot
   catch a name, so the screen also asks people to leave those out. No imports: used on both sides. */

/** What looks private in a text, said so it can finish "This seems to hold …", or null when nothing does. */
export function looksPrivate(text: string): string | null {
  if (/[^\s@]+@[^\s@]+\.[a-z]{2,}/i.test(text)) return 'an email address'
  // seven or more digits in a row, allowing the spaces, dashes and brackets numbers are written with;
  // dates, spans of years and amounts (1,250,000 or 1 250 000) are ordinary
  const rest = text
    .replace(/\b\d{4}-\d{1,2}-\d{1,2}\b/g, ' _ ')
    .replace(/\b\d{1,2}([./-])\d{1,2}\1(\d{4}|\d{2})\b/g, ' _ ')
    .replace(/\b(19|20)\d\d\s?[-/–]\s?((19|20)\d\d|\d\d)\b/g, ' _ ')
    .replace(/(?<![\d(+][\s.-]?)\b[1-9]\d{0,2}([ ,.\u00a0])\d{3}(\1\d{3})*\b(?![\s-]?\d)/g, ' _ ')
    .replace(/\b[1-9]\d{0,5}0{3,}\b/g, ' _ ')
  const m = /(?:\d[\s().-]?){6,}\d/.exec(rest)
  if (m) return `a long number (${m[0].trim()}), such as a phone, record or account number`
  return null
}
