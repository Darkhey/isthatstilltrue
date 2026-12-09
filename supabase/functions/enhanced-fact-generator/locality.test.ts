import { assert, assertEquals } from "https://deno.land/std@0.168.0/testing/asserts.ts";
import { isLocal, debunkedAfterSchoolStart, sameTopic, repeatCount, MAX_REPEATS } from "./locality.ts";

Deno.test("fact naming the country or its people counts as local", () => {
  assert(isLocal({ fact: "American kids learned the food pyramid." }, "USA"));
  assert(isLocal({ fact: "x", whyThisPlaceAndTime: "Japanese textbooks taught it." }, "Japan"));
  assert(!isLocal({ fact: "Glass is a slow liquid." }, "Germany"));
});

Deno.test("correction must fall after graduation", () => {
  assert(debunkedAfterSchoolStart(2006, 1995));
  assertEquals(debunkedAfterSchoolStart(1990, 1995), false);
});

Deno.test("same myth across sets is detected and counted", () => {
  assert(sameTopic("Pluto is the ninth planet", "Pluto was the ninth planet of the solar system"));
  const sets = [["Pluto is the ninth planet"], ["Pluto counts as ninth planet"], ["Bats are blind"], ["Pluto ninth planet, honest"]];
  assertEquals(repeatCount("Pluto is the ninth planet", sets), 3);
  assert(repeatCount("Pluto is the ninth planet", sets) <= MAX_REPEATS);
});
