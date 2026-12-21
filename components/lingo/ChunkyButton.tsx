import Link from "next/link";
import type { ReactNode } from "react";

type Tone = "blue" | "green" | "white" | "sun";

interface ChunkyButtonProps {
  tone?: Tone;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  children: ReactNode;
  className?: string;
}

const TONES: Record<Tone, string> = {
  blue: "bg-lb-blue text-white shadow-[0_5px_0_var(--color-lb-blue-dark)]",
  green: "bg-lb-green text-white shadow-[0_5px_0_var(--color-lb-green-dark)]",
  sun: "bg-lb-sun text-lb-ink shadow-[0_5px_0_#B87D00]",
  white:
    "border-2 border-lb-line bg-white text-lb-ink shadow-[0_4px_0_var(--color-lb-line)]",
};

// The overhaul's main action: a rounded, raised button that presses into its own shadow.
export function ChunkyButton({
  tone = "blue",
  href,
  onClick,
  disabled,
  children,
  className = "",
}: ChunkyButtonProps) {
  const classes = `lb-press flex h-[52px] w-full items-center justify-center gap-2 rounded-2xl px-4 font-body text-base font-black ${TONES[tone]} ${
    disabled ? "pointer-events-none opacity-50" : ""
  } ${className}`;
  if (href) {
    return (
      <Link href={href} onClick={onClick} className={classes}>
        {children}
      </Link>
    );
  }
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={classes}
    >
      {children}
    </button>
  );
}
