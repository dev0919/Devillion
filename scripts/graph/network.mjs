// Graph traversal is offline. Gameplay consumes immutable, reviewed query results.
import { load } from "../test-runtime.mjs";
import { readFileSync } from "node:fs";
const {identityKey:key} = load("src/lib/knowledge/normalize.ts");
export {key};
const read = name => JSON.parse(readFileSync(new URL(name, import.meta.url), "utf8"));
export const evidence = read("evidence.json");
export const signals = read("signals.json");
export const hardware = ["phone-brands","computer-brands","headphones","cameras","ssd-brands","monitor-brands","smartwatch-brands","printer-brands","router-brands"];
const sharedProducts = /^(month-(draft|data|agents|factory|icons|palette|capture|clipboard|windows|support|auth|seo|pixels|crm|forms|ghost|newsletter|cdn|slots|stock|class|split|tracks|host-.+)|ai-(chat|video|agent-framework|ai-agents-cli|ai-search|ml-framework|serve-ai)-2026|internet-(pre-slack|pre-google|cdn|maps|video-platform|email-provider|discontinued-social|wiki-software|forum-software)-2026)-v1$/;
const scope = { "country-domain":"domain", "previous-name":"company", "yc-india":"company", "yc-top":"company", "accepts-images":"model" };

// Only canonical names within a compatible namespace join. Alias links are scoped
// to their original edge and never form transitive identity joins.
export function network(prompts) {
  const nodes = new Map(), groups = new Map(), labels = new Map();
  function connect(kind, label, relation, aliases, sources, origin, rank=1) {
    const normalized = key(label);
    const id = kind+"/"+(kind==="product" && normalized==="googlegemini" ? "gemini" : normalized);
    if (!key(label)) return;
    if (!nodes.has(id)) nodes.set(id,{id,label,edges:new Map()});
    const node = nodes.get(id);
    if (!groups.has(relation)) groups.set(relation,new Set());
    groups.get(relation).add(id);
    const edge = node.edges.get(relation) ?? {aliases:new Set(),sources:new Set(),origin,rank};
    for (const alias of aliases) edge.aliases.add(alias);
    for (const url of sources) edge.sources.add(url);
    node.edges.set(relation,edge);
  }
  for (const p of prompts) {
    const daily = p.id.startsWith("everyday-");
    const rel = daily ? p.id.slice(9).split("-2026-")[0] : p.id;
    const kind = sharedProducts.test(rel) ? "product" :
      rel==="internet-domain-tld-2026-v1" ? "domain" :
      /^startups-(paypal-alumni|fairchild|tech-billionaires-company|early-ai-company)-/.test(rel) ? "company" :
      hardware.includes(rel) ? "brand" :
      p.cluster==="console-sales" ? "title" :
      p.cluster==="yc" || p.id==="month-unicorns-v1" ? "company" :
      p.id==="month-ollama-v1" ? "model" :
      daily && !p.match && !["whisper-languages","iphone-models","smash-roster","nes-classic","game-makers","languages"].includes(rel) ? "product" : p.id;
    labels.set(rel,p.text);
    p.answers.forEach((a,i)=>connect(kind,a.value,rel,a.aliases,p.researchSources ?? (p.source?[p.source]:[]),p.id,i/p.answers.length));
  }
  for (const [src,rel,value,aliases,url] of evidence.facts) {
    // A shared name is not evidence that two companies are the same (Clear,
    // Apollo), or that Microsoft Mail is Apple Mail. Prefer source IDs.
    const kind=src==="yc" ? "yc:"+url.split("/").pop() :
      src==="ms.json" ? "microsoft" : scope[rel]??"product";
    connect(kind,value,rel,aliases,[url??evidence.sources[src].url],src);
  }
  function overlap(left,right) {
    const a = groups.get(left), b = groups.get(right);
    if (!a || !b) throw Error("Unknown relation: "+left+" / "+right);
    return [...a].filter(id=>b.has(id));
  }
  // Inverted postings avoid comparing every entity with every other entity.
  // Require shared evidence beyond the relation being audited.
  function neighbors(id,omit) {
    const weights = new Map(), node = nodes.get(id);
    for (const rel of node.edges.keys()) {
      if (rel===omit) continue;
      const members = groups.get(rel);
      for (const other of members) if (other!==id) {
        const item = weights.get(other)??{id:other,shared:[],score:0};
        item.shared.push(rel);
        item.score += Math.log((nodes.size+1)/(members.size+1));
        weights.set(other,item);
      }
    }
    return [...weights.values()].map(item=>({...item,
      score:item.score/Math.sqrt(node.edges.size*nodes.get(item.id).edges.size)
    })).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id));
  }
  // Mine shared-answer clusters, independent of the hand-written topic tags.
  const pairs = new Map();
  for (const node of nodes.values()) {
    const rels = [...node.edges.keys()].sort();
    rels.forEach((a,i)=>rels.slice(i+1).forEach(b=>{
      const k=a+"|"+b;
      if (!pairs.has(k)) pairs.set(k,{a,b,ids:[]});
      pairs.get(k).ids.push(node.id);
    }));
  }
  const clusters = [...pairs.values()].filter(x=>x.ids.length>=2).map(x=>({...x,
    similarity:x.ids.length/(groups.get(x.a).size+groups.get(x.b).size-x.ids.length)
  })).sort((x,y)=>y.similarity-x.similarity);
  return {nodes, groups, labels, overlap, neighbors, clusters};
}
