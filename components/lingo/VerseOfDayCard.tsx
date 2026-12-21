"use client";

import { verseOfDay } from "@/lib/verseOfDay";
import { rangeLabel } from "@/lib/passages";
import { AddRangeButton } from "@/components/lingo/AddRangeButton";

export function VerseOfDayCard() {
  const verse = verseOfDay();
  return (
    <section className="flex flex-col gap-2 rounded-3xl bg-lb-sun-soft p-5">
      <p className="text-xs font-black tracking-[0.08em] text-[#8A5A00]">
        VERSE OF THE DAY
      </p>
      <p className="font-display text-2xl font-semibold">
        {rangeLabel(verse.book, verse.start, verse.end)}
      </p>
      <p className="font-bold text-lb-muted">{verse.note}</p>
      <AddRangeButton
        book={verse.book}
        start={verse.start}
        end={verse.end}
        tone="white"
      />
    </section>
  );
}
