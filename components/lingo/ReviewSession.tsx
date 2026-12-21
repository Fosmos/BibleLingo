"use client";

import { useState } from "react";
import { useProgressStore } from "@/store/useProgressStore";
import { duePassages } from "@/lib/passages";
import { addPoints, recordPassageReview } from "@/store/libraryActions";
import { SessionTopBar } from "@/components/lingo/SessionTopBar";
import { ReviewPassage } from "@/components/lingo/ReviewPassage";
import { ReviewDone, type ReviewResult } from "@/components/lingo/ReviewDone";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

interface ReviewSessionProps {
  // Review just these passages (due or not); otherwise every due passage, weakest first.
  passageIds?: string[];
}

export function ReviewSession({ passageIds }: ReviewSessionProps) {
  const library = useProgressStore((state) => state.library);
  const [queue] = useState(() =>
    passageIds?.length
      ? passageIds
      : duePassages(library).map((passage) => passage.id),
  );
  const [results, setResults] = useState<ReviewResult[]>([]);
  const passages = useProgressStore((state) => state.library.passages);

  if (queue.length === 0)
    return <LoadingScreen message="Nothing is due. Come back tomorrow." />;
  if (results.length >= queue.length) return <ReviewDone results={results} />;

  const passage = passages.find((p) => p.id === queue[results.length]);
  const finish = (accuracy: number, letters: number, label: string) => {
    if (passage) recordPassageReview(passage.id, accuracy);
    addPoints(letters);
    setResults([
      ...results,
      { id: queue[results.length], label, accuracy, points: letters },
    ]);
  };

  return (
    <div className="flex min-h-dvh justify-center bg-lb-ground font-body text-lb-ink">
      <div className="flex w-full max-w-md flex-col gap-5 px-4 pt-4">
        <SessionTopBar
          progress={results.length / queue.length}
          label={`${results.length + 1} of ${queue.length}`}
        />
        {passage ? (
          <ReviewPassage key={passage.id} passage={passage} onDone={finish} />
        ) : null}
      </div>
    </div>
  );
}
