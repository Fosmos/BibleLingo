import type { VerseRef } from "@/types";

export interface Suggestion {
  book: string;
  start: VerseRef;
  end: VerseRef;
  note: string;
}

function s(book: string, c1: number, v1: number, c2: number, v2: number, note: string): Suggestion {
  return { book, start: { chapter: c1, verse: v1 }, end: { chapter: c2, verse: v2 }, note };
}

// Popular passages: Library suggestions and the verse of the day.
export const POPULAR: Suggestion[] = [
  s("John", 3, 16, 3, 16, "God's love"),
  s("Psalms", 23, 1, 23, 6, "The Lord is my shepherd"),
  s("Romans", 8, 28, 8, 39, "Nothing can separate us"),
  s("Philippians", 4, 6, 4, 7, "Peace in prayer"),
  s("Proverbs", 3, 5, 3, 6, "Trust in the Lord"),
  s("Isaiah", 40, 28, 40, 31, "Renewed strength"),
  s("Matthew", 5, 3, 5, 12, "The Beatitudes"),
  s("1 Corinthians", 13, 4, 13, 7, "Love is patient"),
  s("Galatians", 5, 22, 5, 23, "Fruit of the Spirit"),
  s("Ephesians", 2, 8, 2, 10, "Saved by grace"),
  s("Joshua", 1, 9, 1, 9, "Be strong and courageous"),
  s("Hebrews", 11, 1, 11, 6, "By faith"),
  s("Psalms", 1, 1, 1, 6, "The two ways"),
  s("Romans", 12, 1, 12, 2, "A living sacrifice"),
];

// Courses: longer, ordered runs.
export const COURSES: { title: string; sub: string; items: Suggestion[] }[] = [
  { title: "Romans Road", sub: "5 passages · the gospel", items: [s("Romans", 3, 23, 3, 23, ""), s("Romans", 6, 23, 6, 23, ""), s("Romans", 5, 8, 5, 8, ""), s("Romans", 10, 9, 10, 10, ""), s("Romans", 8, 1, 8, 1, "")] },
  { title: "Psalms of comfort", sub: "4 psalms", items: [s("Psalms", 23, 1, 23, 6, ""), s("Psalms", 46, 1, 46, 3, ""), s("Psalms", 121, 1, 121, 8, ""), s("Psalms", 91, 1, 91, 4, "")] },
  { title: "Sermon on the Mount", sub: "Matthew 5–7 in pieces", items: [s("Matthew", 5, 3, 5, 12, ""), s("Matthew", 5, 13, 5, 16, ""), s("Matthew", 6, 9, 6, 13, ""), s("Matthew", 6, 25, 6, 34, ""), s("Matthew", 7, 7, 7, 12, "")] },
];

export function verseOfDay(now: Date = new Date()): Suggestion {
  const day = Math.floor(now.getTime() / 86_400_000);
  return POPULAR[day % POPULAR.length];
}
