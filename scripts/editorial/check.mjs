import assert from "node:assert/strict";
import { load } from "../test-runtime.mjs";
const { DAILY_PROMPTS: bank, getPrompt } = load("src/lib/prompts/index.ts");
const { planDay, family } = load("src/lib/daily-schedule.ts");
const { scoreAnswer, suggestAnswer } = load("src/lib/scoring.ts");
const domain = getPrompt("graph-domains-v2");
for (const raw of ["the ai", ".a.i", "a i", "..in", "hello.ai"])
  assert.equal(scoreAnswer(domain, raw).matched, false);
for (const raw of [".AI", "in", " .bj "])
  assert.ok(scoreAnswer(domain, raw).matched);
assert.equal(scoreAnswer(domain, ".bj").tier, scoreAnswer(domain, ".pk").tier);
assert.equal(suggestAnswer(getPrompt("graph-gear-v2"), "Nest Wifi"), null);
for (const extra of [0, 1, 6]) {
  const pins = [],
    seen = new Map(),
    groups = new Set();
  const changed = [
    ...bank,
    ...Array.from({ length: extra }, (_, i) => ({
      ...bank[0],
      id: "added-" + i,
      cluster: "new-" + i,
    })),
  ];
  for (let i = 0; i < 500; i++) {
    const day = new Date(Date.UTC(2027, 0, 1 + i)).toISOString().slice(0, 10);
    const active = i < 15 ? bank : changed;
    const ids = planDay(day, active, pins.slice(-62));
    const ps = ids.map((id) => active.find((p) => p.id === id));
    assert.equal(new Set(ps.map((p) => p.cluster)).size, 7);
    assert.ok(new Set(ps.map((p) => p.category)).size >= 4);
    for (const id of ids) {
      const key = family(id);
      assert.ok(i - (seen.get(key) ?? -100) >= 28);
      seen.set(key, i);
    }
    groups.add([...ids].sort().join());
    pins.push({
      day,
      ids:
        i < 15 ? ids.map((id) => id.replace(/^(graph-.+)-v2$/, "$1-v1")) : ids,
    });
    if (i === 60) assert.equal(seen.size, changed.length);
  }
  assert.ok(groups.size > 400);
  for (const p of pins.slice(0, 15))
    assert.deepEqual(planDay(p.day, changed, pins), p.ids);
  console.log(
    changed.length,
    "families,",
    groups.size,
    "different slates in 500 days",
  );
}
import { frozenGraph, pilot, digest, assess } from "./release.mjs";
assert.equal(
  digest(frozenGraph),
  "c39eeff991d81e70e5e644cfc4ef3d31a61a426856a27180d55a8337bc60de8a",
  "Create a new edition instead of editing v2",
);
assert.equal(new Set(pilot.map(p=>p.id)).size,7);
assert.ok(!pilot.some(p=>p.id.startsWith("graph-rename-")));
for (const p of pilot) {
  const records = Array.from({ length: 10 }, (_, i) => ({
    session: String(i),
    hash: digest(p),
    guesses: p.answers
      .slice(0, 2)
      .map((a) => ({ ...scoreAnswer(p, a.value), ms: i < 7 ? 9000 : 12000 })),
  }));
  const review = {
    hash: digest(p),
    sessions: digest(records),
    issues: 0,
    rules: Object.fromEntries(records.map((o, i) => [o.session, i < 8])),
    blocked: false,
  };
  for (const k of [
    "sources",
    "tiers",
    "misses",
    "awards",
    "independent",
    "reviewer",
  ])
    review[k] = "test";
  assert.equal(assess(p, records, review).reasons.length, 0, p.id);
  assert.ok(assess(p, records, review, 1).reasons.length);
  assert.ok(assess(p, records.slice(1), review).reasons.length);
  assert.ok(assess(p, records, { ...review, blocked: true }).reasons.length);
  assert.ok(assess(p, records, { ...review, tiers: "" }).reasons.length);
  assert.equal(assess(p, records.concat(records), review).observed, 10);
}
console.log(
  "Pilot freeze, duplicate sessions, thresholds and review gates passed",
);
