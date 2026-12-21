"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { passageStatus } from "@/lib/passages";
import { averageStrength, passageStrength } from "@/lib/strength";
import { PassageRow } from "@/components/lingo/PassageRow";
import { StrengthBadge } from "@/components/lingo/StrengthBadge";

// Every fully learned passage, weakest first, with its strength.
export function MemorizedTab() {
  const library = useProgressStore((state) => state.library);
  const memorized = library.passages
    .filter((passage) => passage.learnedCount > 0 && passage.learnedCount >= passage.verseCount)
    .sort((a, b) => (passageStrength(a) ?? 0) - (passageStrength(b) ?? 0));
  if (memorized.length === 0) {
    return <p className="py-6 text-center font-bold text-lb-muted">Passages you finish learning show up here.</p>;
  }
  const verses = memorized.reduce((sum, passage) => sum + passage.learnedCount, 0);
  const strength = averageStrength(library, memorized);
  return (
    <div className="flex flex-col gap-3">
      <section className="flex items-center justify-between rounded-2xl bg-lb-green-soft px-4 py-3">
        <span className="font-display text-lg font-semibold text-lb-green-dark">
          {memorized.length} passage{memorized.length === 1 ? "" : "s"} · {verses} verse{verses === 1 ? "" : "s"}
        </span>
        {strength !== null && <StrengthBadge strength={strength} />}
      </section>
      <p className="text-xs font-black tracking-[0.08em] text-lb-muted">WEAKEST FIRST</p>
      {memorized.map((passage) => (
        <PassageRow key={passage.id} passage={passage} status={passageStatus(passage)} />
      ))}
    </div>
  );
}
