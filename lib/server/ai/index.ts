import 'server-only'
import { createHash } from 'node:crypto'
import { existsSync, promises as fs } from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { DATA_DIR } from '../store'
import { AIRequestError, AIUnavailableError, type AIProvider, type AiStatus } from './types'
import { OpenAICompatibleProvider } from './providers/openai-compatible'
import { AnthropicProvider } from './providers/anthropic'

/* ───────── Choosing a provider ─────────
   AI_PROVIDER = none (default) | openai-compatible | anthropic
     openai-compatible: AI_BASE_URL (e.g. http://127.0.0.1:1234/v1 for LM Studio,
                        http://127.0.0.1:11434/v1 for Ollama), AI_MODEL, optional AI_API_KEY
     anthropic:         AI_MODEL (default claude-opus-5-5); key from ANTHROPIC_API_KEY
   With "none" the app runs entirely on curated content and says so. */

let cached: AIProvider | null | undefined

export function provider(): AIProvider | null {
  if (cached !== undefined) return cached
  const kind = (process.env.AI_PROVIDER || 'none').toLowerCase()
  if (kind === 'openai-compatible' && process.env.AI_BASE_URL && process.env.AI_MODEL) {
    const host = process.env.AI_BASE_URL.includes(':1234') ? 'lmstudio' : process.env.AI_BASE_URL.includes(':11434') ? 'ollama' : 'openai-compatible'
    cached = new OpenAICompatibleProvider(host, process.env.AI_BASE_URL, process.env.AI_MODEL, process.env.AI_API_KEY)
  } else if (kind === 'anthropic') {
    cached = new AnthropicProvider(process.env.AI_MODEL || 'claude-opus-5-5')
  } else {
    cached = null
  }
  return cached
}

/** Claude needs credentials: a key in the environment, or a profile from `ant auth login`. */
function hasClaudeCredentials(): boolean {
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN || process.env.ANTHROPIC_PROFILE) return true
  const dir = process.env.ANTHROPIC_CONFIG_DIR || path.join(os.homedir(), '.config', 'anthropic')
  return existsSync(dir)
}

export function aiStatus(): AiStatus {
  const p = provider()
  return p ? { enabled: true, provider: p.id, model: p.model, local: p.local, ready: p.id !== 'claude' || hasClaudeCredentials() } : { enabled: false, provider: null, model: null, local: false, ready: false }
}

/** "gemma-4-e4b via lmstudio, on this machine": shown next to anything a model wrote. */
export const sourceLabel = (p: AIProvider) => `${p.model.split('/').pop()} via ${p.id}${p.local ? ', running locally' : ''}`

/* ───────── Request management ─────────
   Several learners can ask for generation at once. Requests go through one
   queue per server process: a concurrency cap, de-duplication of identical
   in-flight requests, a per-learner rate limit, a timeout, and an on-disk
   cache so the same personalisation is only ever generated once. */

const MAX_CONCURRENT = Math.max(1, Number(process.env.AI_MAX_CONCURRENCY) || 3)
const TIMEOUT_MS = Math.max(5000, Number(process.env.AI_TIMEOUT_MS) || 60000)
const PER_LEARNER = { max: 12, windowMs: 10 * 60 * 1000 }
/** an author drafting a whole module asks for a dozen or so parts in a few minutes */
const PER_AUTHOR = { max: 60, windowMs: 10 * 60 * 1000 }

interface QueueState {
  running: number
  waiting: Array<() => void>
  inflight: Map<string, Promise<string>>
  recent: Map<string, number[]>
}
const g = globalThis as unknown as { __nklAiQueue?: QueueState }
const q: QueueState = g.__nklAiQueue ?? (g.__nklAiQueue = { running: 0, waiting: [], inflight: new Map(), recent: new Map() })

async function slot<T>(fn: () => Promise<T>): Promise<T> {
  if (q.running >= MAX_CONCURRENT) await new Promise<void>((r) => q.waiting.push(r))
  q.running++
  try {
    return await fn()
  } finally {
    q.running--
    q.waiting.shift()?.()
  }
}

export class RateLimitedError extends Error {}

function allow(learner: string, limit = PER_LEARNER) {
  const now = Date.now()
  const hits = (q.recent.get(learner) ?? []).filter((t) => now - t < limit.windowMs)
  if (hits.length >= limit.max) throw new RateLimitedError('Too many generation requests. Try again in a few minutes.')
  hits.push(now)
  q.recent.set(learner, hits)
}

const cacheFile = (key: string) => path.join(DATA_DIR, 'ai-cache', `${key}.json`)

export async function readCache(key: string): Promise<{ text: string; source: string } | null> {
  try {
    return JSON.parse(await fs.readFile(cacheFile(key), 'utf8'))
  } catch {
    return null
  }
}

async function writeCache(key: string, value: { text: string; source: string }) {
  const f = cacheFile(key)
  await fs.mkdir(path.dirname(f), { recursive: true })
  await fs.writeFile(f, JSON.stringify({ ...value, at: new Date().toISOString() }), 'utf8')
}

export const cacheKey = (parts: unknown[]) => {
  const p = provider()
  return createHash('sha256')
    .update(JSON.stringify([p?.id, p?.model, ...parts]))
    .digest('hex')
    .slice(0, 32)
}

/**
 * Generate text once per cache key. Identical concurrent requests share one
 * model call; finished results come from the cache. `clean` validates the raw
 * model output and returns null to reject it.
 */
export async function generate(opts: {
  learner: string
  key: string
  system: string
  prompt: string
  maxTokens: number
  clean: (raw: string) => string | null
  cache?: boolean
  schema?: Record<string, unknown>
  effort?: 'low' | 'medium' | 'high'
  /** longer jobs (drafting a whole section) can ask for more than the default time */
  timeoutMs?: number
  /** the longest anyone waits, counting the time in the queue: for when there is something else to show */
  deadlineMs?: number
  /** a Studio author's draft: a higher request allowance than a learner's */
  studio?: boolean
}): Promise<{ text: string; source: string }> {
  const p = provider()
  if (!p) throw new AIUnavailableError('No AI provider is configured.')
  if (opts.cache !== false) {
    const hit = await readCache(opts.key)
    if (hit) return hit
  }
  const existing = q.inflight.get(opts.key)
  if (existing) return { text: await existing, source: sourceLabel(p) }

  allow(opts.learner, opts.studio ? PER_AUTHOR : PER_LEARNER)
  const asked = Date.now()
  const job = slot(async () => {
    const ctl = new AbortController()
    const limit = opts.deadlineMs ?? Math.max(TIMEOUT_MS, opts.timeoutMs ?? 0)
    const left = opts.deadlineMs ? limit - (Date.now() - asked) : limit
    if (left <= 0) throw new AIRequestError('The AI is busy. Try again in a moment.')
    const t = setTimeout(() => ctl.abort(), left)
    try {
      let raw: string
      try {
        raw = await p.complete({ system: opts.system, prompt: opts.prompt, maxTokens: opts.maxTokens, signal: ctl.signal, schema: opts.schema, effort: opts.effort })
      } catch (e) {
        if (ctl.signal.aborted) throw new AIRequestError(`${p.id} took longer than ${limit / 1000} seconds. Try again, or draft a smaller section.`)
        // the provider's own wording is for us; the author gets a plain sentence, the detail goes to the server log
        if (e instanceof AIRequestError) throw e
        console.warn('[ai]', p.id, (e as Error).message)
        throw new AIRequestError(`The AI service (${p.id}) did not answer. Check that it is set up on this server, then try again.`)
      }
      const text = opts.clean(raw)
      if (!text) throw new AIRequestError('The model reply did not pass validation.')
      if (opts.cache !== false) await writeCache(opts.key, { text, source: sourceLabel(p) })
      return text
    } finally {
      clearTimeout(t)
    }
  })
  q.inflight.set(opts.key, job)
  try {
    return { text: await job, source: sourceLabel(p) }
  } finally {
    q.inflight.delete(opts.key)
  }
}

/** Plain-prose cleanup shared by the tasks: no markdown, no preamble, bounded length. */
export function cleanProse(raw: string, maxChars: number): string | null {
  let t = raw
    .replace(/<think>[\s\S]*?<\/think>/gi, '') // some local models print their reasoning
    .replace(/^\s*(sure|certainly|here(?:'s| is))[^\n]*:\s*/i, '')
    .replace(/[#*_`>]+/g, '')
    .replace(/\s+/g, ' ')
    .trim()
  if (t.length < 20) return null
  if (t.length > maxChars) {
    const cut = t.slice(0, maxChars)
    const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '), cut.lastIndexOf('? '))
    t = end > maxChars * 0.5 ? cut.slice(0, end + 1) : cut.trimEnd() + '…'
  }
  return t
}
