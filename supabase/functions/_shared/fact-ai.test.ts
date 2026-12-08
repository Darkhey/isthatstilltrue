import { assertEquals, assertThrows } from "jsr:@std/assert@1";
import { extractClaudeText, toClaudeRequest, factGatewayFailure, ClaudeError } from "./fact-ai.ts";

Deno.test("system messages move to the system field", () => {
  const b = toClaudeRequest({ messages: [{ role: "system", content: "S" }, { role: "user", content: "U" }], temperature: 0.95, max_tokens: 150 });
  assertEquals(b.system, [{ type: "text", text: "S", cache_control: { type: "ephemeral" } }]);
  assertEquals(b.messages, [{ role: "user", content: "U" }]);
  assertEquals(b.max_tokens, 150);
});
Deno.test("truncated output is rejected", () => {
  assertThrows(() => extractClaudeText({ content: [{ type: "text", text: "In 1" }], stop_reason: "max_tokens" }));
});
Deno.test("complete output returns text", () => {
  assertEquals(extractClaudeText({ content: [{ type: "text", text: "ok" }], stop_reason: "end_turn" }), "ok");
});
Deno.test("rate limit maps to 429", () => {
  assertEquals(factGatewayFailure(new ClaudeError(429, "x"))?.status, 429);
});
