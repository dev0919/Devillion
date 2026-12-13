// Per-question spellings and reviewed additions. Alias groups start with an
// existing accepted spelling. Empty basis uses the catalog section for this topic.
type Review = {
  text: string;
  aliases?: string;
  clarifications?: Record<string, string>;
  add?: [tier: number, names: string, source: string, basis: string][];
};

export const review: Record<string, Review> = {
  "browsers": {
    text: "Which web browser could you have used on a phone or computer?",
    aliases: "Samsung Internet=Samsung Internet Browser;Chrome=Chrome Browser",
    add: [
      [2, "Perplexity Comet=Comet", "https://www.perplexity.ai/comet", "Perplexity’s AI web browser"],
      [3, "Dia=Dia Browser", "https://www.diabrowser.com/", "Web browser from The Browser Company"],
      [3, "Arc Search", "https://resources.arc.net/hc/en-us/articles/25482329571479-Arc-for-iOS-Android-Arc-Search", "Mobile web browser for iOS and Android"],
      [4, "Helium", "https://helium.computer/", ""],
      [4, "Min", "https://minbrowser.org/", ""],
      [4, "Tabbit", "https://tabbitbrowser.com/", ""],
    ],
  },
  "search": {
    text: "Which search engine could you use to find a website, past or present?",
    aliases: "DuckDuckGo=DuckDuckGo Search;Bing=Bing Search;Google=Google.com",
    add: [
      [1, "ChatGPT Search=ChatGPT=SearchGPT", "https://help.openai.com/en/articles/9237897-searching-the-web-with-chatgpt", "Web search integrated into ChatGPT"],
    ],
  },
  "messaging": {
    text: "The group chat needs a home. Name a messaging app.",
    aliases: "Telegram=Telegram Messenger;WhatsApp=WhatsApp Business;Instagram=IG;Messenger=FB Messenger;WeChat=Weixin",
    add: [
      [1, "Google Messages=Android Messages", "https://support.google.com/messages/answer/7189714", "Google’s messaging client supports RCS conversations"],
    ],
  },
  "video-calls": {
    text: "Your friend moved abroad. What could you use to video call?",
    aliases: "Zoom=Zoom Meetings;Webex=Webex Meetings;FaceTime=Apple FaceTime;Messenger=FB Messenger",
  },
  "social": {
    text: "Which social network might have hosted your first post?",
    aliases: "Instagram=IG=Insta;Facebook=FB;X=X.com;Bluesky=Bluesky Social",
    add: [
      [2, "Substack=Substack Notes", "https://on.substack.com/p/notes-faq?open=false", "Profiles and social posts through Notes"],
    ],
  },
  "video-publishing": {
    text: "Where could a creator upload a video or go live?",
    aliases: "YouTube=YT=YouTube Shorts;Instagram=IG=Insta=Instagram Reels;Facebook=FB;TikTok=TikTok Live",
  },
  "music": {
    text: "Which service could stream your favorite song?",
    aliases: "YouTube Music=YT Music;Amazon Music=Amazon Prime Music;Spotify=Spotify Music",
  },
  "email": {
    text: "Name a service that has offered personal email accounts.",
    aliases: "Gmail=Google Mail;Outlook.com=Microsoft Outlook;Yahoo Mail=Yahoo;Proton Mail=Proton;Zoho Mail=Zoho",
  },
  "cloud-files": {
    text: "Your file is too big for email. Where could you upload it?",
    aliases: "Google Drive=GDrive;iCloud Drive=Apple iCloud;Box=Box.com;MEGA=Mega.nz",
  },
  "notes": {
    text: "Where could you jot down an idea at 2 a.m.?",
    aliases: "Google Keep=Keep;Apple Notes=Notes;Microsoft OneNote=MS OneNote;Notion=Notion.so",
    add: [
      [4, "Affine", "https://affine.pro/", ""],
      [3, "Agenda", "https://agenda.com/", ""],
      [4, "Dnote", "https://www.getdnote.com/", ""],
      [4, "FSNotes", "https://fsnot.es/", ""],
      [4, "Notable", "https://github.com/notable/notable", ""],
      [4, "NoteGen", "https://notegen.top/", ""],
      [4, "Saber", "https://saber.adil.hanney.org/", ""],
      [4, "SideNotes", "https://www.apptorium.com/sidenotes", ""],
      [4, "Quiver", "https://happenapps.com/#quiver", ""],
      [4, "VNote", "https://docs.vnote.fun", ""],
    ],
  },
  "photo-editing": {
    text: "Your photo needs a touch-up. Which app could edit it?",
    aliases: "Picsart=PicsArt Photo Editor;Adobe Lightroom=Adobe Photoshop Lightroom",
    add: [
      [2, "Photoshop Express=Adobe Photoshop Express", "https://helpx.adobe.com/photoshop-express/mobile/introduction/workspace-basics.html", "Adobe’s mobile photo editor"],
    ],
  },
  "video-editing": {
    text: "Which app could cut an hour of footage down to a minute?",
    aliases: "Premiere Pro=Adobe Premiere;iMovie=Apple iMovie;DaVinci Resolve=Blackmagic DaVinci Resolve",
  },
  "design": {
    text: "Name an app for drawing or designing digital graphics.",
    aliases: "Canva=Canva.com",
    add: [
      [4, "Amadine", "https://amadine.com", ""],
      [4, "macSVG", "https://macsvg.org/", ""],
      [4, "Monodraw", "https://monodraw.helftone.com", ""],
      [4, "Paintbrush", "https://paintbrush.sourceforge.net/", ""],
      [4, "Pixen", "https://pixenapp.com/mac/", ""],
      [4, "Tayasui Sketches", "https://www.tayasui.com/sketches/", ""],
    ],
  },
  "tasks": {
    text: "Name an app for tracking tasks or projects.",
    aliases: "Jira=Atlassian Jira",
    add: [
      [4, "2Do", "https://www.2doapp.com/", ""],
      [4, "Lunatask", "https://lunatask.app", ""],
      [4, "Nozbe", "https://nozbe.com", ""],
      [4, "TaskPaper", "https://www.taskpaper.com/", ""],
    ],
  },
  "code-editors": {
    text: "Name an app people use to write code.",
    clarifications: { VS: "Visual Studio" },
    aliases: "Visual Studio Code=Visual Studio Code Insiders;Sublime Text=Sublime;PyCharm=JetBrains PyCharm",
    add: [
      [2, "Google Antigravity=Antigravity", "https://antigravity.google/docs/getting-started/?tab=ide", "Google provides an IDE with an editor"],
      [4, "Aurora Editor", "https://auroraeditor.com/", ""],
      [4, "CodeEdit", "https://www.codeedit.app/", ""],
      [3, "CotEditor", "https://coteditor.com", ""],
      [4, "Haystack Editor", "https://github.com/haystackeditor/haystack-editor", ""],
      [3, "MacVim", "https://github.com/macvim-dev/macvim", ""],
      [4, "SubEthaEdit", "https://subethaedit.net/", ""],
      [4, "CodeRunner", "https://coderunnerapp.com", ""],
      [4, "Deco IDE", "https://www.decoide.org", ""],
      [4, "Espresso", "https://espressoapp.com/", ""],
      [4, "Haskell for Mac", "https://haskellformac.com", ""],
      [3, "Trae", "https://www.trae.ai/", ""],
      [3, "VSCodium", "https://vscodium.com/", ""],
    ],
  },
  "languages": {
    text: "Which programming language could you write a script or app in?",
    aliases: "C++=cpp;Python=Python3",
    add: [
      [2, "Visual Basic for Applications=VBA", "https://learn.microsoft.com/en-us/office/vba/library-reference/concepts/getting-started-with-vba-in-office", "Microsoft’s language for Office automation"],
    ],
  },
  "databases": {
    text: "Name a database system.",
    aliases: "MongoDB=Mongo",
  },
  "website-hosting": {
    text: "Your website is ready. Where could you host it?",
    aliases: "WordPress.com=WordPress",
  },
  "learn-coding": {
    text: "Name a website or app where people learn to code.",
    aliases: "CS50=Harvard CS50;Codecademy=Code Academy",
  },
  "phone-brands": {
    text: "Which brand might have made your first mobile phone?",
    aliases: "Motorola=Moto;Samsung=Samsung Electronics",
  },
  "computer-brands": {
    text: "Name a brand you'd find on a laptop or desktop, past or present.",
    aliases: "Apple=Apple Computer",
  },
  "headphones": {
    text: "Name a brand you might see on headphones or earbuds.",
    aliases: "Beats=Beats by Dre",
  },
  "cameras": {
    text: "You left your phone at home. Name a standalone camera brand.",
    aliases: "Kodak=Eastman Kodak;Leica=Leica Camera",
  },
  "consoles": {
    text: "Which game console would you pick for a games night, old or new?",
    aliases: "PS5=Sony PlayStation 5;PS4=Sony PlayStation 4;Xbox 360=Microsoft Xbox 360",
  },
  "operating-systems": {
    text: "Your computer or phone is booting up. Name an operating system.",
    aliases: "Windows 11=Win11;Windows 10=Win10;Ubuntu=Ubuntu Linux;Linux=GNU/Linux;iOS=Apple iOS",
    add: [
      [2, "Android 14", "https://developer.android.com/about/versions/14/get", "Google’s named Android 14 release"],
      [2, "UNIX", "https://www.unix.org/about.html", "Operating system family used on computers"],
      [3, "macOS Tahoe=Tahoe", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Sequoia=Sequoia", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Sonoma=Sonoma", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Ventura=Ventura", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Monterey=Monterey", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Big Sur=Big Sur", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Catalina=Catalina", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Mojave=Mojave", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS High Sierra=High Sierra", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "macOS Sierra=Sierra", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "OS X El Capitan=El Capitan", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "OS X Yosemite=Yosemite", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "OS X Mavericks=Mavericks", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "OS X Mountain Lion=Mountain Lion", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Lion=Lion=OS X Lion", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Snow Leopard=Snow Leopard", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Leopard=Leopard", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Tiger=Tiger", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Panther=Panther", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Jaguar=Jaguar", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Puma=Puma", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
      [3, "Mac OS X Cheetah=Cheetah", "https://support.apple.com/en-euro/109033", "Named release of Apple’s desktop operating system"],
    ],
  },
  "game-makers": {
    text: "Name a studio or publisher behind a video game.",
    aliases: "Valve=Valve Corporation",
    add: [
      [2, "Activision Blizzard", "https://www.activisionblizzard.com/about-us", "Publisher of commercial video games"],
    ],
  },
  "shopping": {
    text: "Where online could you order physical goods?",
    aliases: "Amazon=Amazon.in=Amazon.com;Flipkart=Flipkart.com",
    add: [
      [1, "Swiggy Instamart=Instamart=Swiggy", "https://mcp.swiggy.com/builders/docs/build/recipes/order-groceries/", "Instamart grocery ordering through Swiggy"],
      [2, "Tata CLiQ=Tata Cliq Luxury", "https://luxury.tatacliq.com/b-luxeselect", "Marketplace offering clothes and accessories"],
      [2, "Reliance Digital", "https://www.reliancedigital.in/", "Indian online electronics retailer"],
      [2, "Croma", "https://www.croma.com/lp-emi-store", "Online retail of appliances and electronics"],
      [2, "IndiaMART", "https://investor.indiamart.com/company-information/company-profile", "Marketplace connects buyers with physical goods suppliers"],
      [2, "Decathlon", "https://www.decathlon.in/shop/decathlon-price", "Online storefront for sports equipment"],
      [2, "DMart Ready=DMart", "https://www.dmart.in/", "Online ordering of groceries and produce"],
    ],
  },
  "payments": {
    text: "Name an app or service for making or receiving digital payments.",
    aliases: "BHIM=BHIM UPI;Google Pay=Google Tez",
  },
  "maps": {
    text: "You're lost in a new city. Which map app or site could help?",
    aliases: "Google Maps=GMaps",
  },
  "ride-hailing": {
    text: "You're late for a flight. Which app could get you a ride?",
    aliases: "Rapido=Rapido Bike Taxi;Uber=Uber Cabs",
  },
  "ai-chat": {
    text: "Which AI assistant or app could you chat with?",
    aliases: "Claude=Claude AI=Anthropic Claude;Gemini=Gemini AI;Grok=Grok AI;ChatGPT=OpenAI ChatGPT;Le Chat=Vibe=Mistral Vibe",
    add: [
      [2, "Cursor=Cursor AI", "https://cursor.com/changelog/side-chat", "Side chats allow users to ask an assistant questions"],
      [2, "Claude Code", "https://code.claude.com/docs/en/how-claude-code-works", "Runs conversational sessions for coding tasks"],
      [2, "GitHub Copilot=GitHub Copilot Chat", "https://docs.github.com/en/copilot/how-tos/copilot-in-your-ide/chat-with-copilot/chat-in-ide", "Includes a chat mode for asking questions in an IDE"],
      [4, "Atomic Chat", "https://github.com/AtomicBot-ai/Atomic-Chat", ""],
      [4, "BoltAI", "https://boltai.com", ""],
      [3, "Cherry Studio", "https://www.cherry-ai.com/", ""],
      [3, "Chatbox", "https://chatboxai.app", ""],
      [4, "RecurseChat", "https://recurse.chat", ""],
      [4, "Witsy", "https://github.com/nbonamy/witsy", ""],
    ],
  },
  "ai-images": {
    text: "Name an AI tool or model that could draw a city on Mars.",
    aliases: "Midjourney=Midjourney AI;Imagen=Google Imagen",
    add: [
      [1, "Nano Banana=Google Nano Banana=Gemini 2.5 Flash Image", "https://support.google.com/gemini/answer/14286560?co=GENIE.Platform%3DDesktop&hl=en", "Image generation inside Gemini"],
    ],
  },
  "passwords": {
    text: "You forgot your password again. What app could have saved it?",
    aliases: "iCloud Keychain=Apple Keychain;1Password=1Pass",
    add: [
      [4, "MacPass", "https://macpass.github.io/", ""],
    ],
  },
  "antivirus": {
    text: "A download looks suspicious. What could scan it for malware?",
    aliases: "McAfee=McAfee Antivirus;AVG=AVG Antivirus;Avast=Avast Antivirus",
  },
  "vpn": {
    text: "Name a VPN service.",
    aliases: "NordVPN=Nord;Surfshark=Surfshark VPN",
    clarifications: {"Proton": "Proton VPN"},
    add: [
      [3, "Tailscale", "https://tailscale.com/", ""],
    ],
  },
  "spreadsheets": {
    text: "Trip budget, row by row. Name a spreadsheet app.",
    aliases: "Google Sheets=Sheets=Google Spreadsheets;Excel=MS Excel=Microsoft Office=Office 365=Microsoft 365;Zoho Sheet=Zoho Sheets",
    clarifications: {"Calc": "LibreOffice Calc"},
  },
  "presentations": {
    text: "Your pitch is tomorrow. What could you make the slides in?",
    aliases: "PowerPoint=MS PowerPoint=Microsoft Office=Office 365=Microsoft 365;Google Slides=Slides;Gamma=Gamma AI",
    clarifications: {"ppt": "Microsoft PowerPoint"},
  },
  "pdf-apps": {
    text: "Someone sent you a PDF. Which app could open it?",
    aliases: "Google Chrome=Chrome;Microsoft Edge=Edge;Adobe Acrobat=Adobe Acrobat Reader",
    add: [
      [2, "Google Play Books=Play Books", "https://support.google.com/googleplay/answer/11012086", "Play Books reads uploaded PDF files"],
      [1, "Apple Books=iBooks=Books", "https://support.apple.com/en-gb/guide/iphone/iphab2193d5/26/ios/26", "Apple Books opens and reads PDF documents"],
      [4, "Clearview", "https://clearview-reader.github.io/clearview-x/index.html", ""],
    ],
  },
  "audio-editing": {
    text: "Your podcast needs a retake. What could record or edit it?",
    aliases: "Logic Pro=Logic Pro X;GarageBand=Apple GarageBand;Pro Tools=Avid Pro Tools",
    add: [
      [1, "Sound Recorder=Windows Sound Recorder=Windows Voice Recorder=Microsoft Sound Recorder", "https://support.microsoft.com/en-us/windows/apps/sound-recorder-app-for-windows-faq", "Microsoft’s audio recording app for Windows"],
      [2, "BandLab=BandLab Studio", "https://help.bandlab.com/hc/en-us/articles/115002945153-Getting-Started-with-the-BandLab-Studio", "Multitrack studio that records audio"],
      [1, "Voice Memos=Apple Voice Memos=iPhone Voice Memos", "https://support.apple.com/en-ie/guide/iphone/iph4d2a39a3b/ios", "Built-in iPhone audio recording app"],
      [2, "QuickTime Player=Apple QuickTime=QuickTime", "https://support.apple.com/guide/quicktime-player/record-audio-qtpf25d6f827/10.5/mac/27", "QuickTime supports recording audio on a Mac"],
      [4, "Digisensus Recorder", "https://digisensus.com/call-recorder-mac/", ""],
      [4, "Stargate DAW", "https://github.com/stargatedaw/stargate", ""],
      [3, "Audio Hijack", "https://www.rogueamoeba.com/audiohijack/", ""],
      [4, "Recordia", "https://sindresorhus.com/recordia", ""],
    ],
  },
  "video-players": {
    text: "Which app could play an MP4 from your Downloads folder?",
    aliases: "VLC=VLC Player;QuickTime=Apple QuickTime;Windows Media Player=Microsoft Windows Media Player",
    clarifications: {"Windows Player": "Windows Media Player", "MX": "MX Player"},
    add: [
      [1, "Media Player=Windows 11 Media Player=Microsoft Media Player=Media Player for Windows 11", "https://blogs.windows.com/windows-insider/2021/11/16/new-media-player-for-windows-11-begins-rolling-out-to-windows-insiders/", "Modern Windows video player distinct from legacy Windows Media Player"],
      [4, "Omniplayer", "https://okaapps.com/product/1470926410#", ""],
    ],
  },
  "screen-recording": {
    text: "You found a glitch. What could record your screen?",
    aliases: "QuickTime Player=QuickTime=Apple QuickTime;Camtasia=Camtasia Studio",
    add: [
      [2, "Snipping Tool=Windows Snipping Tool=Microsoft Snipping Tool", "https://support.microsoft.com/en-us/windows/apps/use-snipping-tool-to-capture-screenshots", "Windows capture app includes video recording"],
      [4, "BetterCapture", "https://jsattler.github.io/BetterCapture/", ""],
      [4, "Capty", "https://capty.app/", ""],
      [4, "Licecap", "https://www.cockos.com/licecap/", ""],
      [4, "Monosnap", "https://monosnap.com/", ""],
      [4, "OpenScreen", "https://github.com/getopenscreen/openscreen", ""],
      [4, "Quick Recorder", "https://lihaoyun6.github.io/quickrecorder/", ""],
      [4, "Recordly", "https://recordly.dev/", ""],
      [4, "Reframed", "https://reframed.dev", ""],
      [4, "Screenize", "https://syi0808.github.io/screenize/", ""],
      [4, "TinyRecorder", "https://www.tinyrecorder.app/en/", ""],
      [4, "Zappy", "https://zapier.com/zappy", ""],
    ],
  },
  "3d-modeling": {
    text: "Name an app for making 3D models.",
    aliases: "AutoCAD=Autodesk AutoCAD;Blender=Blender 3D;Fusion 360=Fusion",
  },
  "animation": {
    text: "Name an app for making 2D animations.",
    aliases: "Adobe Photoshop=Photoshop;Adobe Animate=Flash",
    clarifications: {"Toon Boom": "Toon Boom Harmony"},
    add: [
      [1, "Procreate Pocket", "https://help.procreate.com/pocket/handbook/actions/actions-canvas", "Animation Assist in the mobile drawing app"],
      [4, "Pixen", "https://pixenapp.com/mac/", ""],
      [4, "macSVG", "https://macsvg.org/", ""],
      [2, "Procreate", "https://help.procreate.com/procreate/handbook/animation", "Animation Assist enables frame-by-frame animation"],
    ],
  },
  "file-archives": {
    text: "You got a compressed folder. What could pack or unpack it?",
    aliases: "tar=GNU tar",
    add: [
      [3, "Archive Utility=macOS Archive Utility=Apple Archive Utility", "https://support.apple.com/guide/mac-help/zip-and-unzip-files-and-folders-on-mac-mchlp2528/mac", "macOS built-in utility extracts zip archives"],
      [3, "BetterZip", "https://macitbetter.com/", ""],
      [4, "eZip", "https://ezip.awehunt.com", ""],
      [4, "Oka Unarchiver", "https://okaapps.com/product/1441507725", ""],
      [4, "Unarchive One", "https://cleanerone.trendmicro.com/unarchiver-one/?utm_source=github&utm_medium=referral&utm_campaign=githubproject", ""],
    ],
  },
  "file-managers": {
    text: "You lost a download. Which app lets you browse your files?",
    aliases: "File Explorer=Explorer",
    clarifications: {"Google": "Files by Google"},
    add: [
      [1, "Apple Files=Files=iOS Files", "https://support.apple.com/en-ie/guide/iphone/iphe4bff8827/27/ios/27", "The iPhone Files app browses folders"],
      [4, "Fileside", "https://www.fileside.app", ""],
      [4, "Folders File Manager", "https://foldersapp.dev", ""],
      [4, "Modal File Manager", "https://github.com/raguay/ModalFileManager/", ""],
      [4, "Marta", "https://marta.sh", ""],
    ],
  },
  "email-clients": {
    text: "You've got unread mail. Which app could you check it in?",
    aliases: "Outlook=Outlook.com=MS Outlook;Gmail=Google Mail;Yahoo Mail=Yahoo",
    clarifications: {"Mail": "Apple Mail", "Proton": "Proton Mail"},
    add: [
      [4, "Vivaldi Mail", "https://webmail.vivaldi.net/", "Hosted mailbox provides an interface for reading and composing messages"],
      [4, "Mailbox.org", "https://mailbox.org/", "Hosted mailbox provides an interface for reading and composing messages"],
      [4, "StartMail", "https://www.startmail.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [4, "Runbox", "https://runbox.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [4, "Posteo", "https://posteo.de/en", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "Mailfence", "https://mailfence.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "QQ Mail", "https://mail.qq.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "Mail.ru", "https://mail.ru/", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "Hey=Hey Mail", "https://www.hey.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "Yandex Mail", "https://mail.yandex.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "Mail.com", "https://www.mail.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [3, "GMX Mail=GMX", "https://www.gmx.com/mail/", "Hosted mailbox provides an interface for reading and composing messages"],
      [2, "Rediffmail=Rediff", "https://mail.rediff.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [2, "Fastmail", "https://app.fastmail.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [2, "Tuta=Tutanota", "https://app.tuta.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [2, "Zoho Mail=Zoho", "https://www.zoho.com/mail/", "Hosted mailbox provides an interface for reading and composing messages"],
      [1, "AOL Mail=AOL", "https://mail.aol.com/", "Hosted mailbox provides an interface for reading and composing messages"],
      [1, "iCloud Mail=iCloud", "https://www.icloud.com/mail/", "Hosted mailbox provides an interface for reading and composing messages"],
      [4, "ElectronMail", "https://github.com/vladimiry/ElectronMail", ""],
      [4, "Nylas Mail", "https://nylas.com/nylas-mail/", ""],
      [4, "Polymail", "https://polymail.io/", ""],
      [4, "Skiff Mail", "https://skiff.com/mail", ""],
    ],
  },
  "calendars": {
    text: "You keep forgetting meetings. What could put them on a calendar?",
    aliases: "Google Calendar=GCal;Outlook=MS Outlook",
  },
  "feed-readers": {
    text: "Your favorite blog has an RSS feed. Where could you follow it?",
    aliases: "Reeder=Reeder 5;Feedly=Feedly Reader",
    add: [
      [4, "Elytra", "https://elytra.app", ""],
      [4, "Feedlight", "https://www.feedlight.app", ""],
      [4, "Feedy", "https://krillapps.com/feedy/", ""],
      [4, "ReadKit", "https://readkitapp.com/", ""],
      [4, "Unread", "https://www.goldenhillsoftware.com/unread/", ""],
    ],
  },
  "ebook-reading": {
    text: "You're halfway through an ebook. Which app could you be reading it in?",
    aliases: "Apple Books=Books=Apple iBooks;Google Play Books=Play Books;Adobe Acrobat=Adobe Reader=Acrobat Reader",
    add: [
      [4, "Clearview", "https://clearview-reader.github.io/clearview-x/index.html", ""],
      [4, "Koodo Reader", "https://www.koodoreader.com/en", ""],
      [4, "Readest", "https://github.com/readest/readest", ""],
      [4, "ReadAny", "https://codedogqby.github.io/ReadAny/", ""],
      [4, "Simple Comic", "https://apps.apple.com/us/app/simple-comic/id1497435571?platform=mac", ""],
    ],
  },
  "translation": {
    text: "Name a tool that can translate text between languages.",
    aliases: "DeepL=DeepL Translator;Microsoft Translator=Microsoft Translate",
    add: [
      [4, "Easydict", "https://github.com/tisfeng/Easydict", ""],
      [4, "Mate Translate", "https://gikken.co/mate-translate/mac", ""],
      [4, "OpenAI Translator", "https://github.com/yetone/openai-translator", ""],
      [4, "Translatium", "https://translatium.app", ""],
    ],
  },
  "language-learning": {
    text: "Name an app or website for learning a spoken language.",
    aliases: "Duolingo=Duolingo.com;Babbel=Babbel.com",
  },
  "film-streaming": {
    text: "Name an online service for watching movies or TV shows.",
    aliases: "Amazon Prime Video=Amazon Prime;Disney+=Disney Plus",
  },
  "food-delivery": {
    text: "No cooking tonight. Where could you order restaurant food?",
    aliases: "Domino's=Dominos Pizza;KFC=Kentucky Fried Chicken",
    add: [
      [3, "magicpin", "https://magicpin.in/india/bhopal/discover/custom_1ef54661-c42e-4b08-841a-98c17ac5f805", "Orders from restaurants for delivery"],
    ],
  },
  "travel-booking": {
    text: "You're planning a trip. Where online could you book travel or a stay?",
    aliases: "MakeMyTrip=MMT;Booking.com=Booking;IRCTC=IRCTC Rail Connect",
    add: [
      [2, "Air India", "https://www.airindia.com/en-in/book-flights/flights-from-zagreb", "Airline booking page offers its own flights"],
      [2, "IndiGo=Indigo Airlines", "https://www.goindigo.in/flights", "Direct bookings on the airline’s website"],
      [2, "Emirates=Emirates Airlines", "https://www.emirates.com/english/book/", "Direct flight reservations on Emirates"],
      [2, "Delta Air Lines=Delta=Delta Airlines", "https://www.delta.com/us/en/flight-deals/seattle-bogo-deals", "Carrier offers direct flight reservations"],
      [2, "United Airlines=United", "https://www.united.com/en/gb/deals/flights-to-brazil", "Carrier offers direct flight reservations"],
      [2, "Marriott=Marriott Bonvoy", "https://help.marriott.com/s/article/book-reservations-through-app", "Hotel reservations through the Marriott app"],
      [2, "Hilton=Hilton Honors", "https://www.hilton.com/en/", "Hotel room reservations through Hilton"],
      [3, "Southwest Airlines=Southwest", "https://www.southwest.com/en/flights/flights-from-oklahoma-city", "Direct booking on the airline’s site"],
      [2, "ConfirmTkt", "https://www.confirmtkt.com/", "Book IRCTC rail tickets through the service"],
      [3, "Amazon=Amazon Pay=Amazon India=Amazon.in", "https://www.aboutamazon.in/news/innovation/now-book-train-tickets-with-amazon-pay", "Amazon India offers IRCTC bookings through Amazon Pay"],
      [2, "Paytm=Paytm Travel", "https://paytm.com/support/paytm-travel/how-to-book-bus-tickets-on-paytm", "Bus reservations on the Paytm app"],
      [1, "OYO=OYO Rooms", "https://www.oyorooms.com/247649/", "Direct online room reservations"],
    ],
  },
  "job-search": {
    text: "You want a new job or freelance gig. Where online could you look?",
    aliases: "LinkedIn=LinkedIn Jobs;Wellfound=AngelList=AngelList Talent",
  },
  "game-stores": {
    text: "Name an online store or subscription for getting video games.",
    aliases: "GOG=GOG.com;PlayStation Store=PSN Store;Xbox Store=Xbox Marketplace=Xbox Games Store",
    clarifications: {"Epic Games": "Epic Games Store"},
  },
  "game-creation": {
    text: "What engine or tool could a studio build a game with?",
    aliases: "Unreal Engine=UE4=UE5=Unreal Engine 4=Unreal Engine 5;Unity=Unity 3D;Godot=Godot Engine",
  },
  "terminals": {
    text: "Name a terminal app for using a command line.",
    aliases: "iTerm2=iTerm",
    add: [
      [4, "electerm", "https://electerm.github.io/electerm/", ""],
      [4, "Escale", "https://github.com/ATTILA-KRB/escale", ""],
      [4, "lmux", "https://github.com/sooftware/lmux", ""],
      [4, "Localix Terminal", "https://terminal.localix.ai", ""],
      [4, "Termstead", "https://khorenyan.com/termstead/", ""],
      [4, "Xylem", "https://xylem.t1nkl.dev", ""],
    ],
  },
  "printer-brands": {
    text: "Which brand might you find on an office or home printer?",
    aliases: "HP=HP Inc;Brother=Brother Industries;Samsung=Samsung Electronics",
  },
  "router-brands": {
    text: "Your Wi-Fi is down. Name a brand that has sold routers.",
    aliases: "Ubiquiti=Ubiquiti Networks",
    add: [
      [2, "Google=Google Wifi=Nest Wifi=Google Nest", "https://store.google.com/us/magazine/compare_routers?hl=en-US&toggler0=Google+Wifi&toggler1=Nest+Wifi+Pro&toggler2=Nest+Wifi+router", "Google sells Nest mesh wireless routers"],
    ],
  },
  "ssd-brands": {
    text: "You're upgrading your storage. Name a brand that has sold SSDs.",
    aliases: "Samsung=Samsung Electronics;Seagate=Seagate Technology;Kingston=Kingston Technology",
  },
  "authenticator-apps": {
    text: "A login asks for a one-time code. Which app could generate it?",
    aliases: "Microsoft Authenticator=MS Authenticator;Duo Mobile=Duo",
  },
  "ad-blockers": {
    clarifications: { uBlock: "uBlock Origin" },
    text: "Name an app or service that can block online ads.",
    aliases: "Brave=Brave Browser",
    add: [
      [3, "Firefox Focus=Mozilla Firefox Focus", "https://support.mozilla.org/en-US/kb/firefox-focus-ios?redirectlocale=en-US&redirectslug=firefox-focus-ios-redirect-1", "Blocks advertising trackers when browsing"],
      [4, "Helium", "https://helium.computer/", ""],
    ],
  },
  "backup-apps": {
    text: "Name an app or service for backing up files.",
    aliases: "Time Machine=macOS Time Machine",
    add: [
      [2, "Google One=Backup by Google One", "https://support.google.com/googleone/answer/9149304?co=GENIE.Platform%3DAndroid&hl=en", "Android device backup through Google One"],
      [3, "File History=Windows File History", "https://support.microsoft.com/en-us/windows/experience/backup-recovery/backup-and-restore-with-file-history", "Microsoft’s file version backup tool"],
    ],
  },
  "smartwatch-brands": {
    text: "Name a brand that has made a smartwatch.",
    aliases: "Samsung=Samsung Electronics",
  },
  "monitor-brands": {
    text: "You're building a desk setup. Who makes or made computer monitors?",
    aliases: "LG=LG Electronics;Samsung=Samsung Electronics;HP=HP Inc",
  },
  "code-hosting": {
    text: "Where could an open-source project host its code?",
    aliases: "SourceForge=SourceForge.net",
  },
  "ai-video": {
    text: "Name an AI tool or model that could make a video of a flying car.",
    aliases: "Google Veo=Google Veo 3;Runway=Runway ML",
    clarifications: {"Luma": "Luma Dream Machine"},
  },
  "speech-transcription": {
    text: "Which tool could turn a spoken interview into text?",
    aliases: "Whisper=Whisper AI",
    add: [
      [2, "MacWhisper", "https://docs.macwhisper.com/article/14-how-to-use-the-dictation-feature", "Dictation via the MacWhisper desktop app"],
      [2, "Google Docs Voice Typing=Voice Typing in Google Docs", "https://support.google.com/accessibility/answer/4492226?hl=en-419", "Speech recognition directly inside Docs"],
      [4, "Aiko", "https://sindresorhus.com/aiko", ""],
      [4, "buzz", "https://github.com/chidiwilliams/buzz", ""],
      [4, "OpenDictation", "https://github.com/kdcokenny/OpenDictation", ""],
      [4, "Spokenly", "https://spokenly.app/", ""],
      [4, "TypeWhisper", "https://www.typewhisper.com", ""],
      [4, "VoiceInk", "https://tryvoiceink.com/", ""],
      [4, "Whispering", "https://epicenter.md/whispering/", ""],
    ],
  },
  "ai-coding": {
    text: "Which AI tool could help you write a function?",
    aliases: "Cursor=Cursor AI;v0=Vercel v0;Claude=Claude AI;Gemini=Google Gemini",
    clarifications: {"Copilot": "GitHub Copilot", "Bolt": "Bolt.new"},
    add: [
      [2, "Gemini CLI=Google Gemini CLI", "https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/", "Google’s terminal-based coding agent"],
      [3, "Antigravity CLI=Google Antigravity CLI", "https://developers.googleblog.com/an-important-update-transitioning-gemini-cli-to-antigravity-cli/", "Successor to the Gemini CLI coding agent"],
      [2, "OpenCode", "https://opencode.ai/", "Open source programming assistant for the terminal"],
      [1, "Google Antigravity=Antigravity", "https://antigravity.google/docs/getting-started/?tab=ide", "Agentic development environment for generating code"],
    ],
  },
};
