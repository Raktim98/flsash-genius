import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { flashcards as sampleFlashcards } from "@/lib/study-data";
import type { Flashcard } from "@/lib/study-data";
import { loadStudySet } from "@/lib/study-store";

export const Route = createFileRoute("/flashcards")({
  head: () => ({
    meta: [
      { title: "Flashcards — FlashGenius" },
      { name: "description", content: "Flip through flashcards generated from your notes and track your progress." },
      { property: "og:title", content: "Flashcards — FlashGenius" },
      { property: "og:description", content: "Tap to flip, swipe through your deck, and keep your streak going." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: FlashcardsPage,
});

function FlashcardsPage() {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [flashcards, setFlashcards] = useState<Flashcard[]>(sampleFlashcards);

  useEffect(() => {
    setFlashcards(loadStudySet().flashcards);
  }, []);

  const card = flashcards[index] ?? flashcards[0]!;
  const progress = ((index + 1) / flashcards.length) * 100;

  const go = (dir: number) => {
    setFlipped(false);
    setIndex((i) => Math.min(flashcards.length - 1, Math.max(0, i + dir)));
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
      <header className="flex items-center justify-between">
        <Link to="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          ← Back
        </Link>
        <span className="text-xs text-muted-foreground">
          Card {index + 1} of {flashcards.length}
        </span>
      </header>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary transition-all duration-300"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="flex flex-1 items-center py-8">
        <button
          type="button"
          onClick={() => setFlipped((f) => !f)}
          className="flip-scene w-full"
          aria-label="Flip card"
        >
          <div className={`flip-inner ${flipped ? "is-flipped" : ""}`}>
            <div className="flip-face rounded-3xl border border-border bg-card p-8 shadow-glow">
              <span className="text-xs tracking-widest text-muted-foreground uppercase">Question</span>
              <p className="mt-4 font-display text-2xl leading-snug font-semibold">{card.front}</p>
              <span className="mt-6 block text-xs text-muted-foreground">Tap to reveal</span>
            </div>
            <div className="flip-face flip-back rounded-3xl border border-primary/40 bg-accent p-8 shadow-glow">
              <span className="text-xs tracking-widest text-primary uppercase">Answer</span>
              <p className="mt-4 text-lg leading-relaxed text-foreground">{card.back}</p>
            </div>
          </div>
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => go(-1)}
          disabled={index === 0}
          className="flex-1 rounded-xl border border-border bg-card py-3.5 text-sm transition-colors hover:border-primary disabled:opacity-40"
        >
          Previous
        </button>
        {index === flashcards.length - 1 ? (
          <Link
            to="/quiz"
            className="flex-1 rounded-xl bg-primary py-3.5 text-center font-display text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Start quiz
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => go(1)}
            className="flex-1 rounded-xl bg-primary py-3.5 font-display text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Next
          </button>
        )}
      </div>
    </main>
  );
}
