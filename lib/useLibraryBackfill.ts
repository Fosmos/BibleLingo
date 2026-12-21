"use client";

import { useEffect } from "react";
import { useProgressStore } from "@/store/useProgressStore";
import { loadRangeVerses } from "@/lib/usePassageVerses";
import { verseWordCounts } from "@/lib/passageWords";
import { setPassageWords, splitMultiChapterPassages } from "@/store/libraryActions";

// Passages saved before word counts existed (or after a translation change) get theirs once
// their text loads — which also records each chapter's length for the chapters count. Then any
// passage spanning chapters is split into one per chapter.
export function useLibraryBackfill(): void {
  const missing = useProgressStore((state) =>
    state.library.passages
      .filter((passage) => !passage.verseWords)
      .map((passage) => passage.id)
      .join(","),
  );
  useEffect(() => {
    if (!missing) {
      splitMultiChapterPassages();
      return;
    }
    let cancelled = false;
    (async () => {
      for (const id of missing.split(",")) {
        const passage = useProgressStore.getState().library.passages.find((p) => p.id === id);
        if (!passage || cancelled) continue;
        try {
          const verses = await loadRangeVerses(passage);
          if (!cancelled && verses.length) setPassageWords(id, verseWordCounts(verses));
        } catch {
          // Try again next time Home opens.
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [missing]);
}
