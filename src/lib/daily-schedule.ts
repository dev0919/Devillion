import type { Prompt } from "./prompts/types";

function shuffle<T>(items: readonly T[], seed: number): T[] {
  const result = [...items];
  let state = seed >>> 0;
  for (let index = result.length - 1; index > 0; index--) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    const target = state % (index + 1);
    [result[index], result[target]] = [result[target]!, result[index]!];
  }
  return result;
}

/** Same bank + UTC day yields the same set on every server, without DB history. */
export function scheduledPromptIds(day: string, prompts: readonly Prompt[]): string[] {
  const daysPerCycle = Math.floor(prompts.length / 7);
  if (daysPerCycle < 1) throw new Error("Daily needs at least seven prompts");
  const ordinal = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  if (!Number.isFinite(ordinal)) throw new Error("Invalid daily date");
  const cycle = Math.floor(ordinal / daysPerCycle);
  const offset = ((ordinal % daysPerCycle) + daysPerCycle) % daysPerCycle;
  // A balanced partition avoids same-day topic siblings and immediate repeats
  // within a cycle. Retrying a seeded partition stays deterministic.
  for (let attempt = 0; attempt < 256; attempt++) {
    const remaining = shuffle(prompts, cycle * 257 + attempt + 202612);
    const days: Prompt[][] = Array.from({ length: daysPerCycle }, () => []);
    let valid = true;
    for (const prompt of remaining.slice(0, daysPerCycle * 7)) {
      const candidates = days.map((items, index) => ({ items, index }))
        .filter(({ items }) => items.length < 7 && !items.some((item) => item.cluster === prompt.cluster))
        .sort((a, b) => a.items.length - b.items.length ||
          Number(a.items.some((item) => item.category === prompt.category)) -
          Number(b.items.some((item) => item.category === prompt.category)));
      if (!candidates.length) { valid = false; break; }
      candidates[0]!.items.push(prompt);
    }
    if (valid && days.every((items) => items.length === 7 && new Set(items.map((item) => item.category)).size >= 4)) {
      return shuffle(days[offset]!, ordinal).map((prompt) => prompt.id);
    }
  }
  throw new Error("Cannot create a topic-diverse daily schedule for this bank");
}
