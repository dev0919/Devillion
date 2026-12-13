#!/usr/bin/env python3
"""End-to-end smoke test for the Techillion API.

Usage: python3 scripts/smoke.py [base_url]
Assumes a server is running (dev or production).
"""
import http.cookiejar
import json
from pathlib import Path
import subprocess
import sys
import time
import urllib.error
import urllib.request
import urllib.parse
from datetime import datetime, timedelta, timezone

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3210"
STAMP = str(int(time.time()))[-6:]

RARE = {
    "Name an app for working with spreadsheets.": "GNU Oleo",
    "Name an app for creating presentations.": "MagicPoint",
    "Name an app that can read or edit PDF files.": "Zathura",
    "Name an app for recording or editing audio.": "Qtractor",
    "Name an app that can play local video files.": "Celluloid",
    "Name an app that can record your screen.": "Freeseer",
    "Name an app for making 3D models.": "Anim8or",
    "Name an app for making 2D animations.": "Tahoma2D",
    "Name a tool for compressing or unpacking files.": "Lzip",
    "Name an app for browsing files and folders.": "ranger",
    "Name an app for reading and sending email.": "Balsa",
    "Name an app for keeping a calendar or scheduling appointments.": "Unix calendar",
    "Name an app or service for following RSS news feeds.": "Elfeed",
    "Name an app for reading ebooks.": "Thorium Reader",
    "Name a tool that can translate text between languages.": "Pharaoh",
    "Name an app or website for learning a spoken language.": "uTalk",
    "Name an online service for watching movies or TV shows.": "Shahid",
    "Name an app or website for ordering restaurant food.": "iFood",
    "Name an app or website for booking travel or accommodation.": "Almosafer",
    "Name a website or app for finding jobs or freelance work.": "JobTiger",
    "Name an online store or subscription for getting video games.": "Desura",
    "Name a tool or engine for making video games.": "OHRRPGCE",
    "Name a terminal app for using a command line.": "ZOC",
    "Name a brand that has sold printers.": "Oce",
    "Name a brand that has sold network routers.": "Teltonika",
    "Name a brand that has sold solid-state drives.": "Virtium",
    "Name an app that generates sign-in verification codes.": "Tessera",
    "Name an app or service that can block online ads.": "Proxomitron",
    "Name an app or service for backing up files.": "Areca Backup",
    "Name a brand that has sold smartwatches.": "Timex",
    "Name a brand that has sold computer monitors.": "Planar",
    "Name a service or app for hosting code repositories.": "Heptapod",
    "Name an AI tool or model that can generate videos.": "HunyuanVideo",
    "Name a tool that turns speech into written text.": "Vlingo",
    "Name an AI tool that can help write code.": "Plandex",
    "Name a web browser, past or present.": "Lynx",
    "Name a web search engine, past or present.": "Wiby",
    "Name an app people have used for instant messaging.": "Briar",
    "Name an app or service people have used for video calls.": "Jami",
    "Name a social network, past or present.": "Diaspora",
    "Name a platform where users can publish videos.": "Veoh",
    "Name an online service people have used to stream music.": "Jamendo",
    "Name a service that has offered personal email accounts.": "Lycos Mail",
    "Name a cloud service for storing or sharing files.": "Jottacloud",
    "Name an app for taking notes.": "Dendron",
    "Name an app that can edit photos.": "digiKam",
    "Name an app for editing videos.": "Cinelerra",
    "Name an app for making graphics or digital illustrations.": "Karbon",
    "Name an app for managing tasks or projects.": "Taskwarrior",
    "Name an app people use to write code.": "Helix",
    "Name a programming language used to write software.": "Raku",
    "Name a database system.": "SurrealDB",
    "Name a service that can host a website.": "NearlyFreeSpeech.NET",
    "Name a website or app where people learn to code.": "Boot.dev",
    "Name a brand that has sold mobile phones.": "Jolla",
    "Name a brand that has sold personal computers.": "Acorn",
    "Name a brand that has sold desktop or laptop computers.": "Acorn",
    "Name a brand that has sold headphones or earphones.": "Meze Audio",
    "Name a brand that has sold standalone cameras.": "Alpa",
    "Name a video game console, past or present.": "Vectrex",
    "Name an operating system used on computers or phones.": "SerenityOS",
    "Name a company that has developed or published video games.": "Subset Games",
    "Name a website or app where people buy physical products.": "Takealot",
    "Name an app or service for making or receiving digital payments.": "PayMongo",
    "Name an app or website for maps or navigation.": "GraphHopper",
    "Name an app people have used to book a taxi or ride.": "BiTaksi",
    "Name an AI assistant or app you can chat with.": "ELIZA",
    "Name an AI tool or model that can generate images.": "Kandinsky",
    "Name an app that can save and manage your passwords.": "pass",
    "Name an app people have used to save and manage passwords.": "pass",
    "Name an antivirus or anti-malware product.": "K7 Total Security",
    "Name a VPN service.": "CactusVPN",
    "You need to send a request to an API. Name a tool you could use.": "Hurl",
    "You need to see what is inside a folder. Name a terminal command that lists files.": "eza",
    "Your app needs to save data. Name a database it could use.": "DuckDB",
    "Your website is ready to go live. Name a service that can host it.": "Neocities",
    "Your team is remote. Name an app you could use for a video call.": "Jitsi Meet",
    "A file is too big for email. Name a service you could use to share it.": "SwissTransfer",
    "You are connecting a laptop to a monitor. Name a connector that can carry video.": "Mini DisplayPort",
    "You want an offline backup of your files. Name a storage medium you could use.": "LTO tape",
    "You want to turn a text description into an image. Name an AI tool or model that can do it.": "FLUX",
    "You want to run an AI chat model on your own computer. Name a tool that can run it locally.": "Jan",
    "You need a different password for every account. Name an app that can store them for you.": "KeePassXC",
    "A website asks for a six-digit sign-in code. Name an authenticator app that generates one.": "Aegis Authenticator",
    "Your team needs to track tasks and bugs. Name a tool you could use.": "Plane",
    "You are selling something online. Name a service that can take payments for you.": "Paddle",
    "Name a programming language.": "Malbolge",
    "Name a sorting algorithm.": "Stooge sort",
    "Name a data structure.": "Van Emde Boas tree",
    "Name a software design pattern.": "Monostate",
    "Name a programming paradigm.": "Tacit",
    "Name a version control system.": "Aegis",
    "Name a code editor or IDE.": "Sam",
    "Name a build tool.": "Tup",
    "Name a software testing framework.": "QuickCheck",
    "Name a programming language with manual memory management.": "Clay",
    "Name a web browser.": "Mosaic",
    "Name a search engine.": "WebCrawler",
    "Name a social network.": "Orkut",
    "Name an early internet protocol.": "WAIS",
    "Name a defunct tech company.": "Ashton-Tate",
    "Name a web technology standard.": "WebTransport",
    "Name a website that was huge in the 2000s.": "Albino Blacksheep",
    "Name an internet meme format.": "Hamster Dance",
    "Name a tech YouTube channel.": "Level1Techs",
    "Name an old-school web hosting service or platform.": "Xoom",
    "Name a CPU manufacturer.": "SiFive",
    "Name a computer storage medium.": "Drum memory",
    "Name a computer from the 1980s.": "Acorn Archimedes",
    "Name a display connector.": "BNC",
    "Name a keyboard layout.": "Halmak",
    "Name a GPU vendor or architecture.": "Blackwell",
    "Name a computer bus or port.": "NuBus",
    "Name a computer peripheral.": "Light pen",
    "Name a type of computer memory.": "Delay line",
    "Name an AI research lab.": "Redwood Research",
    "Name a machine learning model architecture.": "Hopfield network",
    "Name an AI benchmark.": "WinoGrande",
    "Name an AI company or product.": "Synthesia",
    "Name a type of neural network layer or component.": "Hypernetwork",
    "Name a landmark AI paper or result.": "Chinchilla",
    "Name an AI safety or alignment concept.": "Mesa-optimization",
    "Name an open-source AI model family.": "OLMo",
    "Name a company that makes AI chips.": "Graphcore",
    "Name a Y Combinator company.": "Segment",
    "Name a tech company that started in a garage, dorm, or apartment.": "Reddit",
    "Name a startup that failed.": "Clinkle",
    "Name a tech founder.": "Mitchell Baker",
    "Name a tech unicorn.": "Wiz",
    "Name a notable tech acquisition.": "Nuance",
    "Name a startup accelerator or incubator.": "Idealab",
    "Name a venture capital firm.": "Coatue",
    "Name a social app that failed or pivoted.": "Peach",
    "Name a type of cyberattack.": "Juice jacking",
    "Name a cryptographic algorithm.": "Serpent",
    "Name a hacker group or APT.": "Carbanak",
    "Name a notorious computer virus or worm.": "Michelangelo",
    "Name a security conference.": "CanSecWest",
    "Name a cybersecurity company.": "Recorded Future",
    "Name a privacy or anonymity tool.": "Whonix",
    "Name a famous security vulnerability.": "Stagefright",
    "Name a password hashing scheme or authentication standard.": "RADIUS",
  "Name an esoteric programming language.": "Chicken",
  "Name a concurrency primitive or model.": "RCU",
  "Name a package manager or dependency manager.": "Paket",
  "Name a functional programming language.": "Unison",
  "Name a top-level domain.": ".wtf",
  "Name a network protocol.": "Bitmessage",
  "Name a messaging app or protocol.": "Session",
  "Name a CPU instruction set architecture.": "Mill",
  "Name a game console.": "Vectrex",
  "Name a removable storage format.": "Orb",
  "Name an AI image generation model.": "eDiff-I",
  "Name a chatbot.": "SmarterChild",
  "Name a machine learning library or framework.": "Lasagne",
  "Name a tech conference.": "Le Web",
  "Name a company that famously pivoted.": "Fujifilm",
  "Name a password manager.": "Clipperz",
  "Name a pioneer of cryptography or computer security.": "James Ellis",
    "Name a tool for testing APIs.": "Hurl",
    "Name a command that lists files.": "eza",
    "Name a database.": "DuckDB",
    "Name a static-site hosting service.": "Neocities",
    "Name a video calling app.": "Jitsi Meet",
    "Name a large-file transfer service.": "SwissTransfer",
    "Name a connector that carries video.": "Mini DisplayPort",
    "Name an offline backup medium.": "LTO tape",
    "Name an AI image generator.": "FLUX",
    "Name a tool that runs LLMs locally.": "Jan",
    "Name an app that stores passwords.": "KeePassXC",
    "Name an app that generates TOTP codes.": "Aegis Authenticator",
    "Name an issue tracker.": "Plane",
    "Name an online payments provider.": "Paddle",
    "Name a Vim quit command.": "cquit",
    "Where can you host a Git repo?": "repo.or.cz",
    "Name a terminal text editor.": "Kakoune",
    "Name a code formatter.": "Fourmolu",
    "Name a Git command used to undo changes.": "git apply -R",
    "Name a terminal multiplexer.": "abduco",
    "Name a Rust remake of a Unix command.": "sd",
    "Name a service for hosting a personal blog.": "Write.as",
    "Where can you read RSS feeds?": "Newsboat",
    "Name a browser rendering engine.": "Servo",
    "Name a decentralized social network or protocol.": "Scuttlebutt",
    "Name a tool for sharing files on a local network.": "LANDrop",
    "Name a web browser released before 2005.": "Konqueror",
    "Name a handheld that plays PC games.": "OneXPlayer",
    "Name a mechanical keyboard switch maker.": "Matias",
    "Name a removable magnetic storage format.": "SuperDisk",
    "Name a single-board computer.": "ODROID",
    "Name a layout besides QWERTY.": "Workman",
    "Name a processor instruction set.": "LoongArch",
    "Name an open-weight LLM family.": "OLMo",
    "Name an AI-first code editor.": "Void",
    "Name a text-to-image diffusion model.": "Kandinsky 2.2",
    "Name a speech-to-text model or toolkit.": "Kaldi",
    "Name an LLM benchmark.": "DROP",
    "Name a type of second factor.": "Smart card",
    "Name a hardware security key.": "Token2 T2F2",
    "Name an HTTP security response header.": "Cross-Origin-Opener-Policy",
    "Name a chat app with end-to-end encryption.": "SimpleX Chat",
    "Name a password hashing algorithm.": "Balloon hashing",
    "Name a Heroku alternative.": "Disco",
    "Name a product Google shut down.": "Google Code",
    "Name a self-hosted Git forge.": "OneDev",
    "Name a chat service you could use in 2005.": "QQ",
    "Name a platform for running an online store.": "Saleor",
    "Name a Google Analytics alternative.": "GoatCounter",
}

# Read tier-five fixtures from the same editorial rows that the app loads.
for source in sorted((Path(__file__).resolve().parents[1] / "src/lib/prompts/sets").glob("*.ts")):
    for line in source.read_text().splitlines():
        if line.startswith('  ["'):
            _, prompt, answers, *_ = json.loads(line.strip().removesuffix(","))
            RARE[prompt] = answers.split(";")[-1].split("=")[0]

RARE["Name a code editor or IDE with built-in AI."] = "Void"
RARE["Name a platform where businesses can sell products online."] = "Saleor"

# Daily prompts are versioned and may have been rewritten since the legacy sets.
daily_key = subprocess.check_output([
    "node", "--input-type=module", "-e",
    "import {load} from './scripts/test-runtime.mjs';"
    "const {DAILY_PROMPTS} = load('src/lib/prompts/index.ts');"
    "console.log(JSON.stringify(Object.fromEntries(DAILY_PROMPTS.map(p => [p.text, p.reference]))));",
], cwd=Path(__file__).resolve().parents[1])
RARE.update(json.loads(daily_key))

checks = 0


def check(condition, label, detail=""):
    global checks
    checks += 1
    if not condition:
        raise AssertionError(f"FAIL: {label} {detail}")
    print(f"  ok  {label}")


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


NO_REDIRECT = urllib.request.build_opener(NoRedirect)


class Client:
    def __init__(self):
        self.jar = http.cookiejar.CookieJar()
        self.opener = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(self.jar))

    def req(self, method, path, body=None):
        data = json.dumps(body).encode() if body is not None else None
        request = urllib.request.Request(
            BASE + path,
            data=data,
            method=method,
            headers={"Content-Type": "application/json", "Origin": BASE} if data is not None else {},
        )
        try:
            with self.opener.open(request, timeout=20) as response:
                raw = response.read()
                return response.status, json.loads(raw) if raw else {}
        except urllib.error.HTTPError as error:
            raw = error.read()
            try:
                parsed = json.loads(raw) if raw else {}
            except json.JSONDecodeError:
                parsed = {"raw": raw.decode(errors="replace")}
            return error.code, parsed

    def page(self, path):
        request = urllib.request.Request(BASE + path, method="GET")
        try:
            with self.opener.open(request, timeout=20) as response:
                return response.status, response.geturl(), response.read().decode(errors="replace")
        except urllib.error.HTTPError as error:
            return error.code, error.geturl(), error.read().decode(errors="replace")


def wait_for_server():
    for _ in range(60):
        try:
            status, _ = Client().req("GET", "/api/auth/me")
            if status == 200:
                return
        except Exception:
            pass
        time.sleep(1)
    raise SystemExit("server did not come up")


def signup(username, password="techillion123"):
    client = Client()
    status, data = client.req("POST", "/api/auth/signup", {"username": username, "password": password})
    check(status == 201, f"signup {username}", f"status={status} body={data}")
    return client


def play_run(client, mode, answers):
    status, state = client.req("GET", f"/api/play?mode={mode}")
    check(status == 200 and state["status"] == "intro", f"{mode} intro", f"status={status} state={state.get('status')}")

    status, state = client.req("POST", "/api/play", {"mode": mode})
    check(status == 200 and state["status"] == "playing", f"{mode} start", f"status={status} body={state}")
    run_id = state["runId"]
    check("answers" not in json.dumps(state), "no answers leaked in play state")
    check(state["prompt"]["remainingMs"] == 25000 and 0 <= state["prompt"]["startsInMs"] <= 1200, f"{mode} entrance preserves 25 seconds")
    time.sleep(state["prompt"]["startsInMs"] / 1000 + 0.05)
    status, rejected = client.req("POST", "/api/play/answer", {"runId": run_id, "answer": "zzqxnotananswer", "index": 0})
    check(status == 200 and rejected.get("rejected") and "result" not in rejected and "reference" not in rejected, f"{mode} unknown answer rejected without revealing answers")
    status, still_playing = client.req("GET", f"/api/play?mode={mode}")
    check(still_playing["prompt"]["index"] == 0 and still_playing["score"] == 0 and not still_playing["results"], f"{mode} rejected answer leaves round open")
    check(still_playing["prompt"]["startsInMs"] + still_playing["prompt"]["remainingMs"] <= state["prompt"]["startsInMs"] + state["prompt"]["remainingMs"], f"{mode} rejection does not extend deadline")

    total = 0
    tiers = []
    for index in range(7):
        prompt = state["prompt"]
        time.sleep(prompt["startsInMs"] / 1000 + 0.05)
        guess = answers.get(prompt["text"], "zzzz")
        status, result = client.req("POST", "/api/play/answer", {"runId": run_id, "answer": guess, "index": index})
        check(status == 200, f"{mode} answer {index + 1}", f"status={status} body={result}")
        check(result["result"]["reference"] == "", f"{mode} keeps references sealed until finish")
        total += result["result"]["points"]
        tiers.append(result["result"]["tier"])
        if result["finished"]:
            summary = result["summary"]
            break
        status, state = client.req("GET", f"/api/play?mode={mode}")
        check(status == 200 and state["status"] == "playing", f"{mode} next prompt {index + 2}")
        if index == 0:
            status, retried = client.req("POST", "/api/play/answer", {"runId": run_id, "answer": guess, "index": index})
            check(status == 200 and retried["result"] == result["result"], f"{mode} retry returns saved answer")
            status, unchanged = client.req("GET", f"/api/play?mode={mode}")
            check(unchanged["prompt"]["index"] == 1 and unchanged["score"] == total, f"{mode} retry cannot answer next prompt")

    check(len(summary["rounds"]) == 7, f"{mode} summary has 7 rounds")
    check(all(round["reference"] for round in summary["rounds"]), f"{mode} summary reveals all references")
    check(summary["score"] == total, f"{mode} score matches round points", f"{summary['score']} vs {total}")
    check(summary["maxScore"] == 175, f"{mode} max score is 175")
    return summary, tiers


def main():
    wait_for_server()
    print("server is up")

    alice_name = f"alice_{STAMP}"
    bob_name = f"bob_{STAMP}"

    alice = signup(alice_name)

    status, data = alice.req("GET", "/api/auth/me")
    check(status == 200 and data["user"]["username"] == alice_name, "session cookie works")

    status, data = alice.req("POST", "/api/auth/signup", {"username": alice_name, "password": "techillion123"})
    check(status == 409, "duplicate username rejected", f"status={status}")

    status, data = alice.req("POST", "/api/auth/login", {"username": alice_name, "password": "wrongpass1"})
    check(status == 401, "wrong password rejected", f"status={status}")

    guest = Client()
    status, data = guest.req("GET", "/api/play?mode=daily")
    check(status == 200 and data["status"] == "intro", "anonymous daily play starts as a guest", f"status={status}")
    status, guest_run = guest.req("POST", "/api/play", {"mode": "daily"})
    check(status == 200 and guest_run["status"] == "playing", "guest can start daily dive", f"status={status}")
    guest_name = f"claimed_{STAMP}"
    status, claimed = guest.req("POST", "/api/auth/signup", {"username": guest_name, "password": "techillion123"})
    check(status == 201 and claimed["user"]["username"] == guest_name, "guest can claim a score with signup", f"status={status}")

    print("\n[daily]")
    daily, daily_tiers = play_run(alice, "daily", RARE)
    check(daily["score"] == 175, "perfect daily using rare answers", f"score={daily['score']} tiers={daily_tiers}")
    check(daily["rank"] >= 1 and daily["totalPlayers"] >= 1, "rank reports against finishers", str(daily["rank"]))
    check(daily["streak"] == 1, "streak becomes 1")

    status, again = alice.req("GET", "/api/play?mode=daily")
    check(status == 200 and again["status"] == "finished", "reopening daily returns finished summary")

    print("\n[share pages]")
    with urllib.request.urlopen(BASE + f"/share/{daily['runId']}") as response:
        share_html = response.read().decode(errors="replace")
    check(
        response.status == 200 and alice_name in share_html and "175" in share_html,
        "share page renders result anonymously",
        str(response.status),
    )
    check("Round details unlock" in share_html, "share page tells players when details unlock")
    check("reference:" not in share_html, "share page hides current round answers")
    check("/play" in share_html, "share page links to today's dive")
    try:
        with urllib.request.urlopen(BASE + "/share/no_such_run_000") as response:
            check(False, "unknown share id 404s", str(response.status))
    except urllib.error.HTTPError as error:
        check(error.code == 404, "unknown share id 404s", str(error.code))

    print("\n[archive days]")
    today = datetime.now(timezone.utc).strftime("%Y-%m-%d")
    yesterday = (datetime.now(timezone.utc) - timedelta(days=1)).strftime("%Y-%m-%d")
    with urllib.request.urlopen(BASE + f"/archive/{today}") as response:
        today_html = response.read().decode(errors="replace")
    check(response.status == 200 and "Sealed" in today_html, "today's day page seals prompts", str(response.status))
    check("reference:" not in today_html, "today's day page hides answers")
    for bad_day in (yesterday, "2025-12-31", "2099-01-01", "2026-02-30", "not-a-day"):
        try:
            with urllib.request.urlopen(BASE + f"/archive/{bad_day}") as response:
                check(False, f"archive rejects {bad_day}", str(response.status))
        except urllib.error.HTTPError as error:
            check(error.code == 404, f"archive rejects {bad_day}", str(error.code))

    status, data = alice.req("GET", "/api/leaderboard")
    alice_entry = next((entry for entry in data["entries"] if entry["username"] == alice_name), None)
    check(status == 200 and alice_entry is not None, "leaderboard shows alice")
    check(alice_entry["score"] == 175, "leaderboard score is 175")
    check(len(alice_entry["grid"]) == 7, "leaderboard grid has 7 tiers")
    check(alice_entry["isMe"] is True, "leaderboard marks viewer")

    print("\n[friends]")
    bob = signup(bob_name)
    status, data = bob.req("POST", "/api/friends", {"userId": "nope"})
    check(status == 404, "follow unknown user rejected", f"status={status}")

    status, data = bob.req("GET", "/api/friends")
    check(status == 200 and any(f["username"] == alice_name for f in data["friends"]), "bob sees alice for discovery")
    alice_id = next(f["id"] for f in data["friends"] if f["username"] == alice_name)

    status, data = bob.req("POST", "/api/friends", {"userId": alice_id})
    check(status == 200 and data.get("ok"), "bob follows alice")

    status, data = bob.req("GET", "/api/friends")
    target = next(f for f in data["friends"] if f["id"] == alice_id)
    check(target["following"] is True and target["followsMe"] is False, "one-way follow reflected")

    status, data = bob.req("GET", "/api/leaderboard?scope=friends")
    check(status == 200 and [e["username"] for e in data["entries"]] == [alice_name], "friends board filters to alice")

    status, data = bob.req("GET", f"/api/users/search?q={alice_name[:8]}")
    check(status == 200 and any(u["username"] == alice_name for u in data["users"]), "user search finds alice")

    status, data = bob.req("POST", "/api/friends", {"userId": alice_id, "action": "unfollow"})
    check(status == 200, "unfollow works")

    status, data = bob.req("GET", "/api/leaderboard?scope=friends")
    check(status == 200 and data["entries"] == [], "friends board empty after unfollow")

    bob.req("POST", "/api/friends", {"userId": alice_id})

    print("\n[daily-only mode]")
    status, _ = alice.req("GET", "/api/play?mode=unlimited")
    check(status == 400, "unlimited mode is not exposed")

    print("\n[rooms]")
    status, data = alice.req("POST", "/api/rooms")
    check(status == 201 and len(data.get("code", "")) == 5, "room created with 5-char code", str(data))
    code = data["code"]

    status, data = bob.req("POST", f"/api/rooms/{code}", {"action": "join"})
    check(status == 200 and data["isMember"] and len(data["players"]) == 2, "bob joins room")

    status, data = bob.req("POST", f"/api/rooms/{code}", {"action": "start"})
    check(status == 409, "non-host cannot start", f"status={status}")

    status, data = alice.req("POST", f"/api/rooms/{code}", {"action": "start"})
    check(status == 200 and data["status"] == "playing" and data["prompt"], "host starts room")

    expected_alice = 0
    expected_bob = 0
    for round_index in range(7):
        status, data = alice.req("GET", f"/api/rooms/{code}")
        if data["status"] == "finished":
            break
        prompt = data["prompt"]
        guess = RARE.get(prompt["text"], "zzzz")
        # both answer the same thing; bob and alice should both score
        if round_index == 0:
            status, rejected = alice.req("POST", f"/api/rooms/{code}/answer", {"answer": "zzqxnotananswer", "round": round_index + 1})
            check(status == 409, "room rejects unknown guess")
            status, unchanged = alice.req("GET", f"/api/rooms/{code}")
            check(not unchanged["myAnswer"] and unchanged["answeredCount"] == 0, "room rejection does not lock player")
        status, data = alice.req("POST", f"/api/rooms/{code}/answer", {"answer": guess, "round": round_index + 1})
        check(status == 200 and data["myAnswer"], f"alice locks round {round_index + 1}")
        expected_alice += data["myAnswer"]["points"]
        status, data = bob.req("POST", f"/api/rooms/{code}/answer", {"answer": guess, "round": round_index + 1})
        check(status == 200 and data["myAnswer"], f"bob locks round {round_index + 1}")
        expected_bob += data["myAnswer"]["points"]

        # round advances ~2.5s after everyone answers
        for _ in range(12):
            time.sleep(0.4)
            status, data = alice.req("GET", f"/api/rooms/{code}")
            if data["status"] == "finished" or data["round"] > round_index + 1:
                break

    for _ in range(3):
        status, data = alice.req("GET", f"/api/rooms/{code}")
        if data["status"] == "finished":
            break
        time.sleep(0.5)

    check(data["status"] == "finished", "room finishes after 7 rounds", str(data.get("status")))
    results = {row["username"]: row["score"] for row in data["results"]}
    check(results.get(alice_name) == expected_alice, "alice room score matches", f"{results} vs {expected_alice}")
    check(results.get(bob_name) == expected_bob, "bob room score matches", f"{results} vs {expected_bob}")
    check(all(len(row["rounds"]) == 7 for row in data["results"]), "room results have 7 rounds each")
    status, outside = Client().req("GET", f"/api/rooms/{code}")
    check(status == 200 and not outside["isMember"] and outside["results"] is None, "room results stay private to members")
    status, left = bob.req("POST", f"/api/rooms/{code}", {"action": "leave"})
    check(status == 200 and not left["isMember"] and len(left["players"]) == 1, "leave removes the room member")

    print("\n[authenticated pages]")
    authed_paths = ["/play", "/leaderboard", "/friends", "/rooms", "/me", "/archive"]
    authed_html = {}
    for path in authed_paths:
        with alice.opener.open(BASE + path) as response:
            html = response.read().decode(errors="replace")
        authed_html[path] = html
        check(response.status == 200, f"authed page {path} renders", str(response.status))
        check("Application error" not in html and "Internal Server Error" not in html, f"authed page {path} has no error", path)
    check(alice_name in authed_html["/me"], "profile page shows username")
    check(alice_name in authed_html["/leaderboard"], "leaderboard page shows username")
    status, location, _ = alice.page("/unlimited")
    check(status == 200 and location.endswith("/play"), "legacy unlimited path redirects", location)
    with alice.opener.open(BASE + f"/rooms/{code}") as response:
        room_html = response.read().decode(errors="replace")
    check(
        response.status == 200 and "Application error" not in room_html,
        "room page renders for a member",
        str(response.status),
    )

    print("\n[public profiles]")
    with alice.opener.open(BASE + f"/users/{bob_name}") as response:
        profile_html = response.read().decode(errors="replace")
    check(response.status == 200 and bob_name in profile_html, "public profile renders for another user")
    check("Follow" in profile_html or "Unfollow" in profile_html, "profile shows follow button")
    try:
        with alice.opener.open(BASE + "/users/no_such_diver_xyz") as response:
            check(False, "unknown profile 404s", str(response.status))
    except urllib.error.HTTPError as error:
        check(error.code == 404, "unknown profile 404s", str(error.code))
    with urllib.request.urlopen(BASE + f"/users/{urllib.parse.quote(alice_name)}") as response:
        anon_profile_html = response.read().decode(errors="replace")
    check(response.status == 200 and "Follow" not in anon_profile_html, "anonymous profile hides follow button")

    print("\n[rate limiting]")
    # Use a fresh documentation IP per run so a long-lived dev server does
    # not retain the previous run's in-memory rate-limit bucket.
    fake_ip_headers = {"X-Real-IP": f"203.0.113.{int(STAMP) % 250 + 1}"}
    limit_client = Client()
    codes = []
    for i in range(6):
        request = urllib.request.Request(
            BASE + "/api/auth/signup",
            data=json.dumps({"username": f"ratelimit_{STAMP}_{i}", "password": "techillion123"}).encode(),
            headers={"Content-Type": "application/json", **fake_ip_headers},
            method="POST",
        )
        try:
            with limit_client.opener.open(request) as response:
                codes.append(response.status)
        except urllib.error.HTTPError as error:
            codes.append(error.code)
            retry_after = error.headers.get("Retry-After")
            if error.code == 429:
                check(retry_after is not None and retry_after.isdigit(), "429 carries Retry-After", str(retry_after))
    # In a local unproxied process, earlier signup checks share the bounded
    # bucket. In a trusted-proxy deployment, the synthetic IP isolates this
    # block and the first five requests should pass.
    if codes[:5] == [201] * 5:
        check(True, "first five signups pass", str(codes))
    else:
        check(codes[0] == 201, "signup rate-limit bucket accepts an initial request", str(codes))
    check(codes[5] == 429, "sixth signup rate-limited", str(codes))

    print("\n[pages]")
    for path in ["/", "/login", "/signup", "/leaderboard", "/archive"]:
        with urllib.request.urlopen(BASE + path) as response:
            check(response.status == 200, f"page {path} renders", str(response.status))

    try:
        with urllib.request.urlopen(BASE + "/play") as response:
            check(response.status == 200, "page /play renders for guests", str(response.status))
    except urllib.error.HTTPError as error:
        check(False, "page /play renders for guests", str(error.code))

    for path in ["/friends", "/rooms", "/me"]:
        try:
            with NO_REDIRECT.open(BASE + path) as response:
                check(False, f"page {path} redirects anonymously", f"status={response.status}")
        except urllib.error.HTTPError as error:
            check(error.code in (307, 302), f"page {path} redirects anonymously", str(error.code))

    print(f"\nALL {checks} CHECKS PASSED")


if __name__ == "__main__":
    if "--answer-key" in sys.argv:
        print(json.dumps(RARE))
        sys.exit(0)
    try:
        main()
    except AssertionError as error:
        print(f"\n{error}")
        sys.exit(1)
