#!/usr/bin/env python3
"""Show daily answer frequencies and the unrecognized-answer queue from a local database."""

import argparse
import json
import sqlite3
from pathlib import Path


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("database", type=Path)
args = parser.parse_args()
with sqlite3.connect(f"{args.database.resolve().as_uri()}?mode=ro", uri=True) as connection:
    connection.row_factory = sqlite3.Row
    counts = connection.execute("""
        WITH player_answers AS (
            SELECT a.prompt_id, a.answer, a.tier,
                   ROW_NUMBER() OVER (
                       PARTITION BY a.prompt_id, r.user_id ORDER BY r.day, r.id
                   ) AS first_answer
            FROM answers a
            JOIN runs r ON r.id = a.run_id
            JOIN users u ON u.id = r.user_id
            WHERE r.mode = 'daily' AND r.status = 'finished'
              AND u.is_guest = 0 AND a.matched = 1 AND a.timed_out = 0
        ), counts AS (
            SELECT prompt_id, answer, tier, COUNT(*) AS guesses
            FROM player_answers
            WHERE first_answer = 1
            GROUP BY prompt_id, answer, tier
        )
        SELECT *, SUM(guesses) OVER (PARTITION BY prompt_id) AS valid_guesses
        FROM counts
        ORDER BY prompt_id, guesses DESC, answer
    """)
    known = [
        {**dict(row), "share": round(row["guesses"] / row["valid_guesses"], 4)}
        for row in counts
    ]
    unknown = connection.execute("""
        SELECT prompt_id, normalized_answer, count
        FROM unknown_answers
        ORDER BY count DESC, prompt_id, normalized_answer
        LIMIT 200
    """)
    reports = connection.execute("""
        SELECT prompt_id, normalized_answer, MIN(raw_answer) AS example,
               COUNT(*) AS reports, MIN(created_at) AS first_reported_at,
               MAX(created_at) AS last_reported_at
        FROM answer_reports
        GROUP BY prompt_id, normalized_answer
        ORDER BY reports DESC, last_reported_at DESC
        LIMIT 200
    """)
    print(json.dumps({
        "known": known,
        "unrecognized": [dict(row) for row in unknown],
        "reported_valid_answers": [dict(row) for row in reports],
    }, indent=2))
