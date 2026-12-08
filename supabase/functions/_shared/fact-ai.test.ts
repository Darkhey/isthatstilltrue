import { FACT_OUTPUT_BUDGETS, collectFactText, factGatewayFailure } from "./fact-ai.ts";
import { PaymentRequiredError, RateLimitError, NetworkError } from "npm:@lovable.dev/ai-gateway@0.1.22";

function assert(condition: boolean, message: string) { if (!condition) throw new Error(message); }

Deno.test("preserves enhanced output budget", () => assert(FACT_OUTPUT_BUDGETS.enhanced === 4000, "enhanced budget changed"));
Deno.test("preserves legacy output budget", () => assert(FACT_OUTPUT_BUDGETS.legacy === 3000, "legacy budget changed"));
Deno.test("preserves quick output budget", () => assert(FACT_OUTPUT_BUDGETS.quick === 150, "quick budget changed"));
Deno.test("collects all streamed JSON before parsing", async () => {
  async function* events() {
    for (const content of ['{"fact":', '"glass"}']) yield { id: "test", object: "chat.completion.chunk" as const, created: 1, model: "google/gemini-3.8-flash", choices: [{ index: 0, delta: { content }, finish_reason: content.endsWith('}') ? 'stop' as const : null }] };
  }
  assert(JSON.parse(await collectFactText(events())).fact === "glass", "partial stream returned");
});
Deno.test("rejects incomplete failed streams instead of returning partial JSON", async () => {
  async function* events() { yield { id: "test", object: "chat.completion.chunk" as const, created: 1, model: "google/gemini-3.8-flash", choices: [{ index: 0, delta: { content: '{"fact":' }, finish_reason: null }] }; throw new Error("stream failed"); }
  let rejected = false;
  try { await collectFactText(events()); } catch { rejected = true; }
  assert(rejected, "failed stream accepted");
});
Deno.test("credit failures retain payment remedy", () => assert(factGatewayFailure(new PaymentRequiredError("credits", { httpStatus: 402 }))?.status === 402, "payment status lost"));
Deno.test("rate limits remain deferred", () => assert(factGatewayFailure(new RateLimitError("rate", { httpStatus: 429 }))?.status === 429, "rate limit lost"));
Deno.test("unknown inference outcomes do not become successful responses", () => assert(factGatewayFailure(new NetworkError("network", { outcome: "unknown" }))?.status === 503, "unknown outcome accepted"));
Deno.test("rejects output-limit truncation", async () => {
  async function* events() { yield { id: "test", object: "chat.completion.chunk" as const, created: 1, model: "google/gemini-3.8-flash", choices: [{ index: 0, delta: { content: 'In 1' }, finish_reason: 'length' as const }] }; }
  let rejected = false;
  try { await collectFactText(events()); } catch { rejected = true; }
  assert(rejected, "truncated fact accepted");
});