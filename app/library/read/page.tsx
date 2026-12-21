import { findBook } from "@/lib/bibleBooks";
import { ChapterReader } from "@/components/lingo/ChapterReader";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

// /library/read?book=John&chapter=3&verse=16 — a chapter to read, opened at a verse. &known=1
// when adding verses already memorized.
export default async function ReadPage({
  searchParams,
}: PageProps<"/library/read">) {
  const params = await searchParams;
  const book =
    typeof params.book === "string" ? findBook(params.book) : undefined;
  if (!book) return <LoadingScreen message="Pick a book first." />;
  const chapter = Math.min(
    Math.max(Number(params.chapter) || 1, 1),
    book.chapterCount,
  );
  const verse = Number(params.verse) || null;
  return (
    <ChapterReader
      key={`${book.name}${chapter}`}
      book={book}
      chapter={chapter}
      verse={verse}
      known={params.known === "1"}
    />
  );
}
