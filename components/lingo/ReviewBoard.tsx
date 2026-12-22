"use client";

import type { PassageWords } from "@/lib/passageWords";
import { useLetterTyping } from "@/lib/useLetterTyping";
import { TypingBoard } from "@/components/lingo/TypingBoard";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

interface ReviewBoardProps {
  label: string;
  text: PassageWords;
  onDone: (accuracy: number, correctLetters: number) => void;
  onRestart: () => void;
}

// Rebuild the passage from memory: words appear as you type, nothing ahead is shown, and a
// miss shows the right word and moves on.
export function ReviewBoard({
  label,
  text,
  onDone,
  onRestart,
}: ReviewBoardProps) {
  const typing = useLetterTyping(text.words, "review");
  // Words reached so far, counting the current one once it's been missed.
  const reached = typing.index + (typing.missed.has(typing.index) ? 1 : 0);
  const shown =
    reached === 0
      ? 100
      : Math.round(((reached - typing.missed.size) / reached) * 100);
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-end justify-between">
        <h1 className="font-display text-[26px] font-semibold leading-tight">
          {label}
        </h1>
        <span
          className={`font-display text-[28px] font-semibold ${shown >= 90 ? "text-lb-green" : "text-lb-orange"}`}
        >
          {shown}%
        </span>
      </div>
      <TypingBoard
        words={text.words}
        markers={text.markers}
        typing={typing}
        showAhead={() => false}
        hiddenAhead="none"
        size="md"
        onRestart={onRestart}
      />
      {reached === 0 && (
        <p className="text-center font-bold text-lb-muted">
          Type the first letter of each word.
        </p>
      )}
      {typing.done && (
        <div className="mt-auto shrink-0">
          <ChunkyButton
            tone={typing.accuracy >= 90 ? "green" : "sun"}
            onClick={() => onDone(typing.accuracy, typing.correctLetters)}
          >
            Continue
          </ChunkyButton>
        </div>
      )}
    </div>
  );
}
