// Where a chapter's verses are on screen. Each verse is an inline element with data-verse.

function linesOf(element: Element): DOMRect[] {
  return [...element.getClientRects()].filter((rect) => rect.width > 0);
}

// The line where a verse starts or ends.
export function verseEdge(container: Element, verse: number, edge: "start" | "end"): { x: number; top: number; height: number } | null {
  const element = container.querySelector(`[data-verse="${verse}"]`);
  const lines = element ? linesOf(element) : [];
  if (lines.length === 0) return null;
  const line = edge === "start" ? lines[0] : lines[lines.length - 1];
  return { x: edge === "start" ? line.left : line.right, top: line.top, height: line.height };
}

// The verse at a point, or the closest one: the nearest line first, then the nearest on it.
export function verseAt(container: Element, x: number, y: number): number | null {
  let best: number | null = null;
  let bestScore = Infinity;
  container.querySelectorAll("[data-verse]").forEach((element) => {
    linesOf(element).forEach((line) => {
      const away = Math.abs(y - (line.top + line.bottom) / 2);
      const aside = Math.max(line.left - x, 0, x - line.right);
      const score = Math.round(away / (line.height / 2)) * 10_000 + aside;
      if (score < bestScore) {
        bestScore = score;
        best = Number(element.getAttribute("data-verse"));
      }
    });
  });
  return best;
}
