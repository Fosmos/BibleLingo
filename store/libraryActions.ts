import type { LibraryPassage, LibraryState, VerseRef } from "@/types";
import { persist, useProgressStore } from "@/store/useProgressStore";
import { createInitialSRSState, createSeedSRSState, scheduleReview, type SrsPhase } from "@/lib/srs";
import { todayDateKey } from "@/lib/dateKey";
import { libraryVersion } from "@/lib/librarySettings";
import { splitByChapter } from "@/lib/splitPassage";

export const POINTS_PER_VERSE = 10;

// Every library change goes through here: it saves progress (and syncs a signed-in account).
function updateLibrary(change: (library: LibraryState) => LibraryState): void {
  const state = useProgressStore.getState();
  useProgressStore.setState(persist({ ...state, library: change(state.library) }));
}

// `verseWords`: each verse's "chapter:verse" and word count. `known`: the reader already has it
// memorized, so it starts fully learned, reviewed on that cadence.
export function addPassage(book: string, start: VerseRef, end: VerseRef, verseWords: [string, number][], known?: SrsPhase): string {
  const verseCount = Math.max(verseWords.length, 1);
  const existing = useProgressStore
    .getState()
    .library.passages.find((p) => p.book === book && p.start.chapter === start.chapter && p.start.verse === start.verse && p.end.chapter === end.chapter && p.end.verse === end.verse);
  if (existing) {
    if (known) patchPassage(existing.id, () => ({ learnedCount: existing.verseCount, srs: createSeedSRSState(known), lastAccuracy: null }));
    return existing.id;
  }
  const passage: LibraryPassage = {
    id: crypto.randomUUID(),
    book,
    version: libraryVersion(useProgressStore.getState().library),
    start,
    end,
    verseCount,
    learnedCount: known ? verseCount : 0,
    srs: known ? createSeedSRSState(known) : null,
    lastAccuracy: null,
    addedAt: new Date().toISOString(),
    verseWords,
  };
  updateLibrary((library) => ({ ...library, passages: [...library.passages, passage], currentId: library.currentId ?? passage.id }));
  return passage.id;
}

export function removePassage(id: string): void {
  updateLibrary((library) => ({
    ...library,
    passages: library.passages.filter((p) => p.id !== id),
    currentId: library.currentId === id ? null : library.currentId,
  }));
}

export function setCurrentPassage(id: string): void {
  updateLibrary((library) => ({ ...library, currentId: id }));
}

function patchPassage(id: string, patch: (passage: LibraryPassage) => Partial<LibraryPassage>): void {
  updateLibrary((library) => ({ ...library, passages: library.passages.map((p) => (p.id === id ? { ...p, ...patch(p) } : p)) }));
}

// The next verse is learned: it joins the passage's review, and counts toward today's verses.
export function learnNextVerse(id: string): void {
  const now = new Date();
  patchPassage(id, (p) => ({
    learnedCount: Math.min(p.learnedCount + 1, p.verseCount),
    srs: p.srs ?? { ...createInitialSRSState(now), lastReviewedAt: now.toISOString() },
  }));
  const key = todayDateKey(now);
  updateLibrary((library) => ({ ...library, versesByDay: { ...library.versesByDay, [key]: (library.versesByDay?.[key] ?? 0) + 1 } }));
  addPoints(POINTS_PER_VERSE);
}

export function recordPassageReview(id: string, accuracy: number): void {
  const threshold = useProgressStore.getState().srsPromotionThreshold;
  patchPassage(id, (p) => ({ srs: scheduleReview(p.srs ?? createInitialSRSState(), accuracy, new Date(), threshold), lastAccuracy: accuracy }));
}

export function addPoints(points: number): void {
  if (points <= 0) return;
  const key = todayDateKey();
  updateLibrary((library) => ({ ...library, pointsByDay: { ...library.pointsByDay, [key]: (library.pointsByDay[key] ?? 0) + points } }));
  useProgressStore.getState().incrementStreak();
}

export function setPassageWords(id: string, verseWords: [string, number][]): void {
  patchPassage(id, (p) => ({ verseWords, verseCount: Math.max(verseWords.length, 1), learnedCount: Math.min(p.learnedCount, Math.max(verseWords.length, 1)) }));
}

// A new translation applies to every passage; word counts are refreshed from the new text.
export function setTranslation(version: string): void {
  updateLibrary((library) => ({ ...library, version, passages: library.passages.map((p) => ({ ...p, version, verseWords: undefined })) }));
}

export function setVersesPerDay(count: number): void {
  updateLibrary((library) => ({ ...library, versesPerDay: count }));
}

// Passages saved before ranges were split by chapter become one passage per chapter.
export function splitMultiChapterPassages(): void {
  if (!useProgressStore.getState().library.passages.some((p) => splitByChapter(p).length > 1)) return;
  updateLibrary((library) => {
    const passages = library.passages.flatMap(splitByChapter);
    const current = library.passages.find((p) => p.id === library.currentId);
    if (!current || current.start.chapter === current.end.chapter) return { ...library, passages };
    // The current passage was split: carry on with its first part that isn't fully learned.
    const parts = passages.filter((p) => p.book === current.book && p.start.chapter >= current.start.chapter && p.end.chapter <= current.end.chapter);
    const next = parts.find((p) => p.learnedCount < p.verseCount) ?? parts[0];
    return { ...library, passages, currentId: next?.id ?? null };
  });
}
