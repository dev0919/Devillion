# Techillion | CTO decision record

**Recommendation for the current team** · Approve a weekly editorial release process with separate practice and ranked eligibility. Keep the existing application, database and server-side matcher. A small validator builds immutable editions from reviewed records. Reuse the research graph offline. Defer any new service, model dependency or generalized question language.

This is a simulated design review with competing engineering positions. The experiments below ran against the working tree. The proposed operating policy has not been deployed. This decision supersedes the implementation order in the [earlier proposal](techillion-system-design.md).

## What would make this a good decision?

In a 25-second round the player should understand the premise, recall a safe choice, consider a surprising choice, and trust the outcome. A small team needs to produce that experience repeatedly at a known cost. A defensible answer must stay defensible if an external service goes offline or an import changes tomorrow.

Assumptions include a small editorial team, seven shared daily rounds, a preference for low recurring costs, and comparable ranked scores. If the intended product becomes a private, unranked party game, scoring and dispute policies can be much lighter.

## The hearing

**CTO — Why build a compiler at all?** If a person can write seven good questions in a file, show me what the abstraction buys.

**Content lead — Start manually.** A good question is a bet on what someone can recall. A database join can find companies with two properties. It cannot tell us whether a player cares. Write the idea and a few expected guesses before spending time on a complete answer set.

**Backend lead — An unchecked file can silently break the game.** Two aliases might point to different answers. A sort change might change who wins. A retired answer can disappear from a recap. We need a release check for each of those even with one editor.

**Decision — A compiler initially means validation and packaging.** Accept a hand-reviewed file or the result of a query through the same contract. Start with ordinary versioned files and scripts. Build a reusable importer only when a second real question or repeated refresh pays back the work. Do not invent a query language in advance.

---

**Data lead — We already have a graph. Why not generate from it first?** Joins let us reuse work and catch omissions. Phone brands such as Razer and NEC were missed until related hardware records suggested checking them.

**Content lead — Coverage and curiosity are different.** 22,683 of the current 23,840 nodes have one recorded relation. A join-first mandate biases the product toward repeatedly measured categories. A historical announcement can be a much better source than a relationship graph. Think of the [59 apps in India's June 2020 announcement](https://www.pib.gov.in/PressReleasePage.aspx?PRID=1635206).

**Decision — Allow three paths.** Use a dated list for an event, a typed join for relationships, or a reviewed set of supported capabilities for an everyday question. Every path ends at the same interface. Social conversations feed the idea queue. A primary source or independent verification settles membership. Keep research leads and rejected hypotheses distinguishable from verified facts.

---

**ML lead — A local model could rescue a correct answer we forgot.** A frozen list forces a false rejection. Immediate adjudication seems better for players.

**Reliability lead — What happens when the same question gets two answers from the model?** A hosted service can be unavailable and a local Mac can be asleep. Even deterministic generation can confidently apply the wrong rule. Giving an extra point to the first person with an unseen answer changes the effective answer key for later players.

**CTO — Then a known omission still hurts a player. What do they get today?**

**Decision — Make uncertainty explicit.** Return “We couldn’t verify that answer. Try another.” Accept a dispute without requiring the user to retype it. Preserve the original guess and evidence subject to retention limits. Offer a private correction after review. If a ranked question is materially defective, remove that round from everyone's competitive comparison via a versioned adjudication record, preserving the played result and showing the adjusted denominator. Do not award speculative points to individual challengers. If disputes become frequent, restrict ranked mode to more easily bounded prompts. Experiment with Gemma as an offline extractor only, measuring reviewer time including corrections against manual work on the same sources.

---

**Search lead — Would a trie, vector search or graph lookup make the game feel smarter?**

**Backend lead — Let's locate the failure.** A typo of Samsung gets a useful suggestion. But on the brand question, iPhone is rejected and Apple is supplied for confirmation. That helps a player answer a question they may not know. The string “the ai” also resolves to .ai under the generic normalizer. Both are policy errors, independent of speed.

**Decision — Match within one edition.** Apply syntax checks for the expected type before normalization. Resolve exact names and approved aliases by hash map. Preserve significant punctuation and disambiguate canonical collisions. For remaining spelling mistakes, group edit-distance candidates by entity and suggest only a unique likely spelling. Do not suggest a related but different entity in a ranked game. Keep those links for explanations after the round. No answer autocomplete. Revisit indexing if profiling under real concurrency shows a user-visible bottleneck.

---

**Scoring lead — We can bootstrap with deterministic tiers and replace them later.**

**CTO — Is the ranking grounded?** Changing only the hash input changed 527 of 859 graph memberships' tiers. The same bank can give a different winner without changing a single supporting fact. A stable hash reproduces an arbitrary decision.

**Data lead — Use live player frequency instead.**

**Scoring lead — That rewards early entrants differently and lets today's guesses move today's target.** The local database contains 14 runs and 56 recorded answers, potentially including tests. Low counts can mean obscurity, missing aliases or simply no exposure. A single probability estimate hides that distinction.

**Decision — Keep the rare-answer mechanic.** Pilot with an explicit short list of familiar choices, a shared middle band for uncertain choices and independently reviewed deep cuts. Give no automatic jackpot for being absent from a sample. Keep the current point scale during comparison, allow empty bands, and label estimated tiers. The interesting reveal can be selected independently of points. Before a future edition, compare the prior to first-exposure, unaided choices by distinct players. Track rejected attempts, timeouts and hint-assisted answers separately. Lock the scores before play. A scoring change must have an evidence change or a recorded editorial reason. Hold the seven hash-affected questions out of ranked promotion and triage the 133 position-based ones, whose source order may or may not have a defensible meaning.

---

**Operations lead — Can we still promise a fresh daily game?** We have 217 eligible IDs and a passing 31-day schedule test.

**Reliability lead — Only for an unchanged pool.** In a 31-day simulation, keeping 15 days and recompiling the remainder after adding one candidate produced 45 repeated IDs in 112 slots. All 30 possible mid-cycle cutovers produced some repeats. One constrained substitution preserved the first 15 days and produced zero repeats for the same example.

**CTO — Then pin every future date forever?** That would prevent us reacting to new topics or correcting errors.

**Decision — Freeze the published prefix, repair the draft suffix.** Store a manifest per day. A content update appends to the eligible queue. Choose a future uncommitted slot, prefer a same-category swap, and recheck all affected windows against recent history. Requeue the displaced candidate with its original age. If no legal slot exists, wait or use an approved reserve. Bound the number of changes. Run a broader optimizer only when local swaps fail. Never regenerate played dates from the current bank.

---

**Finance lead — Seven questions a day means 49 slots every week. Who produces them?**

**CTO — Distinguish placements from new work.** With a 28-day cooldown, 196 genuinely distinct eligible families are a necessary lower bound before mix constraints. That leaves at most 21 spare IDs today. Withholding the seven graph questions leaves 210. Withholding every position-based question as well leaves just 77, enough for at most 11 days by count before any review. No technology can turn that into a month of proven quality.

**Decision — Buy evidence in small batches.** Begin with one unranked, seven-question pilot. If the approved backlog cannot sustain a ranked daily release, keep daily practice and offer a less frequent reviewed competition while measuring supply. Do not silently mix scored and unscored questions on the same comparison board. Track family approvals per editor-hour, eligible days in reserve, and maintenance time. A new version of an old family does not reset its novelty.

## Implementation contract for the next decision

| Object | Required fields or behavior |
|---|---|
| Family | Stable underlying task, answer kind, exclusions, scenario and topic. Different wordings can share one family. |
| Edition | Short player copy, scope, as-of date, canonical membership, evidence references, name-resolution policy, tier rationale, review status and checksum. |
| Manifest | UTC date, seven ordered edition IDs, rules version, digest and publication state. Store the digest on the run. |
| Attempt | Run, round, request ID, receipt time, typed resolution, assisted flag and eventual disposition. Unique finalized result per round. |
| Adjudication | Manifest and round, reason, evidence and consistent comparison treatment. Preserve the original ledger. |

A simple release path is **draft → evidence checked → practice → ranked approved → scheduled → published → archived**. A failed check returns a draft with reasons. Publication is atomic. Rebuilds must preserve prior results even if aliases or scoring logic change.

| Offline | Online | After play |
|---|---|---|
| Discover, verify, test, calibrate and package | Load pinned edition, check clock and ownership, match, record once | Aggregate feedback, investigate misses, revise future editions |
| Can use scripts, SQL, sets, the graph or a local model | One server resolver shared by daily and rooms | Separate editorial decisions from immutable game outcomes |

## Evidence and reproducibility

Run `node scripts/graph/design-audit.mjs` from the project root. It uses the checked-out bank in memory and neither writes game state nor contacts providers. Run `npm run graph:check` to compare the compiler's output with the frozen release.

| Experiment | Observed result | Limitation |
|---|---|---|
| Reproduce tiers, then change only the hash tie-break input | 527 of 859 changed, including 191 of the 257 domain answers | Counterfactual rebuild. Published scores did not change. This measures dependence on ordering, not the number of incorrect awards. |
| Compare consecutive 31-day cycles | Same seven-question groups in 31 of 31 positions, ignoring order | Simulated scheduler output, not real retention data |
| Add a single synthetic candidate in the first category with a distinct cluster | All 31 unpinned groups changed. One ID was omitted. Cutovers after days 1–30 yielded 6–53 repeated IDs in the remaining slots | One candidate, January 2027 simulation. This is a failure witness, not an expected production rate. |
| Repair the same 15-day cutover with a single future substitution | All 15 days retained, 217 distinct IDs, seven clusters and at least four categories per day | Tests structural eligibility only. Does not prove topic novelty or general solver feasibility. |
| Warm matcher, six passes × 217 questions per path on this Mac | Exact p95 about 3 microseconds and synthetic unmatched p95 about 1.1 milliseconds in one run | In-process only. One long nonsense probe and one first answer per prompt. No cold-start, network, database or concurrency measurement. |

### What would change this decision?

1. If rare choices are not fun even with an understood rule, test a different premise or scoring experience before investing in infrastructure.
2. If a substantial share of independently verified correct guesses falls outside the bank, prioritize evidence collection and revise the boundary. A trie cannot fix missing coverage.
3. If source preparation dominates editor time, compare a manual workflow with Gemma assistance on matched sources. Require a lower total time per approved fact and no increase in unsupported approvals. No such model comparison has run yet.
4. If coherent topics still recur despite family rules, increase semantic similarity work. If hard scheduling constraints become unsatisfiable while a manual allocation works, test a constraint solver.
5. If players reject estimated tiers, test a separate cohort game with end-of-day scoring. This sacrifices instant final results and needs enough independent participants. It is a different product decision.

## Pilot and go/no-go

Use seven candidate questions and seven existing controls, split into counterbalanced sessions for casual players and enthusiasts. Include a historical event, a company relationship and an everyday capability. For half the testers use a candidate first and for half use a control first. Avoid showing a player two versions of the same idea. Get unaided guesses before revealing examples. Use a separate untimed pass to distinguish misunderstanding from time pressure.

Suggested small-pilot decision rule, not measured preferences: with ten fresh observations per candidate, eight should restate the rule correctly and seven should produce two plausible choices within ten seconds. Investigate every verified rejection. Block an edition with any known false award, unresolved frequent miss, arbitrary tier or unstable replay. Compare willingness to play another round and reasons with the controls. Record real minutes spent generating, checking and repairing the bank. Ten observations can expose a failure but cannot establish a retention effect.

A 30-question comparison of handpicked ideas versus graph-generated ideas versus model-generated ideas would confound topic with production method. Test player appeal and operating cost separately. For operating cost, give each workflow the same brief, source material and held-out probes. Rotate reviewers, count corrections and blind the final judge to the workflow. The question that matters is how many **approved, enjoyable, supportable** rounds can be produced per editor-hour.
