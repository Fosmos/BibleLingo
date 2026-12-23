"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { libraryStats } from "@/lib/libraryStats";

// The Library's top line: how many verses and whole chapters are memorized.
export function LibraryStatBar() {
  const stats = libraryStats(useProgressStore((state) => state.library));
  const items = [
    { value: stats.verses, label: stats.verses === 1 ? "verse" : "verses" },
    {
      value: stats.chapters,
      label: stats.chapters === 1 ? "chapter" : "chapters",
    },
  ];
  return (
    <section
      aria-label="Memorized"
      className="grid grid-cols-2 divide-x-2 divide-lb-line rounded-2xl border-2 border-lb-line bg-white py-2"
    >
      {items.map((item) => (
        <p
          key={item.label}
          className="flex items-baseline justify-center gap-1.5"
        >
          <span className="font-display text-xl font-semibold text-lb-green">
            {item.value.toLocaleString()}
          </span>
          <span className="text-xs font-extrabold text-lb-muted">
            {item.label} memorized
          </span>
        </p>
      ))}
    </section>
  );
}
