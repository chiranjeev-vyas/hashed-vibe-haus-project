/**
 * LLM abstraction: Azure OpenAI (4o-mini) or Anthropic Claude.
 * When AZURE_OPENAI_4o_mini_API_KEY + ENDPOINT + DEPLOYMENT are set, use Azure; else Anthropic.
 */

export type LLMMessage = { role: "user" | "assistant" | "system"; content: string };

export interface LLMCompleteOptions {
  system: string;
  messages: { role: "user" | "assistant"; content: string }[];
  max_tokens: number;
}

/** Returns which provider is configured (for status/logging). */
export function getLLMProvider(): "azure" | "anthropic" | null {
  const azureKey = process.env.AZURE_OPENAI_4o_mini_API_KEY?.trim();
  const azureEndpoint = process.env.AZURE_OPENAI_4o_mini_ENDPOINT?.trim();
  const azureDeployment = process.env.AZURE_OPENAI_4o_mini_DEPLOYMENT?.trim();
  if (azureKey && azureEndpoint && azureDeployment) return "azure";
  if (process.env.ANTHROPIC_API_KEY?.trim()) return "anthropic";
  return null;
}

/** Returns true if any LLM is configured (Azure or Anthropic). */
export function hasLLM(): boolean {
  return getLLMProvider() !== null;
}

/** Call the configured LLM; returns the assistant reply text. */
export async function llmComplete(options: LLMCompleteOptions): Promise<string> {
  const provider = getLLMProvider();
  if (!provider) throw new Error("No LLM configured. Set AZURE_OPENAI_4o_mini_* or ANTHROPIC_API_KEY in .env.local");
  if (provider === "azure") return azureComplete(options);
  return anthropicComplete(options);
}

async function azureComplete(options: LLMCompleteOptions): Promise<string> {
  const key = process.env.AZURE_OPENAI_4o_mini_API_KEY!.trim();
  let endpoint = process.env.AZURE_OPENAI_4o_mini_ENDPOINT!.trim().replace(/\s+/g, "").replace(/\/+$/, "");
  const deployment = process.env.AZURE_OPENAI_4o_mini_DEPLOYMENT!.trim();
  if (!endpoint.endsWith("/chat/completions")) {
    endpoint = endpoint + "/chat/completions";
  }
  const messages: { role: string; content: string }[] = [
    { role: "system", content: options.system },
    ...options.messages,
  ];
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "api-key": key,
    },
    body: JSON.stringify({
      model: deployment,
      messages,
      max_tokens: options.max_tokens,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Azure OpenAI error ${res.status}: ${body}`);
  }
  const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
  const text = data.choices?.[0]?.message?.content ?? "";
  return text.trim();
}

async function anthropicComplete(options: LLMCompleteOptions): Promise<string> {
  const Anthropic = (await import("@anthropic-ai/sdk")).default;
  const key = process.env.ANTHROPIC_API_KEY?.trim();
  if (!key) throw new Error("ANTHROPIC_API_KEY is not set");
  const client = new Anthropic({ apiKey: key });
  const res = await client.messages.create({
    model: "claude-sonnet-4-20250514",
    max_tokens: options.max_tokens,
    system: options.system,
    messages: options.messages as { role: "user"; content: string }[],
  });
  const text = res.content[0].type === "text" ? res.content[0].text : "";
  return text.trim();
}
