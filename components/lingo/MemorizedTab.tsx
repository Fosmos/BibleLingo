"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { learnedVerseWords } from "@/lib/libraryStats";
import { averageStrength } from "@/lib/strength";
import { StrengthBadge } from "@/components/lingo/StrengthBadge";
import { BookChapterList } from "@/components/lingo/BookChapterList";

// What's memorized: a summary, then the books with memorized verses, opened like Find.
export function MemorizedTab() {
  const library = useProgressStore((state) => state.library);
  const learned = learnedVerseWords(library.passages);
  const names = new Set([...learned.keys()].map((key) => key.split("|")[0]));
  const strength = averageStrength(library);
  return (
    <div className="flex flex-col gap-3">
      {learned.size > 0 && (
        <section className="flex items-center justify-between rounded-2xl bg-lb-green-soft px-4 py-3">
          <span className="font-display text-lg font-semibold text-lb-green-dark">
            {learned.size.toLocaleString()} verse{learned.size === 1 ? "" : "s"}{" "}
            memorized
          </span>
          {strength !== null && <StrengthBadge strength={strength} />}
        </section>
      )}
      <BookChapterList
        books={BIBLE_BOOKS.filter((book) => names.has(book.name))}
        known={false}
        empty="Verses you memorize show up here."
      />
    </div>
  );
}
