"use client";

import { useEffect } from "react";

// Publishes the part of the screen the phone keyboard leaves uncovered as CSS variables:
// --lb-visible-top and --lb-visible-height. Unset (the full screen) when nothing is tracking.
export function useVisibleArea(): void {
  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const root = document.documentElement.style;
    const update = () => {
      root.setProperty("--lb-visible-top", `${viewport.offsetTop}px`);
      root.setProperty("--lb-visible-height", `${viewport.height}px`);
    };
    update();
    viewport.addEventListener("resize", update);
    viewport.addEventListener("scroll", update);
    return () => {
      viewport.removeEventListener("resize", update);
      viewport.removeEventListener("scroll", update);
      root.removeProperty("--lb-visible-top");
      root.removeProperty("--lb-visible-height");
    };
  }, []);
}
