import { playground } from "./playground";
import { discovery } from "./discovery";
import { catalogs } from "./month-data";
import type { Prompt } from "./types";

// Depth estimates use chart position or editorial ordering within this snapshot.
// They are not observed player frequencies.
function materialize({ rows, ...prompt }: (typeof catalogs)[number]): Prompt {
  const answers = rows.map(([value, ...aliases], index) => {
    const position = index / rows.length;
    const tier = [0.07, 0.18, 0.4, 0.66, 0.9].filter((cutoff) => position >= cutoff).length;
    return { value: value!, aliases, tier };
  });
  return { ...prompt, answers, knowledgeVersion: "2026-12-catalog-v1", reference: answers.at(-1)!.value };
}

const retired = (item: (typeof catalogs)[number]) =>
  item.cluster === "ios-games" || item.cluster === "ios-apps";

export const retiredCharts = catalogs.filter(retired).map(materialize);
export const monthPrompts = [
  ...catalogs.filter((item) => !retired(item)).map(materialize),
  ...discovery.map(materialize),
  ...playground.map(materialize),
];
