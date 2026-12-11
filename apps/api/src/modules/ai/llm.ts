import type { Env } from '../../config/env.js';

/** Единый интерфейс LLM: новый провайдер (OpenAI, Ollama…) добавляется отдельным классом. */
export interface LlmProvider {
  readonly name: string;
  complete(system: string, prompt: string): Promise<string>;
}

class AnthropicProvider implements LlmProvider {
  readonly name = 'anthropic';
  constructor(
    private readonly apiKey: string,
    private readonly model: string,
  ) {}

  async complete(system: string, prompt: string) {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': this.apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: this.model,
        max_tokens: 700,
        system,
        messages: [{ role: 'user', content: prompt }],
      }),
      signal: AbortSignal.timeout(30_000),
    });
    if (!res.ok) throw new Error(`LLM request failed: ${res.status}`);
    const data = (await res.json()) as { content?: { type: string; text?: string }[] };
    return (data.content ?? [])
      .filter((c) => c.type === 'text')
      .map((c) => c.text)
      .join('\n')
      .trim();
  }
}

export function createLlm(
  env: Pick<Env, 'LLM_PROVIDER' | 'ANTHROPIC_API_KEY' | 'LLM_MODEL'>,
): LlmProvider | null {
  if (env.LLM_PROVIDER === 'anthropic' && env.ANTHROPIC_API_KEY) {
    return new AnthropicProvider(env.ANTHROPIC_API_KEY, env.LLM_MODEL);
  }
  return null;
}
