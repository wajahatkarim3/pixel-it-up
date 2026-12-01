// How the first 10 sprite icons were drawn (2026-12-02). Kept for its helpers: slide, slideX,
// diffRows, blinkOf, rot90. icons/*.json is the source of truth now; edit those, not this.
// To reuse: copy helpers into a new draft, run with an OUTPUT folder (never icons/ directly),
// check with `ICONS_DIR=<folder> pnpm preview`, then copy the JSON you want into icons/.

// Throwaway authoring helper v2 (sprite style). Writes icons/*.json; JSON stays the source of truth.
import { writeFileSync } from "node:fs";
const OUT = process.argv[2];
const N = 16;
const chk = (name, rs) => rs.forEach((r, i) => { if (r.length !== N) throw new Error(`${name} row ${i}: ${r.length}`); });
const parse = (rs) => rs.map((r) => [...r]);
const rows = (g) => g.map((r) => r.join(""));
const blank = () => Array.from({ length: N }, () => Array(N).fill("."));
const diffRows = (base, f) => Object.fromEntries(f.map((r, i) => [String(i), r]).filter(([i, r]) => r !== base[+i]));
const slide = (rs, a, b, dy) => { const g = parse(rs), o = parse(rs); for (let y = a; y <= b; y++) o[y] = Array(N).fill("."); for (let y = a; y <= b; y++) { const t = y + dy; if (t >= 0 && t < N) g[y].forEach((c, x) => { if (c !== ".") o[t][x] = c; }); } return rows(o); };
const slideX = (rs, a, b, dx) => rs.map((r, y) => (y < a || y > b ? r : [...Array(N)].map((_, x) => { const s = x - dx; return s >= 0 && s < N ? r[s] : "."; }).join("")));
const under = (row, x) => { for (let d = 1; d < N; d++) for (const xx of [x - d, x + d]) { const c = row[xx]; if (c && c !== "." && c !== "e" && c !== "p") return c; } return "b"; };
/** close the eyes: in each column with eyes, turn every eye pixel except the lowest into the colour under it */
const blinkOf = (rs) => { const g = parse(rs); for (let x = 0; x < N; x++) { const ys = []; for (let y = 0; y < N; y++) if (g[y][x] === "e") ys.push(y); ys.slice(0, ys.length > 1 ? -1 : 1).forEach((y) => (g[y][x] = under(rs[y], x))); } return rows(g); };
const BLINK = ["blink", 120];
const save = (icon) => {
  chk(icon.name, icon.base);
  for (const f of Object.values(icon.frames ?? {})) { if (f.grid) chk(icon.name, f.grid); for (const r of Object.values(f.rows ?? {})) if (r.length !== N) throw new Error(icon.name + " frame row"); }
  writeFileSync(`${OUT}/${icon.name}.json`, JSON.stringify({ $schema: "../schema/icon.schema.json", ...icon }, null, 2)
    .replace(/\[\n\s+"([a-z0-9-]+)",\n\s+(\d+)\n\s+\]/g, '["$1", $2]').replace(/\[\n\s+(-?\d+),\n\s+(-?\d+)\n\s+\]/g, "[$1, $2]") + "\n");
};

// ---------- heart ----------
const heart = [
  "................",
  "................",
  "................",
  "...ooo....ooo...",
  "..ohhbo..obbso..",
  ".ohbbbboobbbbso.",
  ".ohbbebbbbebbso.",
  ".obbbebbbbebbso.",
  "..obpbbbbbbpso..",
  "...obbbbbbbso...",
  "....obbbbbso....",
  ".....obbbso.....",
  "......obso......",
  ".......oo.......",
  "................",
  "................",
];
const heartBig = [
  "................",
  "................",
  "..oooo....oooo..",
  ".ohhbbo..obbbso.",
  "ohhbbbboobbbbbso",
  "ohbbbbbbbbbbbbso",
  "obbbbebbbbebbbso",
  "obbbbebbbbebbsso",
  ".obbpbbbbbbpsso.",
  "..obbbbbbbbsso..",
  "...obbbbbbsso...",
  "....obbbbsso....",
  ".....obbsso.....",
  "......osso......",
  ".......oo.......",
  "................",
];
save({ name: "heart", tags: ["love", "like", "favorite", "health"], category: "social", size: 16,
  colors: { o: "#5A0F1E", b: "#FF3B5C", h: "#FFB3C1", s: "#D61F45", e: "#2A0A12", p: "#FF9FB5" },
  base: heart, frames: { big: { grid: heartBig }, blink: { rows: diffRows(heart, blinkOf(heart)) } },
  animations: { idle: { seq: [["base", 2600], BLINK] }, hover: { seq: [["big", 110], ["base", 110], ["big", 110], ["base", 420]] }, active: { seq: [["big", 90], ["base", 90]] } } });

// ---------- bell ----------
const bell = [
  "................",
  ".......oo.......",
  "......oaao......",
  ".....oobboo.....",
  "....obhbbbbo....",
  "...obhbbbbbso...",
  "...obhbbbbbso...",
  "...obbebbebso...",
  "...obbebbebso...",
  "..obbpbbbbpbso..",
  "..obbbbbbbbbso..",
  ".obbbbbbbbbbbso.",
  "oooooooooooooooo",
  "......oaao......",
  ".......oo.......",
  "................",
];
const bellL = slideX(slideX(bell, 6, 12, -1), 13, 14, 1), bellR = slideX(slideX(bell, 6, 12, 1), 13, 14, -1);
save({ name: "bell", tags: ["notification", "alert", "alarm", "ring"], category: "communication", size: 16,
  colors: { o: "#4A2A00", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", a: "#FF7A1F", e: "#3A2200", p: "#FF9A7A" },
  base: bell, frames: { left: { rows: diffRows(bell, bellL) }, right: { rows: diffRows(bell, bellR) }, blink: { rows: diffRows(bell, blinkOf(bell)) } },
  animations: { idle: { seq: [["base", 3000], BLINK] }, hover: { seq: [["left", 90], ["right", 90], ["left", 90], ["right", 90], ["base", 520]] } } });

// ---------- flame ----------
const flame = [
  "........o.......",
  ".......oo.......",
  "......obo...o...",
  ".....obbo..oo...",
  "....obbbo.obo...",
  "...obbbbbobbo...",
  "..obbbbbbbbbbo..",
  "..obbaaaaaabbo..",
  ".obbaaaaaaaabbo.",
  ".obaaahhhhaaabo.",
  ".obaaehhhheaabo.",
  ".obaaehhhheaabo.",
  ".obbapaahaapbbo.",
  "..obbaaaaaabbo..",
  "...oobbbbbboo...",
  ".....oooooo.....",
];
const lean = { 0: ".......o........", 1: "......oo........", 2: "......obo..o....", 3: ".....obbo.oo...." };
const lick = { 0: ".........o......", 1: "........oo......", 2: "......obbo...o..", 3: ".....obbo...oo.." };
save({ name: "flame", tags: ["fire", "hot", "trending", "burn", "streak"], category: "status", size: 16,
  colors: { o: "#5A1400", b: "#FF5A1F", a: "#FFC531", h: "#FFF3B0", e: "#5A1400", p: "#FF7A5A" },
  base: flame, frames: { lean: { rows: lean }, lick: { rows: lick }, blink: { rows: diffRows(flame, blinkOf(flame)) } },
  animations: { idle: { seq: [["base", 140], ["lean", 140], ["base", 120], ["lick", 160], ["base", 140], ["lean", 140], ["blink", 120], ["lick", 160]] } } });

// ---------- trash ----------
const trash = [
  "................",
  "......oooo......",
  "..oooooooooooo..",
  "..ohhhbbbbbbso..",
  "..oooooooooooo..",
  "...obbbbbbbbo...",
  "...ohbebbebso...",
  "...ohbebbebso...",
  "...ohpbbbbpso...",
  "...ohbbbbbbso...",
  "...ohbsbbsbso...",
  "...ohbsbbsbso...",
  "...ohbsbbsbso...",
  "...obbbbbbsso...",
  "....oooooooo....",
  "................",
];
const lift = slide(trash, 1, 4, -1);
const pop = slideX(lift, 0, 3, 1);
save({ name: "trash", tags: ["delete", "remove", "bin", "garbage"], category: "actions", size: 16,
  colors: { o: "#23262F", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C", e: "#23262F", p: "#F2A3B3" },
  base: trash, frames: { lift: { rows: diffRows(trash, lift) }, pop: { rows: diffRows(trash, pop) }, blink: { rows: diffRows(trash, blinkOf(trash)) } },
  animations: { idle: { seq: [["base", 2800], BLINK] }, hover: { seq: [["lift", 80], ["pop", 300], ["lift", 80], ["base", 480]] } } });

// ---------- download ----------
const dl = [
  "................",
  "......oooo......",
  "......ohbo......",
  "......ohbo......",
  "......obbo......",
  "...oooobboooo...",
  "....obebbeso....",
  ".....obbbso.....",
  "......obso......",
  ".......oo.......",
  "ooo..........ooo",
  "owo..........owo",
  "owoooooooooooowo",
  "owwwwwwwwwwwwwso",
  "oooooooooooooooo",
  "................",
];
save({ name: "download", tags: ["save", "get", "arrow", "export"], category: "files", size: 16,
  colors: { o: "#13233F", b: "#3B82F6", h: "#9CC3FF", s: "#1D5FD1", w: "#E6ECF5", e: "#0B1730" },
  base: dl, frames: { d1: { rows: diffRows(dl, slide(dl, 1, 9, 1)) }, d2: { rows: diffRows(dl, slide(dl, 1, 9, 2)) }, blink: { rows: diffRows(dl, blinkOf(dl)) } },
  animations: { idle: { seq: [["base", 3200], BLINK] }, hover: { seq: [["d1", 90], ["d2", 220], ["d1", 90], ["base", 380]] } } });

// ---------- send ----------
const send = [
  "................",
  ".oo.............",
  ".ohoo...........",
  ".ohhboo.........",
  ".ohbbbboo.......",
  ".obbbebbeoo.....",
  ".obbbebbebboo...",
  ".oooooooobbbbboo",
  ".osssssssssoo...",
  ".osssssssoo.....",
  ".osssssoo.......",
  ".osssoo.........",
  ".osoo...........",
  ".oo.............",
  "................",
  "................",
];
save({ name: "send", tags: ["paper plane", "message", "submit", "share"], category: "communication", size: 16,
  colors: { o: "#1E2A44", b: "#E8EEF9", h: "#FFFFFF", s: "#B9C6DE", e: "#1E2A44" },
  base: send, frames: { out1: { shift: [2, 0] }, out2: { shift: [7, -1] }, in1: { shift: [-9, 1] }, in2: { shift: [-3, 0] }, blink: { rows: diffRows(send, blinkOf(send)) } },
  animations: { idle: { seq: [["base", 3400], BLINK] }, hover: { seq: [["out1", 70], ["out2", 70], ["in1", 70], ["in2", 70], ["base", 600]] } } });

// ---------- loader ----------
const dots = [[7, 1], [11, 3], [13, 7], [11, 11], [7, 13], [3, 11], [1, 7], [3, 3]];
const loaderFrame = (head) => { const g = blank(); dots.forEach(([x, y], i) => { const k = (head - i + 8) % 8; const c = k === 0 ? "o" : k === 1 ? "a" : k === 2 ? "s" : "b"; for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) g[y + dy][x + dx] = c; }); return rows(g); };
const lbase = loaderFrame(0), lframes = {};
for (let k = 1; k < 8; k++) lframes[`f${k}`] = { rows: diffRows(lbase, loaderFrame(k)) };
save({ name: "loader", tags: ["loading", "spinner", "wait", "progress"], category: "status", size: 16,
  colors: { o: "#FF3B5C", a: "#FF7D93", s: "#FFB8C5", b: "#E4DFEA" }, base: lbase, frames: lframes,
  animations: { idle: { seq: [["base", 90], ...Array.from({ length: 7 }, (_, k) => [`f${k + 1}`, 90])] } } });

// ---------- refresh ----------
const rtop = [
  "..........o.....",
  ".....ooooobo....",
  "....oobbbbbbo...",
  "...obboooobo....",
  "..oboo....o.....",
  ".oobo...........",
  ".obo........ooo.",
  ".obo........obo.",
];
const rbase = [...rtop, ...rtop.slice().reverse().map((r) => [...r].reverse().join(""))];
const rot90 = (rs) => { const g = parse(rs), o = blank(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[x][N - 1 - y] = g[y][x]; return rows(o); };
save({ name: "refresh", tags: ["reload", "sync", "rotate", "update"], category: "actions", size: 16,
  colors: { o: "#0F3A2E", b: "#34D399" }, base: rbase,
  frames: { r90: { grid: rot90(rbase) } },
  animations: { hover: { seq: [["r90", 110], ["base", 110], ["r90", 110], ["base", 420]] } } });

// ---------- wifi ----------
const wifi = [
  "................",
  ".....oooooo.....",
  "...ooaaaaaaoo...",
  "..oaaooooooaao..",
  ".oaao......oaao.",
  ".ooo........ooo.",
  "......oooo......",
  "....ooaaaaoo....",
  "...oaaooooaao...",
  "...ooo....ooo...",
  "................",
  "......oooo......",
  "......ohao......",
  "......oaso......",
  "......oooo......",
  "................",
];
const dim = (rs, a, b) => rs.map((r, y) => (y >= a && y <= b ? r.replace(/a/g, "b") : r));
const w0 = dim(wifi, 0, 9), w1 = dim(wifi, 0, 5);
save({ name: "wifi", tags: ["internet", "signal", "wireless", "network", "connection"], category: "devices", size: 16,
  colors: { o: "#2B1F52", a: "#8C73F0", b: "#E4DFF5", h: "#C9B8FF", s: "#6A4FD8" }, base: wifi,
  frames: { b0: { rows: diffRows(wifi, w0) }, b1: { rows: diffRows(wifi, w1) } },
  animations: { idle: { seq: [["b0", 300], ["b1", 300], ["base", 1000]] } } });

// ---------- eye ----------
const eye = [
  "................",
  "................",
  "................",
  "................",
  ".....oooooo.....",
  "...oowwaawwoo...",
  "..owwwaaaawwwo..",
  ".owwwwakhawwwwo.",
  ".owwwwakkawwwwo.",
  "..owwwaaaawwwo..",
  "...oowwaawwoo...",
  ".....oooooo.....",
  "................",
  "................",
  "................",
  "................",
];
save({ name: "eye", tags: ["view", "show", "visible", "watch", "preview"], category: "actions", size: 16,
  colors: { o: "#1F1A2E", w: "#FFFFFF", a: "#3B82F6", k: "#0B1020", h: "#FFFFFF" }, base: eye,
  frames: {
    half: { rows: { 4: "................", 5: "................", 6: "..oooooooooooo.." } },
    shut: { rows: { 4: "................", 5: "................", 6: "................", 7: ".oooooooooooooo.", 8: "..o..o....o..o..", 9: "................", 10: "................", 11: "................" } },
  },
  animations: { idle: { seq: [["base", 2400], ["half", 60], ["shut", 100], ["half", 60]] }, hover: { seq: [["half", 50], ["shut", 110], ["half", 50], ["base", 700]] } } });
