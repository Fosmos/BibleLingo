import type { VerseRef } from "@/types";
import type { SrsPhase } from "@/lib/srs";
import { loadRangeVerses } from "@/lib/usePassageVerses";
import { verseWordCounts } from "@/lib/passageWords";
import { libraryVersion } from "@/lib/librarySettings";
import { useProgressStore } from "@/store/useProgressStore";
import { addPassage } from "@/store/libraryActions";

// Loads the range's text (so its verses and words are known, and it's cached for learning), then adds it.
export async function addRangeToLibrary(book: string, start: VerseRef, end: VerseRef, known?: SrsPhase): Promise<string> {
  const version = libraryVersion(useProgressStore.getState().library);
  const verses = await loadRangeVerses({ book, version, start, end });
  return addPassage(book, start, end, verseWordCounts(verses), known);
}
