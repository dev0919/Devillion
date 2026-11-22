import type { Prompt } from "./types";
import { programming } from "./programming";
import { internet } from "./internet";
import { hardware } from "./hardware";
import { ai } from "./ai";
import { startups } from "./startups";
import { security } from "./security";

export { CATEGORIES, type CategoryId, type Prompt, type AnswerSpec } from "./types";

export const PROMPTS: Prompt[] = [
  ...programming,
  ...internet,
  ...hardware,
  ...ai,
  ...startups,
  ...security,
];

const byId = new Map(PROMPTS.map((p) => [p.id, p]));

if (byId.size !== PROMPTS.length) {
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
