"use client";

import { useReducer } from "react";
import { firstWordCharacter } from "@/lib/verseWords";

// Learn: a wrong letter shows the word in orange and waits until it's typed right.
// Review: a wrong letter shows nothing (just a shake) and waits; the word appears only once
// it's typed right or "Show word" is used.
// Either way, a hint (the first letter, or the whole word) can be asked for; it counts as a miss.
export type TypingMode = "learn" | "review";
export type HintLevel = "letter" | "word";

export interface LetterTyping {
  index: number;
  missed: ReadonlySet<number>;
  // The word that was just missed (learn mode keeps it showing until typed right).
  flashIndex: number | null;
  // A hint showing on the current word.
  hint: HintLevel | null;
  // Counts wrong letters, so the board can shake on each one.
  wrongCount: number;
  correctLetters: number;
  done: boolean;
  accuracy: number;
  type: (character: string) => void;
  reveal: (level: HintLevel) => void;
}

interface TypingState {
  index: number;
  missed: Set<number>;
  flashIndex: number | null;
  hint: HintLevel | null;
  wrongCount: number;
  correctLetters: number;
}

type TypingAction = { kind: "letter"; character: string } | { kind: "hint"; level: HintLevel };

function normalize(character: string): string {
  return character.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

// A reducer, so fast typing (several letters before a re-render) always checks the latest word.
function step(state: TypingState, words: string[], mode: TypingMode, action: TypingAction): TypingState {
  if (state.index >= words.length) return state;
  const missed = new Set(state.missed).add(state.index);
  if (action.kind === "hint") {
    // A hint waits for the letter to be typed, even in review.
    return { ...state, missed, hint: action.level === "word" || state.hint === "word" ? "word" : "letter", flashIndex: null };
  }
  const expected = firstWordCharacter(words[state.index]);
  if (expected !== undefined && normalize(expected) === normalize(action.character)) {
    const fresh = !state.missed.has(state.index);
    return { ...state, index: state.index + 1, flashIndex: null, hint: null, correctLetters: state.correctLetters + (fresh ? 1 : 0) };
  }
  const wrongCount = state.wrongCount + 1;
  if (mode === "review") return { ...state, missed, wrongCount };
  return { ...state, missed, wrongCount, flashIndex: state.index };
}

const START: TypingState = { index: 0, missed: new Set(), flashIndex: null, hint: null, wrongCount: 0, correctLetters: 0 };

export function useLetterTyping(words: string[], mode: TypingMode): LetterTyping {
  const [state, dispatch] = useReducer((current: TypingState, action: TypingAction) => step(current, words, mode, action), START);
  const accuracy = words.length === 0 ? 100 : Math.round(((words.length - state.missed.size) / words.length) * 100);
  return {
    ...state,
    done: words.length > 0 && state.index >= words.length,
    accuracy,
    type: (character) => dispatch({ kind: "letter", character }),
    reveal: (level) => dispatch({ kind: "hint", level }),
  };
}
