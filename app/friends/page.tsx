"use client";

import { Trophy } from "lucide-react";
import { useProgressStore } from "@/store/useProgressStore";
import { useAuthStore } from "@/store/useAuthStore";
import { pointsThisWeek, weekActivity } from "@/lib/passages";
import { Screen } from "@/components/lingo/Screen";

// Leagues need other players' weekly points from the server; until then this shows your own week.
export default function FriendsPage() {
  const library = useProgressStore((state) => state.library);
  const username = useAuthStore((state) => state.currentUsername) ?? "You";
  const week = weekActivity(library);
  const most = Math.max(1, ...week.map((day) => library.pointsByDay[day.key] ?? 0));
  return (
    <Screen>
      <h1 className="font-display text-[30px] font-semibold">Friends</h1>
      <section className="flex items-center gap-4 rounded-3xl bg-lb-sun-soft p-5">
        <Trophy size={40} className="text-lb-sun" strokeWidth={2.4} />
        <div>
          <p className="font-display text-xl font-semibold">{username}</p>
          <p className="font-bold text-lb-muted">{pointsThisWeek(library)} points this week</p>
        </div>
      </section>
      <section className="flex flex-col gap-3 rounded-3xl border-2 border-lb-line bg-white p-5">
        <p className="text-xs font-black tracking-[0.08em] text-lb-muted">THIS WEEK</p>
        <svg viewBox="0 0 140 64" className="w-full" aria-label="Points per day this week">
          {week.map((day, index) => {
            const height = ((library.pointsByDay[day.key] ?? 0) / most) * 48;
            return (
              <g key={day.key}>
                <rect x={index * 20 + 3} y={52 - height} width={14} height={Math.max(height, 1)} rx={3} className={day.today ? "fill-lb-blue" : "fill-lb-green"} />
                <text x={index * 20 + 10} y={62} textAnchor="middle" className="fill-lb-muted text-[7px] font-black">
                  {day.letter}
                </text>
              </g>
            );
          })}
        </svg>
      </section>
      <section className="rounded-3xl border-2 border-dashed border-lb-line p-5 text-center font-bold text-lb-muted">
        Leagues with friends are coming next: add friends, then climb a weekly league with your points.
      </section>
    </Screen>
  );
}
