"use client";

import { useEffect, useState } from "react";
import { ensureChapterLoaded } from "@/lib/bibleApiClient";
import { useProgressStore } from "@/store/useProgressStore";
import { libraryVersion } from "@/lib/librarySettings";

// How many verses each requested chapter has, fetched as needed (and cached for learning).
export function useChapterLengths(book: string, chapters: number[]): Record<number, number> {
  const version = useProgressStore((state) => libraryVersion(state.library));
  const [lengths, setLengths] = useState<Record<string, number>>({});
  const wanted = chapters.filter((chapter) => lengths[`${book}|${chapter}`] === undefined).join(",");

  useEffect(() => {
    if (!wanted) return;
    let cancelled = false;
    wanted.split(",").forEach((value) => {
      const chapter = Number(value);
      ensureChapterLoaded(book, chapter, version)
        .then((verses) => !cancelled && setLengths((previous) => ({ ...previous, [`${book}|${chapter}`]: verses.length })))
        .catch(() => undefined);
    });
    return () => {
      cancelled = true;
    };
  }, [book, wanted, version]);

  return Object.fromEntries(chapters.map((chapter) => [chapter, lengths[`${book}|${chapter}`]]).filter(([, n]) => n !== undefined));
}
