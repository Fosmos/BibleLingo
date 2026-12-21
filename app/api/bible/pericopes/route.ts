import { NextRequest, NextResponse } from "next/server";
import { findBook } from "@/lib/bibleBooks";
import { fetchEsvPericopes, EsvApiError } from "@/lib/bibleProviders/esv";
import {
  fetchApiBibleHeadings,
  ApiBibleError,
} from "@/lib/bibleProviders/apiBible";

// Section headings for a chapter. With `version` (other than ESV), the translation's own headings
// from api.bible; without it, the ESV's (what the older screens always used).
export async function GET(request: NextRequest) {
  const bookName = request.nextUrl.searchParams.get("book");
  const chapterParam = request.nextUrl.searchParams.get("chapter");
  const chapter = chapterParam ? Number(chapterParam) : NaN;

  if (!bookName || !Number.isInteger(chapter) || chapter < 1) {
    return NextResponse.json(
      { error: "Missing or invalid book or chapter query parameter." },
      { status: 400 },
    );
  }

  const book = findBook(bookName);
  if (!book) {
    return NextResponse.json(
      { error: `Unknown book "${bookName}".` },
      { status: 400 },
    );
  }

  const version = request.nextUrl.searchParams.get("version");
  if (version && version !== "ESV") {
    try {
      const apiKey = process.env.BIBLE_API_KEY;
      if (!apiKey)
        throw new ApiBibleError("This server has no BIBLE_API_KEY configured.");
      return NextResponse.json({
        pericopes: await fetchApiBibleHeadings(book, chapter, version, apiKey),
      });
    } catch (error) {
      const message =
        error instanceof ApiBibleError
          ? error.message
          : "Unexpected error fetching section headings.";
      return NextResponse.json({ error: message }, { status: 502 });
    }
  }

  try {
    const apiKey = process.env.ESV_API_KEY;
    if (!apiKey) {
      throw new EsvApiError(
        "This server has no ESV_API_KEY configured. Sign up free at https://api.esv.org, create an API application, add ESV_API_KEY to .env.local (see .env.local.example), and restart the dev server.",
      );
    }
    const pericopes = await fetchEsvPericopes(book, chapter, apiKey);
    return NextResponse.json({ pericopes });
  } catch (error) {
    if (error instanceof EsvApiError) {
      return NextResponse.json({ error: error.message }, { status: 502 });
    }
    return NextResponse.json(
      { error: "Unexpected error fetching section headings." },
      { status: 502 },
    );
  }
}
