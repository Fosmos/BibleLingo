"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { BibleBook, VerseRef } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { learnedVerseWords } from "@/lib/libraryStats";
import { bookSummary } from "@/lib/bookSummary";
import { BookChapters } from "@/components/lingo/BookChapters";

interface BookChapterListProps {
  books: BibleBook[];
  // A book to show already open (e.g. the only match for what's typed).
  openBook?: string;
  // A reference typed in the search ("John 3"): its chapter is highlighted.
  typed?: VerseRef;
  // Adding verses already memorized: chapters open the reader in that mode.
  known: boolean;
  // Due verses ("book|chapter:verse"): shown orange, and each book counts what's due.
  due?: ReadonlyMap<string, unknown>;
  // Reviewable verses ("book|chapter:verse" → passage id): tapping a chapter with any starts a
  // review of those passages.
  reviewable?: Map<string, string>;
  // Label each book "Book memorized", "3 chapters, 4 verses" or "12 verses" (Memorized tab).
  summarize?: boolean;
  // Shown when no book is listed.
  empty?: string;
}

// The Bible's books by testament. Tap a book for its chapters and a chapter to read it. What's
// memorized shows green.
export function BookChapterList({
  books,
  openBook,
  typed,
  known,
  due,
  reviewable,
  summarize,
  empty = "No book matches that.",
}: BookChapterListProps) {
  const passages = useProgressStore((state) => state.library.passages);
  const learned = learnedVerseWords(passages);
  const [open, setOpen] = useState<string | null>(null);
  const current = open ?? openBook ?? null;
  const toggleBook = (name: string) => {
    setOpen(current === name ? "" : name);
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
            const label = due
              ? bookSummary(book, due, false)
              : summarize
                ? bookSummary(book, learned, true)
                : (() => {
                    const count = [...learned.keys()].filter((key) =>
                      key.startsWith(`${book.name}|`),
                    ).length;
                    return count ? `${count} Memorized` : null;
                  })();
            return (
              <div key={book.name} className="border-b-2 border-lb-line">
                <button
                  type="button"
                  onClick={() => toggleBook(book.name)}
                  className="flex w-full items-center gap-2 py-3 text-left"
                >
                  <span className="flex-1 font-display text-lg font-semibold">
                    {book.name}
                  </span>
                  {label && (
                    <span
                      className={`text-xs font-black ${due ? "text-lb-orange" : "text-lb-green"}`}
                    >
                      {label}
                    </span>
                  )}
                  <ChevronDown
                    size={20}
                    className={`text-lb-faint transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                {isOpen && (
                  <BookChapters
                    book={book}
                    learned={learned}
                    due={due}
                    reviewable={reviewable}
                    known={known}
                    typed={typed}
                  />
                )}
              </div>
            );
          })}
        </section>
      ))}
    </div>
  );
}
