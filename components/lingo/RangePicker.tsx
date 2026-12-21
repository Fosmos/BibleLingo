"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import type { BibleBook } from "@/types";
import { useChapterLengths } from "@/lib/useChapterLengths";
import { chaptersBetween, inSelection, refKey, selectionCount, tapVerse, type RangeSelection } from "@/lib/rangeSelection";
import { rangeLabel } from "@/lib/passages";
import { PickerGrid } from "@/components/lingo/PickerGrid";
import { AddRangeButton } from "@/components/lingo/AddRangeButton";
import { AddKnownButton } from "@/components/lingo/AddKnownButton";
import { Screen } from "@/components/lingo/Screen";

interface RangePickerProps {
  book: BibleBook;
  startChapter: number | null;
}

// Pick a chapter, then the start or end verse in it; a range can run across chapters or the whole book.
export function RangePicker({ book, startChapter }: RangePickerProps) {
  const [selection, setSelection] = useState<RangeSelection>({ from: null, to: null, slot: "from" });
  const [chapter, setChapter] = useState<number | null>(startChapter);
  const span = selection.from && selection.to ? chaptersBetween(selection.from, selection.to) : [];
  const lengths = useChapterLengths(book.name, [...new Set([...(chapter ? [chapter] : []), book.chapterCount, ...(span.length <= 12 ? span : [])])]);
  const from = selection.from;
  const to = selection.to ?? from;
  const count = from && to ? selectionCount(from, to, lengths) : null;
  const slotButton = (slot: "from" | "to", label: string, value: string) => (
    <button
      type="button"
      onClick={() => {
        setSelection({ ...selection, slot });
        setChapter(null);
      }}
      className={`flex flex-col items-start rounded-2xl px-4 py-2 text-left ${selection.slot === slot ? "bg-lb-blue text-white shadow-[0_4px_0_var(--color-lb-blue-dark)]" : "border-2 border-lb-line bg-white"}`}
    >
      <span className="text-xs font-black tracking-[0.08em] opacity-80">{label}</span>
      <span className="font-display text-xl font-semibold">{value}</span>
    </button>
  );
  const quick = () => {
    if (chapter === null) {
      const last = lengths[book.chapterCount];
      if (last) setSelection({ from: { chapter: 1, verse: 1 }, to: { chapter: book.chapterCount, verse: last }, slot: "to" });
    } else if (lengths[chapter]) {
      setSelection({ from: { chapter, verse: 1 }, to: { chapter, verse: lengths[chapter] }, slot: "to" });
    }
  };
  const chapterTiles = Array.from({ length: book.chapterCount }, (_, index) => {
    const c = index + 1;
    const hit = from && to && c >= from.chapter && c <= to.chapter;
    return { label: String(c), tone: hit ? ("mid" as const) : ("plain" as const), onTap: () => setChapter(c) };
  });
  const verseTiles = chapter
    ? Array.from({ length: lengths[chapter] ?? 0 }, (_, index) => {
        const ref = { chapter, verse: index + 1 };
        const end = (from && refKey(from) === refKey(ref)) || (to && refKey(to) === refKey(ref));
        return { label: String(ref.verse), tone: end ? ("end" as const) : inSelection(selection, ref) ? ("mid" as const) : ("plain" as const), onTap: () => setSelection(tapVerse(selection, ref)) };
      })
    : [];
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link href="/library/find" aria-label="Back" className="text-lb-muted">
          <ChevronLeft size={28} />
        </Link>
        <h1 className="font-display text-[26px] font-semibold">{book.name}</h1>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        {slotButton("from", "START", from ? `${from.chapter}:${from.verse}` : "–")}
        {slotButton("to", "END", to ? `${to.chapter}:${to.verse}` : "–")}
      </div>
      <div className="flex min-h-9 items-center gap-2">
        {chapter !== null && (
          <button type="button" onClick={() => setChapter(null)} className="font-black text-lb-blue">
            ‹ Chapters
          </button>
        )}
        <span className="flex-1 font-display text-lg font-semibold">
          {chapter === null ? "Pick a chapter" : `Chapter ${chapter} · ${selection.slot === "from" ? "start" : "end"}`}
        </span>
        <button type="button" onClick={quick} className="rounded-xl border-2 border-lb-line bg-white px-3 py-1.5 text-sm font-black">
          {chapter === null ? "Whole book" : `All of ${chapter}`}
        </button>
      </div>
      {chapter === null ? <PickerGrid tiles={chapterTiles} columns={4} /> : verseTiles.length ? <PickerGrid tiles={verseTiles} columns={7} /> : <p className="font-bold text-lb-muted">Loading verses…</p>}
      {from && to && (
        <div className="sticky bottom-20 flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-4 shadow-[0_-4px_16px_rgba(28,35,51,0.06)]">
          <div className="flex items-baseline justify-between">
            <span className="font-display text-xl font-semibold">{rangeLabel(book.name, from, to)}</span>
            <span className="text-sm font-extrabold text-lb-muted">
              {count !== null ? `${count} verse${count === 1 ? "" : "s"}` : ""}
              {to.chapter > from.chapter ? ` · ${to.chapter - from.chapter + 1} chapters` : ""}
            </span>
          </div>
          <AddRangeButton book={book.name} start={from} end={to} />
          <AddKnownButton key={`${from.chapter}:${from.verse}-${to.chapter}:${to.verse}`} book={book.name} start={from} end={to} />
        </div>
      )}
    </Screen>
  );
}
