"use client";

import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";
import { verseAt, verseEdge } from "@/lib/verseGeometry";

interface SelectionHandleProps {
  edge: "start" | "end";
  // The selection's first (start) or last (end) verse, where the line stands.
  verse: number;
  container: RefObject<HTMLElement | null>;
  // Dragged to a verse.
  onMove: (verse: number) => void;
}

interface Drag {
  x: number;
  y: number;
  // From the finger to the middle of the line, so the line doesn't jump when grabbed.
  dx: number;
  dy: number;
  startY: number;
  moved: boolean;
  verse: number;
}

// Dragging this close to the top or bottom of the screen scrolls (the bottom has the tab bar and
// the Memorize card).
const TOP_ZONE = 90;
const BOTTOM_ZONE = 230;
const SCROLL_STEP = 7;

// A vertical line at one end of the selected verses, dragged to take in more or fewer. It sits
// over the text rather than in it, so it stays under the finger as the selection changes.
export function SelectionHandle({
  edge,
  verse,
  container,
  onMove,
}: SelectionHandleProps) {
  const handle = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  useLayoutEffect(() => {
    const box = container.current;
    if (!box) return;
    const place = () => {
      const spot = verseEdge(box, verse, edge);
      if (!spot) return;
      const area = box.getBoundingClientRect();
      const style = handle.current?.style;
      style?.setProperty("--handle-x", `${spot.x - area.left}px`);
      style?.setProperty("--handle-y", `${spot.top - area.top}px`);
      style?.setProperty("--handle-h", `${spot.height}px`);
    };
    place();
    const observer = new ResizeObserver(place);
    observer.observe(box);
    return () => observer.disconnect();
  }, [container, edge, verse]);

  useEffect(
    () => () => {
      drag.current = null;
    },
    [],
  );

  // Runs each frame of a drag, so it keeps going while the page scrolls under a still finger.
  const follow = () => {
    const now = drag.current;
    if (!now || !container.current) return;
    if (now.moved) {
      if (now.y < TOP_ZONE) window.scrollBy(0, -SCROLL_STEP);
      else if (now.y > window.innerHeight - BOTTOM_ZONE)
        window.scrollBy(0, SCROLL_STEP);
      const next = verseAt(container.current, now.x + now.dx, now.y + now.dy);
      if (next !== null && next !== now.verse) {
        now.verse = next;
        onMove(next);
      }
    }
    requestAnimationFrame(follow);
  };
  const stop = () => {
    drag.current = null;
  };
  return (
    <div
      ref={handle}
      role="slider"
      tabIndex={0}
      aria-label={edge === "start" ? "First verse" : "Last verse"}
      aria-valuenow={verse}
      onPointerDown={(event) => {
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        const line = event.currentTarget.getBoundingClientRect();
        drag.current = {
          x: event.clientX,
          y: event.clientY,
          dx: line.left + line.width / 2 - event.clientX,
          dy: line.top + line.height / 2 - event.clientY,
          startY: event.clientY,
          moved: false,
          verse,
        };
        requestAnimationFrame(follow);
      }}
      onPointerMove={(event) => {
        const now = drag.current;
        if (!now) return;
        now.moved ||=
          Math.hypot(event.clientX - now.x, event.clientY - now.startY) > 6;
        if (!now.moved) return;
        now.x = event.clientX;
        now.y = event.clientY;
      }}
      onPointerUp={stop}
      onPointerCancel={stop}
      onKeyDown={(event) => {
        if (event.key === "ArrowRight" || event.key === "ArrowDown")
          onMove(verse + 1);
        else if (event.key === "ArrowLeft" || event.key === "ArrowUp")
          onMove(verse - 1);
        else return;
        event.preventDefault();
      }}
      className="absolute left-[var(--handle-x)] top-[var(--handle-y)] z-10 h-[var(--handle-h)] w-10 -translate-x-1/2 cursor-ew-resize touch-none select-none outline-none focus-visible:rounded focus-visible:ring-2 focus-visible:ring-lb-blue"
    >
      <span className="absolute left-1/2 h-full w-[3px] -translate-x-1/2 rounded bg-lb-blue" />
      <span
        className={`absolute left-1/2 h-3.5 w-3.5 -translate-x-1/2 rounded-full bg-lb-blue ${edge === "start" ? "-top-2.5" : "-bottom-2.5"}`}
      />
    </div>
  );
}
