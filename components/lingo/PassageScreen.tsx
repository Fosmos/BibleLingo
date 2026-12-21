"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, Trash2 } from "lucide-react";
import type { LibraryPassage } from "@/types";
import { usePassageVerses } from "@/lib/usePassageVerses";
import { isPassageDue, passageLabel } from "@/lib/passages";
import { formatDueIn, passageStrength } from "@/lib/strength";
import { StrengthBadge } from "@/components/lingo/StrengthBadge";
import { removePassage, setCurrentPassage } from "@/store/libraryActions";
import { Screen } from "@/components/lingo/Screen";
import { ProgressRing } from "@/components/lingo/ProgressRing";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

interface PassageScreenProps {
  passage: LibraryPassage;
}

// One passage: how far along it is, and its text — known verses dark, the next one blue.
export function PassageScreen({ passage }: PassageScreenProps) {
  const router = useRouter();
  const { verses, error } = usePassageVerses(passage);
  const total = verses?.length ?? passage.verseCount;
  const learned = Math.min(passage.learnedCount, total);
  const due = isPassageDue(passage);
  const strength = passageStrength(passage);
  const nextReview =
    passage.srs && learned > 0
      ? due
        ? "Review due now"
        : `Review due ${formatDueIn(passage)}`
      : "Not started";
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link
          href={`/library/book/${encodeURIComponent(passage.book)}`}
          aria-label="Back"
          className="text-lb-muted"
        >
          <ChevronLeft size={28} />
        </Link>
        <h1 className="flex-1 font-display text-[24px] font-semibold">
          {passageLabel(passage)}
        </h1>
        <button
          type="button"
          aria-label="Remove passage"
          className="text-lb-faint"
          onClick={() => {
            if (
              window.confirm(
                `Remove ${passageLabel(passage)} and its progress?`,
              )
            ) {
              removePassage(passage.id);
              router.push(`/library/book/${encodeURIComponent(passage.book)}`);
            }
          }}
        >
          <Trash2 size={22} />
        </button>
      </div>
      <section className="flex items-center gap-4 rounded-3xl border-2 border-lb-line bg-white p-4">
        <ProgressRing
          value={learned / Math.max(total, 1)}
          size={84}
          stroke={10}
        >
          <span className="font-display text-lg font-semibold">
            {Math.round((learned / Math.max(total, 1)) * 100)}%
          </span>
        </ProgressRing>
        <div className="flex flex-col gap-0.5">
          <span className="font-display text-xl font-semibold">
            {learned} of {total} verses
          </span>
          <span
            className={`text-sm font-extrabold ${due ? "text-lb-orange" : "text-lb-muted"}`}
          >
            {nextReview}
          </span>
          {strength !== null && (
            <span className="flex items-center gap-2 text-sm font-extrabold text-lb-muted">
              Strength <StrengthBadge strength={strength} />
            </span>
          )}
        </div>
      </section>
      <div className="flex flex-col gap-3">
        {learned < total && (
          <ChunkyButton
            tone="blue"
            href={`/learn/${passage.id}`}
            onClick={() => setCurrentPassage(passage.id)}
          >
            Learn the next verse
          </ChunkyButton>
        )}
        {learned > 0 && (
          <ChunkyButton
            tone={due ? "green" : "white"}
            href={`/review?id=${passage.id}`}
          >
            {due ? "Review" : "Review early"}
          </ChunkyButton>
        )}
      </div>
      {error && <p className="font-bold text-lb-orange">{error}</p>}
      <p className="text-[16px] font-bold leading-relaxed">
        {verses?.map((verse, index) => (
          <span
            key={verse.id}
            className={
              index < learned
                ? "text-lb-ink"
                : index === learned
                  ? "rounded-md bg-lb-blue-soft text-lb-blue-ink"
                  : "text-lb-faint"
            }
          >
            <sup className="mx-0.5 font-display text-xs text-lb-blue">
              {verse.verseNumber}
            </sup>
            {verse.text}{" "}
          </span>
        ))}
      </p>
    </Screen>
  );
}
