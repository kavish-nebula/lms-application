/* ───────── "Do it in the tool": is this what a finished run shows? ─────────
   The learner does the task in the real tool and types one thing it showed: a
   number, or the name of something. People type "13", "13 loans" or "52,500",
   so an answer is compared by what it says, not letter by letter.
   Shared by the server and the content checker: no imports, so both can load it. */

/** The numbers in a text: "52,500.00" and "52 500" are both 52500. */
const numbersIn = (s: string) => [
  ...new Set(
    s
      .replace(/(\d)[,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1')
      .match(/\d+(?:\.\d+)?/g)
      ?.map(Number) ?? [],
  ),
]

/** Letters and digits only, one space between words: "microsoft_docs_search" and "Microsoft docs search" are the same name. */
const plain = (s: string) =>
  ` ${s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()} `

/** Does the answer say one of these? A number has to be the only number in it, so "13 or 18" is not an answer. */
export function saysOne(said: string, any: string[]): boolean {
  return any.some((a) => {
    const want = /^\d[\d,]*(\.\d+)?$/.test(a.trim()) ? numbersIn(a)[0] : null
    if (want === null) return plain(a).trim() !== '' && plain(said).includes(plain(a))
    const got = numbersIn(said)
    return got.length === 1 && got[0] === want
  })
}

/** Right, or a near miss with what it means, or neither. */
export function judge(said: string, g: { accept: string[]; near: { any: string[]; say: string }[] }): { right: boolean; say?: string } {
  if (saysOne(said, g.accept)) return { right: true }
  return { right: false, say: g.near.find((n) => saysOne(said, n.any))?.say }
}
