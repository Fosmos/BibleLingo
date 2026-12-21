import Link from "next/link";
import { ChevronLeft, Plus } from "lucide-react";
import { findBook } from "@/lib/bibleBooks";
import { Screen } from "@/components/lingo/Screen";
import { MyVersesList } from "@/components/lingo/MyVersesList";
import { LoadingScreen } from "@/components/lingo/LoadingScreen";

// One book in the library: what's due, being learned, and memorized there.
export default async function LibraryBookPage({
  params,
}: PageProps<"/library/book/[name]">) {
  const book = findBook(decodeURIComponent((await params).name));
  if (!book)
    return <LoadingScreen message="That book isn't in the Bible list." />;
  return (
    <Screen>
      <div className="flex items-center gap-2">
        <Link href="/library" aria-label="Back" className="text-lb-muted">
          <ChevronLeft size={28} />
        </Link>
        <h1 className="flex-1 font-display text-[28px] font-semibold">
          {book.name}
        </h1>
        <Link
          href={`/library/find?q=${encodeURIComponent(book.name)}`}
          aria-label={`Add verses from ${book.name}`}
          className="flex h-10 w-10 items-center justify-center rounded-xl bg-lb-blue-soft text-lb-blue"
        >
          <Plus size={22} strokeWidth={3} />
        </Link>
      </div>
      <MyVersesList book={book.name} />
    </Screen>
  );
}
