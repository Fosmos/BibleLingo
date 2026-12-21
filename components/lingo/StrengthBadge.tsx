import { strengthTone } from "@/lib/strength";

interface StrengthBadgeProps {
  strength: number;
  size?: "sm" | "md";
  // "learning": how much of a passage is learned, in blue, filling up as verses are learned.
  kind?: "strength" | "learning";
}

const TONES = {
  strong: { text: "text-lb-green", bar: "bg-lb-green" },
  fading: { text: "text-[#B87D00]", bar: "bg-lb-sun" },
  weak: { text: "text-lb-orange", bar: "bg-lb-orange" },
  learning: { text: "text-lb-blue", bar: "bg-lb-blue" },
};

// A percent with four little bars: memory strength (emptying as it fades) or learning
// progress (filling as verses are learned).
export function StrengthBadge({
  strength,
  size = "sm",
  kind = "strength",
}: StrengthBadgeProps) {
  const learning = kind === "learning";
  const tone = TONES[learning ? "learning" : strengthTone(strength)];
  const lit = learning
    ? Math.min(4, Math.floor(strength / 25))
    : Math.min(4, Math.max(1, Math.round(strength / 25)));
  return (
    <span
      className="inline-flex items-center gap-1.5"
      aria-label={`${learning ? "Learned" : "Strength"} ${strength}%`}
    >
      <span className="flex items-end gap-[2px]">
        {[0, 1, 2, 3].map((index) => (
          <span
            key={index}
            className={`w-[4px] rounded-sm ${index < lit ? tone.bar : "bg-lb-chip"} ${["h-1.5", "h-2.5", "h-3.5", "h-[18px]"][index]}`}
          />
        ))}
      </span>
      <span
        className={`font-display font-semibold ${tone.text} ${size === "md" ? "text-xl" : "text-base"}`}
      >
        {strength}%
      </span>
    </span>
  );
}
