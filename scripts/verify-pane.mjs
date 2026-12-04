// Verify a test guest's seven-round UI in an existing Paradev browser pane.
import { execFileSync } from "node:child_process";
import assert from "node:assert/strict";
import { load } from "./test-runtime.mjs";
const { DAILY_PROMPTS } = load("src/lib/prompts/index.ts");
const pane = process.argv[2];
const endpoint = JSON.parse(execFileSync("paradev", ["browser", "cdp", "--workspace", process.env.SUPERSET_WORKSPACE_ID, "--pane", pane, "--json"], { encoding: "utf8" }));
const ws = new WebSocket(endpoint.url);
await new Promise((resolve, reject) => { ws.addEventListener("open", resolve, { once: true }); ws.addEventListener("error", reject, { once: true }); });
let nextId = 0;
function send(method, params) {
  return new Promise((resolve, reject) => {
    const id = ++nextId;
    const handler = (event) => {
      const message = JSON.parse(event.data);
      if (message.id !== id) return;
      ws.removeEventListener("message", handler);
      if (message.error) reject(new Error(JSON.stringify(message.error)));
      else resolve(message.result);
    };
    ws.addEventListener("message", handler);
    ws.send(JSON.stringify({ id, method, params }));
  });
}
async function evaluate(expression) {
  const value = await send("Runtime.evaluate", { expression, returnByValue: true, awaitPromise: true });
  if (value.exceptionDetails) throw new Error(JSON.stringify(value.exceptionDetails));
  return value.result.value;
}
async function wait(expression) {
  return evaluate(`new Promise((resolve,reject)=>{const start=Date.now(); const check=()=>{const result=(${expression}); if(result)resolve(true);else if(Date.now()-start>20000)reject(Error('UI state timeout'));else setTimeout(check,80)};check()})`);
}
try {
  await send("Runtime.enable", {});
  for (let step = 0; step < 16; step++) {
    const text = await evaluate("document.body.innerText");
    if (/DIVE COMPLETE|DIVE COMPLETED|YOUR DIVE|FINAL SCORE/i.test(text)) { console.log(text); break; }
    const clicked = await evaluate(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Next prompt|See results|View results|Begin descent/i.test(b.textContent));if(b&&!b.disabled){b.click();return true}return false})()`);
    if (clicked) {
      await wait(`document.querySelector('input') || /DIVE COMPLETE|DIVE COMPLETED|YOUR DIVE|FINAL SCORE/i.test(document.body.innerText)`);
    }
    if (!await evaluate("Boolean(document.querySelector('input'))")) { console.log(await evaluate("document.body.innerText")); break; }
    await wait("document.querySelector('input:not(:disabled)')");
    const current = await evaluate("document.body.innerText");
    const prompt = DAILY_PROMPTS.find((prompt) => current.includes(prompt.text));
    assert.ok(prompt, "visible prompt belongs to broad bank");
    assert.ok(current.includes(prompt.boundary), "question boundary is visible");
    await evaluate(`(()=>{const input=document.querySelector('input');input.focus();Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(input,${JSON.stringify(prompt.reference)});input.dispatchEvent(new Event('input',{bubbles:true}));})()`);
    await wait("document.querySelector('button[type=submit]:not(:disabled)')");
    await evaluate("document.querySelector('button[type=submit]').click()");
    await wait("!document.querySelector('input')");
    await wait("[...document.querySelectorAll('button')].some(b=>/Next prompt|See results|View results|See your|Surface/i.test(b.textContent)&&!b.disabled)");
    console.log(`Answered in UI: ${prompt.id}`);
  }
  console.log("Final UI:", await evaluate("document.body.innerText"));
} finally { ws.close(); }
