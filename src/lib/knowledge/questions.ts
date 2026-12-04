import type { QuestionDefinition } from "./types";
import { applyCoverageReview } from "./coverage-review";

// Snapshot 2026-12: published eligibility and editorial rarity are immutable.
// Semicolons separate entities; = separates explicitly reviewed alternate names.
// Historical/discontinued products qualify wherever the boundary says so.
export const originalQuestionDefinitions: QuestionDefinition[] = [
  {
    id: "browsers", category: "internet", cluster: "web", kind: "software",
    text: "Name a web browser, past or present.",
    boundary: "A released browser for browsing websites, including mobile and text browsers. Search engines and rendering engines alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_web_browsers"],
    tiers: ["Google Chrome=Chrome;Safari;Mozilla Firefox=Firefox", "Microsoft Edge=Edge;Opera;Brave;Internet Explorer=IE", "Arc;Vivaldi;Chromium;Tor Browser;Samsung Internet;Opera GX;UC Browser", "Zen Browser=Zen;DuckDuckGo Browser;Waterfox;Pale Moon;Netscape Navigator=Netscape;Firefox Focus;Yandex Browser;Amazon Silk=Silk", "LibreWolf;Floorp;Mullvad Browser;Orion;GNOME Web=Epiphany;Konqueror;Midori;Maxthon;Falkon", "Lynx;w3m;Dillo;NetSurf;SeaMonkey;Basilisk;K-Meleon;OmniWeb;iCab;qutebrowser;Mosaic=NCSA Mosaic"],
    clarifications: { google: "Google Chrome", mozilla: "Mozilla Firefox", duckduckgo: "DuckDuckGo Browser", tor: "Tor Browser" },
  },
  {
    id: "search", category: "internet", cluster: "web", kind: "service",
    text: "Name a web search engine, past or present.",
    boundary: "A service for searching the general web, including metasearch. Site-only search and web browsers alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_search_engines"],
    tiers: ["Google Search=Google;Bing=Microsoft Bing", "DuckDuckGo;Yahoo Search=Yahoo;Baidu;Yandex Search=Yandex", "Brave Search;Ecosia;Startpage;Ask.com=Ask=Ask Jeeves;AOL Search", "Kagi;Qwant;Naver;You.com;Dogpile;Sogou;Seznam", "Mojeek;Swisscows;MetaGer;Lycos;AltaVista;Excite;HotBot;WebCrawler", "Wiby;Marginalia Search=Marginalia;Gigablast;Infoseek;AlltheWeb;Teoma;MetaCrawler"],
  },
  {
    id: "messaging", category: "internet", cluster: "communication", kind: "software",
    text: "Name an app people have used for instant messaging.",
    boundary: "Apps with direct text chat, including workplace, social and discontinued apps. Protocol names such as SMS or XMPP alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_instant_messaging_clients"],
    tiers: ["WhatsApp;Telegram;Facebook Messenger=Messenger;Instagram", "Discord;Signal;Snapchat;Slack;Microsoft Teams=Teams;WeChat", "iMessage=Apple Messages;Skype;LINE;Viber;Google Chat;KakaoTalk;Tencent QQ=QQ", "Kik;GroupMe;ICQ;AIM=AOL Instant Messenger;MSN Messenger=Windows Live Messenger;Yahoo Messenger;Google Talk=Gtalk;Google Hangouts=Hangouts", "Element=Riot.im;Wire;Threema;Session;Mattermost;Zulip;Beeper;Rocket.Chat;BlackBerry Messenger=BBM", "Briar;SimpleX Chat=SimpleX;Delta Chat;Jami;Pidgin;Gajim;Trillian;Conversations;DingTalk;Lark;Flock"],
  },
  {
    id: "video-calls", category: "internet", cluster: "communication", kind: "software",
    text: "Name an app or service people have used for video calls.",
    boundary: "One-to-one or group live video calling, including discontinued services. Watching uploaded videos does not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_web_conferencing_software"],
    tiers: ["Zoom;Google Meet=Meet;Microsoft Teams;FaceTime;WhatsApp", "Discord;Skype;Facebook Messenger;Instagram;Google Hangouts", "Cisco Webex=Webex;Slack;Telegram;Signal;Viber;WeChat;LINE", "Jitsi Meet=Jitsi;Whereby;GoTo Meeting=GoToMeeting;BlueJeans;Google Duo;Amazon Chime;RingCentral", "BigBlueButton;Zoho Meeting;Adobe Connect;8x8 Meet;Lifesize;TrueConf;TeamViewer", "Jami;Nextcloud Talk;Talky;ooVoo;Houseparty;Paltalk;KakaoTalk;DingTalk;Lark"],
  },
  {
    id: "social", category: "internet", cluster: "social", kind: "service",
    text: "Name a social network, past or present.",
    boundary: "Services built around profiles, communities and sharing posts. Includes regional and discontinued networks.",
    sources: ["https://en.wikipedia.org/wiki/List_of_social_networking_services"],
    tiers: ["Instagram;Facebook;TikTok;X=Twitter", "Reddit;LinkedIn;Snapchat;Pinterest;YouTube;Threads", "Bluesky;Mastodon;Tumblr;Discord;Weibo=Sina Weibo;VK=VKontakte;BeReal", "Myspace;Orkut;Google+=Google Plus;Bebo;Friendster;Flickr;Nextdoor;Quora;Lemon8", "Xiaohongshu=RedNote;Minds;MeWe;Ello;Plurk;LiveJournal;Renren;Mixi;DeviantArt", "Diaspora;Friendica;Misskey;Pleroma;SpaceHey;Cohost;Hyves;Multiply;Clubhouse"],
  },
  {
    id: "video-publishing", category: "internet", cluster: "social", kind: "service",
    text: "Name a platform where users can publish videos.",
    boundary: "Services supporting user video uploads or public livestreaming. Includes past services; subscription-only film catalogues do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_online_video_platforms"],
    tiers: ["YouTube;TikTok;Instagram", "Facebook;Twitch;Vimeo;Snapchat;X", "Dailymotion;Reddit;LinkedIn;Bilibili;Kick;Rumble;Vine", "Odysee;PeerTube;DTube;Niconico=Nico Nico Douga;Youku;Kuaishou;Douyin;Tudou", "Streamable;Loom;Wistia;Vidyard;Brightcove;Internet Archive;Newgrounds;DLive", "Veoh;Metacafe;Viddler;BitChute;SmugMug;Flickr;Rutube;Trovo;Ustream"],
  },
  {
    id: "music", category: "internet", cluster: "entertainment", kind: "service",
    text: "Name an online service people have used to stream music.",
    boundary: "On-demand or internet-radio music streaming, including past services and general video services with music. Local-only media players do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_music_streaming_services"],
    tiers: ["Spotify;Apple Music;YouTube Music;YouTube", "Amazon Music;SoundCloud;Deezer;Tidal;Pandora", "JioSaavn=Saavn;Gaana;Wynk Music=Wynk;Bandcamp;Napster;Google Play Music", "Qobuz;iHeartRadio;TuneIn;Audiomack;Boomplay;Anghami;Yandex Music;Jango", "QQ Music;NetEase Cloud Music;Kugou;Kuwo;Melon;Genie Music;Bugs Music;KKBOX", "Jamendo;LiveOne=LiveXLive;AccuRadio;Radio Paradise;Grooveshark;Rdio;8tracks;SomaFM"],
  },
  {
    id: "email", category: "internet", cluster: "communication", kind: "service",
    text: "Name a service that has offered personal email accounts.",
    boundary: "Hosted email providers, including discontinued providers. Email-reading apps alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_webmail_providers"],
    tiers: ["Gmail;Outlook.com=Outlook=Hotmail;Yahoo Mail", "iCloud Mail;Proton Mail=ProtonMail;AOL Mail;Zoho Mail", "Fastmail;Tuta=Tutanota;GMX Mail=GMX;Mail.com;Yandex Mail;QQ Mail", "Rediffmail;Hushmail;Mailfence;Posteo;Runbox;StartMail;Hey=HEY Mail", "Mailbox.org;Disroot;Riseup;Migadu;Purelymail;163 Mail;126 Mail;Naver Mail;Daum Mail", "Lycos Mail;Inbox.lv;Seznam Email;Vivaldi Mail;Lavabit;Skiff Mail;Soverin;Infomaniak Mail"],
    clarifications: { apple: "iCloud Mail", google: "Gmail", yahoo: "Yahoo Mail", proton: "Proton Mail" },
  },
  {
    id: "cloud-files", category: "internet", cluster: "storage", kind: "service",
    text: "Name a cloud service for storing or sharing files.",
    boundary: "Hosted file storage or file-transfer services, including developer object storage and past services. A local disk or protocol alone does not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_file_hosting_services"],
    tiers: ["Google Drive;Dropbox;OneDrive=Microsoft OneDrive;iCloud Drive=iCloud", "Box;MEGA;WeTransfer;Google Photos;Amazon S3=S3", "pCloud;Sync.com;Proton Drive;MediaFire;Send Anywhere;Smash;Filemail", "Tresorit;Internxt;Icedrive;Filen;Koofr;IDrive;Backblaze B2;TeraBox", "SwissTransfer;Wormhole;TransferNow;TransferXL;SendGB;Gofile;PixelDrain;4shared", "Jottacloud;SpiderOak One=SpiderOak;SugarSync;Microsoft Azure Blob Storage=Azure Blob Storage;Cloudflare R2;Storj;Wasabi;DreamObjects;Amazon Drive"],
  },
  {
    id: "notes", category: "startups", cluster: "productivity", kind: "software",
    text: "Name an app for taking notes.",
    boundary: "Apps with note-taking or document-writing features, including plain-text editors. A hardware notebook does not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_note-taking_software"],
    tiers: ["Notion;Apple Notes;Google Keep;Microsoft OneNote=OneNote", "Evernote;Obsidian;Google Docs;Microsoft Word=Word;Windows Notepad=Notepad", "Joplin;Bear;Simplenote;Samsung Notes;Goodnotes;Notability;Apple Pages=Pages", "Logseq;Roam Research=Roam;Craft;Zoho Notebook;Standard Notes;Notesnook;UpNote;Notepad++", "TiddlyWiki;Trilium Notes=Trilium;Zim;Xournal++;CherryTree;QOwnNotes;Inkdrop;RemNote", "Dendron;Org mode=Org-mode;Anytype;SiYuan;CintaNotes;Boost Note;Elephant;AppFlowy;SilverBullet"],
  },
  {
    id: "photo-editing", category: "startups", cluster: "creation", kind: "software",
    text: "Name an app that can edit photos.",
    boundary: "Software with photo adjustment, retouching, filters or raster editing, including mobile apps. Camera hardware does not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_raster_graphics_editors"],
    tiers: ["Adobe Photoshop=Photoshop;Canva;Adobe Lightroom=Lightroom", "GIMP;Snapseed;Picsart;Instagram;VSCO;Apple Photos;Google Photos", "Affinity Photo;Photopea;Paint.NET;Microsoft Paint=MS Paint=Paint;Pixlr;Fotor;Adobe Express", "Darktable;RawTherapee;Capture One;Luminar;ON1 Photo RAW;DxO PhotoLab;ACDSee;Corel PaintShop Pro=PaintShop Pro", "Krita;Polarr;Afterlight;Facetune;Remini;Pixelmator Pro=Pixelmator;Photomator;Photoscape", "digiKam;Photivo;ART;LightZone;Fotoxx;Pinta;CinePaint;Seashore;PhotoDemon"],
  },
  {
    id: "video-editing", category: "startups", cluster: "creation", kind: "software",
    text: "Name an app for editing videos.",
    boundary: "Software that edits video clips into a sequence, including mobile, web and discontinued editors. Video players alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_video_editing_software"],
    tiers: ["CapCut;Adobe Premiere Pro=Premiere Pro=Premiere;iMovie", "DaVinci Resolve=Resolve;Final Cut Pro=Final Cut=FCP;Canva;Filmora;Windows Movie Maker=Movie Maker", "Clipchamp;Kdenlive;Shotcut;OpenShot;Lightworks;VEGAS Pro=Sony Vegas;InShot;VN Video Editor=VN", "Adobe Premiere Rush=Premiere Rush;LumaFusion;PowerDirector;Pinnacle Studio;Avid Media Composer;Descript;Blender", "Olive;VSDC;VideoPad;Movavi Video Editor=Movavi;Camtasia;ScreenFlow;KineMaster;Alight Motion", "Cinelerra;Flowblade;Pitivi;LosslessCut;Avidemux;Edius;Magix Movie Studio;HitFilm;WeVideo"],
  },
  {
    id: "design", category: "startups", cluster: "creation", kind: "software",
    text: "Name an app for making graphics or digital illustrations.",
    boundary: "Raster/vector drawing, graphic design or interface-design software. Includes web and tablet apps.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_vector_graphics_editors", "https://en.wikipedia.org/wiki/Comparison_of_raster_graphics_editors"],
    tiers: ["Canva;Adobe Photoshop;Adobe Illustrator=Illustrator;Figma", "Procreate;Inkscape;GIMP;Krita;Microsoft Paint;CorelDRAW", "Affinity Designer;Sketch;Adobe Express;Adobe Fresco;Clip Studio Paint;Photopea;Adobe XD", "Penpot;Lunacy;Vectr;Boxy SVG;Linearity Curve=Vectornator;Sketchbook=Autodesk Sketchbook;ibis Paint=ibisPaint", "MediBang Paint;PaintTool SAI=SAI;MyPaint;ArtRage;Concepts;Infinite Painter;Tux Paint;Pinta", "Karbon;sK1;Xara Designer Pro;Apache OpenOffice Draw=OpenOffice Draw;LibreOffice Draw;Synfig Studio=Synfig;Pencil2D;Graphite"],
  },
  {
    id: "tasks", category: "startups", cluster: "productivity", kind: "software",
    text: "Name an app for managing tasks or projects.",
    boundary: "Personal to-do lists, issue trackers and project-management tools qualify. A calendar-only app does not.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_project_management_software"],
    tiers: ["Trello;Asana;Jira;Notion", "Todoist;Microsoft To Do;ClickUp;Monday.com=Monday;Basecamp;Microsoft Planner=Planner", "Linear;Google Tasks;TickTick;Any.do;Things=Things 3;Apple Reminders;Microsoft Project;GitHub Projects", "Wrike;Smartsheet;Teamwork;MeisterTask;OmniFocus;Remember The Milk;Zoho Projects;Airtable", "OpenProject;Redmine;Taiga;YouTrack;Shortcut=Clubhouse Projects;Height;Plane;GitLab;Azure DevOps", "Taskwarrior;Super Productivity;Vikunja;Kanboard;Wekan;Focalboard;Tududi;GanttProject;Trac"],
  },
  {
    id: "code-editors", category: "programming", cluster: "coding", kind: "software",
    text: "Name an app people use to write code.",
    boundary: "Code editors, IDEs and plain-text editors that save source files. AI chatbots alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_text_editors", "https://en.wikipedia.org/wiki/Comparison_of_integrated_development_environments"],
    tiers: ["Visual Studio Code=VS Code=VSCode;Visual Studio;Windows Notepad", "IntelliJ IDEA=IntelliJ;PyCharm;Sublime Text;Notepad++;Vim;Cursor", "Eclipse;Xcode;Android Studio;WebStorm;Atom;Replit;Neovim=nvim;Emacs", "NetBeans;Rider;CLion;PhpStorm;Zed;Windsurf;Kiro;Code::Blocks=Codeblocks;RStudio", "Geany;Kate;Gedit;GNU nano=Nano;nova=Panic Nova;BBEdit;TextMate;Brackets;Thonny", "Helix;Kakoune;Micro;Lite XL;Lapce;Bluefish;PSPad;Codelite;DrJava;Eric IDE;JEdit"],
    clarifications: { microsoft: "Visual Studio Code", jetbrains: "IntelliJ IDEA" },
  },
  {
    id: "languages", category: "programming", cluster: "coding", kind: "language",
    text: "Name a programming language used to write software.",
    boundary: "General-purpose, scripting and domain-specific programming languages qualify. Markup and style-sheet languages alone do not.",
    sources: ["https://en.wikipedia.org/wiki/List_of_programming_languages"],
    tiers: ["Python;JavaScript=JS;Java;C++;C", "TypeScript=TS;C#=C Sharp;PHP;Go=Golang;Rust;Swift;Kotlin", "Ruby;R;Dart;Scala;Perl;Lua;MATLAB;SQL;Bash;PowerShell", "Haskell;Elixir;Erlang;Clojure;F#=F Sharp;OCaml;Julia;Fortran;COBOL;Pascal;Visual Basic=VB", "Zig;Nim;Crystal;D;Ada;Common Lisp;Scheme;Racket;Prolog;Smalltalk;Objective-C;Groovy;Scratch", "Raku;Forth;APL;J;Ballerina;Gleam;Vala;Pony;Factor;Io;Janet;Wren;Odin;Tcl"],
  },
  {
    id: "databases", category: "programming", cluster: "infrastructure", kind: "software",
    text: "Name a database system.",
    boundary: "Relational, document, graph, key-value and analytical database systems qualify. Query languages alone do not.",
    sources: ["https://db-engines.com/en/ranking"],
    tiers: ["MySQL;PostgreSQL=Postgres;MongoDB;SQLite", "Microsoft SQL Server=SQL Server=MSSQL;Oracle Database=Oracle DB;Redis;MariaDB;Microsoft Access", "Firebase Realtime Database;Cloud Firestore=Firestore;Amazon DynamoDB=DynamoDB;Apache Cassandra=Cassandra;Elasticsearch;Neo4j", "DuckDB;ClickHouse;CouchDB;Couchbase;Apache HBase=HBase;InfluxDB;Snowflake;Google BigQuery=BigQuery", "CockroachDB;TiDB;YugabyteDB;ScyllaDB;ArangoDB;RethinkDB;RocksDB;LevelDB;IBM Db2=Db2;Firebird", "SurrealDB;FoundationDB;Datomic;XTDB;QuestDB;TimescaleDB;OpenSearch;Qdrant;Milvus;Weaviate;Valkey;ObjectDB"],
  },
  {
    id: "website-hosting", category: "programming", cluster: "infrastructure", kind: "service",
    text: "Name a service that can host a website.",
    boundary: "Hosting providers, website builders and cloud platforms with website hosting qualify. Registrars without hosting and local-only servers do not.",
    sources: ["https://en.wikipedia.org/wiki/Category:Web_hosting", "https://en.wikipedia.org/wiki/Website_builder"],
    tiers: ["Amazon Web Services=AWS;GoDaddy;WordPress.com;Wix;Google Cloud=GCP=Google Cloud Platform", "Vercel;Netlify;GitHub Pages;Squarespace;Shopify;Hostinger;Microsoft Azure=Azure", "DigitalOcean;Heroku;Cloudflare Pages;Firebase Hosting;Render;Bluehost;HostGator;Webflow;Weebly", "Fly.io;Railway;DreamHost;SiteGround;Hetzner;Linode;OVHcloud=OVH;Kinsta;WP Engine", "Neocities;Surge;GitLab Pages;Deno Deploy;PythonAnywhere;Replit;Carrd;Framer;Blogger", "NearlyFreeSpeech.NET;InfinityFree;AwardSpace;Freehostia;HelioHost;Vultr;Scaleway;GreenGeeks;IONOS;FastComet"],
  },
  {
    id: "learn-coding", category: "programming", cluster: "learning", kind: "service",
    text: "Name a website or app where people learn to code.",
    boundary: "Interactive coding practice, programming tutorials, course platforms and documentation sites with tutorials qualify.",
    sources: ["https://www.classcentral.com/subject/programming-and-software-development", "https://developer.mozilla.org/en-US/docs/Learn_web_development"],
    tiers: ["YouTube;Coursera;Udemy;Codecademy", "freeCodeCamp;Khan Academy;W3Schools;LeetCode;HackerRank;GeeksforGeeks", "edX;The Odin Project;MDN Web Docs=MDN;Sololearn;DataCamp;Pluralsight;LinkedIn Learning", "Exercism;Codewars;Code.org;Scrimba;Frontend Mentor;HackerEarth;CodeChef;Codeforces;Brilliant", "CS50;MIT OpenCourseWare=MIT OCW;OpenClassrooms;Educative;Treehouse;Mimo;Programiz;TutorialsPoint;Real Python", "Boot.dev;Full Stack Open;Project Euler;Rosalind;Codingame;CheckiO;Ruby Koans;SQLBolt;SQLZoo;Launch School"],
  },
  {
    id: "phone-brands", category: "hardware", cluster: "devices", kind: "brand",
    text: "Name a brand that has sold mobile phones.",
    boundary: "Phone brands and their manufacturers, including past brands and licensed brands. Individual phone models are clarified rather than scored as companies.",
    sources: ["https://en.wikipedia.org/wiki/List_of_mobile_phone_brands_by_country"],
    tiers: ["Apple;Samsung;Nokia;Google", "Xiaomi=Mi;OnePlus;Motorola;Sony;Huawei;Oppo;Vivo;Realme", "Nothing;LG;HTC;BlackBerry=Research In Motion=RIM;Asus;Lenovo;Honor;Poco;Redmi;Tecno;Infinix", "HMD Global=HMD;Fairphone;ZTE;TCL;Alcatel;Micromax;Lava;iQOO;Meizu;Sharp;Panasonic;Microsoft", "Kyocera;Fujitsu;Philips;Siemens;Ericsson;Sony Ericsson;Sagem;BenQ;Gionee;Coolpad;Itel;Doro;BLU Products=BLU", "Jolla;Essential;Nextbit;Purism;Unihertz;Ulefone;Doogee;Oukitel;Wiko;QMobile;Karbonn;Xolo;Vertu;Yota"],
    clarifications: { iphone: "Apple", galaxy: "Samsung", pixel: "Google", lumia: "Nokia" },
  },
  {
    id: "computer-brands", category: "hardware", cluster: "devices", kind: "brand",
    text: "Name a brand that has sold personal computers.",
    boundary: "Desktop or laptop computer brands, past or present. Component-only brands do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_computer_system_manufacturers"],
    tiers: ["Apple;Dell;HP=Hewlett-Packard;Lenovo", "Asus;Acer;Microsoft;Samsung;MSI;Razer;Alienware", "Toshiba;Sony;IBM=International Business Machines;Fujitsu;Panasonic;LG;Gateway;Compaq;Framework", "System76;Purism;Tuxedo Computers=Tuxedo;Schenker;Clevo;Gigabyte;Huawei;Xiaomi;Honor;Vaio", "Packard Bell;eMachines;Medion;NEC;Sharp;Epson;HCL;Wipro;Commodore;Atari;Sinclair", "Acorn;Amstrad;Tandy;Olivetti;Apricot;Osborne;Kaypro;Eluktronics;Maingear;Falcon Northwest;Origin PC;CyberPowerPC;iBuyPower"],
    clarifications: { macbook: "Apple", thinkpad: "Lenovo", surface: "Microsoft" },
  },
  {
    id: "headphones", category: "hardware", cluster: "audio-devices", kind: "brand",
    text: "Name a brand that has sold headphones or earphones.",
    boundary: "Brands of wired or wireless headphones, earbuds and gaming headsets. Individual model names need clarification.",
    sources: ["https://en.wikipedia.org/wiki/List_of_headphone_manufacturers"],
    tiers: ["Apple;Sony;JBL;Bose;Samsung", "Beats;Sennheiser;Skullcandy;boAt;OnePlus;Nothing;Logitech;Razer", "Audio-Technica;AKG;Jabra;Anker;Soundcore;Marshall;HyperX;SteelSeries;Corsair;Philips;Xiaomi", "Beyerdynamic;Shure;Bowers & Wilkins=B&W;Bang & Olufsen=B&O;Focal;Grado;Denon;Sudio;Edifier;Realme", "Audeze;HiFiMAN;FiiO;Moondrop;KZ;Final Audio;Stax;Etymotic;Campfire Audio;1More;SoundMAGIC", "Meze Audio=Meze;ZMF;Dan Clark Audio;Fostex;Ultrasone;Westone;Dunu;Tin HiFi;Truthear;Simgot;V-Moda;Urbanears"],
    clarifications: { airpods: "Apple" },
  },
  {
    id: "cameras", category: "hardware", cluster: "imaging-devices", kind: "brand",
    text: "Name a brand that has sold standalone cameras.",
    boundary: "Still, action, instant or cinema cameras, past or present. Phones with cameras alone do not qualify.",
    sources: ["https://en.wikipedia.org/wiki/List_of_digital_camera_brands", "https://en.wikipedia.org/wiki/List_of_photographic_equipment_makers"],
    tiers: ["Canon;Nikon;Sony;Fujifilm=Fuji;GoPro", "Panasonic;Olympus;Leica;Kodak;Polaroid;Samsung;DJI", "Pentax;Ricoh;Hasselblad;Insta360;Sigma;Blackmagic Design=Blackmagic;RED Digital Cinema=RED", "OM System;Phase One;Mamiya;Casio;Minolta;Konica;Yashica;Contax;Rollei", "Agfa;Praktica;Zenit;Zorki;Lomography;ARRI;Bolex;Sinar;Foveon;Epson", "Alpa;Linhof;Toyo;Graflex;Horseman;Chinon;Vivitar;SeaLife;Leitz;Bronica;Voigtlander=Voigtländer"],
  },
  {
    id: "consoles", category: "hardware", cluster: "gaming", kind: "device",
    text: "Name a video game console, past or present.",
    boundary: "Released home or handheld consoles qualify, including dedicated gaming handhelds. Manufacturer names alone do not identify a console.",
    sources: ["https://en.wikipedia.org/wiki/List_of_home_video_game_consoles", "https://en.wikipedia.org/wiki/Handheld_game_console"],
    tiers: ["PlayStation 5=PS5;PlayStation 4=PS4;Nintendo Switch=Switch;Xbox Series X" , "PlayStation=PS1=PSX;PlayStation 2=PS2;PlayStation 3=PS3;Xbox;Xbox 360;Xbox One;Wii;Game Boy", "Nintendo DS=DS;Nintendo 3DS=3DS;PSP=PlayStation Portable;PlayStation Vita=PS Vita;GameCube;Nintendo 64=N64;NES=Nintendo Entertainment System;SNES=Super Nintendo=Super Nintendo Entertainment System", "Sega Genesis=Mega Drive;Dreamcast;Sega Saturn;Sega Master System=Master System;Game Gear;Wii U;Game Boy Advance=GBA;Game Boy Color=GBC;Steam Deck;Atari 2600", "Atari 5200;Atari 7800;Atari Jaguar;Atari Lynx;TurboGrafx-16=PC Engine;Neo Geo;Neo Geo Pocket;3DO;ColecoVision;Intellivision;Nintendo Switch Lite=Switch Lite", "Vectrex;WonderSwan;WonderSwan Color;Virtual Boy;Magnavox Odyssey=Odyssey;Fairchild Channel F=Channel F;Philips CD-i=CD-i;Ouya;Playdate;Gizmondo;Nokia N-Gage=N-Gage;Xbox Series S;Nintendo Switch 2=Switch 2"],
  },
  {
    id: "operating-systems", category: "programming", cluster: "systems", kind: "software",
    text: "Name an operating system used on computers or phones.",
    boundary: "Operating-system families, distributions and named releases qualify. Applications and browsers alone do not.",
    sources: ["https://en.wikipedia.org/wiki/List_of_operating_systems"],
    tiers: ["Microsoft Windows=Windows;macOS=Mac OS X=OS X;Android;iOS;Linux", "Ubuntu;ChromeOS=Chrome OS;Debian;Fedora;Linux Mint;Arch Linux=Arch;DOS=MS-DOS;iPadOS", "FreeBSD;OpenBSD;Kali Linux=Kali;Pop!_OS=Pop OS;Manjaro;openSUSE;Red Hat Enterprise Linux=RHEL;CentOS;Windows Phone", "Gentoo;NixOS;Alpine Linux;Void Linux;Slackware;Elementary OS;Zorin OS;HarmonyOS;BlackBerry OS;Symbian;Tizen", "NetBSD;DragonFly BSD;Solaris;illumos;Haiku;ReactOS;FreeDOS;Qubes OS;Tails;Sailfish OS;Ubuntu Touch", "SerenityOS;Redox;Plan 9;MINIX;AIX;HP-UX;OpenVMS;AmigaOS;RISC OS;BeOS;OS/2;webOS;TempleOS"],
  },
  {
    id: "game-makers", category: "hardware", cluster: "gaming", kind: "brand",
    text: "Name a company that has developed or published video games.",
    boundary: "Studios, publishers and corporate publishers qualify, including defunct companies. Game titles and console models alone do not.",
    sources: ["https://en.wikipedia.org/wiki/List_of_video_game_publishers"],
    tiers: ["Nintendo;Sony;Microsoft;Electronic Arts=EA;Ubisoft", "Rockstar Games=Rockstar;Valve;Epic Games=Epic;Activision;Blizzard Entertainment=Blizzard;Sega;Riot Games=Riot", "Capcom;Konami;Square Enix;Bandai Namco;Bethesda Softworks=Bethesda;Mojang;Supercell;Tencent;Naughty Dog;FromSoftware", "Bungie;CD Projekt;Larian Studios=Larian;Insomniac Games=Insomniac;Take-Two Interactive=Take Two;2K;Devolver Digital=Devolver;Remedy Entertainment=Remedy;Respawn Entertainment=Respawn;id Software", "Team Cherry;Supergiant Games=Supergiant;ConcernedApe;Annapurna Interactive;Chucklefish;Team17;Klei Entertainment=Klei;Obsidian Entertainment=Obsidian;Paradox Interactive=Paradox;Firaxis Games=Firaxis;Behaviour Interactive", "Subset Games;Motion Twin;Dodge Roll;Housemarque;11 bit studios;Playdead;Thunder Lotus;No More Robots;Raw Fury;Coffee Stain Studios;Finji;Kitfox Games;New Blood Interactive"],
  },
  {
    id: "shopping", category: "startups", cluster: "commerce", kind: "service",
    text: "Name a website or app where people buy physical products.",
    boundary: "Online marketplaces and retailers with online ordering qualify. Digital-only software stores do not.",
    sources: ["https://en.wikipedia.org/wiki/List_of_online_marketplaces"],
    tiers: ["Amazon;eBay;Flipkart;AliExpress;Walmart", "Etsy;Temu;Meesho;Myntra;Target;Alibaba;Shopee;Shein", "Lazada;Rakuten;Mercado Libre;Taobao;JD.com;Pinduoduo;Best Buy;IKEA;Costco;Snapdeal;Ajio", "Nykaa;Zalando;ASOS;Wayfair;Newegg;B&H Photo=B&H;Carousell;Vinted;Depop;Poshmark;OLX", "Tokopedia;Bukalapak;Coupang;Gmarket;Wildberries;Ozon;Jumia;Noon;Trendyol;Hepsiburada;Kogan", "Takealot;Allegro;Bol.com;Cdiscount;Fnac;Otto;OnBuy;Fruugo;Reverb;Discogs;StockX;GOAT"],
  },
  {
    id: "payments", category: "startups", cluster: "commerce", kind: "service",
    text: "Name an app or service for making or receiving digital payments.",
    boundary: "Payment apps, gateways, wallets and money-transfer services qualify. A currency or card network alone does not.",
    sources: ["https://en.wikipedia.org/wiki/Payment_service_provider", "https://en.wikipedia.org/wiki/List_of_online_payment_service_providers"],
    tiers: ["PayPal;Google Pay=GPay;Apple Pay;PhonePe;Paytm", "Venmo;Cash App;Stripe;Samsung Pay;Amazon Pay;BHIM;Zelle", "Wise=TransferWise;Revolut;Alipay;WeChat Pay;Square;Razorpay;Adyen;Payoneer;Skrill", "M-Pesa;GCash;Maya;GrabPay;GoPay;OVO;DANA;KakaoPay;LINE Pay;Klarna;Afterpay", "Mollie;Paddle;Braintree;2Checkout;PayU;Cashfree;Instamojo;BillDesk;CCAvenue;Worldpay;Flutterwave;Paystack", "PayMongo;Xendit;Yoco;Peach Payments;PayFast;DPO Pay;dLocal;PayerMax;Checkout.com;Airwallex;Remitly;WorldRemit"],
  },
  {
    id: "maps", category: "internet", cluster: "travel", kind: "software",
    text: "Name an app or website for maps or navigation.",
    boundary: "Mapping, route planning, hiking and public-transit navigation qualify. Travel booking without maps/navigation is excluded.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_web_map_services", "https://en.wikipedia.org/wiki/Comparison_of_satellite_navigation_software"],
    tiers: ["Google Maps;Apple Maps;Waze", "OpenStreetMap=OSM;Bing Maps;HERE WeGo=HERE Maps;MapQuest;Google Earth", "OsmAnd;MAPS.ME;Organic Maps;Sygic;TomTom GO=TomTom;Komoot;AllTrails;Citymapper;Moovit", "Mapy.com=Mapy.cz;Yandex Maps;Baidu Maps;Amap=Gaode Maps;Naver Map;KakaoMap;2GIS;Mappls=MapmyIndia", "Gaia GPS;Locus Map;Guru Maps;Magic Earth;CoMaps;Transit;Rome2Rio;Navmii;CoPilot GPS", "GraphHopper;openrouteservice;BRouter;Kurviger;Calimoto;Ride with GPS;Footpath;Caltopo;OS Maps;Windy Maps"],
  },
  {
    id: "ride-hailing", category: "startups", cluster: "travel", kind: "service",
    text: "Name an app people have used to book a taxi or ride.",
    boundary: "On-demand car, taxi, auto-rickshaw or motorbike ride booking qualifies, including past services. Food delivery alone does not.",
    sources: ["https://en.wikipedia.org/wiki/Ridesharing_company"],
    tiers: ["Uber;Lyft;Ola", "Grab;Bolt=Taxify;DiDi;Rapido;inDrive;Gojek;Careem", "BlaBlaCar;FREE NOW=FREENOW;Gett;Cabify;Curb;Meru;Namma Yatri;Yandex Go", "G7;LeCab;Heetch;Tada;Ryde;ComfortDelGro=CDG Zig;Go Taxi", "S.Ride;Kakao T;UT;T map Taxi;99;Easy Taxi;Beat", "BiTaksi;iTaksi;Snapp;Tapsi;Yango;Maxim;Uklon;OnTaxi;Little Cab;SafeBoda"],
  },
  {
    id: "ai-chat", category: "ai", cluster: "ai-assistants", kind: "service",
    text: "Name an AI assistant or app you can chat with.",
    boundary: "Released conversational AI products and apps with AI chat qualify. Model names without an identified chat app are excluded.",
    sources: ["https://en.wikipedia.org/wiki/Chatbot", "https://poe.com/", "https://huggingface.co/chat/"],
    tiers: ["ChatGPT;Claude;Google Gemini=Gemini=Bard;Microsoft Copilot=Copilot=Bing Chat", "Perplexity;Grok;Meta AI;DeepSeek Chat=DeepSeek;Character.AI=Character AI;Poe", "Pi;Replika;You.com;Le Chat=Mistral Le Chat;HuggingChat;Amazon Alexa=Alexa;Siri;Google Assistant", "Qwen Chat=Qwen;Kimi;Doubao;ERNIE Bot=Wenxin Yiyan;ChatSonic;Jasper Chat;Duck.ai=DuckDuckGo AI Chat", "Phind;Andi;Luzia;Jan;LM Studio;Open WebUI;AnythingLLM;LibreChat", "ELIZA;A.L.I.C.E.=ALICE;Cleverbot;SmarterChild;Kuki=Mitsuku;SimSimi;Chai;Nomi;Kindroid"],
    clarifications: { openai: "ChatGPT", anthropic: "Claude", mistral: "Le Chat", google: "Google Gemini" },
  },
  {
    id: "ai-images", category: "ai", cluster: "ai-creation", kind: "software",
    text: "Name an AI tool or model that can generate images.",
    boundary: "Image-generation models and products with text-to-image features qualify. Research labs without an identified product do not.",
    sources: ["https://en.wikipedia.org/wiki/Text-to-image_model", "https://huggingface.co/models?pipeline_tag=text-to-image"],
    tiers: ["ChatGPT;DALL-E=Dall E;Midjourney;Google Gemini", "Stable Diffusion=SD;Adobe Firefly=Firefly;Microsoft Designer;Canva;FLUX=Flux.1;Ideogram", "Leonardo.Ai=Leonardo AI;Recraft;Imagen;Craiyon=DALL-E Mini;DreamStudio;NightCafe;Bing Image Creator=Microsoft Bing Image Creator", "Playground AI;Artbreeder;WOMBO Dream=Dream by Wombo;DeepAI;Fotor;Picsart;Freepik;Krea;Getimg.ai", "InvokeAI;ComfyUI;Fooocus;AUTOMATIC1111;DiffusionBee;Draw Things;Tensor.Art;SeaArt;Civitai;Grok", "Kandinsky;PixArt-alpha=PixArt;HunyuanDiT;Kolors;Sana;DeepFloyd IF;AuraFlow;Stable Cascade;Lumina Image;Janus-Pro"],
  },
  {
    id: "passwords", category: "security", cluster: "account-security", kind: "software",
    text: "Name an app that can save and manage your passwords.",
    boundary: "Dedicated password managers and built-in browser/OS password managers qualify. Generic notes without password-management features do not.",
    sources: ["https://en.wikipedia.org/wiki/List_of_password_managers"],
    tiers: ["1Password=OnePassword;LastPass;Google Password Manager;Apple Passwords", "Bitwarden;Dashlane;NordPass;Keeper;Proton Pass;Google Chrome;Safari", "KeePass;KeePassXC;Enpass;RoboForm;iCloud Keychain;Microsoft Edge;Mozilla Firefox;Samsung Pass", "Password Safe;KeePassDX;KeePass2Android;Strongbox;KeeWeb;SafeInCloud;Norton Password Manager;Zoho Vault", "Passbolt;Psono;Buttercup;Padloc;Sticky Password;LogMeOnce;Secrets;mSecure;Kaspersky Password Manager", "pass;gopass;Clipperz;GNOME Keyring;KWallet;Intuitive Password;SecureSafe;LessPass;TeamPass;Pleasant Password Server"],
    clarifications: { google: "Google Password Manager", apple: "Apple Passwords", proton: "Proton Pass", norton: "Norton Password Manager" },
  },
  {
    id: "antivirus", category: "security", cluster: "device-security", kind: "software",
    text: "Name an antivirus or anti-malware product.",
    boundary: "Products designed to detect or remove malware, including built-in and discontinued products. A VPN alone does not qualify.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_antivirus_software"],
    tiers: ["Microsoft Defender=Windows Defender;Norton Antivirus=Norton;McAfee;Avast;AVG", "Kaspersky;Bitdefender;Malwarebytes;ESET NOD32=ESET=NOD32;Avira;Quick Heal", "Trend Micro;Sophos Home=Sophos;F-Secure;Panda Dome=Panda Antivirus;Webroot;Comodo Antivirus;ClamAV", "Emsisoft Anti-Malware=Emsisoft;G Data Antivirus=G Data;Dr.Web;VIPRE;TotalAV;Immunet;ClamWin;HitmanPro", "Adaware;Spybot Search & Destroy=Spybot;SUPERAntiSpyware;Zemana AntiMalware;Microsoft Safety Scanner;Microsoft Security Essentials;Rising Antivirus;360 Total Security", "K7 Total Security=K7 Antivirus;eScan;NANO Antivirus;Zillya;AhnLab V3;ALYac;Bkav;Baidu Antivirus;FortiClient;Cylance Protect"],
  },
  {
    id: "vpn", category: "security", cluster: "privacy", kind: "service",
    text: "Name a VPN service.",
    boundary: "Named consumer or business VPN services qualify. VPN protocols, browser privacy modes and Tor alone do not.",
    sources: ["https://en.wikipedia.org/wiki/Comparison_of_virtual_private_network_services"],
    tiers: ["NordVPN;ExpressVPN;Surfshark;Proton VPN=ProtonVPN", "Mullvad;Private Internet Access=PIA;CyberGhost;TunnelBear;Windscribe", "Hotspot Shield;IPVanish;hide.me;PureVPN;VyprVPN;Astrill;IVPN;Mozilla VPN", "AirVPN;AzireVPN;OVPN;Perfect Privacy;TorGuard;PrivateVPN;StrongVPN;FastestVPN;Norton Secure VPN", "Avast SecureLine VPN=Avast VPN;AVG Secure VPN=AVG VPN;McAfee Safe Connect;Bitdefender VPN;F-Secure Freedome;Kaspersky VPN;TunnelGuru;VPN Unlimited;Speedify", "CactusVPN;Trust.Zone;BolehVPN;ZoogVPN;HideIPVPN;VPN.ac;SlickVPN;LiquidVPN;RiseupVPN;Psiphon"],
  },
];

// Corrections are new published versions; saved v1 dives keep their snapshots.
export const correctedQuestionDefinitions: QuestionDefinition[] = originalQuestionDefinitions.map((question) => {
  if (question.id === "game-makers") {
    const tiers = question.tiers;
    return {
      ...question, version: "2026-12-v2",
      sources: [...question.sources, "https://nazara.com/media-coverage/gaming-firm-nazara-keen-to-launch-high-quality-made-in-india-games-through-its-publishing-vertical"],
      tiers: [tiers[0], tiers[1], tiers[2], tiers[3], `${tiers[4]};Nazara Technologies=Nazara=Nazara Publishing`, tiers[5]],
    };
  }
  if (question.id === "computer-brands") {
    const tiers = question.tiers;
    return {
      ...question, version: "2026-12-v2",
      text: "Name a brand that has sold desktop or laptop computers.",
      sources: [...question.sources, "https://www.realme.com/in/realme-book"],
      tiers: [tiers[0], tiers[1], tiers[2], `${tiers[3]};Realme`, tiers[4], tiers[5]],
      clarifications: { ...question.clarifications, "realme book": "Realme" },
    };
  }
  return question;
});

export const questionDefinitions = applyCoverageReview(correctedQuestionDefinitions);
