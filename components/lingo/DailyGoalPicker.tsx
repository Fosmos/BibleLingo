"use client";

import { useProgressStore } from "@/store/useProgressStore";
import { versesPerDay, VERSES_PER_DAY_CHOICES } from "@/lib/librarySettings";
import { setVersesPerDay } from "@/store/libraryActions";

interface DailyGoalPickerProps {
  onPicked?: () => void;
}

// How many new verses to learn each day.
export function DailyGoalPicker({ onPicked }: DailyGoalPickerProps) {
  const perDay = useProgressStore((state) => versesPerDay(state.library));
  return (
    <div className="grid grid-cols-5 gap-2">
      {VERSES_PER_DAY_CHOICES.map((count) => (
        <button
          key={count}
          type="button"
          aria-label={`${count} ${count === 1 ? "verse" : "verses"} a day`}
          aria-pressed={count === perDay}
          onClick={() => {
            setVersesPerDay(count);
            onPicked?.();
          }}
          className={`rounded-2xl border-2 py-3 text-center font-display text-xl font-semibold ${count === perDay ? "border-lb-blue bg-lb-blue-soft text-lb-blue-ink" : "border-lb-line bg-white text-lb-ink"}`}
        >
          {count}
        </button>
      ))}
    </div>
  );
}
