"use client";

import type { LearnRound } from "@/lib/learnRounds";
import type { PassageWords } from "@/lib/passageWords";
import { useLetterTyping } from "@/lib/useLetterTyping";
import { TypingBoard } from "@/components/lingo/TypingBoard";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

interface LearnRoundViewProps {
  round: LearnRound;
  text: PassageWords;
  onPassed: (correctLetters: number) => void;
  onRetry: (correctLetters: number) => void;
}

// One round: type it through, then continue — or, for a from-memory round with a slip, go again.
export function LearnRoundView({
  round,
  text,
  onPassed,
  onRetry,
}: LearnRoundViewProps) {
  const typing = useLetterTyping(text.words, "learn");
  const clean = typing.missed.size === 0;
  const needsAgain = typing.done && round.mustBePerfect && !clean;
  return (
    <div className="flex flex-1 flex-col gap-4">
      <div>
        <h1 className="font-display text-[26px] font-semibold leading-tight">
          {round.title}
        </h1>
        <p className="font-bold text-lb-muted">{round.sub}</p>
      </div>
      <TypingBoard
        words={text.words}
        markers={text.markers}
        typing={typing}
        showAhead={round.showAhead}
        hiddenAhead="box"
        size={round.scope === "passage" ? "md" : "lg"}
      />
      <div className="mt-auto flex flex-col gap-3 pb-6">
        {typing.done && (
          <p
            className={`text-center font-display text-xl font-semibold ${needsAgain ? "text-lb-orange" : "text-lb-green"}`}
          >
            {needsAgain
              ? `${typing.missed.size} slip${typing.missed.size === 1 ? "" : "s"} · one clean run to move on`
              : clean
                ? "Perfect!"
                : "Nice work"}
          </p>
        )}
        {typing.done &&
          (needsAgain ? (
            <ChunkyButton
              tone="sun"
              onClick={() => onRetry(typing.correctLetters)}
            >
              Try again
            </ChunkyButton>
          ) : (
            <ChunkyButton
              tone="green"
              onClick={() => onPassed(typing.correctLetters)}
            >
              Continue
            </ChunkyButton>
          ))}
      </div>
    </div>
  );
}
