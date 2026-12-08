import { assertEquals } from "jsr:@std/assert@1";
import { believedInTime, isModernEra, schoolWindow } from "./era.ts";
Deno.test("rejects a belief that only appeared after graduation", () => assertEquals(believedInTime(129, 100), false));
Deno.test("accepts a belief documented before graduation", () => assertEquals(believedInTime(-350, 100), true));
Deno.test("rejects a missing origin year", () => assertEquals(believedInTime(undefined, 100), false));
Deno.test("1800 uses the historical era rules", () => assertEquals(isModernEra(1800), false));
Deno.test("school years end at graduation", () => assertEquals(schoolWindow(100), { from: 88, to: 100 }));
