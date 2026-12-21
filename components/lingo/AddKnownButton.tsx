"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { VerseRef } from "@/types";
import type { SrsPhase } from "@/lib/srs";
import { addRangeToLibrary } from "@/lib/addRange";

interface AddKnownButtonProps {
  book: string;
  start: VerseRef;
  end: VerseRef;
}

const LEVELS: { phase: SrsPhase; title: string; sub: string }[] = [
  { phase: "daily", title: "Just learned it", sub: "Review tomorrow" },
  { phase: "weekly", title: "Know it well", sub: "Review in a week" },
  { phase: "monthly", title: "Know it by heart", sub: "Review in a month" },
];

// Adds a range you already have memorized: it skips Learn and goes straight into review.
export function AddKnownButton({ book, start, end }: AddKnownButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState<SrsPhase | null>(null);
  const [failed, setFailed] = useState(false);
  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="py-1 text-center font-black text-lb-blue">
        I already know it
      </button>
    );
  }
  const add = async (phase: SrsPhase) => {
    setAdding(phase);
    setFailed(false);
    try {
      router.push(`/passage/${await addRangeToLibrary(book, start, end, phase)}`);
    } catch {
      setAdding(null);
      setFailed(true);
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs font-black tracking-[0.08em] text-lb-muted">HOW WELL DO YOU KNOW IT?</p>
      <div className="grid grid-cols-3 gap-2">
        {LEVELS.map((level) => (
          <button
            key={level.phase}
            type="button"
            disabled={adding !== null}
            onClick={() => add(level.phase)}
            className={`flex flex-col items-center gap-0.5 rounded-2xl border-2 px-1 py-2.5 text-center ${
              adding === level.phase ? "border-lb-green bg-lb-green-soft" : "border-lb-line bg-white"
            }`}
          >
            <span className="text-sm font-black leading-tight">{adding === level.phase ? "Adding…" : level.title}</span>
            <span className="text-[11px] font-bold text-lb-muted">{level.sub}</span>
          </button>
        ))}
      </div>
      {failed && <p className="text-sm font-bold text-lb-orange">Couldn&apos;t load it · try again</p>}
    </div>
  );
}
