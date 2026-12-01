import type { Rect } from "./types";

/**
 * Merges cells into as few rectangles as a simple greedy pass finds: horizontal runs per row,
 * then a run extends the rectangle above it when x, width and key match.
 * `cells` is row-major, length n*n; null = empty. Returns rects grouped by key.
 */
export function mergeRects(cells: (string | null)[], n: number): Map<string, Rect[]> {
  const out = new Map<string, Rect[]>();
  let open = new Map<string, Rect>(); // "x,w,key" -> rect still growing downward
  for (let y = 0; y < n; y++) {
    const next = new Map<string, Rect>();
    let x = 0;
    while (x < n) {
      const key = cells[y * n + x];
      if (key == null) {
        x++;
        continue;
      }
      let w = 1;
      while (x + w < n && cells[y * n + x + w] === key) w++;
      const id = `${x},${w},${key}`;
      const above = open.get(id);
      if (above) {
        above.h++;
        next.set(id, above);
      } else {
        const r = { x, y, w, h: 1 };
        if (!out.has(key)) out.set(key, []);
        out.get(key)!.push(r);
        next.set(id, r);
      }
      x += w;
    }
    open = next;
  }
  return out;
}

/** Rects as compact SVG path data: `M x y h w v h h -w z` per rect. */
export function rectsToPath(rects: Rect[]): string {
  return rects.map((r) => `M${r.x} ${r.y}h${r.w}v${r.h}h-${r.w}z`).join("");
}

/** Inverse of rectsToPath, for tests and the editor. Only understands paths this module writes. */
export function pathToRects(d: string): Rect[] {
  const re = /M(\d+) (\d+)h(\d+)v(\d+)h-\d+z/g;
  const out: Rect[] = [];
  for (const m of d.matchAll(re)) out.push({ x: +m[1]!, y: +m[2]!, w: +m[3]!, h: +m[4]! });
  return out;
}
