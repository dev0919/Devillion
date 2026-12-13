import type { QuestionDefinition } from "./types";

type Roster = Omit<QuestionDefinition, "sources"> & { source: string; basis: string };

export const rosters: Roster[] = [
  {
    "id": "google-retired",
    "category": "startups",
    "cluster": "tech-history",
    "kind": "product",
    "text": "What did Google pull the plug on before 2026?",
    "boundary": "Name a product, feature or service listed by Killed by Google with a closure date through 2025. Use the specific edition if only one version ended.",
    "source": "https://killedbygoogle.com/graveyard.json",
    "basis": "The public archive dates this entry’s closure before 1 January 2026.",
    "tiers": [
      "Google Stadia=Stadia;Google Hangouts=Hangouts;Google+=Google Plus=G Plus=G+;Google Reader",
      "Chromecast;Google Podcasts;Google Duo=Duo;Google Play Music=Play Music;Google Allo=Allo;Google Glass Explorer Edition=Google Glass=Glass;Orkut",
      "Google Jamboard=Jamboard;Google Domains;Google Cardboard=Cardboard;Inbox by Gmail=Google Inbox=Inbox;Google Nexus=Nexus;Google Now=Google Now Assistant;Picasa;Google Talk=GTalk=GChat;Google Wave=Wave;Google Buzz=Buzz",
      "Google Toolbar;Google Play Movies & TV=Google Play Movies=Play Movies and TV;Google Cloud Print=Cloud Print;Google Daydream=Daydream;Google Trips;Google URL Shortener=goo.gl;Google Goggles=Goggles;Google Code=Google Code Hosting;iGoogle;Google Latitude",
      "Tables by A120;Android Instant Apps;Socratic;VPN by Google One;DropCam;Keen;Google Cache;Google Optimize;Glass Enterprise Edition;Pixel Pass;Google Cloud IoT Core;Google Album Archive;YouTube Stories;Grasshopper;Conversational Actions;Jacquard;Google Currents (2019)=Google Currents for G Suite;Google Street View (standalone app)=Street View app=Google Street View;Google Code Competitions;Google OnHub;YouTube Originals;Threadit;Duplex on the Web;Google Surveys;YouTube for Wii;YouTube Go;Google My Business (app)=Google My Business;Google Chrome Apps;Kormo Jobs;Android Auto for phone screens;G Suite (Legacy Free Edition);Google Assistant Snapshot;Cameos on Google;Android Things;AngularJS;Streams;Material Gallery;Google Sites (Classic)=Classic Google Sites;Your News Update;Google My Maps;Backup and Sync;Google Bookmarks;Chatbase;VR180 Creator;Posts on Google;Fitbit Coach;Fitstar Yoga;Tour Builder;Expeditions;Tour Creator;Poly;Measure;Zync Render;Timely;Polymer;Google Shopping Mobile App=Google Shopping app;Google Public Alerts;Google Go Links;Google Crisis Map;Swift for TensorFlow;Tilt Brush;Loon;App Maker;Google Home Max;Science Journal;YouTube VR (SteamVR);Trusted Contacts;Nest Secure;YouTube Community Contributions;Hire by Google;Password Checkup extension;Playground AR;Focals by North;CallJoy;Google Photos Print;Pigeon Transit;Enhanced 404 Pages;Shoelace;Neighbourly;Fabric;Google Contributor;Material Theme Editor;Google Station;One Today;Androidify;Google Fiber TV;Field Trip;AdSense (mobile app);Google Correlate;Google Translator Toolkit;Google Fusion Tables;Google Bulletin;Touring Bird;Game Builder;Datally;Google Clips;YouTube Leanback;Message Center;Follow Your World;G Suite Training;YouTube Messages;YouTube for Nintendo 3DS;Works with Nest API;Hangouts on Air;Personal Blocklist;Dragonfly;Google Jump;Blog Compass;Areo;YouTube Gaming;Google Cloud Messaging (GCM)=Google Cloud Messaging=GCM;Data Saver Extension for Chrome;Google Spotlight Stories;Google Notification Widget (Mr. Jingles);YouTube Video Annotations=YouTube Annotations;Google Realtime API;Chromecast Audio;Google Search Appliance;Google Nearby Notifications;Google Pinyin IME;Google News & Weather;Reply;Tez;Save to Google Chrome Extension;Google Play Newsstand;Encrypted Search;Google Cloud Prediction API;qpx-express-API;Google Site Search;reCAPTCHA Mailhide;SoundStage;Project Tango;Google Portfolios;YouTube Video Editor;Trendalyzer;Glass OS;Google Map Maker;Chromebook Pixel;Google Spaces;Google Hands Free;Build with Chrome;Gesture Search;Panoramio;Google Showtimes;Pixate;Together;Project Ara;Web Hosting in Google Drive;Google Swiffy;Google Wallet Card;Nexus Player;Revolv;Freebase;MyTracks;uWeave;Google Compare;Google Maps Coordinate;Pie;Google Maps Engine;Songza;Google Blog Search API;Google Earth Browser Plug-in;Timeful;Google Flu Trends;Google Catalogs;Google Moderator;Android @ Home;Google Helpouts;YouTube for PS Vita;BebaPay;Google Play Edition;Word Lens",
      "Google TV;Quickoffice;Google Questions and Answers;Wildfire Interactive;BufferBox;SlickLogin;Google Schemer;Google Chrome Frame;Google Notifier;Bump!;Google Offers;Google Currents;Google Checkout;Google Trader;Nexus Q;Punchd;Building Maker;Google SMS;Google Cloud Connect;Picnik;Google Chart API;Google Mini;AdSense for Feeds;Google Listen;Google Refine;Sparrow;Google Insights for Search;Postini;Google Video;Meebo;Google Commerce Search;Needlebase;Knol;Google Flu Vaccine Finder;Google One Pass;Google Related;Urchin;Slide;Google Friend Connect;Jaiku;Google Code Search;Google Health;Noop Programming Language;Apture;Gears;Google Notebook;ZygoteBody;Google PowerMeter;Google Squared;Google Sidewiki;Aardvark;Google Pack;Google Desktop;Google Fast Flip;Google Dictionary;Google Labs;Google Rebang;Google Directory;Google Image Swirl;Google Real-Time Search;Google Script Converter;Google Sets;Google Specialized Search;Google Hotpot;Gizmo5;Real Estate On Google Maps;fflick;Google Base;GOOG-411;BumpTop;Google SearchWiki;YouTube Streams;Marratech e-meetings;Google Web APIs;Google Ride Finder;Google Toolbar for Firefox;Google Radio Automation;On2 Flix Cloud;Google Mashup Editor;Google Shared Stuff;Grand Central;Dodgeball;Google Audio Ads;Google Lively;SearchMash;Google Page Creator;Send to Phone;Google Browser Sync;Hello;Google Web Accelerator;Zeitgeist;Google Click-to-Call;Google Video Player;Google Video Marketplace;Google Answers;Writely;Google Public Service Search;Google Deskbar"
    ]
  },
  {
    "id": "whisper-languages",
    "category": "ai",
    "cluster": "voice",
    "kind": "language",
    "text": "Which spoken language can you select in OpenAI’s Whisper?",
    "boundary": "Use a language name from the multilingual Whisper tokenizer, not a two-letter code. Recognition quality varies.",
    "source": "https://github.com/openai/whisper/blob/main/whisper/tokenizer.py",
    "basis": "The multilingual tokenizer assigns this language a dedicated language token.",
    "tiers": [
      "English;Chinese=Mandarin=Mandarin Chinese;Spanish=Castilian;French;Hindi",
      "German;Russian;Korean;Japanese;Portuguese;Turkish;Arabic;Italian",
      "Polish;Catalan=Valencian;Dutch=Flemish;Swedish;Indonesian;Finnish;Vietnamese;Hebrew;Ukrainian;Greek;Malay;Czech;Romanian=Moldavian=Moldovan;Danish;Hungarian;Tamil;Norwegian;Urdu;Malayalam;Telugu;Bengali=Bangla;Kannada;Marathi;Punjabi=Panjabi",
      "Thai;Croatian;Bulgarian;Lithuanian;Latin;Maori;Welsh;Slovak;Persian=Farsi;Latvian;Serbian;Azerbaijani;Slovenian;Estonian;Macedonian;Breton;Basque;Icelandic;Armenian;Gujarati;Sanskrit;Cantonese=Yue Chinese",
      "Nepali;Mongolian;Bosnian;Kazakh;Albanian;Swahili;Galician;Sinhala=Sinhalese;Khmer;Shona;Yoruba;Somali;Afrikaans;Occitan;Georgian;Belarusian;Tajik;Sindhi;Amharic;Yiddish;Lao;Uzbek;Faroese",
      "Haitian Creole=Haitian;Pashto=Pushto;Turkmen;Nynorsk;Maltese;Luxembourgish=Letzeburgesch;Myanmar=Burmese;Tibetan;Tagalog=Filipino;Malagasy;Assamese;Tatar;Hawaiian;Lingala;Hausa;Bashkir;Javanese=Javanese language;Sundanese"
    ]
  },
  {
    "id": "python-builtins",
    "category": "programming",
    "cluster": "python",
    "kind": "function",
    "match": "callable",
    "text": "Name a built-in Python function or type.",
    "boundary": "Use Python 3.12’s built-in functions table. Keywords, exceptions and methods on objects are out.",
    "source": "https://docs.python.org/3.12/library/functions.html",
    "basis": "Python lists this callable in its built-in functions table.",
    "tiers": [
      "print;len;input;range;int",
      "str;type;list;sum;max;min;float;dict;open",
      "sorted;set;tuple;bool;round;abs;map;zip;enumerate;filter;help",
      "all;any;dir;id;eval;exec;format;pow;bin;chr;ord;hex;reversed;next;iter;isinstance;super",
      "object;bytes;bytearray;breakpoint;callable;classmethod;complex;divmod;getattr;hasattr;hash;issubclass;oct;property;repr;setattr;slice;staticmethod;vars",
      "aiter;anext;ascii;compile;delattr;frozenset;globals;locals;memoryview;__import__"
    ]
  },
  {
    "id": "apple-removable",
    "category": "startups",
    "cluster": "mobile-apps",
    "kind": "software",
    "text": "Which built-in app can you delete from an iPhone?",
    "boundary": "Use Apple’s standard list of removable iPhone and iPad apps. Region-specific EU exceptions and hiding an icon don’t count.",
    "source": "https://support.apple.com/en-gb/118582",
    "basis": "Apple lists this built-in app as removable on iPhone or iPad.",
    "tiers": [
      "Mail=Apple Mail;Maps=Apple Maps;Music=Apple Music;Weather=Apple Weather",
      "Notes=Apple Notes;Calendar=Apple Calendar;Calculator;Clock;Podcasts=Apple Podcasts;Apple TV=TV;FaceTime",
      "Apple Books=Books=iBooks;Contacts;Files=Apple Files;Stocks;Health=Apple Health;News=Apple News;Wallet=Apple Wallet",
      "Find My;Home=Apple Home;Reminders;Voice Memos;Compass;Watch=Watch App=Apple Watch",
      "Measure;Shortcuts;Translate=Apple Translate;iTunes Store",
      "Activity=Fitness=Apple Fitness;Freeform;Tips"
    ]
  },
  {
    "id": "nes-classic",
    "category": "hardware",
    "cluster": "retro-games",
    "kind": "game",
    "text": "Which game came preloaded on the US NES Classic Edition?",
    "boundary": "Name one of the 30 games on the mini console. Sequels need their number or subtitle. The original NES library is much larger.",
    "source": "https://en-americas-support.nintendo.com/app/answers/detail/a_id/17369/~/what-are-the-30-included-games",
    "basis": "Nintendo includes this title in the US NES Classic Edition game list.",
    "tiers": [
      "Super Mario Bros=Super Mario Brothers=SMB=Super Mario Bros 1;The Legend of Zelda=Zelda=Zelda 1;Donkey Kong;Pac-Man",
      "Super Mario Bros 3=Super Mario Brothers 3=SMB3;Mario Bros=Mario Brothers;Metroid;Final Fantasy=Final Fantasy 1;Super Mario Bros 2=Super Mario Brothers 2=SMB2",
      "Dr. Mario=Doctor Mario;Mega Man 2=Mega Man II;Castlevania;Kirby's Adventure;Ninja Gaiden;Galaga",
      "Zelda II The Adventure of Link=Zelda II=Zelda 2=The Adventure of Link=Zelda 2 The Adventure of Link;Donkey Kong Jr=Donkey Kong Junior;Punch-Out Featuring Mr Dream=Punch Out;Excitebike;Ice Climber;Bubble Bobble",
      "Kid Icarus;Balloon Fight;Double Dragon II The Revenge=Double Dragon II=Double Dragon 2=Double Dragon 2 The Revenge;Tecmo Bowl;Castlevania II Simon's Quest=Castlevania 2=Castlevania II=Simon's Quest=Castlevania 2 Simon's Quest",
      "Ghosts 'n Goblins=Ghosts and Goblins;Gradius;StarTropics;Super C"
    ]
  },
  {
    "id": "smash-roster",
    "category": "internet",
    "cluster": "fighting-games",
    "kind": "game",
    "text": "Who can you play as in Super Smash Bros. Ultimate?",
    "boundary": "Name a fighter on the official roster, including DLC and Echo Fighters. Assist trophies and alternate costumes alone are out.",
    "source": "https://www.smashbros.com/en_US/fighter/index.html",
    "basis": "Nintendo assigns this fighter a slot on the Ultimate roster.",
    "tiers": [
      "Mario;Luigi;Pikachu;Link;Kirby;Sonic=Sonic the Hedgehog",
      "Donkey Kong=DK;Yoshi;Samus=Samus Aran;Zelda;Peach=Princess Peach;Bowser;Steve=Alex=Steve and Alex=Minecraft Steve;Fox=Fox McCloud;Charizard",
      "Mewtwo;Jigglypuff;Wario;Diddy Kong;Ganondorf;Snake=Solid Snake;Mega Man;Ryu;Pac-Man;Cloud=Cloud Strife;Sora;Sephiroth;Captain Falcon;Squirtle;Ivysaur;Pokémon Trainer=Pokemon Trainer",
      "Dr Mario=Doctor Mario;Daisy=Princess Daisy;King Dedede;Meta Knight;Ness;Lucas;Falco;Pichu;Greninja;Incineroar;Pit;Sheik;Toon Link;Young Link;Zero Suit Samus;Ridley;Isabelle;Villager;Ken=Ken Masters;Bayonetta;Joker;Banjo & Kazooie=Banjo Kazooie=Banjo;Lucario",
      "Dark Samus;Dark Pit;Ice Climbers;Marth;Lucina;Roy;Ike;Robin;Wolf;Little Mac;Olimar;Rosalina & Luma=Rosalina;Bowser Jr;King K Rool;Simon=Simon Belmont;Richter=Richter Belmont;Terry=Terry Bogard;Kazuya=Kazuya Mishima;Inkling;Pyra;Mythra;Piranha Plant;Wii Fit Trainer;Duck Hunt=Duck Hunt Duo",
      "Chrom;Corrin;Byleth;Shulk;Hero;Min Min;Mr Game & Watch=Mr Game and Watch=Game and Watch;R.O.B.=ROB;Palutena;Mii Brawler;Mii Swordfighter;Mii Gunner"
    ]
  },
  {
    "id": "iphone-models",
    "category": "hardware",
    "cluster": "phone-models",
    "kind": "device",
    "text": "Which iPhone could you buy before 2025?",
    "boundary": "Use the model number and any suffix like Pro or Plus. You can omit “iPhone”. SE generations count together.",
    "source": "https://support.apple.com/en-us/108044",
    "basis": "Apple identifies this model and gives a launch year no later than 2024.",
    "tiers": [
      "iPhone 16=16;iPhone 15=15;iPhone 14=14;iPhone 13=13;iPhone X=X=iPhone 10=10;iPhone 11=11",
      "iPhone 12=12;iPhone 16 Pro Max=16 Pro Max;iPhone 15 Pro Max=15 Pro Max;iPhone 14 Pro Max=14 Pro Max;iPhone SE=SE=SE 1=SE 2=SE 3=iPhone SE 1=iPhone SE 2=iPhone SE 3=iPhone SE 2016=iPhone SE 2020=iPhone SE 2022=iPhone SE 1st generation=iPhone SE 2nd generation=iPhone SE 3rd generation;iPhone 6=6;iPhone 7=7;iPhone 8=8;iPhone 5=5;iPhone 4=4",
      "iPhone 13 Pro Max=13 Pro Max;iPhone 12 Pro Max=12 Pro Max;iPhone 11 Pro Max=11 Pro Max;iPhone XR=XR=iPhone 10R=10R;iPhone XS=XS=iPhone 10S=10S;iPhone 16 Pro=16 Pro;iPhone 15 Pro=15 Pro;iPhone 14 Pro=14 Pro;iPhone 13 Pro=13 Pro;iPhone 12 Pro=12 Pro;iPhone 11 Pro=11 Pro",
      "iPhone 16 Plus=16 Plus;iPhone 15 Plus=15 Plus;iPhone 14 Plus=14 Plus;iPhone 13 mini=13 mini;iPhone 12 mini=12 mini;iPhone XS Max=XS Max=iPhone 10S Max=10S Max;iPhone 6s=6s;iPhone 5s=5s;iPhone 4s=4s;iPhone 3G=3G",
      "iPhone 8 Plus=8 Plus;iPhone 7 Plus=7 Plus;iPhone 6 Plus=6 Plus;iPhone 6s Plus=6s Plus;iPhone 5c=5c;iPhone 3GS=3GS",
      "Original iPhone=iPhone 2G=iPhone 1=iPhone original=iPhone 2007=iPhone first generation=iPhone 1st generation"
    ]
  }
];
