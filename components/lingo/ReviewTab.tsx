"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { duePassages } from "@/lib/passages";
import { learnedVerseWords } from "@/lib/libraryStats";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";
import { BookChapterList } from "@/components/lingo/BookChapterList";

// What's due: a button to review it all, then the books with due verses (orange), opened like Find.
export function ReviewTab() {
  const library = useProgressStore((state) => state.library);
  const due = duePassages(library);
  const dueVerses = learnedVerseWords(due);
  const names = new Set(due.map((passage) => passage.book));
  return (
    <div className="flex flex-col gap-3">
      {due.length > 0 ? (
        <ChunkyButton tone="green" href="/review">
          Review {due.length === 1 ? "it" : `all ${due.length}`}
        </ChunkyButton>
      ) : (
        <p className="rounded-2xl bg-lb-green-soft px-4 py-3 text-center font-display text-lg font-semibold text-lb-green-dark">
          All caught up
        </p>
      )}
      {due.length > 0 && (
        <BookChapterList
          books={BIBLE_BOOKS.filter((book) => names.has(book.name))}
          known={false}
          due={dueVerses}
        />
      )}
    </div>
  );
}
