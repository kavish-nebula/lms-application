import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import { AIRequestError, type AIProvider, type CompletionRequest } from '../types'

/**
 * Claude, through the official Anthropic SDK. Used when AI_PROVIDER=anthropic.
 * Credentials come from the server environment (ANTHROPIC_API_KEY, or a
 * signed-in `ant` profile on a developer machine); nothing reaches the browser.
 */
export class AnthropicProvider implements AIProvider {
  readonly id = 'claude'
  readonly local = false
  private client: Anthropic

  constructor(readonly model: string) {
    this.client = new Anthropic()
  }

  async complete({ system, prompt, maxTokens, signal, schema, effort }: CompletionRequest): Promise<string> {
    const res = await this.client.beta.messages.create(
      {
        model: this.model,
        // thinking tokens count toward max_tokens; reply length is set in the prompt
        // (kept under the size at which the SDK insists on streaming)
        max_tokens: Math.min(21_000, Math.max(4000, maxTokens * 4)),
        // with a schema, the reply is constrained to JSON of that shape (structured outputs)
        output_config: { effort: effort ?? 'low', ...(schema ? { format: { type: 'json_schema' as const, schema } } : {}) },
        // on a policy decline the API retries on a fallback model inside the same call
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system,
        messages: [{ role: 'user', content: prompt }],
      },
      { signal },
    )
    if (res.stop_reason === 'refusal') throw new AIRequestError('Claude declined to write this draft. Reword your notes and try again.')
    if (res.stop_reason === 'max_tokens') throw new AIRequestError('The draft was cut off before it finished. Try again, or ask for less in one go.')
    return res.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('')
  }
}
