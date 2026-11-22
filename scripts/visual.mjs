// Visual + console verification for Devillion using headless Chrome over CDP.
// Usage: node scripts/visual.mjs [baseUrl]
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";

const BASE = process.argv[2] ?? "http://127.0.0.1:3210";
// Keep screenshots out of the project: Turbopack scans it and chokes on Chrome's sockets.
const OUT = process.env.DEVILION_ARTIFACTS ?? path.join(tmpdir(), "devillion-artifacts");
mkdirSync(OUT, { recursive: true });

const CHROME =
  process.env.DEVILION_CHROME ??
  path.join(
    homedir(),
    "Library/Caches/ms-playwright/chromium-1234/chrome-mac-arm64/Google Chrome for Testing.app/Contents/MacOS/Google Chrome for Testing",
  );

const PORT = 9333;
const problems = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const chrome = spawn(
  CHROME,
  [
    "--headless=new",
    `--remote-debugging-port=${PORT}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--hide-scrollbars",
    "--user-data-dir=" + path.join(OUT, `.chrome-profile-${Date.now()}`),
    "about:blank",
  ],
  { stdio: "ignore" },
);

async function version() {
  for (let i = 0; i < 100; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (response.ok) return response.json();
    } catch {}
    await sleep(100);
  }
  throw new Error("chrome did not start");
}

class Session {
  constructor(ws) {
    this.ws = ws;
    this.id = 0;
    this.pending = new Map();
    this.handlers = [];
    ws.addEventListener("message", (event) => {
      const message = JSON.parse(event.data);
      if (message.id && this.pending.has(message.id)) {
        const { resolve, reject } = this.pending.get(message.id);
        this.pending.delete(message.id);
        if (message.error) reject(new Error(message.error.message));
        else resolve(message.result);
      } else if (message.method) {
        for (const handler of this.handlers) handler(message);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    this.ws.send(JSON.stringify({ id, method, params }));
    return new Promise((resolve, reject) => this.pending.set(id, { resolve, reject }));
  }
  on(handler) {
    this.handlers.push(handler);
  }
}

async function main() {
  await version();
  const created = await fetch(`http://127.0.0.1:${PORT}/json/new?about:blank`, { method: "PUT" });
  if (!created.ok) throw new Error(`could not open a tab: ${created.status}`);
  const target = await created.json();
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });
  const page = new Session(ws);

  page.on((message) => {
    if (message.method === "Runtime.exceptionThrown") {
      problems.push(`exception: ${message.params.exceptionDetails.exception?.description ?? message.params.exceptionDetails.text}`);
    }
    if (message.method === "Log.entryAdded" && message.params.entry.level === "error") {
      problems.push(`console: ${message.params.entry.text}`);
    }
    if (message.method === "Runtime.consoleAPICalled" && message.params.type === "error") {
      problems.push(`console: ${message.params.args.map((arg) => arg.value ?? arg.description).join(" ")}`);
    }
  });

  await page.send("Page.enable");
  await page.send("Runtime.enable");
  await page.send("Log.enable");
  await page.send("Network.enable");
  await page.send("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 2,
    mobile: false,
  });

  let viewport = { width: 1440, height: 1000, deviceScaleFactor: 2, mobile: false };
  const setViewport = async (next) => {
    viewport = next;
    await page.send("Emulation.setDeviceMetricsOverride", next);
    await sleep(250);
  };

  const shot = async (name, full = false) => {
    if (full) {
      const { contentSize } = await page.send("Page.getLayoutMetrics");
      await page.send("Emulation.setDeviceMetricsOverride", {
        ...viewport,
        height: Math.min(4000, Math.ceil(contentSize.height)),
      });
      await sleep(250);
    }
    const { data } = await page.send("Page.captureScreenshot", { format: "png" });
    writeFileSync(path.join(OUT, `${name}.png`), Buffer.from(data, "base64"));
    if (full) await setViewport(viewport);
  };

  const navigate = async (url) => {
    await page.send("Page.navigate", { url });
    await sleep(1400);
  };

  const text = async (expression) => {
    const result = await page.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };

  const click = async (selector) => {
    const ok = await text(`(() => { const el = document.querySelector(${JSON.stringify(selector)}); if (!el) return false; el.click(); return true; })()`);
    if (!ok) throw new Error(`missing element ${selector}`);
    await sleep(700);
  };

  const type = async (selector, value) => {
    await text(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) return false;
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
      setter.call(el, ${JSON.stringify(value)});
      el.dispatchEvent(new Event("input", { bubbles: true }));
      return true;
    })()`);
    await sleep(120);
  };

  // Reuse the cheat sheet from the API smoke test so we can reach a perfect summary.
  const rare = Object.fromEntries(
    [...readFileSync("scripts/smoke.py", "utf8").matchAll(/"([^"]+)": "([^"]+)",/g)].map((match) => [match[1], match[2]]),
  );

  const waitFor = async (expression, timeout = 8000) => {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      if (await text(expression)) return true;
      await sleep(120);
    }
    return false;
  };

  const shots = [];
  const step = async (name, pathName, full = true) => {
    await navigate(BASE + pathName);
    const title = await text("document.title");
    const body = await text("document.body.innerText");
    if (body.includes("Application error") || body.includes("Internal Server Error")) {
      problems.push(`${pathName}: error page rendered`);
    }
    await shot(name, full);
    shots.push(`${name} — ${title}`);
    return body;
  };

  // Anonymous auth screens first, before the session cookie is installed.
  await step("00-login", "/login", false);
  await step("00-signup", "/signup", false);

  const username = `viz_${String(Date.now()).slice(-6)}`;
  const signup = await fetch(`${BASE}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password: "devillion123" }),
  });
  if (!signup.ok) throw new Error(`signup failed: ${signup.status} ${await signup.text()}`);
  const cookie = signup.headers.getSetCookie().find((value) => value.startsWith("dv_session="));
  const token = cookie.split(";")[0].split("=")[1];
  await page.send("Network.setCookie", { name: "dv_session", value: token, url: BASE, httpOnly: true });

  await step("01-landing", "/");
  await step("02-play-intro", "/play");
  await click('button.btn-primary');
  await sleep(900);
  await shot("03-play-round");
  const round = await text("document.body.innerText");
  if (!/\d+s/.test(round)) problems.push("play: countdown not visible");

  let shotIndex = 0;
  for (let index = 0; index < 7; index += 1) {
    const prompt = await text("document.querySelector('h1.mono')?.innerText ?? ''");
    const guess = rare[prompt] ?? "Malbolge";
    await type("#answer", guess);
    await click('form button[type="submit"]');
    const revealed = await waitFor(
      "/you said|timer expired|not in the accepted/i.test(document.body.innerText)",
      6000,
    );
    if (index === 0) await shot("04-play-reveal");
    if (!revealed) problems.push(`play: reveal did not render on round ${index + 1}`);
    const advancedExpression = index === 6
      ? "[...document.querySelectorAll('button')].some((button) => /copy result|share link/i.test(button.textContent ?? ''))"
      : "!!document.querySelector('#answer')";
    const advanced = await waitFor(advancedExpression, 15000);
    if (!advanced) problems.push(`play: round ${index + 1} did not advance`);
    shotIndex = index;
  }
  if (shotIndex !== 6) problems.push("play: did not reach seven rounds");
  await sleep(2400);
  await waitFor("[...document.querySelectorAll('button')].some((button) => /share link/i.test(button.textContent ?? ''))", 15000);
  const settledSummary = await text("document.body.innerText");
  const hasShareButton = await text("[...document.querySelectorAll('button')].some((button) => /share link/i.test(button.textContent ?? ''))");
  await shot("05-play-summary");
  if (!settledSummary.includes("/ 175")) problems.push("play: summary max score missing");
  if (!hasShareButton) problems.push("play: share link button missing");
  await step("06-leaderboard", "/leaderboard");
  await step("07-friends", "/friends");
  await step("08-rooms", "/rooms");
  await step("09-me", "/me");
  await step("10-archive", "/archive");
  await step("11-unlimited", "/unlimited");
  await step("14-profile", `/users/${username}`);

  // Share page for the finished daily run.
  const playState = await (
    await fetch(`${BASE}/api/play?mode=daily`, { headers: { cookie: `dv_session=${token}` } })
  ).json();
  const shareBody = await step("15-share", `/share/${playState.summary.runId}`);
  if (!shareBody.includes(username) || !shareBody.includes("reference:")) {
    problems.push("share: result or references missing");
  }

  // Archive day pages: today is sealed, yesterday is revealed.
  const dayKey = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  const sealedBody = await step("16-archive-today", `/archive/${dayKey(0)}`);
  if (!sealedBody.includes("Sealed")) problems.push("archive today: sealed notice missing");
  const recapBody = await step("17-archive-recap", `/archive/${dayKey(-1)}`);
  if (!recapBody.includes("reference:")) problems.push("archive recap: references missing");

  // mobile pass
  await setViewport({ width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await step("12-mobile-landing", "/");
  await step("13-mobile-play", "/play");

  console.log("pages captured:\n  " + shots.join("\n  "));
  const unique = [...new Set(problems)];
  if (unique.length) {
    console.log(`\nPROBLEMS (${unique.length}):`);
    for (const problem of unique) console.log("  - " + problem);
    process.exitCode = 1;
  } else {
    console.log("\nno console errors or error pages; all screenshots captured");
  }
}

main()
  .catch((error) => {
    console.error(`FAILED: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => {
    chrome.kill("SIGKILL");
  });
