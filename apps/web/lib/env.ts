/** Client-only environment helpers, evaluated lazily like the original script. */

let reduce: boolean | null = null
let embed: boolean | null = null

/** prefers-reduced-motion, checked once on first use. */
export function REDUCE(): boolean {
  if (reduce === null) {
    reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  }
  return reduce
}

/** ?embed=1 — embedded mode skips theme persistence. */
export function EMBED(): boolean {
  if (embed === null) {
    embed = typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('embed')
  }
  return embed
}

export const $ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T | null =>
  root.querySelector(sel) as T | null

export const $$ = <T extends Element = HTMLElement>(sel: string, root: ParentNode = document): T[] =>
  Array.from(root.querySelectorAll(sel)) as T[]

/** Escape user text that is spliced into Orbi's HTML speech lines. */
export const esc = (v: unknown): string =>
  String(v).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string,
  )

export const cap = (v: string): string => (v ? v.charAt(0).toUpperCase() + v.slice(1) : '')
