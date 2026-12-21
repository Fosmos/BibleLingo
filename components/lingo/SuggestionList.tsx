"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";
import type { Suggestion } from "@/lib/verseOfDay";
import { rangeLabel } from "@/lib/passages";
import { addRangeToLibrary } from "@/lib/addRange";

interface SuggestionListProps {
  items: Suggestion[];
}

// Passages to add with one tap.
export function SuggestionList({ items }: SuggestionListProps) {
  const router = useRouter();
  const [adding, setAdding] = useState<string | null>(null);
  return (
    <ul className="flex flex-col gap-2">
      {items.map((item) => {
        const label = rangeLabel(item.book, item.start, item.end);
        return (
          <li key={label}>
            <button
              type="button"
              disabled={adding !== null}
              onClick={async () => {
                setAdding(label);
                try {
                  router.push(`/passage/${await addRangeToLibrary(item.book, item.start, item.end)}`);
                } catch {
                  setAdding(null);
                }
              }}
              className="flex w-full items-center gap-3 rounded-2xl border-2 border-lb-line bg-white px-4 py-3 text-left"
            >
              <span className="flex flex-1 flex-col">
                <span className="font-display text-lg font-semibold">{label}</span>
                {item.note && <span className="text-sm font-bold text-lb-muted">{item.note}</span>}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lb-blue-soft text-lb-blue">
                {adding === label ? "…" : <Plus size={20} strokeWidth={3} />}
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
