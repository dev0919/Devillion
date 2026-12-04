import { identityKey } from "./normalize";
import type { QuestionDefinition } from "./types";
import { EXPANSION_EVIDENCE } from "./expansion-evidence";

// Compiled independently: these aliases must never mutate the published v3 bank.
type Review = Omit<QuestionDefinition, "version" | "sources" | "evidence"> & {
  source: string;
  basis: string;
  supplements?: { source: string; basis: string; tier: number; entries: string }[];
  excluded: string;
};
const wiki = (page: string) => `https://en.wikipedia.org/wiki/${page}`;
export const EXPANSION_REVIEW: Review[] = [
  {
    id: "spreadsheets", category: "startups", cluster: "productivity", kind: "software",
    text: "Name an app for working with spreadsheets.",
    boundary: "Spreadsheet editors and suites containing one, including spreadsheet-database hybrids and historical software. File formats and database-only tools do not qualify.",
    source: wiki("List_of_spreadsheet_software"), basis: "Spreadsheet product entries identify an editable cell-based spreadsheet or an office suite containing one; historical and hybrid entries are included.",
    tiers: ["Microsoft Excel=Excel;Google Sheets", "Apple Numbers=Numbers;LibreOffice Calc=LibreOffice;WPS Spreadsheets=WPS Office;Airtable;Smartsheet", "Zoho Sheet;Apache OpenOffice Calc=OpenOffice Calc=OpenOffice;OnlyOffice;Gnumeric;Coda", "PlanMaker=SoftMaker PlanMaker;Calligra Sheets;Collabora Online Calc=Collabora Online;Quattro Pro;Lotus 1-2-3=Lotus 123", "VisiCalc;SuperCalc;Microsoft Multiplan=Multiplan;Microsoft Works;AppleWorks=ClarisWorks;IBM Lotus Symphony;StarOffice Calc;Pyspread", "GNU Oleo=Oleo;Siag;sc;Sheetster;EditGrid;iRows;JotSpot Tracker;Lotus Improv;Quantrix;Resolver One;Wingz;As-Easy-As;Boeing Calc;PlanPerfect;3D-Calc;DADiSP;GeoGebra"],
    supplements: [{ source: "https://github.com/audreyt/ethercalc", basis: "EtherCalc provides a web spreadsheet that multiple people can edit collaboratively.", tier: 4, entries: "EtherCalc" }],
    excluded: "ExtenXLS is an SDK rather than an end-user spreadsheet; CSV and XLSX are formats. Generic Calc is ambiguous between separately scored products.",
  },
  {
    id: "presentations", category: "startups", cluster: "productivity", kind: "software",
    text: "Name an app for creating presentations.",
    boundary: "Tools for authoring slides or visual presentations, including office suites, code-based slide tools and discontinued products. Viewer-only and hosting-only services do not qualify.",
    source: wiki("List_of_presentation_programs"), basis: "Presentation-authoring entries cover slide editors, office-suite presentation components and historical authoring software; viewers and unrelated word processors are omitted.",
    tiers: ["Microsoft PowerPoint=PowerPoint;Google Slides;Canva", "Apple Keynote=Keynote;Prezi;LibreOffice Impress=LibreOffice;WPS Presentation=WPS Office", "Zoho Show;Microsoft Sway=Sway;Apache OpenOffice Impress=OpenOffice Impress=OpenOffice;OnlyOffice;Mentimeter", "SoftMaker Presentations=FreeOffice Presentations;Corel Presentations;Calligra Stage;Collabora Online;Hancom Show=Hancom Office;Polaris Office", "Beamer;Marp;Harvard Graphics;Lotus Freelance Graphics;Adobe Persuasion;AppleWorks;IBM Lotus Symphony;SlideRocket", "MagicPoint;Powerdot;Spice-Up;Presenton;NCH ExpressPoints=ExpressPoints;CA-Cricket Presents=Cricket Presents;Gobe Productive;IBM Storyboard Plus;NeoOffice"],
    supplements: [{ source: "https://gamma.app/", basis: "Gamma generates and edits visual presentations from a prompt or document.", tier: 2, entries: "Gamma" }, { source: "https://revealjs.com/", basis: "The reveal.js framework authors interactive HTML slide presentations.", tier: 4, entries: "reveal.js=revealjs" }],
    excluded: "SlideShare hosts decks; PowerPoint Viewer only displays them. Bean, Baraha and Jarte in the source list do not establish presentation authoring.",
  },
  {
    id: "pdf-apps", category: "startups", cluster: "documents", kind: "software",
    text: "Name an app that can read or edit PDF files.",
    boundary: "End-user PDF readers, editors and annotation tools, including browsers with built-in PDF viewing and office apps that import PDFs. PDF-producing printer drivers and programming libraries alone do not qualify.",
    source: wiki("List_of_PDF_software"), basis: "Reader, editor and annotation entries describe opening existing PDFs; library-only and create-only entries are excluded.",
    tiers: ["Adobe Acrobat=Acrobat=Adobe Reader=Acrobat Reader;Google Chrome;Microsoft Edge", "Foxit PDF Reader=Foxit Reader=Foxit;Apple Preview=Preview;Mozilla Firefox=Firefox;Safari;Smallpdf", "PDF-XChange Editor=PDF XChange;Nitro PDF=Nitro;PDF Expert;Sumatra PDF=SumatraPDF;Xodo;WPS Office;LibreOffice Draw", "Okular;Evince;PDFgear;Sejda;PDFsam;DocHub;Master PDF Editor;Wondershare PDFelement=PDFelement", "MuPDF;Xpdf;Skim;STDU Viewer;Soda PDF;Bluebeam Revu=Bluebeam;ABBYY FineReader=FineReader;Inkscape", "Atril;Zathura;qpdfview;Javelin PDF Reader;Foxit PDF Editor;Xournal++;PDFedit;PDF Arranger;Universal Viewer"],
    excluded: "PDFBox, iText and Poppler are libraries; PDFCreator and CutePDF Writer do not alone establish reading or editing existing PDFs.",
  },
  {
    id: "audio-editing", category: "startups", cluster: "creation", kind: "software",
    text: "Name an app for recording or editing audio.",
    boundary: "Audio recorders, waveform editors and music-production workstations, including historical tools. Playback-only apps and audio file formats do not qualify.",
    source: wiki("Comparison_of_digital_audio_editors"), basis: "Digital audio editor and workstation rows identify recording, waveform editing or multitrack audio production.",
    tiers: ["Audacity;GarageBand;FL Studio=FruityLoops", "Adobe Audition=Audition;Ableton Live=Ableton;Logic Pro=Logic;Pro Tools", "REAPER;Cubase;Studio One;Sound Forge;WavePad;Ocenaudio;Ardour", "LMMS;Reason;Bitwig Studio=Bitwig;Cakewalk;Nuendo;ACID Pro;GoldWave", "Tracktion Waveform=Waveform;Mixcraft;Digital Performer;Samplitude;Sequoia;Renoise;Hindenburg Journalist;Wavosaur", "Qtractor;Traverso DAW=Traverso;MusE;Rosegarden;Jokosher;Sweep;ReZound;Kwave;mhWaveEdit;Frinika;Ecasound"],
    excluded: "Spotify and Winamp are not audio editors. Plugin effects alone are outside this app-level question.",
  },
  {
    id: "video-players", category: "internet", cluster: "entertainment", kind: "software",
    text: "Name an app that can play local video files.",
    boundary: "Software that opens and plays video files stored on your device, including media centers and historical players. Subscription streaming services alone do not qualify.",
    source: wiki("Comparison_of_video_player_software"), basis: "Video-player comparison rows describe local media playback rather than a streaming catalogue subscription.",
    tiers: ["VLC media player=VLC;Windows Media Player=WMP;QuickTime Player=QuickTime", "MX Player;KMPlayer;PotPlayer;Kodi=XBMC;RealPlayer", "Media Player Classic=MPC;MPC-HC=Media Player Classic Home Cinema;MPC-BE=Media Player Classic Black Edition;mpv;GOM Player;Plex;IINA", "MPlayer;SMPlayer;DivX Player;BS.Player=BSPlayer;ALLPlayer;5KPlayer;Infuse;Elmedia Player", "Zoom Player;GNOME Videos=Totem;Bomi;Kaffeine;Dragon Player;Parole;Xine;xine-ui", "Celluloid=GNOME MPV;Banshee;Miro=Democracy Player;SPlayer;MediaPortal;MythTV;Movist"],
    excluded: "Netflix and Disney+ are catalogue services. Streaming access alone does not qualify a product.",
  },
  {
    id: "screen-recording", category: "startups", cluster: "capture", kind: "software",
    text: "Name an app that can record your screen.",
    boundary: "Software with screen-video capture, including operating-system recording tools and editors with capture. Screenshot-only tools and capture hardware alone do not qualify.",
    source: wiki("Comparison_of_screencasting_software"), basis: "Screencasting comparison entries identify recording desktop or application activity into video.",
    tiers: ["OBS Studio=OBS=Open Broadcaster Software;Loom;Camtasia", "Bandicam;QuickTime Player;Xbox Game Bar=Game Bar;ScreenFlow;Snagit", "ShareX;Screencast-O-Matic=ScreenPal;Screencastify;CamStudio;Fraps;Debut Video Capture=Debut;FlashBack", "ActivePresenter;Adobe Captivate;Wondershare DemoCreator=DemoCreator;Movavi Screen Recorder;Icecream Screen Recorder;Apowersoft Screen Recorder;AZ Screen Recorder", "SimpleScreenRecorder;Kazam;vokoscreenNG=Vokoscreen;RecordMyDesktop;ScreenStudio;Kap;Peek;Screenflick", "xvidcap;Istanbul;Taksi;Wink;Webinaria;FlashBack Express;Freeseer;Screenium;Capture Fox"],
    excluded: "Greenshot is screenshot-focused; an Elgato capture card is hardware. Vendor names alone are not interchangeable with recording apps.",
  },
  {
    id: "3d-modeling", category: "startups", cluster: "creation", kind: "software",
    text: "Name an app for making 3D models.",
    boundary: "3D modeling, sculpting and CAD software, including web apps and discontinued tools. Render-only tools and model-file formats alone do not qualify.",
    source: wiki("List_of_3D_modeling_software"), basis: "Modeling application rows identify geometry creation or editing, including CAD and digital sculpting.",
    tiers: ["Blender;SketchUp;AutoCAD", "Autodesk Maya=Maya;Autodesk 3ds Max=3ds Max=3D Studio Max;Tinkercad;ZBrush;Cinema 4D=C4D", "Fusion 360=Autodesk Fusion;SolidWorks;FreeCAD;Rhino=Rhinoceros 3D;Houdini;Onshape;Shapr3D", "MODO;LightWave 3D=LightWave;3D-Coat=3DCoat;Mudbox;Sculptris;Wings 3D;OpenSCAD;Solid Edge", "Creo;NX=Siemens NX;CATIA;BricsCAD;DesignSpark Mechanical;Plasticity;Meshmixer;Daz Studio;Hexagon;Carrara", "Anim8or;Art of Illusion;AC3D;Amapi;Aladdin4D;K-3D;Metasequoia;Nendo;Silo;TrueSpace;3DCrafter;3D Slash;SolveSpace;Ayam;Seamless3d"],
    excluded: "V-Ray is a renderer, STL is a file format, and Autodesk is a company rather than a specific modeling app.",
  },
  {
    id: "animation", category: "startups", cluster: "creation", kind: "software",
    text: "Name an app for making 2D animations.",
    boundary: "Software that authors frame-by-frame, vector, stop-motion or timeline-based 2D animation, including multipurpose drawing and 3D tools with 2D animation features. Playback alone does not qualify.",
    source: wiki("List_of_2D_animation_software"), basis: "2D-animation authoring entries include raster, vector, stop-motion and multipurpose applications with animation workflows.",
    tiers: ["Adobe Animate=Animate=Adobe Flash=Macromedia Flash;Blender;Adobe After Effects=After Effects", "Krita;Procreate Dreams;FlipaClip;Toon Boom Harmony=Harmony;Pencil2D;Adobe Photoshop", "OpenToonz;Synfig Studio=Synfig;Moho=Anime Studio;Toon Boom Storyboard Pro=Storyboard Pro;TVPaint;Clip Studio Paint", "TupiTube=Tupi;Animation Desk;RoughAnimator;Adobe Character Animator;Dragonframe;Stop Motion Studio;Aseprite", "PAP=Plastic Animation Paper;Animation Paper;DigiCel FlipBook=FlipBook;CelAction2D;CACANi;Cartoon Animator=CrazyTalk Animator;Toonz;RETAS", "Tahoma2D;Enve;Express Animate;Pivot Animator=Pivot;Stykz;Stick Nodes;EasyToon;GraphicsGale;Piskel;Kage Studio;Wick Editor;CreaToon"],
    excluded: "YouTube and GIF are not authoring apps. Procreate Dreams is distinct from the original Procreate app.",
  },
  {
    id: "file-archives", category: "programming", cluster: "file-tools", kind: "software",
    text: "Name a tool for compressing or unpacking files.",
    boundary: "Named archiving or compression programs, including command-line utilities and file managers with archive support. Archive formats alone do not qualify.",
    source: wiki("Comparison_of_file_archivers"), basis: "Archiver comparison rows identify software that creates, extracts or manages compressed archives; format names are accepted only when also an actual tool name.",
    tiers: ["7-Zip=7zip;WinRAR;WinZip", "PeaZip;Bandizip;The Unarchiver;Keka;gzip;tar", "bzip2;xz;zstd=Zstandard;RAR;Zip=Info-ZIP Zip;UnZip=Info-ZIP UnZip;Ark;File Roller=GNOME Archive Manager", "PowerArchiver;IZArc;HaoZip;Zipware;B1 Free Archiver=B1;Ashampoo ZIP;ALZip;StuffIt;Xarchiver", "FreeArc;p7zip;Engrampa;Zipeg;WinAce;TUGZip;UltimateZip;ZipGenius;ExtractNow", "Arj;LHA=LHa;Zoo;PAQ;LRZIP;Lzip;LZOP;DAR;Universal Extractor;cabextract;unar;The Archive Browser"],
    excluded: "7z and ZIPX are formats, not apps. gzip, tar and zip are also real executable names and therefore qualify.",
  },
  {
    id: "file-managers", category: "programming", cluster: "file-tools", kind: "software",
    text: "Name an app for browsing files and folders.",
    boundary: "Graphical or terminal file managers, including integrated file-management modes. Filesystems and single-purpose listing commands alone do not qualify.",
    source: wiki("Comparison_of_file_managers"), basis: "File-manager comparison entries identify interactive local file and folder browsing, including terminal and integrated managers.",
    tiers: ["Windows File Explorer=File Explorer=Windows Explorer;Apple Finder=Finder;Files by Google=Google Files", "Total Commander;ES File Explorer;Solid Explorer;Dolphin;GNOME Files=Nautilus;Samsung My Files=My Files", "Thunar;Nemo;Directory Opus=DOpus;Double Commander;Midnight Commander=MC;XYplorer;FreeCommander", "Q-Dir;One Commander;Explorer++;Multi Commander;Far Manager=FAR;X-plore File Manager=X-plore;FX File Explorer;MiXplorer", "PCManFM;Krusader;Konqueror;muCommander;GNOME Commander;Path Finder;ForkLift;Commander One", "ranger;nnn;vifm;lf;Dired;emelFM2;Sunflower;Worker;SpaceFM;ROX-Filer;Xfe;DOS Navigator;Norton Commander"],
    excluded: "NTFS and ext4 are filesystems; ls and dir list files but are not interactive managers.",
  },
  {
    id: "email-clients", category: "internet", cluster: "communication", kind: "software",
    text: "Name an app for reading and sending email.",
    boundary: "Desktop, mobile, terminal and web email clients, including hosted webmail interfaces and historical apps. Email protocols and mail servers without a user mail interface do not qualify.",
    source: wiki("Comparison_of_email_clients"), basis: "Email-client comparison rows describe end-user mail reading and composition; includes webmail and historical clients.",
    tiers: ["Gmail;Microsoft Outlook=Outlook;Apple Mail=Mail.app", "Mozilla Thunderbird=Thunderbird;Yahoo Mail;Samsung Email;Proton Mail=ProtonMail;Spark Mail=Spark", "eM Client;Mailbird;BlueMail;K-9 Mail=K9 Mail;FairEmail;Airmail;Edison Mail;Canary Mail", "Evolution;Geary;Claws Mail;Sylpheed;Mailspring;The Bat!;Postbox;Foxmail;Aqua Mail", "Mutt;NeoMutt;Alpine;Pine;Pegasus Mail;Eudora;Opera Mail;Windows Live Mail;IncrediMail;Newton Mail", "Balsa;KMail;Trojitá;SquirrelMail;Roundcube;RainLoop;Horde IMP;Zimbra;SeaMonkey;Gnus;Wanderlust;Sup;Notmuch"],
    excluded: "IMAP and SMTP are protocols; Postfix and Exim are mail-transfer servers.",
  },
  {
    id: "calendars", category: "startups", cluster: "productivity", kind: "software",
    text: "Name an app for keeping a calendar or scheduling appointments.",
    boundary: "Calendar and appointment-booking software, including integrated mail calendars and discontinued apps. Static date displays and file formats alone do not qualify.",
    source: wiki("List_of_calendaring_software"), basis: "Calendar examples describe creating events, sharing availability or scheduling appointments.",
    tiers: ["Google Calendar;Apple Calendar=iCal;Microsoft Outlook=Outlook", "Yahoo Calendar;Windows Calendar;Mozilla Thunderbird=Thunderbird", "Windows Live Calendar;Dayhaps;DayViewer", "Calendar.online;Lightning=Thunderbird Lightning", "Microsoft Exchange=Exchange", "Unix calendar"],
    supplements: [{ source: "https://zapier.com/blog/best-calendar-apps/", basis: "Calendar-app review describes personal and team event scheduling, calendar views and booking integrations.", tier: 2, entries: "Fantastical;Notion Calendar=Cron;Calendar.com;Calendly;Reclaim.ai=Reclaim;Motion;Vimcal;Morgen;BusyCal;TimeTree;Any.do;TickTick;Todoist;Microsoft Teams;Doodle;SavvyCal;Cal.com;Zoho Calendar;Proton Calendar;Teamup;Cozi;Business Calendar 2;DigiCal;aCalendar;Amie;Sunsama" }],
    excluded: "ICS and iCalendar are data formats; cal merely prints a date grid. App-specific scheduling evidence is required for task managers.",
  },
  {
    id: "feed-readers", category: "internet", cluster: "reading", kind: "software",
    text: "Name an app or service for following RSS news feeds.",
    boundary: "RSS or Atom feed readers, including integrated browser and mail readers and discontinued services. News sites without a feed-subscription feature and feed formats alone do not qualify.",
    source: wiki("Comparison_of_feed_aggregators"), basis: "Feed-aggregator comparison entries identify subscription and reading support for RSS or Atom feeds.",
    tiers: ["Feedly;Flipboard;Google Reader", "Inoreader;NewsBlur;Feedbin;Reeder;Mozilla Thunderbird=Thunderbird", "NetNewsWire;The Old Reader;FreshRSS;Tiny Tiny RSS=TT-RSS;Feeder;Feedbro;Readwise Reader", "QuiteRSS;RSS Guard;Liferea;Akregator;Miniflux;BazQux Reader;News360;Bloglines", "Newsboat;Newsbeuter;Vienna;RSSOwl;SharpReader;FeedDemon;Awasu;GreatNews;RSS Bandit", "Elfeed;Gnus;Snownews;Rawdog;Sismics Reader;CommaFeed;Stringer;Winds;Yarr;Sage;Brief;Omea Reader"],
    excluded: "RSS and Atom are formats, not readers. A news publisher does not qualify merely for offering an RSS feed.",
  },
  {
    id: "ebook-reading", category: "internet", cluster: "reading", kind: "software",
    text: "Name an app for reading ebooks.",
    boundary: "Software for reading digital books, comics or PDFs, including library-borrowing apps and discontinued readers. Hardware devices and book shops without an in-app reader do not qualify.",
    source: wiki("Comparison_of_e-book_formats"), basis: "Format-support and reader sections identify applications that display electronic-book content; device-only entries are excluded.",
    tiers: ["Amazon Kindle=Kindle;Apple Books=iBooks;Google Play Books", "Kobo Books=Kobo;Adobe Acrobat;Calibre;Libby;Wattpad", "Moon+ Reader=Moon Reader;FBReader;Aldiko;Adobe Digital Editions;Sumatra PDF;NOOK;ReadEra", "Cool Reader;KOReader;PocketBook Reader;BookFusion;Bluefire Reader;OverDrive;Hoopla;Scribd;Everand", "Icecream Ebook Reader;Freda;Lithium;Librera Reader=Librera;Bookari=Mantano Reader;Marvin;KyBook;MapleRead", "STDU Viewer;Okular;Evince;Microsoft Reader;Mobipocket Reader;Stanza;iSilo;eReader;Lucidor;Foliate;Thorium Reader"],
    excluded: "Kindle Paperwhite is hardware; EPUB is a format. Kindle alone denotes the reading app as well as the product family.",
  },
  {
    id: "translation", category: "ai", cluster: "language-tools", kind: "software",
    text: "Name a tool that can translate text between languages.",
    boundary: "Machine-translation apps, services and engines, including chat assistants with translation ability and historical systems. Dictionaries without translation and human agencies alone do not qualify.",
    source: wiki("Comparison_of_machine_translation_applications"), basis: "Machine-translation comparison entries describe automated text translation between natural languages.",
    tiers: ["Google Translate;DeepL;Microsoft Translator=Bing Translator", "Apple Translate;Naver Papago=Papago;Yandex Translate;Reverso", "Baidu Translate=Baidu Fanyi;SYSTRAN;PROMT;Amazon Translate;IBM Watson Language Translator", "Apertium;Babylon;NiuTrans;GramTrans", "Moses;OpenLogos;Anusaaraka;Moses for Mere Mortals" , "Pharaoh"],
    supplements: [{ source: wiki("Machine_translation"), basis: "Named translation systems and services illustrate automated translation, including historical systems and neural language models.", tier: 3, entries: "ChatGPT;Claude;Gemini;Babel Fish=Yahoo Babel Fish;Lingvanex;iTranslate;Youdao Translate;Sogou Translate;Bing;Translate.com;Argos Translate;LibreTranslate;ModernMT;Marian;Bergamot;OPUS-MT;Meta NLLB=NLLB;IndicTrans2" }],
    excluded: "Duolingo lessons do not alone establish a text translation service; UTF-8 is an encoding. Manufacturer names are not model names.",
  },
  {
    id: "language-learning", category: "internet", cluster: "learning", kind: "service",
    text: "Name an app or website for learning a spoken language.",
    boundary: "Digital language courses, tutoring, conversation exchanges and study tools with language-learning material. Paper-only courses and programming-language lessons do not qualify.",
    source: wiki("List_of_language_self-study_programs"), basis: "Digital course and app entries identify spoken-language study material or practice; print-only programs are excluded.",
    tiers: ["Duolingo;Babbel;Rosetta Stone", "Busuu;Memrise;Mondly;Drops;Pimsleur", "Mango Languages;LingQ;Lingvist;Tandem;Quizlet;Language Reactor;50Languages", "Transparent Language;Pronunciator;EuroTalk;BBC Languages;Berlitz;Alison;FirstVoices", "Foreign Service Institute=FSI;DLI GLOSS=GLOSS;Smigin;Peace Corps language courses;Living Tongues" , "uTalk"],
    supplements: [{ source: "https://www.alllanguageresources.com/", basis: "Language-resource reviews describe digital courses, tutoring marketplaces, exchanges and language study apps.", tier: 3, entries: "HelloTalk;italki;Preply;LingoDeer;HelloChinese;ChineseSkill;ELSA Speak=ELSA;Speak;FluentU;Yabla;Clozemaster;Lingopie;Beelinguapp;Toucan;WaniKani;Bunpro;Renshuu;Anki;LingoHut" }],
    excluded: "Codecademy teaches code; a paperback-only course is not an app or website. Generic dictionary brands require digital learning evidence.",
  },
  {
    id: "film-streaming", category: "internet", cluster: "entertainment", kind: "service",
    text: "Name an online service for watching movies or TV shows.",
    boundary: "On-demand, rental, catch-up and linear-streaming services with movie or television catalogues, including regional and discontinued services. Local-only players do not qualify.",
    source: wiki("List_of_streaming_media_services"), basis: "Video-streaming service entries identify film or television catalogues; music-only services are omitted.",
    tiers: ["Netflix;Amazon Prime Video=Prime Video;Disney+" , "Hulu;HBO Max=Max;Apple TV+=Apple TV Plus;YouTube;Peacock;Paramount+", "JioHotstar=Hotstar;ZEE5;SonyLIV;JioCinema;Tubi;Pluto TV;Crunchyroll;BBC iPlayer", "MUBI;Criterion Channel;Rakuten TV;Viki;Viu;iQIYI;Tencent Video;Youku;Bilibili;Plex", "Kanopy;Hoopla;Fandango at Home=Vudu;The Roku Channel;Sling TV;Fubo;Philo;NOW;ITVX;Channel 4;My5;STV Player", "Shahid;OSN+;Showmax;Iflix;WeTV;Binge;Stan;Acorn TV;BritBox;Hayu;U-NEXT;ABEMA;Niconico;Curiosity Stream;Nebula;FilmRise;Freevee;FilmStruck;Quibi"],
    excluded: "VLC and QuickTime are local players. HBO Max and Max are a renamed service, while Hotstar and JioCinema historical identities are reviewed separately.",
  },
  {
    id: "food-delivery", category: "startups", cluster: "commerce", kind: "service",
    text: "Name an app or website for ordering restaurant food.",
    boundary: "Restaurant meal ordering for delivery or pickup, including chains' ordering apps, regional services and discontinued platforms. Grocery-only stores and restaurant-review-only sites do not qualify.",
    source: wiki("Online_food_ordering"), basis: "Online food-ordering examples describe placing restaurant meal orders for delivery or pickup.",
    tiers: ["Uber Eats;DoorDash;Swiggy;Zomato", "Grubhub;Deliveroo;Just Eat;Foodpanda;Domino's=Dominos;McDonald's=McDonalds", "GrabFood;GoFood;Meituan;Ele.me;Talabat;HungerStation;Careem Food;Glovo", "Wolt;Bolt Food;Dunzo;EatSure;Faasos;FreshMenu;Box8;EatClub;Pizza Hut;KFC;Starbucks", "Seamless;Postmates;Caviar;ChowNow;Toast TakeOut;Slice;Olo;EatStreet;BeyondMenu;Delivery.com", "Menulog;SkipTheDishes=Skip;Mr D;Takeaway.com;Lieferando;Thuisbezorgd;Pyszne.pl;Baidu Waimai;Foodler;Foodora;Otlob;PedidosYa;iFood;Rappi;Demae-can"],
    excluded: "OpenTable reservations are not food orders; Zepto and Blinkit grocery delivery alone are insufficient. A later meal feature needs separate evidence.",
  },
  {
    id: "travel-booking", category: "startups", cluster: "travel", kind: "service",
    text: "Name an app or website for booking travel or accommodation.",
    boundary: "Services that book flights, trains, buses, hotels, holiday stays or travel activities, including direct operator sites and historical services. Maps, travel blogs and comparison-only sites without a booking path do not qualify.",
    source: wiki("Online_travel_agency"), basis: "Travel agency and booking-platform examples identify reservation or booking services for transport and accommodation.",
    tiers: ["Booking.com;Airbnb;Expedia", "MakeMyTrip;Agoda;Hotels.com;Trip.com;Vrbo;IRCTC", "Goibibo;Cleartrip;Yatra;EaseMyTrip;ixigo;redBus;AbhiBus;Trainline;Omio", "Travelocity;Orbitz;Priceline;Hotwire;Hopper;Klook;KKday;GetYourGuide;Viator;Hostelworld", "Traveloka;Tiket.com;Pegipegi;Rakuten Travel;Jalan;JTB;Ctrip;Qunar;Fliggy;eDreams;Opodo;lastminute.com", "Despegar;Decolar;Almosafer;Musafir;Akbar Travels;TBO;HotelTonight;HRS;Ostrovok;ZenHotels;Kiwi.com;CheapOair;Cheaptickets"],
    excluded: "Google Maps supplies navigation rather than directly booking travel. Metasearch-only entries require a documented booking path before inclusion.",
  },
  {
    id: "job-search", category: "startups", cluster: "careers", kind: "service",
    text: "Name a website or app for finding jobs or freelance work.",
    boundary: "Job boards, recruiting marketplaces, freelance platforms and classifieds with job listings, including regional and discontinued sites. Employer-review-only sites without listings do not qualify.",
    source: wiki("List_of_employment_websites"), basis: "Employment website rows identify job listings, recruiting or freelance-work opportunities, including government and regional boards.",
    tiers: ["LinkedIn;Indeed;Naukri.com=Naukri", "Glassdoor;Monster=Monster.com;Upwork;Freelancer.com=Freelancer;ZipRecruiter", "CareerBuilder;SimplyHired;Dice=Dice.com;Internshala;TimesJobs;SEEK;JobStreet;Wellfound=AngelList Talent", "Adzuna;Reed=Reed.co.uk;CV-Library;USAJobs;Rozee.pk=Rozee;PeoplePerHour;Guru.com=Guru;Snagajob;The Muse", "Craigslist;Gumtree;Kijiji;JobServe;Workopolis;XING;Kalibrr;TheLadders=Ladders;WayUp;AfterCollege", "Jobindex;JobTiger;Insidetrak;CareerArc;CareerStructure;Canadian Job Bank=Job Bank;Universal Jobmatch;Trovit;Oodle;Working in Canada;IAESTE"],
    excluded: "A company merely having employees is insufficient. AngelList Talent is a historical product alias, not every AngelList investment service.",
  },
  {
    id: "game-stores", category: "internet", cluster: "gaming", kind: "service",
    text: "Name an online store or subscription for getting video games.",
    boundary: "Digital game stores, download portals and subscriptions that provide games, including mobile app stores and historical services. News sites, game engines and hardware brands alone do not qualify.",
    source: wiki("Digital_distribution_of_video_games"), basis: "Digital distribution examples describe acquiring, downloading or subscribing to games rather than merely reading about them.",
    tiers: ["Steam;Epic Games Store=Epic Store;PlayStation Store=PS Store", "Xbox Store=Microsoft Store;Nintendo eShop=eShop;GOG=Good Old Games;Google Play=Play Store;Apple App Store=App Store", "itch.io=itch;Humble Store=Humble Bundle;EA app=EA Store;Origin;Ubisoft Connect=Uplay;Battle.net;Xbox Game Pass=Game Pass;PlayStation Plus=PS Plus", "Green Man Gaming=GMG;Fanatical=Bundle Stars;GamersGate;Game Jolt;IndieGala;Nuuvem;DLsite;DMM Games;WeGame", "Amazon Appstore;Samsung Galaxy Store=Galaxy Store;Huawei AppGallery=AppGallery;Apple Arcade;Google Play Pass;EA Play;Ubisoft+;Amazon Luna;Netflix Games", "Desura;Direct2Drive;Impulse;OnLive;Stadia=Google Stadia;GameFly;WildTangent;Big Fish Games;Zylom;GameHouse;Jolt;Kartridge"],
    excluded: "Unity is an engine, IGN is a news site and Nintendo alone is a company. Historical distribution services qualify even after closure.",
  },
  {
    id: "game-creation", category: "programming", cluster: "gaming", kind: "software",
    text: "Name a tool or engine for making video games.",
    boundary: "Game engines, game-authoring tools and game-development frameworks, including historical and in-house engines. A programming language or game store alone does not qualify.",
    source: wiki("List_of_game_engines"), basis: "Game-engine rows identify runtime engines and authoring frameworks used to create playable games; audio-only and rendering-only middleware is excluded.",
    tiers: ["Unity;Unreal Engine=Unreal;Godot", "Roblox Studio=Roblox;GameMaker=GameMaker Studio;RPG Maker;Scratch;Construct", "GDevelop;CryEngine;Source;Source 2;Frostbite;Ren'Py=Renpy;Pygame;Phaser;Cocos2d", "Defold;Solar2D=Corona SDK;MonoGame;Microsoft XNA=XNA;LÖVE=Love2D;LibGDX;Stencyl;Adventure Game Studio=AGS;Twine", "O3DE=Open 3D Engine;Amazon Lumberyard=Lumberyard;Bevy;Stride=Xenko;Panda3D;PlayCanvas;CopperCube;GameSalad;Buildbox;Clickteam Fusion", "Adventure Game Interpreter=AGI;SCUMM;Wintermute;EasyRPG;OpenMW;id Tech 3;id Tech 4;RAGE=Rockstar Advanced Game Engine;REDengine;RE Engine;WOLF RPG Editor;OHRRPGCE;PICO-8;Bitsy"],
    excluded: "Steam distributes games, C++ is a language and iMUSE is audio middleware. Engine revisions may be separate named products.",
  },
  {
    id: "terminals", category: "programming", cluster: "systems", kind: "software",
    text: "Name a terminal app for using a command line.",
    boundary: "Terminal emulators and terminal/SSH clients, including historical and mobile apps. Shell languages, individual commands and physical terminals alone do not qualify.",
    source: wiki("List_of_terminal_emulators"), basis: "Terminal-emulator rows identify applications that present terminal sessions locally or over a remote connection.",
    tiers: ["Windows Terminal;Apple Terminal=Terminal.app;PuTTY", "iTerm2;Termux;GNOME Terminal;Konsole;Warp;Ghostty", "Alacritty;kitty;WezTerm;Hyper;Tabby;MobaXterm;Termius;SecureCRT", "xterm;rxvt;urxvt=rxvt-unicode;Tilix;Terminator;Guake;Yakuake;Tilda;xfce4-terminal=Xfce Terminal", "LXTerminal;QTerminal;Eterm;Terminology;Cool Retro Term;Contour;foot;st=Simple Terminal;Mintty", "ZOC;ZTerm;Tera Term;ExtraPuTTY;ConnectBot;JuiceSSH;Royal TS;Xshell;TN3270 Plus;x3270;Sakura;ROXTerm;Final Term"],
    clarifications: { Terminal: "Apple Terminal" },
    excluded: "Bash, Zsh and PowerShell are shells; ls is a command. Generic Terminal requires a specific eligible app to avoid guessing.",
  },
  {
    id: "printer-brands", category: "hardware", cluster: "office-devices", kind: "brand",
    text: "Name a brand that has sold printers.",
    boundary: "Brands selling complete digital printers, including home, office, label, industrial and 3D printers and historical brands. Printer models and ink-only vendors do not qualify.",
    source: wiki("List_of_printer_companies"), basis: "Printer-company entries identify brands manufacturing or selling complete digital printers, including historical suppliers.",
    tiers: ["HP=Hewlett-Packard;Canon;Epson=Seiko Epson", "Brother;Samsung;Xerox;Lexmark;Ricoh", "Kyocera;Konica Minolta;Sharp;Panasonic;Toshiba;Dell;Kodak=Eastman Kodak;Fujifilm;Fujitsu;OKI=Oki Electric Industry", "Zebra;Citizen;Star Micronics;Bixolon;TVS Electronics=TVS;Pantum;DASCOM;Printronix;Olivetti;IBM;Apple;Lenovo", "Seiko;Sato;Fargo;Datamax-O'Neil;Tally;TallyGenicom;Genicom;NEC;Tektronix;Pentax;Minolta;Konica;Fuji Xerox", "Centronics;Diablo;Qume;Facit;ALPS;AMT Datasouth;Compuprint;Printek;Nipson;Riso=Riso Kagaku;Océ=Oce;GCC Printers;Versatec;Xanté;Xeikon;Sewoo;Wipro"],
    excluded: "LaserJet is a product line, not a brand-level company. Component or ink suppliers require a complete printer to qualify.",
  },
  {
    id: "router-brands", category: "hardware", cluster: "network-devices", kind: "brand",
    text: "Name a brand that has sold network routers.",
    boundary: "Home, business and carrier router brands, including mobile routers, OEM brands and historical vendors. Router-chip makers without complete routers and router software alone do not qualify.",
    source: wiki("List_of_networking_hardware_vendors"), basis: "The router section names vendors of complete routing equipment; chip and other network-hardware sections alone do not establish eligibility.",
    tiers: ["TP-Link;D-Link;Netgear", "Asus;Linksys;Cisco=Cisco Systems;Huawei;Xiaomi", "Ubiquiti;MikroTik;Zyxel;Nokia;ZTE;Motorola;Arris;Mercusys", "Juniper Networks=Juniper;HPE=Hewlett Packard Enterprise;Aruba Networks=Aruba;DrayTek;AVM;TRENDnet;Fortinet;Meraki;Digi International", "Billion=Billion Electric;ADTRAN;Allied Telesis;Arcadyan;Calix;Cradlepoint;Ericsson;FiberHome;Ruijie Networks=Ruijie;Sagemcom;Technicolor", "Teltonika;Telco Systems;USRobotics;Yamaha;Alaxala;Barracuda Networks;Brocade;Enterasys;Extreme Networks;ECI Telecom;NEC;QNAP;RAD Data Communications;Sierra Wireless;Silver Peak"],
    excluded: "Broadcom and Qualcomm router chips alone do not qualify; OpenWrt is software. FRITZ!Box is an AVM product family, not a separate manufacturer.",
  },
  {
    id: "ssd-brands", category: "hardware", cluster: "storage-devices", kind: "brand",
    text: "Name a brand that has sold solid-state drives.",
    boundary: "Brands of complete SSDs, including internal, external, enterprise and discontinued drives. Controller-only makers, model numbers and memory types alone do not qualify.",
    source: wiki("List_of_solid-state_drive_manufacturers"), basis: "SSD supplier rows identify complete flash-based or RAM-based solid-state drives; controller-only entries are excluded.",
    tiers: ["Samsung;Western Digital=WD;SanDisk", "Crucial;Kingston;Seagate;Intel;Corsair", "ADATA;SK hynix=Hynix;Kioxia;Toshiba;Micron;PNY;Lexar;Transcend;HP=Hewlett-Packard", "Sabrent;Silicon Power;TeamGroup;Patriot;Mushkin;OWC=Other World Computing;Apacer;Innodisk;Gigabyte;MSI=Micro-Star International", "Netac;Biostar;GALAX;G.Skill;Lite-On;OCZ;Fujitsu;Dell;Lenovo;Verbatim;Imation;EMTEC;Dahua;Hikvision", "ATP Electronics;Edge Tech;Fusion-io;Greenliant;HGST;Nimbus Data;Ritek=RiData;STEC;Strontium;TDK;Virtium;Zhitai;Zotac;Dataram;Texas Memory Systems;Violin Memory"],
    excluded: "SandForce controllers alone do not qualify. NVMe is an interface, NAND a memory technology and 990 Pro a model.",
  },
  {
    id: "authenticator-apps", category: "security", cluster: "account-security", kind: "software",
    text: "Name an app that generates sign-in verification codes.",
    boundary: "Software generating one-time sign-in codes, including password managers with a built-in generator, proprietary authenticators and historical apps. Receiving an SMS and hardware-only keys do not qualify.",
    source: wiki("Comparison_of_OTP_applications"), basis: "Standalone and integrated authenticator tables identify apps that generate one-time codes, rather than merely receive them.",
    tiers: ["Google Authenticator;Microsoft Authenticator;Authy=Twilio Authy", "Duo Mobile;1Password;Bitwarden;LastPass Authenticator;Apple Passwords", "Aegis Authenticator=Aegis;2FAS;Ente Auth;Proton Authenticator;Bitwarden Authenticator;FreeOTP;Yubico Authenticator", "andOTP;KeePassXC;KeePassDX;Enpass;Dashlane;Keeper;Proton Pass;RoboForm;SafeInCloud", "Yandex Key;IBM Verify=IBM Security Verify;Symantec VIP=VIP Access;SAASPASS;2Stable Authenticator;Stratum;2FAuth;2fast;GNOME Authenticator", "GAuth Authenticator;OATH Toolkit=oathtool;Open Authenticator;Tessera;Tokn;TOTP ME;Hotpants;privacyIDEA Authenticator;Invantive Authenticator;Intuitive Password;Password Safe;Pleasant Password Server"],
    excluded: "SMS is a delivery channel and YubiKey is hardware. Bitwarden Authenticator and Bitwarden's integrated generator are distinct products.",
  },
  {
    id: "ad-blockers", category: "security", cluster: "privacy", kind: "software",
    text: "Name an app or service that can block online ads.",
    boundary: "Ad-filtering extensions, apps, browsers, DNS services and proxies, including historical tools. Filter-list names, privacy-only tools and paid ad-free subscriptions alone do not qualify.",
    source: wiki("Ad_blocking"), basis: "Ad-blocking examples describe browser, proxy, DNS and device-level software that filters advertising requests or content.",
    tiers: ["AdBlock;Adblock Plus=ABP;uBlock Origin=uBO", "AdGuard;Brave;Opera;Pi-hole=PiHole;Vivaldi", "Blokada;DNS66;RethinkDNS;Privoxy;Wipr;Microsoft Edge;Google Chrome;Konqueror", "Internet Fast Forward;AdTrap;Net Nanny;Squid", "Firefox for iOS" , "Proxomitron"],
    supplements: [{ source: "https://www.tomsguide.com/round-up/best-adblockers-privacy-extensions", basis: "Ad-blocker comparison and per-product sources describe browser and network ad-filtering capabilities.", tier: 3, entries: "AdGuard Home;AdGuard DNS;NextDNS;Control D;AdAway;AdLock;AdBlocker Ultimate;Ghostery;1Blocker;Ka-Block!;AdFender;Ad Muncher;uBlock Origin Lite;Total Adblock;Stands AdBlocker;Adblock Fast;AdClear" }],
    excluded: "EasyList is filter data, not an app; YouTube Premium removes ads by subscription. Privacy Badger's tracker blocking alone is not blanket ad blocking.",
  },
  {
    id: "backup-apps", category: "security", cluster: "recovery", kind: "software",
    text: "Name an app or service for backing up files.",
    boundary: "Dedicated backup tools and services, including operating-system backup, disk imaging and historical products. Storage media and sync-only tools without a backup workflow do not qualify.",
    source: wiki("List_of_backup_software"), basis: "Backup-software entries identify file, system-image or server backup functionality; generic protocols and physical storage are omitted.",
    tiers: ["Time Machine=Apple Time Machine;Windows Backup and Restore=Windows Backup;Acronis True Image=Acronis", "Norton Ghost;Macrium Reflect;CrashPlan;Norton 360;SpiderOak", "Cobian Backup;Duplicati;BorgBackup=Borg;Restic;Déjà Dup=Deja Dup;Bacula;Amanda;FreeFileSync", "BackupPC;Back In Time;Proxmox Backup Server;Duplicity;rdiff-backup;rsnapshot;Bvckup 2;Retrospect;NovaBackup", "Backup Exec;Commvault;Cohesity;Rubrik;MSP360 Backup=CloudBerry Backup;NetVault Backup;EMC NetWorker;HP Data Protector;IBM Spectrum Protect=Tivoli Storage Manager", "Areca Backup;Box Backup;Bup;DAR;FlyBack;luckyBackup;Comodo Backup;Dmailer Backup;Genie Backup Manager;KeepVault;NTBackup;Mozy;Yosemite Server Backup;Syncovery;SyncToy"],
    supplements: [{ source: wiki("Comparison_of_online_backup_services"), basis: "Online-backup comparison identifies services offering managed file backup and restore.", tier: 1, entries: "Backblaze;IDrive;Carbonite" }],
    excluded: "A USB stick is hardware; FTP is a protocol. Bare cloud storage does not automatically prove a backup feature.",
  },
  {
    id: "smartwatch-brands", category: "hardware", cluster: "wearables", kind: "brand",
    text: "Name a brand that has sold smartwatches.",
    boundary: "Brands selling wrist-worn smartwatches with electronic apps, notifications or connected functions, including sports watches and historical brands. Watch models and traditional mechanical-only watchmakers do not qualify.",
    source: wiki("List_of_smartwatches"), basis: "Smartwatch manufacturer and product entries identify brands selling connected electronic wristwatches.",
    tiers: ["Apple;Samsung;Google", "Fitbit;Garmin;Huawei;Xiaomi;Amazfit;Fossil", "OnePlus;Oppo;Realme;Honor;Noise;boAt;Fire-Boltt;Pebble;Mobvoi=TicWatch", "Suunto;Polar;Withings;Casio;Sony;Motorola;LG;Asus;Lenovo;TCL;Alcatel", "TAG Heuer;Montblanc;Louis Vuitton;Michael Kors;Diesel;Skagen;Misfit;Nixon;Guess;Emporio Armani;Kate Spade", "Citizen;Frederique Constant;Alpina;Vector;Martian;Neptune;Omate;Kreyos;MyKronoz;Zeblaze;Zepp;Huami;TomTom;Timex;Razer"],
    excluded: "Apple Watch and Galaxy Watch are model families, not company names. Traditional-only watches do not establish smartwatch eligibility.",
  },
  {
    id: "monitor-brands", category: "hardware", cluster: "display-devices", kind: "brand",
    text: "Name a brand that has sold computer monitors.",
    boundary: "Brands selling complete computer monitors, including CRTs, gaming and professional displays and historical brands. Panel-only suppliers, televisions alone and model names do not qualify.",
    source: wiki("List_of_computer_hardware_manufacturers"), basis: "Computer-monitor and display-hardware manufacturer entries identify complete monitor vendors; component-only vendors are excluded.",
    tiers: ["Samsung;LG;Dell", "HP=Hewlett-Packard;Asus;Acer;Lenovo;Apple;BenQ", "AOC;MSI=Micro-Star International;Gigabyte;ViewSonic;Philips;Sony;Alienware;Eizo;NEC", "Iiyama;Sceptre;Zowie;Huawei;Xiaomi;Cooler Master;Corsair;Razer;NZXT;ASRock;Fujitsu;Toshiba", "Packard Bell;Gateway;IBM;Compaq;LaCie;Mitsubishi;Sharp;Panasonic;Hyundai;Hannspree;Hanns.G;AG Neovo", "Belinea;CTX;Daewoo;GoldStar;Hitachi;I-O Data;Princeton;Planar;Nanao;Wacom;Huion;XPPen=XP-Pen"],
    excluded: "BOE panel manufacturing alone does not prove selling complete monitors. UltraSharp is a Dell product line.",
  },
  {
    id: "code-hosting", category: "programming", cluster: "infrastructure", kind: "service",
    text: "Name a service or app for hosting code repositories.",
    boundary: "Hosted repository services and self-hosted forge software with repository hosting, including historical systems. Version-control commands and editors without hosting alone do not qualify.",
    source: wiki("Comparison_of_source-code-hosting_facilities"), basis: "Forge comparison rows identify services or deployable software hosting versioned source-code repositories.",
    tiers: ["GitHub;GitLab;Bitbucket", "SourceForge;Azure DevOps=Azure Repos;Gitea;Codeberg;Google Code", "Gitee;Launchpad;SourceHut=sr.ht;Forgejo;Gogs;AWS CodeCommit=CodeCommit;Assembla", "CodePlex;Beanstalk;GitBucket;Gitblit;RhodeCode;Kallithea;Phabricator;Phorge;Savannah=GNU Savannah", "NotABug;Pagure;Tuleap;Gerrit;Allura=Apache Allura;FusionForge;SourceForge Enterprise=SourceForge Enterprise Edition;OneDev", "OSDN=Open Source Development Network;BerliOS;Gna!;Java.net;Codebase;Unfuddle;CloudForge;GitPrep;Heptapod"],
    excluded: "Git is version-control software but not a repository-hosting service by itself. VS Code is an editor. Hosted and installable forges both qualify.",
  },
  {
    id: "ai-video", category: "ai", cluster: "ai-creation", kind: "software",
    text: "Name an AI tool or model that can generate videos.",
    boundary: "Tools and models that synthesize moving footage, animation or talking avatars, including published research systems and named releases. Stock-footage assembly alone, companies without a named tool and ordinary editors alone do not qualify.",
    source: wiki("Text-to-video_model"), basis: "Video-generation examples identify synthesis of moving images or avatars, including published research and named model releases.",
    tiers: ["Sora=OpenAI Sora;Google Veo=Veo;Runway", "Pika=Pika Labs;Kling=Kling AI;Luma Dream Machine=Dream Machine;Synthesia;Adobe Firefly", "Sora 2;Veo 2;Veo 3;Runway Gen-2=Gen-2;Runway Gen-3 Alpha=Gen-3 Alpha;Runway Gen-4=Gen-4;LTX Video=LTX-Video", "Seedance;Jimeng AI;MiniMax Video-01=Video-01;Hailuo AI;LTX-2;CogVideo;CogVideoX;HeyGen;Colossyan;Hour One", "Make-A-Video;Imagen Video;Lumiere;Phenaki;VideoPoet;VideoFusion;Tune-A-Video=TuneAVideo;Text2LIVE;Stable Video Diffusion=SVD", "ModelScope Text-to-Video;AnimateDiff;Open-Sora;Open-Sora-Plan;Mochi 1=Mochi;HunyuanVideo;Wan=Wan Video;Wan 2.1;CogVideoX-5B;LTX Studio;Vidu;PixVerse;Haiper;Genmo"],
    excluded: "FLUX.1 is an image model; announced-only SOTA is deferred. InVideo stock assembly alone is insufficient without generation evidence.",
  },
  {
    id: "speech-transcription", category: "ai", cluster: "audio-ai", kind: "software",
    text: "Name a tool that turns speech into written text.",
    boundary: "Speech-recognition, dictation, transcription and automatic-captioning tools or engines, including historical systems. Text-to-speech-only products and human-only transcription services do not qualify.",
    source: wiki("List_of_speech_recognition_software"), basis: "Speech-recognition and dictation entries identify conversion of speech into text, including local engines and cloud transcription.",
    tiers: ["Whisper=OpenAI Whisper;Otter.ai=Otter;Dragon NaturallySpeaking=Dragon", "Windows Speech Recognition;Google Voice Search;Siri;Wispr Flow;Braina", "Speechmatics;CMU Sphinx=Sphinx;Kaldi;Julius;Mozilla DeepSpeech=DeepSpeech;IBM ViaVoice=ViaVoice", "Dragon Dictate;Dragon Dictation;MacSpeech Scribe;iListen;Weesper Neon Flow;Vocalinux;Voxtype;Voice Finger", "RWTH ASR;HTK;Janus Recognition Toolkit=JRTk;LumenVox ASR;IBM VoiceType;Yap Speech Cloud;SpeechWorks", "CSLU Toolkit;Vlingo;Tellme Networks;Quack.com"],
    supplements: [{ source: "https://zapier.com/blog/best-transcription-apps/", basis: "Transcription-app review describes automated speech-to-text workflows for recordings, meetings or dictation.", tier: 2, entries: "Descript;Sonix;Trint;Rev;Happy Scribe;Notta;Fireflies.ai=Fireflies;Fathom;tldv;Deepgram;AssemblyAI;Amazon Transcribe;Google Cloud Speech-to-Text;Microsoft Azure Speech" }],
    excluded: "Speechify's text-to-speech feature alone does not qualify; a microphone is hardware. Voice control must actually expose recognized text.",
  },
  {
    id: "ai-coding", category: "ai", cluster: "ai-assistants", kind: "software",
    text: "Name an AI tool that can help write code.",
    boundary: "AI coding assistants, coding agents, AI-enabled editors and chat tools that generate source code, including historical products. Plain editors, ordinary autocomplete and companies without a named tool do not qualify.",
    source: wiki("Automatic_programming"), basis: "AI-assisted programming examples identify source-code generation and coding assistance rather than traditional syntax completion alone.",
    tiers: ["GitHub Copilot;ChatGPT;Claude;Cursor", "Gemini;Windsurf;Replit;Amazon Q Developer=Amazon CodeWhisperer;Tabnine", "Claude Code;OpenAI Codex=Codex;Google Jules=Jules;Devin;Sourcegraph Cody=Cody;JetBrains AI Assistant;JetBrains Junie=Junie;Gemini Code Assist", "Aider;Continue;Cline;Roo Code;OpenHands=OpenDevin;Kiro;Trae;Zed;Void;PearAI", "Codeium;Qodo=CodiumAI;AskCodi;CodeGeeX;Mutable.ai;CodeRabbit;GitLab Duo;Tabby AI=TabbyML;Augment Code", "Sweep;SWE-agent;Plandex;Mentat;GPT Pilot;Smol Developer;GPT Engineer;Bolt.new;Lovable;v0;Bito;Blackbox AI;Refact.ai;Melty"],
    excluded: "VS Code without an AI feature is just an editor; Intel is a company. A tool that only reviews code must also produce code to qualify.",
  },
];

// Deferred draft candidates stay visible to editors, but never enter scoring.
// Retrieval failures alone are not disqualifying; these rows need stronger
// product-specific or question-boundary evidence before they can be published.
export const EXPANSION_DEFERRED: Record<string, string[]> = {
  "audio-editing": ["Traverso DAW"],
  "screen-recording": ["Capture Fox", "Istanbul"],
  "3d-modeling": ["Nendo", "Daz Studio"],
  animation: ["EasyToon", "CreaToon", "Stykz"],
  "file-archives": ["HaoZip", "UltimateZip", "The Archive Browser"],
  "email-clients": ["IncrediMail"],
  "feed-readers": ["GreatNews", "Omea Reader", "News360", "Snownews"],
  "ebook-reading": ["Marvin", "KyBook", "Lucidor"],
  "game-stores": ["Jolt", "GameFly"],
  "ad-blockers": ["Firefox for iOS", "AdTrap"],
  "backup-apps": ["SyncToy"],
  "smartwatch-brands": ["Huami", "Kreyos", "Alcatel"],
  "monitor-brands": ["Daewoo", "Compaq", "Princeton", "NZXT", "Toshiba", "Mitsubishi", "Panasonic", "Hyundai", "Hitachi"],
  "code-hosting": ["SourceForge Enterprise"],
  "speech-transcription": ["Voice Finger", "Tellme Networks", "Quack.com"],
  "ai-coding": ["Mutable.ai", "Mentat", "PearAI"],
};

export const expansionQuestionDefinitions: QuestionDefinition[] = EXPANSION_REVIEW.map((review) => {
  const tiers = [...review.tiers] as [string, string, string, string, string, string];
  const evidence: Record<string, { source: string; basis: string; reviewedAt: string }[]> = {};
  function record(entries: string, source: string, basis: string) {
    for (const entry of entries.split(";")) {
      const name = entry.split("=")[0].trim();
      evidence[identityKey(name)] = [{ source, basis: `${name}: ${basis}`, reviewedAt: "2026-12-05" }];
    }
  }
  for (const band of tiers) record(band, review.source, review.basis);
  for (const group of review.supplements ?? []) {
    tiers[group.tier] += `;${group.entries}`;
    record(group.entries, group.source, group.basis);
  }
  for (const [entries, source, basis] of EXPANSION_EVIDENCE[review.id] ?? []) {
    record(entries, source, basis);
  }
  const deferred = new Set((EXPANSION_DEFERRED[review.id] ?? []).map(identityKey));
  const acceptedTiers = tiers.map((band) => band.split(";")
    .filter((entry) => !deferred.has(identityKey(entry.split("=")[0]))).join(";")) as typeof tiers;
  for (const id of deferred) delete evidence[id];
  return {
    id: review.id, version: "2026-12-expansion-v1", category: review.category,
    cluster: review.cluster, kind: review.kind, text: review.text, boundary: review.boundary,
    sources: [...new Set(Object.values(evidence).flatMap((items) => items.map((item) => item.source)))],
    tiers: acceptedTiers, evidence, clarifications: review.clarifications,
  };
});
