import 'server-only'

export interface AiStatus {
  enabled: boolean
  provider: string | null
  model: string | null
  local: boolean
  /** switched on and has what it needs to answer (for Claude: a key or a signed-in profile) */
  ready: boolean
}

/* ───────── AI provider layer ─────────
   Everything that generates text goes through this interface, so the app is
   not tied to one vendor. Providers are picked by environment variables (see
   ./index.ts); keys stay on the server and are never sent to the browser. */

export interface CompletionRequest {
  system: string
  prompt: string
  /** hard cap on the reply length */
  maxTokens: number
  signal?: AbortSignal
  /** a JSON schema the reply must follow (providers that can't enforce one get it in the prompt) */
  schema?: Record<string, unknown>
  /** how hard the model should think; providers without the setting ignore it */
  effort?: 'low' | 'medium' | 'high'
}

export interface AIProvider {
  /** short id shown to learners next to generated text, e.g. "lmstudio" */
  readonly id: string
  readonly model: string
  /** runs on this machine / private network (no data leaves it) */
  readonly local: boolean
  complete(req: CompletionRequest): Promise<string>
}

export class AIUnavailableError extends Error {}

/** The model was asked but failed: unreachable, timed out, or replied with something unusable. */
export class AIRequestError extends Error {}
