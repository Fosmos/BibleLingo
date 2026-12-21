"use client";

import Link from "next/link";
import { useProgressStore } from "@/store/useProgressStore";
import { duePassages, passageLabel, passageStatus } from "@/lib/passages";
import { formatDueIn, strengthDueDate } from "@/lib/strength";
import { PassageRow } from "@/components/lingo/PassageRow";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

// What's due now (with a button to start), then what comes up next and when.
export function ReviewTab() {
  const library = useProgressStore((state) => state.library);
  const due = duePassages(library);
  const dueIds = new Set(due.map((passage) => passage.id));
  const upcoming = library.passages
    .filter((passage) => passage.srs && passage.learnedCount > 0 && !dueIds.has(passage.id))
    .sort((a, b) => strengthDueDate(a).getTime() - strengthDueDate(b).getTime());
  return (
    <div className="flex flex-col gap-3">
      {due.length > 0 ? (
        <>
          <p className="text-xs font-black tracking-[0.08em] text-lb-orange">DUE NOW · {due.length}</p>
          {due.map((passage) => (
            <PassageRow key={passage.id} passage={passage} status={passageStatus(passage)} />
          ))}
          <ChunkyButton tone="green" href="/review">
            Review {due.length === 1 ? "it" : `all ${due.length}`}
          </ChunkyButton>
        </>
      ) : (
        <p className="rounded-2xl bg-lb-green-soft px-4 py-3 text-center font-display text-lg font-semibold text-lb-green-dark">All caught up</p>
      )}
      {upcoming.length > 0 && (
        <>
          <p className="mt-3 text-xs font-black tracking-[0.08em] text-lb-muted">COMING UP</p>
          <ul className="flex flex-col gap-2">
            {upcoming.map((passage) => (
              <li key={passage.id}>
                <Link href={`/passage/${passage.id}`} className="flex items-center rounded-2xl border-2 border-lb-line bg-white px-4 py-3">
                  <span className="flex-1 font-display text-lg font-semibold">{passageLabel(passage)}</span>
                  <span className="text-sm font-extrabold text-lb-muted">{formatDueIn(passage)}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
