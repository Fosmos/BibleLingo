"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { Screen } from "@/components/lingo/Screen";
import { FindPanel } from "@/components/lingo/FindPanel";

interface FindScreenProps {
  known: boolean;
  initialQuery: string;
}

// Find on its own page: for adding verses already known, or opening one book from its page.
export function FindScreen({ known, initialQuery }: FindScreenProps) {
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link href="/library" aria-label="Back" className="text-lb-muted">
          <ChevronLeft size={28} />
        </Link>
        <h1 className="font-display text-[26px] font-semibold">
          {known ? "Add verses you know" : "Find a passage"}
        </h1>
      </div>
      <FindPanel known={known} initialQuery={initialQuery} autoFocus />
    </Screen>
  );
}
