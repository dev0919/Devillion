import type { Prompt } from "./types";
import { a } from "./types";

// Candidates independently probed during the bank audit and verified against each prompt wording.
export const auditExpansions: Record<string, string[]> = {
  "ai-accelerators-2026-v1": ["Nvidia B200", "Nvidia H200", "Google TPU v5e", "Apple Neural Engine"],
  "ai-agent-framework-2026-v1": ["Google Agent Development Kit", "Agno", "Microsoft Agent Framework", "Vercel AI SDK"],
  "ai-ai-agents-cli-2026-v1": ["Amazon Q CLI", "Copilot CLI", "Qwen Code", "Continue CLI"],
  "ai-ai-dev-eval-2026-v1": ["LM Evaluation Harness", "Braintrust", "Langfuse"],
  "ai-ai-search-2026-v1": ["Google AI Mode", "Copilot", "Brave Search", "Kagi", "DuckDuckGo Search Assist", "Felo"],
  "ai-annotating-2026-v1": ["LabelImg", "Makesense.ai"],
  "ai-array-libraries-2026-v1": ["Matlab", "NumSharp", "TensorFlow.js", "Arraymancer"],
  "ai-attention-variants-2026-v1": ["causal attention", "scaled dot product attention"],
  "ai-audiomodel-2026-v1": ["Mubert", "AIVA", "ACE-Step"],
  "ai-benchmark-code-2026-v1": ["SWE-bench Verified", "HumanEval+", "CodeXGLUE", "Terminal-Bench"],
  "ai-benchmarks-v2": ["MMLU-Pro", "GPQA Diamond", "BIG-bench Hard"],
  "ai-chat-2026-v1": ["Bing Chat", "Character.AI", "YouChat"],
  "ai-compute-formats-2026-v1": ["GGML", "Pickle", "NPZ", "TensorFlow checkpoint"],
  "ai-embeddings-2026-v1": ["OpenAI text-embedding-3-small", "Cohere Embed", "Voyage AI Embeddings"],
  "ai-gpu-cloud-2026-v1": ["Azure", "Lambda Labs", "Oracle Cloud", "OVHcloud", "Scaleway", "Nebius", "Fluidstack"],
  "ai-image-datasets-2026-v1": ["CIFAR-100", "CUB-200", "FER2013", "SVHN", "ADE20K"],
  "ai-llm-company-2026-v1": ["Nvidia", "Amazon", "IBM", "Naver"],
  "ai-ml-framework-2026-v1": ["Flax", "PyTorch Lightning", "fastai", "tinygrad", "Burn", "DL4J"],
  "ai-object-detection-2026-v1": ["R-CNN", "Fast R-CNN", "Viola Jones", "YOLOX"],
  "ai-open-audio-2026-v1": ["Chatterbox", "Fish Speech", "OpenVoice"],
  "ai-papers-pre-transformer-2026-v1": ["ImageNet Large Scale Visual Recognition Challenge", "A Neural Probabilistic Language Model"],
  "ai-rl-2026-v1": ["Monte Carlo control", "Expected SARSA", "Double DQN", "Rainbow"],
  "ai-serve-ai-2026-v1": ["Triton", "Ray Serve", "FastAPI", "MLX LM Server", "LM Studio"],
  "ai-tokenization-2026-v1": ["byte-level BPE", "whitespace tokenizer", "Morfessor"],
  "ai-training-optimizers-2026-v1": ["L-BFGS", "Rprop", "AdaBelief"],
  "ai-vector-database-2026-v1": ["OpenSearch", "Azure AI Search", "BigQuery"],
  "ai-video-2026-v1": ["Wan 2.1", "Dream Machine", "Adobe Firefly Video"],
  "ai-vision-2026-v1": ["Inception v3", "ShuffleNet", "LeNet", "Xception"],
  "ai-weights-smaller-2026-v1": ["sparsity", "FP16 conversion"],
  "browser-engines-v2": ["AppleWebKit"],
  "coding-editors-v2": ["Xcode", "Antigravity", "Visual Studio", "Xcode 26"],
  "cpu-architectures-v2": ["AMD64", "Z80", "6502"],
  "dead-google-v2": ["Hangouts", "Google Jamboard"],
  "diffusion-models-v2": ["SDXL", "FLUX", "Kandinsky", "Pony Diffusion"],
  "enshittification-v2": ["Matrix"],
  "file-drop-v2": ["Nearby Share", "Syncthing"],
  "format-code-v2": ["VS Code", "PHP CS Fixer", "Dart format"],
  "git-forges-v2": ["GitHub Enterprise Server"],
  "git-undo-v2": ["git reset --hard"],
  "github-alternatives-v2": ["Bitbucket Server"],
  "hardware-before-smartphones-2026-v1": ["PDA", "discman", "MiniDisc player", "portable radio"],
  "hardware-chip-families-2026-v1": ["RP2350", "AVR32", "Renesas RA", "NXP Kinetis"],
  "hardware-computer-mouse-2026-v1": ["Wacom tablet", "touch mouse", "head tracking mouse"],
  "hardware-connector-ports-2026-v1": ["AirPlay", "Ravenna", "AVB"],
  "hardware-controllers-2026-v1": ["voice control", "eye tracking", "VR motion controller"],
  "hardware-cpu-2026-v1": ["6502", "Z80", "AVR"],
  "hardware-display-tech-2026-v1": ["IPS", "VA", "TN", "AMOLED", "P-OLED"],
  "hardware-early-ibm-compatible-2026-v1": ["Gateway 2000", "Hyundai", "Packard Bell"],
  "hardware-game-media-2026-v1": ["cartridge", "GameCube disc", "Famicom Disk Card"],
  "hardware-gpus-2026-v1": ["S3", "VideoLogic", "Rendition", "Cirrus Logic", "Tseng Labs"],
  "hardware-home-80s-2026-v1": ["Acorn Electron", "Commodore VIC-20", "Commodore 128", "Apple IIe", "IBM PCjr", "ZX81"],
  "hardware-laptop-input-2026-v1": ["temperature sensor", "depth sensor", "ambient light"],
  "hardware-memory-2026-v1": ["DDR5", "DDR4", "GDDR6", "LPDDR5", "ECC RAM", "nonvolatile RAM", "SGRAM"],
  "hardware-music-player-2026-v1": ["Cowon", "Rio", "iriver", "Fiio", "Diamond Rio", "Microsoft Zune HD"],
  "hardware-net-types-2026-v1": ["Wi-Fi Direct", "Wireless HDMI"],
  "hardware-pc-connector-2026-v1": ["3.5mm audio jack", "eSATA", "USB-C", "Optical audio"],
  "hardware-phone-os-2026-v1": ["Palm OS", "Windows Mobile", "Tizen", "Bada", "Series 40", "Nokia Asha"],
  "hardware-portable-console-2026-v1": ["Neo Geo Pocket Color", "N-Gage", "Game.com", "PocketStation"],
  "hardware-pre-playstation-2026-v1": ["Genesis", "Atari Jaguar", "3DO", "Philips CD-i", "Sega CD", "Atari 5200"],
  "hardware-primary-batteries-2026-v1": ["lithium polymer", "nmc", "zinc chloride", "nickel zinc"],
  "hardware-printed-output-2026-v1": ["line matrix", "LED printing", "xerography"],
  "hardware-raspberry-competitors-2026-v1": ["BeagleBone", "Arduino Nano", "ESP8266", "Seeed XIAO", "ESP32-S3", "M5Stack"],
  "hardware-robot-computers-2026-v1": ["Kawasaki", "Epson", "Omron", "Doosan Robotics", "Techman Robot", "Adept"],
  "hardware-semiconductor-2026-v1": ["Renesas", "NXP", "STMicroelectronics", "Infineon", "Onsemi", "Rohm"],
  "hardware-server-rack-2026-v1": ["switch", "KVM", "Rack shelf", "Blanking panel", "Cable manager", "Fiber patch panel"],
  "hardware-storage-before-usb-2026-v1": ["MO disc", "SyQuest", "MiniDisc Data"],
  "hardware-storage-connectors-2026-v1": ["M.2", "U.2", "CompactFlash", "ATA", "MFM"],
  "hardware-video-media-2026-v1": ["Super Video CD", "4K UHD Blu-ray"],
  "hashing-v2": ["SHA-crypt"],
  "heroku-alts-v2": ["DigitalOcean", "Elastic Beanstalk", "Platform.sh"],
  "internet-archive-web-2026-v1": ["archivebox", "WebCite", "NLA Web Archive", "Ghostarchive"],
  "internet-browser-cache-2026-v1": ["favicon", "PDFs", "API responses"],
  "internet-cdn-2026-v1": ["Azure CDN", "Bunny", "StackPath", "CDNetworks", "Alibaba Cloud CDN", "Tencent Cloud CDN"],
  "internet-color-formats-2026-v1": ["currentColor", "color-mix()", "transparent"],
  "internet-discontinued-social-2026-v1": ["Google Plus"],
  "internet-dns-records-2026-v1": ["SPF", "DNSKEY", "DS", "SVCB", "RRSIG"],
  "internet-domain-registrar-2026-v1": ["Hostinger", "AWS Route 53", "OVHcloud"],
  "internet-domain-tld-2026-v1": [".co", ".me", ".eu", ".ly", ".to"],
  "internet-download-tools-2026-v1": ["Fetch", "BSD fetch", "curlie"],
  "internet-email-provider-2026-v1": ["Hotmail", "Yahoo", "Zoho", "AOL Mail", "Yandex Mail", "QQ Mail", "Hey", "Migadu"],
  "internet-forum-software-2026-v1": ["bbPress", "Drupal forum"],
  "internet-git-pages-host-2026-v1": ["Firebase Hosting", "Heroku", "Amplify", "Azure Static Web Apps"],
  "internet-http-4xx-2026-v1": ["402", "406", "407", "411", "412", "413", "414", "415", "416", "417", "421", "423", "424", "425", "428", "431"],
  "internet-http-methods-2026-v1": ["PROPPATCH", "COPY", "MOVE", "UNLOCK", "PURGE"],
  "internet-maps-2026-v1": ["HERE Maps", "OpenRailwayMap", "Mapy.cz", "TomTom Maps", "Sygic Maps"],
  "internet-network-protocol-2026-v1": ["AS2"],
  "internet-non-english-wiki-2026-v1": ["Bengali", "Tamil", "Telugu", "Marathi", "Kannada", "Urdu", "Malayalam", "Gujarati", "Punjabi", "Persian", "Korean", "Vietnamese", "Turkish", "Indonesian", "Portuguese", "Russian"],
  "internet-old-web-portals-2026-v1": ["WebCrawler", "CompuServe", "AltaVista", "HotBot"],
  "internet-personal-web-90s-2026-v1": ["TheGlobe.com"],
  "internet-pre-google-2026-v1": ["Netscape Search", "W3Catalog"],
  "internet-pre-slack-2026-v1": ["WhatsApp", "Telegram", "WeChat", "BBM", "Viber", "Kik"],
  "internet-redirection-2026-v1": ["HTTP 301", "302 redirect", "location.href", "form submit", "anchor link", "location.replace", "React Router"],
  "internet-rss-publish-2026-v1": ["Jekyll", "Hugo", "RSSHub", "GitHub", "Vimeo"],
  "internet-video-platform-2026-v1": ["Facebook", "Instagram", "Snapchat", "LinkedIn"],
  "internet-web-before-2000-2026-v1": ["JPEG", "GIF", "VRML"],
  "internet-web-server-2026-v1": ["BusyBox httpd", "Apache Traffic Server", "Cherokee", "H2O"],
  "internet-web-streaming-2026-v1": ["HTTP progressive download", "WebTransport", "MPEG-TS"],
  "internet-wiki-software-2026-v1": ["BookStack", "Outline", "Notion", "GitLab Wiki"],
  "mechanical-keys-v2": ["Cherry MX", "Akko", "Razer", "Logitech"],
  "model-weights-v2": ["Llama 3", "Qwen 2.5", "DeepSeek R1", "Mixtral", "Phi-3", "Kimi K2"],
  "old-messengers-v2": ["MSN"],
  "old-web-v2": ["IE", "Netscape", "Dillo"],
  "personal-sites-v2": ["Squarespace"],
  "practical-ai-image-v2": ["Canva Magic Media"],
  "practical-api-client-v2": ["Powershell Invoke-RestMethod"],
  "practical-database-v2": ["Microsoft Access", "IBM Db2", "D1", "H2", "RocksDB"],
  "practical-deploy-v2": ["Amazon S3", "GitLab Pages", "Azure Static Web Apps"],
  "practical-large-file-v2": ["Filemail"],
  "practical-monitor-v2": ["RCA", "SCART", "S-Video"],
  "practical-passwords-v2": ["Chrome Password Manager", "Microsoft Edge", "RoboForm", "KeePassDX"],
  "practical-payments-v2": ["PhonePe Payment Gateway"],
  "practical-project-tracker-v2": ["MantisBT"],
  "practical-terminal-v2": ["ls -ltr", "Get-ChildItem -Force"],
  "practical-video-call-v2": ["Skype", "Viber", "LINE", "Instagram"],
  "private-messaging-v2": ["Messenger", "Google Messages"],
  "programming-bus-messaging-2026-v1": ["IBM MQ", "Azure Service Bus", "Apache RocketMQ", "Mosquitto", "EMQX"],
  "programming-ci-2026-v1": ["GitLab CI/CD", "Travis", "Azure DevOps", "Bamboo", "GitHub Workflows", "AppVeyor"],
  "programming-compiled-2026-v1": ["C#", "Kotlin", "Java", "Objective-C", "Assembly"],
  "programming-container-runtime-2026-v1": ["Apptainer", "Singularity", "systemd-nspawn", "Bubblewrap"],
  "programming-css-framework-2026-v1": ["UnoCSS", "Tachyons", "W3.CSS", "Semantic UI"],
  "programming-data-structures-2026-v1": ["list", "ordered map", "B+ tree", "red-black tree", "binary search tree"],
  "programming-desktop-framework-2026-v1": ["WinUI", "WPF", ".NET MAUI", "Swing"],
  "programming-experimental-language-2026-v1": ["Rockstar", "Velato", "Unlambda"],
  "programming-file-search-2026-v1": ["Everything", "Spotlight mdfind"],
  "programming-functional-2026-v1": ["Agda", "Idris"],
  "programming-git-gui-2026-v1": ["VS Code", "Git GUI", "Gitg"],
  "programming-graph-2026-v1": ["Uniform-cost search", "Topological traversal"],
  "programming-inspect-process-2026-v1": ["tasklist", "Get-Process"],
  "programming-json-tools-2026-v1": ["JSONata CLI"],
  "programming-jvm-2026-v1": ["BeanShell", "GraalJS"],
  "programming-package-js-2026-v1": ["cnpm", "Yarn Berry"],
  "programming-package-linux-2026-v1": ["Snap", "Flatpak", "dpkg", "RPM"],
  "programming-pre-git-2026-v1": ["RCS", "SCCS", "PVCS", "MKS Source Integrity"],
  "programming-pre-web-language-2026-v1": ["C++", "Logo", "Modula-2", "Scheme", "ABAP"],
  "programming-query-language-2026-v1": ["MQL", "JPQL", "LINQ", "Lucene Query Syntax"],
  "programming-repl-2026-v1": ["Node.js", "PowerShell", "Groovy", "Swift"],
  "programming-serialization-2026-v1": ["Parquet", "Pickle", "Thrift", "Ion", "ORC"],
  "programming-shell-2026-v1": ["cmd.exe", "tcsh", "ash"],
  "programming-sort-2026-v1": ["topological sort", "bucket sort", "introsort", "bogosort"],
  "programming-static-generator-2026-v1": ["Docusaurus", "VitePress", "Hexo", "Nuxt"],
  "programming-terminal-emulator-2026-v1": ["PuTTY", "xterm", "Ghostty"],
  "programming-tests-2026-v1": ["WebDriver", "Nightwatch", "Capybara", "Robot Framework"],
  "programming-text-search-2026-v1": ["PowerShell Select-String"],
  "quit-vim-v1": [":qa!", ":wq!", ":qall!"],
  "retro-storage-v2": ["Floppy", "Zip", "Jaz", "QIC tape"],
  "rss-readers-v2": ["NewsBlur", "Thunderbird", "Feeder"],
  "security-account-options-2026-v1": ["sign out other devices", "revoke tokens", "rotate passwords", "change recovery questions", "enable passkeys", "check forwarding rules"],
  "security-android-perms-2026-v1": ["Files and Media", "Phone", "SMS", "Call logs", "Accessibility", "Motion"],
  "security-app-secrets-2026-v1": ["AWS Parameter Store", "GitHub Actions secrets", "Docker Secrets"],
  "security-authenticator-spec-2026-v1": ["X.509", "WebAuthn", "access token", "OAuth bearer token", "refresh token", "client certificate"],
  "security-block-tracker-2026-v1": ["uBlock Origin Lite", "Firefox Enhanced Tracking Protection", "1Blocker"],
  "security-cert-authority-2026-v1": ["ZeroSSL", "ISRG", "TrustAsia", "Actalis"],
  "security-encrypted-transit-2026-v1": ["WPA3", "SMB encryption", "FTPS"],
  "security-encryption-apps-2026-v1": ["AxCrypt", "TrueCrypt", "EFS", "WinRAR"],
  "security-enterprise-id-2026-v1": ["Entra", "Azure Active Directory", "PingFederate", "AD FS", "WorkOS"],
  "security-hash-functions-2026-v1": ["SHA224", "SHA384", "BLAKE2b", "SHAKE128", "Skein", "Keccak"],
  "security-identity-protocols-2026-v1": ["SAML2", "OpenID 2"],
  "security-key-exchange-2026-v1": ["FFDHE", "X25519MLKEM768"],
  "security-license-open-2026-v1": ["MPL", "Unlicense", "CC0", "EUPL", "WTFPL", "Python Software Foundation License"],
  "security-lock-screen-2026-v1": ["iris scan"],
  "security-mfa-protocol-2026-v1": ["SMS", "OTP", "push notification", "hardware token", "backup code"],
  "security-passkey-managers-2026-v1": ["Samsung Pass", "Windows Hello"],
  "security-password-less-2026-v1": ["biometrics", "SAML SSO", "Windows Hello", "fingerprint", "Face ID"],
  "security-privacy-browsers-2026-v1": ["Edge", "Mullvad", "DuckDuckGo", "Firefox Focus", "Orion"],
  "security-private-dns-2026-v1": ["Google DNS", "DNS0.eu", "Yandex DNS", "OpenNIC", "Alternate DNS"],
  "security-secure-backup-2026-v1": ["rclone crypt", "Amanda", "Déjà Dup"],
  "security-security-standards-2026-v1": ["NIST 800-53", "Cyber Essentials", "NIST 800-171"],
  "security-signature-2026-v1": ["EdDSA", "LMS", "HSS"],
  "security-symmetric-cipher-2026-v1": ["IDEA", "SM4", "XTEA", "RC5"],
  "security-tls-clients-2026-v1": ["keytool", "cfssl", "openssl s_client"],
  "security-usb-protection-2026-v1": ["BitLocker", "FileVault", "LUKS", "device encryption", "disk password"],
  "security-vpn-tech-2026-v1": ["SoftEther", "AnyConnect"],
  "shop-platforms-v2": ["Amazon Seller Central", "TikTok Shop", "Myntra", "JioMart"],
  "speech-to-text-v2": ["wav2vec", "Google Speech-to-Text", "Azure Speech", "Amazon Transcribe"],
  "startups-api-products-2026-v1": ["Clearbit", "Mailgun", "Cloudinary", "Foursquare", "Sentry"],
  "startups-business-intelligence-2026-v1": ["Sigma", "Amazon QuickSight", "Mode Analytics"],
  "startups-cloud-logs-2026-v1": ["Sumo Logic", "Datadog Logs", "Logz.io", "Honeycomb"],
  "startups-company-marketplace-2026-v1": ["Quikr", "Shpock", "Reverb"],
  "startups-crm-2026-v1": ["Monday CRM", "Streak", "Nimble", "Less Annoying CRM"],
  "startups-digital-downloads-2026-v1": ["Bandcamp", "Patreon", "Udemy"],
  "startups-early-ai-company-2026-v1": ["MILA", "MIT CSAIL", "Baidu Research"],
  "startups-email-newsletters-2026-v1": ["Klaviyo", "Mailjet", "Constant Contact"],
  "startups-fairchild-2026-v1": ["Monolithic Memories"],
  "startups-founder-90s-2026-v1": ["Pony Ma"],
  "startups-fundraising-terms-2026-v1": ["anti dilution", "pro rata", "investor information rights", "conversion terms", "check size", "pre-money valuation"],
  "startups-maker-saas-2026-v1": ["WordPress", "Shopify", "Canva Websites", "Notion Sites", "Jimdo", "Odoo Website"],
  "startups-merchant-2026-v1": ["Stripe Managed Payments"],
  "startups-open-data-2026-v1": ["Census Bureau", "Kaggle", "OECD", "UN Data", "WHO", "FiveThirtyEight"],
  "startups-open-source-venture-2026-v1": ["Supabase", "Appwrite", "Mattermost", "Redis", "Couchbase"],
  "startups-pre-2000-companies-2026-v1": ["Ask Jeeves", "AltaVista", "Match.com", "Hotmail"],
  "startups-ride-apps-2026-v1": ["Namma Yatri", "Yango", "Via", "Gett"],
  "startups-startup-home-2026-v1": ["Wyze", "Sonos", "Lutron", "Belkin Wemo"],
  "startups-startup-pivots-2026-v1": ["Nintendo"],
  "startups-team-design-2026-v1": ["Axure", "Adobe Illustrator", "ProtoPie", "Figma Make", "InVision"],
  "startups-tech-billionaires-2025-2026-v1": ["Collison"],
  "startups-video-meets-business-2026-v1": ["Teams", "ON24", "Airmeet", "WebinarJam"],
  "startups-women-founders-2026-v1": ["Ankiti Bose", "Falguni Nayar", "Ruchi Sanghvi", "Katrina Lake"],
  "startups-yc-2026-v1": ["Replit", "Deel", "Brex", "Gusto", "GitLab", "Supabase", "PostHog", "Rippling"],
  "terminal-editors-v2": ["ed", "ne"],
  "tiny-computers-v2": ["RockPro64", "LattePanda"],
  "web-analytics-v2": ["Microsoft Clarity", "Statcounter", "Piwik PRO"],
  "web-security-headers-v2": ["CSP", "HSTS", "COOP", "X-XSS-Protection"],
};

// Players usually type the recognizable brand, not the full product name.
// Add that shorthand when it is both plausible and unique within the prompt:
// Nintendo -> Nintendo Entertainment System, Azure -> Azure DevOps, etc.
// Generic words are deliberately excluded, and ambiguous prefixes are not
// added (for example, "Sega" when a prompt contains several Sega products).
const GENERIC_BRAND_PREFIXES = new Set([
  "a", "an", "the", "one", "my", "our", "your", "this", "that",
  "audio", "cloud", "core", "data", "digital", "game", "home", "image",
  "large", "local", "mobile", "model", "new", "old", "online", "open",
  "portable", "private", "public", "remote", "small", "speech", "stable",
  "super", "text", "video", "visual", "web", "power",
]);

function normalizeExpansion(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9+#]+/g, "").replace(/the/g, "");
}

function brandPrefix(value: string): string | null {
  const words = value.trim().split(/\s+/);
  if (words.length < 2) return null;
  const first = words[0]?.replace(/^[([{]+|[)\]},.;:]+$/g, "");
  if (!first || first.length < 3 || /[^a-zA-Z0-9.+#-]/.test(first)) return null;
  const acronym = /^[A-Z0-9]{3,}$/.test(first);
  const branded = /^[A-Z]/.test(first) || /[A-Z]/.test(first.slice(1));
  if ((!acronym && !branded) || GENERIC_BRAND_PREFIXES.has(first.toLowerCase())) return null;
  return first;
}

function expandUniqueBrandPrefixes(prompt: Prompt): Prompt {
  const proposals = new Map<string, Set<number>>();
  prompt.answers.forEach((answer, index) => {
    for (const name of [answer.value, ...answer.aliases]) {
      const proposal = brandPrefix(name);
      if (!proposal) continue;
      const key = normalizeExpansion(proposal);
      const owners = proposals.get(key) ?? new Set<number>();
      owners.add(index);
      proposals.set(key, owners);
    }
  });
  const existingOwners = new Map<string, Set<number>>();
  prompt.answers.forEach((answer, index) => {
    for (const name of [answer.value, ...answer.aliases]) {
      const key = normalizeExpansion(name);
      const owners = existingOwners.get(key) ?? new Set<number>();
      owners.add(index);
      existingOwners.set(key, owners);
    }
  });

  const answers = prompt.answers.map((answer, index) => {
    const additions = [...proposals.entries()]
      .filter(([, owners]) => owners.size === 1 && owners.has(index))
      .filter(([key]) => {
        const owners = existingOwners.get(key);
        return !owners;
      })
      .map(([key]) => {
        for (const name of [answer.value, ...answer.aliases]) {
          const proposal = brandPrefix(name);
          if (proposal && normalizeExpansion(proposal) === key) return proposal;
        }
        return key;
      });
    if (!additions.length) return answer;
    const aliases = [...answer.aliases];
    const existing = new Set(aliases.map(normalizeExpansion));
    additions.forEach((alias) => {
      if (!existing.has(normalizeExpansion(alias))) {
        aliases.push(alias);
        existing.add(normalizeExpansion(alias));
      }
    });
    return { ...answer, aliases };
  });
  return { ...prompt, answers };
}

export function expandAuditedPrompt(prompt: Prompt): Prompt {
  const extras = auditExpansions[prompt.id];
  const normalize = normalizeExpansion;
  const existing = new Set(prompt.answers.flatMap((answer) => [answer.value, ...answer.aliases].map(normalize)));
  const additions = (extras ?? []).filter((value) => {
    const key = normalize(value);
    if (!key || existing.has(key)) return false;
    existing.add(key);
    return true;
  }).map((value) => a(1, value));
  const expanded = additions.length ? { ...prompt, answers: [...prompt.answers, ...additions] } : prompt;
  return expandUniqueBrandPrefixes(expanded);
}
