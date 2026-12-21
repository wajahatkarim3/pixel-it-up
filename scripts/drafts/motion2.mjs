// Motion tier 2: hover animations that move or recolour part of an icon (the arrow in a cloud, a clock's hands,
// a battery's fill, a speaker's waves). Builds on motion.mjs, which only shifts whole sprites.
// Usage: node scripts/drafts/motion2.mjs <out-dir> [names...]   writes changed icons to <out-dir> for preview
//        node scripts/drafts/motion2.mjs --write [names...]       writes them into icons/
// Only touches icons listed in MOTIONS that have no hover animation yet. Idle loops (the blink) are kept.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "../..");
const N = 16;

// ---------- grid toolkit: a grid is an array of 16 arrays of 16 role chars ('.' = empty) ----------
const grid = (rows) => rows.map((r) => [...r]);
const rowsOf = (g) => g.map((r) => r.join(""));
const copy = (g) => g.map((r) => r.slice());
/** A rect [x0, y0, x1, y1] (inclusive), or a function (x, y) => boolean for other shapes. */
const inRect = (r, x, y) => (typeof r === "function" ? r(x, y) : x >= r[0] && x <= r[2] && y >= r[1] && y <= r[3]);
const ALL = [0, 0, N - 1, N - 1];

/** Moves the cells inside `rect` (only `roles`, if given) by dx, dy. Vacated cells become `fill`. */
function move(g, rect, dx, dy, { roles, fill = "." } = {}) {
  const out = copy(g);
  const picked = [];
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const c = g[y][x];
      if (c === "." || !inRect(rect, x, y) || (roles && !roles.includes(c))) continue;
      picked.push([x, y, c]);
      out[y][x] = typeof fill === "function" ? fill(x, y) : fill;
    }
  for (const [x, y, c] of picked) {
    const X = x + dx;
    const Y = y + dy;
    if (X >= 0 && Y >= 0 && X < N && Y < N) out[Y][X] = c;
  }
  return out;
}
/** Replaces roles inside `rect`: map like { w: "a", k: "." }. */
function recolor(g, rect, map) {
  const out = copy(g);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (inRect(rect, x, y) && g[y][x] in map) out[y][x] = map[g[y][x]];
  return out;
}
/** Draws rows over the grid: in each string, a space keeps the cell, any other char replaces it. */
function patch(g, rows) {
  const out = copy(g);
  for (const [y, row] of Object.entries(rows)) [...row].forEach((c, x) => c !== " " && (out[+y][x] = c));
  return out;
}
/** Rotates the whole grid 90° clockwise `times` times (for round things that spin). */
function rot(g, times = 1) {
  let out = copy(g);
  for (let t = 0; t < times; t++) {
    const r = Array.from({ length: N }, () => Array(N).fill("."));
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) r[x][N - 1 - y] = out[y][x];
    out = r;
  }
  return out;
}
/** Cells of `roles` inside `rect`, grouped by Chebyshev distance from `origin`: erase the ones farther than `keep`. */
function rings(g, rect, roles, [ox, oy], keep, fill = ".") {
  const out = copy(g);
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++)
      if (inRect(rect, x, y) && roles.includes(g[y][x]) && Math.max(Math.abs(x - ox), Math.abs(y - oy)) > keep) out[y][x] = fill;
  return out;
}
const shift = (g, dx, dy) => move(g, ALL, dx, dy);
/** Clock hands: inside `rect`, `role` cells become `bg`, then each [x, y] in `cells` becomes `role`. */
function hands(g, rect, bg, cells, role = "k") {
  const out = recolor(g, rect, { [role]: bg });
  for (const [x, y] of cells) out[y][x] = role;
  return out;
}
const line = (x0, y0, x1, y1) => {
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  return Array.from({ length: n + 1 }, (_, i) => [x0 + Math.round(((x1 - x0) * i) / n), y0 + Math.round(((y1 - y0) * i) / n)]);
};
const wig = (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] });
const hopUp = (b) => ({ frames: { mv1: shift(b, 0, -1) }, seq: twice("mv1", 110) });
const hop2 = (b) => ({ frames: { mv1: shift(b, 0, -1), mv2: shift(b, 0, -2) }, seq: [["mv1", 70], ["mv2", 150], ["mv1", 70], ["base", 700]] });
/** Leaves through one edge and comes back through the other (like the vehicles). */
const through = ([dx, dy]) => (b) => ({
  frames: { mv1: shift(b, 2 * dx, 2 * dy), mv2: shift(b, 6 * dx, 6 * dy), mv3: shift(b, 12 * dx, 12 * dy), mv4: shift(b, -9 * dx, -9 * dy), mv5: shift(b, -3 * dx, -3 * dy) },
  seq: [["mv1", 70], ["mv2", 70], ["mv3", 60], ["mv4", 70], ["mv5", 70], ["base", 680]],
});
/** Glyph pulse: these cells turn to `bg` and back. Each rect is [x0, y0, x1, y1]. */
const pulse = (rects, bg = "b", role = "k") => (b) => ({ frames: { mv1: rects.reduce((g, r) => recolor(g, r, { [role]: bg }), b) }, seq: loop2("mv1", 170) });
/** A bright line sweeping down then up across rows. */
const laser = (x0, x1, rows, role = "a") => (b) => {
  const frames = Object.fromEntries(rows.map((y, i) => [`mv${i + 1}`, recolor(b, [x0, y, x1, y], { ".": role, o: role })]));
  const ids = Object.keys(frames);
  return { frames, seq: [...ids, ...ids.slice(1, -1).reverse()].map((id) => [id, 90]) };
};
/** Clears every cell inside `rect`. */
const erase = (g, rect) => recolor(g, rect, { o: ".", b: ".", h: ".", s: ".", a: ".", w: ".", k: ".", e: ".", p: "." });
/** Moves `role` cells inside `rect` by dx, dy, wrapping around inside the rect (falling rain). */
function cycle(g, [x0, y0, x1, y1], role, dx, dy) {
  const out = copy(g);
  const W = x1 - x0 + 1;
  const H = y1 - y0 + 1;
  const cells = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (g[y][x] === role) (cells.push([x, y]), (out[y][x] = "."));
  for (const [x, y] of cells) out[y0 + ((((y - y0 + dy) % H) + H) % H)][x0 + ((((x - x0 + dx) % W) + W) % W)] = role;
  return out;
}
/** In each row, rolls the pattern of `roles` cells by dx inside their own span (a globe spinning). */
function roll(g, rows, roles, dx) {
  const out = copy(g);
  for (const y of rows) {
    const xs = [...Array(N).keys()].filter((x) => roles.includes(g[y][x]));
    if (!xs.length) continue;
    const vals = xs.map((x) => g[y][x]);
    xs.forEach((x, i) => (out[y][x] = vals[(((i - dx) % vals.length) + vals.length) % vals.length]));
  }
  return out;
}
const flipX = (g) => g.map((r) => r.slice().reverse());
const far = (d) => (x, y) => Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) > d;
const scribble = (b) => ({ frames: { mv1: shift(b, -1, 1), mv2: shift(b, 1, -1) }, seq: [["mv1", 90], ["mv2", 90], ["mv1", 90], ["mv2", 90], ["base", 600]] });
const dip = (b) => ({ frames: { mv1: shift(b, 0, 1) }, seq: twice("mv1", 120) });

// ---------- common sequences ----------
const twice = (a, b, ms = 120, rest = 600) => [[a, ms], ["base", 90], [a, ms], ["base", rest]];
const loop2 = (a, ms = 160) => [[a, ms], ["base", ms]];
const steps = (ids, ms = 140, rest = 400) => [...ids.map((id) => [id, ms]), ["base", rest]];

// ---------- motions: name -> (base grid) => { frames: { id: grid }, seq } ----------
const MOTIONS = {
  // media
  album: (b) => ({ frames: { mv1: move(b, [11, 3, 15, 13], -1, 0, { roles: "k", fill: "." }) }, seq: twice("mv1", 140) }),
  camera: (b) => ({
    frames: { mv1: shift(b, 0, 1), mv2: recolor(shift(b, 0, 1), [3, 3, 6, 4], { a: "w" }) },
    seq: [["mv1", 90], ["mv2", 140], ["mv1", 90], ["base", 700]],
  }),
  cast: (b) => ({
    frames: { mv1: rings(b, [0, 7, 8, 15], "k", [1, 14], 1), mv2: rings(b, [0, 7, 8, 15], "k", [1, 14], 4) },
    seq: steps(["mv1", "mv2"], 160, 500),
  }),
  disc: (b) => ({ frames: { mv1: rot(b, 1), mv2: rot(b, 2), mv3: rot(b, 3) }, seq: [["base", 90], ["mv1", 90], ["mv2", 90], ["mv3", 90]] }),
  eject: (b) => ({ frames: { mv1: move(b, [0, 0, 15, 8], 0, -1) }, seq: twice("mv1", 130) }),
  film: (b) => ({ frames: { mv1: recolor(recolor(b, [3, 2, 3, 12], { w: "a", a: "w" }), [11, 2, 11, 12], { w: "a", a: "w" }) }, seq: loop2("mv1", 130) }),
  headphones: (b) => ({ frames: { mv1: move(move(b, [0, 8, 4, 14], 1, 0), [11, 8, 15, 14], -1, 0) }, seq: twice("mv1", 130) }),
  image: (b) => ({ frames: { mv1: move(b, [9, 3, 12, 6], 0, -1, { roles: "k", fill: "w" }) }, seq: [["mv1", 260], ["base", 260]] }),
  images: (b) => ({ frames: { mv1: shift(b, 0, 1) }, seq: twice("mv1", 130) }),
  "mic-off": (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] }),
  mic: (b) => ({ frames: { mv1: move(b, [4, 1, 11, 9], 0, -1) }, seq: twice("mv1", 130) }),
  music: (b) => ({
    frames: { mv1: move(b, [2, 10, 7, 14], 0, -1), mv2: move(b, [9, 9, 14, 12], 0, -1) },
    seq: [["mv1", 150], ["base", 70], ["mv2", 150], ["base", 500]],
  }),
  "pause-circle": (b) => ({ frames: { mv1: recolor(b, [4, 4, 11, 4], { k: "b" }), mv2: recolor(b, [4, 11, 11, 11], { k: "b" }) }, seq: [["mv1", 140], ["base", 60], ["mv2", 140], ["base", 500]] }),
  pause: (b) => ({
    frames: { mv1: move(b, [0, 0, 7, 15], 0, -1), mv2: move(b, [8, 0, 15, 15], 0, -1) },
    seq: [["mv1", 140], ["base", 60], ["mv2", 140], ["base", 500]],
  }),
  "play-circle": (b) => ({ frames: { mv1: move(b, [4, 3, 12, 12], 1, 0, { roles: "k", fill: "b" }) }, seq: twice("mv1", 140) }),
  play: (b) => ({ frames: { mv1: shift(b, 1, 0), mv2: shift(b, 2, 0) }, seq: [["mv1", 80], ["mv2", 160], ["mv1", 80], ["base", 560]] }),
  radio: (b) => ({ frames: { mv1: patch(b, { 1: "           o....", 2: "............o...", 3: "...........o...." }) }, seq: twice("mv1", 120) }),
  "skip-back": (b) => ({ frames: { mv1: move(b, [6, 2, 14, 13], -1, 0) }, seq: twice("mv1", 130) }),
  "skip-forward": (b) => ({ frames: { mv1: move(b, [1, 2, 9, 13], 1, 0) }, seq: twice("mv1", 130) }),
  "stop-circle": (b) => ({ frames: { mv1: [[5, 5, 10, 5], [5, 10, 10, 10], [5, 5, 5, 10], [10, 5, 10, 10]].reduce((g, r) => recolor(g, r, { k: "b" }), b) }, seq: loop2("mv1", 180) }),
  stop: (b) => ({ frames: { mv1: shift(b, 0, 1) }, seq: twice("mv1", 120) }),
  tv: (b) => ({
    frames: { mv1: patch(b, { 1: "....o....o......", 2: ".....o..o......." }), mv2: patch(b, { 1: "......o....o....", 2: ".......o..o....." }) },
    seq: [["mv1", 120], ["mv2", 120], ["mv1", 120], ["mv2", 120], ["base", 560]],
  }),
  "video-off": (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] }),
  video: (b) => ({ frames: { mv1: move(b, [11, 3, 14, 11], 1, 0) }, seq: twice("mv1", 130) }),
  "volume-low": (b) => ({ frames: { mv1: recolor(b, [9, 0, 15, 15], { k: "." }) }, seq: loop2("mv1", 220) }),
  "volume-off": (b) => ({ frames: { mv1: move(b, [0, 0, 9, 15], -1, 0) }, seq: twice("mv1", 110) }),
  // actions
  bookmark: (b) => ({ frames: { mv1: shift(b, 0, 1) }, seq: twice("mv1", 130) }),
  "check-circle": (b) => ({ frames: { mv1: move(b, [3, 4, 12, 11], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  check: (b) => ({ frames: { mv1: shift(b, 0, -1), mv2: shift(b, 0, -2) }, seq: [["mv1", 70], ["mv2", 150], ["mv1", 70], ["base", 700]] }),
  "close-circle": (b) => ({
    frames: { mv1: move(b, [3, 3, 12, 12], -1, 0, { roles: "k", fill: "b" }), mv2: move(b, [3, 3, 12, 12], 1, 0, { roles: "k", fill: "b" }) },
    seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]],
  }),
  close: (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] }),
  "cloud-download": (b) => ({ frames: { mv1: move(b, [5, 4, 10, 10], 0, 1, { roles: "a", fill: "b" }) }, seq: twice("mv1", 140) }),
  "cloud-off": (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] }),
  "cloud-upload": (b) => ({ frames: { mv1: move(b, [5, 4, 10, 10], 0, -1, { roles: "a", fill: "b" }) }, seq: twice("mv1", 140) }),
  copy: (b) => ({ frames: { mv1: shift(b, -1, 1) }, seq: twice("mv1", 130) }),
  edit: (b) => ({ frames: { mv1: shift(b, -1, 1), mv2: shift(b, 1, -1) }, seq: [["mv1", 90], ["mv2", 90], ["mv1", 90], ["mv2", 90], ["base", 600]] }),
  "eye-off": (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] }),
  filter: (b) => ({ frames: { mv1: shift(b, 0, 1), mv2: shift(b, 0, 2) }, seq: [["mv1", 80], ["mv2", 150], ["mv1", 80], ["base", 600]] }),
  link: (b) => ({ frames: { mv1: move(move(b, (x, y) => x - y > 0, 1, -1), (x, y) => x - y < 0, -1, 1) }, seq: twice("mv1", 150) }),
  "minus-circle": (b) => ({ frames: { mv1: recolor(recolor(b, [4, 7, 4, 8], { k: "b" }), [11, 7, 11, 8], { k: "b" }) }, seq: loop2("mv1", 170) }),
  minus: (b) => ({ frames: { mv1: shift(b, 0, -1), mv2: shift(b, 0, -2) }, seq: [["mv1", 70], ["mv2", 150], ["mv1", 70], ["base", 700]] }),
  "plus-circle": (b) => ({ frames: { mv1: [[4, 7, 4, 8], [11, 7, 11, 8], [7, 4, 8, 4], [7, 11, 8, 11]].reduce((g, r) => recolor(g, r, { k: "b" }), b) }, seq: loop2("mv1", 170) }),
  plus: (b) => ({ frames: { mv1: shift(b, 0, -1) }, seq: twice("mv1", 110) }),
  recycle: (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]] }),
  save: (b) => ({ frames: { mv1: shift(b, 0, 1) }, seq: twice("mv1", 120) }),
  scan: (b) => ({
    frames: { mv1: move(b, [2, 6, 13, 8], 0, -1), mv2: move(b, [2, 6, 13, 8], 0, -2), mv3: move(b, [2, 6, 13, 8], 0, 1), mv4: move(b, [2, 6, 13, 8], 0, 2) },
    seq: [["mv1", 90], ["mv2", 90], ["mv1", 90], ["base", 90], ["mv3", 90], ["mv4", 90], ["mv3", 90], ["base", 90]],
  }),
  scissors: (b) => ({ frames: { mv1: move(move(b, [9, 2, 15, 6], 0, 1), [9, 9, 15, 13], 0, -1) }, seq: [["mv1", 110], ["base", 110], ["mv1", 110], ["base", 500]] }),
  search: (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, -1, -1), mv3: shift(b, 0, -1) }, seq: [["mv1", 110], ["mv2", 110], ["mv3", 110], ["base", 110]] }),
  share: (b) => ({ frames: { mv1: shift(b, 0, -1) }, seq: twice("mv1", 110) }),
  upload: (b) => ({ frames: { mv1: move(b, [2, 0, 13, 9], 0, -1) }, seq: twice("mv1", 130) }),
  "zoom-in": (b) => ({ frames: { mv1: recolor(b, (x, y) => (x === 6 && (y === 4 || y === 8)) || (y === 6 && (x === 4 || x === 8)), { a: "w" }) }, seq: loop2("mv1", 170) }),
  "zoom-out": (b) => ({ frames: { mv1: recolor(b, (x, y) => y === 6 && (x === 4 || x === 8), { a: "w" }) }, seq: loop2("mv1", 170) }),

  // devices
  "battery-charging": (b) => ({ frames: { mv1: recolor(b, [3, 4, 11, 11], { w: "a" }) }, seq: loop2("mv1", 200) }),
  "battery-low": (b) => ({ frames: { mv1: recolor(b, [2, 4, 3, 11], { a: "w" }) }, seq: loop2("mv1", 240) }),
  battery: (b) => ({
    frames: { mv1: recolor(b, [4, 4, 12, 11], { a: "w" }), mv2: recolor(b, [6, 4, 12, 11], { a: "w" }), mv3: recolor(b, [8, 4, 12, 11], { a: "w" }) },
    seq: [["mv1", 150], ["mv2", 150], ["mv3", 150], ["base", 450]],
  }),
  bluetooth: hopUp,
  cpu: hopUp,
  database: (b) => ({ frames: { mv1: move(b, [0, 0, 15, 4], 0, -1) }, seq: twice("mv1", 130) }),
  "hard-drive": (b) => ({ frames: { mv1: recolor(b, [2, 9, 13, 9], { a: "b", k: "h" }) }, seq: loop2("mv1", 150) }),
  keyboard: (b) => ({
    frames: { mv1: recolor(b, (x, y) => (x + y) % 4 === 0, { a: "s" }), mv2: recolor(b, (x, y) => (x + y) % 4 === 2, { a: "s" }) },
    seq: [["mv1", 110], ["base", 70], ["mv2", 110], ["base", 70]],
  }),
  laptop: hopUp,
  monitor: hopUp,
  mouse: (b) => ({ frames: { mv1: recolor(b, [6, 4, 9, 5], { k: "h" }) }, seq: [["mv1", 120], ["base", 120], ["mv1", 120], ["base", 500]] }),
  network: dip,
  plug: wig,
  power: (b) => ({ frames: { mv1: move(b, [7, 1, 8, 8], 0, 1) }, seq: twice("mv1", 120) }),
  print: (b) => ({ frames: { mv1: move(b, [4, 9, 11, 14], 0, 1) }, seq: [["mv1", 220], ["base", 220]] }),
  server: (b) => ({
    frames: { mv1: recolor(b, [12, 4, 12, 4], { a: "b" }), mv2: recolor(b, [12, 7, 12, 7], { a: "b" }), mv3: recolor(b, [12, 10, 12, 10], { a: "b" }) },
    seq: [["mv1", 120], ["mv2", 120], ["mv3", 120], ["base", 300]],
  }),
  smartphone: wig,
  tablet: hopUp,
  usb: (b) => ({ frames: { mv1: shift(b, 0, -1) }, seq: twice("mv1", 120) }),
  watch: wig,
  "wifi-off": wig,
  // time
  alarm: (b) => ({ frames: { mv1: shift(b, -1, 0), mv2: shift(b, 1, 0) }, seq: [["mv1", 60], ["mv2", 60], ["mv1", 60], ["mv2", 60], ["mv1", 60], ["mv2", 60], ["base", 600]] }),
  "calendar-check": (b) => ({ frames: { mv1: move(b, [2, 6, 13, 12], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  "calendar-plus": (b) => ({ frames: { mv1: [[4, 9, 4, 10], [11, 9, 11, 10], [7, 7, 8, 7], [7, 12, 8, 12]].reduce((g, r) => recolor(g, r, { k: "b" }), b) }, seq: loop2("mv1", 170) }),
  calendar: hopUp,
  clock: (b) => {
    const face = [3, 3, 12, 12];
    const hour = line(8, 8, 10, 8);
    return {
      frames: {
        mv1: hands(b, face, "w", [...line(7, 8, 12, 8), ...hour]),
        mv2: hands(b, face, "w", [...line(7, 8, 7, 12), ...hour]),
        mv3: hands(b, face, "w", [...line(3, 8, 7, 8), ...hour]),
      },
      seq: [["base", 140], ["mv1", 140], ["mv2", 140], ["mv3", 140]],
    };
  },
  // rewinds: the minute hand swings back to nine and returns
  history: (b) => ({ frames: { mv1: hands(b, [4, 4, 11, 11], ".", [...line(5, 8, 8, 8), [9, 9], [10, 10]]) }, seq: [["mv1", 220], ["base", 220]] }),
  hourglass: (b) => ({
    frames: {
      mv1: patch(b, { 5: "    owwwwwso    ", 10: "    owbbbbwo    " }),
      mv2: patch(b, { 5: "    owwwwwso    ", 6: "     owwwso     ", 9: "     obbbbo     ", 10: "    obbbbbbo    " }),
    },
    seq: [["mv1", 260], ["mv2", 260], ["base", 260]],
  }),
  timer: (b) => {
    const face = [3, 5, 12, 12];
    const hub = [[7, 8], [8, 8], [7, 9], [8, 9]];
    return {
      frames: {
        mv1: hands(b, face, "w", [...hub, ...line(9, 8, 11, 8)]),
        mv2: hands(b, face, "w", [...hub, ...line(8, 10, 8, 12)]),
        mv3: hands(b, face, "w", [...hub, ...line(6, 9, 4, 9)]),
        mv4: hands(b, face, "w", [...hub, ...line(7, 7, 7, 5)]),
      },
      seq: [["base", 120], ["mv1", 120], ["mv2", 120], ["mv3", 120], ["mv4", 120]],
    };
  },

  // commerce
  bag: hopUp,
  bank: hopUp,
  barcode: laser(0, 15, [3, 5, 7, 9, 11]),
  box: wig,
  briefcase: hop2,
  cart: through([1, 0]),
  coin: hopUp,
  "credit-card": (b) => ({ frames: { mv1: shift(b, 1, 0) }, seq: twice("mv1", 120) }),
  dollar: hop2,
  gift: (b) => ({ frames: { mv1: move(b, [0, 0, 15, 6], 0, -1) }, seq: twice("mv1", 140) }),
  handbag: wig,
  money: hopUp,
  "piggy-bank": (b) => ({ frames: { mv1: move(b, [8, 1, 11, 4], 0, 1) }, seq: twice("mv1", 140) }),
  "qr-code": laser(0, 15, [2, 5, 8, 11, 13]),
  receipt: dip,
  store: hopUp,
  tag: hop2,
  ticket: hopUp,
  wallet: hop2,
  // files
  archive: (b) => ({ frames: { mv1: move(b, [0, 2, 15, 4], 0, -1) }, seq: twice("mv1", 140) }),
  "book-open": hop2,
  book: hopUp,
  clipboard: hopUp,
  "file-minus": pulse([[5, 8, 5, 9], [10, 8, 10, 9]]),
  "file-plus": pulse([[5, 8, 5, 9], [10, 8, 10, 9], [7, 6, 8, 6], [7, 11, 8, 11]]),
  "file-text": (b) => ({
    frames: { mv1: recolor(b, [3, 7, 12, 12], { k: "b" }), mv2: recolor(b, [3, 9, 12, 12], { k: "b" }), mv3: recolor(b, [3, 11, 12, 12], { k: "s" }) },
    seq: [["mv1", 140], ["mv2", 140], ["mv3", 140], ["base", 500]],
  }),
  file: hopUp,
  files: wig,
  "folder-check": (b) => ({ frames: { mv1: move(b, [2, 5, 12, 10], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  "folder-minus": pulse([[5, 7, 5, 8], [10, 7, 10, 8]]),
  "folder-plus": pulse([[5, 7, 5, 8], [10, 7, 10, 8], [7, 5, 8, 5], [7, 10, 8, 10]]),
  "folder-open": dip,
  folder: hop2,
  note: hopUp,
  paperclip: wig,
  presentation: (b) => ({
    frames: { mv1: recolor(b, [2, 2, 13, 6], { a: "w" }), mv2: recolor(b, [2, 2, 13, 5], { a: "w" }), mv3: recolor(b, [2, 2, 13, 4], { a: "w" }) },
    seq: [["mv1", 140], ["mv2", 140], ["mv3", 140], ["base", 500]],
  }),

  // status
  award: wig,
  "bell-off": wig,
  crown: hop2,
  flag: (b) => ({ frames: { mv1: move(b, [6, 2, 10, 8], 0, 1), mv2: move(b, [11, 2, 15, 8], 0, 1) }, seq: [["mv1", 140], ["base", 100], ["mv2", 140], ["base", 100]] }),
  help: (b) => ({ frames: { mv1: move(b, [4, 3, 11, 11], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  info: (b) => ({ frames: { mv1: move(b, [4, 3, 11, 11], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  "question-mark": hopUp,
  smile: hopUp,
  sparkles: (b) => ({ frames: { mv1: erase(b, [9, 0, 15, 6]), mv2: erase(b, [9, 10, 15, 15]) }, seq: [["mv1", 160], ["base", 120], ["mv2", 160], ["base", 400]] }),
  "star-half": dip,
  star: dip,
  "thumbs-down": dip,
  "thumbs-up": hopUp,
  trophy: hopUp,
  warning: (b) => ({ frames: { mv1: recolor(b, [3, 4, 12, 12], { k: "b" }) }, seq: [["mv1", 180], ["base", 180], ["mv1", 180], ["base", 500]] }),
  // nature
  bolt: (b) => ({ frames: { mv1: recolor(b, ALL, { b: "h", s: "b" }) }, seq: [["mv1", 70], ["base", 70], ["mv1", 70], ["base", 600]] }),
  droplet: through([0, 1]),
  egg: wig,
  paw: hopUp,
  rain: (b) => ({
    frames: { mv1: cycle(b, [0, 11, 15, 14], "a", -1, 1), mv2: cycle(b, [0, 11, 15, 14], "a", -2, 2), mv3: cycle(b, [0, 11, 15, 14], "a", -3, 3) },
    seq: [["mv1", 110], ["mv2", 110], ["mv3", 110], ["base", 110]],
  }),
  storm: (b) => ({ frames: { mv1: recolor(b, [5, 10, 11, 15], { a: "." }) }, seq: [["mv1", 80], ["base", 80], ["mv1", 80], ["base", 600]] }),
  sun: (b) => ({ frames: { mv1: recolor(b, (x, y) => Math.max(Math.abs(x - 7.5), Math.abs(y - 7.5)) > 6, { a: "." }) }, seq: loop2("mv1", 220) }),
  thermometer: (b) => ({
    frames: { mv1: recolor(b, [5, 5, 10, 8], { a: "w" }), mv2: recolor(b, [5, 5, 10, 6], { a: "w" }) },
    seq: [["mv1", 180], ["mv2", 180], ["base", 500]],
  }),
  tornado: (b) => ({
    frames: { mv1: move(move(b, (x, y) => y % 4 === 2, 1, 0), (x, y) => y % 4 === 0, -1, 0), mv2: move(move(b, (x, y) => y % 4 === 2, -1, 0), (x, y) => y % 4 === 0, 1, 0) },
    seq: [["mv1", 120], ["mv2", 120]],
  }),
  umbrella: wig,
  wind: through([1, 0]),
  // communication
  at: hopUp,
  chat: hop2,
  inbox: hopUp,
  "mail-open": dip,
  mail: hop2,
  megaphone: wig,
  news: (b) => ({
    frames: { mv1: recolor(b, [2, 6, 13, 12], { k: "w" }), mv2: recolor(b, [2, 10, 13, 12], { k: "w" }) },
    seq: [["mv1", 160], ["mv2", 160], ["base", 500]],
  }),
  phone: (b) => ({ frames: { mv1: recolor(b, ALL, { b: "h" }) }, seq: [["mv1", 80], ["base", 80], ["mv1", 80], ["base", 80], ["mv1", 80], ["base", 600]] }),
  rss: (b) => ({ frames: { mv1: rings(b, ALL, "ohbs", [2, 12], 2), mv2: rings(b, ALL, "ohbs", [2, 12], 6) }, seq: steps(["mv1", "mv2"], 160, 500) }),
  translate: (b) => ({ frames: { mv1: recolor(b, ALL, { a: "b", b: "a" }) }, seq: [["mv1", 200], ["base", 600]] }),
  voicemail: hop2,

  // maps
  anchor: wig,
  backpack: hopUp,
  bed: hop2,
  building: (b) => ({
    frames: { mv1: recolor(b, [4, 3, 11, 4], { a: "h" }), mv2: recolor(b, [4, 6, 11, 7], { a: "h" }), mv3: recolor(b, [4, 9, 11, 10], { a: "h" }) },
    seq: [["mv3", 130], ["mv2", 130], ["mv1", 130], ["base", 500]],
  }),
  compass: (b) => ({ frames: { mv1: rot(b, 1), mv2: rot(b, 3) }, seq: [["mv1", 140], ["base", 110], ["mv2", 140], ["base", 500]] }),
  globe: (b) => {
    const rows = [4, 5, 6, 7, 8, 9, 10, 11, 12];
    return { frames: { mv1: roll(b, rows, "ab", 1), mv2: roll(b, rows, "ab", 2), mv3: roll(b, rows, "ab", 3) }, seq: [["base", 130], ["mv1", 130], ["mv2", 130], ["mv3", 130]] };
  },
  hospital: (b) => ({ frames: { mv1: recolor(b, ALL, { a: "w" }) }, seq: [["mv1", 160], ["base", 160], ["mv1", 160], ["base", 500]] }),
  "map-pin": dip,
  map: hop2,
  navigation: (b) => ({ frames: { mv1: shift(b, 1, -1) }, seq: twice("mv1", 130) }),
  // development
  braces: (b) => ({ frames: { mv1: move(move(b, [0, 0, 6, 15], 1, 0), [9, 0, 15, 15], -1, 0) }, seq: twice("mv1", 130) }),
  bug: (b) => ({ frames: { mv1: patch(b, { 0: "....o......o....", 1: ".....o....o....." }) }, seq: [["mv1", 110], ["base", 110], ["mv1", 110], ["base", 500]] }),
  code: hop2,
  command: hopUp,
  "git-branch": hopUp,
  "git-commit": (b) => {
    const fill = (x, y) => (y === 7 || y === 8 ? "k" : ".");
    return {
      frames: { mv1: move(b, [4, 4, 11, 11], -1, 0, { roles: "ohbs", fill }), mv2: move(b, [4, 4, 11, 11], 1, 0, { roles: "ohbs", fill }) },
      seq: [["mv1", 160], ["base", 100], ["mv2", 160], ["base", 100]],
    };
  },
  "git-merge": hopUp,
  "git-pull-request": hopUp,
  hash: wig,
  terminal: (b) => ({ frames: { mv1: recolor(b, [8, 10, 13, 10], { a: "b" }) }, seq: loop2("mv1", 280) }),
  // charts
  activity: (b) => {
    const frames = Object.fromEntries([1, 2, 3, 4, 5, 6, 7].map((i) => [`mv${i}`, cycle(b, [0, 0, 15, 15], "k", -2 * i, 0)]));
    return { frames, seq: [["base", 90], ...Object.keys(frames).map((id) => [id, 90])] };
  },
  "bar-chart": (b) => {
    const sink = (d) => erase(move(b, [0, 0, 15, 14], 0, d), [0, 15, 15, 15]);
    return { frames: { mv1: sink(4), mv2: sink(2) }, seq: [["mv1", 140], ["mv2", 140], ["base", 600]] };
  },
  calculator: (b) => ({
    frames: { mv1: recolor(b, (x, y) => (x + y) % 3 === 0, { k: "s" }), mv2: recolor(b, (x, y) => (x + y) % 3 === 1, { k: "s" }) },
    seq: [["mv1", 110], ["base", 70], ["mv2", 110], ["base", 70]],
  }),
  divide: (b) => ({ frames: { mv1: move(move(b, [5, 1, 10, 4], 0, -1), [5, 11, 10, 14], 0, 1) }, seq: twice("mv1", 130) }),
  percent: hopUp,
  "pie-chart": dip,
  target: (b) => ({ frames: { mv1: recolor(b, [1, 2, 14, 13], { a: "w", w: "a" }) }, seq: loop2("mv1", 180) }),
  "trending-down": (b) => ({ frames: { mv1: shift(b, 1, 1) }, seq: twice("mv1", 130) }),
  "trending-up": (b) => ({ frames: { mv1: shift(b, 1, -1) }, seq: twice("mv1", 130) }),
  // security
  fingerprint: laser(0, 15, [2, 5, 8, 11, 13], "k"),
  key: wig,
  lock: (b) => ({ frames: { mv1: move(b, [3, 1, 12, 5], 0, -1) }, seq: twice("mv1", 140) }),
  "shield-check": (b) => ({ frames: { mv1: move(b, [3, 5, 12, 11], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  shield: hopUp,
  unlock: (b) => ({ frames: { mv1: move(b, [3, 1, 12, 6], 0, -1) }, seq: twice("mv1", 140) }),

  // interface
  asterisk: hop2,
  backspace: (b) => ({
    frames: { mv1: move(b, [5, 4, 11, 9], -1, 0, { roles: "k", fill: "b" }), mv2: move(b, [5, 4, 11, 9], 1, 0, { roles: "k", fill: "b" }) },
    seq: [["mv1", 80], ["mv2", 80], ["mv1", 80], ["mv2", 80], ["base", 680]],
  }),
  checkbox: (b) => ({ frames: { mv1: move(b, [3, 5, 12, 11], 0, -1, { roles: "k", fill: "b" }) }, seq: twice("mv1", 130) }),
  contrast: (b) => ({ frames: { mv1: rot(b, 2) }, seq: loop2("mv1", 260) }),
  copyright: hopUp,
  dashboard: hopUp,
  gauge: (b) => {
    const face = [3, 6, 12, 10];
    return {
      frames: { mv1: hands(b, face, ".", line(7, 10, 7, 6)), mv2: hands(b, face, ".", line(7, 10, 4, 7)) },
      seq: [["base", 120], ["mv1", 120], ["mv2", 160], ["mv1", 120], ["base", 500]],
    };
  },
  home: hopUp,
  infinity: (b) => ({ frames: { mv1: recolor(b, ALL, { a: "k", k: "a" }) }, seq: loop2("mv1", 220) }),
  menu: (b) => ({
    frames: { mv1: move(move(b, [0, 1, 15, 4], 1, 0), [0, 11, 15, 14], 1, 0), mv2: move(b, [0, 6, 15, 9], 1, 0) },
    seq: [["mv1", 120], ["base", 80], ["mv2", 120], ["base", 500]],
  }),
  "more-horizontal": (b) => ({
    frames: { mv1: move(b, [1, 6, 4, 9], 0, -1), mv2: move(b, [6, 6, 9, 9], 0, -1), mv3: move(b, [11, 6, 14, 9], 0, -1) },
    seq: [["mv1", 110], ["mv2", 110], ["mv3", 110], ["base", 500]],
  }),
  "more-vertical": (b) => ({
    frames: { mv1: move(b, [6, 1, 9, 4], 1, 0), mv2: move(b, [6, 6, 9, 9], 1, 0), mv3: move(b, [6, 11, 9, 14], 1, 0) },
    seq: [["mv1", 110], ["mv2", 110], ["mv3", 110], ["base", 500]],
  }),
  "picture-in-picture": (b) => ({ frames: { mv1: move(b, [7, 7, 14, 11], 0, -1, { fill: (x) => (x === 14 ? "o" : "w") }) }, seq: twice("mv1", 150) }),
  settings: (b) => ({ frames: { mv1: rot(b, 1), mv2: rot(b, 2), mv3: rot(b, 3) }, seq: [["base", 100], ["mv1", 100], ["mv2", 100], ["mv3", 100]] }),
  slash: hopUp,
  sliders: (b) => {
    const slide = (d) =>
      move(
        move(move(b, [9, 1, 12, 5], -d, 0, { fill: (x, y) => (y === 3 ? "o" : ".") }), [4, 6, 7, 10], d, 0, { fill: (x, y) => (y === 8 ? "o" : ".") }),
        [8, 11, 11, 15],
        -d,
        0,
        { fill: (x, y) => (y === 13 ? "o" : ".") },
      );
    return { frames: { mv1: slide(1), mv2: slide(2) }, seq: [["mv1", 120], ["mv2", 200], ["mv1", 120], ["base", 400]] };
  },
  toggle: (b) => ({ frames: { mv1: recolor(flipX(b), ALL, { a: "s" }) }, seq: [["mv1", 420], ["base", 420]] }),
  // design
  brush: scribble,
  eraser: scribble,
  layers: (b) => ({ frames: { mv1: move(b, [0, 0, 15, 7], 0, -1) }, seq: twice("mv1", 140) }),
  palette: hop2,
  // full-grid icons: they can't move, so they light up
  "christmas-tree": (b) => ({ frames: { mv1: recolor(b, ALL, { w: "a", a: "w" }) }, seq: loop2("mv1", 220) }),
  "party-popper": (b) => ({ frames: { mv1: recolor(b, [7, 0, 15, 9], { w: "a", a: "w" }), mv2: recolor(b, [7, 0, 15, 9], { w: ".", a: ".", k: "." }) }, seq: [["mv1", 140], ["base", 140], ["mv2", 140], ["base", 140]] }),
  dragon: (b) => ({ frames: { mv1: move(move(b, [0, 2, 3, 10], 0, -1), [12, 2, 15, 10], 0, -1) }, seq: [["mv1", 140], ["base", 140]] }),
  // the heart on the front card beats bigger
  "playing-cards": (b) => ({
    frames: { mv1: patch(b, { 7: "        aawaa   ", 8: "       aaaaaaa  ", 9: "       aaaaaaa  ", 10: "        aaaaa   ", 11: "         aaa    ", 12: "          a     " }) },
    seq: [["mv1", 140], ["base", 110], ["mv1", 140], ["base", 500]],
  }),
  virus: (b) => ({ frames: { mv1: recolor(b, far(6), { o: ".", a: "." }) }, seq: loop2("mv1", 220) }),

  volume: (b) => ({ frames: { mv1: recolor(b, [9, 0, 15, 15], { k: "." }), mv2: recolor(b, [12, 0, 15, 15], { k: "." }) }, seq: steps(["mv1", "mv2"], 160, 500) }),
};

// ---------- write ----------
const args = process.argv.slice(2);
const write = args[0] === "--write";
const out = write ? join(ROOT, "icons") : args[0];
const only = new Set(args.slice(1));
if (!out) throw new Error("usage: motion2.mjs <out-dir>|--write [names...]");

/** Frame as changed rows only, like the hand-written files. */
const diffRows = (base, g) => Object.fromEntries(rowsOf(g).map((r, i) => [String(i), r]).filter(([i, r]) => r !== base[+i]));
const format = (icon) =>
  JSON.stringify(icon, null, 2)
    .replace(/\[\n\s+"([a-z0-9-]+)",\n\s+(\d+)\n\s+\]/g, '["$1", $2]')
    .replace(/\[\n\s+(-?\d+),\n\s+(-?\d+)\n\s+\]/g, "[$1, $2]") + "\n";

mkdirSync(out, { recursive: true });
let changed = 0;
for (const [name, make] of Object.entries(MOTIONS)) {
  if (only.size && !only.has(name)) continue;
  const icon = JSON.parse(readFileSync(join(ROOT, "icons", `${name}.json`), "utf8"));
  if (icon.animations?.hover) continue;
  const { frames, seq } = make(grid(icon.base));
  const defs = {};
  for (const [id, g] of Object.entries(frames)) {
    if (icon.frames?.[id]) throw new Error(`${name}: frame ${id} already exists`);
    const rows = diffRows(icon.base, g);
    if (!Object.keys(rows).length) throw new Error(`${name}: frame ${id} is the same as base`);
    defs[id] = { rows };
  }
  icon.frames = { ...(icon.frames ?? {}), ...defs };
  icon.animations = { ...(icon.animations ?? {}), hover: { seq } };
  writeFileSync(join(out, `${name}.json`), format(icon));
  changed++;
}
console.log(`motion2: ${changed} icons written to ${out}`);
