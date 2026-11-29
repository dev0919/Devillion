import { a, type CategoryId, type Prompt } from "./types";

type PromptEntry = readonly [slug: string, text: string, answers: string, difficulty?: "hard"];

/**
 * Answers run from familiar to obscure. A semicolon separates entities and
 * equals signs introduce alternate names for the preceding entity.
 */
export function authoredBank(
  category: CategoryId,
  sources: readonly string[],
  entries: readonly PromptEntry[],
): Prompt[] {
  return entries.map(([slug, text, answerList, difficulty]) => {
    const entities = answerList.split(";");
    const answers = entities.map((entity, index) => {
      const tier = Math.floor(index * 5 / (entities.length - 1));
      return a(tier, ...entity.split("="));
    });
    return {
      id: `${category}-${slug}-2026-v1`,
      category,
      text,
      difficulty,
      researchSources: sources,
      reference: answers.at(-1)!.value,
      answers,
    };
  });
}
