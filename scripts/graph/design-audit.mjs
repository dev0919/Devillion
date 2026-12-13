// Read-only counterfactuals for the CTO review. No game state or network access.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {performance} from "node:perf_hooks";
import {load} from "../test-runtime.mjs";
import {graph,prompts} from "./compile.mjs";
import {key} from "./network.mjs";
import {rules} from "./rules.mjs";

const {DAILY_PROMPTS: bank,getPrompt}=load("src/lib/prompts/index.ts");
const {scheduledPromptIds}=load("src/lib/daily-schedule.ts");
const {scoreAnswer,suggestAnswer}=load("src/lib/scoring.ts");
const tier=(i,n)=>[.07,.18,.4,.66,.9].filter(c=>i>=n*c).length;
const hash=(id,salt)=>parseInt(createHash("sha256").update(salt+id).digest("hex").slice(0,6),16);
function rerank(p,anchors,relations,salt){
  const rows=p.answers.map(a=>{
    const node=graph.nodes.get(a.entityId);
    const pos=anchors.indexOf(key(node.label));
    const inputRank=Math.min(...relations.filter(r=>node.edges.has(r)).map(r=>node.edges.get(r).rank));
    return {a,rank:pos<0?100+inputRank+hash(node.id,salt)/1e9:pos};
  });
  return rows.sort((a,b)=>a.rank-b.rank).filter(({a},i)=>tier(i,rows.length)!==a.tier).length;
}
let total=0,changed=0;
for(const [slug,,,,rels,,front] of rules){
  const p=prompts.find(x=>x.id==="graph-"+slug+"-v1");
  const anchors=front.split("|").map(key);
  assert.equal(rerank(p,anchors,rels,""),0);
  const delta=rerank(p,anchors,rels,"different-tiebreak/");
  total+=p.answers.length;
  changed+=delta;
  console.log(slug,delta,"of",p.answers.length,"would move tiers");
}
console.log({total,changed});
const days=Array.from({length:62},(_,i)=>new Date(Date.UTC(2027,0,i+1)).toISOString().slice(0,10));
function plan(pool){return days.map(d=>scheduledPromptIds(d,pool).sort().join(","))}
const initial=plan(bank);
// Only id, category and cluster enter this simulation. No duplicate title or
// answer set is presented as a novel playable question.
const extra={category:bank[0].category,id:"hypothetical-new-family",cluster:"hypothetical-new-family"};
const larger=plan([...bank,extra]);
const used=new Set(larger.flatMap(s=>s.split(",")));
console.log({sameGroupsAfter31Days:initial.slice(31).filter((s,i)=>s===initial[i]).length,
  changedDaysAfterOneAddition:larger.slice(0,31).filter((s,i)=>s!==initial[i]).length,
  unserved:[...bank,extra].filter(p=>!used.has(p.id)).map(p=>p.id)});
// A bank change midway through an already scheduled month. IDs for old days
// remain pinned as in daily_sets, so the defect is across the release boundary.
const counts=Array.from({length:30},(_,i)=>{
  const played=new Set(initial.slice(0,i+1).flatMap(day=>day.split(",")));
  return larger.slice(i+1,31).flatMap(day=>day.split(",")).filter(id=>played.has(id)).length;
});
console.log({cutsWithRepeats:counts.filter(Boolean).length,minimum:Math.min(...counts),maximum:Math.max(...counts)});
const cut=15;
const pinned=initial.slice(0,cut);
const previous=new Set(pinned.flatMap(s=>s.split(",")));
const changedSuffix=larger.slice(cut,31).flatMap(s=>s.split(","));
console.log({slotsAfterChange:changedSuffix.length,repeatsAcrossRelease:changedSuffix.filter(id=>previous.has(id)).length});
// Alternative: retain an approved calendar and allocate the new prompt at the
// next uncommitted slot by one feasible substitution. This is a feasibility
// witness for this case, not an optimization algorithm for general scheduling.
const byId=new Map([...bank,extra].map(p=>[p.id,p]));
const planB=initial.slice(0,31).map(s=>s.split(","));
let displaced;
for (const day of planB.slice(cut)) {
  const i=day.findIndex(id=>byId.get(id).category===extra.category && !/^(graph|play)-/.test(id));
  if(i<0)continue;
  displaced=day[i];
  day[i]=extra.id;
  break;
}
assert.ok(displaced);
assert.deepEqual(planB.slice(0,cut).map(d=>d.join(",")),pinned);
assert.equal(new Set(planB.flat()).size,217);
for(const day of planB){
  assert.equal(new Set(day.map(id=>byId.get(id).cluster)).size,7);
  assert.ok(new Set(day.map(id=>byId.get(id).category)).size>=4);
}
console.log({preservedPublished:cut,changedSlots:1,repeatsWithSubstitution:0,deferred:displaced});
const catalog=bank.filter(p=>p.knowledgeVersion==="2026-12-catalog-v1");
const oldOnly=bank.filter(p=>!p.id.startsWith("graph-"));
const noGraphDays=new Set(plan(oldOnly).flatMap(day=>day.split(",")));
console.log({withoutGraphDistinct:noGraphDays.size,completeDaysWithoutGraph:noGraphDays.size/7});
const controls=bank.filter(p=>p.id.startsWith("everyday-"));
const clusters=new Set(bank.map(p=>p.cluster));
console.log({questions:bank.length,catalog:catalog.length,other:controls.length,clusters:clusters.size,
  editionsWithheld:bank.length-controls.length,fullDaysIfWithheld:Math.floor(controls.length/7),
  singleton:[...graph.nodes.values()].filter(n=>n.edges.size===1).length,nodes:graph.nodes.size});
const probes=[["gear","iPhone"],["gear","Samsnug"],["domains","the ai"],["domains",".bj"],["domains",".pk"],["rename","Justin.tv"],["india","PUBG Mobile"]];
for(const [slug,q] of probes){
  const p=getPrompt("graph-"+slug+"-v1");
  const hit=scoreAnswer(p,q);
  console.log(slug,q,hit.matched?hit.canonical+" "+hit.points+"pts":suggestAnswer(p,q)??"no suggestion");
}
// Microbenchmark: warmed, in process, one probe per prompt per pass.
function bench(label,fn){
  const samples=[];
  for(let pass=0;pass<7;pass++)for(const p of bank){
    const start=performance.now();
    fn(p);
    if(pass>0)samples.push(performance.now()-start);
  }
  samples.sort((a,b)=>a-b);
  console.log(label,"n",samples.length,"p50/p95/p99 microseconds",
    [.5,.95,.99].map(q=>Math.round(samples[Math.floor(q*samples.length)]*1000)));
}
bench("canonical",p=>assert.ok(scoreAnswer(p,p.answers[0].value).matched));
bench("unmatched",p=>suggestAnswer(p,"qzxkjtva"));
