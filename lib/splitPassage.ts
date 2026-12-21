import type { LibraryPassage } from "@/types";

// A passage spanning chapters as one passage per chapter. Learned verses fill the chapters in
// order; each part keeps the review box and score if any of it is learned. The first part keeps
// the original id so links to it still work. Needs verseWords (the passage's text has loaded).
export function splitByChapter(passage: LibraryPassage): LibraryPassage[] {
  if (passage.start.chapter === passage.end.chapter || !passage.verseWords?.length) return [passage];
  const groups = new Map<number, [string, number][]>();
  passage.verseWords.forEach((entry) => {
    const chapter = Number(entry[0].split(":")[0]);
    groups.set(chapter, [...(groups.get(chapter) ?? []), entry]);
  });
  let learnedLeft = passage.learnedCount;
  return [...groups.entries()].map(([chapter, verseWords], index) => {
    const learnedCount = Math.min(learnedLeft, verseWords.length);
    learnedLeft -= learnedCount;
    const verseOf = (entry: [string, number]) => Number(entry[0].split(":")[1]);
    return {
      ...passage,
      id: index === 0 ? passage.id : crypto.randomUUID(),
      start: { chapter, verse: verseOf(verseWords[0]) },
      end: { chapter, verse: verseOf(verseWords[verseWords.length - 1]) },
      verseCount: verseWords.length,
      learnedCount,
      srs: learnedCount > 0 ? passage.srs : null,
      lastAccuracy: learnedCount > 0 ? passage.lastAccuracy : null,
      verseWords,
    };
  });
}
