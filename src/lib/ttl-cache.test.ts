import test from "node:test";
import assert from "node:assert/strict";
import { TtlCache } from "./ttl-cache.ts";

test("cache expires entries and bounds size", () => {
  let now = 0;
  const cache = new TtlCache<string, number>(10, 2, () => now);
  cache.set("a", 1); cache.set("b", 2); cache.set("c", 3);
  assert.equal(cache.get("a"), undefined);
  assert.equal(cache.get("b"), 2);
  now = 10;
  assert.equal(cache.get("b"), undefined);
});
