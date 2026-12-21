import type { LibraryPassage, LibraryState, VerseRef } from "@/types";
import { formatChapterLabel } from "@/lib/chapterContent";
import { DUE_STRENGTH, passageStrength } from "@/lib/strength";
import { todayDateKey } from "@/lib/dateKey";

export type PassageStatus = "new" | "learning" | "due" | "memorized";

// "Romans 8:28–9:5", "Psalm 23:1–6", "John 3:16".
export function rangeLabel(book: string, start: VerseRef, end: VerseRef): string {
  const head = `${formatChapterLabel(book, start.chapter)}:${start.verse}`;
  if (start.chapter === end.chapter) return start.verse === end.verse ? head : `${head}–${end.verse}`;
  return `${head}–${end.chapter}:${end.verse}`;
}

export function passageLabel(passage: LibraryPassage): string {
  return rangeLabel(passage.book, passage.start, passage.end);
}

export function passageChapters(passage: Pick<LibraryPassage, "start" | "end">): number[] {
  return Array.from({ length: passage.end.chapter - passage.start.chapter + 1 }, (_, i) => passage.start.chapter + i);
}

// Due once its strength has faded to DUE_STRENGTH (80%) or below.
export function isPassageDue(passage: LibraryPassage, now: Date = new Date()): boolean {
  const strength = passageStrength(passage, now);
  return strength !== null && strength <= DUE_STRENGTH;
}

export function passageStatus(passage: LibraryPassage, now: Date = new Date()): PassageStatus {
  if (isPassageDue(passage, now)) return "due";
  if (passage.learnedCount === 0) return "new";
  return passage.learnedCount >= passage.verseCount ? "memorized" : "learning";
}

// Weakest first.
export function duePassages(library: LibraryState, now: Date = new Date()): LibraryPassage[] {
  return library.passages
    .filter((passage) => isPassageDue(passage, now))
    .sort((a, b) => (passageStrength(a, now) ?? 0) - (passageStrength(b, now) ?? 0));
}

// The passage whose next verse Home offers: the chosen one if it still has verses left, else
// the oldest passage that does.
export function currentPassage(library: LibraryState): LibraryPassage | undefined {
  const open = library.passages.filter((passage) => passage.learnedCount < passage.verseCount);
  return open.find((passage) => passage.id === library.currentId) ?? open[0];
}

export function pointsToday(library: LibraryState, now: Date = new Date()): number {
  return library.pointsByDay[todayDateKey(now)] ?? 0;
}

// The last 7 local days, oldest first, with whether any points were earned.
export function weekActivity(library: LibraryState, now: Date = new Date()): { key: string; letter: string; done: boolean; today: boolean }[] {
  return Array.from({ length: 7 }, (_, index) => {
    const day = new Date(now);
    day.setDate(now.getDate() - (6 - index));
    const key = todayDateKey(day);
    return { key, letter: "SMTWTFS"[day.getDay()], done: (library.pointsByDay[key] ?? 0) > 0, today: index === 6 };
  });
}

export function pointsThisWeek(library: LibraryState, now: Date = new Date()): number {
  return weekActivity(library, now).reduce((sum, day) => sum + (library.pointsByDay[day.key] ?? 0), 0);
}

export function learnedVerseTotal(library: LibraryState): number {
  return library.passages.reduce((sum, passage) => sum + passage.learnedCount, 0);
}
