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

const schedules = new WeakMap<readonly Prompt[], Prompt[][]>();

/** Same bank + UTC day yields the same set on every server, without DB history. */
export function scheduledPromptIds(
  day: string,
  prompts: readonly Prompt[],
): string[] {
  const daysPerCycle = Math.floor(prompts.length / 7);
  if (daysPerCycle < 1) throw new Error("Daily needs at least seven prompts");
  const ordinal = Math.floor(Date.parse(`${day}T00:00:00Z`) / 86_400_000);
  if (!Number.isFinite(ordinal)) throw new Error("Invalid daily date");
  const offset = ((ordinal % daysPerCycle) + daysPerCycle) % daysPerCycle;
  // Keep each question on a fixed day slot so any rolling window works,
  // including windows that cross a cycle boundary. Vary the order each day.
  const cached = schedules.get(prompts);
  if (cached)
    return shuffle(cached[offset]!, ordinal).map((prompt) => prompt.id);
  for (let attempt = 0; attempt < 256; attempt++) {
    const remaining = shuffle(prompts, attempt + 202612).slice(
      0,
      daysPerCycle * 7,
    );
    const groups = new Map<string, Prompt[]>();
    for (const prompt of remaining) {
      const key = prompt.cluster ?? prompt.id;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key)!.push(prompt);
    }
    // Allocate the largest sibling groups first, spreading scarce categories
    // across the calendar before filling the remaining places.
    // Alternate discovery and playground rounds across the entire cycle,
    // including the wraparound. Filling shortest days first used to bunch
    // nearly every playful question into a single week.
    const days: Prompt[][] = Array.from({ length: daysPerCycle }, () => []);
    const play = groups.get("playground");
    const discovery = groups.get("graph-discovery");
    if (
      play &&
      discovery &&
      play.length === discovery.length &&
      play.length * 2 <= daysPerCycle
    ) {
      const featured = play.flatMap((item, i) => [item, discovery[i]!]);
      featured.forEach((item, i) =>
        days[Math.floor((i * daysPerCycle) / featured.length)]!.push(item),
      );
      groups.delete("playground");
      groups.delete("graph-discovery");
    }
    const ordered = [...groups.values()]
      .sort((a, b) => b.length - a.length)
      .flat();
    let valid = true;
    for (const prompt of ordered) {
      const candidates = days
        .map((items, index) => ({ items, index }))
        .filter(
          ({ items }) =>
            items.length < 7 &&
            !items.some((item) => item.cluster === prompt.cluster),
        )
        .sort(
          (a, b) =>
            a.items.length - b.items.length ||
            Number(a.items.some((item) => item.category === prompt.category)) -
              Number(b.items.some((item) => item.category === prompt.category)),
        );
      if (!candidates.length) {
        valid = false;
        break;
      }
      candidates[0]!.items.push(prompt);
    }
    if (
      valid &&
      days.every(
        (items) =>
          items.length === 7 &&
          new Set(items.map((item) => item.category)).size >= 4,
      )
    ) {
      schedules.set(prompts, days);
      return shuffle(days[offset]!, ordinal).map((prompt) => prompt.id);
    }
  }
  throw new Error("Cannot create a topic-diverse daily schedule for this bank");
}

export type PublishedDay = { day: string; ids: string[] };
export function family(id: string) {
  return id
    .replace(/-v\d+$/, "")
    .replace(/-2026-12-(review|expansion)$/, "-2026-12");
}

/** Repair around actual pinned dates, including prebooked future releases.
 * Keep the deterministic seed schedule for cold starts. Once history fills,
 * rotate equally eligible families and minimize repeated pairings. */
export function planDay(
  day: string,
  bank: readonly Prompt[],
  pins: PublishedDay[],
) {
  const fixed = pins.find((p) => p.day === day);
  if (fixed) return fixed.ids;
  const preferred = new Set(scheduledPromptIds(day, bank));
  const age = new Map<string, number>();
  const pairs = new Map<string, Set<string>>();
  for (const pin of pins) {
    const gap = Math.abs(Date.parse(day) - Date.parse(pin.day)) / 86400000;
    const group = pin.ids.map(family);
    for (const key of group) {
      age.set(key, Math.min(age.get(key) ?? Infinity, gap));
      const past = pairs.get(key) ?? new Set<string>();
      for (const other of group) past.add(other);
      pairs.set(key, past);
    }
  }
  const candidates = shuffle(bank, Date.parse(day) / 86400000).map((p) => ({
    p,
    key: family(p.id),
    gap: age.get(family(p.id)) ?? Infinity,
  }));
  const mature = age.size >= 210;
  for (const cooldown of mature ? [28] : [31, 30, 29, 28]) {
    const pool = candidates.filter((c) => c.gap >= cooldown);
    if (pool.length < 7) continue;
    const chosen: typeof pool = [];
    const categories = new Set<string>();
    const clusters = new Set<string>();
    while (chosen.length < 7) {
      let best = -Infinity;
      let next;
      for (const c of pool) {
        if (
          clusters.has(c.p.cluster ?? c.key) ||
          chosen.some((x) => x.key === c.key)
        )
          continue;
        if (
          categories.size + 7 - chosen.length <= 4 &&
          categories.has(c.p.category)
        )
          continue;
        const repeats = chosen.filter((x) =>
          pairs.get(x.key)?.has(c.key),
        ).length;
        const score = mature
          ? Math.min(c.gap, 63) * 3 -
            repeats * 4 +
            Number(preferred.has(c.p.id))
          : Number(preferred.has(c.p.id)) * 100 - repeats;
        if (score > best) {
          best = score;
          next = c;
        }
      }
      if (!next) break;
      chosen.push(next);
      categories.add(next.p.category);
      clusters.add(next.p.cluster ?? next.key);
    }
    if (chosen.length === 7 && categories.size >= 4)
      return chosen.map((c) => c.p.id);
  }
  throw new Error(
    "No diverse daily set available within the 28-day family cooldown",
  );
}
