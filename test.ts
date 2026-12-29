import { items, rate, choices } from "./logic";
import assert from "node:assert/strict";
let s = rate(undefined, 3, 0);
assert.equal(s.due, 86400000);
s = rate(s, 3);
assert.equal(s.days, 6);
assert.equal(rate(s, 3).days, 15);
assert.equal(rate(s, 1, 0).due, 600000);
assert.ok(rate(s, 2).ease < s.ease && rate(s, 4).ease > s.ease);
for (let i = 0; i < 20; i++) s = rate(s, 1);
assert.equal(s.ease, 1.3);
for (const c of items) {
  const a = choices(c);
  assert.ok(a.includes(c.mandarin) && new Set(a).size === 4 && a.length === 4);
}
console.log("PASS SM-2 intervals, lapse, ease floor and 97 unique answer sets");
