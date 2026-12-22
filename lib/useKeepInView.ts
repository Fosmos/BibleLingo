"use client";

import { useEffect, type RefObject } from "react";

// How much of the screen the phone keyboard covers, as the CSS variable --lb-keyboard (0px with
// no keyboard), so a page can leave room below for it.
function trackKeyboard(): () => void {
  const viewport = window.visualViewport;
  if (!viewport) return () => undefined;
  const update = () => {
    const covered = Math.max(
      0,
      window.innerHeight - viewport.height - viewport.offsetTop,
    );
    document.documentElement.style.setProperty(
      "--lb-keyboard",
      `${Math.round(covered)}px`,
    );
  };
  update();
  viewport.addEventListener("resize", update);
  viewport.addEventListener("scroll", update);
  return () => {
    viewport.removeEventListener("resize", update);
    viewport.removeEventListener("scroll", update);
    document.documentElement.style.setProperty("--lb-keyboard", "0px");
  };
}

// Keeps an element (the typing caret) in the part of the screen the keyboard doesn't cover: when
// it moves, or the keyboard opens, it's scrolled to about a third of the way down the visible area.
export function useKeepInView(
  ref: RefObject<HTMLElement | null>,
  position: number,
): void {
  useEffect(trackKeyboard, []);
  useEffect(() => {
    const viewport = window.visualViewport;
    const check = () => {
      const element = ref.current;
      if (!element) return;
      const top = viewport?.offsetTop ?? 0;
      const height = viewport?.height ?? window.innerHeight;
      const rect = element.getBoundingClientRect();
      if (rect.top < top + 56 || rect.bottom > top + height * 0.6) {
        window.scrollBy({
          top: rect.top - (top + height * 0.33),
          behavior: "smooth",
        });
      }
    };
    check();
    viewport?.addEventListener("resize", check);
    return () => viewport?.removeEventListener("resize", check);
  }, [ref, position]);
}
