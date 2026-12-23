"use client";

import { useEffect, useState } from "react";
import { ensureChapterLoaded } from "@/lib/bibleApiClient";
import { getChapterVerseNumbers } from "@/lib/chapterVerseIndex";
import { mapWithConcurrency } from "@/lib/fetchWithConcurrency";
import { learnedVerseWords } from "@/lib/libraryStats";
import { libraryVersion } from "@/lib/librarySettings";
import { useProgressStore } from "@/store/useProgressStore";

// Whether a chapter is fully memorized can only be told once its length is known on this device.
// Loads the length of each chapter that could be complete (its verse 1 is learned), re-rendering
// the caller as they arrive, so counts are right on a new device too.
export function useLearnedChapterLengths(): void {
  const library = useProgressStore((state) => state.library);
  const version = libraryVersion(library);
  const [, setLoaded] = useState(0);
  const chapters = [...learnedVerseWords(library.passages).keys()]
    .filter((key) => key.endsWith(":1"))
    .map((key) => key.slice(0, -2))
    .join(",");
  useEffect(() => {
    let cancelled = false;
    const missing = chapters
      .split(",")
      .filter(Boolean)
      .map((key) => ({ book: key.split("|")[0], chapter: Number(key.split("|")[1]) }))
      .filter(({ book, chapter }) => !getChapterVerseNumbers(book, chapter));
    void mapWithConcurrency(missing, 4, async ({ book, chapter }) => {
      if (cancelled) return;
      try {
        await ensureChapterLoaded(book, chapter, version);
        if (!cancelled) setLoaded((count) => count + 1);
      } catch {
        // Counted once it loads, next time this opens.
      }
    });
    return () => {
      cancelled = true;
    };
  }, [chapters, version]);
}
