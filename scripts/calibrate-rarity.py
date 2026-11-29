#!/usr/bin/env python3
"""Turn completed beta dives into rarity-review signals.

This does not rewrite published tiers automatically. It identifies prompts
whose observed answer distribution deserves editorial review after a minimum
sample size, keeping validity and rarity decisions separate.
"""
import argparse
import json
import sqlite3
from pathlib import Path

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("database", type=Path)
parser.add_argument("--min-sample", type=int, default=20)
args = parser.parse_args()

with sqlite3.connect(f"{args.database.resolve().as_uri()}?mode=ro", uri=True) as connection:
    connection.row_factory = sqlite3.Row
    rows = connection.execute("""
        WITH first_answers AS (
          SELECT a.prompt_id, a.tier,
                 ROW_NUMBER() OVER (
                   PARTITION BY a.prompt_id, r.user_id ORDER BY r.day, r.id
                 ) AS first_answer
          FROM answers a
          JOIN runs r ON r.id = a.run_id
          JOIN users u ON u.id = r.user_id
          WHERE r.mode = 'daily' AND r.status = 'finished'
            AND u.is_guest = 0 AND a.matched = 1 AND a.timed_out = 0
        )
        SELECT prompt_id, tier, COUNT(*) AS guesses,
               SUM(COUNT(*)) OVER (PARTITION BY prompt_id) AS sample
        FROM first_answers
        WHERE first_answer = 1
        GROUP BY prompt_id, tier
        ORDER BY prompt_id, tier
    """).fetchall()

review = []
for row in rows:
    sample = row["sample"]
    if sample < args.min_sample:
        continue
    share = row["guesses"] / sample
    flag = None
    if row["tier"] >= 3 and share >= 0.25:
        flag = "rare-tier-too-common"
    elif row["tier"] <= 1 and share <= 0.05:
        flag = "surface-tier-underused"
    if flag:
        review.append({"prompt_id": row["prompt_id"], "tier": row["tier"], "share": round(share, 4), "sample": sample, "flag": flag})

print(json.dumps({
    "minimum_sample": args.min_sample,
    "review": review,
    "note": "Review flags are evidence for a new prompt version; they never change published tiers automatically.",
}, indent=2))
