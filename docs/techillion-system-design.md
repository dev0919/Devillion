# Techillion · System design proposal

12 December 2026 · Architecture review · No migration authorized by this document

**Decision proposed.** Build a small editorial system that produces a reproducible daily game. Keep one application, a relational database, an offline content build and a private versioned question archive. Start with a paper test of candidate questions. Advance to implementation only if the questions are fun, defensible and economical to maintain.

## 1. Start from the decision a player makes

A player sees a short question, thinks of a safe answer, then decides whether to risk a less obvious one before time expires. They should be able to explain to a friend why both fit. The payoff is discovering something surprising and comparing results with confidence that everyone played by the same rules.

The unit of quality is **one meaningful choice under time pressure**. Hundreds of valid answers can still produce zero choice if nobody can recall two. An obscure answer that scores highly because a list happened to end there destroys the payoff.

| Independent decision | What must settle it | What could go wrong |
|---|---|---|
| Would I want to answer this? | Blind player test, without examples | An entertaining sentence disguises another directory lookup |
| Does my concept qualify? | Published inclusion rule and sourced facts | Similarity confuses an employer with its product |
| Did you understand what I typed? | Scoped names, aliases, safe spelling corrections | Short names collide or autocomplete supplies an answer |
| How surprising was my answer? | Reviewed question-specific estimates, eventually calibrated player data | Source rank, spelling or insertion order decides points |
| Does tomorrow feel different? | Exposure history, scenario and answer overlap | New IDs conceal the same underlying task |

## 2. What the reference evidence actually establishes

- [Krillion's own FAQ](https://krillion.io/faq) describes combining and cleaning sources for each question, using familiarity data where possible, and assisted ranking with manual review elsewhere. Its standout answer is an editorial choice influenced by attainability and enjoyment. The description leaves the exact matching implementation, weights and thresholds unknown.
- [StruggleYang dataset](https://github.com/StruggleYang/krillion-dataset/blob/main/data/krillion_dives.json) and [extractor](https://github.com/StruggleYang/krillion-dataset/blob/main/scripts/update.py) provide research material. The inspected snapshot covers 138 dives through November 30, or 966 questions. The median title was seven whitespace-delimited words. All started with “Name”. The extractor retains up to ten examples per tier. 259 accepted totals were missing, 326 differed from the sum of tier counts, and only 381 reconciled. Of those 381, 38 had fewer than 30 accepted answers. Those discrepancies do not identify their cause. Do not teach a validator or a rarity model from this sample.
- [Krillion Zen](https://github.com/cmyksoda/Krillion-Zen/blob/main/server.js#L63-L108) changes the experience, including removing the timer, while forwarding game API requests upstream. This suggests an untimed test to separate comprehension from time pressure. It gives us no independent evidence of the original backend.
- [OpenKrillion](https://github.com/VulcanEon/openkrillion.com-service#architecture) separates server-owned play from prepared content. Its [matcher](https://github.com/VulcanEon/openkrillion.com-service/blob/main/public/rules.mjs#L20-L52) uses normalized exact lookup and length-sensitive edit distance. Its [server](https://github.com/VulcanEon/openkrillion.com-service/blob/main/src/worker.mjs#L125-L146) handles timing and confirmation. Compare all tied canonical entities before suggesting. Two aliases for the same entity can otherwise hide a third equally close candidate. Keep our own independently sourced content and publishing schedule.

### Findings in our local build

These figures include the local graph prototype and are not production metrics. The checkout has 438 active prompts, 217 daily, 7 compiled from graph queries. The median daily question contains 9 words, or 24 including the displayed rule. Median answer count is 66 and maximum is 865. The comparison to published Krillion titles does not measure their full screen. Our rule text often contains data provenance that the player shouldn't have to read while deciding.

* In scripts/graph/compile.mjs an editorial front list is followed by source ranks with a hash tie-break. In graph-domains-v1, .bj gets 0 and .pk gets 25 even though the source supplied no familiarity difference. In src/lib/prompts/month.ts, 133 daily questions also use position-based bands. Hold these for review before competitive release. Validation tests confirm consistency, not fairness.
* 22,683 of 23,840 nodes in the research graph link to just one relationship. The graph can expose omissions, as with [Razer](https://www.razer.com/newsroom/press-releases/razer-announces-the-razer-phone-2) and [NEC](https://www.nec.com/en/global/sustainability/report/pdf/CSR-all2006.pdf#page=34) phone eligibility. Its 217 pairwise overlaps, 20 draft phrasings and 1,255 possible missing links are research leads. A singleton still has a relationship to its source question, but supplies no cross-question evidence.
* Local data contains only 14 runs, 56 answer records and 3 saved daily sets, potentially including tests. The current calibration script aggregates by tier. These records cannot establish player-level rarity or retention.
* src/lib/daily-schedule.ts fits 217 questions into 31 days, then repeats the same day groups with shuffled order. A remainder when the pool grows can be excluded indefinitely. Some distinct clusters also contain one another. Every answer in the vision question appears in the broader Ollama list.

## 3. A model for building questions

Start each idea with a short, unassisted recall test. There are three content paths.

| Type | Example | How to decide membership | Maintenance |
|---|---|---|---|
| Closed historical event | Name an app India blocked in June 2020 | [The June 29 order](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1635206) and reviewed spellings | Freeze the event and fix transcription issues |
| Relationship across entities | Name a company co-founded by a former PayPal employee | Require verified employment ending before formation and a documented co-founder role. Define acquisitions and predecessor companies explicitly | Review only disputed dates or new evidence |
| Everyday capability | Name something your phone replaced | Accept a named device with a documented function an ordinary phone can perform. Decide partial substitution and umbrella terms before pilot | Start with independently collected guesses and review outliers |

Rumor, subjective labels and moving rankings require an observable rule or stay out of ranked play. “ChatGPT killer” is a useful discussion lead. “Name a chatbot launched before ChatGPT” can be checked against public launch dates. Test whether players like the constrained version before researching a long tail.

Each candidate stores one primary prompt, at most one short qualifying sentence, the expected answer type, positive and negative examples, the scope and time boundary, and a release owner. Keep long provenance, retrieval dates and explanations on the results or review screen. If omitting a caveat changes what qualifies, simplify or discard the question.

### Worked example of a graph query

For the PayPal example, store stable person IDs, organization IDs and dated employment and founding assertions. Join on person ID. Require employment at the defined company and a documented end date before the target company's founding date. Group by target company ID so three alumni founding the same company yield one answer. Treat missing dates as unknown. Maintain a review queue for people who worked at a predecessor, founders who began the new company while still employed, and cases supported only by an investor relationship.

The question accepts company names and verified aliases. A founder's name is the wrong answer type, even if it has a perfect connection to a qualifying company. Showing the company would give away the answer. A shareable result can explain the qualifying person, the dates and the evidence. Our existing specialist prompt contains only 11 entries and is not an exhaustive answer key.

## 4. Architecture and ownership

~~~text
OFFLINE OR EDITORIAL
Community threads + player reports          Reference lists + first-party evidence
               |                                         |
          topic leads                              dated fact imports
               +-------------- editor -------------------+
                                  |
                   scope, evidence and aliases
                                  |
                      draft answer memberships
                                  |
           blind probes -> adjudication -> proposed rarity
                                  |
                         build and validate
                                  |
               private immutable question editions
                                  |
          calendar planner -> published manifest for a day
                                  |
ONLINE                            v
Browser -> existing Next.js API -> run + pinned manifest -> in-memory matcher
                                      |                       |
                                      +--- transaction <------+
                                               |
                               accepted result or retry
                                               |
                         aggregate metrics and review inbox
                                               |
                                  future editions only
~~~

Begin with a single repository. A scheduled command can import source snapshots, propose changes, run checks and build artifacts. An editor reviews diffs and publishes explicitly. The existing Next.js server and PostgreSQL can handle ranked games. Retain SQLite for local testing. No separate graph service, message broker or live model dependency is justified by current evidence.

**Failure containment.** An interrupted import, empty provider response or malformed record never replaces a published bank. Keep raw-source fingerprints and validated snapshots. If an external source disappears, serve the pinned edition. If no new daily selection clears the gate, use a preapproved reserve set. If there is no safe reserve, offer clearly labeled practice. Never assemble different ranked puzzles for the same date.

### Minimal data contracts

| Record | Key fields and invariants |
|---|---|
| Entity | Stable ID, kind and display name. A rename preserves identity. Shared spelling does not merge entities. |
| Name | Entity ID, locale, normalized surface, context, effective dates, status. Many candidates may own a spelling. |
| Evidence and fact | Source URL, retrieved date, content hash, excerpt location, subject, typed relation, object or literal, valid interval, review state. Attach several sources to one fact. |
| Question family | Stable intent ID, public wording, answer kind, scope and predicate. Keep categories and topics separate from answer types. |
| Edition | Family, version, matcher policy, evidence revision, scoring revision, checksum and effective date. Published versions are append-only. |
| Membership | Edition and entity unique. Store the eligibility proof, accepted forms, exclusions, familiarity prior, final tier and review rationale separately. |
| Day | Unique UTC date, ordered list of seven editions, manifest digest, reserve designation and publish time. |
| Attempt and result | Run, round, request ID, server receipt time, resolution and optional entity. Only one finalized result per run and round. Keep rejected retries separate. |
| Review issue | Edition, normalized guess, reason, recurrence, disposition and resulting regression case. Minimize retained free text and restrict access. |

Start with private files for editorial snapshots and the existing database for transactions. Add relational editorial records when multiple editors or concurrent imports justify them. Never include the answer archive in client bundles. Compile once per release and cache by immutable edition ID. Do not load all editorial material into every request.

## 5. Which data structures earn their place?

| Need | Initial structure and cost | Upgrade only if measured |
|---|---|---|
| Resolve exact text | Per-edition hash map from normalized form to a set of canonical IDs. O(L) normalization and expected constant-time lookup after hashing | Cache only active editions if memory is constrained |
| Fix spelling | Buckets by length, bounded edit distance with adjacent transpositions and early exit. For B candidates, length L and bound k, banded dynamic programming costs roughly O(B × L × k) | Compare deletion indexes or a metric BK-tree on the real typo corpus. A BK-tree requires a genuine metric. |
| Browse prefixes | Sorted aliases or trie in editor search. Trie prefix traversal O(L) plus output | No live answer autocomplete. It leaks the scarce knowledge being rewarded. |
| Resolve relationships | Indexed SQL joins and inverted sets of entity IDs per predicate. Intersect by scanning the smaller set with hash membership checks | Compressed bitmaps for repeated large intersections. Graph database only if deep traversals dominate. |
| Discover leads | Co-membership and weighted shared neighbors. Add text embeddings for topic grouping if lexical recall proves weak | Semantic similarity only proposes human review |
| Vary the calendar | Exact overlap of precomputed sets, plus family and topic cooldowns. Seeded greedy selection, bounded backtracking and local swaps | Constraint solver if greedy selection repeatedly misses valid slates |
| Calibrate scores | Canonical per-edition counts and smoothed probabilities, offline | Fit richer models only after held-out calibration improves |

### Matching contract

1. Verify session, run ownership, round index, server deadline and request ID. On a retry of a finalized round return the stored result.
2. Normalize per answer type. Preserve punctuation in C, C++, C#, .NET, model versions and commands. Support explicit alternative spellings rather than stripping significant symbols.
3. A unique exact canonical name or scoped alias resolves immediately. Multiple owners trigger neutral disambiguation or a request for more specificity. Do not select the highest tier. Reject an exact but ineligible entity before fuzzy matching.
4. For unmatched names, try a conservative typo suggestion. Start with exact-only for short identifiers and numeric versions. For ordinary names, test distance one at 4–7 characters and up to two at 8+. Collapse aliases by entity before checking ties. Confirm a unique plausible match, and never reset the clock. Keep correction behavior identical in rooms and solo.
5. Unresolved guesses can be retried until timeout. A player report creates an issue. A reviewed correction adds a probe and a new edition. Keep past runs and scores immutable by default. Handle a materially broken ranked question by invalidating it consistently for all participants if an explicit policy permits.

Maintain one server-side resolver returning accepted, clarify, unknown or expired. The server receives text, run ID, round and request ID. It never accepts a client-supplied score. Record scoring and round advancement atomically, with a uniqueness constraint and idempotent replays.

## 6. A rarity model that survives cold start

Validity is binary under an edition's rules. Rarity estimates how often someone would choose this concept **for this question**. Popularity of the entity globally is only a weak input. A company may be obvious in one question and surprising in another.

- Before launch, use blind first guesses and two editorial passes. Group equally uncertain answers together. Document genuine familiarity signals. Do not reward an answer merely for appearing late in an import. Do not force six occupied tiers or a single rarest winner.
- For calibration, count one unaided first valid answer per distinct player's first exposure to a family under compatible rules. Merge aliases. Keep retries, suggested hits, repeats, bots, tests, rooms, timeouts and unrecognized guesses separately observable. Count failures in coverage metrics even when excluded from the conditional choice distribution.
- A starting estimate is `p(a | q) = (c[a] + k × prior[a]) / (N + k)`. The prior sums to one within the eligible set. N is total qualifying observations. Choose prior strength k by testing predictions on held-out sessions. Small samples should preserve uncertainty. For illustration only, with N=40, k=20 and a prior of 10%, six observations imply 8/60 or 13.3%.
- Learn thresholds from playtests and check stability on resamples. Keep low-confidence estimates in a shared conservative band. Compare per-question expected points and the distribution of attainable scores. Publish changes only with a new scoring version.
- Separate a memorable reveal from the rarest measured answer. “Editor’s pick” can surprise the player without making an arbitrary hidden answer worth more. Until there is enough data, label values as editorial estimates.

## 7. Sustainability is a throughput constraint

Seven slots per day require 49 placements a week and 2,555 a year. A strict 90-day family cooldown requires at least 630 distinct eligible families before applying any mix constraints. With 217 daily IDs, even the optimistic shortfall is 413. Renaming an edition adds zero families.

A feasible starting experiment is 28 days without family repeats, requiring 196 eligible families and leaving at most 21 spare IDs today. Audit the actual count of families and approved items first. If there are fewer than 196, shrink the promise or reduce cadence. Do not inflate supply with template variations.

Measure accepted families per editor-hour, reviewed days available, new facts per usable idea, median time to resolve a dispute and weekly maintenance hours. If 49 fully new prompts take 20 minutes each, that is 16 hours 20 minutes weekly before maintenance. At 10 fresh prompts the same assumption costs 3 hours 20 minutes. Treat those times as scenarios. Time the pilot before committing to either.

Schedule with a rolling window. Pin published days, prioritize underexposed families and score candidate slates against recent play. Penalize shared framing, repeated brands, answer overlap and excessive concentration of specialist knowledge. Use both Jaccard and containment, where containment equals intersection size divided by the smaller set size. Weight common guesses more once reliable data exists. A narrow question nested in a large one can have low Jaccard and 100% containment. Keep unused candidates in the pool. Rotate the order and the groups.

## 8. Test the system before funding more infrastructure

| Step | Test and deliverable | Decision |
|---|---|---|
| 0. Contain | Preserve history. Flag hash-derived scoring, identify volatile list questions and mark unreviewed releases ineligible for ranked promotion. | No ranked rollout of the prototype as it stands |
| 1. Test demand | Draft 21 ideas, seven each from events, relationships and everyday capabilities. Blind-test against current questions with casual and expert players. | Select seven for a pilot. If none win, fix the source mix and premise. |
| 2. Test fairness | Build seven full answer sets. Independent reviewers submit likely, obscure, invalid, ambiguous and typo guesses without seeing keys. | Require no known wrong awards, no unresolved high-frequency misses and reproducible tiers. |
| 3. Test operations | Build a proposed 28-day calendar from approved old and new families. Simulate outages, retries, rollover, aliases and revised versions. | Do not promise a cadence that the approved pool cannot satisfy. |
| 4. Test repeat use | Compare several weeks with a baseline. Track next-day return among starters, completion, disputes, perceived fairness and editor time. | Invest only where a measured bottleneck remains. |

Start with 12–20 testers for qualitative failures, not statistical proof. Counterbalance sessions so players do not see the same family twice. In an untimed pass, ask people to state what counts and give three possibilities. In a timed pass use different people or matched unseen prompts. Record time to first idea, second distinct idea, submitted answer, rejection and perceived fairness. Separate comprehension, typing and choice time where observation allows.

For an initial pilot, aim for at least 8 of 10 participants understand each rule without help, at least 7 of 10 can recall two distinct candidates within ten seconds, and at least 95% of independently adjudicated valid guesses resolve correctly. Report numerators, denominators and boundary cases. For example, zero errors in 30 independent tests still permits roughly a 10% upper error rate at 95% confidence. Large coverage claims require larger samples. Do not treat generated examples from the same answer key as independent tests.

### Decisions to carry into implementation

1. Keep the current seven-round format for comparison during the pilot. A shorter game remains an option if it substantially improves content quality per editor-hour.
2. Preserve the graph prototype as an editorial experiment. Freeze expansion of the ranked bank until unfair tier assignment is addressed. The local prototype still contains the pre-review tiers.
3. Limit the first engineering change to an edition validator and a deterministic resolver with an independently assembled test corpus. Reuse the current API and transaction handling. Compare the old and new outcomes offline before switching any players.
4. Prioritize the editorial inbox by number of affected distinct players and frequency of disagreement, then by evidence strength. A wrong guess repeated by the same player is one signal. Requests from social threads never become accepted answers merely because they are popular.
5. Keep database writes and external calls off the matching path except for necessary game transactions. Measure lookup latency, cold starts and memory on the largest approved bank before choosing an additional index.

### First experiment I would run

Give one group the question “Name an app India blocked in June 2020.” Give another “Name a device your phone replaced.” Include one relationship prompt and compare them against today's catalogue questions. A historical event has a clean answer key but may exclude players unfamiliar with India. Everyday capabilities invite recall but create disputed boundaries. Relationships create a useful reveal but can become specialist trivia. Measure all three trade-offs before choosing a content mix.

## Appendix · Player research instrument

I assume the audience includes casual followers of tech culture and enthusiasts who enjoy finding unlikely answers. The player wants to choose a defensible, surprising answer quickly, feel clever and fairly treated, and have something interesting to tell a friend. No importance or satisfaction scores exist.

| Step | What the player does | Outcomes to measure independently |
|---|---|---|
| Define | Interpret the rule | Minimize time to restate the task. Minimize the chance of misunderstanding the answer type. Minimize the number of exceptions to remember. Minimize uncertainty about the relevant date. |
| Locate | Recall possibilities | Minimize time to a first idea. Increase the number of distinct plausible alternatives recalled. Minimize the chance of drawing a blank. Reduce reliance on specialist recall for an opening answer. |
| Prepare | Choose a risk | Minimize uncertainty about whether an idea qualifies. Minimize time spent reconstructing an exact title. Increase confidence in choosing an uncommon alternative. Minimize the need to memorize a catalogue. |
| Confirm | Check expression | Reduce uncertainty about abbreviation acceptance. Reduce the chance of confusing company and product. Reduce the chance of choosing the wrong edition. Minimize ambiguity about singular and plural names. |
| Execute | Give an answer | Minimize time spent entering a known answer. Reduce the chance of a harmless spelling error changing the result. Minimize incorrect awards. Minimize valid rejections. |
| Monitor | Interpret feedback | Minimize time to understand a rejection. Reduce uncertainty about remaining time. Increase confidence in score consistency. Minimize uncertainty about whether the answer was received. |
| Modify | Recover from errors | Minimize time to correct a typo. Reduce the chance of being steered to the wrong concept. Increase the chance of recovering before time expires. Minimize effort to flag a dispute. |
| Conclude | Compare and decide to return | Increase the chance of learning an interesting fact. Increase confidence that others faced the same rules. Reduce the chance of recognizing yesterday's task. Increase willingness to play tomorrow. |

For each outcome above, ask two questions. “How important is this when you play?” and “How satisfied are you with your ability to do this today?” Rate separately from 1 to 5. Rotate statement order. For a formal opportunity ranking, target at least 150 responses per segment. Convert each top-two-box share to a 0–10 score. Opportunity equals importance plus max(importance − satisfaction, 0). Above 12 suggests an underserved outcome, 10–12 merits investigation, below 10 suggests lower priority. All scores and rankings are pending. The engineering order above addresses observed correctness problems rather than claiming measured player preferences.
