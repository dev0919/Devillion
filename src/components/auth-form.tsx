"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function AuthForm({ mode }: { mode: "login" | "signup" }) {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const isSignup = mode === "signup";

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const response = await fetch(`/api/auth/${isSignup ? "signup" : "login"}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      router.push("/play");
      router.refresh();
    } catch {
      setError("Could not reach the server. Try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="panel w-full max-w-md p-7 sm:p-8">
      <span className="mono text-xs tracking-[0.2em] text-muted uppercase">
        {isSignup ? "New diver" : "Welcome back"}
      </span>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight">
        {isSignup ? "Claim your handle" : "Dive back in"}
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {isSignup
          ? "Pick a public username. It will appear on the daily board and in live rooms."
          : "Your streak is waiting. Seven prompts, twenty-five seconds each."}
      </p>

      <div className="mt-7 space-y-4">
        <div>
          <label className="label" htmlFor="username">
            Username
          </label>
          <input
            id="username"
            className="input"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            placeholder="deep_thought"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="password">
            Password
          </label>
          <input
            id="password"
            className="input"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete={isSignup ? "new-password" : "current-password"}
            placeholder={isSignup ? "At least 8 characters" : "Your password"}
            required
          />
        </div>
      </div>

      {error ? (
        <p className="mt-4 rounded-lg border border-coral/30 bg-coral/10 px-3 py-2 text-sm text-coral">
          {error}
        </p>
      ) : null}

      <button type="submit" className="btn btn-primary mt-6 w-full !py-3" disabled={busy}>
        {busy ? "Connecting…" : isSignup ? "Create account" : "Log in"}
      </button>

      <p className="mt-5 text-center text-xs text-muted">
        {isSignup ? "Already have an account?" : "New to Techillion?"}{" "}
        <Link href={isSignup ? "/login" : "/signup"} className="text-mint hover:underline">
          {isSignup ? "Log in" : "Create one"}
        </Link>
      </p>
    </form>
  );
}
