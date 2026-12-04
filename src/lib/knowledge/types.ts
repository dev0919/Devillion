import type { CategoryId } from "../prompts/types";

export type EntityKind = "software" | "service" | "brand" | "device" | "language";
export type QuestionDefinition = {
  id: string;
  version?: string;
  category: CategoryId;
  cluster: string;
  kind: EntityKind;
  text: string;
  boundary: string;
  sources: readonly string[];
  /** Six explicitly curated familiarity bands, from Surface to Techillion. */
  tiers: readonly [string, string, string, string, string, string];
  /** Related input -> eligible entity. Always requires confirmation. */
  clarifications?: Readonly<Record<string, string>>;
};

export type TechEntity = {
  id: string;
  name: string;
  aliases: string[];
  kinds: EntityKind[];
};

export type EligibilityEdge = {
  entityId: string;
  questionId: string;
  relation: "qualifies-for";
  tier: number;
  sources: readonly string[];
};
