# Techillion question audit

Updated 2026-11-30. This is an editorial map of the current 214-prompt bank,
not a claim that every prompt is ready for the daily rotation.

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

## Current Techillion buckets

| Bucket | Prompts | Share | Role | Editorial read |
| --- | ---: | ---: | --- | --- |
| AI products and ecosystem | 33 | 15% | Current tools, models, infrastructure, and research | Strong identity, but some questions are catalogue recall and will age quickly. |
| Internet infrastructure and web history | 31 | 14% | Browsers, protocols, hosting, web history | Good fit when grounded in a recognizable story; weaker when it becomes a protocol exam. |
| Hardware and computing history | 31 | 14% | Devices, formats, chips, displays, computing history | Useful nostalgia and depth, but several questions are specialist taxonomy. |
| Programming knowledge | 30 | 14% | Commands, languages, algorithms, developer tools | Strong for a developer audience; too much of it reads like certification practice if scheduled together. |
| Practical tools and workflows | 27 | 13% | Things players might actually use | Closest to the product promise; prefer bounded scenarios over bare “name a tool”. |
| Founders, companies, and business | 24 | 11% | Tech history, companies, founders, business software | Good narrative potential; founder and billionaire prompts need date/source snapshots. |
| Security and identity | 22 | 10% | Sign-in, encryption, web security, privacy | Important but easy to make dry or overly specialist. Keep a few approachable prompts. |
| Developer culture and internet lore | 12 | 6% | Vim, old services, memes, internet memory | The most naturally Krillion-like bucket: familiar premise, surprising long tail. |

The current bank is broad by subject, but not yet broad in *question shape*.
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
