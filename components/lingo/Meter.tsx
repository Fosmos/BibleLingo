interface MeterProps {
  // 0 to 1.
  value: number;
  tone?: "blue" | "green" | "sun" | "orange";
  className?: string;
}

const FILL = {
  blue: "fill-lb-blue",
  green: "fill-lb-green",
  sun: "fill-lb-sun",
  orange: "fill-lb-orange",
};

// A rounded progress bar, drawn in SVG so its width needs no inline style.
export function Meter({
  value,
  tone = "green",
  className = "h-3",
}: MeterProps) {
  const width = Math.max(0, Math.min(1, value)) * 100;
  return (
    <svg
      className={`w-full overflow-hidden rounded-full ${className}`}
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      aria-hidden
    >
      <rect width="100" height="10" className="fill-lb-chip" />
      {width > 0 && <rect width={width} height="10" className={FILL[tone]} />}
    </svg>
  );
}
