"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { BibleBook } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { learnedVerseWords } from "@/lib/libraryStats";
import { BookChapters } from "@/components/lingo/BookChapters";

interface BookChapterListProps {
  books: BibleBook[];
  // A book to show already open (e.g. the only match for what's typed).
  openBook?: string;
  // A chapter typed in the search ("John 3"), shown open until another is tapped.
  typedChapter?: number;
  // Adding verses already memorized: verses open the reader in that mode.
  known: boolean;
  // Due verses ("book|chapter:verse"): shown orange, and each book counts what's due.
  due?: Map<string, number>;
  // Shown when no book is listed.
  empty?: string;
}

// The Bible's books by testament. Tap a book for its chapters, a chapter for its verses, and a
// verse to read the chapter from there. What's memorized shows green.
export function BookChapterList({
  books,
  openBook,
  typedChapter,
  known,
  due,
  empty = "No book matches that.",
}: BookChapterListProps) {
  const passages = useProgressStore((state) => state.library.passages);
  const learned = learnedVerseWords(passages);
  const [open, setOpen] = useState<string | null>(null);
  const [chapter, setChapter] = useState<number | null>(null);
  const current = open ?? openBook ?? null;
  const shownChapter =
    chapter ?? (open === null ? (typedChapter ?? null) : null);
  const toggleBook = (name: string) => {
    setOpen(current === name ? "" : name);
    setChapter(null);
  };
  const sections = [
    {
      title: "OLD TESTAMENT",
      books: books.filter((book) => book.testament === "old"),
    },
    {
      title: "NEW TESTAMENT",
      books: books.filter((book) => book.testament === "new"),
    },
  ].filter((section) => section.books.length > 0);
  if (sections.length === 0)
    return <p className="py-6 text-center font-bold text-lb-muted">{empty}</p>;
  return (
    <div className="flex flex-col gap-4">
      {sections.map((section) => (
        <section key={section.title} className="flex flex-col">
          <p className="pb-1 text-xs font-black tracking-[0.08em] text-lb-muted">
            {section.title}
          </p>
          {section.books.map((book) => {
            const isOpen = current === book.name;
            const count = (verses: Map<string, number>) =>
              [...verses.keys()].filter((key) =>
                key.startsWith(`${book.name}|`),
              ).length;
            const memorized = count(learned);
            const dueHere = due ? count(due) : 0;
            return (
              <div key={book.name} className="border-b-2 border-lb-line">
                <button
                  type="button"
                  onClick={() => toggleBook(book.name)}
                  className="flex w-full items-center gap-2 py-3 text-left"
                >
                  <span className={`flex-1 font-display text-lg font-semibold`}>
                    {book.name}
                  </span>
                  {due
                    ? dueHere > 0 && (
                        <span className="text-xs font-black text-lb-orange">
                          {dueHere} due
                        </span>
                      )
                    : memorized > 0 && (
                        <span className="text-xs font-black text-lb-green">
                          {memorized} memorized
                        </span>
                      )}
                  <ChevronDown
                    size={20}
                    className={`text-lb-faint transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <>
                    <BookChapters
                      book={book}
                      learned={learned}
                      due={due}
                      known={known}
                      openChapter={shownChapter}
                      onOpenChapter={(next) => {
                        setOpen(book.name);
                        setChapter(next);
                      }}
                    />
                    {passages.some((passage) => passage.book === book.name) && (
                      <Link
                        href={`/library/book/${encodeURIComponent(book.name)}`}
                        className="-mt-1 flex items-center justify-end gap-0.5 pb-3 text-sm font-black text-lb-blue"
                      >
                        Your passages <ChevronRight size={16} />
                      </Link>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
