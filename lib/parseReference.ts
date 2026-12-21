import type { BibleBook, VerseRef } from "@/types";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";

export interface ParsedReference {
  book: BibleBook;
  start?: VerseRef;
  end?: VerseRef;
}

function simplify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]/g, "");
}

// Books whose name starts with what's typed: "rom" → Romans, "1 cor" → 1 Corinthians, "psalm" → Psalms.
export function matchBooks(query: string): BibleBook[] {
  const typed = simplify(query);
  if (!typed) return [];
  return BIBLE_BOOKS.filter(
    (book) =>
      simplify(book.name).startsWith(typed) ||
      simplify(book.name).startsWith(typed.replace(/s$/, "")),
  );
}

// For the search list: books where any word starts with what's typed ("john" → John, 1 John…).
export function searchBooks(query: string): BibleBook[] {
  const typed = simplify(query);
  if (!typed) return BIBLE_BOOKS;
  return BIBLE_BOOKS.filter(
    (book) =>
      simplify(book.name).startsWith(typed) ||
      book.name.split(" ").some((word) => simplify(word).startsWith(typed)),
  );
}

// "John 3:16", "Romans 8:28-39", "Romans 8:28–9:5", "Psalm 23" (a whole chapter needs its length,
// so only the chapter is returned), "Romans" (just the book).
export function parseReference(query: string): ParsedReference | null {
  const match = query
    .trim()
    .match(
      /^(\d?\s*[a-zA-Z][a-zA-Z\s]*?)\s*(\d+)?(?::(\d+))?(?:\s*[-–]\s*(\d+)(?::(\d+))?)?$/,
    );
  if (!match) return null;
  const [, name, chapter, verse, endA, endB] = match;
  const book = matchBooks(name)[0];
  if (!book) return null;
  if (!chapter) return { book };
  const c = Math.min(Number(chapter), book.chapterCount);
  if (!verse) return { book, start: { chapter: c, verse: 0 } };
  const start = { chapter: c, verse: Number(verse) };
  if (!endA) return { book, start, end: start };
  const end = endB
    ? { chapter: Number(endA), verse: Number(endB) }
    : { chapter: c, verse: Number(endA) };
  const ordered =
    end.chapter * 1000 + end.verse >= start.chapter * 1000 + start.verse;
  return { book, start, end: ordered ? end : start };
}
