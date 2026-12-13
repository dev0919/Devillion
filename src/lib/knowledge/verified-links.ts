import type { QuestionDefinition } from "./types";

// Candidates from the graph's missing-link report, checked against primary
// sources. Evidence changes the new edition only, never a published answer set.
const handsets = {
  razer: [{
    source: "https://www.razer.com/newsroom/press-releases/razer-announces-the-razer-phone-2",
    basis: "Razer announced the Razer Phone 2 as its second gaming smartphone.",
    reviewedAt: "2026-12-12",
  }],
  nec: [{
    source: "https://www.nec.com/en/global/sustainability/report/pdf/CSR-all2006.pdf#page=34",
    basis: "NEC documents its production of mobile handsets using bio-plastic.",
    reviewedAt: "2026-12-12",
  }],
};

export function withVerifiedLinks(q: QuestionDefinition): QuestionDefinition {
  if (q.id !== "phone-brands") return q;
  const [surface, shallow, middle, deep, deeper, bottom] = q.tiers;
  return {
    ...q, tiers: [surface, shallow, middle, deep + ";Razer", deeper + ";NEC", bottom],
    version: "2026-12-review-v2",
    evidence: { ...q.evidence, ...handsets },
    sources: [...q.sources, ...Object.values(handsets).flat().map(e => e.source)],
  };
}
