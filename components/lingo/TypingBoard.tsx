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
  const scroller = useRef<HTMLSpanElement>(null);
  useKeepInView(scroller, caret, typing.index);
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
    <div className="flex min-h-0 flex-col gap-3">
      {/* A label, so tapping anywhere on the verse focuses the typing field. */}
      <label
        className={`relative flex min-h-24 cursor-text flex-col overflow-hidden rounded-3xl border-2 border-lb-line bg-white font-body font-bold ${text}`}
      >
        <span
          ref={scroller}
          className="block min-h-0 overflow-y-auto overscroll-contain p-5"
        >
          <span className="flex min-h-28 flex-wrap content-start gap-x-[0.3em]">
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
                tone =
                  "text-lb-orange underline decoration-2 underline-offset-4";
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
          </span>
        </span>
        <LetterInput onLetter={typing.type} disabled={typing.done} />
      </label>
      {!typing.done && (
        <HintButtons onReveal={typing.reveal} onRestart={onRestart} />
      )}
    </div>
  );
}
