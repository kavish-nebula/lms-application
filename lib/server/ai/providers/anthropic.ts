import 'server-only'
import Anthropic from '@anthropic-ai/sdk'
import type { AIProvider, CompletionRequest } from '../types'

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

  async complete({ system, prompt, maxTokens, signal }: CompletionRequest): Promise<string> {
    const res = await this.client.beta.messages.create(
      {
        model: this.model,
        // thinking tokens count toward max_tokens; reply length is set in the prompt
        max_tokens: Math.max(4000, maxTokens * 4),
        output_config: { effort: 'low' },
        // on a policy decline the API retries on a fallback model inside the same call
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system,
        messages: [{ role: 'user', content: prompt }],
      },
      { signal },
    )
    if (res.stop_reason === 'refusal') throw new Error('claude declined the request')
    return res.content
      .filter((b): b is Anthropic.Beta.BetaTextBlock => b.type === 'text')
      .map((b) => b.text)
      .join('')
  }
}
