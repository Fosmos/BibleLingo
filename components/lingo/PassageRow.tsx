import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { LibraryPassage } from "@/types";
import { passageLabel, type PassageStatus } from "@/lib/passages";
import { passageStrength } from "@/lib/strength";
import { StrengthBadge } from "@/components/lingo/StrengthBadge";

interface PassageRowProps {
  passage: LibraryPassage;
  status: PassageStatus;
}

// A slim My verses row: the reference and either "3/6" learned or its memory strength.
export function PassageRow({ passage, status }: PassageRowProps) {
  const learning = status === "learning" || status === "new";
  const strength = passageStrength(passage);
  return (
    <Link href={`/passage/${passage.id}`} className="flex items-center gap-3 rounded-2xl border-2 border-lb-line bg-white px-4 py-3">
      <span className="flex-1 font-display text-lg font-semibold">{passageLabel(passage)}</span>
      {learning || strength === null ? (
        <StrengthBadge kind="learning" strength={Math.round((passage.learnedCount / Math.max(passage.verseCount, 1)) * 100)} />
      ) : (
        <StrengthBadge strength={strength} />
      )}
      <ChevronRight size={20} className="text-lb-faint" />
    </Link>
  );
}
