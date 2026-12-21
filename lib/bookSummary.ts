import type { BibleBook } from "@/types";
import { getChapterVerseNumbers } from "@/lib/chapterVerseIndex";

const plural = (count: number, word: string) =>
  `${count} ${word}${count === 1 ? "" : "s"}`;

// How much of a book a set of verses ("book|chapter:verse") covers, in words: "Book memorized"
// (when allowed and every chapter is covered), "3 chapters, 4 verses" (chapters are complete
// ones; verses are the rest), or "12 verses". A chapter counts as complete once its length is
// known on this device. Null when none of the book is covered.
export function bookSummary(
  book: BibleBook,
  verses: ReadonlyMap<string, unknown>,
  wholeBook: boolean,
): string | null {
  const keys = [...verses.keys()].filter((key) =>
    key.startsWith(`${book.name}|`),
  );
  if (keys.length === 0) return null;
  let chapters = 0;
  let inChapters = 0;
  for (let chapter = 1; chapter <= book.chapterCount; chapter++) {
    const numbers = getChapterVerseNumbers(book.name, chapter);
    if (
      numbers?.length &&
      numbers.every((verse) => verses.has(`${book.name}|${chapter}:${verse}`))
    ) {
      chapters++;
      inChapters += numbers.length;
    }
  }
  if (wholeBook && chapters === book.chapterCount) return "Book Memorized";
  const rest = keys.length - inChapters;
  if (chapters === 0) return plural(rest, "verse");
  return rest > 0
    ? `${plural(chapters, "chapter")}, ${plural(rest, "verse")}`
    : plural(chapters, "chapter");
}
