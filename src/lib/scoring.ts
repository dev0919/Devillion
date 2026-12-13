import "server-only";
import { TIERS } from "./game-shared";
import type { Prompt } from "./prompts";
import { normalizeIdentity } from "./knowledge/normalize";
import { isKnownEntityName } from "./knowledge";

/** Lowercase, strip accents/punctuation, collapse whitespace. Keeps + and # for C++ / C#. */
export function normalizeAnswer(input: string): string {
  return normalizeIdentity(input);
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
  "tickets",
  "ticket",
  "issues",
  "issue",
  "tasks",
  "task",
  "boards",
  "board",
  "stores",
  "store",
  "editor",
  "ide",
  "management",
  "devops",
  "services",
  "service",
  "cloud",
  "search",
  "maps",
  "mail",
  "music",
  "player",
];

const GENERIC_IDENTITY_WORDS = new Set([
  "a", "an", "the", "and", "for", "with", "from", "new", "old", "open",
  "cloud", "code", "data", "digital", "file", "game", "home", "image",
  "large", "local", "mobile", "model", "online", "portable", "private",
  "public", "remote", "small", "software", "speech", "stable", "super",
  "system", "text", "tool", "video", "visual", "web", "power", "reader",
]);

function variants(raw: string): string[] {
  const base = normalizeAnswer(raw);
  if (!base) return [];
  const out = new Set<string>([base, base.replace(/\s+/g, "")]);
  let shortened = base;
  let changed = true;
  while (changed) {
    changed = false;
    for (const suffix of GENERIC_SUFFIXES) {
      if (shortened.endsWith(` ${suffix}`)) {
        shortened = shortened.slice(0, -(suffix.length + 1)).trim();
        if (shortened) out.add(shortened);
        changed = true;
        break;
      }
    }
  }
  return [...out].filter(Boolean);
}

function exactVariants(raw: string): string[] {
  const base = normalizeAnswer(raw);
  return base ? [base, base.replace(/\s+/g, "")] : [];
}

/**
 * Build one shared identity surface for every answer in the bank.
 *
 * This is intentionally derived at match time instead of being hand-authored
 * per prompt. It covers the forms players naturally use: a product's brand,
 * an initialism such as AWS/JSM/NES, and harmless suffixes such as "app" or
 * "issues". The score path later suppresses any identity owned by more than
 * one answer in the same prompt.
 */
function identityVariants(raw: string): string[] {
  const out = new Set(variants(raw));
  const words = normalizeAnswer(raw).split(" ").filter(Boolean);
  if (words.length < 2 || words.length > 8) return [...out];

  const meaningful = words.filter((word) => !GENERIC_IDENTITY_WORDS.has(word));
  if (meaningful.length >= 2 && meaningful.length <= 6) {
    const acronym = meaningful.map((word) => word[0]).join("");
    if (acronym.length >= 3) out.add(acronym);
  }

  // A token is only useful as a shorthand when it is the recognizable brand
  // at the front of a longer answer. Looking at every word would make
  // `Super Nintendo` create an unsafe `Nintendo` identity alongside NES.
  const brand = words[0];
  if (brand && brand.length >= 3 && !GENERIC_IDENTITY_WORDS.has(brand) && !/^\d+$/.test(brand)) {
    out.add(brand);
  }
  return [...out].filter(Boolean);
}

function buildIdentityIndex(prompt: Prompt): Map<string, Set<number>> {
  const index = new Map<string, Set<number>>();
  prompt.answers.forEach((spec, indexForAnswer) => {
    // Derive brand/acronym identities from the canonical name only. Authored
    // aliases are already deliberate identities; deriving a second brand from
    // an alias such as `Super Nintendo` would incorrectly collide with the
    // explicit `Nintendo` alias of NES.
    const names = [
      ...(prompt.knowledgeVersion ? exactVariants(spec.value) : identityVariants(spec.value)),
      ...spec.aliases.flatMap((alias) => prompt.knowledgeVersion ? exactVariants(alias) : variants(alias)),
    ];
    for (const identity of names) {
      if (identity) {
        const owners = index.get(identity) ?? new Set<number>();
        owners.add(indexForAnswer);
        index.set(identity, owners);
      }
    }
  });
  return index;
}

export type ScoreResult = {
  tier: number;
  points: number;
  /** True when the answer was recognized at any tier, including Surface. */
  matched: boolean;
  canonical: string;
};

// Versioned catalogs accept only explicit, unambiguous normalized spellings.
const exactIndexes = new WeakMap<Prompt, Map<string, Prompt["answers"][number] | null>>();

function catalogAnswer(prompt: Prompt, raw: string) {
  let index = exactIndexes.get(prompt);
  if (!index) {
    index = new Map();
    for (const answer of prompt.answers) {
      for (const name of [answer.value, ...answer.aliases]) {
        const key = exactVariants(name)[1];
        if (key) index.set(key, index.has(key) && index.get(key) !== answer ? null : answer);
      }
    }
    exactIndexes.set(prompt, index);
  }
  return index.get(exactVariants(raw)[1] ?? "");
}

export function scoreAnswer(prompt: Prompt, raw: string): ScoreResult {
  if (prompt.id === "graph-domains-v2" && !/^\.?[a-z]{2}$/i.test(raw.trim())) {
    return { tier: 0, points: 0, matched: false, canonical: raw.trim() };
  }
  // Punctuation is significant here. Normalization would turn the keyword
  // "import" into __import__ and a method call like "str.upper" into prose.
  if (prompt.match === "callable") {
    const name = raw.trim().replace(/\s*\(\s*\)$/, "").toLowerCase();
    const spec = prompt.answers.find((a) => a.value === name);
    if (!spec) return { tier: 0, points: 0, matched: false, canonical: raw.trim() };
    return { tier: spec.tier, points: TIERS[spec.tier]!.points, matched: true, canonical: spec.value };
  }
  if (prompt.knowledgeVersion && !prompt.match) {
    const answer = catalogAnswer(prompt, raw);
    if (!answer) return { tier: 0, points: 0, matched: false, canonical: raw.trim() };
    const tier = Math.max(0, Math.min(TIERS.length - 1, Math.trunc(answer.tier)));
    return { tier, points: TIERS[tier]!.points, matched: true, canonical: answer.value };
  }
  const matchVariants = prompt.match === "command"
    ? (value: string) => [value.trim().replace(/^:/, "")]
    : prompt.knowledgeVersion ? exactVariants : variants;
  const guesses = matchVariants(raw);
  let best: Prompt["answers"][number] | null = null;
  const identityIndex = prompt.match === "command" ? null : buildIdentityIndex(prompt);
  const matchedAnswers = new Set<number>();

  // Explicit canonical names and authored aliases always win over a derived
  // product suffix. For example, DigitalOcean is a valid company answer even
  // when DigitalOcean App Platform is also listed in the same prompt.
  if (prompt.match !== "command") {
    const exactGuesses = exactVariants(raw);
    const exactMatches = new Set<Prompt["answers"][number]>();
    for (const spec of prompt.answers) {
      const explicit = [spec.value, ...spec.aliases].flatMap(exactVariants);
      if (explicit.some((candidate) => exactGuesses.includes(candidate))) {
        exactMatches.add(spec);
      }
    }
    if (exactMatches.size > 1) return { tier: 0, points: 0, matched: false, canonical: raw.trim() };
    best = [...exactMatches][0] ?? null;
    if (best) {
      const tier = Math.max(0, Math.min(TIERS.length - 1, Math.trunc(best.tier)));
      return { tier, points: TIERS[tier]!.points, matched: true, canonical: best.value };
    }
  }

  if (guesses.length > 0) {
    if (identityIndex) {
      for (const guess of guesses) {
        const owners = identityIndex.get(guess);
        if (owners?.size === 1) owners.forEach((owner) => matchedAnswers.add(owner));
      }
    }
    for (const [index, spec] of prompt.answers.entries()) {
      const candidates = [spec.value, ...spec.aliases].flatMap(matchVariants);
      const directMatch = candidates.some((candidate) => guesses.includes(candidate) &&
        (!identityIndex || identityIndex.get(candidate)?.size === 1));
      const identityMatch = matchedAnswers.has(index);
      if (directMatch || identityMatch) {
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
  if (prompt.id === "graph-domains-v2" || prompt.match === "callable" || prompt.match === "command" || scoreAnswer(prompt, raw).matched) return null;
  const guess = normalizeAnswer(raw).replace(/\s+/g, "");
  const curated = prompt.corrections && Object.hasOwn(prompt.corrections, guess)
    ? prompt.corrections[guess]
    : undefined;
  if (curated && scoreAnswer(prompt, curated).matched) return curated;
  // A recognized but ineligible company/product isn't a typo of a valid one.
  if (prompt.knowledgeVersion && isKnownEntityName(raw)) return null;

  // Numeric and punctuation-sensitive names still require an exact answer or alias.
  // Four-letter product names are common in this bank (Jira, Zoom, etc.).
  // Keep the short-input guard for three characters and below, but allow a
  // single typo in a four-letter name to surface the confirmation prompt.
  if (guess.length < 3 || guess.length > 100 || /[+#\d]/.test(guess)) return null;
  const closeMatches = new Set<string>();
  const longerMatches = new Set<string>();
  const identityIndex = prompt.match === "command" ? null : buildIdentityIndex(prompt);
  for (const spec of prompt.answers) {
    for (const [index, name] of [spec.value, ...spec.aliases].entries()) {
      const candidates = (prompt.knowledgeVersion ? exactVariants(name) : index === 0 ? identityVariants(name) : variants(name))
        .map((candidate) => candidate.replace(/\s+/g, ""));
      for (const candidate of candidates) {
        if (candidate.length < 3 || /[+#\d]/.test(candidate)) continue;
        const owners = identityIndex?.get(candidate);
        if (owners && owners.size > 1) continue;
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
