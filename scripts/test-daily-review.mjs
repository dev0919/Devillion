import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { load } from "./test-runtime.mjs";

const { historicalBroadPrompts, ELIGIBILITY_EDGES } = load("src/lib/knowledge/index.ts");
const { DAILY_PROMPTS, getPrompt } = load("src/lib/prompts/index.ts");
const { scoreAnswer, suggestAnswer } = load("src/lib/scoring.ts");
const published = [...historicalBroadPrompts].sort((a,b) => a.id.localeCompare(b.id));
assert.equal(published.length, 107);
assert.equal(createHash("sha256").update(JSON.stringify(published)).digest("hex"),
  "f38141c3121800a22635cdcbe2c62a157ff708a55af577b3dbfd8434eb456106",
  "All previous daily snapshots must stay byte-identical");
const sizes = { "google-retired": 301, "iphone-models": 44, "apple-removable": 31,
  "whisper-languages": 100, "nes-classic": 30, "smash-roster": 90, "python-builtins": 71 };
const daily = new Map(DAILY_PROMPTS.filter((p) => p.id.startsWith("everyday-")).map((p) => [p.id.slice(9).split("-2026-")[0], p]));
let additions = 0, newRoster = 0, rewrites = 0, aliases = 0;
for (const [id,p] of daily) {
  const old = published.find((q) => q.id.startsWith(`everyday-${id}-2026-12-`) && /-(v3|expansion-v1)$/.test(q.id));
  assert.ok(p.text.length <= 70 && p.boundary && p.researchSources.length, id);
  assert.equal(new Set(p.answers.map((a) => a.tier)).size, 6, id);
  if (old) {
    assert.equal(getPrompt(old.id), old);
    if (old.text !== p.text) rewrites++;
    for (const a of old.answers) {
      const current = p.answers.find((other) => a.entityId === other.entityId);
      assert.equal(current?.tier, a.tier, id + "/" + a.value);
      for (const alias of a.aliases) assert.ok(current.aliases.includes(alias), id + "/" + alias);
    }
  } else {
    assert.equal(p.answers.length, sizes[id], id);
    newRoster += p.answers.length;
  }
  for (const a of p.answers) {
    aliases += a.aliases.length;
    if (old?.answers.some((o) => o.entityId === a.entityId)) continue;
    const evidence = ELIGIBILITY_EDGES.find((e) => e.questionId === id && e.entityId === a.entityId)?.evidence;
    assert.ok(evidence?.length && evidence.every((e) => e.source.startsWith("https://") && e.basis.length > 20), id + "/" + a.value);
    if (old) additions++;
  }
}
for (const [slug, raw, expected] of [
  ["video-players", "Windows Player", "Windows Media Player"], ["ai-chat", "Mistral", "Le Chat"],
  ["code-editors", "VS", "Visual Studio"], ["ai-coding", "Copilot", "GitHub Copilot"],
  ["game-stores", "Epic Games", "Epic Games Store"], ["terminals", "Terminal", "Apple Terminal"],
  ["presentations", "PPT", "Microsoft PowerPoint"], ["video-players", "MX", "MX Player"],
  ["ad-blockers", "uBlock", "uBlock Origin"], ["ai-video", "Luma", "Luma Dream Machine"],
]) {
  const p = daily.get(slug);
  assert.equal(scoreAnswer(p, raw).matched, false, raw);
  assert.equal(suggestAnswer(p, raw), expected, raw);
}
for (const [slug, raw] of [
  ["presentations", "LibreOffice Calc"], ["spreadsheets", "LibreOffice Impress"],
  ["terminals","PowerShell"], ["terminals","cmd"], ["python-builtins","str.lower()"],
  ["video-players","Spotify"], ["travel-booking","Google Maps"], ["tasks","Notion Calendar"],
]) assert.equal(scoreAnswer(daily.get(slug), raw).matched, false, raw);
assert.equal(scoreAnswer(daily.get("video-players"), "Media Player").canonical, "Media Player");
assert.equal(scoreAnswer(daily.get("travel-booking"), "Amazon Pay").canonical, "Amazon");
assert.equal(scoreAnswer(daily.get("python-builtins"), "zip()").canonical, "zip");
console.log({ daily: daily.size, rewrites, additions, newRoster, aliases, frozen: published.length });
