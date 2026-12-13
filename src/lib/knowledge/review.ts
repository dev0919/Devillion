import { review } from "./audit-data";
import { rosters } from "./rosters";
import { identityKey } from "./normalize";
import type { Prompt } from "../prompts/types";
import type { QuestionDefinition, EligibilityEvidence } from "./types";

export const reviewVersion = "2026-12-review-v1";
const reviewedAt = "2026-12-12";
const catalog = "https://github.com/jaywcjlove/awesome-mac";
const catalogEligibility: Record<string, string> = {
  "code-editors": "Saves text or source files, or provides a programming IDE",
  notes: "Stores notes in a notebook or text workspace",
  "ebook-reading": "Opens digital books or comic archives",
  "feed-readers": "Reads subscriptions to RSS feeds",
  terminals: "Provides an interactive terminal or SSH session",
  design: "Edits graphics, illustrations or pixel art",
  "screen-recording": "Captures screen activity as moving images",
  "ai-chat": "Provides a conversational client for language models",
  "email-clients": "Provides a mailbox client for email",
  "audio-editing": "Records audio or provides an audio workstation",
  "speech-transcription": "Transcribes audio or accepts spoken dictation",
  browsers: "Provides web browsing on the desktop",
  translation: "Translates text across languages",
  tasks: "Manages personal or team task lists",
  passwords: "Opens and manages a KeePass password database",
  "video-players": "Plays local video files on macOS",
  "file-managers": "Browses local folders and files",
  "file-archives": "Creates or extracts compressed archives",
  vpn: "Connects devices through a mesh VPN",
  "ad-blockers": "Helium includes an ad blocker in its browser",
  animation: "Provides animation authoring for pixel or SVG artwork",
  "pdf-apps": "Clearview supports reading PDF documents",
};

function evidenceFor(name: string, source: string, basis: string): EligibilityEvidence {
  if (!basis || !source.startsWith("https://")) throw new Error(`Missing evidence for ${name}`);
  return { source, basis: `${name} — ${basis}.`, reviewedAt };
}

// Use the already-compiled snapshot so inherited shared aliases are retained.
// New spellings and clarifications belong only to this question.
export function revise(original: QuestionDefinition, published: Prompt): QuestionDefinition {
  const { id } = original;
  const changes = review[id];
  if (!changes || !published.id.startsWith(`everyday-${id}-`)) throw new Error(`Missing review for ${id}`);
  const tiers: [string[], string[], string[], string[], string[], string[]] = [[], [], [], [], [], []];
  const evidence = { ...original.evidence };
  const sources = new Set(original.sources);
  const extra = new Map<string, string[]>();
  for (const group of changes.aliases?.split(";") ?? []) {
    const [existing, ...aliases] = group.split("=");
    const owner = published.answers.find((a) => [a.value, ...a.aliases].some((n) => identityKey(n) === identityKey(existing)));
    if (!owner) throw new Error(`Unknown alias target ${id}/${existing}`);
    extra.set(owner.value, [...extra.get(owner.value) ?? [], ...aliases]);
  }
  for (const answer of published.answers) {
    tiers[answer.tier].push([answer.value, ...new Set([...answer.aliases, ...extra.get(answer.value) ?? []])].join("="));
  }
  for (const [tier, entry, source, basis] of changes.add ?? []) {
    const name = entry.split("=")[0];
    const reason = basis || catalogEligibility[id];
    const records = [evidenceFor(name, source, reason)];
    if (!basis) records.push(evidenceFor(name, catalog, reason));
    for (const row of records) sources.add(row.source);
    evidence[identityKey(name)] = records;
    tiers[tier].push(entry);
  }
  const [surface, shallow, middle, deep, deeper, bottom] = tiers.map((band) => band.join(";"));
  return {
    ...original, version: reviewVersion, text: changes.text, evidence, sources: [...sources],
    clarifications: { ...original.clarifications, ...changes.clarifications },
    tiers: [surface, shallow, middle, deep, deeper, bottom],
  };
}

export const rosterDefinitions: QuestionDefinition[] = rosters.map(({ source, basis, ...question }) => ({
  ...question, version: reviewVersion, sources: [source],
  evidence: Object.fromEntries(question.tiers.flatMap((band) => band.split(";")).map((entry) => {
    const name = entry.split("=")[0];
    return [identityKey(name), [evidenceFor(name, source, basis)]];
  })),
}));

// The ebook question explicitly includes reading PDFs. Reuse the reviewed
// reader list only for apps with a reading interface, never editor-only tools.
export function includePdfReaders(definitions: QuestionDefinition[]) {
  const pdf = definitions.find((q) => q.id === "pdf-apps")!;
  const books = definitions.find((q) => q.id === "ebook-reading")!;
  const readers = new Set([
    "Google Chrome", "Microsoft Edge", "Mozilla Firefox", "Safari", "Apple Preview",
    "Foxit PDF Reader", "PDF-XChange Editor", "Nitro PDF", "PDF Expert", "Xodo",
    "WPS Office", "PDFgear", "Master PDF Editor", "Wondershare PDFelement",
    "MuPDF", "Xpdf", "Skim", "Soda PDF", "Bluebeam Revu", "Atril", "Zathura",
    "qpdfview", "Javelin PDF Reader", "Foxit PDF Editor", "Universal Viewer",
  ]);
  const evidence = { ...books.evidence };
  const sources = new Set(books.sources);
  const tiers: [string, string, string, string, string, string] = [...books.tiers];
  pdf.tiers.forEach((band, tier) => {
    for (const entry of band.split(";")) {
      const name = entry.split("=")[0];
      if (!readers.delete(name)) continue;
      const key = identityKey(name);
      const records = pdf.evidence?.[key];
      if (!records?.length) throw new Error(`Missing reader evidence: ${name}`);
      evidence[key] = records;
      for (const record of records) sources.add(record.source);
      tiers[tier] += ";" + entry;
    }
  });
  if (readers.size) throw new Error("Unknown PDF reader in review");
  return definitions.map((q) => q === books ? { ...q, tiers, sources: [...sources], evidence } : q);
}
