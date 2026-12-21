import type { ReactNode } from "react";

interface ProgressRingProps {
  // 0 to 1.
  value: number;
  size?: number;
  stroke?: number;
  tone?: "green" | "blue" | "sun";
  children?: ReactNode;
}

const STROKE = {
  green: "stroke-lb-green",
  blue: "stroke-lb-blue",
  sun: "stroke-lb-sun",
};

export function ProgressRing({
  value,
  size = 72,
  stroke = 8,
  tone = "green",
  children,
}: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const shown = Math.max(0, Math.min(1, value));
  return (
    <div className="relative flex shrink-0 items-center justify-center">
      <svg width={size} height={size} className="-rotate-90" aria-hidden>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={stroke}
          className="fill-none stroke-lb-chip"
        />
        {shown > 0 && (
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={`${circumference * shown} ${circumference}`}
            className={`fill-none ${STROKE[tone]}`}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        {children}
      </div>
    </div>
  );
}
