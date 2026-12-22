"use client";

import { useState } from "react";
import type { LibraryPassage } from "@/types";
import { usePassageVerses } from "@/lib/usePassageVerses";
import { passageWords } from "@/lib/passageWords";
import { rangeLabel } from "@/lib/passages";
import { ReviewBoard } from "@/components/lingo/ReviewBoard";

interface ReviewPassageProps {
  passage: LibraryPassage;
  onDone: (accuracy: number, correctLetters: number, label: string) => void;
}

// One due passage: only its learned verses are reviewed.
export function ReviewPassage({ passage, onDone }: ReviewPassageProps) {
  const { verses, error } = usePassageVerses(passage);
  // Bumped by Restart, so the board starts over.
  const [attempt, setAttempt] = useState(0);
  if (error) return <p className="font-bold text-lb-orange">{error}</p>;
  if (!verses) return <p className="font-bold text-lb-muted">Loading…</p>;
  const learned = verses.slice(0, Math.max(1, passage.learnedCount));
  const last = learned[learned.length - 1];
  const label = rangeLabel(passage.book, passage.start, {
    chapter: last.chapter,
    verse: last.verseNumber,
  });
  return (
    <ReviewBoard
      key={attempt}
      label={label}
      onRestart={() => setAttempt(attempt + 1)}
      text={passageWords(learned)}
      onDone={(accuracy, letters) => onDone(accuracy, letters, label)}
    />
  );
}
