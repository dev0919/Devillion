import "server-only";
import { TIERS } from "./game-shared";
import type { Prompt } from "./prompts";

/** Lowercase, strip accents/punctuation, collapse whitespace. Keeps + and # for C++ / C#. */
export function normalizeAnswer(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['\u2019]/g, "")
    .replace(/[^a-z0-9+#]+/g, " ")
    .replace(/\bthe\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const GENERIC_SUFFIXES = [
  "language",
  "algorithm",
  "protocol",
  "company",
  "framework",
  "standard",
  "system",
  "format",
  "technology",
  "tool",
  "library",
  "software",
  "network",
  "app",
  "application",
  "platform",
  "service",
  "sort",
];

function variants(raw: string): string[] {
  const base = normalizeAnswer(raw);
  if (!base) return [];
  const out = new Set<string>([base, base.replace(/\s+/g, "")]);
  for (const suffix of GENERIC_SUFFIXES) {
    if (base.endsWith(` ${suffix}`)) {
      out.add(base.slice(0, -(suffix.length + 1)).trim());
    }
  }
  return [...out].filter(Boolean);
}

export type ScoreResult = {
  tier: number;
  points: number;
  /** True when the answer was recognized at any tier, including Surface. */
  matched: boolean;
  canonical: string;
};

export function scoreAnswer(prompt: Prompt, raw: string): ScoreResult {
  const matchVariants = prompt.match === "command"
    ? (value: string) => [value.trim().replace(/^:/, "")]
    : variants;
  const guesses = matchVariants(raw);
  let best: Prompt["answers"][number] | null = null;

  if (guesses.length > 0) {
    for (const spec of prompt.answers) {
      const candidates = [spec.value, ...spec.aliases].flatMap(matchVariants);
      if (candidates.some((c) => guesses.includes(c))) {
        if (!best || spec.tier > best.tier) best = spec;
      }
    }
  }

  if (!best) {
    return { tier: 0, points: 0, matched: false, canonical: raw.trim() };
  }
  const tier = Math.max(0, Math.min(TIERS.length - 1, Math.trunc(best.tier)));
  return {
    tier,
    points: TIERS[tier]!.points,
    matched: true,
    canonical: best.value,
  };
}

/** Suggestions never score a guess: the player must submit the canonical answer. */
export function suggestAnswer(prompt: Prompt, raw: string): string | null {
  if (prompt.match === "command" || scoreAnswer(prompt, raw).matched) return null;
  const guess = normalizeAnswer(raw).replace(/\s+/g, "");
  const curated = prompt.corrections && Object.hasOwn(prompt.corrections, guess)
    ? prompt.corrections[guess]
    : undefined;
  if (curated) return curated;

  // Numeric and punctuation-sensitive names still require an exact answer or alias.
  // Four-letter product names are common in this bank (Jira, Zoom, etc.).
  // Keep the short-input guard for three characters and below, but allow a
  // single typo in a four-letter name to surface the confirmation prompt.
  if (guess.length < 3 || guess.length > 100 || /[+#\d]/.test(guess)) return null;
  const closeMatches = new Set<string>();
  const longerMatches = new Set<string>();
  for (const spec of prompt.answers) {
    for (const [index, name] of [spec.value, ...spec.aliases].entries()) {
      const candidate = normalizeAnswer(name).replace(/\s+/g, "");
      if (candidate.length < 3 || /[+#\d]/.test(candidate)) continue;
      // Three-letter typos are only corrected against an explicitly authored
      // acronym alias (for example JMS -> JSM). This keeps short guesses such
      // as `cur` from being guessed as a longer command like `curl`.
      if (guess.length < 4 && (index === 0 || candidate.length !== 3)) continue;
      if (oneTypoApart(guess, candidate)) {
        closeMatches.add(spec.value);
      } else if (guess.length >= 8 && candidate.length >= 8 &&
        guess[0] === candidate[0] && twoEditsApart(guess, candidate)) {
        longerMatches.add(spec.value);
      }
    }
  }
  const matches = closeMatches.size ? closeMatches : longerMatches;
  return matches.size === 1 ? [...matches][0]! : null;
}

function twoEditsApart(guess: string, candidate: string): boolean {
  if (Math.abs(guess.length - candidate.length) > 2) return false;
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: candidate.length + 1 }, (_, index) => index);
  for (let row = 1; row <= guess.length; row++) {
    const current = [row];
    for (let column = 1; column <= candidate.length; column++) {
      const same = guess[row - 1] === candidate[column - 1];
      let distance = Math.min(
        previous[column]! + 1,
        current[column - 1]! + 1,
        previous[column - 1]! + Number(!same),
      );
      if (row > 1 && column > 1 &&
        guess[row - 1] === candidate[column - 2] && guess[row - 2] === candidate[column - 1]) {
        distance = Math.min(distance, beforePrevious[column - 2]! + 1);
      }
      current.push(distance);
    }
    beforePrevious = previous;
    previous = current;
  }
  return previous[candidate.length]! <= 2;
}

// One insertion, deletion, substitution, or adjacent transposition only.
function oneTypoApart(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
  if (a.length === b.length) {
    return a.slice(i + 1) === b.slice(i + 1) ||
      (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
  }
  return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);
}
