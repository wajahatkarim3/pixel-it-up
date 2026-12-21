import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  bodyKey,
  compileIcon,
  faceKey,
  frameGrid,
  mergeRects,
  MODES,
  parseIcon,
  pathToRects,
  toSvg,
  translateGrid,
  validateIcon,
  withoutFace,
  type CompiledIcon,
  type Grid,
  type Layer,
  type Mode,
} from "../src/index";

const ROOT = join(__dirname, "../../..");
const ICONS = join(ROOT, "icons");
const list = (dir: string) => (existsSync(join(ROOT, dir)) ? readdirSync(join(ROOT, dir)).filter((f) => f.endsWith(".json")).map((f) => `${dir}/${f}`) : []);
/** Every icon source: icons/ plus the brand logos in brands/. */
const files = [...list("icons"), ...list("brands")];
const load = (f: string) => JSON.parse(readFileSync(f.includes("/") ? join(ROOT, f) : join(ICONS, f), "utf8"));

const keyed = (g: Grid, mode: Mode, face = false) => {
  const body = withoutFace(g, 16);
  return g.map((c, i) => (face ? faceKey(c, mode) : null) ?? bodyKey(body[i] ?? null, mode));
};

/** Paint layers onto a grid. Body layers must not overlap each other; `over` layers (face) may paint on top. */
function paint(layers: Layer[], n: number, into: (string | null)[] = new Array(n * n).fill(null), over = false) {
  for (const l of layers)
    for (const r of pathToRects(l.d))
      for (let y = r.y; y < r.y + r.h; y++)
        for (let x = r.x; x < r.x + r.w; x++) {
          if (!over) expect(into[y * n + x], `overlap at ${x},${y}`).toBeNull();
          into[y * n + x] = l.key;
        }
  return into;
}

describe("every icon in icons/ and brands/", () => {
  it("has a file name matching its name", () => {
    for (const f of files) expect(f.split("/")[1]).toBe(load(f).name + ".json");
  });
  it("brand logos are static and faceless", () => {
    for (const f of list("brands")) {
      const icon = compileIcon(load(f));
      expect(icon.animated, f).toBe(false);
      expect(icon.hasFace, f).toBe(false);
      expect(icon.title, `${f} needs a title with the brand's own spelling`).toBe(load(f).title);
    }
  });

  for (const f of files) {
    describe(f, () => {
      const src = parseIcon(load(f));
      const icon: CompiledIcon = compileIcon(src);
      for (const mode of MODES) {
        const m = icon[mode];
        it(`${mode}: static output round-trips to the base grid`, () => {
          const body = paint(m.static, icon.size);
          expect(body).toEqual(keyed(frameGrid(src, "base"), mode));
          if (icon.hasFace) expect(paint(m.face.static, icon.size, body, true)).toEqual(keyed(frameGrid(src, "base"), mode, true));
        });
        if (icon.animated)
          it(`${mode}: shared + each frame round-trips to that frame`, () => {
            for (const id of icon.frameIds) {
              // A moved frame is its source frame's drawing, translated (what the CSS does).
              const move = icon.moves[id];
              const from = move ? move.from : id;
              const at = (g: (string | null)[]) => (move ? (translateGrid(g as Grid, icon.size, move.dx, move.dy) as (string | null)[]) : g);
              expect(move ? m.frames[id] : m.frames[from], `${id}: moved frames have no layers, drawn ones do`).toEqual(move ? undefined : expect.anything());
              const body = paint(m.frames[from]!, icon.size, paint(m.shared, icon.size));
              expect(at(body), id).toEqual(keyed(frameGrid(src, id), mode));
              if (!icon.hasFace) continue;
              const faced = paint(m.face.frames[from]!, icon.size, paint(m.face.shared, icon.size, body, true), true);
              expect(at(faced), `${id} with face`).toEqual(keyed(frameGrid(src, id), mode, true));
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
    const heart = load("heart.json");
    const src = parseIcon({ ...heart, frames: { up: { shift: [0, -1], rows: { "15": "o..............." } } }, animations: {} });
    const g = frameGrid(src, "up");
    const at = (rows: string[], x: number, y: number) => rows[y]![x];
    for (let y = 1; y < 15; y++) for (let x = 0; x < 16; x++) expect(g[(y - 1) * 16 + x] ?? ".").toBe(at(heart.base, x, y));
    expect(g[15 * 16]).toBe("o");
  });
});

describe("moves", () => {
  it("stores a frame that is the drawing moved whole as a move, not a copy", () => {
    const send = compileIcon(load("send.json"));
    expect(send.moves.out1).toEqual({ from: "base", dx: 2, dy: 0 });
    expect(send.drawnFrames).not.toContain("out1");
    expect(send.mono.frames.out1).toBeUndefined();
    expect(send.css).toContain("translate(2px,0px)");
    expect(toSvg(send)).toContain('<g class="pxu-m">');
  });
  it("leaves icons without moved frames as they were", () => {
    const heart = compileIcon(load("heart.json"));
    expect(heart.moves).toEqual({});
    expect(toSvg(heart)).not.toContain("pxu-m");
  });
});

describe("mergeRects", () => {
  it("merges a filled square into one rect", () => {
    const cells = new Array(16).fill("o");
    expect(mergeRects(cells, 4).get("o")).toEqual([{ x: 0, y: 0, w: 4, h: 4 }]);
  });
});

describe("toSvg", () => {
  const heart = compileIcon(load("heart.json"));
  it("static mono uses currentColor and crispEdges", () => {
    const svg = toSvg(heart, { play: "none" });
    expect(svg).toContain('fill="currentColor"');
    expect(svg).toContain('shape-rendering="crispEdges"');
    expect(svg).not.toContain("<style>");
    expect(svg).toContain('fill-opacity="0.22"'); // body tone
    expect(svg).not.toContain("#"); // no palette colors in mono
  });
  it("color mode uses the palette", () => {
    expect(toSvg(heart, { mode: "color", play: "none" })).toContain(heart.colors.b);
  });
  it("face adds eyes only when asked", () => {
    expect(heart.hasFace).toBe(true);
    const plain = toSvg(heart, { mode: "color", play: "none" });
    const face = toSvg(heart, { mode: "color", play: "none", face: true });
    expect(plain).not.toContain(heart.colors.e);
    expect(face).toContain(heart.colors.e);
    expect(face).toContain(heart.colors.p);
  });
  it("animated output matches snapshot", () => {
    expect(toSvg(heart)).toMatchSnapshot();
    expect(heart.css).toMatchSnapshot();
  });
});
