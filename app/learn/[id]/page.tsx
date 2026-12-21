"use client";

import { use, useEffect } from "react";
import { useProgressStore } from "@/store/useProgressStore";
import { usePassageVerses } from "@/lib/usePassageVerses";
import { setPassageWords } from "@/store/libraryActions";
import { verseWordCounts } from "@/lib/passageWords";
import { LearnSession } from "@/components/lingo/LearnSession";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

export default function LearnPage({ params }: PageProps<"/learn/[id]">) {
  const { id } = use(params);
  const passage = useProgressStore((state) => state.library.passages.find((p) => p.id === id));
  const { verses, error } = usePassageVerses(passage);

  useEffect(() => {
    if (passage && verses && (!passage.verseWords || verses.length !== passage.verseCount)) setPassageWords(passage.id, verseWordCounts(verses));
  }, [passage, verses]);

  if (!passage) return <LoadingScreen message="This passage isn't in your library." />;
  if (error) return <LoadingScreen message={error} />;
  if (!verses) return <LoadingScreen message="Loading the verse…" />;
  if (passage.learnedCount >= verses.length) return <LoadingScreen message="Every verse here is learned. Keep it fresh in Review." />;
  return <LearnSession passage={passage} verses={verses} />;
}
