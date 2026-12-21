"use client";

import { useState, type ReactNode } from "react";
import { Search } from "lucide-react";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { parseReference, searchBooks } from "@/lib/parseReference";
import { rangeLabel } from "@/lib/passages";
import { BookChapterList } from "@/components/lingo/BookChapterList";
import { AddRangeButton } from "@/components/lingo/AddRangeButton";
import { AddKnownButton } from "@/components/lingo/AddKnownButton";

interface FindPanelProps {
  // Adding verses already memorized: the Library's separate option.
  known: boolean;
  // Search to start with (a book page's + opens its book).
  initialQuery: string;
  autoFocus: boolean;
  // Shown right under the search bar.
  belowSearch?: ReactNode;
}

// Find a passage the way Bible apps do: a search bar over the book list. Tap a book for its
// chapters, a chapter for its verses; a full reference (John 3:16) can be added straight away.
export function FindPanel({
  known,
  initialQuery,
  autoFocus,
  belowSearch,
}: FindPanelProps) {
  const [query, setQuery] = useState(initialQuery);
  const parsed = parseReference(query);
  const exact =
    parsed?.start && parsed.end && parsed.start.verse > 0 ? parsed : null;
  // Typing narrows the book list (by the book part of a reference, if one is typed).
  const bookQuery = query.replace(/\s*\d+(:\d+)?\S*$/, "").trim();
  const books = parsed?.start
    ? [parsed.book]
    : bookQuery
      ? searchBooks(bookQuery)
      : BIBLE_BOOKS;
  return (
    <>
      <label className="flex h-12 items-center gap-2 rounded-2xl border-2 border-lb-blue bg-white px-4">
        <Search size={20} className="text-lb-muted" />
        <input
          autoFocus={autoFocus}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search books or John 3:16"
          className="flex-1 bg-transparent font-bold text-lb-ink outline-none placeholder:text-lb-faint"
        />
      </label>
      {belowSearch}
      {exact?.start && exact.end && (
        <section className="flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-4">
          <p className="font-display text-2xl font-semibold">
            {rangeLabel(exact.book.name, exact.start, exact.end)}
          </p>
          {known ? (
            <AddKnownButton
              book={exact.book.name}
              start={exact.start}
              end={exact.end}
            />
          ) : (
            <AddRangeButton
              book={exact.book.name}
              start={exact.start}
              end={exact.end}
            />
          )}
        </section>
      )}
      <BookChapterList
        key={
          parsed?.start ? `${parsed.book.name}${parsed.start.chapter}` : "list"
        }
        books={books}
        openBook={books.length === 1 ? books[0].name : undefined}
        typedChapter={parsed?.start?.chapter}
        known={known}
      />
    </>
  );
}
