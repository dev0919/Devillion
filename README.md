# Techillion

**Seven questions. Twenty-five seconds each. How deep does your tech knowledge go?**

Think of a company that built a rival to ChatGPT. You probably have one in mind already. Now imagine a friend just gave the same answer. What would you say next?

That second answer is the idea behind Techillion. Everyone plays the same daily set and types one answer per round. A familiar answer can be correct and still earn zero points. A less obvious one can earn up to 25.

[Run the game](#getting-started) · [Explore the research](scripts/discovery/README.md) · [Read the design decisions](docs/cto-design-review.md)

## What we're trying to build

We want a daily tech game where a casual player can get started in seconds and an enthusiast still has a reason to think. The best rounds leave you wondering how you forgot an answer you knew.

The harder engineering problem is keeping the questions good over time. A dataset can give us hundreds of eligible answers to a question nobody wants to play. A popular discussion can be fun precisely because there is no objectively right answer. We're building a way to find ideas in real conversations, test them with people and turn only the ones we can judge fairly into scored rounds.

## How a question gets into the game

1. **Find a hook.** Look for discussions where people volunteer different answers. The [first study](docs/discovery/threads.csv) covers 100 Hacker News and Reddit threads and 3,982 sampled replies. We manually coded [176 replies](docs/discovery/mentions.csv). These communities lean toward programmers and gamers.
2. **Write the rule.** Decide what players should name and what counts. For example, a game based on a movie and a movie adapted from a game are different questions. A shared title can hide the difference.
3. **Check the answers.** Review source links, aliases and edge cases. A mention in a thread is a lead. An editor checks whether it fits the rule.
4. **Test the wording.** Give players 25 seconds without showing examples. Can they think of two answers in ten seconds? Do they want another round? These are questions we're testing.
5. **Publish a version.** Scored rounds use server-side answer lists and fixed point tiers. New versions preserve the old definitions so earlier results can still be replayed. No live AI model decides whether an answer counts.

**Current status.** The game is playable. Rarity tiers are editorial estimates. The research desk and draft reviews are local experiments. Approving a wording test does not put a question on the daily leaderboard.

## Explore the question workshop

After installing dependencies, run any of these commands from the repository root. The review tools bind to the local machine. Keep them private because they expose draft answers and review data.

| Command | What opens |
| --- | --- |
| `npm run pitch` | [50 mixed drafts](http://127.0.0.1:3391/) to keep, revise or pass |
| `npm run pitch:tech` | [20 AI and computing drafts](http://127.0.0.1:3395/) with eight possible answers per question |
| `npm run discover` | Fetch discussion samples with Python 3 and curl. Requires network access. |
| `npm run discovery` | [Research desk](http://127.0.0.1:3394/) for reviewing mentions and evidence after collection |
| `npm run editorial` | [Pilot dashboard](http://127.0.0.1:3386/) with blind tests, reported misses and calendar forecasts |

To browse the original study offline, open [the downloaded report](docs/discovery/index.html) in a browser. To run new experiments, see the [discovery guide](scripts/discovery/README.md) and [pilot guide](docs/editorial-pilot.md). Local votes, player history and participant feedback stay out of Git.

## How it plays

- Everyone gets the same seven prompts per UTC day. The scheduler checks published dates,
  avoids repeating a question family within 28 days and aims for seven topic clusters across
  at least four categories. The first published set is saved in `daily_sets`.
- Each prompt has 25 seconds, enforced by the server from the moment the prompt is served.
  There is a 2.5 second network grace window; empty or late answers score zero.
- Answers are matched against a curated alias list per prompt and land on a tier:

  | Tier | Name | Points | Square |
  | --- | --- | --- | --- |
  | 0 | Surface | 0 | ⬜ |
  | 1 | Shallow | 1 | 🟦 |
  | 2 | Deep | 3 | 🟩 |
  | 3 | Abyss | 7 | 🟨 |
  | 4 | Hadal | 15 | 🟧 |
  | 5 | Techillion | 25 | 🟪 |

  Maximum daily score: **175**. Ties break on total answer time.
- One daily run per user per day. Guests can start without an account and carry eligible runs into an account at signup.
- **Streaks** count consecutive finished daily dives, computed from run history.
- **Friends** are one-way follows. The friends leaderboard includes you plus everyone you follow.
- **Live rooms** run seven synchronized rounds for up to eight players. Rounds advance when the
  clock expires or ~2.5 seconds after everyone has locked in.
- **Public profiles** at `/users/<username>` show streak, best/average, and dive history, with a
  follow button for signed-in visitors.
- **Share pages** at `/share/<runId>` turn a finished dive into a public result card with the
  score grid and profile link. Daily round details unlock at the next UTC reset.
- **Archive recaps** at `/archive/<day>` reveal past prompts, rare references, most-matched answers,
  and the day's leaderboard; the current day stays sealed against spoilers.

## Features

- Username/password accounts with scrypt hashing, DB-backed sessions, and httpOnly cookies
- Daily dive, server-enforced timers, answer reveals with references
- Global and friends leaderboards with per-round depth grids
- Streaks, best/average scores, diving history, share pages, and daily archive recaps
- Follow/unfollow with user search
- Live rooms: create, join by five-character code, host start, synchronized rounds, final results
- Fully server-side scoring — the answer bank never reaches the browser
- Deep-sea terminal theme, responsive layout, shareable result grid

## Getting started

The game uses Next.js 16, React 19 and TypeScript. Use Node.js 24 or 26 and npm.
SQLite works locally without a database service. Hosted installations can use Postgres.

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The SQLite database is created automatically at
`data/devillion.db` (gitignored; the filename is retained for upgrade compatibility). Sign up, then play today's dive.

### Environment

| Variable | Default | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | unset | Postgres connection URL; required on Vercel |
| `DEVILION_DATA_DIR` | `./data` | Directory for the local SQLite fallback |
| `DEVILION_SITE_URL` | `http://localhost:3000` | Canonical origin used for Open Graph/social metadata |
| `DEVILION_TRUST_PROXY` | unset | Set to `1` when Next is private and the reverse proxy overwrites `X-Real-IP` with the verified client address |
| `DEVILION_INSECURE_COOKIES` | unset | Set to `1` only for local HTTP smoke tests; never in production |

## Scripts

```bash
npm run dev      # development server
npm run build    # production build (Turbopack)
npm start        # serve the production build
npm run lint     # eslint
npm run smoke    # end-to-end API + page smoke test (Python 3, server must be running)

python3 scripts/validate-bank.py   # validate the prompt bank + smoke cheat sheet
node scripts/visual.mjs            # headless-Chrome screenshots of every page
node scripts/test-autocorrect.mjs   # independent acceptance/rejection, aliases, corrections, schedule
node --env-file=.env.production.local scripts/migrate-postgres.mjs # initialize Postgres schema
```

The smoke test exercises signup/login, the full daily run, scoring, leaderboard, follows, search,
Daily-only enforcement, share pages, sealed archive recaps, live-room creation/join/start/seven
rounds, authenticated page rendering, and anonymous redirects. Point it at another server with:

```bash
python3 scripts/smoke.py http://127.0.0.1:3000
```

### Docker

```bash
docker build -t techillion .
docker run -p 3000:3000 -v techillion-data:/data techillion
```

The image runs the Next.js standalone server on port 3000 and keeps the SQLite database in the
`/data` volume. For a public deployment, keep Next reachable only from the HTTPS reverse proxy. Configure the proxy to overwrite `X-Real-IP` and set `DEVILION_TRUST_PROXY=1`. With proxy trust disabled, unauthenticated attempts share a fallback limit. Set `DEVILION_SITE_URL` to the production HTTPS origin for request-origin checks, metadata, robots, and the sitemap.

## Architecture

```text
src/
  app/
    page.tsx                 landing page + today's top five
  play/                    daily game client
    leaderboard/             global/friends boards, day navigation
    friends/                 follow management + search
    rooms/ rooms/[code]/     live room lobby, play, results
    me/ archive/             profile stats, archive list, and day recaps
    share/[runId]/           public shareable result cards
    users/[username]/        public diver profiles
    login/ signup/           auth screens
    api/                     route handlers (auth, play, leaderboard, friends, users, rooms)
  components/                nav, auth form, play client, friends, rooms, follow button
  lib/
    db.ts                    async Postgres/SQLite adapter and atomic transactions
    db-sqlite.ts             local SQLite schema/migrations
    knowledge/              shared entities, aliases, eligibility edges, versioned rarity
    daily-schedule.ts        deterministic topic-diverse daily schedule
    auth.ts                  scrypt passwords, sessions, cookies
    game-shared.ts           shared types, tiers, timers, share text
    prompts/                 active prompt rotation and preserved historical definitions
    scoring.ts               normalization and tier matching
    daily.ts                 daily sets, run lifecycle, timers, summaries, streaks
    social.ts                leaderboards, follows, search, profile stats
    share.ts                 public run cards and archive-day recaps
    rooms.ts                 room lifecycle and synchronized round advancement
    rate-limit.ts            in-memory fixed-window limiter (429 + Retry-After)
    api.ts                   JSON helpers
scripts/smoke.py             end-to-end test
scripts/validate-bank.py    prompt bank + cheat-sheet validator
scripts/visual.mjs           headless-Chrome screenshot pass
Dockerfile                   standalone Next.js image (data volume at /data)
```

### Data model

`users`, `sessions`, `follows`, `daily_sets`, `runs`, `answers`, `rooms`, `room_players`,
`room_answers`. Daily runs are protected by a partial unique index on `(user_id, day)`.
Room answers are unique per `(code, round, user_id)`. Foreign keys are enabled and cascade on
delete.

### Timing

A run stores a nullable `served_at`. Starting or fetching a prompt stamps it; submitting an
answer advances the index and clears `served_at`, so the next prompt's clock begins when the
client actually receives it. Elapsed time is computed server-side with `Date.now()` — reloading
or editing the client cannot buy time.

Rooms store `round_started_at` and an optional `advance_at`. Any poll may advance expired rounds
or rounds where everyone answered; the operation is idempotent, so the 1.5-second client polling
keeps all players on the same round.

## Deployment notes

- Run behind HTTPS; session cookies are `secure` in production by default.
- Vercel uses `DATABASE_URL` from the Neon integration. Apply `scripts/migrations/001-postgres.sql`
  with `scripts/migrate-postgres.mjs` before deploying. Missing database configuration fails closed
  on Vercel; accounts and scores never silently fall back to an ephemeral filesystem.
- Postgres answer submissions lock the run and atomically save the answer, score, and progress.
  Concurrent retries cannot score a round twice. Session records and guest claims use the same store.
- The following backup commands apply only to self-hosted SQLite. For Neon, configure retention
  and restore points in the provider dashboard. Existing SQLite data requires an explicit import;
  provisioning Postgres does not recover data from old ephemeral Vercel instances.
- Back up `devillion.db` (and its `-wal`/`-shm` files) with the SQLite backup API or by stopping
  the process.
- `scripts/backup-db.sh` creates a consistent online backup in `DEVILION_BACKUP_DIR` (default
  `backups`) and removes backups older than 14 days. Run it from a scheduled job and copy the
  resulting files to storage on a separate host or provider. Restore by stopping the app, replacing
  the database file, and starting the app again; test a restore before relying on it.
- There is no email verification, password reset, or moderation yet; add these before opening a
  public instance to abuse. Basic rate limiting is built in (signups, logins, search, room
  creation) but an abusive client with many IPs would still get through.

## Content

The current inventory contains **438 active prompts**, including **217 eligible for Daily**.
The remaining 221 sit outside the daily rotation. Review drafts are tracked separately.
Older definitions stay available to saved games. `/questions` exposes categories, answer counts,
topic clusters, and Daily eligibility without publishing the answer lists.

Refresh the rotation from developer discussions, release notes, project documentation, and internet
history. The entries in `src/lib/prompts/sets/` group short questions by category and list research
sources for each group. When a prompt needs a specific historical cutoff, product boundary, or
wealth snapshot, verify candidate answers against the relevant primary records.

Each question has a stable versioned ID and a list of accepted entities and alternate names. The
expanded lists are ordered by estimated familiarity. Editorial tiers stay fixed for published
prompt versions. Publish a new ID to update an accepted-answer list or its tiers, and keep old
definitions available for recaps. Spelling corrections require confirmation and use the existing
round clock. Related-name clarifications also require confirmation; known but ineligible entities
are not fuzzily promoted into valid answers. Rarity is curated, not measured player frequency.

For local SQLite data, run `python3 scripts/review-answers.py /path/to/devillion.db` to see answer shares for completed daily
dives from signed-in players and the most frequent unrecognized guesses. When samples are small,
keep editorial tiers and use the counts to plan further playtests. Review unrecognized guesses
against the eligibility criteria before adding an alias or new answer.
Run `python3 scripts/calibrate-rarity.py /path/to/devillion.db --min-sample 20` to flag surprising
beta frequency patterns. It never changes published tiers automatically; each accepted change must
be reviewed and published as a new versioned prompt. The review output includes player-submitted
missing-answer reports.

`scripts/validate-bank.py`, `scripts/test-autocorrect.mjs`, and the smoke answer key check published
references and answer matching.

## Contributing and license

The project source code is available under the [MIT License](LICENSE). Fonts and other third-party materials retain their own terms.

See the [contribution guide](CONTRIBUTING.md) for proposing questions, improving answer coverage or changing the research workflow.
