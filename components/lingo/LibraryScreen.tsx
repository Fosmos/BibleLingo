"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Screen } from "@/components/lingo/Screen";
import { LibraryBookList } from "@/components/lingo/LibraryBookList";
import { MyVersesList } from "@/components/lingo/MyVersesList";
import { MemorizedTab } from "@/components/lingo/MemorizedTab";
import { ReviewTab } from "@/components/lingo/ReviewTab";

type Tab = "books" | "mine" | "memorized" | "review";

const TABS: { id: Tab; label: string }[] = [
  { id: "books", label: "Books" },
  { id: "mine", label: "My verses" },
  { id: "memorized", label: "Memorized" },
  { id: "review", label: "Review" },
];

export function LibraryScreen() {
  const [tab, setTab] = useState<Tab>("books");
  return (
    <Screen>
      <h1 className="font-display text-[30px] font-semibold">Library</h1>
      <Link href="/library/find" className="flex h-12 items-center gap-2 rounded-2xl border-2 border-lb-line bg-white px-4 font-bold text-lb-muted">
        <Search size={20} /> Search any passage
      </Link>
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
      {tab === "books" && <LibraryBookList />}
      {tab === "mine" && <MyVersesList />}
      {tab === "memorized" && <MemorizedTab />}
      {tab === "review" && <ReviewTab />}
    </Screen>
  );
}
