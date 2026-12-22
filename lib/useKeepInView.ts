"use client";

import { useEffect, type RefObject } from "react";

// Scrolls only `scroller` (never the page) so the typing caret stays between its top edge and
// two thirds of the way down: when the caret moves, or the scroller resizes (keyboard opening).
export function useKeepInView(
  scroller: RefObject<HTMLElement | null>,
  caret: RefObject<HTMLElement | null>,
  position: number,
): void {
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const check = () => {
      if (!caret.current) return;
      const area = box.getBoundingClientRect();
      const mark = caret.current.getBoundingClientRect();
      const lowest = area.top + area.height * 0.67;
      if (mark.bottom > lowest) box.scrollBy(0, mark.bottom - lowest);
      else if (mark.top < area.top)
        box.scrollBy(0, mark.top - area.top - mark.height);
    };
    check();
    const observer = new ResizeObserver(check);
    observer.observe(box);
    return () => observer.disconnect();
  }, [scroller, caret, position]);
}
