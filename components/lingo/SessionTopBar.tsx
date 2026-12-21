import Link from "next/link";
import { X } from "lucide-react";
import { Meter } from "@/components/lingo/Meter";

interface SessionTopBarProps {
  progress: number;
  label: string;
  exitHref?: string;
}

// Learn and Review's top line: close, progress, and where you are.
export function SessionTopBar({
  progress,
  label,
  exitHref = "/",
}: SessionTopBarProps) {
  return (
    <div className="flex items-center gap-3">
      <Link href={exitHref} aria-label="Close" className="text-lb-faint">
        <X size={28} strokeWidth={2.6} />
      </Link>
      <Meter value={progress} tone="green" className="h-4" />
      <span className="shrink-0 font-display text-base font-semibold text-lb-muted">
        {label}
      </span>
    </div>
  );
}
