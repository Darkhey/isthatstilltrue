// Server-only Claude boundary for all AI calls. Uses the project's own ANTHROPIC_API_KEY.
export const CLAUDE_MODEL = "claude-opus-5-5";
// Short one-liners use the fast model; long fact sets keep the strongest one.
export const CLAUDE_FAST_MODEL = "claude-haiku-5-5";
export const FACT_OUTPUT_BUDGETS = { enhanced: 10000, legacy: 8000, quick: 1500 } as const;
const DEFAULT_MAX_TOKENS = 4000;

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };
export type FactFields = {
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  reasoning?: { effort: "none" };
  model?: string;
};

export class ClaudeError extends Error {
  constructor(public httpStatus: number, detail: string) { super(`Claude request failed (${httpStatus}): ${detail}`); }
}

export function toClaudeRequest(fields: FactFields, stream = false) {
  const system = fields.messages.filter((m) => m.role === "system").map((m) => m.content).join("\n\n");
  const body: Record<string, unknown> = {
    model: fields.model ?? CLAUDE_MODEL,
    max_tokens: fields.max_tokens ?? DEFAULT_MAX_TOKENS,
    messages: fields.messages.filter((m) => m.role !== "system").map((m) => ({ role: m.role, content: m.content })),
  };
  // Prompt caching: repeated system instructions are billed and processed cheaper.
  if (system) body.system = [{ type: "text", text: system, cache_control: { type: "ephemeral" } }];
  // Claude 5 models reject `temperature`; sampling is model-controlled.
  if (stream) body.stream = true;
  return body;
}

export async function callClaude(body: Record<string, unknown>): Promise<Response> {
  const key = Deno.env.get("ANTHROPIC_API_KEY");
  if (!key) throw new ClaudeError(500, "ANTHROPIC_API_KEY is not configured");
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const detail = await res.text();
    console.error("Claude failure", res.status, detail.slice(0, 500));
    throw new ClaudeError(res.status, detail.slice(0, 200));
  }
  return res;
}

export function extractClaudeText(data: { content?: { type: string; text?: string }[]; stop_reason?: string }): string {
  if (data.stop_reason === "max_tokens") throw new Error("AI output reached its limit before completion.");
  if (data.stop_reason === "refusal") throw new Error("The AI declined this request.");
  const text = (data.content ?? []).filter((b) => b.type === "text").map((b) => b.text ?? "").join("");
  if (!text.trim()) throw new Error("No content generated from AI");
  return text;
}

export async function generateFactText(fields: FactFields): Promise<string> {
  const res = await callClaude(toClaudeRequest(fields));
  return extractClaudeText(await res.json());
}

export function factGatewayFailure(error: unknown): { error: string; status: number } | null {
  if (!(error instanceof ClaudeError)) return null;
  if (error.httpStatus === 429 || error.httpStatus === 529) return { error: "Too many requests. Please wait before trying again.", status: 429 };
  if (error.httpStatus === 401 || error.httpStatus === 403) return { error: "AI access is not configured correctly.", status: 503 };
  if (error.httpStatus === 400 && /credit/i.test(error.message)) return { error: "AI credits exhausted. Please add credits to continue.", status: 402 };
  return { error: "AI generation could not be completed. No automatic repeat was made.", status: 503 };
}

// Converts a Claude SSE stream into OpenAI-style chunks the existing chat client parses.
export function claudeStreamToOpenAI(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const enc = new TextEncoder();
  const dec = new TextDecoder();
  let buf = "";
  return body.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, ctrl) {
      buf += dec.decode(chunk, { stream: true });
      const lines = buf.split("\n");
      buf = lines.pop() ?? "";
      for (const line of lines) {
        if (!line.startsWith("data:")) continue;
        try {
          const ev = JSON.parse(line.slice(5).trim());
          if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta") {
            ctrl.enqueue(enc.encode(`data: ${JSON.stringify({ choices: [{ index: 0, delta: { content: ev.delta.text } }] })}\n\n`));
          } else if (ev.type === "message_stop") {
            ctrl.enqueue(enc.encode("data: [DONE]\n\n"));
          }
        } catch { /* ignore partial */ }
      }
    },
  }));
}
