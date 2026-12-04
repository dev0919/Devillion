import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { load } from "./test-runtime.mjs";

if (!process.env.DATABASE_URL || !process.env.PGOPTIONS?.includes("techillion_verify")) {
  throw new Error("Use DATABASE_URL and PGOPTIONS='-c search_path=techillion_verify' for isolated verification");
}
const { db } = load("src/lib/db.ts");
const { startRun, getPlayState, submitAnswer, dailyPromptIds, todayKey, getRunSummary } = load("src/lib/daily.ts");
const { getPrompt } = load("src/lib/prompts/index.ts");
const { claimGuestRuns, findUserByName } = load("src/lib/auth.ts");
const { publicRun } = load("src/lib/share.ts");
const id = randomUUID();
const accountId = randomUUID();
try {
  await db().prepare("INSERT INTO users (id, username, password_hash, created_at, is_guest) VALUES (?, ?, '', ?, 1)").run(id, `verify_${id.slice(0, 8)}`, Date.now());
  await db().prepare("INSERT INTO users (id, username, password_hash, created_at) VALUES (?, ?, '', ?)").run(accountId, `verify_${accountId.slice(0, 8)}`, Date.now());
  assert.equal((await findUserByName(`VERIFY_${accountId.slice(0, 8).toUpperCase()}`)).id, accountId);
  const starts = await Promise.all([startRun(id, "daily"), startRun(id, "daily")]);
  assert.equal(starts[0].runId, starts[1].runId, "concurrent starts share one run");
  const runId = starts[0].runId;
  const ids = await dailyPromptIds(todayKey());
  assert.equal(await getRunSummary(id, runId), null, "unfinished summaries remain sealed");
  for (let index = 0; index < 7; index++) {
    const states = await Promise.all([getPlayState(id, "daily"), getPlayState(id, "daily")]);
    assert.equal(states[0].prompt.index, index);
    assert.ok(states[0].results.every((result) => result.reference === ""));
    await db().prepare("UPDATE runs SET served_at = ? WHERE id = ?").run(Date.now() - 10, runId);
    const rejected = await submitAnswer(id, runId, "zzqxnotananswer", index);
    assert.equal(rejected.rejected, true);
    assert.equal((await getPlayState(id, "daily")).prompt.index, index);
    const answer = getPrompt(ids[index]).reference;
    const results = await Promise.all([submitAnswer(id, runId, answer, index), submitAnswer(id, runId, answer, index)]);
    assert.equal(results[0].score, (index + 1) * 25, "score increments once");
    assert.equal(results[1].score, results[0].score, "duplicate retry is idempotent");
    assert.equal(results[0].result.reference, "");
    if (index < 6) assert.equal(results[0].summary, undefined);
  }
  assert.equal((await getPlayState(id, "daily")).summary.score, 175);
  assert.equal((await getRunSummary(id, runId)).rounds.length, 7);
  assert.equal((await publicRun(runId)).rounds.length, 0, "public current-day answer reveal stays sealed");
  await claimGuestRuns(id, accountId);
  assert.equal((await getPlayState(accountId, "daily")).summary.score, 175, "guest result survives account claim");
  const connection = db();
  await connection.close();
  assert.equal((await getPlayState(accountId, "daily")).summary.score, 175, "score persists after reconnect");
  console.log("Postgres integration passed: concurrent starts, duplicate answers, seven rounds, sealed reveals, account claim and durable reconnect.");
} finally {
  await db().prepare("DELETE FROM users WHERE id IN (?, ?)").run(id, accountId);
  await db().close();
}
