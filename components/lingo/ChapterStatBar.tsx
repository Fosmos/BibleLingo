import type { ChapterStats } from "@/lib/chapterStats";
import { strengthTone } from "@/lib/strength";

interface ChapterStatBarProps {
  stats: ChapterStats;
  // Which verses are memorized, once the chapter has loaded.
  verses: string | null;
}

const TONES = {
  strong: "text-lb-green",
  fading: "text-lb-orange",
  weak: "text-lb-orange",
};

// At the top of a chapter with memorized verses: how strong they are, when they were last and
// will next be reviewed, and which verses they are.
export function ChapterStatBar({ stats, verses }: ChapterStatBarProps) {
  const items = [
    {
      label: "Strength",
      value: `${stats.strength}%`,
      tone: TONES[strengthTone(stats.strength)],
    },
    { label: "Last review", value: stats.lastReview, tone: "text-lb-ink" },
    {
      label: "Next review",
      value: stats.nextReview,
      tone: stats.due ? "text-lb-orange" : "text-lb-ink",
    },
  ];
  return (
    <section className="rounded-2xl border-2 border-lb-line bg-white text-center">
      <dl className="grid grid-cols-3 divide-x-2 divide-lb-line py-2">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse px-1">
            <dt className="text-[11px] font-extrabold text-lb-muted">
              {item.label}
            </dt>
            <dd className={`font-display text-base font-semibold ${item.tone}`}>
              {item.value}
            </dd>
          </div>
        ))}
      </dl>
      {verses && (
        <p className="border-t-2 border-lb-line px-3 py-2 text-sm font-extrabold text-lb-green">
          {verses}
        </p>
      )}
    </section>
  );
}
