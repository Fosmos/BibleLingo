"use client";

import Link from "next/link";
import type { BibleBook, VerseRef } from "@/types";
import { getChapterVerseNumbers } from "@/lib/chapterVerseIndex";

const TILE =
  "flex aspect-square items-center justify-center rounded font-display text-xs font-semibold";

interface BookChaptersProps {
  book: BibleBook;
  // Learned verses as "book|chapter:verse".
  learned: Map<string, number>;
  // Due verses, shown orange.
  due?: ReadonlyMap<string, unknown>;
  // Verse → passage id: tapping a chapter with any starts those reviews.
  reviewable?: Map<string, string>;
  // The reference typed in the search, its chapter highlighted (verse 0: chapter only).
  typed?: VerseRef;
  known: boolean;
}

function chapterTone(
  book: string,
  chapter: number,
  learned: Map<string, number>,
  typed: boolean,
  due?: ReadonlyMap<string, unknown>,
): string {
  if (typed) return "bg-lb-blue text-white";
  if (
    due &&
    [...due.keys()].some((key) => key.startsWith(`${book}|${chapter}:`))
  )
    return "bg-lb-orange text-white";
  const numbers = getChapterVerseNumbers(book, chapter);
  const hits = [...learned.keys()].filter((key) =>
    key.startsWith(`${book}|${chapter}:`),
  ).length;
  if (
    hits > 0 &&
    numbers?.length &&
    numbers.every((verse) => learned.has(`${book}|${chapter}:${verse}`))
  )
    return "bg-lb-green text-white";
  if (hits > 0) return "border-2 border-lb-green bg-white text-lb-green";
  return "bg-lb-chip text-lb-ink";
}

// The passages with reviewable verses in a chapter.
function idsInChapter(
  book: string,
  chapter: number,
  reviewable?: Map<string, string>,
): string[] {
  if (!reviewable) return [];
  return [
    ...new Set(
      [...reviewable.entries()]
        .filter(([key]) => key.startsWith(`${book}|${chapter}:`))
        .map(([, id]) => id),
    ),
  ];
}

// A book's chapter grid. Tapping a chapter opens it to read, or reviews it when it's reviewable.
export function BookChapters({
  book,
  learned,
  due,
  reviewable,
  typed,
  known,
}: BookChaptersProps) {
  const chapters = Array.from(
    { length: book.chapterCount },
    (_, index) => index + 1,
  );
  const readHref = (chapter: number) => {
    const verse = typed?.chapter === chapter ? typed.verse : 0;
    return `/library/read?book=${encodeURIComponent(book.name)}&chapter=${chapter}${verse ? `&verse=${verse}` : ""}${known ? "&known=1" : ""}`;
  };
  return (
    <div className="grid grid-cols-10 gap-1 pb-3">
      {chapters.map((chapter) => {
        const reviewIds = idsInChapter(book.name, chapter, reviewable);
        return (
          <Link
            key={chapter}
            href={
              reviewIds.length
                ? `/review?ids=${reviewIds.join(",")}`
                : readHref(chapter)
            }
            className={`${TILE} ${chapterTone(book.name, chapter, learned, typed?.chapter === chapter, due)}`}
          >
            {chapter}
          </Link>
        );
      })}
    </div>
  );
}
