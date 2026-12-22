"use client";

import { useEffect, useRef } from "react";

interface LetterInputProps {
  onLetter: (character: string) => void;
  disabled?: boolean;
}

// An invisible text field that keeps focus so the phone keyboard stays up, and hands each typed
// letter upward. It is tiny and pinned to the top of the typing box: phones scroll a focused
// field into view, so one as tall as a long passage would drag the page around while typing.
export function LetterInput({ onLetter, disabled }: LetterInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!disabled) ref.current?.focus({ preventScroll: true });
  }, [disabled]);
  return (
    <input
      ref={ref}
      aria-label="Type the first letter of each word"
      className="pointer-events-none absolute left-5 top-5 h-6 w-px text-base opacity-0"
      value=""
      autoCapitalize="none"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      disabled={disabled}
      onBlur={() =>
        !disabled &&
        setTimeout(() => ref.current?.focus({ preventScroll: true }), 50)
      }
      onChange={(event) => {
        // Usually one letter; a fast burst or a paste can deliver several at once.
        for (const character of event.target.value) {
          if (/[\p{L}\p{N}]/u.test(character)) onLetter(character);
        }
      }}
    />
  );
}
