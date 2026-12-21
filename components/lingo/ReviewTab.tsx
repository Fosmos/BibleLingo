"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { duePassages } from "@/lib/passages";
import { learnedVerseWords } from "@/lib/libraryStats";
import { BookChapterList } from "@/components/lingo/BookChapterList";

// What's due: the books with due verses (orange), opened like Find.
export function ReviewTab() {
  const library = useProgressStore((state) => state.library);
  const due = duePassages(library);
  const names = new Set(due.map((passage) => passage.book));
  return (
    <BookChapterList
      books={BIBLE_BOOKS.filter((book) => names.has(book.name))}
      known={false}
      due={learnedVerseWords(due)}
      empty="Nothing is due. All caught up."
    />
  );
}
