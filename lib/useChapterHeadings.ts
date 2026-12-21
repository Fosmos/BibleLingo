"use client";

import { useEffect, useState } from "react";
import { useProgressStore } from "@/store/useProgressStore";
import type { VerseSegment } from "@/types";
import { libraryVersion } from "@/lib/librarySettings";

export interface ChapterHeading {
  heading: string;
  startVerse: number;
}

const STORAGE_KEY = "lingo:chapterHeadings:v1";
const memory = new Map<string, ChapterHeading[]>();

function readStored(): Record<string, ChapterHeading[]> {
  try {
    return JSON.parse(
      window.localStorage.getItem(STORAGE_KEY) ?? "{}",
    ) as Record<string, ChapterHeading[]>;
  } catch {
    return {};
  }
}

function store(key: string, headings: ChapterHeading[]): void {
  memory.set(key, headings);
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ ...readStored(), [key]: headings }),
    );
  } catch {
    // Storage full: they're fetched again next time.
  }
}

// The chosen translation's own section headings for a chapter (none for a translation without
// them, like the KJV, or if they can't be loaded). Kept on the device once fetched.
export function useChapterHeadings(
  book: string,
  chapter: number,
): ChapterHeading[] {
  const version = useProgressStore((state) => libraryVersion(state.library));
  const key = `${version}|${book}|${chapter}`;
  const [loaded, setLoaded] = useState<{
    key: string;
    headings: ChapterHeading[];
  }>({ key: "", headings: [] });
  useEffect(() => {
    const cached = memory.get(key) ?? readStored()[key];
    if (cached) {
      memory.set(key, cached);
      queueMicrotask(() => setLoaded({ key, headings: cached }));
      return;
    }
    let cancelled = false;
    fetch(
      `/api/bible/pericopes?book=${encodeURIComponent(book)}&chapter=${chapter}&version=${encodeURIComponent(version)}`,
    )
      .then((response) => (response.ok ? response.json() : { pericopes: [] }))
      .then((json: { pericopes?: ChapterHeading[] }) => {
        const headings = json.pericopes ?? [];
        if (headings.length) store(key, headings);
        if (!cancelled) setLoaded({ key, headings });
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [book, chapter, version, key]);
  return loaded.key === key ? loaded.headings : [];
}

// A chapter's verses split where its headings start, each part with its heading (if any).
export function sectionsOf(
  verses: VerseSegment[],
  headings: ChapterHeading[],
): { heading: string | null; verses: VerseSegment[] }[] {
  const sections: { heading: string | null; verses: VerseSegment[] }[] = [];
  verses.forEach((verse) => {
    const heading =
      headings.find((entry) => entry.startVerse === verse.verseNumber)
        ?.heading ?? null;
    if (heading || sections.length === 0)
      sections.push({ heading, verses: [] });
    sections[sections.length - 1].verses.push(verse);
  });
  return sections;
}
