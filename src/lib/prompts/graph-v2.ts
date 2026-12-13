import { graphPrompts as archived } from "./graph-v1";
import type { Prompt } from "./types";

// Named editorial estimates only. Keep these lists frozen once played.
// The last column is a proposed deep cut for independent review.
export const estimates: Record<string, [string[], string[], string, string]> = {
  india: [
    ["TikTok", "SHAREit"],
    ["WeChat", "UC Browser", "CamScanner", "Shein", "Xender"],
    "DU Cleaner",
    "Utility buried among much more visible social apps",
  ],
  domains: [
    [".in", ".us"],
    [".uk", ".ai", ".io", ".tv", ".co", ".de", ".jp"],
    ".bl",
    "Saint Barthélemy assignment, unlikely to be seen in an everyday URL",
  ],
  retired: [
    ["Skype", "Internet Explorer"],
    ["Windows Phone", "Zune", "Cortana", "MSN Messenger", "Microsoft Kinect"],
    "CodePlex",
    "Discontinued developer hosting service with a specialist audience",
  ],
  rename: [
    ["Zepto", "Twitch"],
    ["Gusto", "Scale AI", "Brex", "Deel", "Clear"],
    "National Finance Olympiad",
    "Narrow education audience compared with consumer platforms",
  ],
  vision: [
    ["LLaVA", "Gemma 3"],
    ["llama4", "llama3.2-vision", "qwen3-vl", "moondream"],
    "inkling-2-mini",
    "Specific small model outside the headline model families",
  ],
  gear: [
    ["Apple", "Samsung"],
    ["Google", "Sony", "Xiaomi", "OnePlus", "Huawei", "Motorola", "Nokia"],
    "Lanix",
    "Regional brand with limited exposure in India",
  ],
  rivals: [
    ["Grand Theft Auto V", "Minecraft"],
    [
      "FIFA 16",
      "Grand Theft Auto IV",
      "Call of Duty: Black Ops II",
      "Red Dead Redemption",
      "The Elder Scrolls V: Skyrim",
    ],
    "NBA 2K17",
    "Requires recalling a particular annual basketball release",
  ],
};

export const graphPrompts: Prompt[] = archived.map((p) => {
  const [, key] = p.id.split("-");
  const [obvious, familiar, reference] = estimates[key!]!;
  return {
    ...p,
    id: p.id.replace(/v1$/, "v2"),
    knowledgeVersion: "2026-12-graph-v2",
    corrections: undefined,
    reference,
    answers: p.answers.map((a) => ({
      ...a,
      tier: obvious.includes(a.value)
        ? 0
        : familiar.includes(a.value)
          ? 1
          : a.value === reference
            ? 5
            : 2,
    })),
  };
});
