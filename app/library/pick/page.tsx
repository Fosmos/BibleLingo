import { findBook } from "@/lib/bibleBooks";
import { RangePicker } from "@/components/lingo/RangePicker";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

export default async function PickPage({ searchParams }: PageProps<"/library/pick">) {
  const params = await searchParams;
  const book = typeof params.book === "string" ? findBook(params.book) : undefined;
  if (!book) return <LoadingScreen message="Pick a book first." />;
  const chapter = typeof params.chapter === "string" ? Number(params.chapter) : null;
  return <RangePicker key={book.name} book={book} startChapter={chapter && chapter <= book.chapterCount ? chapter : null} />;
}
