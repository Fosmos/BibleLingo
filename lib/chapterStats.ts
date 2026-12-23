import type { LibraryState } from "@/types";
import { passageChapters } from "@/lib/passages";
import { averageStrength, strengthDueDate } from "@/lib/strength";

export interface ChapterStats {
  strength: number;
  // "Today", "3 days ago", or "Not yet".
  lastReview: string;
  // "Now", "Tomorrow" or "In 5 days".
  nextReview: string;
  due: boolean;
}

// Whole calendar days from one moment's day to another's.
function daysBetween(from: Date, to: Date): number {
  const midnight = (date: Date) => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.round((midnight(to) - midnight(from)) / 86_400_000);
}

// The memorized part of a chapter: its strength, its latest review, and its soonest next one.
// Null when nothing in the chapter is memorized.
export function chapterStats(library: LibraryState, book: string, chapter: number, now: Date = new Date()): ChapterStats | null {
  const passages = library.passages.filter((p) => p.book === book && p.srs && p.learnedCount > 0 && passageChapters(p).includes(chapter));
  const strength = averageStrength(library, passages, now);
  if (strength === null) return null;
  const reviews = passages.flatMap((p) => (p.srs?.lastReviewedAt ? [new Date(p.srs.lastReviewedAt).getTime()] : []));
  const ago = reviews.length ? daysBetween(new Date(Math.max(...reviews)), now) : null;
  const next = new Date(Math.min(...passages.map((p) => strengthDueDate(p, now).getTime())));
  const due = next.getTime() <= now.getTime();
  const wait = daysBetween(now, next);
  return {
    strength,
    lastReview: ago === null ? "Not yet" : ago <= 0 ? "Today" : ago === 1 ? "Yesterday" : `${ago} days ago`,
    nextReview: due ? "Now" : wait === 0 ? "Today" : wait === 1 ? "Tomorrow" : `In ${wait} days`,
    due,
  };
}

// Which of a chapter's verses are memorized: "All 18 verses memorized", or
// "Verses 1–4, 8 memorized (5 of 16)". `verses`: the chapter's verse numbers in order.
export function memorizedVersesLabel(verses: number[], isLearned: (verse: number) => boolean): string {
  const runs: number[][] = [];
  let previousLearned = false;
  verses.forEach((verse) => {
    const learned = isLearned(verse);
    if (learned && previousLearned) runs[runs.length - 1].push(verse);
    else if (learned) runs.push([verse]);
    previousLearned = learned;
  });
  const count = runs.flat().length;
  if (count === verses.length) return `All ${count} verses memorized`;
  const list = runs.map((run) => (run.length === 1 ? `${run[0]}` : `${run[0]}–${run[run.length - 1]}`)).join(", ");
  return `${count === 1 ? "Verse" : "Verses"} ${list} memorized (${count} of ${verses.length})`;
}
