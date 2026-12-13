import {network,key,signals,evidence} from "./network.mjs";
import {rules,eligible} from "./rules.mjs";
import {load} from "../test-runtime.mjs";
import {writeFileSync,readFileSync} from "node:fs";
import {createHash} from "node:crypto";

const bank = load("src/lib/prompts/index.ts").PROMPTS.filter(p=>!p.id.startsWith("graph-"));
export const graph = network(bank);
const version = "2026-12-graph-v1";
// Related names are confirmation-only, never alternate spellings. Suppress
// ambiguous parents (e.g. Microsoft, which has many retired products).
const transferable = new Set(["tiktoklive","weixin","sinaweibo","baidufanyi","bigo",
  "applecomputer","googlewifi","nestwifi","googlenest","lgelectronics"]);
const hints = {
  gear: {iPhone:"Apple",Galaxy:"Samsung",Pixel:"Google",Xperia:"Sony"},
  india: {Moonton:"Mobile Legends"},
  vision: {"Llama 3.2":"llama3.2-vision"},
};
const aliases = {
  "Grand Theft Auto IV":["GTA 4","GTA IV"], "The Elder Scrolls V: Skyrim":["Skyrim"],
  "Red Dead Redemption":["RDR","RDR1"],"The Witcher 3: Wild Hunt":["Witcher 3"],
  "FIFA Soccer 13":["FIFA 13"],"FIFA Soccer 11":["FIFA 11"],"FIFA Soccer 10":["FIFA 10"],
  "Internet Explorer":["IE","MSIE"],
};
export const traces = {};
export const prompts = rules.map(([slug,category,text,boundary,relations,min,front])=>{
  const anchors=front.split("|").map(key);
  const rows=[];
  const sources=new Set();
  const id="graph-"+slug+"-v1";
  traces[id]={};
  for (const node of graph.nodes.values()){
    if (!eligible(slug,relations,min,node.edges)) continue;
    // Bad platform label in the underlying sales data.
    if (node.label.includes("(DS Version)")) continue;
    const paths=relations.filter(r=>node.edges.has(r)).map(r=>[r,node.edges.get(r)]);
    const names=new Set(aliases[node.label]??[]);
    for (const [,edge] of paths){
      for (const alias of edge.aliases) {
        // A router range like Nest Wifi cannot stand in for its phone manufacturer.
        if(slug!=="gear" || edge===node.edges.get("phone-brands")) names.add(alias);
      }
      const source=evidence.sources[edge.origin]?.url;
      if(source) sources.add(source);
      else for(const url of edge.sources) sources.add(url);
    }
    traces[id][node.id]=paths.map(([r,e])=>[r,e.origin,[...e.sources]]);
    const pos=anchors.indexOf(key(node.label));
    rows.push({entityId:node.id,value:slug==="domains"?"."+key(node.label):node.label,aliases:[...names],
      rank:pos<0?100+Math.min(...paths.map(([,e])=>e.rank))+
        parseInt(createHash("sha256").update(node.id).digest("hex").slice(0,6),16)/1e9:pos});
  }
  if(rows.length<30 || sources.size===0) throw Error("Insufficient evidence: "+slug);
  // Canonical names win. An alias pointing at two different answers is never scored.
  const taken = new Set(rows.map(row=>key(row.value)));
  const owners=new Map();
  for(const row of rows) for(const alias of row.aliases){
    const k=key(alias);
    if (!owners.has(k)) owners.set(k,row);
    else if (owners.get(k)!==row) owners.set(k,null);
  }
  const answers=rows.sort((a,b)=>a.rank-b.rank).map((row,i)=>{
    const accepted=[];
    for(const alias of row.aliases){
      const k=key(alias);
      if(k && !["tba","tbd","stealth","unannounced"].includes(k) && !taken.has(k) && owners.get(k)===row){
        taken.add(k);
        accepted.push(alias);
      }
    }
    return {entityId:row.entityId,value:row.value,aliases:accepted,
      tier:[.07,.18,.4,.66,.9].filter(c=>i>=rows.length*c).length};
  });
  // Product-specific labels from other relations may clarify intent only.
  const corrections={};
  const suggestions=new Map();
  for(const a of answers){
    for(const [relation,edge] of graph.nodes.get(a.entityId).edges){
      if(relations.includes(relation) && slug!=="gear") continue;
      for(const alias of edge.aliases){
        const k=key(alias);
        if(!transferable.has(k) || taken.has(k)) continue;
        if(!suggestions.has(k)) suggestions.set(k,a.value);
        else if(suggestions.get(k)!==a.value) suggestions.set(k,null);
      }
    }
  }
  for(const [k,v] of suggestions) if(v) corrections[k]=v;
  for(const [input,target] of Object.entries(hints[slug]??{})){
    if(!answers.some(a=>a.value===target)) throw Error("Invalid suggestion "+target);
    if(!taken.has(key(input))) corrections[key(input)]=target;
  }
  return {id,category,cluster:"graph-discovery",knowledgeVersion:version,text,boundary,
    researchSources:[...sources],corrections,answers,reference:answers.at(-1).value};
});

export function release(){
  return '// Frozen graph release. New scoring changes require new IDs.\nimport type { Prompt } from "./types";\nexport const graphPrompts: Prompt[] = [\n'+prompts.map(p=>"  "+JSON.stringify(p)+",").join("\n")+"\n];\n";
}
if(process.argv[1]?.endsWith("/graph/compile.mjs")){
  const body=release();
  if(process.argv.includes("--check")){
    if(readFileSync("src/lib/prompts/graph-v1.ts","utf8")!==body) throw Error("Graph drift. Review a new version instead of overwriting v1.");
  } else {
    writeFileSync("scripts/graph/candidate.ts.txt",body);
  }
  console.log({nodes:graph.nodes.size,clusters:graph.clusters.length,signals:signals.length,
    sha256:createHash("sha256").update(body).digest("hex")});
  for (const p of prompts) console.log(p.id,p.answers.length,p.answers.slice(0,3).map(a=>a.value),p.reference);
}
