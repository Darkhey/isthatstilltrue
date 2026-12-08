import { assertEquals } from "jsr:@std/assert@1";
import { shouldCacheFacts } from "./cache-gate.ts";
Deno.test("caches a full, high-quality set", () => assertEquals(shouldCacheFacts(8, 0.82), true));
Deno.test("skips low-quality sets", () => assertEquals(shouldCacheFacts(8, 0.6), false));
Deno.test("skips incomplete sets", () => assertEquals(shouldCacheFacts(7, 0.9), false));
