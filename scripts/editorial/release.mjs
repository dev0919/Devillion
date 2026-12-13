import { createHash } from "node:crypto";
import { load } from "../test-runtime.mjs";
export const { DAILY_PROMPTS: bank } = load("src/lib/prompts/index.ts");
export const { graphPrompts: frozenGraph, estimates } = load(
  "src/lib/prompts/graph-v2.ts",
);
export const { scoreAnswer } = load("src/lib/scoring.ts");
export const digest = (p) =>
  createHash("sha256").update(JSON.stringify(p)).digest("hex");
// The YC shortlist required directory knowledge. Keep the edition for replay only in this pilot.
const viral = bank.find(p => p.id === "month-viral-v1");
if (!viral) throw new Error("Missing pilot viral edition");
export const pilot = frozenGraph.map(p => p.id === "graph-rename-v2" ? viral : p);
export const controls = bank.filter((p) => p.cluster === "playground");

export function assess(p, observations = [], review = {}, issues = 0) {
  const reasons = [];
  const hash = digest(p);
  const evidence = observations.filter((o) => o.hash === hash);
  const unique = [...new Map(evidence.map((o) => [o.session, o])).values()];
  const understood = unique.filter(
    (o) => review.rules?.[o.session] === true,
  ).length;
  const quick = unique.filter(
    (o) =>
      new Set(
        o.guesses
          .filter((a) => a.ms <= 10000 && a.matched)
          .map((a) => a.canonical),
      ).size >= 2,
  ).length;
  if (unique.length < 10) reasons.push("Need 10 independent sessions");
  if (understood < Math.ceil(unique.length * 0.8))
    reasons.push("Under 80% understood");
  if (quick < Math.ceil(unique.length * 0.7))
    reasons.push("Under 70% found two in ten seconds");
  if (!p.boundary || !p.researchSources?.length || p.answers.length < 30)
    reasons.push("Missing rule, sources or coverage");
  if (Object.keys(p.corrections ?? {}).length)
    reasons.push("Related-answer hints enabled");
  if (
    p.answers.some(
      (a) =>
        ![0, 1, 2, 3, 4, 5].includes(a.tier) ||
        [a.value, ...a.aliases].some(
          (v) =>
            scoreAnswer(p, v).canonical !== a.value ||
            !scoreAnswer(p, v).matched,
        ),
    )
  )
    reasons.push("Invalid tier or ambiguous alias");
  if (!p.answers.some((a) => a.value === p.reference))
    reasons.push("Invalid reveal");
  if (
    review.hash !== hash ||
    review.sessions !== digest(unique) ||
    review.issues !== issues
  )
    reasons.push("Current evidence needs review");
  for (const field of [
    "sources",
    "tiers",
    "misses",
    "awards",
    "independent",
    "reviewer",
  ]) {
    if (!review[field]?.trim()) reasons.push("Missing sign-off · " + field);
  }
  if (review.blocked !== false) reasons.push("Unresolved review");
  return {
    hash,
    observed: unique.length,
    understood,
    quick,
    reasons,
    sessions: digest(unique),
    issues,
  };
}
