# Techillion question audit

Updated 2026-12-05. The content model contains 35 broad Daily questions,
214 legacy pack-only questions, and preserved historical versions.

## December 5 coverage expansion

See [the all-35-question review](coverage-review-2026-12-05.md) for sources,
per-question counts, boundary decisions, deferred candidates and limitations.
The v3 bank adds 759 eligibility relationships and removes one, reaching 2,385
relationships across 2,245 entities. All 37 published v1/v2 snapshots are preserved.
New relationships have individual evidence records; 1,625 inherited relationships
remain without individual re-verification. Already-published daily sets retain
their original bank. The earlier release figures below are historical.

## December broad-question release

December 4 correction: game-makers v2 adds Nazara Technologies (including Nazara and
Nazara Publishing); computer-brands v2 adds Realme, verified against realme Book, and
explicitly asks for desktop or laptop brands. Original v1 snapshots remain available for
saved dives. Current coverage is 1,627 eligibility edges across 1,539 shared entities.

- Daily questions cover everyday apps, devices, games, shopping, payments, maps, AI, and security.
- Each has 33–62 accepted entities, averaging 46: 1,625 eligibility edges and 1,538 shared entities.
- Canonical identities and explicit aliases are shared; eligibility and six editorial rarity tiers
  remain question-specific. The versioned snapshot is `2026-12-v1`.
- Exact identity matches score directly. Typos and curated company/product clarifications require
  confirmation on the original clock. Ambiguous aliases and known ineligible entities do not score.
- `/questions` lists every active question, category, boundary, accepted count, and Daily eligibility.
- Five-day deterministic cycles use all 35 questions, with distinct clusters and at least four
  categories per dive. Repeats are possible at cycle boundaries; this is five days of content,
  not the prior specialist bank's nominal month of content.
- Validation: 2,337 independent acceptance probes, 337 rejection probes, all canonical/alias
  matches, correction-confirmation regressions, and a year of deterministic schedule checks.
- Published rarity remains an editorial estimate. This is a curated entity/eligibility registry,
  not an embedding search or a claim of exhaustive coverage for every possible valid answer.

The following audit records why the earlier specialist pool was replaced.

## What Krillion's public model tells us

Krillion's FAQ says its answer sets are made by aggregating dictionaries, wiki
pages, encyclopedias, and whatever sources a question needs, then merging and
cleaning them. It describes rarity as question-dependent: some answers can be
ranked mechanically with familiarity data, while others need model assistance
and manual review. It also explicitly separates rarity from fun: the deepest
answer should be satisfying and reachable by at least some players.

Krillion's public site exposes the format more clearly than its individual
daily questions: seven shared prompts, a 25-second round, daily dives, themed
packs, archive play, and a large answer-set problem behind each prompt. Its
packs are broad domains such as Words & Language, Movies, Sports, and
Geography. The public archive currently does not expose the individual daily
question text in server-rendered HTML, so this comparison uses the published
format and curation rules rather than pretending to have a complete Krillion
prompt dump.

## Previous Techillion buckets (December 3)

| Bucket | Prompts | Share | Role | Editorial read |
| --- | ---: | ---: | --- | --- |
| Artificial Intelligence | 35 | 16% | Current tools, models, infrastructure, and research | Strong identity, but some questions are catalogue recall and will age quickly. |
| Internet History | 37 | 17% | Browsers, protocols, hosting, and web history | Good fit when grounded in a recognizable story; weaker when it becomes a protocol exam. |
| Hardware | 35 | 16% | Devices, formats, chips, displays, and computing history | Useful nostalgia and depth, but several questions are specialist taxonomy. |
| Programming | 38 | 18% | Commands, languages, algorithms, and developer tools | Strong for a developer audience; too much of it reads like certification practice if scheduled together. |
| Startups | 36 | 17% | Tech history, companies, founders, and business software | Good narrative potential; founder and billionaire prompts need date/source snapshots. |
| Security | 33 | 15% | Sign-in, encryption, web security, and privacy | Important but easy to make dry or overly specialist. Keep a few approachable prompts. |

The previous bank had **214 active prompts** across these six product
buckets. **118 prompts were daily eligible** (roughly 16 seven-round dives);
the remaining 96 are pack-only because they are taxonomy-heavy, specialist,
hard-round, or date-sensitive. The complete live inventory is available at
[/questions](/questions), including each prompt's category, status, difficulty,
and exclusion reason.

That bank was broad by subject, but not yet broad in *question shape*.
Most prompts still use “Name a [technical class]”. Krillion's transferable
pattern is a broad, legible category with many defensible answers, followed by
editorial ranking and a satisfying deep answer.

## Prompt-shape comparison

| Krillion-like shape | Techillion example | Decision |
| --- | --- | --- |
| Everyday premise with a long answer tail | “Name a chat app people used before Slack launched.” | Keep and expand. This invites memory, history, and culture. |
| Practical situation | “Name a tool for testing APIs.” | Keep, but add a short scenario where the wording needs one. |
| Recognizable tech story | “Name a Heroku alternative.” | Keep. This gives the answer set a reason to exist. |
| Broad subject with mixed familiarity | “Name an AI coding editor.” | Keep, with products, editors, and aliases reviewed together. |
| Narrow taxonomy | “Name a DNS record type other than A.” | Reserve for hard rounds; do not cluster several protocol questions in one dive. |
| Memorization / certification wording | “Name a variant of attention used in Transformers.” | Reserve for hard packs or replace with a concrete AI narrative. |
| Ambiguous product category | “Name a hardware security key.” | Retire from daily play. The category is not obvious enough to casual tech-curious players. |

## The YubiKey question

`security-keys-v1` asks “Name a hardware security key.” YubiKey is a valid
answer, but the prompt is weak for the game:

- it is a product-category lookup rather than a memorable story;
- many players know “security key” as a generic feature but cannot name a
  product;
- YubiKey, Yubico, Feitian, Nitrokey, and passkeys sit at different levels of
  product, company, and standard, which creates avoidable boundary disputes;
- a correction from `yubico` to `YubiKey` fixes spelling/entity recognition,
  not the underlying prompt quality.

The prompt is already excluded from `PROMPTS` by `retiredFromDaily`. Keep its
legacy answer set only so old saved dives can render. Do not reintroduce it as
an active question merely because autocorrect can recognize it.

If security appears in a daily dive, use a clearer question such as:

- “Name a way to sign in without a password.”
- “Name a tool that blocks web trackers.”
- “Name a public DNS resolver.”

These have a broader entry point and still leave room for YubiKey as one
answer to the first question, without making the whole round depend on
knowing the YubiKey product category.

## Editorial rules for the next question pass

1. **Start with the player-facing idea.** If the premise cannot be understood
   in one glance, it belongs in a hard pack or needs rewriting.
2. **Separate validity from rarity.** First prove that an answer belongs;
   only then estimate familiarity and assign a tier.
3. **Require a useful answer tail.** Target at least 10 defensible entities
   for ordinary prompts and 15–30 for broad prompts. A hard prompt may be
   smaller, but its boundary must be explicit.
4. **Mix the seven-round dive by role.** A good default is two practical or
   everyday prompts, two culture/history prompts, two tech/AI prompts, and one
   hard specialist prompt. Do not schedule seven taxonomy prompts together.
5. **Use multiple sources per prompt.** Gather candidates from reference
   works, official documentation or company history, and community discussion;
   then deduplicate aliases and manually verify inclusion.
6. **Make the rare answer fun.** The deepest answer should teach or delight,
   not merely be the least-known protocol in a list.
7. **Version every published set.** A daily result must retain the exact
   question, accepted answers, aliases, and tiers used at the time.

## Immediate classification actions

- **Daily-ready:** practical tools, pre-Slack, old web, Heroku alternatives,
  AI editors, online marketplaces, browser and company-history prompts after
  answer review.
- **Hard-round candidates:** DNS records, HTTP methods, cryptographic
  primitives, model internals, chip families, Fairchild alumni, PayPal alumni,
  and fundraising terms.
- **Needs rewrite or pack-only treatment:** hardware security keys,
  keyboard layouts, bare memory/connector taxonomies, obscure accelerator and
  tokenizer prompts, and any founder/wealth prompt whose date snapshot is not
  shown to players.

This gives Techillion a useful relationship to Krillion without copying its
surface: Krillion proves the broad-category/large-answer-set loop; Techillion
can own the tech narrative by making each prompt explain a tool, moment, joke,
or shift in technology.
