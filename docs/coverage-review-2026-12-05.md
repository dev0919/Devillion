# Daily coverage review — 5 December 2026

## Scope and result

All 35 Daily questions received a boundary and candidate-discovery pass. The v3
bank adds **759 question–answer eligibility relationships**, removes one, and
grows from **1,627 to 2,385** relationships across **2,245 shared entities**.
An entity can qualify for more than one question. These are not 2,385 unique
answers and the counts do not measure completeness.

Every new relationship has an addressable source URL, a prose eligibility basis
and a review date in `src/lib/knowledge/coverage-review.ts`. The compiled
`ELIGIBILITY_EDGES` carries that evidence separately from general question
references. **1,625 inherited relationships have no individual review record**;
they are retained, not relabelled as newly verified. One inherited answer (UC
Browser) also receives individual evidence in this pass.

The source mix includes official product catalogues/help, independent reporting,
and Wikipedia comparison/history pages. Many additions rely on secondary
catalogue evidence; this is not a primary-source verification of every row.
Group notes describe the relevant source section; they are editorial paraphrases,
not quotations. A successful fetch or an incidental mention does not establish
eligibility. Ambiguous cases require product-level evidence.

## Per-question inventory

| Question | Before | v3 | Added | Discovery and eligibility focus |
|---|---:|---:|---:|---|
| Browsers | 42 | 86 | 44 | Mobile, Chinese/Korean/Vietnamese, text and historical browsers; engines excluded. |
| Search | 33 | 66 | 33 | Regional, metasearch and historical general-web search; vertical-only search excluded. |
| Messaging | 45 | 56 | 11 | Zalo, imo, Hike and historical multi-protocol clients; protocols excluded. |
| Video calls | 40 | 48 | 8 | JioMeet, VooV, regional messaging with video and business conferencing. |
| Social | 44 | 70 | 26 | Regional, professional and interest communities; not just general-purpose feeds. |
| Video publishing | 40 | 50 | 10 | Regional uploads, specialist hosts and public live streaming. |
| Music | 39 | 60 | 21 | JOOX, former radio/subscription services; local-only players excluded. |
| Email | 37 | 40 | 3 | Mail.ru, Kolab Now, Laposte.net; hosted mail distinguished from clients. |
| Cloud files | 41 | 53 | 12 | Chinese/Russian storage, business file hosting and object storage. |
| Notes | 41 | 82 | 41 | Text editors, word processors, journals and discontinued notes apps. |
| Photo editing | 42 | 69 | 27 | RAW/photo utilities and viewers with actual editing capabilities. |
| Video editing | 40 | 65 | 25 | Compositing, command-line, mobile and historical editors. |
| Design | 40 | 67 | 27 | Vector, raster, pixel art, diagrams and older drawing software. |
| Tasks | 44 | 72 | 28 | Issue trackers, desktop/open-source planning and historical tools. |
| Code editors | 46 | 74 | 28 | School/scientific IDEs, native text editors and older development tools. |
| Languages | 60 | 115 | 55 | Educational, enterprise, statistical, shell, visual and game scripting. |
| Databases | 45 | 73 | 28 | Embedded, enterprise and older relational systems. |
| Website hosting | 49 | 57 | 8 | Shared hosting and hosted site builders; product evidence for registrars. |
| Learning to code | 45 | 53 | 8 | Indian teaching sites, Japanese/mobile learning and official tutorials. |
| Phone brands | 62 | 99 | 37 | South/Southeast Asia, Africa, Latin America and historical/sub-brands. |
| Computer brands | 55 | 85 | 30 | Regional laptops, mini PCs and historical systems; individual product qualification. |
| Headphones | 57 | 64 | 7 | Indian consumer brands and phone-company earbuds. |
| Cameras | 49 | 69 | 20 | Action/cinema, regional, historical and licensed standalone cameras. |
| Consoles | 54 | 94 | 40 | Handheld PCs, historical home consoles, variants and regional names. |
| Operating systems | 57 | 92 | 35 | Windows releases, mobile systems and regional Linux distributions. |
| Game makers | 57 | 110 | 53 | Asian/mobile developers, publishers and historical arcade/PC companies. |
| Shopping | 58 | 72 | 14 | Groceries, quick commerce, South Asian shops and single-brand online retailers. |
| Payments | 56 | 94 | 38 | Bangladesh/Pakistan, Southeast Asia, Latin America, gateways and legacy wallets. |
| Maps | 44 | 53 | 9 | Regional/offline navigation and discontinued phone maps. |
| Ride booking | 42 | 47 | 5 | Bangladesh, Sri Lanka, North Africa and historical Indian electric taxis. |
| AI chat | 42 | 44 | 2 | Local chat clients and source-grounded research assistants. |
| AI images | 46 | 54 | 8 | Named model versions and native image-generation products. |
| Passwords | 46 | 55 | 10 | Former managers and browser/OS utilities; one non-storing tool removed. |
| Antivirus | 44 | 48 | 4 | Official antivirus products and independent historical lab tests. |
| VPN | 45 | 49 | 4 | Additional privacy/consumer VPN services; protocols excluded. |

Regenerate counts using `node scripts/test-coverage-review.mjs --inventory`.

## Boundary and identity decisions

- **Notes:** the existing boundary explicitly allows plain-text editors and
  document writing. VS Code, Vim, LibreOffice Writer, WPS Writer and Zoho Writer
  therefore qualify. This remains a very broad category, not a closed notebook-app list.
- **Consoles:** Steam Deck was already accepted and the boundary included dedicated
  gaming handhelds. ROG Ally, Legion Go, MSI Claw and GPD Win must qualify too.
  Famicom → NES and Super Famicom → SNES are explicit aliases. Nintendo alone
  remains ambiguous. Cancelled Phantom is not a released console.
- **Operating systems:** named releases were explicitly promised. Windows 11,
  Windows XP and other releases now qualify alongside Windows as a family.
- **Shopping:** individual retailers are allowed. Apple’s online store and Nike
  qualify alongside marketplaces and grocery apps. Digital-only Steam and
  service-only Upwork do not. Classified purchases arranged directly with sellers
  now explicitly qualify, consistently with the inherited OLX entry. This scope
  implies many remaining individual shops.
- **Languages:** executable query/transformation languages qualify; the boundary
  now explicitly distinguishes XSLT from presentation-only CSS. HTML is still excluded.
- **Ride booking:** the existing list included BlaBlaCar but the boundary said
  on-demand only. Wording now explicitly includes carpool booking and past services.
- **Passwords:** historical products now have explicit past-tense wording.
  LessPass is removed from v3 because it derives passwords without storing them,
  while this question asks for saving and managing them. Evidence:
  <https://github.com/lesspass/lesspass>. v1 remains unchanged.
  Yojimbo qualifies through its dedicated encrypted Password items, documented
  by its developer; the boundary now expressly includes such integrated features.
- **Cameras:** a proposed removal of Foveon was abandoned after finding evidence
  for its Studio Camera system. Sensor-company status alone is insufficient to
  reject a historical camera brand. Further historical sales verification remains
  open; the inherited entry is not labelled individually reverified. Discovery:
  <http://www.michaelchen.net/foveoncam.html>.
- **Computer brands:** Google is supported by Pixelbook; BenQ by Joybook;
  Walton by its laptop catalogue; Raspberry Pi by the integrated Pi 400 keyboard
  computer. Component/server manufacture alone does not qualify. Oppo/Vivo
  desktop/laptop eligibility remains unestablished.
- **Different products with similar names:** KeyNote NF is not Apple Keynote;
  Pandora Console is not Pandora music; Delphi IDE is separate from the language.
  miHoYo and its publishing division HoYoverse have separate eligible identities.
- **Clarifications:** a company or phone model is not automatically a product or
  brand answer. Existing confirmation-only suggestions remain. No live model
  adjudicator or similarity-based eligibility was added.

## Sources rejected, corrected or deferred

- The inherited headphone-manufacturer and antivirus-comparison reference URLs
  returned 404. They were removed from v3 references and replaced with specific
  official sources/lab tests. Historical snapshots retain their original URLs.
- JioMeet, Krafton, Namecheap and Noise had failed or incomplete direct fetches;
  official indexed page content was reviewed through search instead. A failed
  HTTP attempt itself was not treated as evidence.
- HoYoverse's official landing page returned almost no text; the company history
  was used instead. bKash has a usable secondary service description when its
  official Send Money page cannot be fetched.
- The candidate Noise Wikipedia URL resolved to a Japanese game developer,
  not the Indian audio brand. It was rejected as headphone evidence; the official
  Noise earbud catalogue was used.
- Mikogo was deferred: its conferencing-table entry did not establish video
  calling clearly enough. Text matching against a table alone was insufficient.
- Additional candidates including Miranda IM, Empathy, Dino, ClickMeeting,
  TokBox, VSee, Vbox7, Sapo Videos, Raima Database Manager, Tibero, Mivi,
  Zebronics and several regional providers remain unresolved in this pass.
  Deferral means evidence/review incomplete, not that the answer is invalid.
- The collector records retrieval errors and metadata in a local research cache;
  it never imports or approves an answer. `coverage-review.ts` is the durable
  editorial decision record. `coverage-source-manifest.json` preserves 141 source
  records with retrieval dates, redirects, response/text hashes, failures and the
  associated editorial decisions. Not all search-result evidence has a cached
  full page. Regenerate with `node scripts/test-coverage-review.mjs --source-cache
  /path/to/research-cache`.

## Verification and release semantics

- `test-coverage-review.mjs`: 152 independently selected positive and 69 negative
  probes across all 35 questions, evidence required for every new relationship,
  typo/clarification confirmation checks and a hash of all 37 published v1/v2
  snapshots. The baseline hash was independently recomputed from commit 9670f05
  using an ES2022 TypeScript target.
- `test-autocorrect.mjs`: existing 2,341 positive and 339 negative probes, all
  active canonical/alias matches, schedule/category checks and local migration.
  A new regression preserves a previously published daily set across a release.
- Old snapshot registries compile separately so global alias unions cannot leak
  new identities into old answer sets. Scores and saved dives retain their versions.
- An already-published daily quiz keeps its bank for all players. Newly scheduled
  sets use v3. The public inventory reports current counts/version and explains
  this distinction. References remain hidden during live play.
- Release checks passed: production build (including TypeScript), ESLint, all
  132 local API/page smoke checks, and isolated managed-Postgres integration for
  concurrent starts, duplicate submissions, seven rounds, guest claims, sealed
  references and reconnect durability.

## Remaining coverage work

This is a substantial expansion, **not an exhaustive or fully independently
verified knowledge base**. Inherited answer-level verification, additional
non-English aliases, individual online retailers, less-documented regional
services and new product releases remain ongoing work. Even the largest list
here can omit valid answers. Regional familiarity also varies: rarity tiers are
editorial estimates, not measured player frequency.

For future releases: gather candidates outside the bank from primary catalogues,
regional directories and the durable unknown-answer/report queues; retain each
candidate's disposition and source; inspect product eligibility rather than list
membership; add independent acceptance and exclusion probes; preserve snapshots;
then publish. Do not declare completeness from minimum answer counts or tests
generated from the answer list itself.

Unrecognized guesses are already logged in Postgres. Reports and unknown guesses
need editorial review, not automatic scoring. Player-facing rules now explicitly
acknowledge missing valid answers. This release does not add real-time adjudication
or retroactive score changes.
