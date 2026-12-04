import type { Metadata } from "next";
import { CATEGORIES, DAILY_PROMPTS, PROMPTS, promptAvailability, promptPackReason } from "@/lib/prompts";

export const metadata: Metadata = {
  title: "Question bank — Techillion",
  description: "The complete Techillion question bank, organized by category and daily-play status.",
  alternates: { canonical: "/questions" },
};

const categoryOrder = Object.keys(CATEGORIES) as Array<keyof typeof CATEGORIES>;

export default function QuestionsPage() {
  const dailyIds = new Set(DAILY_PROMPTS.map((prompt) => prompt.id));
  const hardCount = PROMPTS.filter((prompt) => prompt.difficulty === "hard").length;
  const dailyHardCount = DAILY_PROMPTS.filter((prompt) => prompt.difficulty === "hard").length;

  return (
    <div className="mx-auto max-w-6xl py-8 sm:py-12">
      <div className="mb-8 max-w-3xl">
        <span className="chip">Question bank</span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-5xl">Every question, in one place.</h1>
        <p className="mt-4 text-muted sm:text-lg">
          Techillion currently has {PROMPTS.length} active questions. {DAILY_PROMPTS.length} are eligible for the daily dive;
          specialist and taxonomy-heavy prompts stay available for future packs and archive play.
        </p>
        <p className="mt-3 text-sm text-muted">
          Answer lists are curated and versioned, and may still miss valid answers. Counts describe the current bank;
          a daily quiz or saved dive already opened uses its published version.
        </p>
      </div>

      <div className="mb-10 grid gap-3 sm:grid-cols-4">
        {[
          ["Active questions", PROMPTS.length],
          ["Daily pool", DAILY_PROMPTS.length],
          ["Pack-only", PROMPTS.length - DAILY_PROMPTS.length],
          ["Hard prompts", `${hardCount} total · ${dailyHardCount} daily`],
        ].map(([label, value]) => (
          <div key={label} className="panel p-4">
            <div className="label">{label}</div>
            <div className="mono text-2xl text-mint">{value}</div>
          </div>
        ))}
      </div>

      <div className="space-y-10">
        {categoryOrder.map((category) => {
          const prompts = PROMPTS.filter((prompt) => prompt.category === category);
          const daily = prompts.filter((prompt) => dailyIds.has(prompt.id)).length;
          return (
            <section key={category} aria-labelledby={`${category}-heading`}>
              <div className="mb-3 flex flex-wrap items-baseline justify-between gap-3 border-b border-line pb-2">
                <h2 id={`${category}-heading`} className="text-xl font-semibold">{CATEGORIES[category]}</h2>
                <span className="mono text-sm text-muted">{prompts.length} questions · {daily} daily</span>
              </div>
              <div className="grid gap-2 lg:grid-cols-2">
                {prompts.map((prompt) => {
                  const availability = promptAvailability(prompt);
                  return (
                    <article key={prompt.id} className="panel-flat flex gap-3 p-4">
                      <span className={`mt-1 h-2 w-2 shrink-0 ${availability === "daily" ? "bg-mint" : "bg-line"}`} aria-hidden="true" />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                          <span className="chip !px-2 !py-1">{availability === "daily" ? "Daily eligible" : "Pack only"}</span>
                          {prompt.difficulty === "hard" && <span className="text-sand">Hard round</span>}
                        </div>
                         <h3 className="mt-2 font-semibold leading-snug">{prompt.text}</h3>
                         <p className="mt-2 text-xs text-muted">{prompt.answers.length} accepted answers{prompt.cluster ? ` · ${prompt.cluster}` : ""}</p>
                          {prompt.boundary && <p className="mt-2 text-xs text-muted">{prompt.boundary}</p>}
                          {prompt.knowledgeVersion && <p className="mt-2 mono text-xs text-muted">Answer bank {prompt.knowledgeVersion}</p>}
                        {availability === "pack-only" && <p className="mt-2 text-xs text-muted">{promptPackReason(prompt)}</p>}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
