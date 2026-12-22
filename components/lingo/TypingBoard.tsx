"use client";

import { useRef } from "react";
import type { LetterTyping } from "@/lib/useLetterTyping";
import { LetterInput } from "@/components/lingo/LetterInput";
import { HintButtons, LetterHint } from "@/components/lingo/HintButtons";
import { useKeepInView } from "@/lib/useKeepInView";

interface TypingBoardProps {
  words: string[];
  // Word index → verse number shown before it.
  markers: Record<number, number>;
  typing: LetterTyping;
  // Whether an untyped word is shown faintly (true) or hidden (false).
  showAhead: (index: number) => boolean;
  // Hidden words ahead: a blank box (learn) or nothing at all (review).
  hiddenAhead: "box" | "none";
  size?: "lg" | "md";
  // Start this stage or passage over.
  onRestart?: () => void;
}

// The verse as it's typed: done words dark, misses orange, words ahead faint or hidden.
export function TypingBoard({
  words,
  markers,
  typing,
  showAhead,
  hiddenAhead,
  size = "lg",
  onRestart,
}: TypingBoardProps) {
  const caret = useRef<HTMLSpanElement>(null);
  useKeepInView(caret, typing.index);
  const text =
    size === "lg" ? "text-[22px] leading-[1.6]" : "text-[18px] leading-[1.55]";
  const caretFor = (index: number) =>
    index === typing.index && !typing.done ? (
      <span
        ref={caret}
        key={typing.wrongCount}
        className={`mr-0.5 inline-block h-[1.1em] w-[3px] translate-y-[0.15em] rounded bg-lb-blue ${typing.missed.has(index) ? "lb-wrong" : "animate-pulse"}`}
      />
    ) : null;
  return (
    <div className="flex flex-col gap-3">
      <div
        className={`relative min-h-40 rounded-3xl border-2 border-lb-line bg-white p-5 font-body font-bold ${text}`}
      >
        <p className="flex flex-wrap gap-x-[0.3em]">
          {words.map((word, index) => {
            const marker = markers[index];
            const typed = index < typing.index;
            const current = index === typing.index && !typing.done;
            const flashing =
              (index === typing.flashIndex && !typed) ||
              (current && typing.hint === "word");
            const letterHint = current && typing.hint === "letter";
            const ahead = !typed && !flashing;
            if (
              ahead &&
              !letterHint &&
              !showAhead(index) &&
              hiddenAhead === "none"
            )
              // Nothing ahead is drawn, except the caret where the next word goes.
              return current ? (
                <span key={index} className="inline-flex items-baseline">
                  {caretFor(index)}
                </span>
              ) : null;
            let tone = "text-lb-ink";
            if (typed && typing.missed.has(index)) tone = "text-lb-orange";
            if (flashing)
              tone = "text-lb-orange underline decoration-2 underline-offset-4";
            if (ahead)
              tone = showAhead(index)
                ? "text-lb-faint"
                : "rounded-md bg-lb-chip text-transparent";
            return (
              <span key={index} className="inline-flex items-baseline gap-1">
                {marker !== undefined && (
                  <sup className="font-display text-xs font-semibold text-lb-blue">
                    {marker}
                  </sup>
                )}
                {caretFor(index)}
                {letterHint ? (
                  <LetterHint word={word} />
                ) : (
                  <span className={tone}>{word}</span>
                )}
              </span>
            );
          })}
        </p>
        <LetterInput onLetter={typing.type} disabled={typing.done} />
      </div>
      {!typing.done && (
        <HintButtons onReveal={typing.reveal} onRestart={onRestart} />
      )}
      {/* Room to scroll the last lines above the phone keyboard. */}
      <div aria-hidden className="h-[var(--lb-keyboard,0px)] shrink-0" />
    </div>
  );
}
