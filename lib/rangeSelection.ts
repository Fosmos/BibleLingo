import type { VerseRef } from "@/types";

export interface RangeSelection {
  from: VerseRef | null;
  to: VerseRef | null;
  slot: "from" | "to";
}

export function refKey(ref: VerseRef): number {
  return ref.chapter * 1000 + ref.verse;
}

// Tapping a verse sets the slot being edited; an end before the start swaps them.
export function tapVerse(selection: RangeSelection, ref: VerseRef): RangeSelection {
  const { from, to } = selection;
  if (selection.slot === "from" || !from) {
    const end = to && refKey(to) >= refKey(ref) ? to : ref;
    return { from: ref, to: end, slot: "to" };
  }
  if (refKey(ref) < refKey(from)) return { from: ref, to: from, slot: "to" };
  return { from, to: ref, slot: "to" };
}

export function inSelection(selection: RangeSelection, ref: VerseRef): boolean {
  if (!selection.from) return false;
  const end = selection.to ?? selection.from;
  return refKey(ref) >= refKey(selection.from) && refKey(ref) <= refKey(end);
}

export function chaptersBetween(from: VerseRef, to: VerseRef): number[] {
  return Array.from({ length: to.chapter - from.chapter + 1 }, (_, index) => from.chapter + index);
}

// How many verses a selection covers, once every chapter's length is known.
export function selectionCount(from: VerseRef, to: VerseRef, lengths: Record<number, number>): number | null {
  let total = 0;
  for (const chapter of chaptersBetween(from, to)) {
    const length = lengths[chapter];
    if (length === undefined) return null;
    total += (chapter === to.chapter ? to.verse : length) - (chapter === from.chapter ? from.verse : 1) + 1;
  }
  return total;
}
