import type { VerseRef, VerseSegment } from "@/types";
import type { SrsPhase } from "@/lib/srs";
import { loadRangeVerses } from "@/lib/usePassageVerses";
import { verseWordCounts } from "@/lib/passageWords";
import { libraryVersion } from "@/lib/librarySettings";
import { useProgressStore } from "@/store/useProgressStore";
import { addPassage } from "@/store/libraryActions";

// Loads the range's text (so its verses and words are known, and it's cached for learning), then
// adds it as one passage per chapter. Returns where to go next: the passage if there's one,
// otherwise the book's page.
export async function addRangeToLibrary(book: string, start: VerseRef, end: VerseRef, known?: SrsPhase): Promise<string> {
  const version = libraryVersion(useProgressStore.getState().library);
  const verses = await loadRangeVerses({ book, version, start, end });
  const byChapter = new Map<number, VerseSegment[]>();
  verses.forEach((verse) => byChapter.set(verse.chapter, [...(byChapter.get(verse.chapter) ?? []), verse]));
  if (byChapter.size === 0) return `/passage/${addPassage(book, start, end, [], known)}`;
  const ids = [...byChapter.entries()].map(([chapter, chapterVerses]) =>
    addPassage(book, { chapter, verse: chapterVerses[0].verseNumber }, { chapter, verse: chapterVerses[chapterVerses.length - 1].verseNumber }, verseWordCounts(chapterVerses), known),
  );
  return ids.length === 1 ? `/passage/${ids[0]}` : `/library/book/${encodeURIComponent(book)}`;
}
