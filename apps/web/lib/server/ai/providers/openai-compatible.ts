import 'server-only'
import type { AIProvider, CompletionRequest } from '../types'

const REASONING_TOKENS = Math.max(0, Number(process.env.AI_REASONING_TOKENS ?? 1200) || 0)

/**
 * Any server that speaks the OpenAI-style `POST /chat/completions` API:
 * LM Studio and Ollama (local), vLLM / llama.cpp servers, and many hosted
 * providers. Not a Claude integration; Claude has its own provider.
 */
export class OpenAICompatibleProvider implements AIProvider {
  readonly local: boolean

  constructor(
    readonly id: string,
    private baseUrl: string,
    readonly model: string,
    private apiKey?: string,
  ) {
    this.local = /^https?:\/\/(localhost|127\.0\.0\.1|\[::1\]|0\.0\.0\.0)(:|\/|$)/.test(baseUrl)
  }

  async complete({ system, prompt, maxTokens, signal }: CompletionRequest): Promise<string> {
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
        max_tokens: maxTokens + REASONING_TOKENS,
        temperature: 0.4,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
      }),
    })
    if (!res.ok) throw new Error(`${this.id} returned ${res.status}`)
    const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> }
    return data.choices?.[0]?.message?.content ?? ''
  }
}
