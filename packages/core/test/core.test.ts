import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  compileIcon,
  frameGrid,
  mergeRects,
  MODES,
  parseIcon,
  pathToRects,
  toSvg,
  validateIcon,
  type CompiledIcon,
  type Grid,
  type Layer,
  type Mode,
} from "../src/index";

const ICONS = join(__dirname, "../../../icons");
const files = readdirSync(ICONS).filter((f) => f.endsWith(".json"));
const load = (f: string) => JSON.parse(readFileSync(join(ICONS, f), "utf8"));

const MONO: Record<string, string | null> = { x: "ink", a: "ink", s: "soft", h: null };
const keyed = (g: Grid, mode: Mode) => g.map((c) => (c == null ? null : mode === "mono" ? MONO[c]! : c));

/** Paint layers back onto an empty grid; fails on overlap. */
function paint(layers: Layer[], n: number, into: (string | null)[] = new Array(n * n).fill(null)) {
  for (const l of layers)
    for (const r of pathToRects(l.d))
      for (let y = r.y; y < r.y + r.h; y++)
        for (let x = r.x; x < r.x + r.w; x++) {
          expect(into[y * n + x], `overlap at ${x},${y}`).toBeNull();
          into[y * n + x] = l.key;
        }
  return into;
}

describe("every icon in icons/", () => {
  it("has a file name matching its name", () => {
    for (const f of files) expect(load(f).name + ".json").toBe(f);
  });

  for (const f of files) {
    describe(f, () => {
      const src = parseIcon(load(f));
      const icon: CompiledIcon = compileIcon(src);
      for (const mode of MODES) {
        it(`${mode}: static output round-trips to the base grid`, () => {
          expect(paint(icon[mode].static, icon.size)).toEqual(keyed(frameGrid(src, "base"), mode));
        });
        if (icon.animated)
          it(`${mode}: shared + each frame round-trips to that frame`, () => {
            for (const id of icon.frameIds) {
              const shared = paint(icon[mode].shared, icon.size);
              expect(paint(icon[mode].frames[id]!, icon.size, shared), id).toEqual(keyed(frameGrid(src, id), mode));
            }
          });
      }
    });
  }
});

describe("validateIcon", () => {
  const ok = load("heart.json");
  it("accepts a valid icon", () => expect(validateIcon(ok)).toEqual([]));
  it("reports bad rows, cells, frames and animations", () => {
    const bad = structuredClone(ok);
    bad.base[0] = "....";
    bad.base[1] = "..........q.....";
    bad.frames.big = { from: "nope" };
    bad.animations.hover.seq.push(["ghost", 5]);
    const p = validateIcon(bad).join("\n");
    expect(p).toMatch(/base\[0\]: has 4 cells/);
    expect(p).toMatch(/unknown cell\(s\) "q"/);
    expect(p).toMatch(/unknown frame "nope"/);
    expect(p).toMatch(/unknown frame "ghost"/);
    expect(p).toMatch(/ms must be an integer/);
  });
  it("catches from-cycles", () => {
    const bad = structuredClone(ok);
    bad.frames = { a: { from: "b" }, b: { from: "a" } };
    bad.animations = {};
    expect(validateIcon(bad).join("\n")).toMatch(/loops/);
  });
});

describe("frames", () => {
  it("applies shift then row overrides", () => {
    const src = parseIcon({ ...load("heart.json"), frames: { up: { shift: [0, -1], rows: { "15": "x..............." } } }, animations: {} });
    const rows = frameGrid(src, "up");
    expect(rows[1 * 16 + 3]).toBe("x"); // base row 2 col 3 moved up one
    expect(rows[15 * 16]).toBe("x");
  });
});

describe("mergeRects", () => {
  it("merges a filled square into one rect", () => {
    const cells = new Array(16).fill("x");
    expect(mergeRects(cells, 4).get("x")).toEqual([{ x: 0, y: 0, w: 4, h: 4 }]);
  });
});

describe("toSvg", () => {
  const heart = compileIcon(load("heart.json"));
  it("static mono uses currentColor and crispEdges", () => {
    const svg = toSvg(heart, { play: "none" });
    expect(svg).toContain('fill="currentColor"');
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).not.toContain("<style>");
    expect(svg).not.toContain("FFC2CE"); // highlight dropped in mono
  });
  it("color mode uses the palette", () => {
    expect(toSvg(heart, { mode: "color", play: "none" })).toContain("#FFC2CE");
  });
  it("animated output matches snapshot", () => {
    expect(toSvg(heart)).toMatchSnapshot();
    expect(heart.css).toMatchSnapshot();
  });
});
