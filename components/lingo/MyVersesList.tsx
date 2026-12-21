"use client";

import { useState } from "react";
import type { LibraryPassage } from "@/types";
import { useProgressStore } from "@/store/useProgressStore";
import { removePassage } from "@/store/libraryActions";
import {
  passageLabel,
  passageStatus,
  type PassageStatus,
} from "@/lib/passages";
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
  // Always in edit mode, with no Edit button of its own (the Memorized tab's Edit).
  alwaysEditing?: boolean;
}

function confirmRemove(passage: LibraryPassage): void {
  if (
    window.confirm(
      `Remove ${passageLabel(passage)}? Its progress will be lost.`,
    )
  )
    removePassage(passage.id);
}

function confirmRemoveBook(book: string, passages: LibraryPassage[]): void {
  if (
    window.confirm(
      `Remove all ${passages.length} passages from ${book}? Their progress will be lost.`,
    )
  )
    passages.forEach((p) => removePassage(p.id));
}

// Passages (all, or one book's), grouped into due, learning and memorized. Edit shows a remove
// button on each, and on a book's page a button to remove the whole book.
export function MyVersesList({
  book,
  alwaysEditing = false,
}: MyVersesListProps) {
  const all = useProgressStore((state) => state.library.passages);
  const [editingHere, setEditing] = useState(false);
  const editing = alwaysEditing || editingHere;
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
  const withStatus = passages.map((passage) => ({
    passage,
    status: passageStatus(passage),
  }));
  return (
    <div className="flex flex-col gap-5">
      {!alwaysEditing && (
        <button
          type="button"
          onClick={() => setEditing(!editing)}
          className="-mb-3 self-end text-sm font-black text-lb-blue"
        >
          {editing ? "Done" : "Edit"}
        </button>
      )}
      {GROUPS.map((group) => {
        const rows = withStatus.filter((row) =>
          group.statuses.includes(row.status),
        );
        if (rows.length === 0) return null;
        return (
          <section key={group.title} className="flex flex-col gap-2">
            <p className="text-xs font-black tracking-[0.08em] text-lb-muted">
              {group.title} · {rows.length}
            </p>
            {rows.map((row) => (
              <PassageRow
                key={row.passage.id}
                passage={row.passage}
                status={row.status}
                onRemove={
                  editing ? () => confirmRemove(row.passage) : undefined
                }
              />
            ))}
          </section>
        );
      })}
      {editing && book && (
        <button
          type="button"
          onClick={() => confirmRemoveBook(book, passages)}
          className="self-center text-sm font-black text-lb-orange"
        >
          Remove all of {book}
        </button>
      )}
    </div>
  );
}
