import type { Prompt } from "./types";
import { programming } from "./programming";
import { internet } from "./internet";
import { hardware } from "./hardware";
import { ai } from "./ai";
import { startups } from "./startups";
import { security } from "./security";
import { culture } from "./culture";
import { practical } from "./practical";

export { CATEGORIES, type CategoryId, type Prompt, type AnswerSpec } from "./types";

const shortPractical = [
  ["practical-api-client-v1", "Name a tool for testing APIs.", "https://hurl.dev/"],
  ["practical-terminal-v1", "Name a command that lists files.", "https://eza.rocks/"],
  ["practical-database-v1", "Name a database.", "https://duckdb.org/"],
  ["practical-deploy-v1", "Name a static-site hosting service.", "https://neocities.org/"],
  ["practical-video-call-v1", "Name a video calling app.", "https://jitsi.org/jitsi-meet/"],
  ["practical-large-file-v1", "Name a large-file transfer service.", "https://www.swisstransfer.com/"],
  ["practical-monitor-v1", "Name a connector that carries video.", "https://www.displayport.org/"],
  ["practical-backup-v1", "Name an offline backup medium.", "https://www.lto.org/"],
  ["practical-ai-image-v1", "Name an AI image generator.", "https://huggingface.co/black-forest-labs/FLUX.1-dev"],
  ["practical-local-ai-v1", "Name a tool that runs LLMs locally.", "https://jan.ai/"],
  ["practical-passwords-v1", "Name an app that stores passwords.", "https://keepassxc.org/"],
  ["practical-authenticator-v1", "Name an app that generates TOTP codes.", "https://getaegis.app/"],
  ["practical-project-tracker-v1", "Name an issue tracker.", "https://plane.so/"],
  ["practical-payments-v1", "Name an online payments provider.", "https://www.paddle.com/"],
] as const;

export const PROMPTS: Prompt[] = [
  ...shortPractical.map(([legacyId, text, source]) => {
    const prompt = practical.find(({ id }) => id === legacyId);
    if (!prompt) throw new Error(`Missing legacy prompt: ${legacyId}`);
    return { ...prompt, id: legacyId.replace(/-v1$/, "-v2"), text, source };
  }),
  ...culture,
];

// Saved dives and archives retain their original prompt IDs and answer sets.
const allPrompts: Prompt[] = [
  ...PROMPTS,
  ...practical,
  ...programming,
  ...internet,
  ...hardware,
  ...ai,
  ...startups,
  ...security,
];

const byId = new Map(allPrompts.map((p) => [p.id, p]));

if (byId.size !== allPrompts.length) {
  throw new Error("Duplicate prompt id in the Devillion prompt bank");
}

export function getPrompt(id: string): Prompt {
  const prompt = byId.get(id);
  if (!prompt) throw new Error(`Unknown prompt: ${id}`);
  return prompt;
}

export function hasPrompt(id: string): boolean {
  return byId.has(id);
}

export function allPromptIds(): string[] {
  return PROMPTS.map((p) => p.id);
}
