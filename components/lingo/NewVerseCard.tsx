"use client";

import Link from "next/link";
import type { LibraryPassage } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { usePassageVerses } from "@/lib/usePassageVerses";
import { versesLearnedToday, versesPerDay } from "@/lib/librarySettings";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

interface NewVerseCardProps {
  passage: LibraryPassage;
}

// Home's main card: the next verse to learn, until today's verses are done.
export function NewVerseCard({ passage }: NewVerseCardProps) {
  const { verses } = usePassageVerses(passage);
  const goal = useProgressStore((state) => versesPerDay(state.library));
  const today = useProgressStore((state) => versesLearnedToday(state.library));
  const next = verses?.[passage.learnedCount];
  const done = today >= goal;
  return (
    <section className="flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-black tracking-[0.08em] text-lb-blue">
          {done ? "TODAY'S VERSES ARE DONE" : "YOUR NEW VERSE"}
        </p>
        <p className="text-xs font-black text-lb-muted">
          {Math.min(today, goal)}/{goal} today
        </p>
      </div>
      <Link
        href={`/passage/${passage.id}`}
        className="font-display text-[26px] font-semibold leading-tight"
      >
        {next?.reference ?? "Loading…"}
      </Link>
      <p
        className={`line-clamp-4 text-lg font-bold leading-relaxed ${done ? "text-lb-faint" : "text-lb-ink"}`}
      >
        {next?.text ?? ""}
      </p>
      {done ? (
        <ChunkyButton
          tone="white"
          href={`/learn/${passage.id}`}
          disabled={!next}
        >
          Learn one more
        </ChunkyButton>
      ) : (
        <ChunkyButton
          tone="blue"
          href={`/learn/${passage.id}`}
          disabled={!next}
        >
          Memorize
        </ChunkyButton>
      )}
    </section>
  );
}
