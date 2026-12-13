import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

const cache = new Map();
function load(file) {
  if (!fs.existsSync(file)) file = path.join(file.replace(/\.ts$/, ""), "index.ts");
  if (cache.has(file)) return cache.get(file);
  const loaded = { exports: {} };
  cache.set(file, loaded.exports);
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { module: loaded, exports: loaded.exports,
    require(name) { return name === "server-only" ? {} : load(path.resolve(path.dirname(file), `${name}.ts`)); },
  }, { filename: file });
  return loaded.exports;
}
const { historicalBroadPrompts, ELIGIBILITY_EDGES } = load(path.resolve("src/lib/knowledge/index.ts"));
const { EXPANSION_REVIEW, EXPANSION_DEFERRED } = load(path.resolve("src/lib/knowledge/expansion.ts"));
const { EXPANSION_EVIDENCE } = load(path.resolve("src/lib/knowledge/expansion-evidence.ts"));
const { DAILY_PROMPTS, PROMPTS, getPrompt } = load(path.resolve("src/lib/prompts/index.ts"));
const { scheduledPromptIds } = load(path.resolve("src/lib/daily-schedule.ts"));
const { scoreAnswer, suggestAnswer } = load(path.resolve("src/lib/scoring.ts"));
const prompts = historicalBroadPrompts.filter((p) => p.id.includes("-expansion-"));
assert.equal(prompts.length, 35);
assert.equal(DAILY_PROMPTS.length, 217);
assert.equal(PROMPTS.length, 438);
const published = historicalBroadPrompts.filter((p) => !p.id.includes("-expansion-"))
  .sort((a, b) => a.id.localeCompare(b.id));
assert.equal(published.length, 72);
assert.equal(createHash("sha256").update(JSON.stringify(published)).digest("hex"),
  "517a4643627f1f758c7131ca756a5c8bc586985711cb59406ceea0e7d72f5a21",
  "All published v1/v2/v3 banks must remain byte-identical, including aliases, tiers and references");
for (const prompt of prompts) {
  assert.ok(prompt.answers.length >= 30, prompt.id);
  assert.ok(prompt.answers.filter((a) => a.tier <= 1).length >= 5, prompt.id);
  assert.ok(prompt.boundary && prompt.researchSources.length, prompt.id);
  for (const answer of prompt.answers) {
    const slug = prompt.id.slice(9).replace(/-2026-12-expansion-v1$/, "");
    const edge = ELIGIBILITY_EDGES.find((e) => e.questionId === slug && e.entityId === answer.entityId);
    assert.ok(edge?.evidence.length, `${slug}/${answer.value}: evidence required`);
    assert.ok(edge.evidence.every((e) => e.basis.length > 25 && e.source.startsWith("https://")), `${slug}/${answer.value}`);
  }
}
const expansionPrompt = (slug) => prompts.find((p) => p.id === `everyday-${slug}-2026-12-expansion-v1`);
// A suite's shorthand is question-specific; its spreadsheet component cannot
// become a presentation answer through the shared entity discovery index.
for (const [slug, raw] of [["presentations", "Collabora Online Calc"], ["presentations", "LibreOffice Calc"],
  ["spreadsheets", "LibreOffice Impress"], ["terminals", "Tabby AI"], ["ai-coding", "SWE-ReX"],
  ["ad-blockers", "TrustGo Ad Detector"], ["speech-transcription", "tl"], ["speech-transcription", "dv"]]) {
  assert.equal(scoreAnswer(expansionPrompt(slug), raw).matched, false, `${slug}/${raw}`);
}
assert.equal(scoreAnswer(expansionPrompt("speech-transcription"), "tl;dv").matched, true);
assert.equal(scoreAnswer(expansionPrompt("terminals"), "Ghostty").matched, true);
assert.equal(scoreAnswer(expansionPrompt("terminals"), "Terminal").matched, false);
assert.equal(suggestAnswer(expansionPrompt("terminals"), "Terminal"), "Apple Terminal");
for (const [slug, names] of Object.entries(EXPANSION_DEFERRED)) {
  for (const name of names) assert.equal(scoreAnswer(expansionPrompt(slug), name).matched, false, `${slug}/${name}`);
}
// Independently authored nearby/typo inputs: a suggestion must not silently score.
for (const [slug, raw, expected] of [
  ["spreadsheets", "Excle", "Microsoft Excel"],
  ["presentations", "PowerPiont", "Microsoft PowerPoint"],
  ["terminals", "PuttYy", "PuTTY"],
]) {
  const p = prompts.find((p) => p.id === `everyday-${slug}-2026-12-expansion-v1`);
  assert.equal(scoreAnswer(p, raw).matched, false);
  assert.equal(suggestAnswer(p, raw), expected);
}
const catalogs = DAILY_PROMPTS.filter((p) => p.id.startsWith("month-"));
const { retiredCharts } = load(path.resolve("src/lib/prompts/month.ts"));
assert.equal(retiredCharts.length, 40);
for (const chart of retiredCharts) {
  assert.equal(getPrompt(chart.id), chart, "saved dives retain chart snapshots");
  assert.ok(!PROMPTS.includes(chart));
}
assert.ok(!PROMPTS.some(p => /free iPhone.*chart/i.test(p.text)));
for (const [slug, guess] of [
  ["robot", "R2D2"], ["viral", "rickroll"], ["ghost", "Google Plus"],
  ["auth", "Firebase"], ["ollama", "deepseek-r1"], ["emoji", ":smile:"],
  ["unicorns", "Razorpay"], ["parcel", "Delhivery"], ["draft", "Grammarly"],
]) {
  assert.ok(scoreAnswer(getPrompt(`month-${slug}-v1`), guess).matched, guess);
}
assert.equal(catalogs.length, 126);
assert.equal(new Set(DAILY_PROMPTS.map((p) => p.text)).size, 217);
for (const p of catalogs) {
  assert.ok(p.text.length <= 70 && p.boundary && p.researchSources.every((url) => url.startsWith("https://")), p.id);
  assert.equal(new Set(p.answers.map((a) => a.tier)).size, 6, p.id);
  assert.ok(p.answers.some((a) => a.value === p.reference && a.tier === 5), p.id);
}
// Thirty-one-day windows crossing cycle boundaries: each question exactly once, diverse days, reproducible.
for (let cycle = 1880; cycle < 1920; cycle++) {
  const seen = new Set();
  for (let offset = 0; offset < 31; offset++) {
    const day = new Date((cycle * 31 + offset + (cycle % 31)) * 86400000).toISOString().slice(0, 10);
    const ids = scheduledPromptIds(day, DAILY_PROMPTS);
    assert.deepEqual(ids, scheduledPromptIds(day, DAILY_PROMPTS));
    const selected = ids.map((id) => DAILY_PROMPTS.find((p) => p.id === id));
    assert.equal(ids.length, 7);
    assert.ok(selected.filter(p => p.cluster === "playground").length <= 1);
    assert.equal(new Set(selected.map((p) => p.cluster)).size, 7);
    assert.ok(new Set(selected.map((p) => p.category)).size >= 4);
    for (const id of ids) { assert.ok(!seen.has(id), `${day}: repeated ${id}`); seen.add(id); }
  }
  assert.equal(seen.size, 217);
}
console.log(JSON.stringify({ newQuestions: prompts.length, daily: DAILY_PROMPTS.length,
  newRelationships: prompts.reduce((n, p) => n + p.answers.length, 0),
  preservedSnapshots: published.length, scheduleDays: 1240 }, null, 2));

if (process.argv.includes("--inventory")) {
  for (const prompt of prompts) {
    const review = EXPANSION_REVIEW.find((r) => prompt.id === `everyday-${r.id}-2026-12-expansion-v1`);
    console.log(`| ${review.id} | ${prompt.category} | ${prompt.answers.length} | ${prompt.answers.filter((a) => a.tier <= 1).length} | ${prompt.researchSources.length} |`);
  }
}
if (process.argv.includes("--overlap")) {
  for (const prompt of prompts) {
    const names = new Set(prompt.answers.map((a) => a.entityId));
    const closest = PROMPTS.filter((other) => !other.id.includes("-expansion-")).map((other) => {
      const count = other.answers.filter((a) => names.has(a.entityId ?? a.value.toLowerCase().replace(/[^a-z0-9]/g, ""))).length;
      return { id: other.id, text: other.text, count };
    }).sort((a, b) => b.count - a.count).slice(0, 2);
    console.log(JSON.stringify({ id: prompt.id, closest }));
  }
}

const sourceIndex = process.argv.indexOf("--source-cache");
if (sourceIndex !== -1) {
  const directory = process.argv[sourceIndex + 1];
  const sources = new Map();
  const missing = [];
  const normalize = (s) => s.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]/g, "");
  for (const review of EXPANSION_REVIEW) {
    const accepted = new Set(expansionPrompt(review.id).answers.map((answer) => normalize(answer.value)));
    const overrides = EXPANSION_EVIDENCE[review.id] ?? [];
    const overridden = new Set(overrides.flatMap(([entries]) => entries.split(";").map(normalize)));
    const groups = [{ source: review.source, basis: review.basis, entries: review.tiers.join(";") }, ...(review.supplements ?? [])]
      .map((group) => ({ ...group, entries: group.entries.split(";").filter((entry) => !overridden.has(normalize(entry.split("=")[0]))).join(";") }))
      .filter((group) => group.entries);
    groups.push(...overrides.map(([entries, source, basis]) => ({ entries, source, basis })));
    for (const draftGroup of groups) {
      const group = { ...draftGroup, entries: draftGroup.entries.split(";")
        .filter((entry) => accepted.has(normalize(entry.split("=")[0]))).join(";") };
      if (!group.entries) continue;
      const key = createHash("sha256").update(group.source).digest("hex").slice(0, 12);
      const recordPath = path.join(directory, `${key}.json`);
      const textPath = path.join(directory, `${key}.txt`);
      const record = fs.existsSync(recordPath) ? JSON.parse(fs.readFileSync(recordPath, "utf8")) : null;
      const text = fs.existsSync(textPath) ? fs.readFileSync(textPath, "utf8") : "";
      if (!sources.has(group.source)) sources.set(group.source, { url: group.source, retrieval: record,
        textCharacters: text.length, textSha256: createHash("sha256").update(text).digest("hex"),
        retrievalStatus: record?.error ? "failed" : !record ? "not-collected" : text.length < 400 ? "thin-response" : "retrieved",
        decisions: [] });
      sources.get(group.source).decisions.push({ question: review.id, entries: group.entries, basis: group.basis });
      const absent = group.entries.split(";").filter((entry) => !entry.split("=").some((name) => normalize(text).includes(normalize(name))));
      if (absent.length) missing.push({ question: review.id, source: group.source, absent });
    }
  }
  fs.writeFileSync("docs/expansion-source-manifest.json", JSON.stringify({ version: "2026-12-expansion-v1", reviewDate: "2026-12-05",
    note: "Editorial evidence links and retrieval metadata, not a claim that every source was independently verified. Failed, thin, redirected and missing-name responses need follow-up. Name occurrence alone does not establish eligibility. Familiarity tiers are editorial estimates, not measured player frequencies.",
    deferred: EXPANSION_DEFERRED, missingSourceMentions: missing, sources: [...sources.values()] }, null, 2) + "\n");
  console.log(JSON.stringify({ missingSourceMentions: missing }, null, 2));
}
