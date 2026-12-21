"use client";

import Link from "next/link";
import { Plus, Settings } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { currentPassage, duePassages } from "@/lib/passages";
import { Screen } from "@/components/lingo/Screen";
import { WeekStrip } from "@/components/lingo/WeekStrip";
import { NewVerseCard } from "@/components/lingo/NewVerseCard";
import { ReviewRow } from "@/components/lingo/ReviewRow";
import { HomeStats } from "@/components/lingo/HomeStats";
import { VerseOfDayCard } from "@/components/lingo/VerseOfDayCard";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

export default function Home() {
  const library = useProgressStore((state) => state.library);
  const passage = currentPassage(library);
  return (
    <Screen>
      <div className="-mb-2 flex justify-end">
        <Link href="/settings" aria-label="Settings" className="text-lb-muted">
          <Settings size={24} />
        </Link>
      </div>
      <WeekStrip />
      {passage ? (
        <NewVerseCard key={passage.id} passage={passage} />
      ) : (
        <section className="flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-5">
          <h2 className="font-display text-2xl font-semibold">{library.passages.length ? "Everything here is learned" : "Pick your first passage"}</h2>
          <p className="font-bold text-lb-muted">Choose a verse, a chapter, or anything in between.</p>
          <ChunkyButton tone="blue" href="/library/find">
            <Plus size={20} strokeWidth={3} /> Find a passage
          </ChunkyButton>
        </section>
      )}
      <ReviewRow due={duePassages(library)} />
      <HomeStats />
      <VerseOfDayCard />
    </Screen>
  );
}
