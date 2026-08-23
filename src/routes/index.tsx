import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { generateStudySet } from "@/lib/generate.functions";
import { saveStudySet } from "@/lib/study-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FlashGenius — Turn notes into flashcards & quizzes" },
      {
        name: "description",
        content:
          "Paste your study notes and instantly get flippable flashcards and multiple-choice quizzes with instant feedback.",
      },
      { property: "og:title", content: "FlashGenius — Study smarter, not longer" },
      {
        property: "og:description",
        content: "Paste notes, generate flashcards and quizzes, track your score.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const SAMPLE = `Mitosis produces two identical daughter cells.
Osmosis moves water across a semipermeable membrane.
ATP is the cell's main energy currency.`;

function Index() {
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const runGenerate = useServerFn(generateStudySet);

  const generate = async () => {
    if (!notes.trim()) {
      setError("Paste some notes first.");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const set = await runGenerate({ data: { notes: notes.trim() } });
      saveStudySet(set);
      navigate({ to: "/flashcards" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong generating your study set.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-10">
      <header className="flex items-center justify-between">
        <span className="font-display text-lg font-semibold tracking-tight">
          Flash<span className="text-primary">Genius</span>
        </span>
        <Link to="/quiz" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          Quiz
        </Link>
      </header>

      <section className="mt-14">
        <h1 className="font-display text-4xl leading-tight font-semibold tracking-tight">
          Paste your notes.
          <br />
          <span className="text-primary">Get study-ready.</span>
        </h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Flashcards and quizzes generated from whatever you're cramming.
        </p>
      </section>

      <section className="mt-8 flex flex-1 flex-col">
        <div className="rounded-2xl border border-border bg-card p-1 shadow-glow">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Paste your lecture notes here…"
            rows={9}
            className="w-full resize-none rounded-xl bg-transparent p-4 text-sm leading-relaxed text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <div className="flex items-center justify-between px-4 pb-3">
            <button
              type="button"
              onClick={() => setNotes(SAMPLE)}
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              Use sample notes
            </button>
            <span className="text-xs text-muted-foreground">{notes.trim().length} chars</span>
          </div>
        </div>

        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="mt-4 w-full rounded-xl bg-primary px-6 py-4 font-display text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
        >
          {loading ? "Generating…" : "Generate"}
        </button>

        {error && (
          <p className="mt-3 rounded-xl border border-destructive/40 bg-destructive/10 px-4 py-3 text-xs text-foreground">
            {error}
          </p>
        )}


        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link
            to="/flashcards"
            className="rounded-xl border border-border bg-card px-4 py-3 text-center text-sm text-foreground transition-colors hover:border-primary"
          >
            Flashcards
          </Link>
          <Link
            to="/quiz"
            className="rounded-xl border border-border bg-card px-4 py-3 text-center text-sm text-foreground transition-colors hover:border-primary"
          >
            Take quiz
          </Link>
        </div>
      </section>
    </main>
  );
}
