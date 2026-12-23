"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BibleBook } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { learnedVerseWords } from "@/lib/libraryStats";
import { useChapterVerses } from "@/lib/useChapterVerses";
import { useChapterHeadings } from "@/lib/useChapterHeadings";
import { chapterStats, memorizedVersesLabel } from "@/lib/chapterStats";
import { ChapterStatBar } from "@/components/lingo/ChapterStatBar";
import { Screen } from "@/components/lingo/Screen";
import {
  SelectableChapter,
  type VerseRange,
} from "@/components/lingo/SelectableChapter";
import { SelectionCard } from "@/components/lingo/SelectionCard";

interface ChapterReaderProps {
  book: BibleBook;
  chapter: number;
  // The verse searched for: scrolled to and highlighted.
  verse: number | null;
  // Adding verses already memorized (from the Library's separate option).
  known: boolean;
}

function readHref(book: string, chapter: number, known: boolean): string {
  return `/library/read?book=${encodeURIComponent(book)}&chapter=${chapter}${known ? "&known=1" : ""}`;
}

// A chapter to read, like a Bible app: opens at the searched verse, if any. Tap a verse to
// memorize, drag the lines to take in more, and add them. Memorized verses are highlighted light green.
export function ChapterReader({
  book,
  chapter,
  verse,
  known,
}: ChapterReaderProps) {
  const { verses, failed } = useChapterVerses(book.name, chapter);
  const headings = useChapterHeadings(book.name, chapter);
  const library = useProgressStore((state) => state.library);
  const learned = learnedVerseWords(library.passages);
  const stats = chapterStats(library, book.name, chapter);
  const [selection, setSelection] = useState<VerseRange | null>(null);
  useEffect(() => {
    if (verses && verse)
      document.getElementById(`v${verse}`)?.scrollIntoView({ block: "center" });
  }, [verses, verse]);
  const nav = (target: number, icon: React.ReactNode, label: string) =>
    target >= 1 && target <= book.chapterCount ? (
      <Link
        href={readHref(book.name, target, known)}
        aria-label={label}
        className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-lb-line bg-white text-lb-muted"
      >
        {icon}
      </Link>
    ) : (
      <span className="h-10 w-10" />
    );
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link
          href={known ? "/library/find?known=1" : "/library"}
          aria-label="Back"
          className="text-lb-muted"
        >
          <ChevronLeft size={28} />
        </Link>
        <h1 className="flex-1 font-display text-[26px] font-semibold">
          {book.name} {chapter}
        </h1>
        {nav(chapter - 1, <ChevronLeft size={20} />, "Previous chapter")}
        {nav(chapter + 1, <ChevronRight size={20} />, "Next chapter")}
      </div>
      {stats && (
        <ChapterStatBar
          stats={stats}
          verses={
            verses &&
            memorizedVersesLabel(
              verses.map((segment) => segment.verseNumber),
              (number) => learned.has(`${book.name}|${chapter}:${number}`),
            )
          }
        />
      )}
      <p className="-mt-2 text-sm font-bold text-lb-muted">
        Tap a verse {known ? "you know" : "to memorize"}, then drag the lines to
        choose more.
      </p>
      {failed && (
        <p className="font-bold text-lb-orange">
          Couldn&apos;t load this chapter.
        </p>
      )}
      {!verses && !failed && (
        <p className="font-bold text-lb-muted">Loading…</p>
      )}
      {verses && (
        <SelectableChapter
          verses={verses}
          headings={headings}
          isMemorized={(number) =>
            learned.has(`${book.name}|${chapter}:${number}`)
          }
          searched={verse}
          range={selection}
          onSelect={setSelection}
        />
      )}
      {selection && (
        <SelectionCard
          book={book.name}
          from={{ chapter, verse: selection.from }}
          to={{ chapter, verse: selection.to }}
          known={known}
          onClear={() => setSelection(null)}
        />
      )}
    </Screen>
  );
}
