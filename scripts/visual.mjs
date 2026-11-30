// Visual + console verification for Techillion using headless Chrome over CDP.
// Usage: node scripts/visual.mjs [baseUrl]
import { execFileSync, spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { homedir, tmpdir } from "node:os";
import path from "node:path";

const BASE = process.argv[2] ?? "http://127.0.0.1:3210";
// Keep screenshots out of the project: Turbopack scans it and chokes on Chrome's sockets.
const OUT = process.env.DEVILION_ARTIFACTS ?? path.join(tmpdir(), "techillion-artifacts");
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
    const result = await page.send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true, userGesture: true });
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
  const rare = JSON.parse(execFileSync("python3", ["scripts/smoke.py", "--answer-key"], { encoding: "utf8" }));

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

  // Verify the actual guest entry and first round at both viewport sizes.
  const desktop = { width: 1440, height: 1000, deviceScaleFactor: 2, mobile: false };
  const mobile = { width: 390, height: 844, deviceScaleFactor: 3, mobile: true };
  const checkGameViewport = async (label) => {
    const fits = await text(`(() => {
      const stage = document.querySelector('.game-stage')?.getBoundingClientRect();
      const action = document.querySelector('#answer') ?? document.querySelector('.game-descent-button');
      const bounds = action?.getBoundingClientRect();
      return stage && bounds && stage.x === 0 && stage.y === 0 &&
        Math.abs(stage.width - innerWidth) <= 1 && stage.height >= innerHeight &&
        document.documentElement.scrollWidth <= innerWidth && bounds.bottom <= innerHeight &&
        !document.querySelector('nav') && !document.querySelector('footer');
    })()`);
    if (!fits) problems.push(`${label}: game does not fit the viewport`);
  };
  await page.send('Page.addScriptToEvaluateOnNewDocument', { source: `
    window.__audioProbe = { contexts: [], starts: 0 };
    const NativeAudioContext = window.AudioContext;
    window.AudioContext = class extends NativeAudioContext {
      constructor(...args) { super(...args); window.__audioProbe.contexts.push(this); }
      createOscillator() {
        const oscillator = super.createOscillator();
        const start = oscillator.start.bind(oscillator);
        oscillator.start = (...args) => { window.__audioProbe.starts++; return start(...args); };
        return oscillator;
      }
    };
  ` });
  await navigate(BASE + '/');
  if (!await waitFor("!!document.querySelector('.game-descent-button')")) throw new Error('guest intro missing');
  await text('document.fonts.ready.then(() => true)');
  await checkGameViewport('guest desktop intro');
  await shot('guest-desktop-intro');
  await setViewport(mobile);
  await checkGameViewport('guest mobile intro');
  await shot('guest-mobile-intro');
  await click('.game-descent-button');
  if (!await waitFor("!!document.querySelector('#answer') && !document.querySelector('#answer').disabled")) throw new Error('guest round missing');
  if (!await text("!!document.querySelector('.game-sonar [aria-hidden]') && !!document.querySelector('.game-input-column .game-timer-track')")) problems.push('timer: sonar or input fuse missing');
  if (!await text("window.__audioProbe.contexts.length === 1 && window.__audioProbe.contexts[0].state === 'running' && window.__audioProbe.starts >= 4")) {
    problems.push('audio: descent did not start on one running context');
  }
  await checkGameViewport('guest mobile round');
  await shot('guest-mobile-round');
  await setViewport(desktop);
  await checkGameViewport('guest desktop round');
  await shot('guest-desktop-round');
  const guestPrompt = await text("document.querySelector('#game-prompt')?.textContent");
  await type('#answer', rare[guestPrompt] ?? 'Malbolge');
  await click('form button[type="submit"]');
  await waitFor("!!document.querySelector('.game-reveal')");
  const firstPrompt = await text("document.querySelector('#game-prompt')?.textContent");
  const cameraBefore = await text("document.querySelector('.game-depth-world').getBoundingClientRect().top");
  if (!await text("document.querySelectorAll('.game-answer-scale-level').length === 6 && !!document.querySelector('.game-descending-answer')")) problems.push('descent: per-answer tier scale or travelling answer missing');
  const scaleBefore = await text("document.querySelector('.game-answer-scale-track').getBoundingClientRect().top");
  if (!await text("document.querySelector('.game-reveal').dataset.descending === 'true' && document.querySelector('.game-reveal button').disabled")) problems.push('descent: no visible journey before landing');
  await shot('guest-desktop-descending');
  await sleep(650);
  const cameraAfter = await text("document.querySelector('.game-depth-world').getBoundingClientRect().top");
  const scaleAfter = await text("document.querySelector('.game-answer-scale-track').getBoundingClientRect().top");
  if (scaleAfter >= scaleBefore - 20) problems.push('descent: answer rarity scale did not scroll');
  if (cameraAfter >= cameraBefore - 20) problems.push('descent: world did not move upward as depth increased');
  await setViewport(mobile);
  await shot('guest-mobile-descending');
  await waitFor("document.querySelector('.game-reveal')?.dataset.descending === 'false'");
  await sleep(500);
  if (!await text("document.querySelector('.game-depth-readout').textContent === '1,000m' && document.querySelectorAll('.game-depth-zone').length === 6")) problems.push('descent: incorrect depth or missing tech zones');
  await setViewport(desktop);
  if (!await text("window.__audioProbe.contexts.length === 1 && window.__audioProbe.starts >= 10")) problems.push('audio: submit/reveal did not reuse unlocked context');
  await click('.game-sound');
  const mutedNotes = await text('window.__audioProbe.starts');
  if (!await text("localStorage.getItem('techillion-sound') === 'off' && document.querySelector('.game-sound').getAttribute('aria-pressed') === 'false'")) problems.push('audio: mute preference not saved');
  if (!await text(`document.querySelector('#game-prompt')?.textContent === ${JSON.stringify(firstPrompt)} && !!document.querySelector('.game-reveal') && !document.querySelector('#answer')`)) {
    problems.push('guest reveal: prompt disappeared or advanced automatically');
  }
  await shot('guest-desktop-reveal');
  await setViewport(mobile);
  const revealFits = await text(`(() => {
    const prompt = document.querySelector('#game-prompt')?.getBoundingClientRect();
    const next = document.querySelector('.game-reveal button')?.getBoundingClientRect();
    const landing = document.querySelector('.game-reveal-landing');
    return prompt && next && landing && prompt.top >= 0 && next.bottom <= innerHeight &&
      document.documentElement.scrollWidth <= innerWidth && getComputedStyle(landing).opacity === '1';
  })()`);
  if (!revealFits) problems.push('guest mobile reveal: prompt, result or continue control clipped');
  await shot('guest-mobile-reveal');
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  if (!await text("getComputedStyle(document.querySelector('.game-reveal-landing')).opacity === '1' && document.querySelectorAll('.game-depth-zone').length === 6")) {
    problems.push('reduced motion: reveal is not immediately readable');
  }
  await page.send('Emulation.setEmulatedMedia', { features: [] });
  await setViewport(desktop);
  await click('.game-reveal button');
  if (!await waitFor("!!document.querySelector('#answer') && !document.querySelector('#answer').disabled && document.body.innerText.includes('PROMPT 2 OF 7')")) {
    problems.push('guest reveal: explicit next prompt did not advance');
  }
  if (await text('window.__audioProbe.starts') !== mutedNotes) problems.push('audio: notes scheduled while muted');
  if (!await text("document.querySelector('.game-depth-readout').textContent === '1,000m'")) problems.push('descent: next prompt reset the camera');
  // Rejected guesses keep the same prompt and deadline until time runs out.
  const rejectedPrompt = await text("document.querySelector('#game-prompt').textContent");
  await type('#answer', 'not-an-accepted-answer-xyz');
  await click('form button[type="submit"]');
  await waitFor("!!document.querySelector('.game-answer-controls [role=alert]')");
  if (!await text(`!document.querySelector('.game-reveal') && document.querySelector('#game-prompt').textContent === ${JSON.stringify(rejectedPrompt)} && !document.querySelector('#answer').disabled`)) problems.push('rejection: invalid guess consumed the round');
  await shot('guest-rejected-answer');
  await setViewport(mobile);
  await checkGameViewport('mobile rejected answer');
  await shot('guest-mobile-rejected-answer');
  await setViewport(desktop);
  if (!await waitFor("!!document.querySelector('.game-reveal-landing')", 30000)) problems.push('rejection: invalid answer at expiry did not end round');
  if (!await text("document.querySelector('.game-reveal h2')?.textContent === 'Nothing landed' && !document.querySelector('.game-reveal-points') && document.querySelector('.game-reveal-answer')?.textContent.includes('not-an-accepted-answer-xyz')")) problems.push('rejection: expiry showed fake reward or substituted a reference answer');
  if (!await text("document.querySelector('.game-depth-readout').textContent === '1,000m' && document.querySelector('.game-reveal').dataset.descending === 'false'")) problems.push('descent: zero-point answer moved the camera');
  await click('.game-reveal button');
  await waitFor("!!document.querySelector('#answer') && !document.querySelector('#answer').disabled");
  await page.send('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] });
  const reducedPrompt = await text("document.querySelector('#game-prompt').textContent");
  await type('#answer', rare[reducedPrompt]);
  await click('form button[type="submit"]');
  if (!await text("document.querySelector('.game-reveal')?.dataset.descending === 'false' && document.querySelector('.game-depth-readout').textContent === '2,000m'")) problems.push('reduced motion: descent did not skip to destination');
  await page.send('Emulation.setEmulatedMedia', { features: [] });
  await page.send('Page.reload');
  await waitFor("!!document.querySelector('.game-sound')");
  if (!await text("document.querySelector('.game-sound').getAttribute('aria-pressed') === 'false'")) problems.push('audio: mute did not survive reload');
  await click('.game-sound');
  if (!await text("window.__audioProbe.contexts[0]?.state === 'running' && window.__audioProbe.starts > 0")) problems.push('audio: unmute did not restore sound');

  await waitFor("!!document.querySelector('#answer') && !document.querySelector('#answer').disabled");
  const expiryPrompt = await text("document.querySelector('#game-prompt').textContent");
  await type('#answer', rare[expiryPrompt]);
  // Real elapsed time: a network failure must not restart the round clock.
  await text(`(() => {
    const original = window.fetch;
    window.fetch = (...args) => {
      if (args[0] === '/api/play/answer') { window.fetch = original; return Promise.reject(new Error('Simulated offline')); }
      return original(...args);
    };
  })()`);
  const timeBeforeFailure = await text("Number(document.querySelector('.game-sonar span').textContent)");
  await click('form button[type=submit]');
  const timeAfterFailure = await text("Number(document.querySelector('.game-sonar span').textContent)");
  if (timeAfterFailure > timeBeforeFailure || timeAfterFailure < timeBeforeFailure - 3) problems.push('timer: failed request reset the clock');
  if (!await waitFor("document.querySelector('.game-answer-controls')?.classList.contains('is-urgent')", 30000)) problems.push('timer: last-five-second warning missing');
  await shot('guest-timer-urgent');
  if (!await waitFor("!!document.querySelector('.game-reveal')", 10000)) problems.push('timer: expiry did not submit');
  await waitFor("!!document.querySelector('.game-reveal-landing')");
  if (!await text(`document.querySelector('.game-reveal-answer')?.textContent.includes(${JSON.stringify(rare[expiryPrompt])}) && document.querySelector('.game-reveal-points')?.textContent.includes('+25')`)) problems.push('timer: typed answer lost at expiry');

  // Anonymous auth screens first, before the account session is installed.
  await step("00-login", "/login", false);
  await step("00-signup", "/signup", false);

  const username = `viz_${String(Date.now()).slice(-6)}`;
  const signup = await fetch(`${BASE}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password: "techillion123" }),
  });
  if (!signup.ok) throw new Error(`signup failed: ${signup.status} ${await signup.text()}`);
  const cookie = signup.headers.getSetCookie().find((value) => value.startsWith("dv_session="));
  const token = cookie.split(";")[0].split("=")[1];
  await page.send("Network.setCookie", { name: "dv_session", value: token, url: BASE, httpOnly: true });

  await step("01-landing", "/");
  await step("02-play-intro", "/play");
  await click('button.btn-primary');
  await waitFor("!!document.querySelector('#answer') && !document.querySelector('#answer').disabled");
  await shot("03-play-round");
  if (!await text("!!document.querySelector('.game-sonar[role=timer]')")) problems.push("play: countdown not visible");

  let shotIndex = 0;
  for (let index = 0; index < 7; index += 1) {
    const prompt = await text("document.querySelector('h1.mono')?.innerText ?? ''");
    const guess = rare[prompt] ?? "Malbolge";
    await type("#answer", guess);
    await click('form button[type="submit"]');
    const revealed = await waitFor(
      "document.querySelector('.game-reveal')?.dataset.descending === 'false'",
      6000,
    );
    if (index === 0) { await sleep(500); await shot("04-play-reveal"); }
    if (!revealed) problems.push(`play: reveal did not render on round ${index + 1}`);
    await click('button.btn-primary');
    const advancedExpression = index === 6
      ? "[...document.querySelectorAll('button')].some((button) => /copy result|share link/i.test(button.textContent ?? ''))"
      : "!!document.querySelector('#answer') && !document.querySelector('#answer').disabled";
    const advanced = await waitFor(advancedExpression, 15000);
    if (!advanced) problems.push(`play: round ${index + 1} did not advance`);
    shotIndex = index;
  }
  if (shotIndex !== 6) problems.push("play: did not reach seven rounds");
  await sleep(400);
  await waitFor("[...document.querySelectorAll('button')].some((button) => /share link/i.test(button.textContent ?? ''))", 15000);
  const settledSummary = await text("document.body.innerText");
  const hasShareButton = await text("[...document.querySelectorAll('button')].some((button) => /share link/i.test(button.textContent ?? ''))");
  await shot("05-play-summary");
  if (!settledSummary.includes("/ 175")) problems.push("play: summary max score missing");
  if (!hasShareButton) problems.push("play: share link button missing");
  if (!settledSummary.includes("Dive complete") && !settledSummary.includes("DIVE COMPLETE")) problems.push("play: finish heading missing");
  if (!await text("document.querySelectorAll('.dive-finish-stop').length === 7 && !!document.querySelector('.dive-finish-next time') && document.querySelector('.dive-finish-metrics').textContent.includes('7,000m')")) {
    problems.push("play: finish is missing the depth trail, final depth, or countdown");
  }
  await click(".dive-finish-trail li:nth-child(2) button");
  if (!await text("document.querySelector('.dive-finish-trail li:nth-child(2) button').getAttribute('aria-pressed') === 'true' && document.querySelector('#dive-round-1').dataset.selected === 'true' && document.querySelectorAll('.dive-finish-round').length === 7")) {
    problems.push("play: selecting a trail stop did not update round details");
  }
  if (!await text("!document.querySelector('.dive-finish-rounds details')")) problems.push("play: finish should show only the selected round outcome");
  await step("06-leaderboard", "/leaderboard");
  await step("07-friends", "/friends");
  await step("08-rooms", "/rooms");
  await step("09-me", "/me");
  await step("10-archive", "/archive");
  await step("11-unlimited", "/unlimited");
  await page.send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
  await waitFor("!!document.querySelector('.game-descent-button')");
  await click(".game-descent-button");
  for (let index = 0; index < 7; index += 1) {
    if (!await waitFor("!!document.querySelector('#answer') && !document.querySelector('#answer').disabled")) {
      throw new Error(`unlimited: round ${index + 1} did not open`);
    }
    const prompt = await text("document.querySelector('#game-prompt').textContent");
    await type("#answer", rare[prompt]);
    await click('form button[type="submit"]');
    if (!await waitFor("document.querySelector('.game-reveal')?.dataset.descending === 'false'")) {
      throw new Error(`unlimited: round ${index + 1} did not reveal`);
    }
    await click(".game-reveal .game-descent-button");
  }
  const unlimitedFinished = await waitFor("document.body.innerText.includes('/ 175')");
  if (!unlimitedFinished) problems.push("unlimited: finished dive did not display a summary");
  await shot("11-unlimited-summary");
  await step("14-profile", `/users/${username}`);

  // Share page for the finished daily run.
  const playState = await (
    await fetch(`${BASE}/api/play?mode=daily`, { headers: { cookie: `dv_session=${token}` } })
  ).json();
  const shareBody = await step("15-share", `/share/${playState.summary.runId}`);
  if (!shareBody.includes(username) || !shareBody.includes("Round details unlock") || shareBody.includes("reference:")) {
    problems.push("share: result missing or current-day answers exposed");
  }

  // A clean database exposes today's sealed recap without inventing old dives.
  const dayKey = (offset) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);
  const sealedBody = await step("16-archive-today", `/archive/${dayKey(0)}`);
  if (!sealedBody.includes("Sealed")) problems.push("archive today: sealed notice missing");

  // mobile pass
  await setViewport({ width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
  await step("12-mobile-landing", "/");
  await step("13-mobile-play", "/play");
  if (!await waitFor("!!document.querySelector('.dive-finish-log')")) problems.push("mobile: finish screen missing");
  if (!await text("document.documentElement.scrollWidth <= innerWidth && document.querySelector('.dive-finish-trail').getBoundingClientRect().right <= innerWidth")) {
    problems.push("mobile: finish layout overflows");
  }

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
