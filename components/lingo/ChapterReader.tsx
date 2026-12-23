"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { BibleBook, VerseSegment } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { learnedVerseWords } from "@/lib/libraryStats";
import { useChapterVerses } from "@/lib/useChapterVerses";
import { sectionsOf, useChapterHeadings } from "@/lib/useChapterHeadings";
import {
  inSelection,
  tapVerse,
  type RangeSelection,
} from "@/lib/rangeSelection";
import { chapterStats, memorizedVersesLabel } from "@/lib/chapterStats";
import { ChapterStatBar } from "@/components/lingo/ChapterStatBar";
import { Screen } from "@/components/lingo/Screen";
import { SelectionCard } from "@/components/lingo/SelectionCard";

interface ChapterReaderProps {
  book: BibleBook;
  chapter: number;
  // The verse searched for: scrolled to and highlighted.
  verse: number | null;
  // Adding verses already memorized (from the Library's separate option).
  known: boolean;
}

const EMPTY: RangeSelection = { from: null, to: null, slot: "from" };

function readHref(book: string, chapter: number, known: boolean): string {
  return `/library/read?book=${encodeURIComponent(book)}&chapter=${chapter}${known ? "&known=1" : ""}`;
}

// A chapter to read, like a Bible app: opens at the searched verse, if any. Tap the first
// verse to memorize, then the last, and add them. Memorized verses are highlighted light green.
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
  const [selection, setSelection] = useState<RangeSelection>(EMPTY);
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
  const renderVerse = (segment: VerseSegment) => {
    const ref = { chapter, verse: segment.verseNumber };
    const picked = inSelection(selection, ref);
    const memorized = learned.has(
      `${book.name}|${chapter}:${segment.verseNumber}`,
    );
    return (
      <span
        key={segment.id}
        id={`v${segment.verseNumber}`}
        onClick={() => setSelection(tapVerse(selection, ref))}
        className={`cursor-pointer ${picked ? "underline decoration-dotted decoration-lb-ink decoration-2 underline-offset-[6px]" : ""} ${memorized ? "bg-lb-green-soft" : segment.verseNumber === verse && !picked ? "bg-lb-sun-soft" : ""}`}
      >
        <sup
          className={`mr-0.5 font-display text-xs font-semibold ${memorized ? "text-lb-green" : "text-lb-faint"}`}
        >
          {segment.verseNumber}
        </sup>
        {segment.text}{" "}
      </span>
    );
  };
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
        Tap the first verse {known ? "you know" : "to memorize"}, then the last.
      </p>
      {failed && (
        <p className="font-bold text-lb-orange">
          Couldn&apos;t load this chapter.
        </p>
      )}
      {!verses && !failed && (
        <p className="font-bold text-lb-muted">Loading…</p>
      )}
      {verses &&
        sectionsOf(verses, headings).map((section) => (
          <section key={section.verses[0].id} className="flex flex-col gap-1">
            {section.heading && (
              <h2 className="pt-1 font-display text-lg font-semibold text-lb-ink">
                {section.heading}
              </h2>
            )}
            <p className="text-lg font-semibold leading-loose">
              {section.verses.map(renderVerse)}
            </p>
          </section>
        ))}
      {selection.from && (
        <SelectionCard
          book={book.name}
          from={selection.from}
          to={selection.to ?? selection.from}
          known={known}
          onClear={() => setSelection(EMPTY)}
        />
      )}
    </Screen>
  );
}
