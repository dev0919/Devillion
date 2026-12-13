import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { createRequire } from "node:module";
import { DatabaseSync } from "node:sqlite";
import vm from "node:vm";
import ts from "typescript";

// Load the server-only matcher without starting Next or opening a database.
const cache = new Map();
const requireNative = createRequire(import.meta.url);
function load(file) {
  if (!fs.existsSync(file)) file = path.join(file.replace(/\.ts$/, ""), "index.ts");
  if (cache.has(file)) return cache.get(file);
  const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const loaded = { exports: {} };
  cache.set(file, loaded.exports);
  vm.runInNewContext(source, {
    module: loaded, exports: loaded.exports,
    process, crypto: globalThis.crypto,
    require(name) {
      if (name === "server-only") return {};
      if (!name.startsWith(".")) return requireNative(name);
      return load(path.resolve(path.dirname(file), `${name}.ts`));
    },
  }, { filename: file });
  return loaded.exports;
}
const { scoreAnswer, suggestAnswer } = load(path.resolve("src/lib/scoring.ts"));
const { PROMPTS, DAILY_PROMPTS, getPrompt, promptAvailability, promptPackReason } = load(path.resolve("src/lib/prompts/index.ts"));
assert.equal(DAILY_PROMPTS.length >= 210, true, "30 days of active prompts");
assert.equal(new Set(PROMPTS.map((prompt) => prompt.text)).size, PROMPTS.length, "active prompts have distinct wording");
const abstractDailyWording = /\b(?:algorithm|protocol|paradigm|architecture|data structure|optimizer|embedding model|tokeniz|attention variant|status code|request method|record type|serialization|model family|model or toolkit|format used|type of pointing device|language with|resource a browser|way to write a color|technology used to stream)\b/i;
for (const prompt of DAILY_PROMPTS) {
  assert.equal(abstractDailyWording.test(prompt.text), false, `${prompt.id}: daily wording is abstract or theoretical`);
}
const reporting = process.argv.includes("--coverage-report");
function familyId(id) {
  return id.replace(/-v\d+$/, "").replace(/^(everyday-.+-2026-12)-(expansion|review)$/, "$1");
}
const byFamily = new Map(PROMPTS.map((prompt) => [familyId(prompt.id), prompt]));
const audited = new Set();
const failures = [];
let category = "";
let acceptedProbes = 0;
let rejectedProbes = 0;
for (const line of fs.readFileSync(new URL("answer-probes.txt", import.meta.url), "utf8").split(/\r?\n/)) {
  if (!line || line.startsWith("#")) continue;
  if (line.startsWith("@")) {
    category = line.slice(1);
    continue;
  }
  const [id, accepts, rejects] = line.split("|");
  const family = category ? `${category}-${id}-2026` : familyId(id);
  const prompt = byFamily.get(family);
  assert.ok(prompt, `Audit row does not resolve to an active prompt: ${family}`);
  assert.ok(!audited.has(family), `Duplicate audit row: ${family}`);
  audited.add(family);
  const guesses = (field) => field.split(";").map((guess) => guess.trim()).filter(Boolean);
  const positive = guesses(accepts);
  const negative = guesses(rejects);
  assert.ok(positive.length >= 3 && negative.length >= 1, `Incomplete audit row: ${family}`);
  for (const guess of positive) {
    const [raw, canonical] = guess.split("=");
    const result = scoreAnswer(prompt, raw);
    acceptedProbes++;
    if (!result.matched || (canonical && result.canonical !== canonical)) {
      failures.push({ id: prompt.id, type: "accept", raw, canonical, actual: result.matched ? result.canonical : null });
    }
  }
  for (const raw of negative) {
    const result = scoreAnswer(prompt, raw);
    rejectedProbes++;
    if (result.matched) failures.push({ id: prompt.id, type: "reject", raw, actual: result.canonical });
  }
}
assert.equal(audited.size, PROMPTS.length, "every active prompt has acceptance and rejection probes");
if (reporting) {
  console.log(JSON.stringify({ prompts: audited.size, acceptedProbes, rejectedProbes, failures }));
  process.exit(0);
}
assert.equal(failures.length, 0, JSON.stringify(failures, null, 2));
console.log(`Coverage audit passed: ${acceptedProbes} valid guesses and ${rejectedProbes} boundary cases across ${audited.size} prompts.`);
const api = PROMPTS.find((p) => p.id === "practical-api-client-v2");
assert.equal(scoreAnswer(getPrompt("coding-editors-v2"), "Kiro IDE").canonical, "Kiro");
assert.equal(scoreAnswer(getPrompt("coding-editors-v1"), "Kiro").matched, false);
assert.equal(scoreAnswer(getPrompt("shop-platforms-v2"), "ebay stores").canonical, "eBay");
assert.equal(scoreAnswer(getPrompt("hardware-game-media-2026-v1"), "CD").canonical, "CD-ROM");
const prePlayStation = getPrompt("hardware-pre-playstation-2026-v1");
assert.equal(scoreAnswer(prePlayStation, "Nintendo").canonical, "NES");
assert.equal(scoreAnswer(getPrompt("hardware-pre-playstation-2026-v1"), "Atari").matched, false, "ambiguous brands must not score");
assert.equal(suggestAnswer(prePlayStation, "Nintnedo"), "NES");
assert.equal(scoreAnswer(getPrompt("ai-gpu-cloud-2026-v1"), "Amazon").canonical, "AWS");
assert.equal(scoreAnswer(getPrompt("startups-customer-support-2026-v1"), "Azure").canonical, "Azure DevOps");
assert.equal(scoreAnswer(getPrompt("heroku-alts-v2"), "DigitalOcean").canonical, "DigitalOcean");
assert.equal(scoreAnswer(getPrompt("heroku-alts-v2"), "DigitalOcean App Platform").canonical, "DigitalOcean App Platform");
assert.equal(promptAvailability(getPrompt("hardware-home-80s-2026-v1")), "pack-only");
assert.ok(promptPackReason(getPrompt("hardware-home-80s-2026-v1")));
assert.equal(promptAvailability(getPrompt("hardware-pre-playstation-2026-v1")), "pack-only");
const tracker = getPrompt("startups-customer-support-2026-v1");
assert.equal(scoreAnswer(tracker, "Jira").canonical, "Jira");
assert.equal(scoreAnswer(tracker, "Asana").canonical, "Asana");
assert.equal(scoreAnswer(tracker, "JSM").canonical, "Jira");
assert.equal(scoreAnswer(tracker, "Jira tickets").canonical, "Jira");
assert.equal(suggestAnswer(tracker, "Jria"), "Jira");
assert.equal(scoreAnswer(tracker, "Jria").matched, false, "typo suggestions require confirmation");
assert.equal(suggestAnswer(tracker, "Asna"), "Asana");
assert.equal(suggestAnswer(tracker, "JMS"), "Jira");
for (const answer of ["Snapdeal", "Flipkart", "Meesho"]) {
  assert.equal(scoreAnswer(getPrompt("shop-platforms-v2"), answer).canonical, answer);
  assert.ok(scoreAnswer(getPrompt("shop-platforms-v2"), answer).points > 0);
}
assert.equal(suggestAnswer(getPrompt("format-code-v2"), "pretty"), "Prettier");
assert.equal(suggestAnswer(getPrompt("security-keys-v1"), "yuobi"), "YubiKey");
assert.equal(suggestAnswer(getPrompt("security-keys-v1"), "yubico"), "YubiKey");
assert.equal(suggestAnswer(getPrompt("security-keys-v1"), "yubikey"), null);
assert.equal(suggestAnswer(getPrompt("shop-platforms-v2"), "WooComercee"), "WooCommerce");
const vim = PROMPTS.find((p) => p.id === "quit-vim-v1");
assert.equal(scoreAnswer(vim, ":quit").canonical, "q");
assert.equal(scoreAnswer(vim, ":q!").canonical, "q!");
assert.equal(scoreAnswer(vim, "ZQ").canonical, "q!");
assert.equal(scoreAnswer(vim, "zq").matched, false);
for (const typo of ["Postamn", "Postan", "Postmann", "Postmen"]) {
  assert.equal(suggestAnswer(api, typo), "Postman", typo);
  assert.equal(scoreAnswer(api, typo).matched, false, "suggestion must not score automatically");
}
assert.equal(suggestAnswer(api, "swagger"), null, "exact alias takes precedence");
assert.equal(suggestAnswer(api, "cur"), null, "short commands are not corrected");
assert.equal(suggestAnswer(api, "P0stman"), null, "numeric names are not corrected");
assert.equal(suggestAnswer(api, "zzqxnotananswer"), null);
assert.equal(suggestAnswer(api, "x".repeat(10000)), null);
const fixture = (answers) => ({ ...api, answers: answers.map(([value, ...aliases]) => ({ value, aliases, tier: 1 })) });
assert.equal(suggestAnswer(fixture([["Postman"], ["Postmen"]]), "Postmon"), null, "ambiguous candidates suppressed");
assert.equal(suggestAnswer(fixture([["Product", "Longalias"]]), "Longalais"), "Product", "aliases are correction candidates");
assert.equal(suggestAnswer(fixture([["Postman", "Postmen"]]), "Postmon"), "Postman", "aliases of one entity are not ambiguity");
for (const prompt of PROMPTS) {
  assert.ok(prompt.source || prompt.researchSources?.length, `${prompt.id}: missing reference source`);
  assert.equal(new Set(prompt.answers.map((answer) => answer.value)).size, prompt.answers.length, `${prompt.id}: duplicate answers`);
  assert.equal(scoreAnswer(prompt, prompt.reference).tier, 5, `${prompt.id}: reference tier`);
  for (const spec of prompt.answers) {
    for (const value of [spec.value, ...spec.aliases]) {
      assert.equal(scoreAnswer(prompt, value).canonical, spec.value, `${prompt.id}: ${value}`);
      assert.equal(suggestAnswer(prompt, value), null, value);
    }
  }
}
console.log("Autocorrect checks passed: edit types, alias matching, ambiguity, short/numeric inputs, and every active canonical/alias exact match.");


const temporaryDatabase = fs.mkdtempSync(path.join(os.tmpdir(), "techillion-bank-"));
process.env.DEVILION_DATA_DIR = temporaryDatabase;
try {
  const legacy = new DatabaseSync(path.join(temporaryDatabase, "devillion.db"));
  legacy.exec(`
    CREATE TABLE users (id TEXT PRIMARY KEY, username TEXT UNIQUE, password_hash TEXT, created_at INTEGER);
    INSERT INTO users VALUES ('123456789012345678901234', 'guest_registered', 'legacy-hash', 0);
    INSERT INTO users VALUES ('12345678901234567890123456789012', 'guest_temporary', 'legacy-hash', 0);
  `);
  legacy.close();

  const { db } = load(path.resolve("src/lib/db.ts"));
  const migrated = await db().prepare("SELECT is_guest FROM users ORDER BY username").all();
  assert.deepEqual(migrated.map((row) => row.is_guest), [0, 1]);
  const { dailyPromptIds } = load(path.resolve("src/lib/daily.ts"));
  const { historicalBroadPrompts } = load(path.resolve("src/lib/knowledge/index.ts"));
  const today = new Date().toISOString().slice(0, 10);
  const publishedIds = historicalBroadPrompts.filter((prompt) => prompt.id.endsWith("-v1")).slice(0, 7).map((prompt) => prompt.id);
  await db().prepare("INSERT INTO daily_sets (day, prompt_ids, created_at) VALUES (?, ?, ?)").run(today, JSON.stringify(publishedIds), Date.now());
  assert.equal(JSON.stringify(await dailyPromptIds(today)), JSON.stringify(publishedIds), "a content release must preserve today's published bank for every player");
  const { dayRecap } = load(path.resolve("src/lib/share.ts"));
  const firstMonth = new Set();
  for (let date = 1; date <= 20; date += 1) {
    const day = `2026-01-${String(date).padStart(2, "0")}`;
    const ids = await dailyPromptIds(day);
    assert.equal(ids.length, 7);
    assert.equal(new Set(ids).size, 7);
    const hardCount = ids.filter((id) => getPrompt(id).difficulty === "hard").length;
    assert.ok(hardCount <= 2, `${day}: expected at most two hard questions, got ${hardCount}`);
    ids.forEach((id) => firstMonth.add(id));
    assert.equal((await dayRecap(day)).prompts.length, 7, day);
  }
  assert.ok(firstMonth.size <= DAILY_PROMPTS.length, `${firstMonth.size} unique prompts exceeds the daily pool`);
  assert.ok(DAILY_PROMPTS.length >= 35, "at least five complete days of broad questions");
  for (const prompt of DAILY_PROMPTS) {
    assert.ok(prompt.knowledgeVersion && prompt.boundary && prompt.cluster, prompt.id);
    assert.ok(prompt.answers.length >= 30, `${prompt.id}: needs a substantial answer pool`);
    assert.ok(prompt.answers.filter((answer) => answer.tier <= 1).length >= 5, `${prompt.id}: needs familiar entry points`);
  }
  const everyday = (slug) => getPrompt(`everyday-${slug}-2026-12-v1`);
  assert.equal(scoreAnswer(everyday("notes"), "Evernote").matched, true);
  assert.equal(scoreAnswer(getPrompt("everyday-game-makers-2026-12-v2"), "Nazara Technologies").matched, true);
  assert.equal(scoreAnswer(getPrompt("everyday-computer-brands-2026-12-v2"), "Realme").matched, true);
  assert.equal(scoreAnswer(everyday("game-makers"), "Nazara Technologies").matched, false, "published v1 snapshot is preserved");
  assert.equal(scoreAnswer(everyday("computer-brands"), "Realme").matched, false, "published v1 snapshot is preserved");
  for (const [slug, input, target] of [
    ["code-editors", "Vusial Studio Code", "Visual Studio Code"],
    ["phone-brands", "Samsnug", "Samsung"],
    ["tasks", "Jria", "Jira"],
    ["ai-chat", "Anthropic", "Claude"],
    ["phone-brands", "iPhone", "Apple"],
    ["code-editors", "Microsoft", "Visual Studio Code"],
  ]) {
    assert.equal(scoreAnswer(everyday(slug), input).matched, false, `${input}: must require confirmation`);
    assert.equal(suggestAnswer(everyday(slug), input), target);
    assert.equal(scoreAnswer(everyday(slug), target).matched, true);
  }
  assert.equal(scoreAnswer(everyday("consoles"), "Nintendo").matched, false);
  assert.equal(suggestAnswer(everyday("consoles"), "Nintendo"), null, "several Nintendo consoles: do not pick one");
  assert.equal(scoreAnswer(everyday("languages"), "C++").canonical, "C++");
  assert.equal(scoreAnswer(everyday("languages"), "C#").canonical, "C#");
  const ambiguous = { ...everyday("code-editors"), answers: [
    { value: "One", aliases: ["Shared"], tier: 1 },
    { value: "Two", aliases: ["Shared"], tier: 5 },
  ] };
  assert.equal(scoreAnswer(ambiguous, "Shared").matched, false, "ambiguous aliases cannot choose the highest tier");
  const { scheduledPromptIds } = load(path.resolve("src/lib/daily-schedule.ts"));
  for (let day = 0; day < 365; day++) {
    const date = new Date(Date.UTC(2027, 0, day + 1)).toISOString().slice(0, 10);
    const ids = scheduledPromptIds(date, DAILY_PROMPTS);
    assert.equal(new Set(ids).size, 7);
    assert.equal(new Set(ids.map((id) => getPrompt(id).cluster)).size, 7, `${date}: topic siblings`);
    assert.ok(new Set(ids.map((id) => getPrompt(id).category)).size >= 4, `${date}: category diversity`);
    assert.equal(JSON.stringify(scheduledPromptIds(date, DAILY_PROMPTS)), JSON.stringify(ids));
  }
  const totalAnswers = PROMPTS.reduce((count, prompt) => count + prompt.answers.length, 0);
  console.log(`${PROMPTS.length} active prompts and ${totalAnswers} canonical answers.`);
  console.log(`Daily rotation and guest migration passed: ${DAILY_PROMPTS.length} concrete prompts, stable recaps, and legacy accounts preserved.`);
  await db().close();
} finally {
  fs.rmSync(temporaryDatabase, { recursive: true, force: true });
}
