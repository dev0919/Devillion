# Daily expansion — 5 December 2026

## Release scope

Adds **35 Daily questions**, expanding the Daily pool from **35 to 70** and the
active inventory from **249 to 284**. The expansion contains **1,590 accepted
question–answer relationships**. These are relationships, not unique products or
a completeness measurement. The existing 214 pack-only prompts remain available.

Version: `2026-12-expansion-v1`. Definitions, boundaries, aliases, exclusions and
editorial familiarity bands are in `src/lib/knowledge/expansion.ts`.
Product-specific evidence is in `src/lib/knowledge/expansion-evidence.ts`.

## Approach

- Familiar entry points with a deeper regional, historical and specialist tail.
- Canonical names plus explicit acronyms, full forms, former names and shorthand.
- Six editorial familiarity bands; these are not measured player frequencies.
- A question-specific eligibility boundary and source-linked prose basis for
  every accepted relationship.
- Typos and related-name suggestions require confirmation. An unrelated product,
  format, company or component does not qualify merely because its name is known.
- Expansion aliases are scoped to their question. For example, LibreOffice Calc
  cannot become an accepted presentation answer through the shared entity index.
- `tl;dv` normalizes to the accepted `tldv` identity; neither `tl` nor `dv` scores.
  Generic `Terminal` asks for confirmation of Apple Terminal.

## Per-question inventory

“Familiar” means tiers 0–1. Counts exclude deferred candidates.

| Topic | Category | Answers | Familiar |
| --- | --- | ---: | ---: |
| Spreadsheets | startups | 43 | 7 |
| Presentations | startups | 37 | 7 |
| PDF readers/editors | startups | 40 | 8 |
| Audio recording/editing | startups | 39 | 7 |
| Local video players | internet | 38 | 8 |
| Screen recording | startups | 37 | 8 |
| 3D modeling | startups | 46 | 8 |
| 2D animation | startups | 39 | 9 |
| File compression/archives | programming | 44 | 9 |
| File managers | programming | 45 | 9 |
| Email clients | internet | 47 | 8 |
| Calendars/scheduling | startups | 39 | 6 |
| RSS readers | internet | 40 | 8 |
| Ebook reading | internet | 40 | 8 |
| Translation | ai | 39 | 7 |
| Spoken-language learning | internet | 47 | 8 |
| Film/TV streaming | internet | 58 | 9 |
| Restaurant food ordering | startups | 54 | 10 |
| Travel/accommodation booking | startups | 53 | 9 |
| Job/freelance search | startups | 46 | 8 |
| Game stores/subscriptions | internet | 44 | 8 |
| Game creation | programming | 50 | 8 |
| Terminal apps | programming | 48 | 9 |
| Printer brands | hardware | 60 | 8 |
| Router brands | hardware | 51 | 8 |
| SSD brands | hardware | 57 | 8 |
| Authenticator apps | security | 45 | 8 |
| Ad blockers | security | 37 | 8 |
| Backup apps/services | security | 51 | 11 |
| Smartwatch brands | hardware | 52 | 9 |
| Monitor brands | hardware | 45 | 9 |
| Code hosting | programming | 40 | 8 |
| AI video generation | ai | 48 | 8 |
| Speech transcription | ai | 44 | 8 |
| AI coding | ai | 47 | 9 |

## Source review and limitations

`docs/expansion-source-manifest.json` records source URLs, retrieval timestamps,
response hashes, extracted-text hashes, errors, thin responses, grouped editorial
decisions and missing-name diagnostics. Regenerate it with:

```sh
node scripts/test-expansion.mjs --source-cache /path/to/techillion-expansion-sources
```

The release manifest contains 453 source URLs: 373 readable retrievals, 51 failed
retrievals and 29 thin responses. These statuses describe fetching, not semantic
verification or source quality.

This is a mixed-source editorial bank, **not an independently primary-source-verified
catalogue of every product**. Broad comparison tables support many entries. Some
official pages block automated access, serve JavaScript shells or redirect after
rebrands. Those failures are retained rather than relabelled as successful checks.
Name occurrence is a diagnostic, never sufficient proof of eligibility; absent
names can also result from abbreviations, translations or a renamed product.

The pass corrected the MPC-BE/MPC-HC mismatch, located the actual EtherCalc and
Ghostty repositories, and replaced several travel and monitor landing pages with
readable product/company evidence. Router brands were checked against the router
section, not merely the networking-vendor page. SSD entries were checked against
complete-drive columns, not controller manufacturing alone. IBM and LaCie received
explicit monitor evidence. Failed/thin monitor catalogues are labelled honestly.

**43 draft relationships are deferred** in `EXPANSION_DEFERRED`, with regression
checks ensuring they never score. Examples include SourceForge Enterprise, the
unclear Jolt identity, Firefox for iOS ad filtering, several historical readers,
and hardware entries needing stronger product evidence. Deferred does not mean
the product is definitively ineligible: it needs another editorial pass. The
current bank may consequently reject valid but unlisted answers.

Regional coverage includes Indian ordering/booking services, Asian travel and
hardware brands, and international streaming services. It remains uneven and
English-name-oriented. Historical dates, subbrands and renamed products need
ongoing care. Vendor and product names are not universally interchangeable.

## Overlap decisions

The expansion adds 35 topics to **Daily**, not 35 unprecedented concepts across
every specialist pack. RSS, terminals, authenticators, code hosting and AI video
already have pack-only equivalents; their new Daily versions broaden the curated
answer pools and supply explicit everyday wording and boundaries. Speech-to-text
now includes consumer dictation and meeting tools beyond models/toolkits. Backup
is broader than encrypted backup; ad blocking is narrower than ads-or-trackers.

Email-account providers and email-reading clients are different questions despite
some shared brands. Likewise local video playback, video publishing and film/TV
streaming require different capabilities. Shared hardware vendors are expected:
selling a phone does not establish selling a monitor. Topic clusters prevent
closely related expansion questions appearing together in a generated day.

## Compatibility and verification

- All 72 published v1/v2/v3 prompt objects retain their exact pre-expansion hash:
  `517a4643627f1f758c7131ca756a5c8bc586985711cb59406ceea0e7d72f5a21`.
- Existing persisted daily sets keep their published IDs. Newly scheduled sets
  can use the 70-question pool; gameplay remains seven rounds.
- 400 simulated scheduling days check deterministic selection, seven distinct
  clusters, at least four categories and complete ten-day pool coverage.
- Independent positive/negative probes cover every new question. Matching tests
  also check all canonical names and aliases, typo confirmation, known-ineligible
  inputs, guest migration and stable historical recaps.
- Local API/page smoke passed all 132 checks, including seven-round completion,
  sealed references, invalid answers, retry idempotency, rooms and account flows.
- Isolated managed-Postgres verification passed concurrent starts, duplicate
  answers, seven rounds, sealed reveals, account claims and durable reconnect.
- Production build, TypeScript and ESLint are required release checks.

Public inventory: `/questions` displays the new question/category/count/boundary
inventory automatically. Post-completion research links use the expanded source
lists. No data migration is required by this content release.
