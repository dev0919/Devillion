"""Collect candidate article text for manual review; never approve eligibility."""
import concurrent.futures
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import sys
from urllib.parse import quote

spec = importlib.util.spec_from_file_location("collector", Path(__file__).with_name("collect-answer-sources.py"))
collector = importlib.util.module_from_spec(spec)
spec.loader.exec_module(collector)
directory = Path(sys.argv[1])
manifest = json.loads(Path("docs/expansion-source-manifest.json").read_text())
normalize = lambda value: re.sub(r"[^a-z0-9]", "", value.lower())
gaps = []
for source in manifest["sources"]:
    key = hashlib.sha256(source["url"].encode()).hexdigest()[:12]
    text_file = directory / f"{key}.txt"
    text = normalize(text_file.read_text()) if text_file.exists() else ""
    for decision in source["decisions"]:
        for entry in decision["entries"].split(";"):
            if not any(normalize(name) in text for name in entry.split("=")):
                name = entry.split("=")[0]
                url = "https://en.wikipedia.org/wiki/" + quote(name.replace(" ", "_"), safe="_()!.-")
                gaps.append({"question": decision["question"], "name": name, "url": url})
(directory / "gaps.json").write_text(json.dumps(gaps, indent=2))
urls = {gap["url"] for gap in gaps}
urls = [url for url in urls if not (directory / (hashlib.sha256(url.encode()).hexdigest()[:12] + ".json")).exists()]
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
    list(executor.map(lambda url: collector.collect(url, directory), urls))
