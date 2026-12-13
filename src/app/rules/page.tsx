import type { Metadata } from "next";
import Link from "next/link";
import { TechIcon } from "@/components/tech-icon";
import { TIERS } from "@/lib/game-shared";

export const metadata: Metadata = {
  title: "How to play and score · Techillion",
  description: "Learn the rules and scoring for Techillion, a seven-question daily tech trivia game.",
  alternates: { canonical: "/rules" },
};

export default function RulesPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-6 py-8">
      <header>
        <h1 className="text-3xl font-bold text-ink">How to play</h1>
        <p className="mt-3 text-muted">Seven broad questions about apps, devices, games, AI, and everyday technology. Think of an unusual answer that fits before the 25 seconds run out.</p>
      </header>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-ink">How scoring works</h2>
        <p className="text-muted">Each question has a reviewed answer list. Familiar answers score lower. Obscure answers can score up to 25 points. Tiers are editorial estimates of how often players will think of an answer.</p>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {TIERS.map((tier) => (
            <div className="panel p-3 sm:p-4" key={tier.name}>
              <dt className="flex items-center gap-2" style={{ color: tier.color }}>
                <TechIcon level={tier.id} />
                <span className="text-ink">{tier.name}</span>
              </dt>
              <dd className="ml-8 mt-1 text-sm text-muted">{tier.points} points</dd>
            </div>
          ))}
        </dl>
        <p className="text-muted">If the game does not recognize your guess, it may be missing from our curated list. Try another while the clock runs. Unrecognized guesses are logged for review; they are not automatically approved. A spelling or related-name suggestion needs your confirmation before it scores.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold text-ink">When the quiz resets</h2>
        <p className="text-muted">A new quiz opens at midnight UTC. Play as a guest or sign in to keep a streak and join the leaderboard. Public result links show detailed answers after the daily quiz closes.</p>
      </section>
      <div className="flex flex-col gap-4 sm:flex-row">
        <Link href="/play" className="btn btn-primary">Play today&apos;s dive</Link>
        <Link href="/archive" className="btn btn-ghost">Browse past dives</Link>
      </div>
    </article>
  );
}
