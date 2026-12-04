import { identityKey } from "./normalize";
import type { EligibilityEvidence, QuestionDefinition } from "./types";

// Editorial review, 2026-12-05. Lists are read and filtered against each boundary;
// source membership alone is not a general-purpose eligibility inference rule.
// Every entry below gets its own evidence record. Tiers remain editorial estimates.
type Group = { tier: number; entries: string; source: string; basis: string };
type Review = {
  focus: string;
  groups: Group[];
  boundary?: string;
  text?: string;
  remove?: readonly string[];
  aliases?: Readonly<Record<string, string>>;
  clarifications?: Readonly<Record<string, string>>;
  obsoleteSources?: readonly string[];
};
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
const group = (tier: number, entries: string, page: string, basis: string): Group => ({
  tier, entries, source: page.startsWith("https://") ? page : wiki(page), basis,
});

export const COVERAGE_REVIEW: Readonly<Record<string, Review>> = {
  browsers: {
    focus: "Mobile browsers, regional browsers, historical browsers and text clients; exclude layout engines and unreleased concepts.",
    groups: [
      group(2, "Opera Mini;Opera Mobile;Puffin Browser=Puffin;Dolphin Browser=Dolphin", "List_of_web_browsers", "Mobile browsers and Java-platform sections identify released browser applications."),
      group(3, "QQ Browser;Coc Coc=Cốc Cốc;Naver Whale=Whale;JioPages;Avast Secure Browser;UC Browser", "List_of_web_browsers", "Graphical and mobile browser sections identify these regional/consumer applications."),
      group(4, "Camino;GNU IceCat=IceCat;Comodo Dragon;Comodo IceDragon;SRWare Iron=Iron;Sleipnir;Lunascape;Torch;Ungoogled Chromium;Otter Browser;Baidu Browser;360 Secure Browser;SlimBrowser", "List_of_web_browsers", "Named released browsers in Gecko, Trident, WebKit and Blink sections; engines themselves excluded."),
      group(5, "Galeon;Arora;Dooble;Rockmelt;HotJava;NetFront;Amaya;Arachne;IBrowse;AWeb;WebPositive;Links;ELinks;EWW;Line Mode Browser;AOL Explorer;MSN Explorer;NetCaptor;Classilla;TenFourFox", "List_of_web_browsers", "Historical graphical, specialist and text-browser sections; past browsers explicitly qualify."),
      group(4, "Beaker Browser=Beaker", "Beaker_(web_browser)", "Discontinued peer-to-peer web browser; historical releases qualify."),
      group(2, "ChatGPT Atlas=Atlas", "https://openai.com/index/introducing-chatgpt-atlas/", "OpenAI announcement identifies Atlas as a new released web browser built with ChatGPT."),
    ],
  },
  search: {
    focus: "Regional general-web search, historical engines and metasearch; exclude site search, scholarly-only search and indexing libraries.",
    groups: [
      group(3, "Petal Search=Petal;Daum;Yahoo Japan;Rambler;SearXNG;Searx;Perplexity=Perplexity.ai", "List_of_search_engines", "General web, geographically localized, metasearch and natural-language sections; Searx also appears in defunct engines."),
      group(4, "Yep;YaCy;Presearch;Info.com;Goo;Nate;Fireball;SAPO;Rediff;Neeva;Cuil;Blekko", "List_of_search_engines", "General-web/localized search and defunct general search entries, excluding specialized vertical search."),
      group(5, "Pipilika;Parsijoo;Walla;Najdi.si;Leit.is;Yongzin;Egerin;WiseNut;Wikia Search;Scroogle;Kartoo;Yippy;Soso;Inktomi", "List_of_search_engines", "Localized and former web search services listed in geographically localized and defunct sections."),
    ],
  },
  messaging: {
    focus: "South/Southeast Asian messaging, older multi-protocol clients and social direct messaging; protocols remain excluded.",
    groups: [
      group(2, "Zalo", "Zalo", "Vietnamese instant messaging application; text messaging and calling described in article."),
      group(3, "imo", "Imo.im", "Instant messaging and voice/video calling application."),
      group(3, "Hike Messenger=Hike", "Hike_Messenger", "Indian cross-platform instant messaging application, including its discontinued history."),
      group(4, "Gadu-Gadu=GG;Nimbuzz;Adium;Kopete;Miranda NG;Movim;Psi;Spark", "Comparison_of_instant_messaging_clients", "Named instant-messaging clients in comparison tables and historical-client list; protocol names excluded."),
    ],
  },
  "video-calls": {
    focus: "Indian/Chinese services and business conferencing beyond the dominant Western apps.",
    groups: [
      group(2, "JioMeet", "https://www.jio.com/apps/jiomeet", "Jio describes its video-call and video-conferencing app."),
      group(3, "VooV Meeting", "https://www.voovmeeting.com/", "Product describes video conferencing, meetings and cross-device participation."),
      group(3, "Zalo", "Zalo", "Application includes video calling, not just text messaging."),
      group(3, "imo", "Imo.im", "Application provides video calls in addition to instant messaging."),
      group(4, "AnyMeeting;AT&T Connect;alfaview;OpenMeetings=Apache OpenMeetings", "Comparison_of_web_conferencing_software", "Comparison table records HQ or VGA video support for these conferencing products; screen-sharing-only clients excluded."),
    ],
  },
  social: {
    focus: "Regional networks, interest communities and older networks; follow the published community/profile boundary.",
    groups: [
      group(2, "ShareChat;Goodreads", "List_of_social_networking_services", "Social-network table identifies India-focused ShareChat and book-community Goodreads."),
      group(3, "Qzone;Odnoklassniki=OK.ru;Douban;Cyworld;XING;ResearchGate;Behance;Tagged;Hi5", "List_of_social_networking_services", "Named networks and communities for China, Korea, Russia, professional work and older social profiles."),
      group(4, "BlackPlanet;Classmates.com;Draugiem.lv;Dreamwidth;Band;Are.na;Cara;Dispo;CouchSurfing;Habbo;italki;Last.fm;Ning;Ravelry;ReverbNation", "List_of_social_networking_services", "Profile/community services in the social-network table; content need not be general-purpose social posting."),
    ],
  },
  "video-publishing": {
    focus: "Regional uploads, older video hosts and public livestreaming; subscription film catalogues excluded.",
    groups: [
      group(3, "AcFun;Aparat;Bigo Live=Bigo;YouNow;Myspace", "List_of_online_video_platforms", "Video-hosting, predominantly livestreaming and broader-site sections identify user publishing platforms."),
      group(4, "56.com;FC2 Video;SchoolTube;GodTube;Gan Jing World", "List_of_online_video_platforms", "Regional and specialist user-video hosting entries, including past services."),
    ],
  },
  music: {
    focus: "Asian music streaming and discontinued radio/subscription services; do not confuse local players with streaming.",
    groups: [
      group(3, "JOOX;Last.fm;Beats Music;Groove Music Pass;Xbox Music Pass;MixRadio", "Comparison_of_music_streaming_services", "Active JOOX entry and discontinued streaming-service table establish music streaming, including former Last.fm radio."),
      group(4, "MOG;Songza;WiMP;Simfy;Guvera;Rara;Music Unlimited;Zune Pass;iTunes Radio;Ubuntu One Music;Blinkbox Music;Batanga Radio;Musicovery;Slacker Radio", "Comparison_of_music_streaming_services", "Discontinued table records former music streaming/radio offerings; historical services qualify."),
      group(4, "Yahoo Music Unlimited=Yahoo! Music Unlimited", "Yahoo!_Music_Unlimited", "Subscription music service provided streaming and downloads before closure."),
    ],
  },
  email: {
    focus: "Regional hosted mail and legacy providers; distinguish an email account from a mail-reading client.",
    groups: [
      group(2, "Mail.ru", "Comparison_of_webmail_providers", "Mail.ru row records hosted mailbox storage, pricing and account features."),
      group(4, "Kolab Now;Laposte.net", "Comparison_of_webmail_providers", "Provider and account-security tables identify hosted email services."),
    ],
    aliases: { "Yahoo Mail": "Yahoo! Mail", "Outlook.com": "Microsoft Outlook.com;Windows Live Hotmail", "iCloud Mail": "Apple iCloud Mail", "163 Mail": "163.com", "126 Mail": "126.com" },
  },
  "cloud-files": {
    focus: "Chinese/Russian storage, business storage and file sharing beyond familiar US providers.",
    groups: [
      group(3, "Baidu Cloud=Baidu Netdisk=Baidu Wangpan;Yandex Disk=Yandex.Disk;Tencent Weiyun;Jumpshare", "Comparison_of_file_hosting_services", "File-host table documents storage allocations and file-sharing/storage offerings."),
      group(4, "CloudMe;Nutstore;Synology C2;Tarsnap;TitanFile;SecureSafe;Oracle Cloud Infrastructure Object Storage=Oracle Object Storage;HCL Connections Files Cloud", "Comparison_of_file_hosting_services", "Hosted file/object storage table entries; local-only sync software is not inferred to be a hosted service."),
    ],
  },
  notes: {
    focus: "Historical notes, journals, writing apps and text editors allowed by the boundary; plain-text editors cannot be arbitrarily omitted.",
    groups: [
      group(3, "Day One;Ulysses;Tomboy;Gnote;Zettlr;Notational Velocity", "Comparison_of_note-taking_software", "Note-taking table and feature rows establish writing, note storage and organization."),
      group(4, "AllMyNotes Organizer;ConnectedText;KeyNote NF;MyInfo;MyNotex;Memonic;Personal Knowbase;TagSpaces;WhizFolders;Microsoft Windows Journal=Windows Journal", "Comparison_of_note-taking_software", "Named note-taking applications; KeyNote NF is distinct from Apple's presentation app."),
      group(2, "Visual Studio Code;Sublime Text;TextEdit;Vim;Emacs;Atom;Gedit;GNU nano", "List_of_text_editors", "These are text editors; the question explicitly includes plain-text note writing."),
      group(4, "Kate;BBEdit;TextMate;Geany;UltraEdit;TextPad;TED Notepad;Komodo Edit;Pico;vi;ed;JOE;Leafpad;Mousepad", "List_of_text_editors", "Named plain-text editors qualify under the note-taking boundary even without dedicated notebook UI."),
      group(2, "LibreOffice Writer=LibreOffice", "https://www.libreoffice.org/", "Official description explicitly includes quick notes and full-length books in Writer."),
      group(2, "WPS Writer=WPS Office", "https://www.wps.com/office/writer", "Official product supports writing, editing and saving documents."),
      group(3, "Zoho Writer", "https://www.zoho.com/writer", "Cloud and offline word processor supports writing and editing documents."),
    ],
  },
  "photo-editing": {
    focus: "Older photo tools, raw utilities and basic editors that also happen to be viewers; drawing-only capability is not enough.",
    groups: [
      group(2, "Adobe Photoshop Elements=Photoshop Elements;IrfanView;iPhoto", "Comparison_of_raster_graphics_editors", "Descriptions identify photo editing, or basic editing in addition to viewing/organizing."),
      group(3, "Acorn Image Editor;Corel PHOTO-PAINT=Photo-Paint;Adobe Fireworks=Fireworks;ImageMagick;GraphicConverter;Microsoft Office Picture Manager=Picture Manager;Digital Photo Professional=Canon DPP", "Comparison_of_raster_graphics_editors", "Descriptions establish image editing and raster/photo adjustment features."),
      group(4, "PhotoLine;Artipic;Bibble;Chasys Draw IES;CodedColor;Fotografix;GraphicsMagick;Helicon Filter;ImageJ;Iridient Developer;LazPaint;LiveQuartz;Microsoft Photo Editor;mtPaint;Phatch;gThumb;F-Spot", "Comparison_of_raster_graphics_editors", "Reviewed photo/raster editors and tools with editing functions, including discontinued products."),
    ],
  },
  "video-editing": {
    focus: "Mobile/web, compositing, command-line and discontinued editors; joining/editing clips qualifies, playback alone does not.",
    groups: [
      group(2, "Adobe After Effects=After Effects;Adobe Premiere Elements=Premiere Elements;Corel VideoStudio=VideoStudio;FFmpeg", "List_of_video_editing_software", "List criterion requires nonlinear editing; entries include compositing and CLI editing tools."),
      group(3, "YouTube Create;AVS Video Editor;VirtualDub;LiVES;Kino;Microsoft Photos Legacy;Final Cut Express", "List_of_video_editing_software", "Active and discontinued nonlinear video editors."),
      group(4, "Blackbird;Kaltura;Media 100;Autodesk Smoke;Avid DS;Serif MoviePlus=MoviePlus;ArcSoft ShowBiz=ShowBiz;LoiLoScope;Pinnacle VideoSpin=VideoSpin;muvee Reveal;ivsEdits;Video Toaster;Xpress Pro;VLMC=VideoLAN Movie Creator", "List_of_video_editing_software", "Listed nonlinear/compositing applications, including historical editors and free software."),
    ],
    aliases: { Filmora: "Wondershare Filmora", PowerDirector: "CyberLink PowerDirector", "VEGAS Pro": "Vegas", VSDC: "VSDC Free Video Editor" },
  },
  design: {
    focus: "Diagramming, vector design, pixel art and historical drawing programs; graphics tools should not be limited to illustration brands.",
    groups: [
      group(2, "Google Drawings;Microsoft Visio=Visio", "Comparison_of_vector_graphics_editors", "Drawings and Visio are vector graphics editors."),
      group(2, "Corel Painter;Paint.NET", "Comparison_of_raster_graphics_editors", "Raster drawing and graphics creation applications."),
      group(3, "Macromedia FreeHand=FreeHand;OmniGraffle;DrawPlus;Dia;SVG-edit", "Comparison_of_vector_graphics_editors", "Vector drawing and diagramming applications, including historical programs."),
      group(3, "Adobe Fireworks;PhotoLine;Corel PHOTO-PAINT;Artweaver;OpenCanvas;KolourPaint;GrafX2;Deluxe Paint;MacPaint", "Comparison_of_raster_graphics_editors", "Raster drawing programs establish graphics creation; historical apps qualify."),
      group(4, "EazyDraw;Sodipodi;Microsoft Expression Design=Expression Design;VectorStyler;Xfig;WinFIG;Collabora Online Draw;Edraw Max;ConceptDraw Diagram=ConceptDraw PRO", "Comparison_of_vector_graphics_editors", "Named vector/diagram creation applications in the comparison table."),
    ],
  },
  tasks: {
    focus: "Issue trackers, older project tools, open-source and desktop planning; avoid excluding tools merely because they are not SaaS.",
    groups: [
      group(3, "Pivotal Tracker;MantisBT=Mantis;OmniPlan;ProjectLibre;Workfront;Freedcamp;LiquidPlanner;Launchpad", "Comparison_of_project_management_software", "Issue-tracking and project-management tables cover these planning/tracking tools."),
      group(3, "Bugzilla", "https://www.bugzilla.org/about/", "Official page describes tracking bugs, code changes and developer workflows."),
      group(4, "Calligra Plan;OpenProj;Open Workbench;LibrePlan;dotProject;TaskJuggler;Tuleap;Assembla;Axosoft;FogBugz;Clarizen;Scoro;RationalPlan;ProjectManager.com;Projectplace;ProjeQtOr;Genius Project;Copper Project;Feng Office", "Comparison_of_project_management_software", "Named project-management software and scheduling/issue-tracking feature rows."),
    ],
  },
  "code-editors": {
    focus: "School IDEs, scientific IDEs, native plain-text editors and older development tools.",
    groups: [
      group(2, "BlueJ;Dev-C++;Spyder;Qt Creator;Adobe Dreamweaver=Dreamweaver", "Comparison_of_integrated_development_environments", "Language-specific IDE tables identify applications for writing source code."),
      group(3, "Komodo IDE;Embarcadero Delphi=Delphi IDE;Lazarus;CodeWarrior;CodeGear C++Builder=C++Builder;SharpDevelop;MonoDevelop", "Comparison_of_integrated_development_environments", "IDE table entries; Delphi IDE is kept distinct from the Delphi programming-language entity."),
      group(3, "TextEdit;UltraEdit;TextPad;Komodo Edit;Pico;vi;ed;JOE;Leafpad;Mousepad", "List_of_text_editors", "Plain-text/source editors save text files; rich-text-only applications remain excluded."),
      group(5, "JOVE;Epsilon;TED Notepad;NEdit;SciTE;medit", "List_of_text_editors", "Named editor applications, not the Scintilla editing component by itself."),
    ],
  },
  languages: {
    focus: "Education, enterprise, statistical, shell, visual and game scripting languages; markup-only languages excluded.",
    boundary: "General-purpose, scripting and executable domain-specific languages qualify, including query and transformation languages. Markup or presentation styling alone, such as HTML and CSS, does not.",
    groups: [
      group(2, "BASIC;Assembly=Assembly Language=ASM;Delphi;Logo;Solidity;GDScript;Lisp", "List_of_programming_languages", "Executable programming languages in the index, including families and game/domain-specific languages."),
      group(3, "ABAP;ActionScript;AppleScript;AutoHotkey;AutoIt;AWK;CoffeeScript;Cython;Elm;Haxe;LabVIEW;Luau;Processing;SAS;Stata;Wolfram Language;Google Apps Script;Game Maker Language=GML", "List_of_programming_languages", "Language entries including enterprise, statistical, automation and game scripting; executable DSLs qualify."),
      group(4, "Apex;ALGOL;Eiffel;Emacs Lisp;Fantom;Hack;Idris;Lean;Modula-2;Object Pascal;Oberon;Octave=GNU Octave;PL/SQL;PureScript;Q#=Q Sharp;REXX;ReScript;Scilab;Simula;Squirrel;Standard ML=SML;V=Vlang;WebAssembly=Wasm;XQuery;XSLT;Z shell=Zsh;Fish;Vim script=Vimscript;Mojo;Verse", "List_of_programming_languages", "Reviewed executable language entries; XSLT/XQuery qualify as transformation/query languages rather than XML markup itself."),
    ],
  },
  databases: {
    focus: "Embedded, enterprise and older relational systems, beyond the developer-startup shortlist.",
    groups: [
      group(2, "SAP HANA;Teradata;IBM Informix=Informix", "List_of_relational_database_management_systems", "Relational DBMS list names these systems."),
      group(3, "H2;HSQLDB;Apache Derby=Derby=Java DB;Ingres;Vertica;SingleStore=MemSQL;SAP Adaptive Server Enterprise=Sybase ASE=Adaptive Server Enterprise;SAP SQL Anywhere=SQL Anywhere;Amazon Aurora=Aurora;Greenplum;Netezza", "List_of_relational_database_management_systems", "Named relational/analytical database products; not query languages or database clients."),
      group(4, "InterBase;MonetDB;Mimer SQL;CUBRID;Altibase;VoltDB;OpenEdge;MaxDB;Empress Embedded Database;TimesTen;SQLBase;R:Base;dBase;FoxPro", "List_of_relational_database_management_systems", "Reviewed named database-management systems, including historical desktop/embedded systems."),
    ],
  },
  "website-hosting": {
    focus: "Shared hosting, regional providers and legacy hosts; a registrar qualifies only with an actual hosting offering.",
    groups: [
      group(2, "Namecheap", "https://www.namecheap.com/hosting/shared/", "Official shared-hosting product includes hosting websites, cPanel and a website builder."),
      group(3, "hosting.com=A2 Hosting", "https://www.a2hosting.com/", "Former A2 Hosting site redirects to hosting.com and offers web hosting."),
      group(3, "HostPapa", "https://www.hostpapa.com/", "Official product catalogue offers cPanel web hosting and managed WordPress hosting."),
      group(3, "InMotion Hosting", "https://www.inmotionhosting.com/", "Official site offers shared, WordPress and VPS web hosting."),
      group(3, "Strikingly", "https://www.strikingly.com/", "Hosted website builder with automatically served HTTPS websites."),
      group(3, "Webnode", "https://www.webnode.com/", "Hosted website builder publishes customer websites with its free and paid plans."),
      group(3, "Jimdo", "https://www.jimdo.com/", "Website builder brings business websites online."),
      group(2, "Notion", "https://www.notion.com/product/sites", "Notion Sites publishes pages live as websites."),
    ],
  },
  "learn-coding": {
    focus: "Indian teaching sites, mobile-first learning and official language tutorials; broad course platforms also qualify.",
    groups: [
      group(2, "Apna College", "https://www.apnacollege.in/", "Official courses teach Java/C++, DSA and web development."),
      group(2, "CodeWithHarry", "https://www.codewithharry.com/tutorial/python", "Published Python programming tutorial with syntax, variables and installation lessons."),
      group(3, "Programming Hub", "https://programminghub.io/courses", "Course catalogue includes Python, Java, JavaScript and programming exercises."),
      group(3, "Scaler Topics=Scaler", "https://www.scaler.com/topics/", "Free programming tutorials and courses in the official Topics catalogue."),
      group(3, "Progate", "https://progate.com/", "Japanese learning catalogue teaches Python from variables and loops through practical projects."),
      group(3, "Python Documentation=docs.python.org=Python Docs", "https://docs.python.org/3/tutorial/", "Official Python Tutorial teaches concepts and language features with examples."),
      group(3, "JavaScript.info=The Modern JavaScript Tutorial", "https://javascript.info/", "Full JavaScript language and browser-programming tutorial."),
      group(4, "The Rust Book=The Rust Programming Language=doc.rust-lang.org", "https://doc.rust-lang.org/book/", "Official online programming book teaches Rust with installation and examples."),
    ],
    aliases: { GeeksforGeeks: "GFG", "freeCodeCamp": "Free Code Camp", "MIT OpenCourseWare": "ocw.mit.edu", "MDN Web Docs": "Mozilla Developer Network" },
  },
  "phone-brands": {
    focus: "South Asia, Southeast Asia, Africa, Latin America, sub-brands and discontinued licensed phone brands.",
    groups: [
      group(3, "Nubia;Redmagic;CMF;Acer;Haier;Gigaset;Toshiba;HP=Hewlett-Packard", "List_of_mobile_phone_brands_by_country", "Country-indexed phone-brand list identifies current/former phone brands."),
      group(2, "Jio", "JioPhone", "Jio marketed the released JioPhone feature phone from August 2017."),
      group(4, "Walton;Symphony;Cubot;Umidigi;Archos;Crosscall;SHIFT;Cherry Mobile;MyPhone;Starmobile;Mobicel;Positivo;Multilaser;Lanix;Allview;Casper;General Mobile;LeEco=LeTV;ZUK;Smartisan;Meitu;InFocus;Obi Worldphone;Wileyfox;BQ;Celkon;Intex", "List_of_mobile_phone_brands_by_country", "Reviewed current/former phone brand entries by country."),
      group(4, "Iball", "IBall_(company)", "Company history describes entry into mobile phones and its Andi smartphone range."),
    ],
    aliases: { Xiaomi: "Xiaomi Corporation", "Asus": "ASUSTeK", "Tecno": "Tecno Mobile", "Itel": "Itel Mobile", "BLU Products": "BLU" },
  },
  "computer-brands": {
    focus: "Mini PCs, system integrators, regional laptop brands and historical PCs; server-only companies are not accepted by list membership.",
    groups: [
      group(3, "Google", "Google_Pixelbook", "Google's Pixelbook is a released Chromebook laptop."),
      group(3, "BenQ", "https://www.benq.com/id-id/support/downloads-faq/products/notebook/joybook-c42/video.html", "Official support catalogue identifies the Joybook C42 notebook."),
      group(3, "Walton", "https://waltondigitech.com/laptop", "Official catalogue sells Prelude, Passion, Tamarind and Waxjambu laptops."),
      group(3, "Dynabook", "Dynabook", "Company produces personal computers including former Toshiba laptop lines."),
      group(3, "NZXT", "NZXT", "BLD service supplies assembled gaming PCs in addition to components."),
      group(3, "Digital Storm", "Digital_Storm", "Manufacturer sells gaming desktop and laptop computers."),
      group(3, "Puget Systems", "Puget_Systems", "Company builds desktop workstations and custom computers."),
      group(3, "Shuttle", "Shuttle_Inc.", "Manufacturer produces small-form-factor PCs."),
      group(3, "Zotac", "Zotac", "ZBOX mini-PC line is a personal computer product, beyond the company's graphics cards."),
      group(3, "Hasee", "Hasee", "Chinese manufacturer sells desktop and notebook computers."),
      group(3, "Positivo", "Positivo_Tecnologia", "Brazilian manufacturer produces personal computers and notebooks."),
      group(4, "Eurocom", "Eurocom_Corporation", "Canadian company produces desktop-replacement notebooks."),
      group(4, "Velocity Micro", "Velocity_Micro", "Custom desktop and laptop computer manufacturer."),
      group(4, "Mesh Computers", "Mesh_Computers", "British manufacturer sells personal computers."),
      group(4, "Viglen", "Viglen", "British manufacturer of desktop computers and servers; desktops establish eligibility."),
      group(4, "Zoostorm", "Zoostorm", "Brand sells desktop PCs and laptops."),
      group(4, "Mouse Computer", "Mouse_Computer", "Japanese company manufactures desktop and laptop computers."),
      group(4, "Itautec", "Itautec", "Brazilian company historically manufactured personal computers and notebooks."),
      group(4, "Lanix", "Lanix", "Mexican company manufactures desktop and laptop computers."),
      group(4, "Olidata", "Olidata", "Italian computer manufacturer supplied personal computers and laptops."),
      group(4, "Research Machines=RM", "RM_plc", "History records desktop production from 1978 to 2014, including the RM Nimbus."),
      group(4, "AST Research=AST", "AST_Research", "Historical personal computer manufacturer, later AST Computer."),
      group(4, "Averatec", "Averatec", "Brand produced notebook computers."),
      group(4, "Everex", "Everex", "Historical desktop and notebook computer manufacturer."),
      group(4, "TriGem", "TriGem", "South Korean personal computer manufacturer."),
      group(4, "Zenith Data Systems=ZDS", "Zenith_Data_Systems", "Sold desktop and portable personal computers."),
      group(3, "Chuwi", "https://www.chuwi.com/", "Official catalogue sells laptops and mini PCs."),
      group(4, "Minisforum", "https://www.minisforum.com/", "Official catalogue offers desktop mini-PC product lines."),
      group(4, "Beelink", "https://www.bee-link.com/", "Official catalogue sells Windows/Linux-capable desktop mini PCs."),
      group(3, "Raspberry Pi", "Raspberry_Pi_400", "Pi 400 section describes the integrated keyboard personal computer; bare boards are not the reason for eligibility."),
    ],
    aliases: { MSI: "Micro-Star International", HP: "HP Inc", HCL: "HCLTech;HCL Infosystems", Asus: "ASUSTeK" },
  },
  headphones: {
    focus: "Indian mass-market brands, phone-company earbuds, legacy audio and gaming headsets; verify released products.",
    obsoleteSources: ["https://en.wikipedia.org/wiki/List_of_headphone_manufacturers"],
    groups: [
      group(2, "Noise", "https://www.gonoise.com/collections/wireless-earbuds", "Official wireless earbuds catalogue describes the brand's released earbuds."),
      group(3, "Oppo", "https://www.oppo.com/in/accessories/", "Official catalogue lists Enco earbuds and MH136 wired earphones."),
      group(2, "Boult=GOBOULT=Boult Audio", "https://www.boult.in/", "Official brand site sells wireless earbuds and now uses GOBOULT branding."),
      group(3, "Koss", "https://www.koss.com/", "Official catalogue includes Porta Pro and wired/USB-C headphones."),
      group(3, "Honor", "https://www.honor.com/global/audio/", "Official audio catalogue sells wireless earbuds and earphones."),
      group(3, "Huawei", "https://consumer.huawei.com/en/headphones/", "Official headphones catalogue includes FreeBuds earbuds."),
      group(3, "Redmi", "https://www.mi.com/global/product/redmi-buds-6/", "Official Redmi Buds 6 product establishes the Redmi sub-brand's earbuds."),
    ],
  },
  cameras: {
    focus: "Regional action cameras, historical compact cameras and cinema brands; component makers require a sold standalone camera.",
    groups: [
      group(3, "Akaso;HP;BenQ;Lytro;Minox;GE=General Electric;AgfaPhoto", "List_of_digital_camera_brands", "Rows identify compact/action/light-field cameras sold under these brands, including licensed brands."),
      group(4, "Kinefinity;Z CAM;Kron Technologies;Paper Shoot=PaperShoot;Seagull;Vageeswari;Aigo;Bell & Howell;Medion;Traveler;Tevion;Thomson;ISAW", "List_of_digital_camera_brands", "Rows identify standalone cinema, compact, action and field cameras rather than phone cameras."),
    ],
  },
  consoles: {
    focus: "Released home consoles, handhelds and named hardware variants; add regional Famicom names and do not accept cancelled systems.",
    groups: [
      group(3, "Nintendo DSi=DSi;Nintendo DS Lite=DS Lite;Nintendo 2DS=2DS;New Nintendo 3DS=New 3DS;New Nintendo 2DS XL=New 2DS XL;Game Boy Pocket;Game Boy Advance SP=GBA SP;Game Boy Micro;Game & Watch;Neo Geo Pocket Color=NGPC", "Handheld_game_console", "Released handhelds and hardware variants described in the historical sections."),
      group(4, "Evercade;Analogue Pocket;GP2X;GP2X Wiz;Caanoo;Pandora Console=OpenPandora;TurboExpress;Watara Supervision=Supervision;Microvision", "Handheld_game_console", "Released portable consoles; Pandora console identity is distinct from the music service."),
      group(4, "Sega SG-1000=SG-1000;Atari XEGS;Amstrad GX4000=GX4000;Commodore 64 Games System=C64GS;Commodore CDTV=CDTV;Amiga CD32=CD32;FM Towns Marty;Neo Geo CD;PC-FX;Bally Astrocade=Astrocade;RCA Studio II;Magnavox Odyssey 2=Odyssey 2;Cassette Vision;Super Cassette Vision;VTech CreatiVision=CreatiVision;Emerson Arcadia 2001=Arcadia 2001;SuperGrafx", "List_of_home_video_game_consoles", "Released-systems table, not the cancelled-systems section; add-on-only devices omitted."),
      group(2, "Asus ROG Ally=ROG Ally", "Asus_ROG_Ally", "Released dedicated handheld gaming PC; qualifies for the same reason as Steam Deck."),
      group(3, "Lenovo Legion Go=Legion Go", "Lenovo_Legion_Go", "Dedicated handheld gaming computer released in October 2023."),
      group(3, "MSI Claw A1M=MSI Claw", "MSI_Claw_A1M", "Dedicated gaming handheld released in March 2024."),
      group(4, "GPD Win", "GPD_Win", "Dedicated handheld gaming computer shipped in October 2016."),
    ],
    aliases: { NES: "Famicom;Family Computer", SNES: "Super Famicom;Super NES", "Sega Genesis": "Sega Mega Drive", "GameCube": "Nintendo GameCube;GCN", "PlayStation": "PlayStation 1;PS One", "PSP": "Sony PSP", "Nintendo DS": "NDS", "Atari 2600": "Atari Video Computer System" },
  },
  "operating-systems": {
    focus: "Named Windows releases, regional/mobile systems and Linux distributions; the original boundary already promised named releases.",
    groups: [
      group(0, "Windows 11;Windows 10;Windows 7;Windows XP", "List_of_operating_systems", "Microsoft Windows named releases explicitly qualify, not only the family name."),
      group(2, "Windows 8;Windows 8.1;Windows Vista;Windows 95;Windows 98;Windows 2000;Windows NT;Windows ME;Windows 3.1;Palm OS;KaiOS;SteamOS;LineageOS;GrapheneOS", "List_of_operating_systems", "Named Windows releases and phone/computer operating-system entries."),
      group(3, "CalyxOS;Remix OS;Android-x86;Raspberry Pi OS=Raspbian;Kubuntu;Lubuntu;Xubuntu;Ubuntu MATE;MX Linux;Puppy Linux;Deepin;Parrot OS=Parrot Linux;Rocky Linux;AlmaLinux;EndeavourOS;Garuda Linux", "List_of_Linux_distributions", "Reviewed desktop and Android-derived Linux distribution entries."),
      group(3, "Bada", "Bada", "Samsung mobile operating system released on Wave smartphones."),
    ],
  },
  "game-makers": {
    focus: "Indian and Asian publishers, mobile studios, old arcade publishers and acquired companies; esports-only businesses are not automatically game makers.",
    groups: [
      group(2, "Krafton;PUBG Studios=PUBG Corporation", "https://www.krafton.com/en/studios/pubg/", "Official page labels PUBG Studios developer/publisher and names released PUBG games within Krafton."),
      group(2, "HoYoverse=Cognosphere;miHoYo", "HoYoverse", "Company history identifies miHoYo as game developer and its HoYoverse/Cognosphere international publishing division."),
      group(2, "Miniclip", "https://www.miniclip.com/games", "Official catalogue identifies Miniclip franchises including 8 Ball Pool and Agar.io."),
      group(2, "Garena", "https://www.garena.sg/", "Official developer/publisher page lists Free Fire and regional game publishing."),
      group(3, "SuperGaming", "https://www.supergaming.com/", "Official catalogue includes Indus, MaskGun and Silly Royale."),
      group(2, "King", "https://www.king.com/", "Official catalogue publishes Candy Crush games."),
      group(3, "Halfbrick Studios=Halfbrick", "https://www.halfbrick.com/", "Official studio catalogue includes Fruit Ninja and Jetpack Joyride."),
      group(3, "Imangi Studios=Imangi", "https://www.imangistudios.com/", "Official studio history identifies it as developer of Temple Run."),
      group(3, "Nekki", "https://www.nekki.com/", "Official company catalogue lists Shadow Fight and Vector."),
      group(2, "Niantic", "Niantic_(company)", "Company history identifies the developer of Ingress, Pokemon GO, Pikmin Bloom and Monster Hunter Now."),
      group(3, "ZeptoLab", "https://www.zeptolab.com/", "Official catalogue publishes Cut the Rope games and Bullet Echo."),
      group(2, "NetEase;Nexon;NCsoft;Zynga;Gameloft;Rovio Entertainment=Rovio;Atari;SNK;THQ;THQ Nordic;LucasArts;Telltale Games=Telltale;Koei Tecmo=Tecmo Koei", "List_of_video_game_publishers", "Publisher rows identify released game catalogues and historical publisher activity."),
      group(3, "Acclaim Entertainment=Acclaim;Midway Games=Midway;Sierra Entertainment=Sierra=Sierra On-Line;Interplay Entertainment=Interplay;Eidos Interactive=Eidos;Codemasters;505 Games;Focus Entertainment=Focus Home Interactive;Nacon;Kalypso Media;Daedalic Entertainment;Level-5;GungHo Online Entertainment=GungHo;D3 Publisher;Hudson Soft;Data East;Taito;Sunsoft;Koei;Tecmo;Enix;Square;Infogrames;Ocean Software=Ocean;MicroProse;Apogee Software=Apogee;3D Realms", "List_of_video_game_publishers", "Named publisher entries and game examples; defunct companies and former identities are explicitly allowed."),
    ],
  },
  shopping: {
    focus: "Grocery/quick commerce, South Asian retail and individual online shops as promised by the question.",
    boundary: "Online retailers, marketplaces and classifieds for buying physical goods qualify, including purchases arranged directly with sellers. Digital-only software stores and service-only marketplaces do not.",
    groups: [
      group(1, "JioMart", "https://www.jiomart.com/", "Official shopping site offers groceries, mobiles, electronics and appliances with ordering."),
      group(2, "Daraz", "https://www.daraz.pk/", "Official site sells physical products in Pakistan and describes its South Asian marketplace network."),
      group(1, "Blinkit=Grofers", "Blinkit", "Company history records online grocery ordering and express physical-goods delivery."),
      group(2, "BigBasket", "BigBasket", "Indian online grocer processes grocery orders across Indian cities."),
      group(1, "Zepto", "Zepto_(company)", "Quick-commerce company offers grocery ordering and delivery through its app."),
      group(1, "Apple", "https://www.apple.com/mx/store", "Official online store sells Apple hardware with ordering, payment and delivery options."),
      group(2, "Nike=Nike.com", "https://www.nike.com/w/shoes-y7ok", "Official online shoe catalogue offers physical goods for sale."),
      group(3, "Wish;Gumtree;Kijiji;Shpock;Momo.com;PakWheels;Hum Mart", "List_of_online_marketplaces", "Only physical-goods marketplace/classified entries selected; service-only marketplaces such as Upwork excluded."),
    ],
  },
  payments: {
    focus: "Bangladesh/Pakistan, Southeast Asia, Latin America, gateways and older wallets; currency and card-network names alone excluded.",
    groups: [
      group(2, "bKash", "BKash", "Bangladeshi mobile financial service supports money transfers and payments."),
      group(2, "Mercado Pago", "https://www.mercadopago.com/", "Official service offers online payments, QR payments and money transfers."),
      group(3, "ZaloPay", "https://zalopay.vn/", "Official Vietnamese service offers transfers, bill payment and online shopping payments."),
      group(3, "Nagad;Easypaisa;JazzCash;MobiKwik;PayZapp;PayPay;TrueMoney;PagSeguro;Neteller;Authorize.Net;Dwolla;Shop Pay;BPAY;WebMoney;BitPay", "List_of_online_payment_service_providers", "Provider table lists mobile wallets, online gateways and transfer services; card networks filtered out."),
      group(4, "2C2P;CyberSource;eWAY;Elavon;HitPay;PayMe;OFX;Opayo;Paymentwall;TransferMate;Trustly;Viva Wallet;WePay;Xsolla;Ziina;Qiwi;DigiCash;Ukash;Realex Payments;Red Dot Payment", "List_of_online_payment_service_providers", "Named online payment/transfer providers; historical offerings qualify as in the existing bank."),
    ],
    aliases: { Maya: "PayMaya", Skrill: "Moneybookers", "LINE Pay": "LinePay" },
  },
  maps: {
    focus: "Offline navigation, regional maps, older OS navigation and hiking; booking alone remains excluded.",
    groups: [
      group(3, "Petal Maps;Windows Maps;BlackBerry Maps;iGO;Karta GPS;MapFactor;Navigon;Ovi Maps=Nokia Maps", "Comparison_of_satellite_navigation_software", "Navigation application rows document maps/routing capabilities; historical services allowed."),
      group(4, "Trip4YouMaps", "Comparison_of_satellite_navigation_software", "Named route/map application in the navigation comparison."),
    ],
  },
  "ride-hailing": {
    focus: "Bangladesh and regional taxi/bike providers; explicitly include carpool booking because the wording asks for a ride.",
    boundary: "Apps for booking taxis, cars, auto-rickshaws, motorbike rides or carpool rides, including past services. Food delivery alone does not qualify.",
    groups: [
      group(3, "Pathao", "https://www.pathao.com/", "Official service page offers Bike and Car rides in Bangladesh."),
      group(3, "PickMe", "https://pickme.lk/services/ride", "Official Sri Lankan ride service documents app booking and vehicle selection."),
      group(3, "Yassir", "https://yassir.com/ride-hailing", "Official service offers app-booked car rides with multiple service classes."),
      group(3, "BluSmart", "https://www.bbc.com/news/articles/c62znepddq4o", "BBC describes the former Indian electric ride-hailing service and its suspension of bookings; historical services qualify."),
      group(4, "OBHAI", "https://apps.apple.com/us/app/obhai/id1301252711", "Developer's app listing offers CNG auto-rickshaw and car ride booking."),
    ],
    aliases: { DiDi: "Didi Chuxing;Didi Kuaidi", Ola: "Ola Cabs", inDrive: "inDriver", "Yandex Go": "Yandex Taxi", "Go Taxi": "GO" },
  },
  "ai-chat": {
    focus: "Local chat clients, research assistants and historical assistants; require a conversational product rather than a bare model.",
    groups: [
      group(3, "GPT4All", "https://docs.gpt4all.io/gpt4all_desktop/chats.html", "Official documentation describes desktop chats with locally running language models."),
      group(2, "NotebookLM=Google NotebookLM=Gemini Notebook", "https://support.google.com/notebooklm/answer/16179559?hl=en", "Official NotebookLM help URL resolves to Gemini Notebook chat documentation, describing source-grounded conversational chat."),
    ],
    aliases: { Perplexity: "Perplexity.ai", "Le Chat": "Mistral Chat", "Qwen Chat": "QwenChat", "Microsoft Copilot": "Microsoft Bing Chat" },
  },
  "ai-images": {
    focus: "Specific model releases and built-in product generators; labs alone still require confirmation.",
    groups: [
      group(1, "GPT-4o Image Generation=4o Image Generation", "https://openai.com/index/introducing-4o-image-generation/", "Official announcement describes native GPT-4o image generation."),
      group(2, "GPT Image 1=gpt-image-1", "Text-to-image_model", "Table names OpenAI's GPT Image 1 image-generation model."),
      group(2, "DALL-E 2;DALL-E 3;Stable Diffusion 3=SD3;Stable Diffusion 3.5=SD3.5", "Text-to-image_model", "Named image-model versions in the article/table; versions qualify as models under this boundary."),
      group(2, "Stable Diffusion XL=SDXL", "https://stability.ai/blog/stable-diffusion-sdxl-1-announcement", "Official SDXL 1.0 release announces downloadable text-to-image generation model weights."),
      group(4, "HiDream", "Text-to-image_model", "Table identifies released text-to-image model HiDream, April 2025, by HiDream-AI."),
    ],
    aliases: { "Bing Image Creator": "Image Creator from Microsoft Designer", "FLUX": "FLUX.1", "AUTOMATIC1111": "Stable Diffusion WebUI;A1111", "WOMBO Dream": "Wombo" },
  },
  passwords: {
    focus: "Historical managers, OS utilities and browser-integrated saving; deterministic password generation alone is not storage.",
    text: "Name an app people have used to save and manage passwords.",
    boundary: "Apps with dedicated password-storage features, including built-in browser/OS managers, past or present. Generic notes and generators that do not save passwords do not qualify.",
    groups: [
      group(3, "Firefox Lockwise=Lockwise;KeePassX;Microsoft Autofill;Myki", "List_of_password_managers", "Named stored-password managers, including deprecated products."),
      group(3, "Yojimbo", "https://www.barebones.com/products/yojimbo/tour-encryption.html", "Official tour documents dedicated Password items, encrypted by default and unlocked for viewing with a master password."),
      group(3, "Keychain Access", "https://support.apple.com/guide/keychain-access/if-you-need-to-update-your-keychain-password-kyca2429/mac", "Official instructions describe passwords saved in the keychain and managing them through Keychain Access."),
      group(5, "Meldium;Mitro;oneID", "List_of_password_managers", "Historical password-manager rows; past apps now explicitly allowed in wording."),
      group(3, "Vivaldi", "https://help.vivaldi.com/desktop/privacy/password-management/", "Official browser help documents saving and managing account passwords."),
    ],
    remove: ["LessPass"],
  },
  antivirus: {
    focus: "Regional and historical security suites, with independent lab/official product evidence instead of a broken comparison URL.",
    obsoleteSources: ["https://en.wikipedia.org/wiki/Comparison_of_antivirus_software"],
    groups: [
      group(3, "PC Matic", "https://www.pcmatic.com/", "Official product describes antivirus, malware protection and application allowlisting."),
      group(4, "Total Defense", "https://www.totaldefense.com/", "Official Essential Anti-Virus and Internet Security products protect against malware."),
      group(3, "ZoneAlarm Free Antivirus=ZoneAlarm Antivirus=ZoneAlarm", "https://www.zonealarm.com/software/free-antivirus", "Official product provides antivirus and anti-spyware protection."),
      group(4, "BullGuard", "https://www.av-test.org/en/antivirus/home-windows/manufacturer/bullguard/", "Independent AV-TEST records tests of BullGuard Internet Security."),
    ],
    aliases: { "K7 Total Security": "K7", "Spybot Search & Destroy": "Spybot Search and Destroy", "Microsoft Defender": "Defender Antivirus;Microsoft Defender Antivirus" },
  },
  vpn: {
    focus: "Additional consumer and privacy VPN services; do not infer that a protocol or DNS resolver is a VPN service.",
    groups: [
      group(3, "PrivadoVPN", "https://privadovpn.com/", "Official product offers VPN servers and encrypted connections."),
      group(4, "NymVPN;Amnezia VPN;SaferVPN", "Comparison_of_virtual_private_network_services", "Named VPN service entries and protocol/service features, including past services."),
    ],
    aliases: { Mullvad: "Mullvad VPN", TunnelBear: "TunnelBear VPN", "Private Internet Access": "Private Internet Access VPN", "F-Secure Freedome": "Freedome VPN" },
  },
};

export function applyCoverageReview(questions: QuestionDefinition[]): QuestionDefinition[] {
  if (questions.length !== Object.keys(COVERAGE_REVIEW).length) throw new Error("Every Daily question requires a coverage review");
  return questions.map((question) => {
    const review = COVERAGE_REVIEW[question.id];
    if (!review) throw new Error(`Missing coverage review: ${question.id}`);
    const removed = new Set((review.remove ?? []).map(identityKey));
    const entries = new Map<string, { name: string; aliases: Set<string>; tier: number }>();
    const evidence: Record<string, EligibilityEvidence[]> = {};
    question.tiers.forEach((band, tier) => band.split(";").forEach((entry) => {
      const [name, ...aliases] = entry.split("=").map((part) => part.trim());
      if (!removed.has(identityKey(name))) entries.set(identityKey(name), { name, aliases: new Set(aliases), tier });
    }));
    for (const item of review.groups) {
      if (!Number.isInteger(item.tier) || item.tier < 0 || item.tier > 5) throw new Error(`Invalid review tier: ${question.id}`);
      for (const entry of item.entries.split(";")) {
        const [name, ...aliases] = entry.split("=").map((part) => part.trim());
        const id = identityKey(name);
        if (!id || removed.has(id)) throw new Error(`Invalid reviewed entry: ${question.id}/${name}`);
        const existing = entries.get(id);
        const value = existing ?? { name, aliases: new Set<string>(), tier: item.tier };
        aliases.forEach((alias) => value.aliases.add(alias));
        entries.set(id, value);
        (evidence[id] ??= []).push({ source: item.source, basis: item.basis, reviewedAt: "2026-12-05" });
      }
    }
    for (const [name, aliases] of Object.entries(review.aliases ?? {})) {
      const entry = entries.get(identityKey(name));
      if (!entry) throw new Error(`Missing alias target: ${question.id}/${name}`);
      aliases.split(";").forEach((alias) => entry.aliases.add(alias));
    }
    const tiers: [string, string, string, string, string, string] = ["", "", "", "", "", ""];
    for (let tier = 0; tier < tiers.length; tier++) {
      tiers[tier] = [...entries.values()].filter((entry) => entry.tier === tier)
        .map((entry) => [entry.name, ...entry.aliases].join("=")).join(";");
    }
    return {
      ...question, version: "2026-12-v3", tiers, evidence,
      text: review.text ?? question.text,
      boundary: review.boundary ?? question.boundary,
      sources: [...new Set([...question.sources.filter((source) => !review.obsoleteSources?.includes(source)), ...review.groups.map((item) => item.source)])],
      clarifications: { ...question.clarifications, ...review.clarifications },
    };
  });
}
