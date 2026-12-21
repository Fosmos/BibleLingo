import { Check } from "lucide-react";
import { ChunkyButton } from "@/components/lingo/ChunkyButton";

interface LearnDoneProps {
  label: string;
  points: number;
  nextHref: string | null;
  onNext: () => void;
}

export function LearnDone({ label, points, nextHref, onNext }: LearnDoneProps) {
  return (
    <div className="flex min-h-dvh justify-center bg-lb-ground font-body text-lb-ink">
      <div className="flex w-full max-w-md flex-col items-center gap-4 px-6 pb-8 pt-24 text-center">
        <div className="flex h-24 w-24 items-center justify-center rounded-full bg-lb-green text-white shadow-[0_6px_0_var(--color-lb-green-dark)]">
          <Check size={52} strokeWidth={3.2} />
        </div>
        <h1 className="font-display text-[30px] font-semibold leading-tight">
          {label} is memorized
        </h1>
        <p className="font-bold text-lb-muted">It joins your reviews.</p>
        <div className="rounded-2xl bg-lb-sun-soft px-5 py-3 font-display text-xl font-semibold text-[#8A5A00]">
          +{points} points
        </div>
        <div className="mt-auto flex w-full flex-col gap-3">
          {nextHref && (
            <ChunkyButton tone="blue" onClick={onNext}>
              Learn the next verse
            </ChunkyButton>
          )}
          <ChunkyButton tone={nextHref ? "white" : "green"} href="/">
            Done
          </ChunkyButton>
        </div>
      </div>
    </div>
  );
}
