import 'server-only'
import { AIRequestError, type AIProvider, type CompletionRequest } from '../types'

const REASONING_TOKENS = Math.max(0, Number(process.env.AI_REASONING_TOKENS ?? 1200) || 0)

/**
 * Any server that speaks the OpenAI-style `POST /chat/completions` API:
 * LM Studio and Ollama (local), vLLM / llama.cpp servers, and many hosted
 * providers. Not a Claude integration; Claude has its own provider.
 */
export class OpenAICompatibleProvider implements AIProvider {
  readonly local: boolean
  /** OpenAI itself, whose reasoning models refuse the older `max_tokens` and a custom temperature */
  private openai: boolean
  /** false once OpenAI has said that this model does not reason (GPT-4o): it refuses `reasoning_effort` */
  private reasons = true

  constructor(
    readonly id: string,
    private baseUrl: string,
    readonly model: string,
    private apiKey?: string,
  ) {
    this.local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:|\/|$)/.test(baseUrl)
    this.openai = /^https:\/\/([a-z]+\.)?api\.openai\.com(\/|$)/.test(baseUrl)
  }

  async complete(request: CompletionRequest): Promise<string> {
    const { system, prompt, maxTokens, signal, effort } = request
    const withEffort = this.openai && this.reasons
    const res = await fetch(`${this.baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      signal,
      headers: {
        'content-type': 'application/json',
        ...(this.apiKey ? { authorization: `Bearer ${this.apiKey}` } : {}),
      },
      body: JSON.stringify({
        model: this.model,
        // thinking models (Gemma 4, Qwen 3, DeepSeek R1…) spend tokens reasoning before
        // they answer; leave room for that. The reply itself is length-checked by the caller.
        ...(this.openai
          ? { max_completion_tokens: Math.max(4000, maxTokens * 4), ...(withEffort ? { reasoning_effort: effort ?? 'low' } : {}) }
          : { max_tokens: maxTokens + REASONING_TOKENS, temperature: 0.4 }),
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
      }),
    })
    if (res.status === 400 && withEffort && (await res.text()).includes('reasoning_effort')) {
      this.reasons = false
      return this.complete(request)
    }
    if (!res.ok) throw new Error(`${this.id} returned ${res.status}`)
    const data = (await res.json()) as { choices?: Array<{ finish_reason?: string; message?: { content?: string } }> }
    if (data.choices?.[0]?.finish_reason === 'length') throw new AIRequestError('The draft was cut off before it finished. Try again, or ask for less in one go.')
    return data.choices?.[0]?.message?.content ?? ''
  }
}
