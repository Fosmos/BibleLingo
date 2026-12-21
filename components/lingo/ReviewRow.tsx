import Link from "next/link";
import { ChevronRight, RotateCcw } from "lucide-react";
import type { LibraryPassage } from "@/types";
import { passageLabel } from "@/lib/passages";
import { passageStrength } from "@/lib/strength";

interface ReviewRowProps {
  // Due passages, weakest first.
  due: LibraryPassage[];
}

// One review at a time: the weakest due passage. The rest wait their turn.
export function ReviewRow({ due }: ReviewRowProps) {
  const next = due[0];
  if (!next) {
    return (
      <div className="flex items-center gap-3 rounded-2xl border-2 border-lb-line bg-white px-4 py-3 font-extrabold text-lb-muted">
        <RotateCcw size={22} /> Review · all caught up
      </div>
    );
  }
  return (
    <Link
      href={`/review?id=${next.id}`}
      className="lb-press flex items-center gap-3 rounded-2xl bg-lb-orange px-4 py-3 text-white shadow-[0_5px_0_#A84F10]"
    >
      <RotateCcw size={22} strokeWidth={2.6} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-xs font-black tracking-[0.08em] opacity-90">
          REVIEW · {passageStrength(next)}%
        </span>
        <span className="truncate font-display text-lg font-semibold">
          {passageLabel(next)}
        </span>
      </span>
      <ChevronRight size={24} strokeWidth={2.6} />
    </Link>
  );
}
