"use client";

import { useEffect, useState } from "react";
import type { VerseSegment } from "@/types";
import { ensureChapterLoaded } from "@/lib/bibleApiClient";
import { useProgressStore } from "@/store/useProgressStore";
import { libraryVersion } from "@/lib/librarySettings";

// One chapter's verses in the chosen translation (gap verses with no text left out).
export function useChapterVerses(
  book: string,
  chapter: number,
): { verses: VerseSegment[] | null; failed: boolean } {
  const version = useProgressStore((state) => libraryVersion(state.library));
  const key = `${book}|${chapter}|${version}`;
  const [loaded, setLoaded] = useState<{
    key: string;
    verses: VerseSegment[] | null;
    failed: boolean;
  }>({ key: "", verses: null, failed: false });
  useEffect(() => {
    let cancelled = false;
    ensureChapterLoaded(book, chapter, version)
      .then(
        (verses) =>
          !cancelled &&
          setLoaded({
            key,
            verses: verses.filter((verse) => verse.text.trim()),
            failed: false,
          }),
      )
      .catch(
        () => !cancelled && setLoaded({ key, verses: null, failed: true }),
      );
    return () => {
      cancelled = true;
    };
  }, [book, chapter, version, key]);
  return loaded.key === key
    ? { verses: loaded.verses, failed: loaded.failed }
    : { verses: null, failed: false };
}
