"use client";

import { useRef } from "react";
import type { VerseSegment } from "@/types";
import { sectionsOf, type ChapterHeading } from "@/lib/useChapterHeadings";
import { SelectionHandle } from "@/components/lingo/SelectionHandle";

export interface VerseRange {
  from: number;
  to: number;
}

interface SelectableChapterProps {
  verses: VerseSegment[];
  headings: ChapterHeading[];
  isMemorized: (verse: number) => boolean;
  // The verse searched for, highlighted until something is selected.
  searched: number | null;
  range: VerseRange | null;
  onSelect: (range: VerseRange) => void;
}

// A chapter's text. Tap a verse and a line goes to each end of it; drag either line to take in
// more verses. What's between them is highlighted.
export function SelectableChapter({
  verses,
  headings,
  isMemorized,
  searched,
  range,
  onSelect,
}: SelectableChapterProps) {
  const text = useRef<HTMLDivElement>(null);
  const exists = (verse: number) =>
    verses.some((segment) => segment.verseNumber === verse);
  const tone = (verse: number) => {
    if (range && verse >= range.from && verse <= range.to)
      return "bg-lb-blue-soft";
    if (isMemorized(verse)) return "bg-lb-green-soft";
    return verse === searched && !range ? "bg-lb-sun-soft" : "";
  };
  return (
    <div ref={text} className="relative flex flex-col gap-5">
      {sectionsOf(verses, headings).map((section) => (
        <section key={section.verses[0].id} className="flex flex-col gap-1">
          {section.heading && (
            <h2 className="pt-1 font-display text-lg font-semibold text-lb-ink">
              {section.heading}
            </h2>
          )}
          <p className="text-lg font-semibold leading-loose">
            {section.verses.map(({ id, verseNumber, text: words }) => (
              <span key={id}>
                <span
                  id={`v${verseNumber}`}
                  data-verse={verseNumber}
                  onClick={() =>
                    onSelect({ from: verseNumber, to: verseNumber })
                  }
                  className={`cursor-pointer ${tone(verseNumber)}`}
                >
                  <sup
                    className={`mr-0.5 font-display text-xs font-semibold ${isMemorized(verseNumber) ? "text-lb-green" : "text-lb-faint"}`}
                  >
                    {verseNumber}
                  </sup>
                  {words}
                </span>{" "}
              </span>
            ))}
          </p>
        </section>
      ))}
      {range && (
        <>
          <SelectionHandle
            edge="start"
            verse={range.from}
            container={text}
            onMove={(verse) =>
              exists(verse) &&
              onSelect({ from: Math.min(verse, range.to), to: range.to })
            }
          />
          <SelectionHandle
            edge="end"
            verse={range.to}
            container={text}
            onMove={(verse) =>
              exists(verse) &&
              onSelect({ from: range.from, to: Math.max(verse, range.from) })
            }
          />
        </>
      )}
    </div>
  );
}
