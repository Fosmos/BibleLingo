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
  onRestart: () => void;
}

// One round: type it through, then continue — or, below the round's pass mark, go again.
export function LearnRoundView({
  round,
  text,
  onPassed,
  onRetry,
  onRestart,
}: LearnRoundViewProps) {
  const typing = useLetterTyping(text.words, round.mode);
  const needsAgain =
    typing.done && round.passMark !== null && typing.accuracy < round.passMark;
  // The running score, counting the current word once it's been missed.
  const reached = typing.index + (typing.missed.has(typing.index) ? 1 : 0);
  const running =
    reached === 0
      ? 100
      : Math.round(((reached - typing.missed.size) / reached) * 100);
  const score = typing.done ? typing.accuracy : running;
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-[26px] font-semibold leading-tight">
            {round.title}
          </h1>
          <p className="font-bold text-lb-muted">{round.sub}</p>
        </div>
        {(round.mode === "review" || round.passMark !== null) && (
          <span
            className={`font-display text-[28px] font-semibold ${score >= (round.passMark ?? 90) ? "text-lb-green" : "text-lb-orange"}`}
          >
            {score}%
          </span>
        )}
      </div>
      <TypingBoard
        words={text.words}
        markers={text.markers}
        typing={typing}
        showAhead={round.showAhead}
        hiddenAhead={round.hiddenAhead}
        size={round.scope === "passage" ? "md" : "lg"}
        onRestart={onRestart}
      />
      <div className="mt-auto flex shrink-0 flex-col gap-3">
        {typing.done && (
          <p
            className={`text-center font-display text-xl font-semibold ${needsAgain ? "text-lb-orange" : "text-lb-green"}`}
          >
            {needsAgain
              ? round.passMark === 100
                ? `${typing.missed.size} slip${typing.missed.size === 1 ? "" : "s"} · one clean run to move on`
                : `${typing.accuracy}% · ${round.passMark}% to move on`
              : typing.accuracy === 100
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
