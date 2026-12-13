import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";

const cache = new Map();
function load(file) {
  if (!fs.existsSync(file)) file = path.join(file.replace(/\.ts$/, ""), "index.ts");
  if (cache.has(file)) return cache.get(file);
  const loaded = { exports: {} };
  cache.set(file, loaded.exports);
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, {
    module: loaded, exports: loaded.exports,
    require(name) { return name === "server-only" ? {} : load(path.resolve(path.dirname(file), `${name}.ts`)); },
  }, { filename: file });
  return loaded.exports;
}
const { broadPrompts, historicalBroadPrompts, ELIGIBILITY_EDGES, TECH_ENTITIES } = load(path.resolve("src/lib/knowledge/index.ts"));
const { COVERAGE_REVIEW } = load(path.resolve("src/lib/knowledge/coverage-review.ts"));
const { scoreAnswer, suggestAnswer } = load(path.resolve("src/lib/scoring.ts"));
const old = historicalBroadPrompts.filter((p) => /-2026-12-v[12]$/.test(p.id)).sort((a, b) => a.id.localeCompare(b.id));
assert.equal(old.length, 37);
assert.equal(createHash("sha256").update(JSON.stringify(old)).digest("hex"),
  "50d5b7106ac3b43ebe81b82993ed2562df2b6797da7df5d66c823aa7f8d77e6f",
  "All 37 published snapshots, including global aliases, wording, tiers and references, must remain byte-identical");

// Independently selected regional, everyday and boundary cases, not generated from
// answer entries. The exhaustive matcher test is separate and cannot find omissions.
const cases = [
  ["browsers", "Opera Mini;Whale;Cốc Cốc;Atlas", "Blink;WebKit"],
  ["search", "Daum;YaCy;SearXNG", "Google Chrome;Lucene"],
  ["messaging", "Zalo;imo;Hike;GG", "XMPP;SMS"],
  ["video-calls", "JioMeet;VooV Meeting;imo", "Netflix;YouTube"],
  ["social", "ShareChat;Goodreads;Douban", "Windows;Intel"],
  ["video-publishing", "AcFun;Aparat;SchoolTube", "Netflix;Disney+"],
  ["music", "JOOX;Last.fm;MixRadio", "Winamp;VLC"],
  ["email", "Mail.ru;Kolab Now;163.com", "Thunderbird;IMAP"],
  ["cloud-files", "Baidu Netdisk;Yandex.Disk;Jumpshare", "NTFS;USB drive"],
  ["notes", "VS Code;LibreOffice;WPS Office;Tomboy", "paper notebook"],
  ["photo-editing", "IrfanView;Photoshop Elements;ImageMagick", "Canon;Nikon"],
  ["video-editing", "After Effects;Premiere Elements;FFmpeg", "VLC;QuickTime Player"],
  ["design", "Google Drawings;FreeHand;Visio", "Canon;PNG"],
  ["tasks", "Bugzilla;Mantis;ProjectLibre", "Google Calendar"],
  ["code-editors", "BlueJ;Dev-C++;Spyder;TextEdit", "ChatGPT;Claude"],
  ["languages", "BASIC;ASM;GDScript;ABAP;GML", "HTML;CSS;JSON"],
  ["databases", "Informix;H2;MemSQL;SAP HANA", "SQL;DBeaver"],
  ["website-hosting", "Namecheap;HostPapa;A2 Hosting;Notion", "localhost;Apache HTTP Server"],
  ["learn-coding", "CodeWithHarry;Apna College;Programming Hub;GFG;Progate", "Spotify"],
  ["phone-brands", "CMF;Nubia;Walton;Jio;Cherry Mobile", "iPhone;Galaxy"],
  ["computer-brands", "Google;Realme;Walton;BenQ;Beelink;Minisforum", "Oppo;Vivo"],
  ["headphones", "Noise;Boult;Huawei;Oppo;Honor", "AirPods"],
  ["cameras", "Akaso;Z CAM;Vageeswari;HP", "iPhone;Google Pixel"],
  ["consoles", "Famicom;Super Famicom;ROG Ally;Legion Go;GBA SP", "Nintendo;Sony;Phantom"],
  ["operating-systems", "Windows 11;Windows XP;GrapheneOS;Rocky Linux;Raspbian", "Chrome;Microsoft Office"],
  ["game-makers", "Nazara;Krafton;miHoYo;HoYoverse;Garena;King;Nekki", "PUBG;Genshin Impact;PlayStation 5"],
  ["shopping", "JioMart;Daraz;Blinkit;Grofers;BigBasket;Zepto;Nike;Apple;Gumtree;OLX", "Steam;Upwork"],
  ["payments", "bKash;JazzCash;Easypaisa;MobiKwik;Mercado Pago;ZaloPay", "Visa;Bitcoin;UPI"],
  ["maps", "Petal Maps;MapFactor;Navigon;Nokia Maps", "Booking.com"],
  ["ride-hailing", "Pathao;Ola Cabs;inDriver;BlaBlaCar;PickMe;Yassir;BluSmart;OBHAI", "DoorDash"],
  ["ai-chat", "GPT4All;NotebookLM;Perplexity.ai", "BERT;Llama"],
  ["ai-images", "SDXL;DALL-E 3;gpt-image-1;4o Image Generation", "OpenAI;Anthropic"],
  ["passwords", "KeePassX;Lockwise;Microsoft Autofill;Vivaldi;Yojimbo", "LessPass;Notepad"],
  ["antivirus", "PC Matic;Total Defense;ZoneAlarm;BullGuard;K7", "NordVPN;Tor"],
  ["vpn", "PrivadoVPN;NymVPN;Amnezia VPN", "WireGuard;OpenVPN;Tor"],
];
let positives = 0, negatives = 0, additions = 0, inherited = 0;
assert.equal(cases.length, 35);
assert.equal(new Set(cases.map(([id]) => id)).size, 35);
for (const [slug, accepts, rejects] of cases) {
  const prompt = historicalBroadPrompts.find((item) => item.id === `everyday-${slug}-2026-12-v3`);
  assert.ok(prompt, slug);
  for (const answer of accepts.split(";")) {
    assert.ok(scoreAnswer(prompt, answer).matched, `${slug}: omitted valid answer ${answer}`);
    positives++;
  }
  for (const answer of rejects.split(";")) {
    assert.equal(scoreAnswer(prompt, answer).matched, false, `${slug}: ineligible answer ${answer}`);
    negatives++;
  }
  const previous = old.filter((item) => item.id.startsWith(`everyday-${slug}-2026-12-`)).at(-1);
  const previousIds = new Set(previous.answers.map((item) => item.entityId));
  const edges = ELIGIBILITY_EDGES.filter((edge) => edge.questionId === slug);
  for (const answer of prompt.answers) {
    const edge = edges.find((edge) => edge.entityId === answer.entityId);
    assert.ok(edge);
    if (!previousIds.has(answer.entityId)) {
      additions++;
      assert.ok(edge.evidence.length, `${slug}/${answer.value}: new eligibility requires evidence`);
    }
    if (!edge.evidence.length) inherited++;
    for (const evidence of edge.evidence) {
      assert.ok(evidence.source.startsWith("https://") && evidence.basis.length > 25 && evidence.reviewedAt === "2026-12-05");
    }
  }
}
const phones = broadPrompts.find((p) => p.id.includes("phone-brands"));
assert.equal(scoreAnswer(phones, "Samsnug").matched, false);
assert.equal(suggestAnswer(phones, "Samsnug"), "Samsung");
const chat = broadPrompts.find((p) => p.id.includes("ai-chat"));
assert.equal(scoreAnswer(chat, "Anthropic").matched, false);
assert.equal(suggestAnswer(chat, "Anthropic"), "Claude");
console.log(JSON.stringify({ questions: cases.length, positives, negatives, additions, inheritedWithoutIndividualReview: inherited,
  entities: TECH_ENTITIES.length, eligibilityEdges: ELIGIBILITY_EDGES.length, preservedSnapshots: old.length }, null, 2));
if (process.argv.includes("--inventory")) {
  console.log("\n| Question | Before | Now | New | Individually supported | Review focus |\n|---|---:|---:|---:|---:|---|");
  for (const [slug] of cases) {
    const previous = old.filter((p) => p.id.startsWith(`everyday-${slug}-2026-12-`)).at(-1);
    const current = historicalBroadPrompts.find((p) => p.id === `everyday-${slug}-2026-12-v3`);
    const priorIds = new Set(previous.answers.map((a) => a.entityId));
    const reviewed = ELIGIBILITY_EDGES.filter((e) => e.questionId === slug && e.evidence.length).length;
    console.log(`| ${slug} | ${previous.answers.length} | ${current.answers.length} | ${current.answers.filter((a) => !priorIds.has(a.entityId)).length} | ${reviewed} | ${COVERAGE_REVIEW[slug].focus} |`);
  }
}

// Export retrieval provenance alongside the source-linked editorial decisions.
// This is an evidence inventory, not an automated eligibility check.
const sourceCacheIndex = process.argv.indexOf("--source-cache");
if (sourceCacheIndex !== -1) {
  const directory = process.argv[sourceCacheIndex + 1];
  assert.ok(directory && fs.statSync(directory).isDirectory(), "source cache directory required");
  const sources = new Map();
  for (const [question, review] of Object.entries(COVERAGE_REVIEW)) {
    for (const group of review.groups) {
      let source = sources.get(group.source);
      if (!source) {
        const key = createHash("sha256").update(group.source).digest("hex").slice(0, 12);
        const recordFile = path.join(directory, `${key}.json`);
        const record = fs.existsSync(recordFile) ? JSON.parse(fs.readFileSync(recordFile, "utf8")) : null;
        const textFile = path.join(directory, `${key}.txt`);
        source = { url: group.source, retrieval: record ? {
          retrievedAt: record.retrievedAt, finalUrl: record.finalUrl ?? null,
          responseSha256: record.sha256 ?? null, error: record.error ?? null,
          extractedTextSha256: fs.existsSync(textFile) ? createHash("sha256").update(fs.readFileSync(textFile)).digest("hex") : null,
        } : null, decisions: [] };
        sources.set(group.source, source);
      }
      source.decisions.push({ question, tier: group.tier, entries: group.entries.split(";"), basis: group.basis });
    }
  }
  fs.writeFileSync("docs/coverage-source-manifest.json", JSON.stringify({
    version: "2026-12-v3", reviewDate: "2026-12-05",
    note: "Retrieval is separate from editorial eligibility. Null means no direct-fetch record; errors are not evidence. Search-index review may supplement a failed/missing fetch. Full response bodies remain in the local research cache; hashes allow later comparison, not reconstruction.",
    sources: [...sources.values()],
  }, null, 2) + "\n");
  console.log(`Exported ${sources.size} source records to docs/coverage-source-manifest.json`);
}
