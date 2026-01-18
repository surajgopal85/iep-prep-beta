import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function claudeText(params: {
  system: string;
  user: string;
  model?: string;
  maxTokens?: number;
  temperature?: number;
  allowRetryOnTruncation?: boolean;
}): Promise<{ text: string; stopReason?: string }> {
  if (!process.env.ANTHROPIC_API_KEY) {
    throw new Error("Missing ANTHROPIC_API_KEY in .env.local");
  }

  const model = params.model ?? "claude-sonnet-4-5";
  const max_tokens = params.maxTokens ?? 2000;
  const temperature = params.temperature ?? 0.3;

  const resp = await anthropic.messages.create({
    model,
    max_tokens,
    temperature,
    system: params.system,
    messages: [{ role: "user", content: params.user }],
  });

  const text = resp.content
    .map((b) => (b.type === "text" ? b.text : ""))
    .join("")
    .trim();

  const stopReason = resp.stop_reason ?? undefined;

  // Auto-retry once if truncated
  if (
    stopReason === "max_tokens" &&
    params.allowRetryOnTruncation !== false
  ) {
    console.warn("[LLM] Output truncated, retrying with higher token limit...");
    return claudeText({
      ...params,
      maxTokens: Math.min(max_tokens * 2, 8000),
      allowRetryOnTruncation: false,
    });
  }

  return { text, stopReason };
}
