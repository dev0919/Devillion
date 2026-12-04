# Techillion

**One in a techillion.** A daily game about apps, devices, games, AI, and everyday technology with seven prompts a day,
twenty-five seconds each, and the obvious answer scores nothing.

Built with Next.js 16 (App Router), React 19, Tailwind 4, and managed Postgres on Neon.
Local development can use SQLite through Node's built-in `node:sqlite` driver.

## How it plays

- Everyone gets the same seven prompts each day (UTC), drawn deterministically and persisted in
  `daily_sets`. Five-day cycles cover the 35-question bank, with seven distinct topic clusters
  and at least four categories per day. Selection is independent of server request history;
  questions can recur across cycle boundaries.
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

```bash
npm install
npm run dev
```

Open <http://localhost:3000>. The SQLite database is created automatically at
`data/devillion.db` (gitignored; the filename is retained for upgrade compatibility). Sign up, then play today's dive.

Requirements: a Node version with `node:sqlite` support (tested on Node 26.11.1; Node 22.5+ has
the module behind its experimental flag history, so a current Node 24/26 release is recommended).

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

The inventory contains 249 active prompts: **35 broad Daily questions** and 214 legacy pack-only
questions. Daily questions have **33–63 eligible answers each** (1,627 eligibility edges across
1,539 shared entities), explicit category boundaries, aliases, and six editorial rarity bands.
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
