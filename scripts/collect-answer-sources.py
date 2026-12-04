"""Collect reference text for editorial review; never automatically approve answers.

Usage: python3 scripts/collect-answer-sources.py OUTPUT_DIRECTORY [URL ...]
Without URLs, reads the existing question references. The cache is research material,
not production data. HTTP failures are recorded, never treated as verification.
"""
import concurrent.futures
import datetime
import hashlib
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import sys
import urllib.request


class Text(HTMLParser):
    def __init__(self):
        super().__init__()
        self.parts = []
        self.skip = 0

    def handle_starttag(self, tag, attrs):
        if tag in ("script", "style"):
            self.skip += 1
        if tag in ("p", "tr", "li", "h1", "h2", "h3", "section", "br"):
            self.parts.append("\n")
        if tag in ("td", "th"):
            self.parts.append(" | ")

    def handle_endtag(self, tag):
        if tag in ("script", "style"):
            self.skip = max(0, self.skip - 1)
        if tag in ("p", "tr", "li", "h1", "h2", "h3"):
            self.parts.append("\n")

    def handle_data(self, data):
        if not self.skip:
            self.parts.append(re.sub(r"\s+", " ", data))

    def text(self):
        return "\n".join(line for part in "".join(self.parts).splitlines()
                         if (line := " ".join(part.split())))


def collect(url, directory):
    key = hashlib.sha256(url.encode()).hexdigest()[:12]
    record = {"url": url, "retrievedAt": datetime.datetime.now(datetime.timezone.utc).isoformat()}
    try:
        request = urllib.request.Request(url, headers={"User-Agent": "Techillion-content-review/1.0"})
        with urllib.request.urlopen(request, timeout=45) as response:
            raw = response.read()
            record.update(finalUrl=response.url, sha256=hashlib.sha256(raw).hexdigest())
        parser = Text()
        parser.feed(raw.decode("utf-8", errors="replace"))
        text = parser.text()
        (directory / f"{key}.txt").write_text(text)
        record["textFile"] = f"{key}.txt"
        print(f"OK {key} {len(text)} {url}", flush=True)
    except Exception as error:
        record["error"] = str(error)
        print(f"FAILED {url}: {error}", flush=True)
    (directory / f"{key}.json").write_text(json.dumps(record, indent=2) + "\n")


if __name__ == "__main__":
    directory = Path(sys.argv[1])
    directory.mkdir(parents=True, exist_ok=True)
    urls = sys.argv[2:] or re.findall(r'"(https://[^\"]+)"', Path("src/lib/knowledge/questions.ts").read_text())
    with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
        list(executor.map(lambda url: collect(url, directory), dict.fromkeys(urls)))
