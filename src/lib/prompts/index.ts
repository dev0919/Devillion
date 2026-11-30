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
export const PROMPTS: Prompt[] = [
  ...shortPracticalPrompts,
  ...newCulturePrompts.filter((prompt) => !retiredFromDaily.has(prompt.id)),
  ...programmingBank,
  ...internetBank,
  ...hardwareBank,
  ...aiBank,
  ...startupBank,
  ...securityBank,
].map(expandAuditedPrompt);

// Keep specialist taxonomy available for unlimited/archive play while the
// daily dive stays readable and story-led. These prompts remain fully active
// in the bank and continue to receive answer coverage audits.
const packOnlyFromDaily = new Set([
  "internet-dns-records-2026-v1",
  "ai-attention-variants-2026-v1",
  "hardware-chip-families-2026-v1",
  "security-signature-2026-v1",
]);
export const DAILY_PROMPTS: Prompt[] = PROMPTS.filter(
  (prompt) => !packOnlyFromDaily.has(prompt.id),
);

// Saved dives and archives retain their original prompt IDs and answer sets.
const allPrompts: Prompt[] = [
  ...PROMPTS,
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
