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
      if (name.startsWith("node:")) return requireNative(name);
      return load(path.resolve(path.dirname(file), `${name}.ts`));
    },
  }, { filename: file });
  return loaded.exports;
}
const { scoreAnswer, suggestAnswer } = load(path.resolve("src/lib/scoring.ts"));
const { PROMPTS } = load(path.resolve("src/lib/prompts/index.ts"));
assert.equal(PROMPTS.length >= 49, true, "at least seven days of active prompts");
const api = PROMPTS.find((p) => p.id === "practical-api-client-v2");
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
  assert.ok(prompt.source, `${prompt.id}: missing reference source`);
  assert.equal(scoreAnswer(prompt, prompt.reference).tier, 5, `${prompt.id}: reference tier`);
  for (const spec of prompt.answers) {
    for (const value of [spec.value, ...spec.aliases]) {
      assert.equal(scoreAnswer(prompt, value).canonical, spec.value, `${prompt.id}: ${value}`);
      assert.equal(suggestAnswer(prompt, value), null, value);
    }
  }
}
console.log("Autocorrect checks passed: edit types, alias matching, ambiguity, short/numeric inputs, and every active canonical/alias exact match.");


const temporaryDatabase = fs.mkdtempSync(path.join(os.tmpdir(), "devillion-bank-"));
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
  const migrated = db().prepare("SELECT is_guest FROM users ORDER BY username").all();
  assert.deepEqual(migrated.map((row) => row.is_guest), [0, 1]);
  const { dailyPromptIds } = load(path.resolve("src/lib/daily.ts"));
  const { dayRecap } = load(path.resolve("src/lib/share.ts"));
  const firstWeek = new Set();
  for (let date = 1; date <= 7; date += 1) {
    const day = `2026-01-0${date}`;
    const ids = dailyPromptIds(day);
    assert.equal(ids.length, 7);
    assert.equal(new Set(ids).size, 7);
    assert.equal(ids.some((id) => firstWeek.has(id)), false, day);
    ids.forEach((id) => firstWeek.add(id));
    assert.equal(dayRecap(day).prompts.length, 7, day);
  }
  assert.equal(firstWeek.size, 49);
  assert.deepEqual(Array.from(dailyPromptIds("2026-01-08")).sort(), Array.from(dailyPromptIds("2026-01-01")).sort());
  console.log("Daily rotation and guest migration passed: 49 distinct prompts, stable recaps, and legacy accounts preserved.");
  db().close();
} finally {
  fs.rmSync(temporaryDatabase, { recursive: true, force: true });
}
