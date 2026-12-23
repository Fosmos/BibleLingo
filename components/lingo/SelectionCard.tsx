"use client";

import { X } from "lucide-react";
import type { VerseRef } from "@/types";
import { rangeLabel } from "@/lib/passages";
import { AddRangeButton } from "@/components/lingo/AddRangeButton";
import { AddKnownButton } from "@/components/lingo/AddKnownButton";

interface SelectionCardProps {
  book: string;
  from: VerseRef;
  to: VerseRef;
  // Adding verses already memorized: pick how well you know them instead of Memorize.
  known?: boolean;
  onClear: () => void;
}

// The verses picked so far, pinned above the tab bar, ready to add.
export function SelectionCard({
  book,
  from,
  to,
  known,
  onClear,
}: SelectionCardProps) {
  return (
    <div className="sticky bottom-20 flex flex-col gap-2 rounded-2xl border-2 border-lb-line bg-white p-3 shadow-[0_-4px_16px_rgba(28,35,51,0.06)]">
      <div className="flex items-center justify-between">
        <span className="font-display text-lg font-semibold">
          {rangeLabel(book, from, to)}
        </span>
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear selection"
          className="text-lb-faint"
        >
          <X size={18} />
        </button>
      </div>
      {from.chapter === to.chapter && from.verse === to.verse && (
        <p className="-mt-1 text-sm font-bold text-lb-muted">
          Now tap the last verse, or add just this one.
        </p>
      )}
      {known ? (
        <AddKnownButton
          key={`${from.chapter}:${from.verse}-${to.chapter}:${to.verse}`}
          book={book}
          start={from}
          end={to}
        />
      ) : (
        <AddRangeButton book={book} start={from} end={to} compact />
      )}
    </div>
  );
}
