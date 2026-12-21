"use client";

import Link from "next/link";
import type { BibleBook } from "@/types";
import { getChapterVerseNumbers } from "@/lib/chapterVerseIndex";
import { useChapterLengths } from "@/lib/useChapterLengths";

const COLUMNS = 10;
const TILE =
  "flex aspect-square items-center justify-center rounded font-display text-xs font-semibold";

interface BookChaptersProps {
  book: BibleBook;
  // Learned verses as "book|chapter:verse".
  learned: Map<string, number>;
  // Due verses, shown orange.
  due?: Map<string, number>;
  openChapter: number | null;
  onOpenChapter: (chapter: number | null) => void;
  known: boolean;
}

function chapterTone(
  book: string,
  chapter: number,
  learned: Map<string, number>,
  open: boolean,
  due?: Map<string, number>,
): string {
  if (open) return "bg-lb-blue text-white";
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

// A book's chapter grid; tapping a chapter opens its verses right under that row, and tapping a
// verse opens the chapter at that verse.
export function BookChapters({
  book,
  learned,
  due,
  openChapter,
  onOpenChapter,
  known,
}: BookChaptersProps) {
  const lengths = useChapterLengths(
    book.name,
    openChapter ? [openChapter] : [],
  );
  const chapters = Array.from(
    { length: book.chapterCount },
    (_, index) => index + 1,
  );
  const rows = Array.from(
    { length: Math.ceil(chapters.length / COLUMNS) },
    (_, index) => chapters.slice(index * COLUMNS, (index + 1) * COLUMNS),
  );
  return (
    <div className="flex flex-col gap-1 pb-3">
      {rows.map((row) => (
        <div key={row[0]} className="flex flex-col gap-1">
          <div className="grid grid-cols-10 gap-1">
            {row.map((chapter) => (
              <button
                key={chapter}
                type="button"
                onClick={() =>
                  onOpenChapter(openChapter === chapter ? null : chapter)
                }
                className={`${TILE} ${chapterTone(book.name, chapter, learned, openChapter === chapter, due)}`}
              >
                {chapter}
              </button>
            ))}
          </div>
          {openChapter !== null && row.includes(openChapter) && (
            <div className="flex flex-col gap-1 border-y-2 border-lb-line py-2">
              <p className="text-xs font-black tracking-[0.08em] text-lb-muted">
                {book.name.toUpperCase()} {openChapter} · VERSES
              </p>
              {lengths[openChapter] ? (
                <div className="grid grid-cols-10 gap-1">
                  {Array.from(
                    { length: lengths[openChapter] },
                    (_, index) => index + 1,
                  ).map((verse) => (
                    <Link
                      key={verse}
                      href={`/library/read?book=${encodeURIComponent(book.name)}&chapter=${openChapter}&verse=${verse}${known ? "&known=1" : ""}`}
                      className={`${TILE} ${due?.has(`${book.name}|${openChapter}:${verse}`) ? "bg-lb-orange text-white" : learned.has(`${book.name}|${openChapter}:${verse}`) ? "bg-lb-green text-white" : "bg-lb-chip text-lb-ink"}`}
                    >
                      {verse}
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="py-2 text-center text-sm font-bold text-lb-muted">
                  Loading verses…
                </p>
              )}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
