import Link from "next/link";
import { ChevronRight, X } from "lucide-react";
import type { LibraryPassage } from "@/types";
import { passageLabel, type PassageStatus } from "@/lib/passages";
import { passageStrength } from "@/lib/strength";
import { StrengthBadge } from "@/components/lingo/StrengthBadge";

interface PassageRowProps {
  passage: LibraryPassage;
  status: PassageStatus;
  // While editing: shows a remove button instead of opening the passage.
  onRemove?: () => void;
}

// A slim My verses row: the reference and either "3/6" learned or its memory strength.
export function PassageRow({ passage, status, onRemove }: PassageRowProps) {
  const learning = status === "learning" || status === "new";
  const strength = passageStrength(passage);
  const row =
    "flex items-center gap-3 rounded-2xl border-2 border-lb-line bg-white px-4 py-3";
  const content = (
    <>
      <span className="flex-1 font-display text-lg font-semibold">
        {passageLabel(passage)}
      </span>
      {learning || strength === null ? (
        <StrengthBadge
          kind="learning"
          strength={Math.round(
            (passage.learnedCount / Math.max(passage.verseCount, 1)) * 100,
          )}
        />
      ) : (
        <StrengthBadge strength={strength} />
      )}
    </>
  );
  if (onRemove) {
    return (
      <div className={row}>
        {content}
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Remove ${passageLabel(passage)}`}
          className="flex h-6 w-6 items-center justify-center rounded-full bg-lb-orange-soft text-lb-orange"
        >
          <X size={14} strokeWidth={3} />
        </button>
      </div>
    );
  }
  return (
    <Link href={`/passage/${passage.id}`} className={row}>
      {content}
      <ChevronRight size={20} className="text-lb-faint" />
    </Link>
  );
}
