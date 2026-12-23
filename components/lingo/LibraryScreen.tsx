"use client";

import { useState } from "react";
import Link from "next/link";
import { CircleCheck } from "lucide-react";
import { useLearnedChapterLengths } from "@/lib/useLearnedChapterLengths";
import { Screen } from "@/components/lingo/Screen";
import { FindPanel } from "@/components/lingo/FindPanel";
import { MemorizedTab } from "@/components/lingo/MemorizedTab";
import { LibraryStatBar } from "@/components/lingo/LibraryStatBar";
import { ReviewTab } from "@/components/lingo/ReviewTab";

type Tab = "find" | "memorized" | "review";

const TABS: { id: Tab; label: string }[] = [
  { id: "find", label: "Find" },
  { id: "memorized", label: "Memorized" },
  { id: "review", label: "Review" },
];

// The Library opens on Find (search and the book list), with what's memorized and what's due
// on the other tabs.
export function LibraryScreen() {
  useLearnedChapterLengths();
  const [tab, setTab] = useState<Tab>("find");
  return (
    <Screen>
      <h1 className="font-display text-[30px] font-semibold">Library</h1>
      <LibraryStatBar />
      <div className="flex gap-1 rounded-2xl bg-lb-chip p-1">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`flex-1 rounded-xl py-2 text-sm font-black ${tab === item.id ? "bg-white text-lb-ink shadow-[0_2px_0_var(--color-lb-line)]" : "text-lb-muted"}`}
          >
            {item.label}
          </button>
        ))}
      </div>
      {tab === "find" && (
        <FindPanel
          known={false}
          initialQuery=""
          autoFocus={false}
          belowSearch={
            <Link
              href="/library/find?known=1"
              className="-mt-2 flex items-center gap-2 self-start text-sm font-black text-lb-green"
            >
              <CircleCheck size={18} /> Add verses you already know
            </Link>
          }
        />
      )}
      {tab === "memorized" && <MemorizedTab />}
      {tab === "review" && <ReviewTab />}
    </Screen>
  );
}
