import type { VerseSegment } from "@/types";
import { tokenizeVerseWords } from "@/lib/verseWords";

export interface PassageWords {
  words: string[];
  // Word index → the verse number that starts there.
  markers: Record<number, number>;
}

export function passageWords(verses: VerseSegment[]): PassageWords {
  const words: string[] = [];
  const markers: Record<number, number> = {};
  verses.forEach((verse) => {
    markers[words.length] = verse.verseNumber;
    words.push(...tokenizeVerseWords(verse.text));
  });
  return { words, markers };
}

// Each verse's "chapter:verse" and word count, as stored on a passage.
export function verseWordCounts(verses: VerseSegment[]): [string, number][] {
  return verses.map((verse) => [`${verse.chapter}:${verse.verseNumber}`, tokenizeVerseWords(verse.text).length]);
}
