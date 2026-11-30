#!/usr/bin/env python3
"""Validate the Techillion prompt bank.

Checks that every prompt:
  - has a unique id and text,
  - has at least one tier-5 answer (a perfect 175 dive must be possible),
  - its canonical reference is one of its tier-5 answers,
and that every entry in the smoke test's RARE cheat sheet maps a real prompt
text to a tier-5 answer of that prompt.

Usage: python3 scripts/validate-bank.py
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROMPTS = ROOT / "src/lib/prompts"


def norm(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", value.lower())


def parse_prompts():
    prompts = []
    for file in sorted(PROMPTS.glob("*.ts")):
        if file.name in ("types.ts", "index.ts"):
            continue
        text = file.read_text()
        for block in re.split(r"\n  \{\n", text)[1:]:
            mid = re.search(r'id: "([^"]+)"', block)
            mtext = re.search(r'text: "([^"]+)"', block)
            mref = re.search(r'reference: "([^"]+)"', block)
            if not (mid and mtext and mref):
                continue
            answers: list[tuple[int, list[str]]] = []
            for line in block.splitlines():
                match = re.match(r'\s*a\((\d+),\s*(.*?)\),?\s*$', line)
                if not match:
                    continue
                values = re.findall(r'"((?:[^"\\]|\\.)*)"', match.group(2))
                answers.append((int(match.group(1)), [v for v in values if v]))
            prompts.append(
                {
                    "file": file.name,
                    "id": mid.group(1),
                    "text": mtext.group(1),
                    "reference": mref.group(1),
                    "answers": answers,
                }
            )
    for file in sorted((PROMPTS / "sets").glob("*.ts")):
        source = file.read_text()
        category = re.search(r'authoredBank\("([^"]+)"', source).group(1)
        for line in source.splitlines():
            if not line.startswith('  ["'):
                continue
            slug, text, answer_list, *_ = json.loads(line.strip().removesuffix(","))
            values = [entry.split("=") for entry in answer_list.split(";")]
            answers = [(index * 5 // (len(values) - 1), names) for index, names in enumerate(values)]
            prompts.append(
                {
                    "file": f"sets/{file.name}",
                    "id": f"{category}-{slug}-2026-v1",
                    "text": text,
                    "reference": values[-1][0],
                    "answers": answers,
                }
            )
    return prompts


def parse_rare():
    smoke = (ROOT / "scripts/smoke.py").read_text()
    match = re.search(r"RARE = \{(.*?)\n\}", smoke, re.S)
    if not match:
        sys.exit("could not find RARE map in scripts/smoke.py")
    return re.findall(r'"([^"]+)": "([^"]+)"', match.group(1))


def main():
    problems = []
    prompts = parse_prompts()
    by_text = {p["text"]: p for p in prompts}

    ids = [p["id"] for p in prompts]
    texts = [p["text"] for p in prompts]
    duplicates = {value for value in ids if ids.count(value) > 1}
    if duplicates:
        problems.append(f"duplicate prompt ids: {sorted(duplicates)}")
    duplicates = {value for value in texts if texts.count(value) > 1}
    if duplicates:
        problems.append(f"duplicate prompt texts: {sorted(duplicates)}")

    tier5_texts = set()
    for prompt in prompts:
        tier5 = [vals for tier, vals in prompt["answers"] if tier == 5]
        if not tier5:
            problems.append(f"{prompt['file']} {prompt['id']}: no tier-5 answer")
            continue
        tier5_texts.add(prompt["text"])
        flat5 = [norm(v) for vals in tier5 for v in vals]
        reference = norm(prompt["reference"])
        if reference not in flat5 and not any(
            reference.startswith(v) or v.startswith(reference) for v in flat5
        ):
            problems.append(
                f"{prompt['file']} {prompt['id']}: reference {prompt['reference']!r} is not a tier-5 answer"
            )

    for prompt_text, answer in parse_rare():
        prompt = by_text.get(prompt_text)
        if prompt is None:
            continue  # answer key may cover retired prompts
        if not any(norm(answer) == norm(v) for _, vals in prompt["answers"] for v in vals):
            problems.append(f"smoke RARE {prompt_text!r}: {answer!r} is not in the accepted answers")
            continue
        tier_of = None
        for tier, vals in prompt["answers"]:
            if any(norm(answer) == norm(v) for v in vals):
                tier_of = max(tier_of or 0, tier)
        if tier_of != 5:
            problems.append(f"smoke RARE {prompt_text!r}: {answer!r} is tier {tier_of}, not 5")

    total = len(prompts)
    per_file = {}
    for prompt in prompts:
        per_file[prompt["file"]] = per_file.get(prompt["file"], 0) + 1

    print(f"{total} prompts: " + ", ".join(f"{k}={v}" for k, v in sorted(per_file.items())))
    if problems:
        print(f"\n{len(problems)} PROBLEM(S):")
        for problem in problems:
            print("  - " + problem)
        sys.exit(1)
    print("prompt bank OK")


if __name__ == "__main__":
    main()
