import "server-only";
import { withVerifiedLinks } from "./verified-links";
import type { Prompt } from "../prompts/types";
import { correctedQuestionDefinitions, originalQuestionDefinitions, questionDefinitions } from "./questions";
import { includePdfReaders, revise, rosterDefinitions } from "./review";
import { identityKey } from "./normalize";
import { expansionQuestionDefinitions } from "./expansion";
import type { EligibilityEdge, QuestionDefinition, TechEntity } from "./types";

export const KNOWLEDGE_VERSION = "2026-12-v1";
function compile(definitions: QuestionDefinition[], questionScopedAliases = false) {
const entities = new Map<string, TechEntity>();
const edges: EligibilityEdge[] = [];

// First collect identities globally. Only explicit canonical identity creates a
// node; similar names, manufacturers and products never merge automatically.
for (const question of definitions) {
  const seen = new Set<string>();
  question.tiers.forEach((band, tier) => {
    if (!band.trim()) return;
    for (const entry of band.split(";")) {
      const [name, ...aliases] = entry.split("=").map((value) => value.trim());
      const id = identityKey(name);
      if (!id || seen.has(id)) throw new Error(`Duplicate/empty entity: ${question.id}/${name}`);
      seen.add(id);
      const entity = entities.get(id) ?? { id, name, aliases: [], kinds: [] };
      entity.aliases = [...new Set([...entity.aliases, ...aliases])];
      if (!entity.kinds.includes(question.kind)) entity.kinds.push(question.kind);
      entities.set(id, entity);
      const evidence = question.evidence?.[id] ?? [];
      edges.push({ entityId: id, questionId: question.id, relation: "qualifies-for", tier,
        sources: evidence.length ? [...new Set(evidence.map((item) => item.source))] : question.sources, evidence });
    }
  });
}


// Immutable deployment snapshot. Adding an alias or eligibility edge requires
// a new version before publishing; old question definitions remain available.
const prompts: Prompt[] = definitions.map((question) => {
  const entries = new Map<string, string[]>();
  if (questionScopedAliases) {
    for (const band of question.tiers) {
      for (const entry of band.split(";")) {
        const names = entry.split("=").map((name) => name.trim());
        entries.set(identityKey(names[0]), names);
      }
    }
  }
  const answers = edges.filter((edge) => edge.questionId === question.id).map((edge) => {
    const entity = entities.get(edge.entityId)!;
    const entry = entries.get(entity.id);
    const aliases = entry ? entry.slice(1) : [...entity.aliases];
    // Product "Zip" and Python "zip" share a lookup key but not display spelling.
    const value = question.version?.startsWith("2026-12-review-") && entry ? entry[0] : entity.name;
    return { entityId: entity.id, value, aliases, tier: edge.tier };
  });
  const owners = new Map<string, string>();
  for (const answer of answers) {
    for (const name of [answer.value, ...answer.aliases]) {
      const key = identityKey(name);
      const owner = owners.get(key);
      if (owner && owner !== answer.entityId) throw new Error(`Ambiguous identity: ${question.id}/${name}`);
      owners.set(key, answer.entityId);
    }
  }
  const corrections = Object.fromEntries(Object.entries(question.clarifications ?? {}).map(([input, target]) => {
    const answer = answers.find((answer) => answer.entityId === identityKey(target));
    if (!answer) throw new Error(`Ineligible clarification: ${question.id}/${target}`);
    return [identityKey(input), answer.value];
  }));
  return {
    id: `everyday-${question.id}-${question.version ?? KNOWLEDGE_VERSION}`,
    category: question.category,
    cluster: question.cluster,
    text: question.text,
    boundary: question.boundary,
    knowledgeVersion: question.version ?? KNOWLEDGE_VERSION,
    ...(question.match ? { match: question.match } : {}),
    reference: answers.find((answer) => answer.tier === 5)!.value,
    researchSources: question.sources,
    corrections,
    answers,
  };
});
return { entities: [...entities.values()], edges, prompts };
}

const current = compile(questionDefinitions);
const expansion = compile(expansionQuestionDefinitions, true);
const previous = [...current.prompts, ...expansion.prompts];
const registry = includePdfReaders([
  ...[...questionDefinitions, ...expansionQuestionDefinitions].map((definition, index) => revise(definition, previous[index])),
  ...rosterDefinitions,
]);
const priorPhones = compile(registry.filter(q => q.id === "phone-brands"), true).prompts;
const reviewed = compile(registry.map(withVerifiedLinks), true);
export const TECH_ENTITIES: readonly TechEntity[] = reviewed.entities;
export const ELIGIBILITY_EDGES: readonly EligibilityEdge[] = reviewed.edges;
export const broadPrompts = reviewed.prompts;
// Compile each entire published registry separately: its shared aliases were also
// part of the snapshot. Compiling old and new definitions together mutates history.
export const historicalBroadPrompts = [...new Map([
  ...previous,
  ...compile(originalQuestionDefinitions).prompts,
  ...compile(correctedQuestionDefinitions).prompts,
].map((prompt) => [prompt.id, prompt])).values()]
  .filter((prompt) => !broadPrompts.some((current) => current.id === prompt.id));
const knownNames = new Set(TECH_ENTITIES.flatMap((entity) => [entity.name, ...entity.aliases].map(identityKey)));
export function isKnownEntityName(input: string): boolean { return knownNames.has(identityKey(input)); }

export const archivedPhonePrompts = priorPhones;
