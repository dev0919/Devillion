import { graphPrompts } from "./graph-v2";
import { graphPrompts as archivedGraph } from "./graph-v1";
import { monthPrompts, retiredCharts } from "./month";
import type { Prompt } from "./types";
import { programming } from "./programming";
import { internet } from "./internet";
import { hardware } from "./hardware";
import { ai } from "./ai";
import { startups } from "./startups";
import { security } from "./security";
import { culture } from "./culture";
import { practical } from "./practical";
import { a } from "./types";
import { cultureExpansions } from "./culture-expansions";
import { aiBank } from "./sets/ai";
import { hardwareBank } from "./sets/hardware";
import { internetBank } from "./sets/internet";
import { programmingBank } from "./sets/programming";
import { securityBank } from "./sets/security";
import { startupBank } from "./sets/startups";
import { expandAuditedPrompt } from "./answer-expansions";
import { archivedPhonePrompts, broadPrompts, historicalBroadPrompts } from "../knowledge";

export { CATEGORIES, type CategoryId, type Prompt, type AnswerSpec } from "./types";

const shortPractical = [
  ["practical-api-client-v1", "Name a tool for testing APIs.", "https://hurl.dev/"],
  ["practical-terminal-v1", "Name a command that lists files.", "https://eza.rocks/"],
  ["practical-database-v1", "Name a database.", "https://duckdb.org/"],
  ["practical-deploy-v1", "Name a static-site hosting service.", "https://neocities.org/"],
  ["practical-video-call-v1", "Name a video calling app.", "https://jitsi.org/jitsi-meet/"],
  ["practical-large-file-v1", "Name a large-file transfer service.", "https://www.swisstransfer.com/"],
  ["practical-monitor-v1", "Name a connector that carries video.", "https://www.displayport.org/"],
  ["practical-backup-v1", "Name an offline backup medium.", "https://www.lto.org/"],
  ["practical-ai-image-v1", "Name an AI image generator.", "https://huggingface.co/black-forest-labs/FLUX.1-dev"],
  ["practical-local-ai-v1", "Name a tool that runs LLMs locally.", "https://jan.ai/"],
  ["practical-passwords-v1", "Name an app that stores passwords.", "https://keepassxc.org/"],
  ["practical-authenticator-v1", "Name an app that generates TOTP codes.", "https://getaegis.app/"],
  ["practical-project-tracker-v1", "Name an issue tracker.", "https://plane.so/"],
  ["practical-payments-v1", "Name an online payments provider.", "https://www.paddle.com/"],
] as const;

const shortPracticalPrompts: Prompt[] = shortPractical.map(([legacyId, text, source]) => {
    const prompt = practical.find(({ id }) => id === legacyId);
    if (!prompt) throw new Error(`Missing legacy prompt: ${legacyId}`);
    return { ...prompt, id: legacyId.replace(/-v1$/, "-v2"), text, source };
});

const newCulturePrompts = culture.map((prompt): Prompt => {
  switch (prompt.id) {
    case "coding-editors-v1":
      return {
        ...prompt,
        id: "coding-editors-v2",
        text: "Name a code editor or IDE with built-in AI.",
        researchSources: ["https://kiro.dev/ide/", "https://cursor.com/", "https://github.com/voideditor/void"],
        answers: [
          a(0, "Cursor"),
          a(1, "Windsurf", "Windsurf Editor"),
          a(1, "Kiro", "Kiro IDE"),
          a(2, "Zed", "Zed Editor"),
          a(2, "Replit"),
          a(3, "Trae", "Trae IDE"),
          a(3, "PearAI", "Pear AI"),
          a(0, "Visual Studio Code", "VS Code", "VSCode"),
          a(2, "JetBrains Junie", "Junie", "IntelliJ IDEA", "IntelliJ"),
          a(3, "Positron"),
          a(3, "Android Studio"),
          a(4, "Theia IDE", "Eclipse Theia"),
          a(5, "Void", "Void Editor"),
        ],
      };
    case "shop-platforms-v1":
      return {
        ...prompt,
        id: "shop-platforms-v2",
        text: "Name a platform where businesses can sell products online.",
        researchSources: [
          "https://www.ebay.com/help/selling/selling-tools/ebay-stores?id=4092",
          "https://m.snapdeal.com/helpcenter/Seller_Support/I_want_to_sell_my_items_on_Snapdeal",
          "https://seller.flipkart.com/sell-online",
          "https://supplier.meesho.com/",
          "https://saleor.io/",
        ],
        answers: [
          a(0, "Shopify"),
          a(1, "eBay", "eBay Stores", "eBay Store"),
          a(1, "Etsy", "Etsy Shop"),
          a(1, "Amazon Storefront", "Amazon Stores", "Amazon"),
          a(2, "WooCommerce"),
          a(2, "Wix"),
          a(2, "Squarespace"),
          a(2, "Flipkart", "Flipkart Seller"),
          a(2, "Meesho", "Meesho Supplier"),
          a(2, "Shopee"),
          a(3, "Snapdeal", "Snapdeal Seller"),
          a(3, "Lazada"),
          a(3, "BigCommerce"),
          a(3, "Magento", "Adobe Commerce"),
          a(3, "Square Online"),
          a(4, "PrestaShop"),
          a(4, "Big Cartel"),
          a(4, "Ecwid"),
          a(4, "Mercado Libre", "MercadoLibre"),
          a(5, "Saleor"),
        ],
      };
    default: {
      const extra = cultureExpansions[prompt.id];
      if (!extra) return prompt;
      return {
        ...prompt,
        id: prompt.id.replace(/-v1$/, "-v2"),
        answers: [...prompt.answers, ...extra],
        corrections: prompt.id === "format-code-v1" ? { pretty: "Prettier" } : prompt.corrections,
      };
    }
  }
});

const retiredFromDaily = new Set(["security-keys-v1", "keyboard-layouts-v1", "mfa-v1"]);
const specialistPrompts: Prompt[] = [
  ...shortPracticalPrompts,
  ...newCulturePrompts.filter((prompt) => !retiredFromDaily.has(prompt.id)),
  ...programmingBank,
  ...internetBank,
  ...hardwareBank,
  ...aiBank,
  ...startupBank,
  ...securityBank,
].map(expandAuditedPrompt);


export const PROMPTS: Prompt[] = [...broadPrompts, ...monthPrompts, ...graphPrompts, ...specialistPrompts];

// The daily dive is made of concrete names players can reasonably type:
// products, services, companies, people, commands, and physical devices.
// Abstract taxonomy questions (algorithms, protocols, standards, formats,
// architectures, and similar concepts) stay available for historical prompt
// lookup, but never enter the daily game.
const packOnlyFromDaily = new Set([
  "enshittification-v2",
  "browser-engines-v2",
  "cpu-architectures-v2",
  "model-weights-v2",
  "diffusion-models-v2",
  "speech-to-text-v2",
  "ai-benchmarks-v2",
  "web-security-headers-v2",
  "hashing-v2",
  "programming-repl-2026-v1",
  "programming-css-framework-2026-v1",
  "programming-desktop-framework-2026-v1",
  "retro-storage-v2",
  "internet-dns-records-2026-v1",
  "internet-http-4xx-2026-v1",
  "internet-http-methods-2026-v1",
  "internet-network-protocol-2026-v1",
  "internet-web-before-2000-2026-v1",
  "internet-browser-cache-2026-v1",
  "internet-color-formats-2026-v1",
  "internet-non-english-wiki-2026-v1",
  "internet-redirection-2026-v1",
  "internet-web-streaming-2026-v1",
  "internet-domain-tld-2026-v1",
  "ai-attention-variants-2026-v1",
  "ai-embeddings-2026-v1",
  "ai-papers-pre-transformer-2026-v1",
  "ai-training-optimizers-2026-v1",
  "ai-weights-smaller-2026-v1",
  "ai-vision-2026-v1",
  "ai-object-detection-2026-v1",
  "ai-image-datasets-2026-v1",
  "ai-rl-2026-v1",
  "ai-tokenization-2026-v1",
  "ai-benchmark-code-2026-v1",
  "ai-compute-formats-2026-v1",
  "ai-agent-framework-2026-v1",
  "ai-ml-framework-2026-v1",
  "ai-open-audio-2026-v1",
  "programming-compiled-2026-v1",
  "programming-jvm-2026-v1",
  "programming-functional-2026-v1",
  "programming-query-language-2026-v1",
  "programming-sort-2026-v1",
  "programming-graph-2026-v1",
  "programming-data-structures-2026-v1",
  "programming-serialization-2026-v1",
  "programming-pre-web-language-2026-v1",
  "programming-experimental-language-2026-v1",
  "hardware-chip-families-2026-v1",
  "hardware-memory-2026-v1",
  "hardware-cpu-2026-v1",
  "hardware-display-tech-2026-v1",
  "hardware-laptop-input-2026-v1",
  "hardware-net-types-2026-v1",
  "hardware-printed-output-2026-v1",
  "hardware-connector-ports-2026-v1",
  "hardware-primary-batteries-2026-v1",
  "hardware-computer-mouse-2026-v1",
  "hardware-video-media-2026-v1",
  "hardware-game-media-2026-v1",
  "hardware-gpus-2026-v1",
  "hardware-storage-connectors-2026-v1",
  "security-signature-2026-v1",
  "security-mfa-protocol-2026-v1",
  "security-identity-protocols-2026-v1",
  "security-hash-functions-2026-v1",
  "security-symmetric-cipher-2026-v1",
  "security-key-exchange-2026-v1",
  "security-vpn-tech-2026-v1",
  "security-account-options-2026-v1",
  "security-password-less-2026-v1",
  "security-encrypted-transit-2026-v1",
  "security-email-auth-2026-v1",
  "security-license-open-2026-v1",
  "security-browser-flags-2026-v1",
  "security-android-perms-2026-v1",
  "security-usb-protection-2026-v1",
  "security-security-standards-2026-v1",
  "security-authenticator-spec-2026-v1",
  "security-lock-screen-2026-v1",
  "startups-fundraising-terms-2026-v1",
]);

// The bank contains useful hard-pack material, but the daily dive should be
// answerable from a readable premise rather than rewarding specialist study.
// These IDs are intentionally explicit so the daily pool can be audited and
// the question-bank page can explain every exclusion.
export const DAILY_PACK_REASONS: Record<string, string> = {
  "programming-pre-git-2026-v1": "historical version-control specialist recall",
  "programming-functional-2026-v1": "programming-paradigm taxonomy",
  "programming-query-language-2026-v1": "query-language taxonomy",
  "programming-sort-2026-v1": "algorithm memorization",
  "programming-graph-2026-v1": "algorithm memorization",
  "programming-data-structures-2026-v1": "data-structure taxonomy",
  "programming-pre-web-language-2026-v1": "historical language catalogue recall",
  "programming-experimental-language-2026-v1": "specialist language catalogue recall",
  "internet-old-web-portals-2026-v1": "obscure web-history recall",
  "internet-archive-web-2026-v1": "service catalogue with a narrow entry point",
  "internet-web-before-2000-2026-v1": "web-technology history taxonomy",
  "internet-dns-records-2026-v1": "protocol taxonomy",
  "internet-http-methods-2026-v1": "protocol taxonomy",
  "internet-network-protocol-2026-v1": "protocol taxonomy",
  "internet-color-formats-2026-v1": "syntax taxonomy",
  "internet-web-streaming-2026-v1": "web-technology taxonomy",
  "hardware-home-80s-2026-v1": "era-specific computer catalogue recall",
  "hardware-memory-2026-v1": "hardware taxonomy",
  "hardware-cpu-2026-v1": "processor taxonomy",
  "hardware-storage-connectors-2026-v1": "hardware taxonomy",
  "hardware-semiconductor-2026-v1": "industry-specialist company taxonomy",
  "hardware-early-ibm-compatible-2026-v1": "era-specific company catalogue recall",
  "hardware-chip-families-2026-v1": "microcontroller taxonomy",
  "hardware-video-media-2026-v1": "format catalogue recall",
  "ai-papers-pre-transformer-2026-v1": "research-history specialist recall",
  "ai-training-optimizers-2026-v1": "machine-learning taxonomy",
  "ai-attention-variants-2026-v1": "machine-learning taxonomy",
  "ai-object-detection-2026-v1": "model taxonomy",
  "ai-rl-2026-v1": "algorithm memorization",
  "ai-tokenization-2026-v1": "machine-learning taxonomy",
  "ai-compute-formats-2026-v1": "format taxonomy",
  "ai-benchmark-code-2026-v1": "benchmark catalogue recall",
  "startups-tech-billionaires-2025-2026-v1": "date-sensitive ranking prompt",
  "startups-paypal-alumni-2026-v1": "founder-network specialist recall",
  "startups-fairchild-2026-v1": "founder-network specialist recall",
  "startups-merchant-2026-v1": "payments-industry specialist prompt",
  "startups-payments-acq-2026-v1": "date and acquisition-history specialist prompt",
  "startups-open-source-venture-2026-v1": "company-history specialist prompt",
  "startups-early-ai-company-2026-v1": "date-sensitive research-history prompt",
};

// These are still addressable in published games and specialist packs.
export const formerDaily = monthPrompts.filter(p =>
  /^month-sales-(ps3|x360|ps4|xone|2600|wiiu|xb)-v1$/.test(p.id));
for (const p of formerDaily) DAILY_PACK_REASONS[p.id] = "Platform sales variants moved to the gaming pack";

for (const id of Object.keys(DAILY_PACK_REASONS)) packOnlyFromDaily.add(id);
for (const prompt of specialistPrompts) {
  packOnlyFromDaily.add(prompt.id);
  DAILY_PACK_REASONS[prompt.id] ??= "replaced in Daily by a broader, deeper-covered question";
}
for (const prompt of PROMPTS) {
  if (prompt.difficulty === "hard" && !DAILY_PACK_REASONS[prompt.id]) {
    DAILY_PACK_REASONS[prompt.id] = "specialist hard-round prompt";
  }
  if (prompt.difficulty === "hard") packOnlyFromDaily.add(prompt.id);
}

export const DAILY_PROMPTS: Prompt[] = PROMPTS.filter(
  (prompt) => !packOnlyFromDaily.has(prompt.id),
);

export type PromptAvailability = "daily" | "pack-only";

export function promptAvailability(prompt: Prompt): PromptAvailability {
  return packOnlyFromDaily.has(prompt.id) ? "pack-only" : "daily";
}

export function promptPackReason(prompt: Prompt): string | null {
  return DAILY_PACK_REASONS[prompt.id] ?? (packOnlyFromDaily.has(prompt.id)
    ? "abstract or taxonomy-heavy prompt"
    : null);
}

// Saved dives and archives retain their original prompt IDs and answer sets.
const allPrompts: Prompt[] = [
  ...PROMPTS,
  ...archivedGraph,
  ...retiredCharts,
  ...historicalBroadPrompts,
  ...archivedPhonePrompts,
  ...culture.filter((legacyPrompt) => !PROMPTS.some(({ id }) => id === legacyPrompt.id)),
  ...practical,
  ...programming,
  ...internet,
  ...hardware,
  ...ai,
  ...startups,
  ...security,
];

const byId = new Map(allPrompts.map((p) => [p.id, p]));

if (byId.size !== allPrompts.length) {
  throw new Error("Duplicate prompt id in the Techillion prompt bank");
}

export function getPrompt(id: string): Prompt {
  const prompt = byId.get(id);
  if (!prompt) throw new Error(`Unknown prompt: ${id}`);
  if (id === "security-keys-v1") {
    return { ...prompt, corrections: { yubico: "YubiKey", yuobi: "YubiKey" } };
  }
  return prompt;
}

export function hasPrompt(id: string): boolean {
  return byId.has(id);
}

export function allPromptIds(): string[] {
  return PROMPTS.map((p) => p.id);
}
