"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { matchBooks, parseReference } from "@/lib/parseReference";
import { rangeLabel } from "@/lib/passages";
import { POPULAR } from "@/lib/verseOfDay";
import { Screen } from "@/components/lingo/Screen";
import { SuggestionList } from "@/components/lingo/SuggestionList";
import { AddRangeButton } from "@/components/lingo/AddRangeButton";
import { AddKnownButton } from "@/components/lingo/AddKnownButton";

function pickHref(book: string, chapter?: number): string {
  return `/library/pick?book=${encodeURIComponent(book)}${chapter ? `&chapter=${chapter}` : ""}`;
}

// Find a passage: type a reference or a book, or start from suggestions.
export function FindScreen() {
  const [query, setQuery] = useState("");
  const parsed = parseReference(query);
  const exact = parsed?.start && parsed.end && parsed.start.verse > 0 ? parsed : null;
  const books = query.trim() ? matchBooks(query.replace(/\s*\d+(:\d+)?.*$/, "")).slice(0, 6) : [];
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link href="/library" aria-label="Back" className="text-lb-muted">
          <ChevronLeft size={28} />
        </Link>
        <h1 className="font-display text-[26px] font-semibold">Find a passage</h1>
      </div>
      <label className="flex h-12 items-center gap-2 rounded-2xl border-2 border-lb-blue bg-white px-4">
        <Search size={20} className="text-lb-muted" />
        <input
          autoFocus
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="John 3:16, Romans 8, Psalms…"
          className="flex-1 bg-transparent font-bold text-lb-ink outline-none placeholder:text-lb-faint"
        />
      </label>
      {exact?.start && exact.end && (
        <section className="flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-4">
          <p className="font-display text-2xl font-semibold">{rangeLabel(exact.book.name, exact.start, exact.end)}</p>
          <AddRangeButton book={exact.book.name} start={exact.start} end={exact.end} />
          <AddKnownButton book={exact.book.name} start={exact.start} end={exact.end} />
        </section>
      )}
      {books.length > 0 && (
        <ul className="flex flex-col gap-2">
          {books.map((book) => (
            <li key={book.name}>
              <Link
                href={pickHref(book.name, parsed?.book.name === book.name ? parsed.start?.chapter : undefined)}
                className="flex items-center rounded-2xl border-2 border-lb-line bg-white px-4 py-3"
              >
                <span className="flex-1 font-display text-lg font-semibold">{book.name}</span>
                <span className="text-sm font-bold text-lb-muted">Pick verses</span>
                <ChevronRight size={20} className="text-lb-faint" />
              </Link>
            </li>
          ))}
        </ul>
      )}
      {!query.trim() && (
        <>
          <p className="text-xs font-black tracking-[0.08em] text-lb-muted">POPULAR</p>
          <SuggestionList items={POPULAR.slice(0, 6)} />
          <p className="text-xs font-black tracking-[0.08em] text-lb-muted">ANY BOOK</p>
          <div className="grid grid-cols-3 gap-2">
            {BIBLE_BOOKS.map((book) => (
              <Link key={book.name} href={pickHref(book.name)} className="truncate rounded-xl bg-lb-chip px-2 py-2 text-center text-sm font-extrabold">
                {book.name}
              </Link>
            ))}
          </div>
        </>
      )}
    </Screen>
  );
}
