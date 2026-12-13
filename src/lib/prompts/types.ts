export type AnswerSpec = {
  entityId?: string;
  /** Canonical spelling shown in reveals. */
  value: string;
  /** 0 = Surface (obvious), 5 = Techillion (one in a techillion). */
  tier: number;
  aliases: string[];
};

export type Prompt = {
  id: string;
  category: CategoryId;
  text: string;
  difficulty?: "hard";
  cluster?: string;
  boundary?: string;
  knowledgeVersion?: string;
  /** The rare exemplar shown after the round. */
  reference: string;
  source?: string;
  researchSources?: readonly string[];
  /** Related names that require confirmation before scoring. */
  corrections?: Readonly<Record<string, string>>;
  match?: "command" | "callable";
  answers: AnswerSpec[];
};

export const CATEGORIES = {
  programming: "Programming",
  internet: "Internet & Apps",
  hardware: "Hardware",
  ai: "Artificial Intelligence",
  startups: "Products & Companies",
  security: "Security",
} as const;

export type CategoryId = keyof typeof CATEGORIES;

/** Build an answer: a(tier, canonical, ...aliases) */
export function a(tier: number, ...values: string[]): AnswerSpec {
  const [value, ...aliases] = values;
  if (!value) throw new Error("Answer needs a value");
  return { value, tier, aliases };
}
