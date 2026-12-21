"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { BIBLE_VERSIONS } from "@/lib/bibleVersions";
import {
  libraryVersion,
  versesPerDay,
  VERSES_PER_DAY_CHOICES,
} from "@/lib/librarySettings";
import { setTranslation, setVersesPerDay } from "@/store/libraryActions";
import { Screen } from "@/components/lingo/Screen";

// Translation and the daily new-verse goal.
export function SettingsScreen() {
  const version = useProgressStore((state) => libraryVersion(state.library));
  const perDay = useProgressStore((state) => versesPerDay(state.library));
  const choice = (on: boolean) =>
    `rounded-2xl border-2 px-4 py-3 text-left ${on ? "border-lb-blue bg-lb-blue-soft text-lb-blue-ink" : "border-lb-line bg-white text-lb-ink"}`;
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link href="/" aria-label="Back" className="text-lb-muted">
          <ChevronLeft size={28} />
        </Link>
        <h1 className="font-display text-[28px] font-semibold">Settings</h1>
      </div>
      <section className="flex flex-col gap-2">
        <p className="text-xs font-black tracking-[0.08em] text-lb-muted">
          NEW VERSES PER DAY
        </p>
        <div className="grid grid-cols-5 gap-2">
          {VERSES_PER_DAY_CHOICES.map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => setVersesPerDay(count)}
              className={`${choice(count === perDay)} text-center font-display text-xl font-semibold`}
            >
              {count}
            </button>
          ))}
        </div>
      </section>
      <section className="flex flex-col gap-2">
        <p className="text-xs font-black tracking-[0.08em] text-lb-muted">
          TRANSLATION
        </p>
        <p className="text-sm font-bold text-lb-muted">
          Used for every passage. Your progress stays the same.
        </p>
        {BIBLE_VERSIONS.map((entry) => (
          <button
            key={entry.code}
            type="button"
            onClick={() => entry.code !== version && setTranslation(entry.code)}
            className={`${choice(entry.code === version)} flex items-center gap-3`}
          >
            <span className="w-14 font-display text-lg font-semibold">
              {entry.code}
            </span>
            <span className="font-bold">{entry.name}</span>
          </button>
        ))}
      </section>
      <Link
        href="/profile"
        className="flex items-center rounded-2xl border-2 border-lb-line bg-white px-4 py-3 font-extrabold"
      >
        <span className="flex-1">Account</span>
        <ChevronRight size={20} className="text-lb-faint" />
      </Link>
    </Screen>
  );
}
