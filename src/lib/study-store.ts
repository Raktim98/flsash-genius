import type { GeneratedStudySet } from "./generate.functions";
import { flashcards as sampleFlashcards, quizQuestions as sampleQuiz } from "./study-data";
import type { Flashcard, QuizQuestion } from "./study-data";

const KEY = "flashgenius:studyset";

export function saveStudySet(set: GeneratedStudySet) {
  if (typeof window === "undefined") return;
  sessionStorage.setItem(KEY, JSON.stringify(set));
}

export function clearStudySet() {
  if (typeof window === "undefined") return;
  sessionStorage.removeItem(KEY);
}

function readStudySet(): GeneratedStudySet | null {
  if (typeof window === "undefined") return null;
  const raw = sessionStorage.getItem(KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as GeneratedStudySet;
  } catch {
    return null;
  }
}

export type StudySet = {
  flashcards: Flashcard[];
  quiz: (QuizQuestion & { explanation?: string; difficulty?: string })[];
  isGenerated: boolean;
};

export function loadStudySet(): StudySet {
  const set = readStudySet();
  if (!set || set.flashcards.length === 0) {
    return { flashcards: sampleFlashcards, quiz: sampleQuiz, isGenerated: false };
  }
  return {
    isGenerated: true,
    flashcards: set.flashcards.map((c, i) => ({ id: i + 1, front: c.question, back: c.answer })),
    quiz: set.quiz.map((q, i) => ({
      id: i + 1,
      question: q.question,
      options: q.options.map((o) => o.text),
      answerIndex: Math.max(
        0,
        q.options.findIndex((o) => o.id === q.correctOptionId),
      ),
      explanation: q.explanation,
      difficulty: q.difficulty,
    })),
  };
}
