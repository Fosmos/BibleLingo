"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { chapterRuns, libraryBooks } from "@/lib/passages";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

const ORDER = BIBLE_BOOKS.map((book) => book.name);

function plural(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

// Single-chapter books (Jude, Philemon…) don't need a chapter list.
const CHAPTERS = new Map(
  BIBLE_BOOKS.map((book) => [book.name, book.chapterCount]),
);

// Library's first tab: the books you have verses in. Tap one to see its passages.
export function LibraryBookList() {
  const library = useProgressStore((state) => state.library);
  const books = libraryBooks(library, ORDER);
  if (books.length === 0) {
    return (
      <div className="flex flex-col gap-3 py-6 text-center font-bold text-lb-muted">
        <p>No verses yet.</p>
        <ChunkyButton tone="blue" href="/library/find">
          Find a passage
        </ChunkyButton>
      </div>
    );
  }
  return (
    <ul className="flex flex-col gap-2">
      {books.map((entry) => {
        return (
          <li key={entry.book}>
            <Link
              href={`/library/book/${encodeURIComponent(entry.book)}`}
              className="flex items-center gap-3 rounded-2xl border-2 border-lb-line bg-white px-4 py-3"
            >
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="font-display text-xl font-semibold">
                  {entry.book}
                </span>
                <span className="flex flex-wrap gap-x-3 text-sm font-extrabold">
                  <span
                    className={
                      entry.learnedVerses ? "text-lb-green" : "text-lb-muted"
                    }
                  >
                    {plural(entry.learnedVerses, "verse")} memorized
                  </span>
                  {entry.learningVerses > 0 && (
                    <span className="text-lb-blue">
                      {entry.learningVerses} learning
                    </span>
                  )}
                </span>
                {(CHAPTERS.get(entry.book) ?? 1) > 1 && (
                  <span className="mt-1.5 flex flex-wrap gap-1">
                    {entry.chapters.length === CHAPTERS.get(entry.book) ? (
                      <span
                        className={`rounded-md px-1.5 py-0.5 text-xs font-black ${entry.learningVerses ? "bg-lb-chip text-lb-muted" : "bg-lb-green-soft text-lb-green-dark"}`}
                      >
                        Whole book
                      </span>
                    ) : (
                      chapterRuns(entry.chapters).map((run) => (
                        <span
                          key={run}
                          className="rounded-md bg-lb-chip px-1.5 py-0.5 text-xs font-black text-lb-muted"
                        >
                          {entry.book === "Psalms" ? "Ps" : "Ch"} {run}
                        </span>
                      ))
                    )}
                  </span>
                )}
              </span>
              {entry.due > 0 && (
                <span className="rounded-full bg-lb-orange-soft px-2.5 py-1 text-xs font-black text-lb-orange">
                  {entry.due} due
                </span>
              )}
              <ChevronRight size={20} className="text-lb-faint" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
