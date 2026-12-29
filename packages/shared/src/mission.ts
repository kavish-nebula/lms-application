/* ───────── Tasks done in the learner's own AI tool ─────────
   Building the two prompts, and reading what came back. The replies are only
   ever read here, in the browser. No imports at run time, so the content
   checker can load it straight into Node. */

import type { MissionDoc } from './types.ts'

export const roughPrompt = (m: MissionDoc) => `${m.rough}\n\n${m.data}`

/** The data in its own tags, then the chosen pieces: the request is the last thing the model reads. */
export const betterPrompt = (m: MissionDoc, chosen: boolean[]) =>
  [
    `<${m.tag}>\n${m.data}\n</${m.tag}>`,
    m.parts
      .filter((_, i) => chosen[i])
      .map((p) => p.text)
      .join('\n'),
  ]
    .filter(Boolean)
    .join('\n\n')

export const wordCount = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

const plain = (s: string) =>
  s
    .toLowerCase()
    .replace(/[‘’ʼ]/g, "'")
    .replace(/[‐-―]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()

/** Every quoted passage of three words or more in a reply, and whether the data really says it. */
export function quotesIn(reply: string, data: string): { text: string; real: boolean }[] {
  const source = plain(data)
  return [...reply.matchAll(/["“”]([^"“”\n]+)["“”]/g)]
    .map((m) => m[1].trim())
    .filter((t) => wordCount(t) >= 3)
    .map((text) => ({
      text,
      // models often cut a quote short or move its full stop
      real: plain(text)
        .split(/\.{3}|…/)
        .map((x) => x.replace(/^[\s.,;:!?]+|[\s.,;:!?]+$/g, ''))
        .filter(Boolean)
        .every((x) => source.includes(x)),
    }))
}
