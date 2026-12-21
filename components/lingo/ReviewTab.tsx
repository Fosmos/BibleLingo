"use client";

import { useState } from "react";
import type { LibraryPassage } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { duePassages } from "@/lib/passages";
import { learnedVerseWords } from "@/lib/libraryStats";
import { BookChapterList } from "@/components/lingo/BookChapterList";

// Each learned verse → the passage it's in.
function verseOwners(passages: LibraryPassage[]): Map<string, string> {
  const owners = new Map<string, string>();
  passages.forEach((passage) =>
    learnedVerseWords([passage]).forEach((_, key) =>
      owners.set(key, passage.id),
    ),
  );
  return owners;
}

// What's due: the books with due verses (orange), opened like Find; tapping a due chapter or
// verse starts its review. Review early lists every memorized book, and any of it can be reviewed.
export function ReviewTab() {
  const library = useProgressStore((state) => state.library);
  const [early, setEarly] = useState(false);
  const due = duePassages(library);
  const dueVerses = verseOwners(due);
  const reviewable = early
    ? new Map([...verseOwners(library.passages), ...dueVerses])
    : dueVerses;
  const names = new Set([...reviewable.keys()].map((key) => key.split("|")[0]));
  return (
    <div className="flex flex-col gap-3">
      <BookChapterList
        key={early ? "early" : "due"}
        books={BIBLE_BOOKS.filter((book) => names.has(book.name))}
        known={false}
        due={dueVerses}
        reviewable={reviewable}
        empty="Nothing is due. All caught up."
      />
      <button
        type="button"
        onClick={() => setEarly(!early)}
        className="self-center text-sm font-black text-lb-blue"
      >
        {early ? "Show only what's due" : "Review early"}
      </button>
    </div>
  );
}
