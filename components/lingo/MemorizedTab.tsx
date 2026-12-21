"use client";

import { useState } from "react";
import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { learnedVerseWords } from "@/lib/libraryStats";
import { BookChapterList } from "@/components/lingo/BookChapterList";
import { MyVersesList } from "@/components/lingo/MyVersesList";

// What's memorized: the books with memorized verses, opened like Find. Edit
// lists your passages instead, each with a remove button.
export function MemorizedTab() {
  const library = useProgressStore((state) => state.library);
  const learned = learnedVerseWords(library.passages);
  const names = new Set([...learned.keys()].map((key) => key.split("|")[0]));
  const [editing, setEditing] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      {library.passages.length > 0 && (
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="-my-1 self-end text-sm font-black text-lb-blue"
        >
          {editing ? "Done" : "Edit"}
        </button>
      )}
      {editing ? (
        <MyVersesList alwaysEditing />
      ) : (
        <BookChapterList
          books={BIBLE_BOOKS.filter((book) => names.has(book.name))}
          known={false}
          summarize
          empty="Verses you memorize show up here."
        />
      )}
    </div>
  );
}
