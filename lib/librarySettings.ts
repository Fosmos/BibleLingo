import type { LibraryState } from "@/types";
import { todayDateKey } from "@/lib/dateKey";

export const DEFAULT_VERSION = "ESV";
export const DEFAULT_VERSES_PER_DAY = 1;
export const VERSES_PER_DAY_CHOICES = [1, 2, 3, 5, 10];

export function libraryVersion(library: LibraryState): string {
  return library.version ?? DEFAULT_VERSION;
}

export function versesPerDay(library: LibraryState): number {
  return library.versesPerDay ?? DEFAULT_VERSES_PER_DAY;
}

export function versesLearnedToday(library: LibraryState, now: Date = new Date()): number {
  return library.versesByDay?.[todayDateKey(now)] ?? 0;
}
