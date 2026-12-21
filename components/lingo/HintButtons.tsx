import { Eye, Type } from "lucide-react";
import type { HintLevel } from "@/lib/useLetterTyping";
import { firstWordCharacter } from "@/lib/verseWords";

interface HintButtonsProps {
  onReveal: (level: HintLevel) => void;
}

// Stuck? Show the current word's first letter, or the whole word. Either counts as a miss.
export function HintButtons({ onReveal }: HintButtonsProps) {
  const button =
    "lb-press flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 border-lb-line bg-white text-sm font-black text-lb-muted shadow-[0_3px_0_var(--color-lb-line)]";
  return (
    <div className="flex gap-2">
      <button
        type="button"
        className={button}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onReveal("letter")}
      >
        <Type size={16} strokeWidth={2.6} /> Show letter
      </button>
      <button
        type="button"
        className={button}
        onMouseDown={(event) => event.preventDefault()}
        onClick={() => onReveal("word")}
      >
        <Eye size={16} strokeWidth={2.6} /> Show word
      </button>
    </div>
  );
}

interface LetterHintProps {
  word: string;
}

// The current word with only its first letter showing.
export function LetterHint({ word }: LetterHintProps) {
  const first = firstWordCharacter(word) ?? word[0];
  const at = word.indexOf(first);
  return (
    <span className="text-lb-orange">
      {word.slice(0, at + 1)}
      <span className="rounded-md bg-lb-orange-soft text-transparent">
        {word.slice(at + 1) || "\u00a0"}
      </span>
    </span>
  );
}
