import { ChunkyButton } from "@/components/lingo/ChunkyButton";
import { useProgressStore } from "@/store/useProgressStore";

export interface ReviewResult {
  id: string;
  label: string;
  accuracy: number;
  points: number;
}

interface ReviewDoneProps {
  results: ReviewResult[];
}

// The end of a review: each passage's percent, the points, the streak.
export function ReviewDone({ results }: ReviewDoneProps) {
  const streak = useProgressStore((state) => state.streak.currentStreak);
  const points = results.reduce((sum, result) => sum + result.points, 0);
  const average = Math.round(
    results.reduce((sum, result) => sum + result.accuracy, 0) / results.length,
  );
  return (
    <div className="flex min-h-dvh justify-center bg-lb-ground font-body text-lb-ink">
      <div className="flex w-full max-w-md flex-col gap-5 px-5 pb-8 pt-16">
        <h1 className="text-center font-display text-[32px] font-semibold">
          Review done
        </h1>
        <div className="grid grid-cols-3 gap-3 text-center">
          <Stat value={`${average}%`} label="accuracy" tone="text-lb-green" />
          <Stat value={`+${points}`} label="points" tone="text-[#B87D00]" />
          <Stat
            value={String(streak)}
            label="day streak"
            tone="text-lb-orange"
          />
        </div>
        <p className="mt-2 text-xs font-black tracking-[0.08em] text-lb-muted">
          PASSAGES
        </p>
        <ul className="flex flex-col gap-2">
          {results.map((result) => (
            <li
              key={result.id}
              className="flex items-center justify-between rounded-2xl border-2 border-lb-line bg-white px-4 py-3"
            >
              <span className="font-display text-lg font-semibold">
                {result.label}
              </span>
              <span
                className={`font-display text-lg font-semibold ${result.accuracy >= 90 ? "text-lb-green" : "text-lb-orange"}`}
              >
                {result.accuracy}%
              </span>
            </li>
          ))}
        </ul>
        <div className="mt-auto">
          <ChunkyButton tone="green" href="/">
            Continue
          </ChunkyButton>
        </div>
      </div>
    </div>
  );
}

interface StatProps {
  value: string;
  label: string;
  tone: string;
}

function Stat({ value, label, tone }: StatProps) {
  return (
    <div className="rounded-2xl border-2 border-lb-line bg-white py-3">
      <div className={`font-display text-2xl font-semibold ${tone}`}>
        {value}
      </div>
      <div className="text-xs font-extrabold text-lb-muted">{label}</div>
    </div>
  );
}
