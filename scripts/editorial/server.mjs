import { createServer } from "node:http";
import { randomUUID } from "node:crypto";
import {
  existsSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  appendFileSync,
  linkSync,
  unlinkSync,
} from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { join } from "node:path";
import { load } from "../test-runtime.mjs";
import {
  bank,
  pilot,
  controls,
  scoreAnswer,
  assess,
  digest,
  estimates,
} from "./release.mjs";

const dir = join(process.env.DEVILION_DATA_DIR ?? "data", "editorial");
mkdirSync(dir, { recursive: true });
const host = "127.0.0.1:" + (process.env.REVIEW_PORT || 3386);
const sessions = new Map();
const log = join(dir, "sessions.jsonl");
const observations = () =>
  existsSync(log)
    ? readFileSync(log, "utf8")
        .trim()
        .split("\n")
        .filter(Boolean)
        .map((x) => JSON.parse(x))
    : [];
const readReview = (p) => {
  const file = join(dir, p.id + ".json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : {};
};
function dashboard() {
  const records = observations().filter((o) => o.side !== 2);
  const file = join(dir, "..", "devillion.db");
  const db = existsSync(file)
    ? new DatabaseSync(file, { readOnly: true })
    : null;
  let pins = [],
    queue = [];
  try {
    if (db) {
      pins = db
        .prepare("SELECT day,prompt_ids FROM daily_sets ORDER BY day")
        .all()
        .map((r) => ({ day: r.day, ids: JSON.parse(r.prompt_ids) }));
      queue = db
        .prepare(
          `SELECT prompt_id,normalized_answer,sum(misses) misses,sum(reports) reports FROM (
        SELECT prompt_id, normalized_answer,count misses,0 reports FROM unknown_answers
        UNION ALL SELECT prompt_id, normalized_answer,0,1 FROM answer_reports
      ) GROUP BY prompt_id,normalized_answer ORDER BY reports DESC,misses DESC`,
        )
        .all();
    }
  } finally {
    db?.close();
  }
  const { planDay } = load("src/lib/daily-schedule.ts");
  const calendar = [];
  for (let i = 0; i < 31; i++) {
    const day = new Date(Date.now() + i * 86400000).toISOString().slice(0, 10);
    const fixed = pins.find((p) => p.day === day);
    const ids = planDay(
      day,
      bank,
      pins.filter(
        (p) =>
          p.day >=
            new Date(Date.parse(day) - 62 * 86400000)
              .toISOString()
              .slice(0, 10) &&
          p.day <=
            new Date(Date.parse(day) + 30 * 86400000)
              .toISOString()
              .slice(0, 10),
      ),
    );
    if (!fixed) pins.push({ day, ids });
    calendar.push({ day, ids, fixed: !!fixed });
  }
  const items = [...pilot, ...controls].map((p) => {
    const review = readReview(p);
    const issues = queue.filter((r) => r.prompt_id === p.id);
    const check = assess(p, records, review, digest(issues));
    return {
      p,
      review,
      check,
      reason: estimates[p.id.split("-")[1]]?.[3],
      records: records.filter((o) => o.hash === check.hash),
    };
  });
  return { items, calendar, queue, localDb: !!db };
}
function publish() {
  const { items } = dashboard();
  const approved = items.filter((i) => !i.check.reasons.length);
  if (!approved.length) throw Error("No approved editions");
  const release = approved.map(({ p, review, check }) => ({
    p,
    review,
    check,
  }));
  const path = join(dir, "approved-" + digest(release) + ".json");
  const temp = path + "." + randomUUID();
  writeFileSync(temp, JSON.stringify(release, null, 2), { flag: "wx" });
  try {
    linkSync(temp, path);
  } finally {
    unlinkSync(temp);
  }
  return { path };
}
function play(body) {
  const now = Date.now();
  for (const [key, s] of sessions)
    if (now - s.start > 1800000) sessions.delete(key);
  if (body.action === "start") {
    const id = randomUUID();
    const offset = Math.floor(Math.random() * 7);
    const side =
      body.candidates === true
        ? 2
        : observations().filter((o) => o.round === 0 && o.side !== 2).length %
          2;
    const order = Array.from(
      { length: 7 },
      (_, i) =>
        (side !== 2 && (i + side) % 2 ? controls : pilot)[(offset + i) % 7],
    );
    sessions.set(id, { order, start: now, round: 0, guesses: [], side });
    return { id };
  }
  const s = sessions.get(body.id);
  if (!s) throw Error("Expired session");
  const p = s.order[s.round];
  if (body.action === "question") {
    s.at ??= now;
    return {
      text: p.text,
      boundary: p.boundary,
      round: s.round,
      remaining: Math.max(0, 25000 - (now - s.at)),
    };
  }
  if (!s.at || body.round !== s.round) throw Error("Wrong round");
  if (body.action === "guess") {
    const raw = String(body.raw).trim().slice(0, 100);
    if (!raw || now - s.at > 25000 || s.guesses.length >= 20)
      return { saved: false };
    s.guesses.push({ raw, ms: now - s.at, ...scoreAnswer(p, raw) });
    return { saved: true };
  }
  if (body.action !== "finish") throw Error("Unknown action");
  appendFileSync(
    log,
    JSON.stringify({
      session: body.id,
      side: s.side,
      round: s.round,
      hash: digest(p),
      prompt: p.id,
      guesses: s.guesses,
      rule: String(body.rule ?? "").slice(0, 400),
      again: body.again === true,
    }) + "\n",
  );
  s.guesses = [];
  s.at = null;
  s.round++;
  if (s.round === 7) sessions.delete(body.id);
  return { done: s.round === 7 };
}
createServer(async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader(
    "Content-Security-Policy",
    "default-src 'self'; img-src data:; script-src 'unsafe-inline'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'",
  );
  try {
    if (req.headers.host !== host) throw Error("Local only");
    if (req.method === "GET" && ["/", "/pilot", "/pilot?preview"].includes(req.url)) {
      res.setHeader("Content-Type", "text/html; charset=utf-8");
      return res.end(readFileSync(new URL("./studio.html", import.meta.url)));
    }
    if (
      req.method !== "POST" ||
      req.headers.origin !== "http://" + host ||
      req.headers["content-type"] !== "application/json"
    )
      throw Error("Local JSON only");
    let raw = "";
    req.setEncoding("utf8");
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 64000) throw Error("Request too large");
    }
    const body = JSON.parse(raw);
    res.setHeader("Content-Type", "application/json");
    if (req.url === "/review") {
      const item = dashboard().items.find((i) => i.p.id === body.id);
      if (
        !item ||
        item.check.hash !== body.hash ||
        item.check.sessions !== body.sessions ||
        item.check.issues !== body.issues
      )
        throw Error("Reload review");
      writeFileSync(
        join(dir, item.p.id + ".json"),
        JSON.stringify(body, null, 2),
      );
      return res.end("{}");
    }
    const result =
      req.url === "/dashboard"
        ? dashboard()
        : req.url === "/publish"
          ? publish()
          : play(body);
    res.end(JSON.stringify(result));
  } catch (e) {
    res.writeHead(400);
    res.end(JSON.stringify({ error: e.message }));
  }
}).listen(Number(host.split(":")[1]), "127.0.0.1", () =>
  console.log("http://" + host),
);
