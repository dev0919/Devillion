#!/usr/bin/env python3
"""End-to-end smoke test for the Devillion API.

Usage: python3 scripts/smoke.py [base_url]
Assumes a server is running (dev or production).
"""
import http.cookiejar
import json
import sys
import time
import urllib.error
import urllib.request
import urllib.parse
from datetime import datetime, timedelta, timezone

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:3210"
STAMP = str(int(time.time()))[-6:]

RARE = {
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
}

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
            headers={"Content-Type": "application/json"},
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


def signup(username, password="devillion123"):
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

    total = 0
    tiers = []
    for index in range(7):
        prompt = state["prompt"]
        guess = answers.get(prompt["text"], "zzzz")
        status, result = client.req("POST", "/api/play/answer", {"runId": run_id, "answer": guess})
        check(status == 200, f"{mode} answer {index + 1}", f"status={status} body={result}")
        total += result["result"]["points"]
        tiers.append(result["result"]["tier"])
        if result["finished"]:
            summary = result["summary"]
            break
        status, state = client.req("GET", f"/api/play?mode={mode}")
        check(status == 200 and state["status"] == "playing", f"{mode} next prompt {index + 2}")

    check(len(summary["rounds"]) == 7, f"{mode} summary has 7 rounds")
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

    status, data = alice.req("POST", "/api/auth/signup", {"username": alice_name, "password": "devillion123"})
    check(status == 409, "duplicate username rejected", f"status={status}")

    status, data = alice.req("POST", "/api/auth/login", {"username": alice_name, "password": "wrongpass1"})
    check(status == 401, "wrong password rejected", f"status={status}")

    status, data = Client().req("GET", "/api/play?mode=daily")
    check(status == 401, "anonymous play rejected", f"status={status}")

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
    check("reference:" in share_html, "share page reveals round answers")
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
    with urllib.request.urlopen(BASE + f"/archive/{yesterday}") as response:
        recap_html = response.read().decode(errors="replace")
    check(
        response.status == 200 and "reference:" in recap_html and "The seven prompts" in recap_html,
        "past day page reveals prompts",
        str(response.status),
    )
    for bad_day in ("2025-12-31", "2099-01-01", "not-a-day"):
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

    print("\n[unlimited]")
    unlimited, _ = play_run(alice, "unlimited", RARE)
    check(unlimited["rank"] is None, "unlimited has no rank")
    status, again = alice.req("POST", "/api/play", {"mode": "unlimited"})
    check(status == 200 and again["status"] == "playing" and again["runId"] != unlimited["runId"], "new unlimited run starts")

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
        status, data = alice.req("POST", f"/api/rooms/{code}/answer", {"answer": guess})
        check(status == 200 and data["myAnswer"], f"alice locks round {round_index + 1}")
        expected_alice += data["myAnswer"]["points"]
        status, data = bob.req("POST", f"/api/rooms/{code}/answer", {"answer": guess})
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

    print("\n[authenticated pages]")
    authed_paths = ["/play", "/unlimited", "/leaderboard", "/friends", "/rooms", "/me", "/archive"]
    authed_html = {}
    for path in authed_paths:
        with alice.opener.open(BASE + path) as response:
            html = response.read().decode(errors="replace")
        authed_html[path] = html
        check(response.status == 200, f"authed page {path} renders", str(response.status))
        check("Application error" not in html and "Internal Server Error" not in html, f"authed page {path} has no error", path)
    check(alice_name in authed_html["/me"], "profile page shows username")
    check(alice_name in authed_html["/leaderboard"], "leaderboard page shows username")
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
    fake_ip_headers = {"X-Forwarded-For": f"203.0.113.{int(STAMP) % 250 + 1}"}
    limit_client = Client()
    codes = []
    for i in range(6):
        request = urllib.request.Request(
            BASE + "/api/auth/signup",
            data=json.dumps({"username": f"ratelimit_{STAMP}_{i}", "password": "devillion123"}).encode(),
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
    check(codes[:5] == [201] * 5, "first five signups pass", str(codes))
    check(codes[5] == 429, "sixth signup rate-limited", str(codes))

    print("\n[pages]")
    for path in ["/", "/login", "/signup", "/leaderboard", "/archive"]:
        with urllib.request.urlopen(BASE + path) as response:
            check(response.status == 200, f"page {path} renders", str(response.status))

    for path in ["/play", "/friends", "/rooms", "/me"]:
        try:
            with NO_REDIRECT.open(BASE + path) as response:
                check(False, f"page {path} redirects anonymously", f"status={response.status}")
        except urllib.error.HTTPError as error:
            check(error.code in (307, 302), f"page {path} redirects anonymously", str(error.code))

    print(f"\nALL {checks} CHECKS PASSED")


if __name__ == "__main__":
    try:
        main()
    except AssertionError as error:
        print(f"\n{error}")
        sys.exit(1)
