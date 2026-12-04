"""Fetch explicitly authored product references for editorial review."""
import concurrent.futures
import hashlib
import importlib.util
from pathlib import Path
import re
import sys

spec = importlib.util.spec_from_file_location("collector", Path(__file__).with_name("collect-answer-sources.py"))
collector = importlib.util.module_from_spec(spec)
spec.loader.exec_module(collector)
directory = Path(sys.argv[1])
urls = re.findall(r'"(https://[^\"]+)"', Path("src/lib/knowledge/expansion-evidence.ts").read_text())
urls = [url for url in dict.fromkeys(urls) if not (directory / (hashlib.sha256(url.encode()).hexdigest()[:12] + ".json")).exists()]
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as executor:
    list(executor.map(lambda url: collector.collect(url, directory), urls))
