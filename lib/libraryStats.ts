import type { LibraryPassage, LibraryState } from "@/types";
import { BIBLE_BOOKS } from "@/lib/bibleBooks";
import { getChapterVerseNumbers } from "@/lib/chapterVerseIndex";

export interface LibraryStats {
  books: number;
  chapters: number;
  verses: number;
  words: number;
}

// Learned verses as "book|chapter:verse" → word count. A verse counts once even when passages
// overlap; a passage whose text hasn't loaded yet is listed from its own range (words unknown).
export function learnedVerseWords(passages: LibraryPassage[]): Map<string, number> {
  const learned = new Map<string, number>();
  passages.forEach((passage) => {
    if (passage.verseWords) {
      passage.verseWords.slice(0, passage.learnedCount).forEach(([ref, words]) => learned.set(`${passage.book}|${ref}`, words));
      return;
    }
    if (passage.start.chapter !== passage.end.chapter) return;
    for (let verse = passage.start.verse; verse < passage.start.verse + passage.learnedCount; verse++) {
      const key = `${passage.book}|${passage.start.chapter}:${verse}`;
      if (!learned.has(key)) learned.set(key, 0);
    }
  });
  return learned;
}

// What's memorized: whole books, whole chapters, verses and words. A chapter counts once every
// verse in it is learned (its length is known once it has loaded on this device).
export function libraryStats(library: LibraryState): LibraryStats {
  const learned = learnedVerseWords(library.passages);
  const books = new Set(library.passages.filter((p) => p.learnedCount > 0).map((p) => p.book));
  let chapters = 0;
  let wholeBooks = 0;
  books.forEach((book) => {
    const count = BIBLE_BOOKS.find((entry) => entry.name === book)?.chapterCount ?? 0;
    let done = 0;
    for (let chapter = 1; chapter <= count; chapter++) {
      const numbers = getChapterVerseNumbers(book, chapter);
      if (numbers?.length && numbers.every((verse) => learned.has(`${book}|${chapter}:${verse}`))) done++;
    }
    chapters += done;
    if (count > 0 && done === count) wholeBooks++;
  });
  let words = 0;
  learned.forEach((count) => (words += count));
  return { books: wholeBooks, chapters, verses: learned.size, words };
}
