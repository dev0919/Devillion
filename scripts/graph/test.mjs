import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {createHash} from "node:crypto";
import {graph,release,prompts,traces} from "./compile.mjs";
import {load} from "../test-runtime.mjs";
const {getPrompt,DAILY_PROMPTS,formerDaily}=load("src/lib/prompts/index.ts");
const {scoreAnswer,suggestAnswer}=load("src/lib/scoring.ts");
const {scheduledPromptIds}=load("src/lib/daily-schedule.ts");
const frozen=readFileSync("src/lib/prompts/graph-v1.ts","utf8");
assert.equal(createHash("sha256").update(frozen).digest("hex"),"ce762e689a6a237263ce70c96661e8d71d0f91e761c72afb41e252e0ee70cf46");
assert.equal(frozen,release());
for (const p of prompts) {
  assert.ok(!DAILY_PROMPTS.includes(getPrompt(p.id)));
  const edition=getPrompt(p.id.replace(/v1$/, "v2"));
  assert.ok(DAILY_PROMPTS.includes(edition));
  assert.equal(edition.answers.filter(a=>a.tier===5).length,1);
  assert.ok(edition.answers.every(a=>[0,1,2,5].includes(a.tier)));
  assert.equal(edition.corrections,undefined);
  assert.ok(p.answers.length>=30);
  assert.equal(new Set(p.answers.map(a=>a.entityId)).size,p.answers.length);
  assert.equal(new Set(p.answers.map(a=>a.tier)).size,6);
  for(const a of p.answers){
    const path=traces[p.id][a.entityId];
    assert.ok(path.length && path.every(([,origin,urls])=>origin && urls.some(u=>u.startsWith("https://"))));
    if(p.id==="graph-rivals-v1"){
      assert.ok(path.some(([r])=>r.includes("-ps")));
      assert.ok(path.some(([r])=>r.includes("-x")));
    }
    if(p.id==="graph-gear-v1")assert.ok(path.some(([r])=>r==="phone-brands")&&path.length>=2);
    for(const value of [a.value,...a.aliases])assert.equal(scoreAnswer(getPrompt(p.id),value).canonical,a.value);
  }
}
const gear=getPrompt("graph-gear-v1");
for(const brand of ["NEC","Razer"]){
  assert.ok(!scoreAnswer(getPrompt("everyday-phone-brands-2026-12-review-v1"),brand).matched);
  assert.ok(scoreAnswer(getPrompt("everyday-phone-brands-2026-12-review-v2"),brand).matched);
  assert.ok(scoreAnswer(gear,brand).matched);
}
assert.equal(suggestAnswer(gear,"Nest Wifi"),"Google");
assert.equal(scoreAnswer(gear,"Nest Wifi").matched,false);
assert.equal(suggestAnswer(getPrompt("graph-retired-v1"),"Apple Mail"),null);
assert.equal(scoreAnswer(getPrompt("graph-rename-v1"),"Wave").canonical,"Wave");
assert.equal(scoreAnswer(getPrompt("graph-rename-v1"),"Quill").matched,false);
assert.ok(graph.neighbors("product/chatgpt").some(x=>x.id==="product/claude"&&x.shared.includes("ai-chat")));
assert.ok(graph.overlap("pdf-apps","ebook-reading").length>=30);
assert.equal(formerDaily.length,7);
assert.ok(formerDaily.every(p=>getPrompt(p.id)===p&&!DAILY_PROMPTS.includes(p)));
for(const group of ["playground","graph-discovery"]){
  const slots=[];
  for(let i=0;i<31;i++){
    const day=new Date(Date.UTC(2027,0,1+i)).toISOString().slice(0,10);
    const ids=scheduledPromptIds(day,DAILY_PROMPTS);
    if(ids.some(id=>getPrompt(id).cluster===group))slots.push(i);
  }
  assert.equal(slots.length,7);
  slots.push(slots[0]+31);
  for(let i=1;i<slots.length;i++)assert.ok([4,5].includes(slots[i]-slots[i-1]));
}
console.log("Graph release, provenance, ambiguity, archive and calendar checks passed.");
