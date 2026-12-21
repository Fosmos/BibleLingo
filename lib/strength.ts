import type { LibraryPassage, LibraryState } from "@/types";
import { BOX_INTERVAL_DAYS } from "@/lib/srs";

const DAY_MS = 86_400_000;

// A passage is due for review once its strength falls to this.
export const DUE_STRENGTH = 80;

function stabilityDays(passage: LibraryPassage): number {
  return passage.srs ? (BOX_INTERVAL_DAYS[passage.srs.box] ?? 1) : 1;
}

// How likely you still know a passage right now, 0–100. It starts at your last review's score
// (100 if not reviewed yet) — whatever you score becomes the new strength — and fades along a
// forgetting curve; a higher box fades more slowly. Worked out when shown, never stored.
export function passageStrength(passage: LibraryPassage, now: Date = new Date()): number | null {
  if (!passage.srs || passage.learnedCount === 0) return null;
  const start = passage.lastAccuracy ?? 100;
  const since = passage.srs.lastReviewedAt ? new Date(passage.srs.lastReviewedAt).getTime() : now.getTime();
  const elapsedDays = Math.max(0, (now.getTime() - since) / DAY_MS);
  return Math.round(start / (1 + elapsedDays / (9 * stabilityDays(passage))));
}

// When the strength will reach DUE_STRENGTH (now, if it already has).
export function strengthDueDate(passage: LibraryPassage, now: Date = new Date()): Date {
  const start = passage.lastAccuracy ?? 100;
  if (!passage.srs?.lastReviewedAt || start <= DUE_STRENGTH) return now;
  const days = 9 * stabilityDays(passage) * (start / DUE_STRENGTH - 1);
  return new Date(new Date(passage.srs.lastReviewedAt).getTime() + days * DAY_MS);
}

export function formatDueIn(passage: LibraryPassage, now: Date = new Date()): string {
  const days = Math.ceil((strengthDueDate(passage, now).getTime() - now.getTime()) / DAY_MS);
  if (days <= 0) return "due now";
  return days === 1 ? "in 1 day" : `in ${days} days`;
}

export type StrengthTone = "strong" | "fading" | "weak";

export function strengthTone(strength: number): StrengthTone {
  if (strength > DUE_STRENGTH) return "strong";
  if (strength >= 60) return "fading";
  return "weak";
}

// Each passage counts by how many verses it holds.
export function averageStrength(library: LibraryState, passages = library.passages, now: Date = new Date()): number | null {
  let weighted = 0;
  let verses = 0;
  passages.forEach((passage) => {
    const strength = passageStrength(passage, now);
    if (strength === null) return;
    weighted += strength * passage.learnedCount;
    verses += passage.learnedCount;
  });
  return verses === 0 ? null : Math.round(weighted / verses);
}
