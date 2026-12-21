"use client";

import { Flame } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { pointsToday, weekActivity } from "@/lib/passages";
import { Meter } from "@/components/lingo/Meter";

// This week at a glance: the streak, each day done or not, and today's goal.
export function WeekStrip() {
  const library = useProgressStore((state) => state.library);
  const streak = useProgressStore((state) => state.streak.currentStreak);
  const today = pointsToday(library);
  return (
    <section className="flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-4">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 font-display text-xl font-semibold text-lb-orange">
          <Flame size={24} strokeWidth={2.6} />
          {streak} day streak
        </span>
        <span className="text-sm font-extrabold text-lb-muted">
          {Math.min(today, library.dailyGoal)}/{library.dailyGoal} today
        </span>
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {weekActivity(library).map((day) => (
          <div key={day.key} className="flex flex-col items-center gap-1">
            <span
              className={`text-xs font-black ${day.today ? "text-lb-ink" : "text-lb-muted"}`}
            >
              {day.letter}
            </span>
            <span
              className={`h-8 w-8 rounded-full ${day.done ? "bg-lb-orange" : day.today ? "border-2 border-dashed border-lb-orange" : "bg-lb-chip"}`}
            />
          </div>
        ))}
      </div>
      <Meter value={today / library.dailyGoal} tone="sun" className="h-2.5" />
    </section>
  );
}
