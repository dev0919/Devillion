import {hardware} from "./network.mjs";
// Select facts, never social mentions. Prompt wording and familiarity anchors
// are editorial. The answer sets themselves are graph traversals.
export const rules = [
  ["india","internet","Which app did India block in June 2020?",
    "The 59 apps in the 29 June announcement. Later blocks, including PUBG Mobile, are separate.",
    ["blocked-in-june"],1,"TikTok|SHAREit|WeChat|UC Browser|CamScanner|Shein|Xender|Club Factory|Weibo"],
  ["domains","internet","Which two-letter web ending belongs to a country or territory?",
    "Type a two-letter country-code domain, with or without the dot. Includes special IANA assignments.",
    ["country-domain"],1,".in|.uk|.us|.ai|.io|.tv|.co|.de|.jp|.ca|.au|.fr|.me|.it"],
  ["retired","startups","What did Microsoft pull the plug on?",
    "A device, app or service in the Killed by Microsoft snapshot. A specific retired edition counts even if its successor lives on.",
    ["retired-by-microsoft"],1,"Skype|Internet Explorer|Windows Phone|Zune|Cortana|MSN Messenger|Microsoft Kinect|Windows Mobile|Encarta|Microsoft Bob|Windows Media Center"],
  ["rename","startups","Which YC startup went by another name?",
    "Either name counts. Limited to the YC directory’s India or Top Company groups with a distinct former name on file.",
    ["previous-name","yc-india","yc-top"],2,"Zepto|Twitch|Gusto|Scale AI|Brex|Deel|Clear|Khatabook|Cashfree Payments|Faire|Drivezy"],
  ["vision","ai","Which AI model could you show a screenshot?",
    "Use a model slug tagged Vision in the Ollama library snapshot. Cloud and local models count.",
    ["accepts-images"],1,"llava|gemma3|llama4|llama3.2-vision|qwen3-vl|gemma4|moondream|qwen2.5vl"],
  ["gear","hardware","Which brand could sell you a phone and another gadget?",
    "A phone brand also listed for computers, headphones, cameras, SSDs, monitors, watches, printers or routers. Past models count.",
    hardware,2,"Apple|Samsung|Google|Sony|Xiaomi|OnePlus|Huawei|Motorola|Nokia|Oppo|Realme"],
  ["rivals","hardware","Which game was a hit on both PlayStation and Xbox?",
    "In the 2016 sales snapshot, 2M on PS3 or 1M on PS4, plus 2M on Xbox 360 or 500k on Xbox One. Same title, any generation.",
    ["ps3","ps4","x360","xone"].map(x=>"month-sales-"+x+"-v1"),2,
    "Grand Theft Auto V|Minecraft|FIFA 16|Grand Theft Auto IV|Call of Duty: Black Ops II|Red Dead Redemption|FIFA 14|Battlefield 3|The Elder Scrolls V: Skyrim"]
];

export function eligible(slug,rels,min,edges) {
  const hits=rels.map(r=>edges.has(r));
  if (slug==="gear" || slug==="rename") return hits[0] && hits.slice(1).some(Boolean);
  if (slug==="rivals") return (hits[0]||hits[1]) && (hits[2]||hits[3]);
  return hits.filter(Boolean).length>=min;
}
