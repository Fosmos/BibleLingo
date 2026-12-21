"use client";

import { useEffect, useRef } from "react";

interface LetterInputProps {
  onLetter: (character: string) => void;
  disabled?: boolean;
}

// An invisible text field over the typing area: it keeps focus so the phone keyboard stays up,
// and hands each typed letter upward.
export function LetterInput({ onLetter, disabled }: LetterInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!disabled) ref.current?.focus();
  }, [disabled]);
  return (
    <input
      ref={ref}
      aria-label="Type the first letter of each word"
      className="absolute inset-0 h-full w-full cursor-text opacity-0"
      value=""
      autoCapitalize="none"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      disabled={disabled}
      onBlur={() => !disabled && setTimeout(() => ref.current?.focus(), 50)}
      onChange={(event) => {
        // Usually one letter; a fast burst or a paste can deliver several at once.
        for (const character of event.target.value) {
          if (/[\p{L}\p{N}]/u.test(character)) onLetter(character);
        }
      }}
    />
  );
}
