"use client";

import { useEffect, useState } from "react";
import type { LibraryPassage, VerseSegment } from "@/types";
import { ensureChapterLoaded, BibleFetchError } from "@/lib/bibleApiClient";
import { mapWithConcurrency } from "@/lib/fetchWithConcurrency";
import { passageChapters } from "@/lib/passages";

type Range = Pick<LibraryPassage, "book" | "version" | "start" | "end">;

// Every verse of the range, in order, skipping a translation's empty gap verses.
export async function loadRangeVerses(range: Range): Promise<VerseSegment[]> {
  const chapters = await mapWithConcurrency(passageChapters(range), 4, (chapter) => ensureChapterLoaded(range.book, chapter, range.version));
  return chapters.flat().filter((verse) => {
    if (!verse.text.trim()) return false;
    const afterStart = verse.chapter > range.start.chapter || (verse.chapter === range.start.chapter && verse.verseNumber >= range.start.verse);
    const beforeEnd = verse.chapter < range.end.chapter || (verse.chapter === range.end.chapter && verse.verseNumber <= range.end.verse);
    return afterStart && beforeEnd;
  });
}

export interface PassageVerses {
  verses: VerseSegment[] | null;
  error: string | null;
}

export function usePassageVerses(range: Range | undefined): PassageVerses {
  const key = range ? `${range.book}|${range.version}|${range.start.chapter}:${range.start.verse}|${range.end.chapter}:${range.end.verse}` : "";
  const [loaded, setLoaded] = useState<{ key: string } & PassageVerses>({ key: "", verses: null, error: null });

  useEffect(() => {
    if (!range) return;
    let cancelled = false;
    loadRangeVerses(range)
      .then((verses) => !cancelled && setLoaded({ key, verses, error: null }))
      .catch((err) => !cancelled && setLoaded({ key, verses: null, error: err instanceof BibleFetchError ? err.message : "Couldn't load this passage." }));
    return () => {
      cancelled = true;
    };
    // The key holds everything the range's text depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return loaded.key === key ? { verses: loaded.verses, error: loaded.error } : { verses: null, error: null };
}
