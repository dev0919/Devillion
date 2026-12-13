import {graph,prompts,traces} from "./compile.mjs";
import {signals,key,evidence} from "./network.mjs";
import {readFileSync,writeFileSync} from "node:fs";
import {load} from "../test-runtime.mjs";
import {DatabaseSync} from "node:sqlite";

const {nodes,groups,clusters,neighbors,labels}=graph;
// Only compatible capabilities get natural-language compositions. Other
// intersections remain research leads, especially overlapping list snapshots.
const verbs = {
  "ebook-reading":"read an ebook", "pdf-apps":"open a PDF", "code-editors":"write code",
  notes:"keep notes", messaging:"send messages","video-calls":"make video calls",
  "ai-chat":"chat with AI","ai-images":"generate images","ai-coding":"write code with AI",
  translation:"translate text", "authenticator-apps":"generate login codes",passwords:"save passwords",
  design:"design graphics","photo-editing":"edit photos", "email-clients":"check email", email:"create a personal email address",
  "screen-recording":"record your screen","video-editing":"edit a video","ai-video":"generate video",
  "video-players":"play videos","audio-editing":"edit audio", "tasks":"organize tasks", calendars:"plan your week",
  "cloud-files":"share a large file","backup-apps":"back up files"
};
const drafts=clusters.map(({a,b,ids,similarity})=>{
  const text=verbs[a]&&verbs[b] ? "Which app lets you "+verbs[a]+" and "+verbs[b]+"?" : null;
  return {a,b,ids,similarity:Math.round(similarity*1000)/10,text};
}).sort((a,b)=>Number(!!b.text)-Number(!!a.text)||b.ids.length-a.ids.length);

// Leave one relation out, then look for missing links supported by at least
// two neighbors that each share two *other* facts. No automatic acceptance.
const gaps=[];
for(const n of nodes.values()){
  if(n.edges.size<2)continue;
  const possible=new Map();
  for(const m of neighbors(n.id)){
    if(m.shared.length<2)continue;
    for(const r of nodes.get(m.id).edges.keys()){
      if(n.edges.has(r) || !labels.has(r))continue;
      if(!possible.has(r))possible.set(r,[]);
      possible.get(r).push(m);
    }
  }
  for(const [rel,via] of possible) if(via.length>=2)gaps.push({id:n.id,rel,via:via.slice(0,3),support:via.length});
}
gaps.sort((a,b)=>b.support-a.support);
const refs=[],index=new Map();
function ref(url){
  if(!index.has(url)){ index.set(url,refs.length);refs.push(url); }
  return index.get(url);
}
const entities={};
for(const n of nodes.values()){
  const links={};
  for(const [rel,e] of n.edges)links[rel]=[[...e.aliases],[...e.sources].map(ref)];
  entities[n.id]=[n.label,links];
}
const questions=prompts.map(p=>({text:p.text,rule:p.boundary,
  ids:p.answers.map(a=>a.entityId),relations:Object.keys(Object.fromEntries(Object.values(traces[p.id]).flat().map(([r])=>[r,true])))}));
const report={asOf:evidence.asOf,entities,refs,labels:Object.fromEntries(labels),drafts,gaps,questions,signals,
  counts:Object.fromEntries([...groups].map(([k,v])=>[k,v.size]))};
const template=readFileSync(new URL("./template.html",import.meta.url),"utf8");
writeFileSync("docs/tech-graph.html",template.replace("/*DATA*/",()=>JSON.stringify(report).replaceAll("<","\\u003c")));
console.log(nodes.size,"nodes,",groups.size,"relations,",drafts.length,"overlaps,",drafts.filter(x=>x.text).length,"composed drafts,",gaps.length,"unverified gaps");
if(process.argv.includes("--unknowns")){
  // Only print recognized graph labels and aggregate counts to the local terminal.
  // Never write submitted answer strings or account information to the report.
  const db=new DatabaseSync("data/devillion.db",{readOnly:true});
  const {getPrompt,hasPrompt}=load("src/lib/prompts/index.ts");
  const {scoreAnswer}=load("src/lib/scoring.ts");
  const known=new Map();
  for(const n of nodes.values()){
    const k=key(n.label);
    known.set(k,known.has(k)?null:n);
  }
  try {
    const misses=db.prepare("SELECT prompt_id, normalized_answer, count FROM unknown_answers").all();
    let candidates=0;
    for(const row of misses){
      const n=known.get(key(row.normalized_answer));
      if(!n || !hasPrompt(row.prompt_id))continue;
      const q=getPrompt(row.prompt_id);
      if(!scoreAnswer(q,n.label).matched){
        candidates++;
        console.log(row.count,q.text,"→",n.label,[...n.edges.keys()]);
      }
    }
    console.log(candidates,"reviewable matches from",misses.length,"unrecognized answer records");
  } finally {db.close()}
}
