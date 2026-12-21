"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { passageStatus, type PassageStatus } from "@/lib/passages";
import { PassageRow } from "@/components/lingo/PassageRow";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

const GROUPS: { title: string; statuses: PassageStatus[] }[] = [
  { title: "DUE TODAY", statuses: ["due"] },
  { title: "LEARNING", statuses: ["learning", "new"] },
  { title: "MEMORIZED", statuses: ["memorized"] },
];

interface MyVersesListProps {
  // Only this book's passages; every passage when left out.
  book?: string;
}

// Passages (all, or one book's), grouped into due, learning and memorized.
export function MyVersesList({ book }: MyVersesListProps) {
  const all = useProgressStore((state) => state.library.passages);
  const passages = book ? all.filter((passage) => passage.book === book) : all;
  if (passages.length === 0) {
    return (
      <div className="flex flex-col gap-3 py-6 text-center font-bold text-lb-muted">
        <p>{book ? `Nothing from ${book} yet.` : "No verses yet."}</p>
        <ChunkyButton tone="blue" href="/library/find">
          Find a passage
        </ChunkyButton>
      </div>
    );
  }
  const withStatus = passages.map((passage) => ({ passage, status: passageStatus(passage) }));
  return (
    <div className="flex flex-col gap-5">
      {GROUPS.map((group) => {
        const rows = withStatus.filter((row) => group.statuses.includes(row.status));
        if (rows.length === 0) return null;
        return (
          <section key={group.title} className="flex flex-col gap-2">
            <p className="text-xs font-black tracking-[0.08em] text-lb-muted">
              {group.title} · {rows.length}
            </p>
            {rows.map((row) => (
              <PassageRow key={row.passage.id} passage={row.passage} status={row.status} />
            ))}
          </section>
        );
      })}
    </div>
  );
}
