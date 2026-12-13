# Contributing to Techillion

Run `npm ci` and `npm run dev` with Node.js 24 or newer. The game uses a local SQLite database by default.

For a question proposal, include the prompt, a one-sentence rule, several plausible answers and links that establish why they count. A few examples of answers that should be rejected help clarify the rule. Keep published question IDs and answer lists intact so existing games can still be replayed.

For a code change, describe how you verified it. Run `npm run graph:check`, `npm run editorial:check` and `python3 scripts/discovery/test_desk.py` for changes to the question bank or research workflow.
