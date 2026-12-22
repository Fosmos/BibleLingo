"use client";

import { useState } from "react";
import type { LibraryPassage, VerseSegment } from "@/types";
import { learnRounds, REVIEW_VERSES_BEFORE } from "@/lib/learnRounds";
import { passageWords } from "@/lib/passageWords";
import { rangeLabel } from "@/lib/passages";
import { addPoints, learnNextVerse } from "@/store/libraryActions";
import { SessionFrame } from "@/components/lingo/SessionFrame";
import { SessionTopBar } from "@/components/lingo/SessionTopBar";
import { LearnRoundView } from "@/components/lingo/LearnRoundView";
import { LearnDone } from "@/components/lingo/LearnDone";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

interface LearnSessionProps {
  passage: LibraryPassage;
  verses: VerseSegment[];
}

interface Finished {
  label: string;
  points: number;
  more: boolean;
}

function verseRef(verse: VerseSegment) {
  return { chapter: verse.chapter, verse: verse.verseNumber };
}

// Learn the passage's next verse, round by round, then add it onto the few verses before it.
export function LearnSession({ passage, verses }: LearnSessionProps) {
  const [roundIndex, setRoundIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [points, setPoints] = useState(0);
  const [finished, setFinished] = useState<Finished | null>(null);

  if (finished) {
    return (
      <LearnDone
        label={finished.label}
        points={finished.points}
        nextHref={finished.more ? `/learn/${passage.id}` : null}
        onNext={() => {
          setFinished(null);
          setRoundIndex(0);
          setPoints(0);
        }}
      />
    );
  }

  const learned = passage.learnedCount;
  if (learned >= verses.length) {
    return (
      <LoadingScreen message="Every verse here is learned. Keep it fresh in Review." />
    );
  }

  const newVerse = verses[learned];
  const previous = verses.slice(
    Math.max(0, learned - REVIEW_VERSES_BEFORE),
    learned,
  );
  const previousLabel = previous.length
    ? rangeLabel(
        passage.book,
        verseRef(previous[0]),
        verseRef(previous[previous.length - 1]),
      )
    : null;
  const rounds = learnRounds(previousLabel);
  const round = rounds[roundIndex];
  const text =
    round.scope === "verse"
      ? passageWords([newVerse])
      : passageWords([...previous, newVerse]);

  const bank = (letters: number) => {
    addPoints(letters);
    setPoints((total) => total + letters);
  };
  const passed = (letters: number) => {
    bank(letters);
    if (roundIndex + 1 < rounds.length) {
      setRoundIndex(roundIndex + 1);
      return;
    }
    learnNextVerse(passage.id);
    setFinished({
      label: newVerse.reference,
      points: points + letters + 10,
      more: learned + 1 < verses.length,
    });
  };

  return (
    <SessionFrame>
      <SessionTopBar
        progress={roundIndex / rounds.length}
        label={newVerse.reference}
        exitHref={`/passage/${passage.id}`}
      />
      <LearnRoundView
        key={`${roundIndex}-${attempt}`}
        round={round}
        text={text}
        onPassed={passed}
        onRestart={() => setAttempt(attempt + 1)}
        onRetry={(letters) => {
          bank(letters);
          setAttempt(attempt + 1);
        }}
      />
    </SessionFrame>
  );
}
