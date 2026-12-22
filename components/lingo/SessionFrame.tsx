"use client";

import type { ReactNode } from "react";
import { useVisibleArea } from "@/lib/useVisibleArea";

interface SessionFrameProps {
  children: ReactNode;
}

// Learn and Review's screen: exactly the area above the phone keyboard. The page itself never
// scrolls, so the top bar, title and score stay put while the typing box scrolls inside.
export function SessionFrame({ children }: SessionFrameProps) {
  useVisibleArea();
  return (
    <div className="fixed inset-x-0 top-[var(--lb-visible-top,0px)] flex h-[var(--lb-visible-height,100dvh)] justify-center overflow-hidden bg-lb-ground font-body text-lb-ink">
      <div className="flex min-h-0 w-full max-w-md flex-col gap-4 px-4 pb-3 pt-4">
        {children}
      </div>
    </div>
  );
}
