import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { quizQuestions as sampleQuiz } from "@/lib/study-data";
import { loadStudySet, type StudySet } from "@/lib/study-store";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Quiz — FlashGenius" },
      { name: "description", content: "Answer multiple-choice questions with instant feedback and see your final score." },
      { property: "og:title", content: "Quiz — FlashGenius" },
      { property: "og:description", content: "Instant right/wrong feedback and a score summary at the end." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: QuizPage,
});

function QuizPage() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<StudySet["quiz"]>(sampleQuiz);

  useEffect(() => {
    setQuizQuestions(loadStudySet().quiz);
  }, []);

  const q = quizQuestions[index] ?? quizQuestions[0]!;
  const progress = ((index + (selected !== null ? 1 : 0)) / quizQuestions.length) * 100;

  const choose = (i: number) => {
    if (selected !== null) return;
    setSelected(i);
    if (i === q.answerIndex) setScore((s) => s + 1);
  };

  const next = () => {
    if (index === quizQuestions.length - 1) {
      setDone(true);
      return;
    }
    setSelected(null);
    setIndex((i) => i + 1);
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    const pct = Math.round((score / quizQuestions.length) * 100);
    return (
      <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col items-center justify-center px-5 py-10 text-center">
        <span className="text-xs tracking-widest text-muted-foreground uppercase">Final score</span>
        <p className="mt-4 font-display text-7xl font-semibold text-primary">{pct}%</p>
        <p className="mt-3 text-sm text-muted-foreground">
          You got {score} of {quizQuestions.length} correct.
        </p>
        <p className="mt-6 max-w-xs text-sm text-foreground">
          {pct >= 80 ? "Sharp work — you know this deck." : pct >= 50 ? "Solid start. One more pass will lock it in." : "Review the flashcards and try again."}
        </p>
        <div className="mt-8 flex w-full flex-col gap-3">
          <button
            type="button"
            onClick={restart}
            className="w-full rounded-xl bg-primary py-3.5 font-display text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90"
          >
            Retake quiz
          </button>
          <Link
            to="/flashcards"
            className="w-full rounded-xl border border-border bg-card py-3.5 text-sm transition-colors hover:border-primary"
          >
            Review flashcards
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-xl flex-col px-5 py-8">
      <header className="flex items-center justify-between">
        <Link to="/" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
          ← Back
        </Link>
        <span className="text-xs text-muted-foreground">
          Question {index + 1} of {quizQuestions.length}
        </span>
      </header>

      <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div className="h-full rounded-full bg-primary transition-all duration-300" style={{ width: `${progress}%` }} />
      </div>

      <h1 className="mt-10 font-display text-2xl leading-snug font-semibold">{q.question}</h1>

      <div className="mt-6 flex flex-col gap-3">
        {q.options.map((opt, i) => {
          const isAnswer = i === q.answerIndex;
          const isPicked = selected === i;
          let state = "border-border bg-card hover:border-primary";
          if (selected !== null && isAnswer) state = "border-primary bg-accent text-foreground";
          else if (isPicked) state = "border-destructive bg-destructive/15 text-foreground";
          else if (selected !== null) state = "border-border bg-card opacity-50";

          return (
            <button
              key={opt}
              type="button"
              onClick={() => choose(i)}
              className={`rounded-xl border px-4 py-4 text-left text-sm transition-colors ${state}`}
            >
              <span className="flex items-center justify-between gap-3">
                {opt}
                {selected !== null && isAnswer && <span className="text-primary">✓</span>}
                {selected !== null && isPicked && !isAnswer && <span className="text-destructive">✕</span>}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto pt-8">
        {selected !== null && (
          <div className="mb-3 text-center">
            <p className="text-sm text-muted-foreground">
              {selected === q.answerIndex ? "Correct!" : `Not quite — the answer is “${q.options[q.answerIndex]}”.`}
            </p>
            {q.explanation && <p className="mt-1 text-xs text-muted-foreground">{q.explanation}</p>}
          </div>
        )}
        <button
          type="button"
          onClick={next}
          disabled={selected === null}
          className="w-full rounded-xl bg-primary py-4 font-display text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
        >
          {index === quizQuestions.length - 1 ? "See score" : "Next question"}
        </button>
      </div>
    </main>
  );
}
