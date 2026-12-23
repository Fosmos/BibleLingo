"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { libraryStats } from "@/lib/libraryStats";
import { useLearnedChapterLengths } from "@/lib/useLearnedChapterLengths";
import { useLibraryBackfill } from "@/lib/useLibraryBackfill";

// What you've memorized: whole books, whole chapters, verses and words.
export function HomeStats() {
  const library = useProgressStore((state) => state.library);
  useLibraryBackfill();
  useLearnedChapterLengths();
  const stats = libraryStats(library);
  const tiles = [
    { value: stats.books, label: stats.books === 1 ? "book" : "books" },
    {
      value: stats.chapters,
      label: stats.chapters === 1 ? "chapter" : "chapters",
    },
    { value: stats.verses, label: stats.verses === 1 ? "verse" : "verses" },
    { value: stats.words, label: stats.words === 1 ? "word" : "words" },
  ];
  return (
    <section className="flex flex-col gap-2">
      <p className="text-xs font-black tracking-[0.08em] text-lb-muted">
        MEMORIZED
      </p>
      <div className="grid grid-cols-4 gap-2">
        {tiles.map((tile) => (
          <div
            key={tile.label}
            className="rounded-2xl border-2 border-lb-line bg-white px-1 py-3 text-center"
          >
            <div className="font-display text-xl font-semibold">
              {tile.value.toLocaleString()}
            </div>
            <div className="text-[11px] font-extrabold leading-tight text-lb-muted">
              {tile.label}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
