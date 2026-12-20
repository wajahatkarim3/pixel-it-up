// Drafts for the 41 static icons (step 5), sprite style. Helpers copied from first-10-icons.mjs.
// Run with an output folder (never icons/ directly):
//   node scripts/drafts/static-icons.mjs <out> && ICONS_DIR=<out> pnpm preview
// then copy the approved JSON into icons/. Faced icons get the same idle blink as the first 10.
import { readFileSync, writeFileSync } from "node:fs";
const OUT = process.argv[2];
if (!OUT) throw new Error("usage: node static-icons.mjs <out-dir>");
const N = 16;
const chk = (name, rs) => { if (rs.length !== N) throw new Error(`${name}: ${rs.length} rows`); rs.forEach((r, i) => { if (r.length !== N) throw new Error(`${name} row ${i}: ${r.length}`); }); };
const parse = (rs) => rs.map((r) => [...r]);
const rows = (g) => g.map((r) => r.join(""));
const diffRows = (base, f) => Object.fromEntries(f.map((r, i) => [String(i), r]).filter(([i, r]) => r !== base[+i]));
const under = (row, x) => { for (let d = 1; d < N; d++) for (const xx of [x - d, x + d]) { const c = row[xx]; if (c && c !== "." && c !== "e" && c !== "p") return c; } return "b"; };
/** close the eyes: in each column with eyes, turn every eye pixel except the lowest into the colour under it */
const blinkOf = (rs) => { const g = parse(rs); for (let x = 0; x < N; x++) { const ys = []; for (let y = 0; y < N; y++) if (g[y][x] === "e") ys.push(y); ys.slice(0, ys.length > 1 ? -1 : 1).forEach((y) => (g[y][x] = under(rs[y], x))); } return rows(g); };
const BLINK = ["blink", 120];
const save = (icon) => {
  chk(icon.name, icon.base);
  writeFileSync(`${OUT}/${icon.name}.json`, JSON.stringify({ $schema: "../schema/icon.schema.json", ...icon }, null, 2)
    .replace(/\[\n\s+"([a-z0-9-]+)",\n\s+(\d+)\n\s+\]/g, '["$1", $2]') + "\n");
};
/** a static icon with a face: adds the blink frame and idle loop */
const faced = (icon, idleMs = 3000) => save({ ...icon, frames: { blink: { rows: diffRows(icon.base, blinkOf(icon.base)) } }, animations: { idle: { seq: [["base", idleMs], BLINK] } } });

// ---------- star (face) ----------
faced({ name: "star", tags: ["favorite", "rating", "bookmark", "like"], category: "status", size: 16,
  colors: { o: "#5A3A00", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", e: "#3A2200", p: "#FF9A7A" },
  base: [
    ".......oo.......",
    "......ohbo......",
    "......ohbo......",
    ".....ohbbso.....",
    "ooooohbbbbsooooo",
    "ohhhbbbbbbbbbsso",
    ".ohbbbbbbbbbbso.",
    "..obbbebbebbso..",
    "...obbebbebso...",
    "...obpbbbbpso...",
    "..obbbbbbbbsso..",
    "..obbbboobbbso..",
    ".obbbso..obbbso.",
    ".obbso....obbso.",
    ".oooo......oooo.",
    "................",
  ] }, 2900);

// ---------- home (face) ----------
faced({ name: "home", tags: ["house", "start", "main", "dashboard"], category: "interface", size: 16,
  colors: { o: "#3B1D14", a: "#FF6B4A", b: "#FFE3B8", h: "#FFF6E5", s: "#F2C38B", k: "#9A4A22", e: "#3B1D14", p: "#FF9F8A" },
  base: [
    "................",
    ".......oo.......",
    "......oaao......",
    ".....oaaaao.....",
    "....oaaaaaao....",
    "...oaaaaaaaao...",
    "..oaaaaaaaaaao..",
    ".oooooooooooooo.",
    "..ohbbbbbbbbso..",
    "..ohbebbbbebso..",
    "..ohbebbbbebso..",
    "..ohpboooobpso..",
    "..ohbboaaobbso..",
    "..ohbboakobbso..",
    "..oooooooooooo..",
    "................",
  ] }, 3100);

// ---------- search (no face) ----------
save({ name: "search", tags: ["find", "magnifier", "zoom", "look up"], category: "actions", size: 16,
  colors: { o: "#1F1A3D", b: "#8C73F0", s: "#6A4FD8", w: "#E6F4FF", h: "#FFFFFF", a: "#4B35A8" },
  base: [
    "................",
    "....ooooo.......",
    "...obbbbbo......",
    "..obbwwwbbo.....",
    ".obbwhhwwbbo....",
    ".obwhwwwwwbo....",
    ".obwwwwwwwso....",
    ".obwwwwwwwso....",
    ".obbwwwwwsso....",
    "..obbwwwssoo....",
    "...obbsssoaao...",
    "....ooooooaaao..",
    "..........oaaao.",
    "...........oaaao",
    "............oao.",
    ".............o..",
  ] });

// ---------- arrow-right (no face) ----------
save({ name: "arrow-right", tags: ["next", "forward", "go", "direction"], category: "arrows", size: 16,
  colors: { o: "#0F3A2E", b: "#34D399", h: "#A7F3D0", s: "#10B981" },
  base: [
    "................",
    "................",
    ".........o......",
    "........oho.....",
    "........obho....",
    "..ooooooobbho...",
    ".ohhhhhhhbbbho..",
    ".ohbbbbbbbbbbho.",
    ".ohbbbbbbbbbbso.",
    ".osssssssbbbso..",
    "..ooooooobbso...",
    "........obso....",
    "........oso.....",
    ".........o......",
    "................",
    "................",
  ] });

// ======================= batch 1 (2026-12-20) =======================
const blank = () => Array.from({ length: N }, () => Array(N).fill("."));
const isOut = (g, x, y) => x < 0 || y < 0 || x >= N || y >= N || g[y][x] === "." || g[y][x] === "o";
/** add a 1px outline around every filled cell (4-neighbour, so corners stay round) */
const outline = (rs) => { const g = parse(rs), o = parse(rs); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !isOut(g, x + dx, y + dy))) o[y][x] = "o"; return rows(o); };
/** re-shade body pixels: edges facing up/left get highlight, edges facing down/right get shade */
const shade = (rs) => { const g = parse(rs).map((r) => r.map((c) => ("hs".includes(c) ? "b" : c))), o = g.map((r) => [...r]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (g[y][x] !== "b") continue; const sc = isOut(g, x, y - 1) + isOut(g, x - 1, y) - isOut(g, x, y + 1) - isOut(g, x + 1, y); o[y][x] = sc > 0 ? "h" : sc < 0 ? "s" : "b"; }
  return rows(o); };
/** paint cells where fn(x, y) returns a role */
const paint = (fn) => { const g = blank(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = fn(x, y); if (c) g[y][x] = c; } return rows(g); };
const rot90 = (rs) => { const g = parse(rs), o = blank(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) o[x][N - 1 - y] = g[y][x]; return rows(o); };
const flipX = (rs) => rs.map((r) => [...r].reverse().join(""));
const readIcon = (name) => JSON.parse(readFileSync(new URL(`../../icons/${name}.json`, import.meta.url), "utf8"));

const GREEN = { o: "#0F3A2E", b: "#34D399", h: "#A7F3D0", s: "#10B981" };
const BLUE = { o: "#13233F", b: "#3B82F6", h: "#9CC3FF", s: "#1D5FD1" };
const RED = { o: "#5A0F1E", b: "#FF3B5C", h: "#FFB3C1", s: "#D61F45" };
const YELLOW = { o: "#4A2A00", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", e: "#3A2200", p: "#FF9A7A" };

// ---------- arrows: built from arrow-right, re-shaded ----------
const arrowRight = readIcon("arrow-right").base;
const arrowTags = { "arrow-left": ["back", "previous", "direction"], "arrow-up": ["top", "increase", "direction"], "arrow-down": ["bottom", "decrease", "direction"] };
const arrows = { "arrow-left": flipX(arrowRight), "arrow-down": rot90(arrowRight), "arrow-up": rot90(rot90(rot90(arrowRight))) };
for (const [name, base] of Object.entries(arrows)) save({ name, tags: arrowTags[name], category: "arrows", size: 16, colors: GREEN, base: shade(base) });

// ---------- plus / close / check ----------
save({ name: "plus", tags: ["add", "new", "create"], category: "actions", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => ((x >= 6 && x <= 9 && y >= 2 && y <= 13) || (y >= 6 && y <= 9 && x >= 2 && x <= 13) ? "b" : null)))) });
save({ name: "close", tags: ["x", "cancel", "dismiss", "remove"], category: "actions", size: 16, colors: RED,
  base: shade(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 2 && y <= 13 && (Math.abs(x - y) <= 1 || Math.abs(x + y - 15) <= 1) ? "b" : null)))) });
const checkY = (x) => (x <= 6 ? 6 + x : 12 - (x - 6));
save({ name: "check", tags: ["done", "ok", "confirm", "tick"], category: "actions", size: 16, colors: GREEN,
  base: shade(outline(paint((x, y) => (x >= 2 && x <= 13 && Math.abs(y - checkY(x)) <= 1 ? "b" : null)))) });

// ---------- settings (gear) ----------
save({ name: "settings", tags: ["gear", "cog", "preferences", "options"], category: "interface", size: 16,
  colors: { o: "#1F2937", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C" },
  base: shade([
    "................",
    "......oooo......",
    "...oo.obbo.oo...",
    "..obboobboobbo..",
    "..obbbbbbbbbbo..",
    "...obbbbbbbbo...",
    ".ooobbboobbbooo.",
    ".obbbbo..obbbbo.",
    ".obbbbo..obbbbo.",
    ".ooobbboobbbooo.",
    "...obbbbbbbbo...",
    "..obbbbbbbbbbo..",
    "..obboobboobbo..",
    "...oo.obbo.oo...",
    "......oooo......",
    "................",
  ]) });

// ---------- user (face) ----------
faced({ name: "user", tags: ["person", "account", "profile", "avatar"], category: "people", size: 16,
  colors: { o: "#1E2A44", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", a: "#3B82F6", e: "#1E2A44", p: "#FF9A7A" },
  base: shade([
    "................",
    "................",
    ".....oooooo.....",
    "....obbbbbbo....",
    "...obbbbbbbbo...",
    "...obbebbebbo...",
    "...obbebbebbo...",
    "...obpbbbbpbo...",
    "....obbbbbbo....",
    "...oooooooooo...",
    "..oaaaaaaaaaao..",
    ".oaaaaaaaaaaaao.",
    ".oaaaaaaaaaaaao.",
    ".oaaaaaaaaaaaao.",
    ".oooooooooooooo.",
    "................",
  ]) }, 3000);

// ---------- mail (face) ----------
faced({ name: "mail", tags: ["email", "envelope", "message", "inbox"], category: "communication", size: 16,
  colors: { o: "#1E2A44", b: "#E8EEF9", h: "#FFFFFF", s: "#B9C6DE", a: "#FF6B4A", e: "#1E2A44", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "................",
    ".oooooooooooooo.",
    ".ooaaaaaaaaaaoo.",
    ".obooaaaaaaoobo.",
    ".obbbooaaoobbbo.",
    ".obbbbboobbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ]) }, 3200);

// ---------- lock (face; keyhole doubles as a mouth) ----------
faced({ name: "lock", tags: ["secure", "private", "password", "locked"], category: "security", size: 16,
  colors: { o: "#0F3A36", b: "#2DD4BF", h: "#99F6E4", s: "#0D9488", a: "#A9B4C6", k: "#0F3A36", e: "#0F3A36", p: "#FF9FB5" },
  base: shade([
    "................",
    ".....oooooo.....",
    "....oaaaaaao....",
    "...oaaooooaao...",
    "...oao....oao...",
    "...oao....oao...",
    "..oooooooooooo..",
    "..obbbbbbbbbbo..",
    "..obbebbbbebbo..",
    "..obbebbbbebbo..",
    "..obpbbbbbbpbo..",
    "..obbbbkkbbbbo..",
    "..obbbbkkbbbbo..",
    "..obbbbbbbbbbo..",
    "..oooooooooooo..",
    "................",
  ]) }, 2900);

// ---------- calendar (face) ----------
faced({ name: "calendar", tags: ["date", "event", "schedule", "day"], category: "time", size: 16,
  colors: { o: "#3B1D14", b: "#FFF6E5", h: "#FFFFFF", s: "#F2C38B", a: "#FF6B4A", e: "#3B1D14", p: "#FF9F8A" },
  base: shade([
    "................",
    "....o......o....",
    ".oooooooooooooo.",
    ".oaaoaaaaaaoaao.",
    ".oaaaaaaaaaaaao.",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ]) }, 3300);

// ---------- clock (no face: the hands are the face) ----------
save({ name: "clock", tags: ["time", "hour", "watch", "schedule"], category: "time", size: 16,
  colors: { o: "#2B1F52", b: "#8C73F0", h: "#C9B8FF", s: "#6A4FD8", w: "#FFFFFF", k: "#2B1F52" },
  base: shade(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5);
    if (d > 6.4) return null; if (d > 5.0) return "b";
    if ((x === 7 && y >= 3 && y <= 8) || (y === 8 && x >= 7 && x <= 10)) return "k";
    return "w"; }))) });

// ---------- chat (face) ----------
faced({ name: "chat", tags: ["message", "comment", "bubble", "talk"], category: "communication", size: 16,
  colors: { o: "#13233F", b: "#3B82F6", h: "#9CC3FF", s: "#1D5FD1", e: "#0B1730", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "..oooooooooooo..",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    "..ooobbooooooo..",
    "....obbo........",
    "....obo.........",
    "....oo..........",
    "................",
    "................",
  ]) }, 3100);

// ---------- camera ----------
save({ name: "camera", tags: ["photo", "picture", "snapshot", "capture"], category: "media", size: 16,
  colors: { o: "#1F1A2E", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C", w: "#CFE8FF", k: "#1F1A2E", a: "#FF3B5C" },
  base: shade([
    "................",
    "................",
    "...oooo.........",
    "...oaao.....oo..",
    ".oooooooooooooo.",
    ".obbbboooobbbbo.",
    ".obbbowwwwobabo.",
    ".obbowwwwwwobbo.",
    ".obbowwkkwwobbo.",
    ".obbowwkkwwobbo.",
    ".obbowwwwwwobbo.",
    ".obbbowwwwobbbo.",
    ".obbbboooobbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ]).map((r, y) => (y === 7 ? r.slice(0, 5) + "h" + r.slice(6) : r)) });

// ---------- cart ----------
save({ name: "cart", tags: ["shopping", "buy", "basket", "checkout", "store"], category: "commerce", size: 16,
  colors: { o: "#4A2A00", b: "#FF9F1C", h: "#FFD59A", s: "#E07B00" },
  base: shade([
    "................",
    ".ooo............",
    "...o............",
    "...oooooooooooo.",
    "...obbbbbbbbbbo.",
    "...obbbbbbbbbbo.",
    "....obbbbbbbbbo.",
    "....obbbbbbbbbo.",
    ".....oooooooooo.",
    ".....o..........",
    ".....oooooooooo.",
    "................",
    "......oo....oo..",
    "......oo....oo..",
    "................",
    "................",
  ]) });

// ---------- bookmark (face) ----------
faced({ name: "bookmark", tags: ["save", "favorite", "ribbon", "later"], category: "actions", size: 16,
  colors: { o: "#2B1F52", b: "#8C73F0", h: "#C9B8FF", s: "#6A4FD8", e: "#2B1F52", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "...oooooooooo...",
    "...obbbbbbbbo...",
    "...obbbbbbbbo...",
    "...obbbbbbbbo...",
    "...obbebbebbo...",
    "...obbebbebbo...",
    "...obpbbbbpbo...",
    "...obbbbbbbbo...",
    "...obbbbbbbbo...",
    "...obbbbbbbbo...",
    "...obbboobbbo...",
    "...obbo..obbo...",
    "...ooo....ooo...",
    "................",
  ]) }, 3000);

// ---------- folder (face) ----------
faced({ name: "folder", tags: ["directory", "files", "documents"], category: "files", size: 16,
  colors: { ...YELLOW, a: "#F5A623" },
  base: shade([
    "................",
    "................",
    ".ooooo..........",
    ".oaaaao.........",
    ".oaaaaaoooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
  ]) }, 3400);

// ---------- cloud (face) ----------
faced({ name: "cloud", tags: ["weather", "storage", "sync", "sky"], category: "nature", size: 16,
  colors: { o: "#1E3A5F", b: "#E6F4FF", h: "#FFFFFF", s: "#A8CFF0", e: "#1E3A5F", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "................",
    "......oooo......",
    ".....obbbbo.....",
    "...oobbbbbbooo..",
    "..obbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    "..obbbbbbbbbbo..",
    "...oooooooooo...",
    "................",
    "................",
    "................",
  ]) }, 3500);

// ---------- edit (pencil) ----------
save({ name: "edit", tags: ["pencil", "write", "change", "compose"], category: "actions", size: 16,
  colors: { o: "#2A1A08", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", w: "#C9D2DF", a: "#FF7D93", k: "#2A1A08" },
  base: shade(outline(paint((x, y) => { const d = x + y - 15, t = x - y;
    if (t < -11 || t > 11 || Math.abs(d) > 1) return null;
    if (t <= -9) return d === 0 ? "k" : null;
    if (t <= -7) return Math.abs(d) <= (t + 9) ? "w" : null;
    if (t >= 9) return "a"; if (t >= 7) return "w"; return "b"; }))) });

// ---------- upload: download turned upside down (face kept) ----------
const dl = readIcon("download");
faced({ name: "upload", tags: ["send", "import", "arrow", "put"], category: "actions", size: 16,
  colors: dl.colors, base: shade([dl.base[0], ...dl.base.slice(1, 10).reverse(), ...dl.base.slice(10)]) }, 3200);

// ======================= batch 2 (2026-12-20) =======================
const VIOLET = { o: "#2B1F52", b: "#8C73F0", h: "#C9B8FF", s: "#6A4FD8", e: "#2B1F52", p: "#FF9FB5" };
const ORANGE = { o: "#4A2A00", b: "#FF9F1C", h: "#FFD59A", s: "#E07B00" };
const SILVER = { o: "#1F2937", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C" };
/** distance from point to segment, for painting thick lines */
const seg = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - x0 - t * dx, y - y0 - t * dy); };
const setCells = (rs, cells, c) => { const g = parse(rs); for (const [x, y] of cells) g[y][x] = c; return rows(g); };

// ---------- eye-off: the eye with a slash ----------
{ const eye = readIcon("eye"); const g = parse(eye.base);
  for (let x = 1; x <= 14; x++) { const y = x; g[y][x] = "o"; if (y - 1 >= 0) g[y - 1][x] = "o"; if (y - 2 >= 0 && x + 1 < N && g[y - 1][x + 1] !== ".") g[y - 1][x + 1] = g[y - 1][x + 1]; }
  for (let x = 2; x <= 14; x++) { const y = x - 2; if (g[y][x] !== ".") g[y][x] = "."; }
  save({ name: "eye-off", tags: ["hide", "hidden", "invisible", "password"], category: "actions", size: 16, colors: eye.colors, base: rows(g) }); }

// ---------- filter (funnel) ----------
save({ name: "filter", tags: ["funnel", "sort", "refine"], category: "actions", size: 16, colors: VIOLET,
  base: shade([
    "................",
    "................",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    "..obbbbbbbbbbo..",
    "...obbbbbbbbo...",
    "....obbbbbbo....",
    ".....obbbbo.....",
    "......obbo......",
    "......obbo......",
    "......obbo......",
    "......obbo......",
    "......oooo......",
    "................",
    "................",
    "................",
  ]).map((r) => r) });

// ---------- gift (face) ----------
faced({ name: "gift", tags: ["present", "reward", "birthday", "surprise"], category: "commerce", size: 16,
  colors: { o: "#5A0F1E", b: "#FF3B5C", h: "#FFB3C1", s: "#D61F45", a: "#FFC531", e: "#2A0A12", p: "#FFC2CF" },
  base: shade([
    "................",
    "...ooo....ooo...",
    "..oaaao..oaaao..",
    "...oaaaooaaao...",
    ".oooooooooooooo.",
    ".obbbbbaabbbbbo.",
    ".oooooooooooooo.",
    "..obbbbaabbbbo..",
    "..obbebaabebbo..",
    "..obbebaabebbo..",
    "..obpbbaabbpbo..",
    "..obbbbaabbbbo..",
    "..obbbbaabbbbo..",
    "..oooooooooooo..",
    "................",
    "................",
  ]) }, 3000);

// ---------- globe ----------
save({ name: "globe", tags: ["world", "earth", "internet", "language", "web"], category: "maps", size: 16,
  colors: { ...BLUE, a: "#34D399" },
  base: shade(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.3) return null;
    const land = ((x - 5) ** 2) / 7 + ((y - 5) ** 2) / 3.5 < 1 || ((x - 9.5) ** 2) / 3 + ((y - 10) ** 2) / 5 < 1 || ((x - 11.5) ** 2) / 2.5 + ((y - 4.5) ** 2) / 1.2 < 1;
    return land ? "a" : "b"; }))) });

// ---------- key ----------
save({ name: "key", tags: ["password", "access", "unlock", "auth"], category: "security", size: 16, colors: YELLOW,
  base: shade(outline(paint((x, y) => { const d = Math.hypot(x - 4, y - 7.5);
    if (d <= 3.6) return d <= 1.3 ? null : "b";
    if (x >= 7 && x <= 14 && y >= 7 && y <= 8) return "b";
    if ((x === 11 || x === 12 || x === 14) && y >= 9 && y <= 10) return "b";
    return null; }))) });

// ---------- link: two links, the second drawn over the first so its outline cuts through ----------
{ const link = (uc) => outline(paint((x, y) => { const u = (x - y) / Math.SQRT2, v = (x + y - 15) / Math.SQRT2, du = Math.max(Math.abs(u - uc) - 1.7, 0), d = Math.hypot(du, v); return d <= 2.4 && d > 1.0 ? "b" : null; }));
  const a = parse(link(-2.6)), b = parse(link(2.6));
  save({ name: "link", tags: ["url", "chain", "connect", "hyperlink"], category: "actions", size: 16, colors: SILVER,
    base: shade(rows(a.map((r, y) => r.map((c, x) => (b[y][x] !== "." ? b[y][x] : c))))) }); }

// ---------- mic (face): pill capsule in a U holder ----------
faced({ name: "mic", tags: ["microphone", "record", "voice", "audio"], category: "media", size: 16,
  colors: { o: "#3B1D14", b: "#FF6B4A", h: "#FFC2B0", s: "#E0472A", e: "#3B1D14", p: "#FFD1C2" },
  base: shade([
    "................",
    "......oooo......",
    ".....obbbbo.....",
    "....obbbbbbo....",
    "....obebbebo....",
    "....obebbebo....",
    "..o.opbbbbpo.o..",
    "..o.obbbbbbo.o..",
    "..o..obbbbo..o..",
    "...o..oooo..o...",
    "....oo....oo....",
    "......oooo......",
    ".......oo.......",
    ".......oo.......",
    ".....oooooo.....",
    "................",
  ]) }, 3100);

// ---------- phone (handset): one half drawn, mirrored across the anti-diagonal ----------
{ const half = { 1: [2, 4], 2: [1, 5], 3: [1, 5], 4: [2, 4], 5: [2, 3], 6: [2, 3], 7: [2, 3], 8: [2, 4], 9: [3, 5], 10: [4, 6] };
  const cells = []; for (const [y, [a, b]] of Object.entries(half)) for (let x = a; x <= b; x++) { cells.push([x, +y], [15 - +y, 15 - x]); }
  save({ name: "phone", tags: ["call", "contact", "telephone", "ring"], category: "communication", size: 16, colors: GREEN,
    base: shade(outline(setCells(rows(blank()), cells, "b"))) }); }

// ---------- map-pin (face): round head with a white hole; the face sits in the hole ----------
{ const pin = outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 5.5);
    if (d <= 2.3) return "w";
    return d <= 5.3 || (y >= 7 && y <= 14 && Math.abs(x - 7.5) <= (14.4 - y) * 0.6) ? "b" : null; }));
  faced({ name: "map-pin", tags: ["location", "place", "marker", "address"], category: "maps", size: 16,
    colors: { ...RED, w: "#FFFFFF", e: "#2A0A12", p: "#FFC2CF" },
    base: shade(setCells(pin, [[6, 5], [6, 6], [9, 5], [9, 6]], "e")) }, 2800); }

// ---------- print (printer) ----------
save({ name: "print", tags: ["printer", "paper", "document", "output"], category: "devices", size: 16,
  colors: { ...SILVER, w: "#FFFFFF", a: "#34D399", k: "#7C889C" },
  base: shade([
    "................",
    "....oooooooo....",
    "....owwwwwwo....",
    "....owwwwwwo....",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbabo.",
    ".obbbbbbbbbbbbo.",
    ".obboooooooobbo.",
    ".oooowwwwwwoooo.",
    "....owwwwwwo....",
    "....owkkkkwo....",
    "....owwwwwwo....",
    "....owkkkwwo....",
    "....oooooooo....",
    "................",
  ]) });

// ---------- rss: 1px arcs so the outlines keep a gap ----------
save({ name: "rss", tags: ["feed", "blog", "subscribe", "news"], category: "communication", size: 16, colors: ORANGE,
  base: shade(outline(paint((x, y) => { if (x < 2 || y > 13) return null; const d = Math.hypot(x - 2.5, y - 12.5);
    if (d <= 1.6) return "b"; if (Math.abs(d - 5.5) <= 0.5) return "b"; if (Math.abs(d - 9.6) <= 0.5) return "b"; return null; }))) });

// ---------- scissors: lying on their side (handles left), silver blades, red handles ----------
save({ name: "scissors", tags: ["cut", "trim", "clip"], category: "actions", size: 16,
  colors: { ...SILVER, a: "#FF3B5C", k: "#1F2937" },
  base: shade(rot90(outline(paint((x, y) => {
    for (const cx of [4.5, 10.5]) { const d = Math.hypot(x - cx, y - 12.2); if (d <= 2.2) return d <= 0.9 ? null : "a"; }
    if ((x === 7 || x === 8) && y === 6) return "k";
    if (seg(x, y, 3.2, 0.3, 9.6, 9.8) <= 0.85 || seg(x, y, 11.8, 0.3, 5.4, 9.8) <= 0.85) return "b";
    return null; })))) });

// ---------- zoom-in / zoom-out: search with a plus / minus in the glass ----------
{ const s = readIcon("search"); const glass = s.base.map((r) => r.replace(/h/g, "w"));
  const plus = [[4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [6, 4], [6, 5], [6, 7], [6, 8]];
  save({ name: "zoom-in", tags: ["magnify", "enlarge", "plus", "bigger"], category: "actions", size: 16, colors: s.colors, base: setCells(glass, plus, "a") });
  save({ name: "zoom-out", tags: ["magnify", "shrink", "minus", "smaller"], category: "actions", size: 16, colors: s.colors, base: setCells(glass, plus.slice(0, 5), "a") }); }

// ---------- archive (face; the handle doubles as a mouth) ----------
faced({ name: "archive", tags: ["box", "storage", "store", "backup"], category: "files", size: 16,
  colors: { o: "#3B2410", b: "#E0A96D", h: "#F5D3A8", s: "#B97A3F", a: "#C98A4B", k: "#3B2410", e: "#3B2410", p: "#FF9F8A" },
  base: shade([
    "................",
    "................",
    ".oooooooooooooo.",
    ".oaaaaaaaaaaaao.",
    ".oooooooooooooo.",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..obbebbbbebbo..",
    "..obbebbbbebbo..",
    "..obpbbbbbbpbo..",
    "..obbbkkkkbbbo..",
    "..obbbbbbbbbbo..",
    "..oooooooooooo..",
    "................",
    "................",
    "................",
  ]) }, 3300);

// ---------- at (@): 2px strokes, no outline (an outlined @ turns into a target at 16 px). Accent + dark roles so mono stays visible ----------
save({ name: "at", tags: ["email", "mention", "address", "handle"], category: "communication", size: 16,
  colors: { a: "#3B82F6", k: "#1D4FB8" },
  base: paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5), a = Math.atan2(y - 7.5, x - 7.5);
    const ring = (d >= 5.1 && d <= 6.9 && !(a > 0.25 && a < 1.2)) || (d >= 1.2 && d <= 2.9);
    const stem = x >= 10 && x <= 11 && y >= 5 && y <= 10;
    const tail = y >= 9 && y <= 10 && x >= 10 && x <= 13;
    if (!(ring || stem || tail)) return null;
    return (x + y > 15 && (d > 4 || x >= 10)) ? "k" : "a"; }) });

// ---------- bag (face) ----------
faced({ name: "bag", tags: ["shopping", "buy", "purchase", "store"], category: "commerce", size: 16,
  colors: { o: "#4A0F2A", b: "#FF6FA8", h: "#FFC2DA", s: "#E0478A", e: "#4A0F2A", p: "#FFD1E3" },
  base: shade([
    "................",
    ".....oooooo.....",
    "....oo....oo....",
    "....o......o....",
    "..oooooooooooo..",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..obbebbbbebbo..",
    "..obbebbbbebbo..",
    "..obpbbbbbbpbo..",
    "..obbbbbbbbbbo..",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ]) }, 3000);

// ---------- code (</>) ----------
{ const cells = [[4, 4], [3, 5], [2, 6], [1, 7], [1, 8], [2, 9], [3, 10], [4, 11]];
  const all = [...cells, ...cells.map(([x, y]) => [15 - x, y])];
  for (let y = 3; y <= 12; y++) all.push([9 - Math.round((y - 3) / 3), y]);
  save({ name: "code", tags: ["developer", "brackets", "html", "programming"], category: "development", size: 16, colors: BLUE,
    base: shade(outline(setCells(rows(blank()), all, "b"))) }); }

// ---------- cpu (face) ----------
faced({ name: "cpu", tags: ["chip", "processor", "hardware", "computer"], category: "devices", size: 16,
  colors: { ...GREEN, e: "#0F3A2E", p: "#FF9FB5" },
  base: shade([
    "................",
    ".....o....o.....",
    ".....o....o.....",
    "..oooooooooooo..",
    "..obbbbbbbbbbo..",
    "ooobbbbbbbbbbooo",
    "..obbbbbbbbbbo..",
    "..obbebbbbebbo..",
    "..obbebbbbebbo..",
    "..obpbbbbbbpbo..",
    "ooobbbbbbbbbbooo",
    "..obbbbbbbbbbo..",
    "..oooooooooooo..",
    ".....o....o.....",
    ".....o....o.....",
    "................",
  ]) }, 3200);

// ---------- database (stacked cylinder, no face: the seams carry it) ----------
save({ name: "database", tags: ["storage", "data", "server", "sql"], category: "devices", size: 16,
  colors: { ...VIOLET, a: "#C9B8FF" },
  base: shade([
    "................",
    "....oooooooo....",
    "..ooaaaaaaaaoo..",
    ".oaaaaaaaaaaaao.",
    ".obbaaaaaaaabbo.",
    ".obboooooooobbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".ooobbbbbbbbooo.",
    ".obboooooooobbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    "..oobbbbbbbboo..",
    "....oooooooo....",
    "................",
    "................",
  ]) });


// ======================= batch 3 (2026-12-20) =======================
/** paste layer b over layer a (b wins wherever it has a pixel) */
const over = (a, b) => rows(parse(a).map((r, y) => r.map((c, x) => (b[y][x] !== "." ? b[y][x] : c))));
/** 2px dark slash from top-left to bottom-right with a 1px gap above it (eye-off style) */
const slashed = (rs) => { const g = parse(rs); for (let x = 1; x <= 14; x++) { g[x][x] = "o"; g[x - 1][x] = "o"; } for (let x = 2; x <= 14; x++) { const y = x - 2; if (g[y][x] !== ".") g[y][x] = "."; } return rows(g); };
const noFace = (rs) => rs.map((r) => r.replace(/[ep]/g, "b"));
const person = (cx, hy, hr, top, hw, bottom) => (x, y) => Math.hypot(x - cx, y - hy) <= hr ? "b" : y >= top && y <= bottom && Math.abs(x - cx) <= hw - (y === top ? 1 : 0) ? "a" : null;
const shift = (rs, dx, dy) => rows(Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => rs[y - dy]?.[x - dx] ?? ".")));
const USER = { o: "#1E2A44", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", a: "#3B82F6", e: "#1E2A44", p: "#FF9A7A" };

// ---------- user-plus (face): the user with a green plus badge ----------
{ const badge = outline(setCells(rows(blank()), [[12, 9], [12, 10], [12, 11], [12, 12], [12, 13], [10, 11], [11, 11], [13, 11], [14, 11]], "k"));
  faced({ name: "user-plus", tags: ["add user", "invite", "new account", "follow"], category: "people", size: 16,
    colors: { ...USER, k: "#10B981" }, base: over(readIcon("user").base, badge) }, 3000); }

// ---------- users (face on the front person), hand-drawn: round heads looked like bullets ----------
faced({ name: "users", tags: ["people", "team", "group", "community"], category: "people", size: 16, colors: USER,
  base: shade([
    "................",
    "..........oooo..",
    ".........obbbbo.",
    "...ooooooobbbbo.",
    "..obbbbbbobbbbo.",
    "..obebbebobbbbo.",
    "..obebbebooooo..",
    "..opbbbbpoaaaaao",
    "...obbbbooaaaaao",
    ".oooooooooooaaao",
    "oaaaaaaaaaaoaaao",
    "oaaaaaaaaaaoaaao",
    "oaaaaaaaaaaoooo.",
    "oaaaaaaaaaao....",
    "oooooooooooo....",
    "................",
  ]) }, 3000);

// ---------- bell-off ----------
{ const bell = readIcon("bell");
  save({ name: "bell-off", tags: ["mute", "notifications off", "silent", "quiet"], category: "status", size: 16, colors: bell.colors, base: slashed(noFace(bell.base)) }); }

// ---------- bolt ----------
save({ name: "bolt", tags: ["lightning", "flash", "power", "fast", "zap"], category: "nature", size: 16, colors: YELLOW,
  base: shade([
    "................",
    "........ooooo...",
    ".......obbbbo...",
    "......obbbbo....",
    ".....obbbbo.....",
    "....obbbbo......",
    "...obbbbbooooo..",
    "..obbbbbbbbbbo..",
    "..ooooobbbbbo...",
    "......obbbbo....",
    ".....obbbbo.....",
    "....obbbo.......",
    "....obbo........",
    "...obo..........",
    "...oo...........",
    "................",
  ]) });

// ---------- box (package, isometric) ----------
save({ name: "box", tags: ["package", "delivery", "shipping", "parcel"], category: "commerce", size: 16,
  colors: { o: "#3B2410", h: "#F5D3A8", b: "#E0A96D", s: "#B97A3F", w: "#FFF6E5" },
  base: [
    ".......oo.......",
    ".....oohhoo.....",
    "...oohhhwhhoo...",
    ".oohhhhwhhhhhoo.",
    ".obbhhwhhhhhsso.",
    ".obbbbhhhhsssso.",
    ".obbbbbhhssssso.",
    ".obbbbbbsssssso.",
    ".obbbbbbsssssso.",
    ".obbbbbbsssssso.",
    ".obbbbbbsssssso.",
    ".oobbbbbsssssoo.",
    "...oobbbsssoo...",
    ".....oobsoo.....",
    ".......oo.......",
    "................",
  ] });

// ---------- briefcase (face) ----------
faced({ name: "briefcase", tags: ["work", "job", "business", "portfolio"], category: "commerce", size: 16,
  colors: { o: "#2E1608", b: "#C77D45", h: "#E8B07D", s: "#8F5226", a: "#FFC531", e: "#2E1608", p: "#F2A3B3" },
  base: shade([
    "................",
    "................",
    ".....oooooo.....",
    ".....o....o.....",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    ".ooooooaaoooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ]) }, 3100);

// ---------- credit-card ----------
save({ name: "credit-card", tags: ["card", "payment", "bank", "checkout"], category: "commerce", size: 16,
  colors: { ...BLUE, a: "#FFC531", w: "#FFFFFF" },
  base: shade([
    "................",
    "................",
    "................",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obaaabbbbbbbbo.",
    ".obaaabbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obwwbwwbwwbwwo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
    "................",
  ]) });

// ---------- copy: two sheets, the front one pasted over the back ----------
{ const back = outline(paint((x, y) => (x >= 6 && x <= 13 && y >= 2 && y <= 10 ? "b" : null))), front = outline(paint((x, y) => (x >= 2 && x <= 9 && y >= 5 && y <= 13 ? "b" : null)));
  save({ name: "copy", tags: ["duplicate", "clipboard", "clone", "paste"], category: "actions", size: 16, colors: VIOLET, base: shade(over(back, front)) }); }

// ---------- dollar ($): 2px strokes, no outline ----------
{ const g = shift([
    "................",
    ".......aa.......",
    ".....aaaaaaa....",
    "....aaaaaaaaa...",
    "....aa.aa.......",
    "....aa.aa.......",
    "....aaaaaaaa....",
    ".....aaaaaaaa...",
    ".......aa..aa...",
    ".......aa..aa...",
    "...aaaaaaaaaa...",
    "....aaaaaaaa....",
    ".......aa.......",
    "................",
    "................",
    "................",
  ], 0, 1);
  save({ name: "dollar", tags: ["money", "price", "currency", "usd", "cost"], category: "commerce", size: 16, colors: { a: "#10B981", k: "#047857" },
    base: g.map((r, y) => [...r].map((c, x) => (c === "a" && (r[x + 1] !== "a" || g[y + 1]?.[x] !== "a") ? "k" : c)).join("")) }); }

// ---------- file (face) / file-text ----------
const FILE = { o: "#1E2A44", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", a: "#C9D2DF", e: "#1E2A44", p: "#FF9FB5", k: "#7C889C" };
const fileRows = [
  "................",
  "..ooooooooo.....",
  "..obbbbbbboao...",
  "..obbbbbbboaao..",
  "..obbbbbbboooo..",
  "..obbbbbbbbbbo..",
  "..obbbbbbbbbbo..",
  "..obbebbbbebbo..",
  "..obbebbbbebbo..",
  "..obpbbbbbbpbo..",
  "..obbbbbbbbbbo..",
  "..obbbbbbbbbbo..",
  "..obbbbbbbbbbo..",
  "..oooooooooooo..",
  "................",
  "................",
];
faced({ name: "file", tags: ["document", "page", "paper", "doc"], category: "files", size: 16, colors: FILE, base: shade(fileRows) }, 3200);
save({ name: "file-text", tags: ["document", "text", "notes", "article"], category: "files", size: 16, colors: FILE,
  base: shade(setCells(noFace(fileRows), [[4, 6], [5, 6], [6, 6], [7, 6], [8, 6], [4, 8], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8], [11, 8], [4, 10], [5, 10], [6, 10], [7, 10], [8, 10], [9, 10], [10, 10], [11, 10], [4, 12], [5, 12], [6, 12], [7, 12], [8, 12]], "k")) });

// ---------- flag ----------
save({ name: "flag", tags: ["report", "mark", "goal", "milestone"], category: "status", size: 16, colors: { ...RED, a: "#A9B4C6" },
  base: shade(shift([
    ".ooo............",
    ".oaoooooooooo...",
    ".oaobbbbbbbbbo..",
    ".oaobbbbbbbbbbo.",
    ".oaobbbbbbbbbbo.",
    ".oaobbbbbbbbbo..",
    ".oaobbbbbbbbbo..",
    ".oaoooooooooo...",
    ".oao............",
    ".oao............",
    ".oao............",
    ".oao............",
    ".oao............",
    ".oao............",
    ".ooo............",
    "................",
  ], 1, 1)) });

// ---------- hash (#): 2px strokes, no outline ----------
save({ name: "hash", tags: ["hashtag", "number", "channel", "tag"], category: "development", size: 16, colors: { a: "#8C73F0", k: "#5B3FC4" },
  base: paint((x, y) => { const v = (x === 5 || x === 6 || x === 9 || x === 10) && y >= 2 && y <= 13, h = (y === 5 || y === 6 || y === 9 || y === 10) && x >= 2 && x <= 13;
    if (!v && !h) return null; return (v && (x === 6 || x === 10)) || (h && (y === 6 || y === 10)) ? "k" : "a"; }) });

// ---------- image: hills in accent and sun in dark detail, so mono keeps them (sky and body are both 22% in mono) ----------
save({ name: "image", tags: ["photo", "picture", "gallery", "landscape"], category: "media", size: 16,
  colors: { o: "#13233F", w: "#CFE8FF", k: "#FFC531", a: "#34D399" },
  base: [
    "................",
    "................",
    ".oooooooooooooo.",
    ".owwwwwwwwwwwwo.",
    ".owwwwwwwwkkwwo.",
    ".owwwwwwwwkkwwo.",
    ".owwwwwwwwwwwwo.",
    ".owwwwawwwwwwwo.",
    ".owwwaaawwwwwwo.",
    ".owwaaaaawwawwo.",
    ".owaaaaaaaaaawo.",
    ".oaaaaaaaaaaaao.",
    ".oaaaaaaaaaaaao.",
    ".oooooooooooooo.",
    "................",
    "................",
  ] });

// ---------- map: folded in three, middle panel raised, dashed route ----------
save({ name: "map", tags: ["route", "directions", "travel", "navigation"], category: "maps", size: 16,
  colors: { o: "#0F3A2E", b: "#9BE7B5", h: "#D2F7DF", s: "#6FCF97", a: "#6FCF97", k: "#FF3B5C" },
  base: setCells(shade([
    "................",
    "................",
    ".....oooooo.....",
    ".oooooaaaaooooo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboaaaaobbbo.",
    ".obbboooooobbbo.",
    ".ooooo....ooooo.",
    "................",
    "................",
  ]), [[2, 11], [3, 10], [6, 9], [7, 8], [8, 8], [9, 7], [11, 6], [12, 5]], "k") });

// ---------- menu ----------
save({ name: "menu", tags: ["hamburger", "navigation", "list", "bars"], category: "interface", size: 16, colors: VIOLET,
  base: shade(outline(paint((x, y) => (x >= 2 && x <= 13 && [2, 3, 7, 8, 12, 13].includes(y) ? "b" : null)))) });

// ---------- moon (face) ----------
{ const moon = outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 && Math.hypot(x - 11, y - 6) > 5.2 ? "b" : null)));
  faced({ name: "moon", tags: ["night", "dark mode", "sleep", "crescent"], category: "nature", size: 16,
    colors: { o: "#2B1F52", b: "#FFE38A", h: "#FFF6CC", s: "#F2C14E", e: "#2B1F52", p: "#FFB3A0" },
    base: shade(setCells(setCells(moon, [[3, 8], [3, 9], [5, 8], [5, 9]], "e"), [[2, 10], [6, 10]], "p")) }, 3600); }

// ---------- more-horizontal: square dots (round 2x2 dots turned into little crosses) ----------
save({ name: "more-horizontal", tags: ["ellipsis", "options", "dots", "overflow"], category: "interface", size: 16, colors: VIOLET,
  base: shade([
    "................", "................", "................", "................", "................", "................",
    ".oooo.oooo.oooo.",
    ".obbo.obbo.obbo.",
    ".obbo.obbo.obbo.",
    ".oooo.oooo.oooo.",
    "................", "................", "................", "................", "................", "................",
  ]) });

// ---------- volume-off: speaker with a red x ----------
const speaker = (x, y) => (x >= 2 && x <= 4 && y >= 6 && y <= 9) || (x >= 5 && x <= 7 && y >= 6 - (x - 4) && y <= 9 + (x - 4)) ? "b" : null;
save({ name: "volume-off", tags: ["mute", "sound off", "silent", "audio"], category: "media", size: 16, colors: { ...BLUE, k: "#E11D48" },
  base: setCells(shade(outline(paint(speaker))), [[10, 5], [11, 6], [12, 7], [13, 8], [14, 9], [14, 5], [13, 6], [11, 8], [10, 9], [10, 10], [14, 10]].filter(([x, y]) => !(x === 10 && y === 10) && !(x === 14 && y === 10)), "k") });

// ---------- pause ----------
save({ name: "pause", tags: ["stop", "hold", "media", "player"], category: "media", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => ((x >= 3 && x <= 5) || (x >= 10 && x <= 12)) && y >= 2 && y <= 13 ? "b" : null))) });

// ======================= batch 4 (2026-12-20) =======================
const flipY = (rs) => [...rs].reverse();

// ---------- play ----------
save({ name: "play", tags: ["start", "media", "player", "video"], category: "media", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => (x >= 4 && x <= 12 && Math.abs(y - 7.5) <= (13 - x) * 0.72 ? "b" : null)))) });

// ---------- share: three nodes joined by lines ----------
{ const nodes = [[11.5, 3], [4, 7.5], [11.5, 12]];
  const lines = paint((x, y) => (seg(x, y, 4, 7.5, 11.5, 3) <= 0.5 || seg(x, y, 4, 7.5, 11.5, 12) <= 0.5 ? "o" : null));
  const dots = outline(paint((x, y) => (nodes.some(([cx, cy]) => Math.hypot(x - cx, y - cy) <= 1.9) ? "b" : null)));
  save({ name: "share", tags: ["send", "network", "social", "connect"], category: "actions", size: 16, colors: VIOLET, base: shade(over(lines, dots)) }); }

// ---------- sliders: three tracks with knobs ----------
{ const tracks = paint((x, y) => ([3, 8, 13].includes(y) && x >= 1 && x <= 14 ? "o" : null));
  const knobs = outline(paint((x, y) => ([[10, 3], [5, 8], [9, 13]].some(([kx, ky]) => (x === kx || x === kx + 1) && Math.abs(y - ky) <= 1) ? "b" : null)));
  save({ name: "sliders", tags: ["settings", "adjust", "controls", "filters", "tune"], category: "interface", size: 16, colors: ORANGE, base: shade(over(tracks, knobs)) }); }

// ---------- sun (face): rays as solid blocks with no outline (outlined rays turned into scattered crosses) ----------
{ const core = outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 3.9 ? "b" : null)));
  const rays = paint((x, y) => { const s = ((x === 7 || x === 8) && (y <= 1 || y >= 14)) || ((y === 7 || y === 8) && (x <= 1 || x >= 14));
    const d = [[2, 2], [3, 2], [2, 3], [12, 2], [13, 2], [13, 3], [2, 12], [2, 13], [3, 13], [13, 12], [13, 13], [12, 13]].some(([a, c]) => a === x && c === y);
    return s || d ? "a" : null; });
  faced({ name: "sun", tags: ["light mode", "day", "weather", "brightness"], category: "nature", size: 16, colors: { ...YELLOW, a: "#FF9F1C" },
    base: shade(setCells(setCells(over(rays, core), [[6, 6], [6, 7], [9, 6], [9, 7]], "e"), [[5, 8], [10, 8]], "p")) }, 3200); }

// ---------- tablet (face on the screen) ----------
faced({ name: "tablet", tags: ["ipad", "device", "screen", "mobile"], category: "devices", size: 16,
  colors: { o: "#1F2937", b: "#5B6B82", h: "#8796AD", s: "#3F4A5C", w: "#CFE8FF", k: "#1F2937", e: "#1F2937", p: "#FF9FB5" },
  base: shade([
    "................",
    "..oooooooooooo..",
    "..obbbbbbbbbbo..",
    "..obwwwwwwwwbo..",
    "..obwwwwwwwwbo..",
    "..obwwewwewwbo..",
    "..obwwewwewwbo..",
    "..obwpwwwwpwbo..",
    "..obwwwwwwwwbo..",
    "..obwwwwwwwwbo..",
    "..obwwwwwwwwbo..",
    "..obwwwwwwwwbo..",
    "..obbbbbbbbbbo..",
    "..obbbbkkbbbbo..",
    "..oooooooooooo..",
    "................",
  ]) }, 3300);

// ---------- tag (face) ----------
{ const tag = outline(paint((x, y) => { if (x === 4 && (y === 7 || y === 8)) return null; // hole
    if (x >= 6 && x <= 13 && y >= 3 && y <= 12) return "b"; if (x >= 1 && x <= 5 && Math.abs(y - 7.5) <= 4.5 * (x - 1) / 5 + 0.5) return "b"; return null; }));
  faced({ name: "tag", tags: ["price", "label", "sale", "category"], category: "commerce", size: 16, colors: { ...ORANGE, e: "#4A2A00", p: "#FFB3A0" },
    base: shade(setCells(setCells(tag, [[8, 6], [8, 7], [11, 6], [11, 7]], "e"), [[7, 8], [12, 8]], "p")) }, 3000); }

// ---------- thumbs-up / thumbs-down ----------
{ const up = [
    "................",
    "......oo........",
    ".....obbo.......",
    ".....obbo.......",
    "....obbbo.......",
    "...obbbboooooo..",
    "oooobbbbbbbbbbo.",
    "oaaobbbbbbbbbbo.",
    "oaaobbbbbbbbbbo.",
    "oaaobbbbbbbbbbo.",
    "oaaobbbbbbbbbbo.",
    "oaaobbbbbbbbbbo.",
    "oaaobbbbbbbbbbo.",
    "oaaobbbbbbbbbo..",
    "ooooooooooooo...",
    "................",
  ];
  const fingers = (rs, ys) => setCells(rs, ys.flatMap((y) => [9, 10, 11, 12, 13].map((x) => [x, y])), "s");
  const HAND = { ...YELLOW, a: "#3B82F6" };
  save({ name: "thumbs-up", tags: ["like", "approve", "good", "yes"], category: "status", size: 16, colors: HAND, base: fingers(shade(up), [8, 10, 12]) });
  save({ name: "thumbs-down", tags: ["dislike", "reject", "bad", "no"], category: "status", size: 16, colors: HAND, base: fingers(shade(flipY(up)), [3, 5, 7]) }); }

// ---------- tv (face on the screen) ----------
faced({ name: "tv", tags: ["television", "screen", "watch", "retro"], category: "media", size: 16,
  colors: { o: "#2E1608", b: "#C77D45", h: "#E8B07D", s: "#8F5226", w: "#CFE8FF", k: "#2E1608", e: "#1E2A44", p: "#FF9FB5" },
  base: shade([
    "................",
    ".....o....o.....",
    "......o..o......",
    ".......oo.......",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obwwwwwwwwbbbo.",
    ".obwwewwewwbkbo.",
    ".obwwewwewwbbbo.",
    ".obwpwwwwpwbkbo.",
    ".obwwwwwwwwbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "..oo........oo..",
    "................",
    "................",
  ]) }, 3300);

// ---------- video (camcorder) ----------
save({ name: "video", tags: ["camera", "record", "movie", "film"], category: "media", size: 16, colors: RED,
  base: shade(outline(paint((x, y) => { if (x >= 2 && x <= 9 && y >= 5 && y <= 10) return "b"; if (x === 10 && (y === 7 || y === 8)) return "b";
    if (x >= 11 && x <= 13 && Math.abs(y - 7.5) <= (x - 10) * 0.9 + 0.5) return "b"; return null; }))) });

// ---------- volume: speaker with two waves ----------
save({ name: "volume", tags: ["sound", "audio", "speaker", "loud"], category: "media", size: 16, colors: { ...BLUE, k: "#1D5FD1" },
  base: over(shade(outline(paint(speaker))), paint((x, y) => { if (x < 10) return null; const d = Math.hypot(x - 7, y - 7.5); return Math.abs(d - 3.6) <= 0.5 || Math.abs(d - 6.3) <= 0.5 ? "k" : null; })) });

// ---------- battery (face on the charge): charge in accent so mono tells it from the empty part ----------
faced({ name: "battery", tags: ["power", "charge", "energy", "level"], category: "devices", size: 16,
  colors: { o: "#0F3A2E", a: "#34D399", w: "#E6ECF5", k: "#7C889C", e: "#0F3A2E", p: "#FF9FB5" },
  base: [
    "................",
    "................",
    "................",
    ".ooooooooooooo..",
    ".oaaaaaaaawwwo..",
    ".oaaaaaaaawwwooo",
    ".oaaeaaeaawwwoko",
    ".oaaeaaeaawwwoko",
    ".oapaaaapawwwoko",
    ".oaaaaaaaawwwoko",
    ".oaaaaaaaawwwooo",
    ".oaaaaaaaawwwo..",
    ".ooooooooooooo..",
    "................",
    "................",
    "................",
  ] }, 3400);

// ---------- bug (face): wide body, small head, eyes kept off the outline ----------
{ const body = outline(paint((x, y) => (((x - 7.5) / 2.1) ** 2 + ((y - 3.8) / 1.3) ** 2 <= 1 ? "k" : ((x - 7.5) / 5.3) ** 2 + ((y - 9.6) / 4.5) ** 2 <= 1 ? "b" : null)));
  const legs = [[2, 7], [1, 6], [1, 10], [0, 10], [2, 12], [1, 13], [13, 7], [14, 6], [14, 10], [15, 10], [13, 12], [14, 13], [6, 1], [5, 0], [9, 1], [10, 0]];
  faced({ name: "bug", tags: ["debug", "error", "issue", "insect"], category: "development", size: 16,
    colors: { o: "#0F3A2E", b: "#34D399", h: "#A7F3D0", s: "#10B981", k: "#0F3A2E", e: "#0F3A2E", p: "#FF9FB5" },
    base: shade(setCells(setCells(setCells(body, legs, "o"), [[6, 9], [6, 10], [9, 9], [9, 10]], "e"), [[5, 11], [10, 11]], "p")) }, 3000); }

// ---------- building ----------
save({ name: "building", tags: ["office", "company", "city", "work"], category: "maps", size: 16,
  colors: { o: "#1F2937", b: "#93A4C3", h: "#C9D4E8", s: "#6B7C9C", a: "#FFE38A", k: "#3B2F5C" },
  base: shade([
    "................",
    "...oooooooooo...",
    "...obbbbbbbbo...",
    "...obaabbaabo...",
    "...obaabbaabo...",
    "...obbbbbbbbo...",
    "...obaabbaabo...",
    "...obaabbaabo...",
    "...obbbbbbbbo...",
    "...obaabbaabo...",
    "...obaabbaabo...",
    "...obbbbbbbbo...",
    "...obbbkkbbbo...",
    "...obbbkkbbbo...",
    "...oooooooooo...",
    "................",
  ]) });

// ---------- calculator ----------
save({ name: "calculator", tags: ["math", "numbers", "finance", "compute"], category: "charts", size: 16,
  colors: { ...SILVER, w: "#B7E4C7", k: "#1F2937", a: "#FF9F1C" },
  base: shade([
    "................",
    "..oooooooooooo..",
    "..obbbbbbbbbbo..",
    "..obwwwwwwwwbo..",
    "..obwwwwwwwwbo..",
    "..obbbbbbbbbbo..",
    "..obkkbkkbkkbo..",
    "..obbbbbbbbbbo..",
    "..obkkbkkbkkbo..",
    "..obbbbbbbbbbo..",
    "..obkkbkkbaabo..",
    "..obbbbbbbbbbo..",
    "..obkkbkkbaabo..",
    "..obbbbbbbbbbo..",
    "..oooooooooooo..",
    "................",
  ]) });

// ---------- cast: screen with signal arcs in the lower-left corner ----------
save({ name: "cast", tags: ["chromecast", "screen", "stream", "airplay"], category: "media", size: 16, colors: { ...BLUE, w: "#CFE8FF", k: "#1D5FD1" },
  base: over(shade(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 3 && y <= 11 && !(x <= 6 && y >= 8) ? "w" : null)))),
    paint((x, y) => { const d = Math.hypot(x - 1.5, y - 13.5); return x >= 1 && y <= 14 && (d <= 1.2 || Math.abs(d - 3.4) <= 0.5 || Math.abs(d - 5.6) <= 0.5) ? "k" : null; })) });

// ---------- checkbox ----------
save({ name: "checkbox", tags: ["check", "done", "task", "todo", "select"], category: "interface", size: 16, colors: { ...GREEN, k: "#FFFFFF" },
  base: setCells(shade(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 2 && y <= 13 && !([2, 13].includes(x) && [2, 13].includes(y)) ? "b" : null)))),
    [[4, 7], [5, 8], [6, 9], [7, 8], [8, 7], [9, 6], [10, 5], [4, 8], [5, 9], [6, 10], [7, 9], [8, 8], [9, 7], [10, 6], [11, 5]], "k") });

// ---------- cloud-download / cloud-upload ----------
{ const cloud = readIcon("cloud"); const plain = noFace(cloud.base);
  const down = [[7, 5], [8, 5], [7, 6], [8, 6], [7, 7], [8, 7], [5, 8], [6, 8], [7, 8], [8, 8], [9, 8], [10, 8], [6, 9], [7, 9], [8, 9], [9, 9], [7, 10], [8, 10]];
  const upArrow = down.map(([x, y]) => [x, 15 - y]);
  save({ name: "cloud-download", tags: ["download", "sync", "save", "storage"], category: "actions", size: 16, colors: { ...cloud.colors, a: "#3B82F6" }, base: setCells(plain, down, "a") });
  save({ name: "cloud-upload", tags: ["upload", "sync", "backup", "storage"], category: "actions", size: 16, colors: { ...cloud.colors, a: "#3B82F6" }, base: setCells(plain, upArrow, "a") }); }

// ---------- compass ----------
save({ name: "compass", tags: ["direction", "explore", "navigate", "north"], category: "maps", size: 16,
  colors: { o: "#4A2A00", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", w: "#FFFFFF", a: "#FF3B5C", k: "#7C889C" },
  base: shade(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.3) return null; if (d > 5.0) return "b";
    const t = x - y, w = x + y - 15; if (Math.abs(w) <= 1.3 * (1 - Math.abs(t) / 9)) return t > 0 ? "a" : "k"; return "w"; }))) });

// ======================= batch 5 (2026-12-20) =======================
const cellsOf = (spec) => spec.flatMap(([xs, ys]) => [].concat(xs).flatMap((x) => [].concat(ys).map((y) => [x, y])));
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const stroke = (cells, role = "b") => setCells(rows(blank()), cells, role);

// ---------- crop ----------
save({ name: "crop", tags: ["cut", "trim", "resize", "frame"], category: "design", size: 16, colors: VIOLET,
  base: shade(outline(stroke(cellsOf([[4, range(1, 11)], [range(4, 14), 11], [range(1, 11), 4], [11, range(4, 14)]])))) });

// ---------- help: circle with a white question mark ----------
save({ name: "help", tags: ["question", "support", "faq", "info"], category: "status", size: 16, colors: { ...BLUE, k: "#FFFFFF" },
  base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))),
    cellsOf([[range(6, 9), 3], [[5, 6, 9, 10], 4], [[9, 10], 5], [[8, 9], 6], [[7, 8], [7, 8]], [[7, 8], [10, 11]]]), "k") });

// ---------- lightbulb (face) ----------
faced({ name: "lightbulb", tags: ["idea", "light", "tip", "hint"], category: "objects", size: 16, colors: { ...YELLOW, a: "#A9B4C6" },
  base: shade(setCells(setCells(outline(paint((x, y) => { if (Math.hypot(x - 7.5, y - 6) <= 4.8 || (y >= 10 && y <= 11 && x >= 5 && x <= 10)) return "b";
    if (y >= 12 && y <= 13 && x >= 5 && x <= 10) return "a"; if (y === 14 && x >= 6 && x <= 9) return "a"; return null; })),
    [[6, 5], [6, 6], [9, 5], [9, 6]], "e"), [[5, 7], [10, 7]], "p")) }, 3000);

// ---------- maximize: four outward corners ----------
save({ name: "maximize", tags: ["fullscreen", "expand", "enlarge"], category: "arrows", size: 16, colors: BLUE,
  base: shade(outline(stroke(cellsOf([[range(2, 5), 2], [2, range(2, 5)], [range(10, 13), 2], [13, range(2, 5)], [range(2, 5), 13], [2, range(10, 13)], [range(10, 13), 13], [13, range(10, 13)]])))) });

// ---------- music (two beamed notes) ----------
save({ name: "music", tags: ["song", "audio", "note", "sound"], category: "media", size: 16, colors: VIOLET,
  base: shade(outline(paint((x, y) => { if (((x - 4.5) / 2) ** 2 + ((y - 12) / 1.5) ** 2 <= 1 || ((x - 11.5) / 2) ** 2 + ((y - 10.5) / 1.5) ** 2 <= 1) return "b";
    if ((x === 6 && y >= 3 && y <= 11) || (x === 13 && y >= 2 && y <= 10)) return "b";
    if (x >= 6 && x <= 13 && y >= 3 - (x - 6) / 7 - 0.5 && y <= 4.5 - (x - 6) / 7) return "b"; return null; }))) });

// ---------- paperclip ----------
save({ name: "paperclip", tags: ["attach", "attachment", "file", "clip"], category: "files", size: 16, colors: SILVER,
  base: shade(outline(stroke(cellsOf([[3, range(3, 12)], [range(4, 10), 13], [11, range(2, 12)], [range(8, 10), 1], [7, range(2, 10)]])))) });

// ---------- plus-circle ----------
save({ name: "plus-circle", tags: ["add", "new", "create"], category: "actions", size: 16, colors: { ...BLUE, k: "#FFFFFF" },
  base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), cellsOf([[[7, 8], range(4, 11)], [range(4, 11), [7, 8]]]), "k") });

// ---------- qr-code ----------
save({ name: "qr-code", tags: ["scan", "code", "barcode", "link"], category: "commerce", size: 16, colors: { o: "#1F1A3D", a: "#8C73F0" },
  base: [
    "................",
    ".ooooo.o..ooooo.",
    ".o...o..o.o...o.",
    ".o.a.o.oo.o.a.o.",
    ".o...o.o..o...o.",
    ".ooooo.o..ooooo.",
    ".......oo.......",
    ".o.oo.o.oo.o.oo.",
    "..o..o.o..oo.o..",
    "........o.o.....",
    ".ooooo.oo..o.oo.",
    ".o...o..o.oo..o.",
    ".o.a.o.o.o..oo..",
    ".o...o.oo..o..o.",
    ".ooooo...oo.oo..",
    "................",
  ] });

// ---------- repeat ----------
save({ name: "repeat", tags: ["loop", "again", "cycle", "replay"], category: "arrows", size: 16, colors: GREEN,
  base: shade(outline(stroke(cellsOf([[range(3, 11), 4], [3, range(4, 7)], [12, range(2, 6)], [13, range(3, 5)], [14, 4], [range(4, 12), 11], [12, range(8, 11)], [3, range(9, 13)], [2, range(10, 12)], [1, 11]])))) });

// ---------- shield (face) ----------
faced({ name: "shield", tags: ["security", "protect", "safe", "guard"], category: "security", size: 16, colors: { ...BLUE, e: "#0B1730", p: "#FF9FB5" },
  base: shade(setCells(setCells(outline(paint((x, y) => { if (y < 2 || y > 14) return null; if (y === 2 && (x === 2 || x === 13)) return null;
    const hw = y <= 8 ? 5.5 : 5.5 - (y - 8) * 0.95; return Math.abs(x - 7.5) <= hw ? "b" : null; })),
    [[5, 6], [5, 7], [10, 6], [10, 7]], "e"), [[4, 8], [11, 8]], "p")) }, 3100);

// ---------- snowflake: 1px strokes, no outline ----------
save({ name: "snowflake", tags: ["snow", "winter", "cold", "freeze"], category: "nature", size: 16, colors: { a: "#7CC4FA", k: "#2563EB" },
  base: shift(stroke([...cellsOf([[7, range(1, 13)], [range(1, 13), 7]]), ...range(1, 4).flatMap((k) => [[7 - k, 7 - k], [7 + k, 7 - k], [7 - k, 7 + k], [7 + k, 7 + k]]),
    [6, 2], [8, 2], [6, 12], [8, 12], [2, 6], [2, 8], [12, 6], [12, 8], [6, 1], [8, 1]].filter(([x, y]) => !(y === 1 && x !== 7)), "a").map((r, y) => (y === 7 ? r.slice(0, 7) + "k" + r.slice(8) : r)), 1, 1) });

// ---------- terminal ----------
save({ name: "terminal", tags: ["console", "command line", "shell", "cli"], category: "development", size: 16,
  colors: { o: "#111827", w: "#A9B4C6", b: "#1F2937", a: "#34D399" },
  base: setCells([
    "................",
    "................",
    ".oooooooooooooo.",
    ".owwwwwwwwwwwwo.",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ], [[3, 6], [4, 6], [4, 7], [5, 7], [5, 8], [6, 8], [4, 9], [5, 9], [3, 10], [4, 10], [8, 10], [9, 10], [10, 10], [11, 10]], "a") });

// ---------- trophy (face) ----------
faced({ name: "trophy", tags: ["award", "winner", "prize", "cup", "champion"], category: "status", size: 16, colors: { ...YELLOW, a: "#8F5226" },
  base: shade([
    "................",
    "..oooooooooooo..",
    ".ooobbbbbbbbooo.",
    ".o.obbbbbbbbo.o.",
    ".o.obebbbbebo.o.",
    ".o.obebbbbebo.o.",
    "..oopbbbbbbpoo..",
    "....obbbbbbo....",
    ".....obbbbo.....",
    "......obbo......",
    "......obbo......",
    ".....oooooo.....",
    "....oaaaaaao....",
    "....oaaaaaao....",
    "....oooooooo....",
    "................",
  ]) }, 3000);

// ---------- wallet (face) ----------
faced({ name: "wallet", tags: ["money", "payment", "cash", "purse"], category: "commerce", size: 16, colors: { ...VIOLET, a: "#C9B8FF", k: "#2B1F52" },
  base: shade([
    "................",
    "................",
    "................",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbooooooo",
    ".obbbbbbboaaaaao",
    ".obbebbeboaakaao",
    ".obbebbeboaaaaao",
    ".obpbbbbpoaaaaao",
    ".obbbbbbbooooooo",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ]) }, 3200);

// ---------- wrench ----------
save({ name: "wrench", tags: ["tool", "fix", "settings", "repair"], category: "objects", size: 16, colors: SILVER,
  base: shade(outline(paint((x, y) => { if (Math.hypot(x - 12.8, y - 2.7) <= 2.2 || (y === 9 && (x === 10 || x === 11))) return null;
    if (Math.hypot(x - 10.2, y - 5.3) <= 3.8 || seg(x, y, 3, 12.5, 9, 6.5) <= 1.2) return "b"; return null; }))) });

// ---------- chevrons ----------
{ const right = shade(outline(paint((x, y) => (y >= 3 && y <= 12 && Math.abs(x - (5 + (4.5 - Math.abs(y - 7.5)))) <= 1 ? "b" : null))));
  const chev = { "chevron-right": right, "chevron-left": flipX(right), "chevron-down": rot90(right), "chevron-up": rot90(rot90(rot90(right))) };
  const tags = { "chevron-right": ["next", "forward", "expand"], "chevron-left": ["back", "previous", "collapse"], "chevron-down": ["expand", "dropdown", "more"], "chevron-up": ["collapse", "less", "top"] };
  for (const [name, base] of Object.entries(chev)) save({ name, tags: tags[name], category: "arrows", size: 16, colors: GREEN, base: shade(base) }); }

// ---------- minus ----------
save({ name: "minus", tags: ["remove", "subtract", "less", "collapse"], category: "actions", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 6 && y <= 9 ? "b" : null)))) });

// ======================= batch 6 (2026-12-20) =======================
const disc = (colors, marks) => save({ ...marks, size: 16, colors: { ...colors, k: "#FFFFFF" },
  base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), marks.cells, "k") });
const CHECK2 = [[4, 7], [5, 8], [6, 9], [7, 8], [8, 7], [9, 6], [10, 5], [4, 8], [5, 9], [6, 10], [7, 9], [8, 8], [9, 7], [10, 6], [11, 5]];

// ---------- info / check-circle / close-circle: discs with a white mark ----------
{ const { cells: _, ...rest } = {};
  save({ name: "info", tags: ["information", "about", "details", "help"], category: "status", size: 16, colors: { ...BLUE, k: "#FFFFFF" },
    base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), cellsOf([[[7, 8], [3, 4]], [[7, 8], range(6, 11)], [6, 6], [[6, 9], 11]]), "k") });
  save({ name: "check-circle", tags: ["done", "success", "complete", "verified"], category: "actions", size: 16, colors: { ...GREEN, k: "#FFFFFF" },
    base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), CHECK2, "k") });
  save({ name: "close-circle", tags: ["cancel", "error", "remove", "x"], category: "actions", size: 16, colors: { ...RED, k: "#FFFFFF" },
    base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), range(4, 11).flatMap((i) => [[i, i], [i, 15 - i]]), "k") }); }

// ---------- warning ----------
save({ name: "warning", tags: ["alert", "caution", "danger", "error"], category: "status", size: 16, colors: { ...YELLOW, k: "#3A2200" },
  base: setCells(shade(outline(paint((x, y) => (y >= 2 && y <= 13 && Math.abs(x - 7.5) <= (y - 1) * 0.6 ? "b" : null)))), cellsOf([[[7, 8], range(5, 9)], [[7, 8], [11, 12]]]), "k") });

// ---------- external-link ----------
save({ name: "external-link", tags: ["open", "new tab", "link out", "launch"], category: "arrows", size: 16, colors: BLUE,
  base: shade(outline(stroke(cellsOf([[range(2, 6), 4], [2, range(4, 13)], [range(2, 11), 13], [11, range(9, 13)], [range(10, 13), 2], [13, range(2, 5)]])
    .concat([[7, 8], [8, 7], [9, 6], [10, 5], [11, 4], [12, 3]])))) });

// ---------- more-vertical ----------
save({ name: "more-vertical", tags: ["ellipsis", "options", "dots", "kebab"], category: "interface", size: 16, colors: VIOLET,
  base: shade(rot90(readIcon("more-horizontal").base.map((r) => r.replace(/[hs]/g, "b")))) });

// ---------- login / logout ----------
{ const arrowAt = (x0) => cellsOf([[range(x0, x0 + 5), [7, 8]], [x0 + 6, range(5, 10)], [x0 + 7, range(6, 9)], [x0 + 8, [7, 8]]]);
  save({ name: "login", tags: ["sign in", "enter", "log in", "account"], category: "arrows", size: 16, colors: GREEN,
    base: shade(outline(stroke([...arrowAt(1), ...cellsOf([[range(11, 13), 2], [13, range(2, 13)], [range(11, 13), 13]])]))) });
  save({ name: "logout", tags: ["sign out", "exit", "log out", "leave"], category: "arrows", size: 16, colors: RED,
    base: shade(outline(stroke([...arrowAt(5), ...cellsOf([[range(2, 4), 2], [2, range(2, 13)], [range(2, 4), 13]])]))) }); }

// ---------- unlock (face): the lock with its shackle lifted and the right leg free ----------
{ const lock = readIcon("lock");
  const top = ["................", ".....oooooo.....", "....oaaaaaao....", "...oaaooooaao...", "...oao....oao...", "...oao....ooo...", "...oao.........."];
  const base = [...top.slice(1), ...lock.base.slice(6)];
  faced({ name: "unlock", tags: ["open", "unlocked", "access", "unsecure"], category: "security", size: 16, colors: lock.colors, base: [top[0], ...base.slice(0, 15)] }, 2900); }

// ---------- power: 2px strokes, no outline ----------
save({ name: "power", tags: ["on off", "shutdown", "switch", "start"], category: "devices", size: 16, colors: { a: "#FF3B5C", k: "#B91C3C" },
  base: paint((x, y) => { const d = Math.hypot(x - 7.5, y - 8); const ring = d >= 4.6 && d <= 6.3 && !(y < 7 && Math.abs(x - 7.5) <= 2.6); const bar = (x === 7 || x === 8) && y >= 1 && y <= 8;
    if (!ring && !bar) return null; return ring && x + y > 16 ? "k" : bar && x === 8 ? "k" : "a"; }) });

// ---------- smartphone (face on the screen) ----------
faced({ name: "smartphone", tags: ["phone", "mobile", "device", "iphone", "android"], category: "devices", size: 16,
  colors: { o: "#1F2937", b: "#5B6B82", h: "#8796AD", s: "#3F4A5C", w: "#CFE8FF", k: "#1F2937", e: "#1F2937", p: "#FF9FB5" },
  base: shade([
    "................",
    "...oooooooooo...",
    "...obbbbbbbbo...",
    "...obbbkkbbbo...",
    "...obwwwwwwbo...",
    "...obwwwwwwbo...",
    "...obwewwewbo...",
    "...obwewwewbo...",
    "...obpwwwwpbo...",
    "...obwwwwwwbo...",
    "...obwwwwwwbo...",
    "...obwwwwwwbo...",
    "...obbbbbbbbo...",
    "...obbbkkbbbo...",
    "...oooooooooo...",
    "................",
  ]) }, 3200);

// ---------- clipboard (face on the paper) ----------
faced({ name: "clipboard", tags: ["paste", "notes", "checklist", "board"], category: "files", size: 16,
  colors: { o: "#2E1608", a: "#C77D45", k: "#A9B4C6", w: "#FFFFFF", e: "#1E2A44", p: "#FF9FB5" },
  base: [
    "................",
    "......oooo......",
    "...ooookkoooo...",
    "..oaaokkkkoaao..",
    "..oaaooooooaao..",
    "..oawwwwwwwwao..",
    "..oawwwwwwwwao..",
    "..oawwewwewwao..",
    "..oawwewwewwao..",
    "..oawpwwwwpwao..",
    "..oawwwwwwwwao..",
    "..oawwwwwwwwao..",
    "..oawwwwwwwwao..",
    "..oaaaaaaaaaao..",
    "..oooooooooooo..",
    "................",
  ] }, 3300);

// ---------- inbox (face on the tray front) ----------
faced({ name: "inbox", tags: ["mail", "messages", "tray", "received"], category: "communication", size: 16,
  colors: { ...BLUE, w: "#E6F4FF", e: "#0B1730", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "...oooooooooo...",
    "...owwwwwwwwo...",
    "..owwwwwwwwwwo..",
    "..owwwwwwwwwwo..",
    ".owwwwwwwwwwwwo.",
    ".ooooowwwwooooo.",
    ".obbbboooobbbbo.",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbbbbbpbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
  ]) }, 3100);

// ---------- save (floppy, face on the label) ----------
faced({ name: "save", tags: ["floppy", "disk", "store", "keep"], category: "actions", size: 16,
  colors: { ...BLUE, a: "#A9B4C6", k: "#13233F", w: "#FFFFFF", e: "#13233F", p: "#FF9FB5" },
  base: shade([
    "................",
    ".ooooooooooooo..",
    ".obbaaaaaabbbbo.",
    ".obbaaaakabbbbo.",
    ".obbaaaakabbbbo.",
    ".obbaaaaaabbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".obwwwwwwwwwwbo.",
    ".obwwewwwwewwbo.",
    ".obwwewwwwewwbo.",
    ".obwpwwwwwwpwbo.",
    ".obwwwwwwwwwwbo.",
    ".obwwwwwwwwwwbo.",
    ".oooooooooooooo.",
    "................",
  ]) }, 3300);

// ---------- list ----------
save({ name: "list", tags: ["bullets", "items", "todo", "menu"], category: "interface", size: 16, colors: { ...VIOLET, a: "#FF9F1C" },
  base: shade(outline(paint((x, y) => { const row = [2, 3, 7, 8, 12, 13].includes(y); if (!row) return null; if (x >= 1 && x <= 2) return "a"; if (x >= 6 && x <= 14) return "b"; return null; }))) });

// ---------- grid ----------
save({ name: "grid", tags: ["layout", "apps", "tiles", "dashboard"], category: "interface", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => (((x >= 2 && x <= 5) || (x >= 10 && x <= 13)) && ((y >= 2 && y <= 5) || (y >= 10 && y <= 13)) ? "b" : null)))) });

// ---------- layers: one 2:1 plane on top, two chevron edges below (stacked full planes read as a pine cone) ----------
{ const plane = (cy, role) => { const g = blank(); for (let k = -3; k <= 3; k++) { const y = cy + k, a = 1 + 2 * Math.abs(k), z = 14 - 2 * Math.abs(k);
      for (let x = a; x <= z; x++) g[y][x] = x <= a + 1 || x >= z - 1 ? "o" : role; } return rows(g); };
  const chevron = (y0) => range(0, 3).flatMap((k) => [[1 + 2 * k, y0 + k], [2 + 2 * k, y0 + k], [13 - 2 * k, y0 + k], [14 - 2 * k, y0 + k]]);
  const top = plane(4, "b");
  const lines = setCells(setCells(rows(blank()), chevron(8), "a"), chevron(11), "k");
  save({ name: "layers", tags: ["stack", "levels", "design", "depth"], category: "design", size: 16, colors: { ...VIOLET, a: "#6A4FD8", k: "#4B35A8" },
    base: shade(over(lines, top)) }); }

// ---------- bar-chart ----------
save({ name: "bar-chart", tags: ["chart", "stats", "analytics", "graph"], category: "charts", size: 16, colors: GREEN,
  base: shade(outline(paint((x, y) => (((x === 2 || x === 3) && y >= 9 && y <= 13) || ((x === 7 || x === 8) && y >= 5 && y <= 13) || ((x === 12 || x === 13) && y >= 2 && y <= 13) ? "b" : null)))) });

// ---------- trending-up: zigzag with a solid triangular head ----------
save({ name: "trending-up", tags: ["growth", "increase", "chart", "stocks"], category: "charts", size: 16, colors: GREEN,
  base: shade(outline(over(paint((x, y) => (seg(x, y, 1, 12, 5, 8) <= 0.6 || seg(x, y, 5, 8, 8, 11) <= 0.6 || seg(x, y, 8, 11, 11.5, 6.5) <= 0.6 ? "b" : null)),
    stroke(cellsOf([[range(9, 13), 3], [range(10, 13), 4], [range(11, 13), 5], [[12, 13], 6], [13, 7]]))))) });

// ---------- receipt: no face (a white sheet with a zigzag edge and a face reads as a ghost) ----------
save({ name: "receipt", tags: ["bill", "invoice", "purchase", "order"], category: "commerce", size: 16,
  colors: { o: "#1E2A44", w: "#FFFFFF", k: "#7C889C", a: "#34D399" },
  base: [
    "................",
    "...oooooooooo...",
    "...owwwwwwwwo...",
    "...owkkkkkwwo...",
    "...owwwwwwwwo...",
    "...owkkkwkkwo...",
    "...owwwwwwwwo...",
    "...owkkkkwkwo...",
    "...owwwwwwwwo...",
    "...owkkwkkkwo...",
    "...owwwwwwwwo...",
    "...owaaaaaawo...",
    "...owwwwwwwwo...",
    "...oowwoowwoo...",
    ".....oo..oo.....",
    "................",
  ] });


// ======================= batch 7 (2026-12-20) =======================
const FACE_EYES = (x1, x2, y) => [[x1, y], [x1, y + 1], [x2, y], [x2, y + 1]];

// ---------- store (face; the door is the mouth, like home) ----------
faced({ name: "store", tags: ["shop", "market", "storefront", "business"], category: "commerce", size: 16,
  colors: { o: "#3B1D14", b: "#FFE3B8", h: "#FFF6E5", s: "#F2C38B", a: "#FF3B5C", w: "#FFFFFF", k: "#9A4A22", e: "#3B1D14", p: "#FF9F8A" },
  base: shade([
    "................",
    "................",
    ".oooooooooooooo.",
    ".oaawwaawwaawwo.",
    ".oaawwaawwaawwo.",
    ".oooooooooooooo.",
    "..obbbbbbbbbbo..",
    "..obbebbbbebbo..",
    "..obbebbbbebbo..",
    "..obpbbbbbbpbo..",
    "..obbboooobbbo..",
    "..obbbokkobbbo..",
    "..obbbokkobbbo..",
    "..oooooooooooo..",
    "................",
    "................",
  ]) }, 3100);

// ---------- coffee (face) ----------
faced({ name: "coffee", tags: ["cup", "mug", "drink", "cafe", "break"], category: "objects", size: 16,
  colors: { o: "#3B1D14", b: "#FF6B4A", h: "#FFC2B0", s: "#E0472A", a: "#6B3A1E", w: "#C9D2DF", e: "#3B1D14", p: "#FFD1C2" },
  base: shade([
    "................",
    ".....w..w.......",
    "....w..w........",
    ".....w..w.......",
    "..oooooooooo....",
    "..oaaaaaaaao....",
    "..obbbbbbbbooo..",
    "..obebbbbebo.o..",
    "..obebbbbebo.o..",
    "..opbbbbbbpooo..",
    "..obbbbbbbbo....",
    "..obbbbbbbbo....",
    "...obbbbbbo.....",
    "....oooooo......",
    "................",
    "................",
  ]) }, 3000);

// ---------- cake (face) ----------
faced({ name: "cake", tags: ["birthday", "party", "dessert", "celebrate"], category: "objects", size: 16,
  colors: { o: "#3B1D14", b: "#B5651D", h: "#D9924F", s: "#8A4A14", w: "#FFF6E5", a: "#FF9F1C", k: "#3B82F6", e: "#2A0A12", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    ".......aa.......",
    ".......kk.......",
    "...ooookkoooo...",
    "..owwwwwwwwwwo..",
    "..obwwbwwbwwbo..",
    "..obbbbbbbbbbo..",
    "..obbebbbbebbo..",
    "..obbebbbbebbo..",
    "..obpbbbbbbpbo..",
    "..obbbbbbbbbbo..",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
  ]) }, 3100);

// ---------- puzzle (face): big round knobs (small ones read as an arrow) ----------
{ const p = outline(paint((x, y) => ((x >= 2 && x <= 10 && y >= 5 && y <= 13) || Math.hypot(x - 6, y - 3.2) <= 2.1 || Math.hypot(x - 12.2, y - 9) <= 2.1 ? "b" : null)));
  faced({ name: "puzzle", tags: ["piece", "plugin", "extension", "game"], category: "objects", size: 16, colors: { ...GREEN, e: "#0F3A2E", p: "#FF9FB5" },
    base: shade(setCells(setCells(p, FACE_EYES(4, 8, 8), "e"), [[3, 10], [9, 10]], "p")) }, 3200); }

// ---------- palette: kidney notch on the right plus a thumb hole (a plain oval reads as a cookie) ----------
save({ name: "palette", tags: ["paint", "colors", "art", "design", "theme"], category: "design", size: 16,
  colors: { o: "#3B2410", b: "#E0A96D", h: "#F5D3A8", s: "#B97A3F", a: "#FF3B5C", k: "#3B82F6", w: "#34D399" },
  base: setCells(setCells(setCells(shade(outline(paint((x, y) => (Math.hypot(x - 14, y - 10.5) <= 2.6 || Math.hypot(x - 9, y - 10) <= 1.0 ? null : ((x - 7.5) / 6.8) ** 2 + ((y - 8) / 5.8) ** 2 <= 1 ? "b" : null)))),
    cellsOf([[[3, 4], [7, 8]]]), "a"), cellsOf([[[5, 6], [3, 4]]]), "k"), cellsOf([[[9, 10], [3, 4]]]), "w") });

// ---------- book (face) ----------
faced({ name: "book", tags: ["read", "library", "docs", "learn"], category: "files", size: 16,
  colors: { o: "#5A0F1E", b: "#FF3B5C", h: "#FFB3C1", s: "#D61F45", a: "#B91C3C", w: "#FFF6E5", e: "#2A0A12", p: "#FFC2CF" },
  base: shade([
    "................",
    "................",
    "..ooooooooooo...",
    "..oaobbbbbbbo...",
    "..oaobbbbbbbo...",
    "..oaobebbbebo...",
    "..oaobebbbebo...",
    "..oaopbbbbbpo...",
    "..oaobbbbbbbo...",
    "..oaobbbbbbbo...",
    "..oaobbbbbbbo...",
    "..oaoooooooooo..".slice(0, 16),
    "..oaowwwwwwwo...",
    "..ooooooooooo...",
    "................",
    "................",
  ].map((r, i) => (i === 11 ? "..oaooooooooo..." : r))) }, 3200);

// ---------- hourglass ----------
save({ name: "hourglass", tags: ["time", "wait", "loading", "timer", "sand"], category: "time", size: 16,
  colors: { o: "#3B2410", a: "#C77D45", w: "#E6F4FF", b: "#FFC531", h: "#FFF0A8", s: "#E09A00" },
  base: shade([
    "................",
    "..oooooooooooo..",
    "..oaaaaaaaaaao..",
    "..oooooooooooo..",
    "...owwwwwwwwo...",
    "....obbbbbbo....",
    ".....obbbbo.....",
    "......obbo......",
    "......obbo......",
    ".....owbbwo.....",
    "....owwbbwwo....",
    "...obbbbbbbbo...",
    "..oooooooooooo..",
    "..oaaaaaaaaaao..",
    "..oooooooooooo..",
    "................",
  ]) });

// ---------- umbrella ----------
save({ name: "umbrella", tags: ["rain", "weather", "protection", "insurance"], category: "nature", size: 16, colors: { ...VIOLET, k: "#2B1F52" },
  base: setCells(shade(outline(paint((x, y) => (y >= 1 && y <= 6 && Math.hypot(x - 7.5, y - 7) <= 6.3 ? "b" : null)))), [...cellsOf([[7, range(8, 12)]]), [6, 13], [5, 13], [4, 12]], "k") });

// ---------- droplet (face) ----------
{ const d = outline(paint((x, y) => (Math.hypot(x - 7.5, y - 9.5) <= 4.6 || (y >= 2 && y <= 9 && Math.abs(x - 7.5) <= (y - 1) * 0.58) ? "b" : null)));
  faced({ name: "droplet", tags: ["water", "drop", "liquid", "humidity"], category: "nature", size: 16,
    colors: { o: "#13233F", b: "#7CC4FA", h: "#CFE8FF", s: "#3B82F6", e: "#13233F", p: "#FF9FB5" },
    base: shade(setCells(setCells(d, FACE_EYES(6, 9, 9), "e"), [[5, 11], [10, 11]], "p")) }, 3100); }

// ---------- leaf (face): fuller, face on the centre line ----------
{ const l = outline(paint((x, y) => { const u = (x - y) / Math.SQRT2, v = (x + y - 15) / Math.SQRT2; return (u / 6.6) ** 2 + (v / 3.9) ** 2 <= 1 ? "b" : null; }));
  faced({ name: "leaf", tags: ["nature", "eco", "plant", "green"], category: "nature", size: 16, colors: { ...GREEN, e: "#0F3A2E", p: "#FF9FB5" },
    base: shade(setCells(setCells(setCells(l, [[2, 13], [1, 14]], "o"), FACE_EYES(6, 9, 7), "e"), [[5, 9], [10, 9]], "p")) }, 3300); }

// ---------- smile: the face is the drawing, so eyes and mouth are always on ----------
save({ name: "smile", tags: ["happy", "emoji", "face", "feedback"], category: "status", size: 16, colors: { ...YELLOW, k: "#3A2200", a: "#FF9A7A" },
  base: setCells(setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))),
    [...FACE_EYES(5, 10, 5), [4, 9], [5, 10], [6, 11], [7, 11], [8, 11], [9, 11], [10, 10], [11, 9]], "k"), [[3, 8], [12, 8]], "a") });

// ---------- headphones ----------
save({ name: "headphones", tags: ["audio", "music", "listen", "support"], category: "media", size: 16, colors: { ...VIOLET, a: "#4B35A8" },
  base: shade(outline(paint((x, y) => { if ((x >= 1 && x <= 3 || x >= 12 && x <= 14) && y >= 8 && y <= 13) return "a"; return y <= 8 && Math.abs(Math.hypot(x - 7.5, y - 8) - 5.8) <= 0.6 ? "b" : null; }))) });

// ---------- crown (face on the band) ----------
{ const c = outline(paint((x, y) => { if (x < 2 || x > 13 || y > 12) return null; const top = Math.min(3 + Math.abs(x - 2) * 1.6, 2 + Math.abs(x - 7.5) * 1.6, 3 + Math.abs(x - 13) * 1.6); return y >= top ? "b" : null; }));
  faced({ name: "crown", tags: ["king", "queen", "premium", "vip", "royal"], category: "status", size: 16, colors: { ...YELLOW, a: "#FF3B5C" },
    base: shade(setCells(setCells(setCells(c, [[2, 4], [7, 3], [8, 3], [13, 4]], "a"), FACE_EYES(5, 10, 9), "e"), [[4, 11], [11, 11]], "p")) }, 3000); }

// ---------- align-left / align-center / align-right ----------
{ const bars = (spans) => shade(outline(paint((x, y) => { const i = [2, 6, 10, 14].indexOf(y); return i >= 0 && x >= spans[i][0] && x <= spans[i][1] ? "b" : null; })));
  save({ name: "align-left", tags: ["text", "paragraph", "format", "left"], category: "design", size: 16, colors: VIOLET, base: bars([[2, 13], [2, 9], [2, 13], [2, 9]]) });
  save({ name: "align-center", tags: ["text", "paragraph", "format", "center"], category: "design", size: 16, colors: VIOLET, base: bars([[2, 13], [4, 11], [2, 13], [4, 11]]) });
  save({ name: "align-right", tags: ["text", "paragraph", "format", "right"], category: "design", size: 16, colors: VIOLET, base: bars([[2, 13], [6, 13], [2, 13], [6, 13]]) }); }

// ---------- arrow-*-circle: green disc with a white arrow ----------
{ const right = cellsOf([[range(4, 8), [7, 8]], [9, range(5, 10)], [10, range(6, 9)], [11, [7, 8]]]);
  const rotCw = ([x, y]) => [15 - y, x];
  const dirs = { "arrow-right-circle": right, "arrow-down-circle": right.map(rotCw), "arrow-left-circle": right.map(([x, y]) => [15 - x, y]), "arrow-up-circle": right.map(rotCw).map(rotCw).map(rotCw) };
  const tags = { "arrow-right-circle": ["next", "forward", "go"], "arrow-down-circle": ["download", "down", "scroll"], "arrow-left-circle": ["back", "previous", "return"], "arrow-up-circle": ["up", "upload", "top"] };
  for (const [name, cells] of Object.entries(dirs)) save({ name, tags: tags[name], category: "arrows", size: 16, colors: { ...GREEN, k: "#FFFFFF" },
    base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), cells, "k") }); }

// ======================= batch 8 (2026-12-20) =======================
const discWith = (colors, cells) => setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), cells, "k");

// ---------- shuffle: 2px strokes, no outline ----------
save({ name: "shuffle", tags: ["random", "mix", "music", "order"], category: "arrows", size: 16, colors: { a: "#34D399", k: "#10B981" },
  base: paint((x, y) => { const line = seg(x, y, 1, 4, 4, 4) <= 0.6 || seg(x, y, 4, 4, 10, 11) <= 0.7 || seg(x, y, 10, 11, 12, 11) <= 0.6 || seg(x, y, 1, 11, 4, 11) <= 0.6 || seg(x, y, 4, 11, 10, 4) <= 0.7 || seg(x, y, 10, 4, 12, 4) <= 0.6;
    const head = x >= 12 && x <= 14 && (Math.abs(y - 4) <= (14.6 - x) * 0.9 || Math.abs(y - 11) <= (14.6 - x) * 0.9);
    if (!line && !head) return null; return x + y > 15 ? "k" : "a"; }) });

// ---------- minimize: four inward corners ----------
save({ name: "minimize", tags: ["exit fullscreen", "shrink", "collapse"], category: "arrows", size: 16, colors: BLUE,
  base: shade(outline(stroke(cellsOf([[range(2, 5), 5], [5, range(2, 5)], [range(10, 13), 5], [10, range(2, 5)], [range(2, 5), 10], [5, range(10, 13)], [range(10, 13), 10], [10, range(10, 13)]])))) });

// ---------- play-circle / pause-circle / stop-circle ----------
{ const C = { ...BLUE, k: "#FFFFFF" };
  save({ name: "play-circle", tags: ["start", "video", "media", "player"], category: "media", size: 16, colors: C,
    base: discWith(C, range(5, 10).flatMap((x) => range(0, 15).filter((y) => Math.abs(y - 7.5) <= (11 - x) * 0.7).map((y) => [x, y]))) });
  save({ name: "pause-circle", tags: ["hold", "media", "player"], category: "media", size: 16, colors: C, base: discWith(C, cellsOf([[[5, 6], range(4, 11)], [[9, 10], range(4, 11)]])) });
  save({ name: "stop-circle", tags: ["end", "media", "player", "halt"], category: "media", size: 16, colors: C, base: discWith(C, cellsOf([[range(5, 10), range(5, 10)]])) }); }

// ---------- film ----------
{ const hole = "..oawabbbbawao..", plain = "..oaaabbbbaaao..", sep = "..oaaaaaaaaaao..", edge = "..oooooooooooo..";
  save({ name: "film", tags: ["movie", "video", "cinema", "reel"], category: "media", size: 16, colors: { o: "#1F2937", a: "#3F4A5C", w: "#FFFFFF", b: "#7CC4FA" },
    base: ["................", edge, hole, plain, hole, plain, hole, sep, hole, plain, hole, plain, hole, edge, "................", "................"] }); }

// ---------- radio ----------
save({ name: "radio", tags: ["music", "fm", "broadcast", "podcast"], category: "media", size: 16,
  colors: { o: "#3B1D14", b: "#FF6B4A", h: "#FFC2B0", s: "#E0472A", k: "#3B1D14", w: "#FFF6E5" },
  base: shade([
    "................",
    "............o...",
    "...........o....",
    "..........o.....",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obkbkbbbwwwwbo.",
    ".obbkbkbbwwwwbo.",
    ".obkbkbbbbbbbbo.",
    ".obbkbkbbbkbkbo.",
    ".obkbkbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "..oo........oo..",
    "................",
    "................",
  ]) });

// ---------- table ----------
save({ name: "table", tags: ["spreadsheet", "grid", "data", "rows"], category: "interface", size: 16, colors: { o: "#13233F", b: "#E6F4FF", a: "#3B82F6" },
  base: [
    "................",
    "................",
    ".oooooooooooooo.",
    ".oaaaaaaaaaaaao.",
    ".oaaaaaaaaaaaao.",
    ".oooooooooooooo.",
    ".obbbobbbbobbbo.",
    ".obbbobbbbobbbo.",
    ".oooooooooooooo.",
    ".obbbobbbbobbbo.",
    ".obbbobbbbobbbo.",
    ".oooooooooooooo.",
    ".obbbobbbbobbbo.",
    ".obbbobbbbobbbo.",
    ".oooooooooooooo.",
    "................",
  ] });

// ---------- server ----------
{ const unit = ".obkkkkbbbbbabo.", body = ".obbbbbbbbbbbbo.", line = ".oooooooooooooo.";
  save({ name: "server", tags: ["hosting", "backend", "rack", "cloud"], category: "devices", size: 16,
    colors: { o: "#111827", b: "#5B6B82", k: "#1F2937", a: "#34D399" },
    base: ["................", "................", line, unit, body, line, unit, body, line, unit, body, line, "................", "................", "................", "................"].map((r, i, all) => all[(i + 15) % 16]) }); }

// ---------- wifi-off ----------
{ const w = readIcon("wifi"); save({ name: "wifi-off", tags: ["offline", "no internet", "disconnected", "network"], category: "devices", size: 16, colors: w.colors, base: slashed(w.base) }); }

// ---------- bluetooth: blue disc with the white rune ----------
save({ name: "bluetooth", tags: ["wireless", "connect", "pair", "device"], category: "devices", size: 16, colors: { ...BLUE, k: "#FFFFFF" },
  base: discWith(BLUE, paint((x, y) => (seg(x, y, 7, 2, 7, 13) <= 0.5 || seg(x, y, 7, 2, 10, 5) <= 0.5 || seg(x, y, 10, 5, 4, 10) <= 0.5 || seg(x, y, 7, 13, 10, 10) <= 0.5 || seg(x, y, 10, 10, 4, 5) <= 0.5 ? "k" : null))
    .flatMap((r, y) => [...r].map((c, x) => (c === "k" ? [x, y] : null)).filter(Boolean))) });

// ---------- usb (face) ----------
faced({ name: "usb", tags: ["plug", "cable", "connector", "port"], category: "devices", size: 16,
  colors: { ...VIOLET, w: "#C9D2DF", k: "#1F2937" },
  base: shade([
    "................",
    "....oooooooo....",
    "....owwwwwwo....",
    "....owkwwkwo....",
    "....owwwwwwo....",
    "...oooooooooo...",
    "...obbbbbbbbo...",
    "...obbebbebbo...",
    "...obbebbebbo...",
    "...obpbbbbpbo...",
    "...oobbbbbboo...",
    ".....obbbbo.....",
    "......obbo......",
    ".......oo.......",
    ".......oo.......",
    "................",
  ]) }, 3000);

// ---------- money (banknote, face in the medallion): body in accent so mono keeps the medallion ----------
faced({ name: "money", tags: ["cash", "bill", "payment", "banknote"], category: "commerce", size: 16,
  colors: { o: "#0F3A2E", a: "#34D399", k: "#0F7A55", w: "#D2F7DF", e: "#0F3A2E", p: "#FF9FB5" },
  base: [
    "................",
    "................",
    "................",
    ".oooooooooooooo.",
    ".oaaaaaaaaaaaao.",
    ".oakaawwwwaaaao.",
    ".oaaawwwwwwaaao.",
    ".oaaawewwewaaao.",
    ".oaaawewwewaaao.",
    ".oaaapwwwwpaaao.",
    ".oaaaawwwwaakao.",
    ".oaaaaaaaaaaaao.",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
  ] }, 3100);

// ---------- wind: 1px curls, no outline ----------
save({ name: "wind", tags: ["air", "breeze", "weather", "blow"], category: "nature", size: 16, colors: { k: "#3B82F6" },
  base: [
    "................",
    "................",
    "...........kk...",
    "..........k..k..",
    ".............k..",
    ".kkkkkkkkkkkk...",
    "................",
    "................",
    "kkkkkkkkkkkkk...",
    ".............k..",
    ".............k..",
    ".kkkkkkk..k..k..",
    "...........kk...",
    "................",
    "................",
    "................",
  ] });

// ---------- thermometer (face on the bulb): hand-drawn bulb (a round bulb jagged into an arrow tip) ----------
faced({ name: "thermometer", tags: ["temperature", "weather", "heat", "fever"], category: "nature", size: 16,
  colors: { o: "#5A0F1E", a: "#FF3B5C", w: "#FFFFFF", e: "#2A0A12", p: "#FFC2CF" },
  base: [
    "................",
    "......oooo......",
    ".....owwwwoo....",
    ".....owwwwo.....",
    ".....owwwwoo....",
    ".....owaawo.....",
    ".....owaawoo....",
    ".....owaawo.....",
    ".....owaawo.....",
    ".....owaawo.....",
    "....oaaaaaao....",
    "...oaaeaaeaao...",
    "...oaaeaaeaao...",
    "....oaaaaaao....",
    ".....oooooo.....",
    "................",
  ] }, 3000);

// ---------- folder-plus / folder-minus ----------
{ const f = readIcon("folder"); const plain = noFace(f.base);
  const plus = cellsOf([[[7, 8], range(5, 10)], [range(5, 10), [7, 8]]]), minus = cellsOf([[range(5, 10), [7, 8]]]);
  save({ name: "folder-plus", tags: ["new folder", "add", "create", "directory"], category: "files", size: 16, colors: { ...f.colors, k: "#FFFFFF" }, base: setCells(plain, plus, "k") });
  save({ name: "folder-minus", tags: ["remove folder", "delete", "directory"], category: "files", size: 16, colors: { ...f.colors, k: "#FFFFFF" }, base: setCells(plain, minus, "k") }); }

// ---------- brush ----------
save({ name: "brush", tags: ["paint", "draw", "art", "design"], category: "design", size: 16,
  colors: { o: "#2A1A08", b: "#FF3B5C", h: "#FFB3C1", s: "#D61F45", w: "#A9B4C6", a: "#C77D45" },
  base: shade(outline(paint((x, y) => { const d = x + y - 15, t = x - y;
    if (t < -11 || t > 11 || Math.abs(d) > 1) return null;
    if (t <= -10) return d === 0 ? "b" : null; if (t <= -5) return "b"; if (t <= -2) return "w"; return "a"; }))) });

// ---------- text (T) / italic ----------
save({ name: "text", tags: ["type", "font", "typography", "letter"], category: "design", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => ((x >= 2 && x <= 13 && y >= 2 && y <= 4) || (x >= 6 && x <= 9 && y >= 5 && y <= 13) ? "b" : null)))) });
save({ name: "italic", tags: ["slant", "font", "format", "text"], category: "design", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => ((y === 2 && x >= 6 && x <= 12) || (y === 13 && x >= 3 && x <= 9) || seg(x, y, 9.5, 2, 5.5, 13) <= 0.6 ? "b" : null)))) });

// ======================= batch 9 (2026-12-20) =======================
// ---------- mail-open (face): flap up, a letter sticking out, face on the front (seams under the eyes read as a frown) ----------
{ const flap = outline(paint((x, y) => (y >= 1 && y <= 6 && Math.abs(x - 7.5) <= (y - 0.5) * 1.3 ? "a" : null)));
  const letter = outline(setCells(paint((x, y) => (x >= 4 && x <= 11 && y >= 3 && y <= 8 ? "w" : null)), cellsOf([[range(6, 9), 5]]), "k"));
  const front = outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 8 && y <= 12 ? "b" : null)));
  faced({ name: "mail-open", tags: ["email", "read", "envelope", "opened"], category: "communication", size: 16, colors: { ...readIcon("mail").colors, w: "#FFFFFF", k: "#A9B4C6" },
    base: shade(setCells(setCells(over(over(flap, letter), front), FACE_EYES(5, 10, 9), "e"), [[4, 11], [11, 11]], "p")) }, 3200); }

// ---------- news ----------
save({ name: "news", tags: ["newspaper", "article", "blog", "press"], category: "communication", size: 16, colors: { o: "#1E2A44", w: "#FFFFFF", k: "#7C889C", a: "#3B82F6" },
  base: [
    "................",
    "................",
    ".oooooooooooooo.",
    ".owwwwwwwwwwwwo.",
    ".owkkkkkkkkkkwo.",
    ".owwwwwwwwwwwwo.",
    ".owaaaawkkkkkwo.",
    ".owaaaawwwwwwwo.",
    ".owaaaawkkkkkwo.",
    ".owaaaawwwwwwwo.",
    ".owwwwwwkkkkkwo.",
    ".owwwwwwwwwwwwo.",
    ".owkkkkkkkkkkwo.",
    ".oooooooooooooo.",
    "................",
    "................",
  ] });

// ---------- pie-chart: the top-right slice pulled out ----------
{ const inDisc = (x, y) => Math.hypot(x - 7.5, y - 7.5) <= 6;
  const main = outline(paint((x, y) => (inDisc(x, y) && !(x >= 8 && y <= 7) ? "b" : null)));
  const slice = outline(paint((x, y) => (inDisc(x - 1, y + 1) && x - 1 >= 8 && y + 1 <= 7 ? "a" : null)));
  save({ name: "pie-chart", tags: ["chart", "stats", "share", "analytics"], category: "charts", size: 16, colors: { ...BLUE, a: "#FFC531" }, base: shade(over(main, slice)) }); }

// ---------- activity (pulse): 1px line, no outline (an outlined zigzag reads as a lightning bolt) ----------
save({ name: "activity", tags: ["pulse", "heartbeat", "health", "monitor"], category: "charts", size: 16, colors: { k: "#FF3B5C" },
  base: paint((x, y) => (seg(x, y, 0, 8, 4, 8) <= 0.5 || seg(x, y, 4, 8, 6, 2) <= 0.5 || seg(x, y, 6, 2, 9, 13) <= 0.5 || seg(x, y, 9, 13, 11, 8) <= 0.5 || seg(x, y, 11, 8, 15, 8) <= 0.5 ? "k" : null)) });

// ---------- target: rings in accent and white so mono keeps them ----------
save({ name: "target", tags: ["goal", "aim", "bullseye", "focus"], category: "charts", size: 16, colors: { o: "#5A0F1E", a: "#FF3B5C", w: "#FFFFFF" },
  base: outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.3) return null; return d > 5.0 ? "a" : d > 3.7 ? "w" : d > 2.3 ? "a" : d > 1.0 ? "w" : "a"; })) });

// ---------- shield-check ----------
{ const sh = readIcon("shield");
  save({ name: "shield-check", tags: ["security", "verified", "safe", "protected"], category: "security", size: 16, colors: { ...GREEN, k: "#FFFFFF" },
    base: setCells(noFace(sh.base), CHECK2.map(([x, y]) => [x, y + 1]), "k") }); }

// ---------- user-minus (face) ----------
{ const badge = outline(setCells(rows(blank()), [[10, 11], [11, 11], [12, 11], [13, 11], [14, 11]], "k"));
  faced({ name: "user-minus", tags: ["remove user", "unfollow", "delete account"], category: "people", size: 16, colors: { ...USER, k: "#FF3B5C" }, base: over(readIcon("user").base, badge) }, 3000); }

// ---------- diagonal arrows ----------
{ const ur = shade(outline(paint((x, y) => (seg(x, y, 3, 12, 9, 6) <= 0.9 || (x <= 12 && y >= 3 && x - y >= 3 && x >= 6 && y <= 9) ? "b" : null))));
  const set = { "arrow-up-right": ur, "arrow-up-left": flipX(ur), "arrow-down-right": flipY(ur), "arrow-down-left": flipY(flipX(ur)) };
  for (const [name, base] of Object.entries(set)) save({ name, tags: ["diagonal", "direction", "arrow"], category: "arrows", size: 16, colors: GREEN, base: shade(base) }); }

// ---------- sort ----------
save({ name: "sort", tags: ["order", "arrange", "up down", "reorder"], category: "arrows", size: 16, colors: VIOLET,
  base: shade(outline(stroke(cellsOf([[[4, 5], 2], [range(3, 6), 3], [range(2, 7), 4], [[4, 5], range(5, 13)], [[10, 11], range(2, 10)], [range(8, 13), 11], [range(9, 12), 12], [[10, 11], 13]])))) });

// ---------- skip-forward / skip-back ----------
{ const sf = shade(over(outline(paint((x, y) => (x >= 3 && x <= 9 && Math.abs(y - 7.5) <= (10 - x) * 0.75 ? "b" : null))), outline(paint((x, y) => (x >= 12 && x <= 13 && y >= 3 && y <= 12 ? "b" : null)))));
  save({ name: "skip-forward", tags: ["next", "track", "media", "forward"], category: "media", size: 16, colors: BLUE, base: sf });
  save({ name: "skip-back", tags: ["previous", "track", "media", "back"], category: "media", size: 16, colors: BLUE, base: shade(flipX(sf)) }); }

// ---------- video-off / volume-low ----------
{ const v = readIcon("video"); save({ name: "video-off", tags: ["camera off", "no video", "mute video"], category: "media", size: 16, colors: v.colors, base: slashed(v.base) }); }
save({ name: "volume-low", tags: ["sound", "quiet", "speaker", "audio"], category: "media", size: 16, colors: { ...BLUE, k: "#1D5FD1" },
  base: over(shade(outline(paint(speaker))), paint((x, y) => (x >= 10 && Math.abs(Math.hypot(x - 7, y - 7.5) - 3.6) <= 0.5 ? "k" : null))) });

// ---------- toggle (on) ----------
{ const track = outline(paint((x, y) => (x >= 1 && x <= 14 && y >= 4 && y <= 11 && !([1, 14].includes(x) && [4, 11].includes(y)) ? "a" : null)));
  const knob = outline(paint((x, y) => (Math.hypot(x - 10.5, y - 7.5) <= 2.6 ? "w" : null)));
  save({ name: "toggle", tags: ["switch", "on off", "setting", "enable"], category: "interface", size: 16, colors: { o: "#0F3A2E", a: "#34D399", w: "#FFFFFF" }, base: over(track, knob) }); }

// ---------- bold / underline ----------
save({ name: "bold", tags: ["strong", "font", "format", "text"], category: "design", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => { if (y < 2 || y > 13 || x < 3) return null; if ((x >= 6 && x <= 8 && y >= 4 && y <= 5) || (x >= 6 && x <= 9 && y >= 10 && y <= 11)) return null;
    if ([[10, 2], [10, 7], [11, 8], [11, 13]].some(([a, c]) => a === x && c === y)) return null; return (y <= 7 ? x <= 10 : x <= 11) ? "b" : null; }))) });
save({ name: "underline", tags: ["font", "format", "text", "style"], category: "design", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => { if ((x === 3 || x === 4 || x === 11 || x === 12) && y >= 1 && y <= 7) return "b"; if (y >= 7 && y <= 8 && x >= 3 && x <= 12 && !((x === 3 || x === 12) && y === 8)) return "b"; if (y === 12 && x >= 2 && x <= 13) return "b"; return null; }))) });

// ---------- book-open ----------
save({ name: "book-open", tags: ["read", "docs", "guide", "learn"], category: "files", size: 16, colors: { o: "#13233F", w: "#FFFFFF", k: "#A9B4C6", a: "#3B82F6" },
  base: [
    "................",
    "................",
    "................",
    ".oooooo..oooooo.",
    ".owwwwwoowwwwwo.",
    ".owkkkwoowkkkwo.",
    ".owwwwwoowwwwwo.",
    ".owkkkwoowkkkwo.",
    ".owwwwwoowwwwwo.",
    ".owkkkwoowkkkwo.",
    ".owwwwwoowwwwwo.",
    ".owwwwwoowwwwwo.",
    ".oaaaaaooaaaaao.",
    ".oooooooooooooo.",
    "................",
    "................",
  ] });

// ======================= batch 10 (2026-12-20) =======================
const GIT = { o: "#3B1206", b: "#F05133", h: "#FFB199", s: "#C2361C", k: "#3B1206" };
const nodeAt = (pts, r = 1.5) => outline(paint((x, y) => (pts.some(([cx, cy]) => Math.hypot(x - cx, y - cy) <= r) ? "b" : null)));
const lineCells = (segs, w = 0.5) => paint((x, y) => (segs.some(([a, b, c, d]) => seg(x, y, a, b, c, d) <= w) ? "k" : null));

// ---------- asterisk: 2px strokes, no outline ----------
save({ name: "asterisk", tags: ["star", "required", "wildcard", "footnote"], category: "interface", size: 16, colors: { a: "#8C73F0", k: "#5B3FC4" },
  base: paint((x, y) => (seg(x, y, 7.5, 2, 7.5, 13) <= 0.8 || seg(x, y, 2.7, 4.7, 12.3, 10.3) <= 0.8 || seg(x, y, 2.7, 10.3, 12.3, 4.7) <= 0.8 ? (x + y > 16 ? "k" : "a") : null)) });

// ---------- keyboard: keys in accent so mono keeps them ----------
save({ name: "keyboard", tags: ["type", "input", "keys", "shortcut"], category: "devices", size: 16, colors: { o: "#111827", b: "#5B6B82", a: "#E3E9F2" },
  base: ["................", "................", "................", "................",
    ".oooooooooooooo.", ".obbbbbbbbbbbbo.", ".obabababababbo.", ".obbbbbbbbbbbbo.", ".obbabababababo.", ".obbbbbbbbbbbbo.", ".obbbaaaaaabbbo.", ".obbbbbbbbbbbbo.", ".oooooooooooooo.",
    "................", "................", "................"] });

// ---------- mouse (face): oval body (a superellipse read as a trash can) ----------
faced({ name: "mouse", tags: ["click", "pointer", "computer", "cursor"], category: "devices", size: 16,
  colors: { o: "#1E2A44", b: "#E6ECF5", h: "#FFFFFF", s: "#B9C6DE", k: "#3B82F6", e: "#1E2A44", p: "#FF9FB5" },
  base: shade(setCells(setCells(setCells(setCells(setCells(outline(paint((x, y) => (((x - 7.5) / 4.7) ** 2 + ((y - 8.5) / 6.0) ** 2 <= 1 ? "b" : null))),
    cellsOf([[range(4, 11), 7]]), "o"), cellsOf([[[7, 8], [4, 5]]]), "k"), [[7, 1], [7, 0]], "o"), FACE_EYES(6, 9, 9), "e"), [[5, 11], [10, 11]], "p")) }, 3200);

// ---------- hard-drive ----------
save({ name: "hard-drive", tags: ["storage", "disk", "hdd", "drive"], category: "devices", size: 16, colors: { ...SILVER, k: "#1F2937", a: "#34D399" },
  base: shade(["................", "................", "................", "................",
    ".oooooooooooooo.", ".obbbbbbbbbbbbo.", ".obbbbbbbbbbbbo.", ".obbbbbbbbbbbbo.", ".oooooooooooooo.", ".obkbkbkbbbbabo.", ".obbbbbbbbbbbbo.", ".oooooooooooooo.",
    "................", "................", "................", "................"]) });

// ---------- plug (face): square head, two prongs, cable (a tapered head read as a radish) ----------
{ const pl = outline(paint((x, y) => { if ((x === 5 || x === 10) && y >= 1 && y <= 3) return "a";
    if (x >= 3 && x <= 12 && y >= 4 && y <= 10 && !((x === 3 || x === 12) && y === 10)) return "b"; if (y === 11 && x >= 5 && x <= 10) return "b"; if ((x === 7 || x === 8) && y >= 12 && y <= 14) return "b"; return null; }));
  // no face: with eyes the two prongs read as cat ears
  save({ name: "plug", tags: ["power", "electric", "connect", "integration"], category: "devices", size: 16, colors: { ...VIOLET, a: "#A9B4C6" }, base: shade(pl) }); }

// ---------- coin (face) ----------
faced({ name: "coin", tags: ["money", "token", "credits", "currency"], category: "commerce", size: 16, colors: { ...YELLOW, a: "#E09A00" },
  base: shade(setCells(setCells(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); return d > 6.3 ? null : Math.abs(d - 4.9) <= 0.5 ? "a" : "b"; })),
    FACE_EYES(6, 9, 6), "e"), [[5, 8], [10, 8]], "p")) }, 3000);

// ---------- ticket (face) ----------
faced({ name: "ticket", tags: ["event", "pass", "admission", "coupon"], category: "commerce", size: 16,
  colors: { o: "#4A0F2A", b: "#FF6FA8", h: "#FFC2DA", s: "#E0478A", w: "#FFFFFF", e: "#4A0F2A", p: "#FFD1E3" },
  base: shade(setCells(setCells(setCells(outline(paint((x, y) => (x >= 1 && x <= 14 && y >= 3 && y <= 12 && Math.hypot(x - 0.5, y - 7.5) > 1.5 && Math.hypot(x - 14.5, y - 7.5) > 1.5 ? "b" : null))),
    [[10, 4], [10, 6], [10, 9], [10, 11]], "w"), FACE_EYES(4, 7, 6), "e"), [[3, 8], [8, 8]], "p")) }, 3300);

// ---------- barcode ----------
save({ name: "barcode", tags: ["scan", "product", "sku", "retail"], category: "commerce", size: 16, colors: { o: "#1F2937" },
  base: paint((x, y) => ([1, 2, 4, 6, 7, 9, 10, 12, 14].includes(x) && y >= 3 && y <= 12 ? "o" : null)) });

// ---------- storm (face): the cloud lifted, a bolt underneath ----------
{ const c = readIcon("cloud");
  faced({ name: "storm", tags: ["thunder", "lightning", "weather", "rain"], category: "nature", size: 16,
    colors: { o: "#1F2937", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C", a: "#FFC531", e: "#1F2937", p: "#FF9FB5" },
    base: setCells(shift(c.base, 0, -2), [[8, 10], [9, 10], [7, 11], [8, 11], [6, 12], [7, 12], [8, 12], [9, 12], [8, 13], [7, 14]], "a") }, 3300); }

// ---------- award (face): ribbon V above the medal (tails below read as a person in a dress) ----------
{ const ribbon = outline(paint((x, y) => (y <= 7 && (seg(x, y, 3, 0, 6, 6) <= 1.1 || seg(x, y, 12, 0, 9, 6) <= 1.1) ? "a" : null)));
  const medal = outline(paint((x, y) => (Math.hypot(x - 7.5, y - 9.5) <= 4.6 ? "b" : null)));
  faced({ name: "award", tags: ["medal", "badge", "achievement", "prize"], category: "status", size: 16, colors: { ...YELLOW, a: "#FF3B5C" },
    base: shade(setCells(setCells(over(ribbon, medal), FACE_EYES(6, 9, 8), "e"), [[5, 10], [10, 10]], "p")) }, 3100); }

// ---------- eraser ----------
save({ name: "eraser", tags: ["clear", "erase", "delete", "rubber"], category: "design", size: 16,
  colors: { o: "#4A0F2A", b: "#FF9FB5", h: "#FFD1DC", s: "#F0789A", a: "#3B82F6" },
  base: shade(outline(paint((x, y) => { const u = (x - y) / Math.SQRT2, v = (x + y - 15) / Math.SQRT2; if (Math.abs(u) > 5.4 || Math.abs(v) > 2.7) return null; return u > 1.2 ? "a" : "b"; }))) });

// ---------- cookie (face) ----------
faced({ name: "cookie", tags: ["biscuit", "snack", "consent", "tracking"], category: "objects", size: 16,
  colors: { o: "#3B1D14", b: "#D9924F", h: "#F2C38B", s: "#B5651D", k: "#5A2E0E", e: "#3B1D14", p: "#FF9FB5" },
  base: shade(setCells(setCells(setCells(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 && Math.hypot(x - 13.5, y - 2.5) > 2.3 ? "b" : null))),
    [[4, 4], [10, 3], [12, 5], [3, 10], [12, 11], [8, 12]], "k"), FACE_EYES(6, 9, 7), "e"), [[5, 9], [10, 9]], "p")) }, 3000);

// ---------- dice ----------
save({ name: "dice", tags: ["random", "game", "chance", "roll"], category: "objects", size: 16, colors: { o: "#1F2937", w: "#FFFFFF", k: "#FF3B5C" },
  base: setCells(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 2 && y <= 13 && !([2, 13].includes(x) && [2, 13].includes(y)) ? "w" : null))),
    cellsOf([[[4, 5], [4, 5]], [[10, 11], [4, 5]], [[7, 8], [7, 8]], [[4, 5], [10, 11]], [[10, 11], [10, 11]]]), "k") });

// ---------- megaphone ----------
save({ name: "megaphone", tags: ["announce", "marketing", "broadcast", "shout"], category: "communication", size: 16, colors: { ...RED, a: "#FFC531" },
  base: shade(outline(paint((x, y) => { if (x >= 4 && x <= 12 && Math.abs(y - 7) <= 1.5 + (x - 4) * 0.55) return "b"; if (x >= 1 && x <= 3 && y >= 5 && y <= 9) return "a"; if ((x === 5 || x === 6) && y >= 10 && y <= 13) return "a"; return null; }))) });

// ---------- anchor ----------
save({ name: "anchor", tags: ["marine", "harbor", "link", "stable"], category: "maps", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => { if (Math.abs(Math.hypot(x - 7.5, y - 2.5) - 1.6) <= 0.6) return "b"; if ((x === 7 || x === 8) && y >= 4 && y <= 13) return "b";
    if (y === 6 && x >= 4 && x <= 11) return "b"; if (y >= 9 && Math.abs(Math.hypot(x - 7.5, y - 8) - 5.3) <= 0.55) return "b"; return null; }))) });

// ---------- command (⌘): 1px strokes, no outline ----------
save({ name: "command", tags: ["cmd", "mac", "shortcut", "keyboard"], category: "development", size: 16, colors: { a: "#6A4FD8" },
  base: stroke(cellsOf([[[5, 10], range(2, 13)], [range(2, 13), [5, 10]], [range(2, 5), 2], [2, range(2, 5)], [range(10, 13), 2], [13, range(2, 5)], [range(2, 5), 13], [2, range(10, 13)], [range(10, 13), 13], [13, range(10, 13)]]), "a") });

// ---------- git-branch / git-commit / git-merge / git-pull-request ----------
save({ name: "git-branch", tags: ["git", "branch", "version control", "fork"], category: "development", size: 16, colors: GIT,
  base: shade(over(lineCells([[4, 3, 4, 12], [4, 9, 8, 6], [8, 6, 11, 5]]), nodeAt([[4, 3], [4, 12], [11, 4]]))) });
save({ name: "git-commit", tags: ["git", "commit", "version control", "history"], category: "development", size: 16, colors: GIT,
  base: shade(over(lineCells([[0, 7.5, 15, 7.5]], 0.6), nodeAt([[7.5, 7.5]], 3.2))) });
save({ name: "git-merge", tags: ["git", "merge", "version control", "join"], category: "development", size: 16, colors: GIT,
  base: shade(over(lineCells([[4, 3, 4, 12], [4, 5, 8, 9], [8, 9, 11, 9.5]]), nodeAt([[4, 3], [4, 12], [11, 9]]))) });
save({ name: "git-pull-request", tags: ["git", "pull request", "pr", "review"], category: "development", size: 16, colors: GIT,
  base: shade(over(setCells(lineCells([[4, 3, 4, 12], [11, 11, 11, 4], [11, 4, 8, 4]]), [[7, 4], [8, 3], [8, 5], [9, 2], [9, 6]], "k"), nodeAt([[4, 3], [4, 12], [11, 12]]))) });

// ======================= batch 11 (2026-12-20) =======================
// ---------- percent / divide ----------
save({ name: "percent", tags: ["discount", "sale", "rate", "ratio"], category: "charts", size: 16, colors: { a: "#8C73F0", k: "#5B3FC4" },
  base: paint((x, y) => { const r1 = Math.hypot(x - 4, y - 4), r2 = Math.hypot(x - 11, y - 11);
    const on = (r1 >= 0.9 && r1 <= 2.3) || (r2 >= 0.9 && r2 <= 2.3) || seg(x, y, 12, 2, 3, 13) <= 0.8; return on ? (x + y > 15 ? "k" : "a") : null; }) });
save({ name: "divide", tags: ["math", "split", "calculate"], category: "charts", size: 16, colors: BLUE,
  base: shade(outline(stroke(cellsOf([[[7, 8], [2, 3]], [range(2, 13), [7, 8]], [[7, 8], [12, 13]]])))) });

// ---------- calendar-check ----------
{ const c = readIcon("calendar");
  save({ name: "calendar-check", tags: ["event", "done", "booked", "scheduled"], category: "time", size: 16, colors: { ...c.colors, k: "#10B981" },
    base: setCells(noFace(c.base), CHECK2.map(([x, y]) => [x, y + 2]), "k") }); }

// ---------- timer (stopwatch) ----------
save({ name: "timer", tags: ["stopwatch", "countdown", "time", "clock"], category: "time", size: 16,
  colors: { o: "#2B1F52", b: "#8C73F0", h: "#C9B8FF", s: "#6A4FD8", w: "#FFFFFF", k: "#2B1F52", a: "#FF3B5C" },
  base: shade(outline(paint((x, y) => { if ((x === 7 || x === 8) && y >= 0 && y <= 2) return "a"; const d = Math.hypot(x - 7.5, y - 8.5);
    if (d > 5.9) return null; if (d > 4.6) return "b"; if ([[7, 8], [8, 8], [8, 7], [9, 6], [7, 9], [8, 9]].some(([a, c]) => a === x && c === y)) return "k"; return "w"; }))) });

// ---------- fingerprint: nested oval arcs with offset gaps, no outline (a centre stem read as a podcast icon) ----------
save({ name: "fingerprint", tags: ["touch id", "biometric", "identity", "security"], category: "security", size: 16, colors: { a: "#6A4FD8" },
  base: paint((x, y) => { const d = Math.hypot(x - 7.5, (y - 7.5) * 0.82), a = (Math.atan2(y - 7.5, x - 7.5) * 180) / Math.PI;
    const arcs = [[1.4, 60, 120], [3.2, 20, 70], [5.0, 100, 150], [6.8, 60, 120]];
    for (const [r, g0, g1] of arcs) if (Math.abs(d - r) <= 0.5 && !(a >= g0 && a <= g1)) return "a"; return null; }) });

// ---------- user-circle (face) ----------
faced({ name: "user-circle", tags: ["profile", "account", "avatar", "me"], category: "people", size: 16,
  colors: { o: "#1E2A44", w: "#E6F4FF", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", a: "#3B82F6", e: "#1E2A44", p: "#FF9A7A" },
  base: shade(setCells(outline(paint((x, y) => { if (Math.hypot(x - 7.5, y - 7.5) > 6.3) return null; if (Math.hypot(x - 7.5, y - 6) <= 2.8) return "b";
    if (Math.hypot(x - 7.5, y - 15) <= 5.6) return "a"; return "w"; })), FACE_EYES(6, 9, 5), "e")) }, 3000);

// ---------- minus-circle / stop ----------
save({ name: "minus-circle", tags: ["remove", "subtract", "less"], category: "actions", size: 16, colors: { ...BLUE, k: "#FFFFFF" }, base: discWith(BLUE, cellsOf([[range(4, 11), [7, 8]]])) });
save({ name: "stop", tags: ["end", "halt", "media", "square"], category: "media", size: 16, colors: RED,
  base: shade(outline(paint((x, y) => (x >= 3 && x <= 12 && y >= 3 && y <= 12 ? "b" : null)))) });

// ---------- recycle: triangle of three chasing arrows ----------
{ const P = [[7.5, 1.5], [13.5, 12.5], [1.5, 12.5]];
  save({ name: "recycle", tags: ["reuse", "eco", "environment", "loop"], category: "actions", size: 16, colors: GREEN,
    base: shade(outline(paint((x, y) => { for (let i = 0; i < 3; i++) { const [ax, ay] = P[i], [bx, by] = P[(i + 1) % 3], L = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / L, uy = (by - ay) / L;
        const t = ((x - ax) * ux + (y - ay) * uy) / L, w = Math.abs(-(x - ax) * uy + (y - ay) * ux);
        if (t >= 0.08 && t <= 0.92 && !(t > 0.5 && t < 0.62) && w <= 0.8) return "b";
        if (t >= 0.38 && t <= 0.5 && w <= (0.5 - t) * L * 0.75 + 0.3) return "b"; } return null; }))) }); }

// ---------- undo / redo, forward / reply ----------
{ const undo = shade(outline(paint((x, y) => { if (x >= 2 && x <= 5 && Math.abs(y - 5) <= (x - 1.5)) return "b"; if (y === 5 && x >= 5 && x <= 10) return "b";
    if (x >= 10 && Math.abs(Math.hypot(x - 10, y - 9) - 4) <= 0.5) return "b"; if (y === 13 && x >= 6 && x <= 10) return "b"; return null; })));
  save({ name: "undo", tags: ["back", "revert", "history", "previous"], category: "arrows", size: 16, colors: BLUE, base: undo });
  save({ name: "redo", tags: ["forward", "repeat", "again", "next"], category: "arrows", size: 16, colors: BLUE, base: shade(flipX(undo)) });
  const fwd = shade(outline(paint((x, y) => { if (x >= 10 && x <= 13 && Math.abs(y - 5) <= (13.5 - x)) return "b"; if (y === 5 && x >= 6 && x <= 10) return "b";
    if (x <= 6 && y <= 9 && Math.abs(Math.hypot(x - 6, y - 9) - 4) <= 0.5) return "b"; if (x === 2 && y >= 9 && y <= 13) return "b"; return null; })));
  save({ name: "forward", tags: ["share", "send on", "mail forward"], category: "arrows", size: 16, colors: VIOLET, base: fwd });
  save({ name: "reply", tags: ["respond", "answer", "mail reply"], category: "arrows", size: 16, colors: VIOLET, base: shade(flipX(fwd)) }); }

// ---------- eject ----------
save({ name: "eject", tags: ["remove", "media", "unmount"], category: "media", size: 16, colors: BLUE,
  base: shade(over(outline(paint((x, y) => (y >= 2 && y <= 8 && Math.abs(x - 7.5) <= (y - 1) * 0.9 ? "b" : null))), outline(paint((x, y) => (y >= 11 && y <= 12 && x >= 2 && x <= 13 ? "b" : null))))) });

// ---------- album / disc ----------
{ const disc = outline(paint((x, y) => { const d = Math.hypot(x - 10, y - 8); return d <= 5.2 ? (d <= 1 ? "w" : "k") : null; }));
  const cover = outline(paint((x, y) => (x >= 1 && x <= 10 && y >= 3 && y <= 12 ? ((x === 5 || x === 6) && (y === 7 || y === 8) ? "k" : Math.hypot(x - 5.5, y - 7.5) <= 2.6 ? "w" : "b") : null)));
  save({ name: "album", tags: ["music", "record", "cover", "vinyl"], category: "media", size: 16, colors: { ...VIOLET, k: "#1F2937", w: "#FFC531" }, base: shade(over(disc, cover)) }); }
save({ name: "disc", tags: ["cd", "dvd", "media", "music"], category: "media", size: 16,
  colors: { o: "#1F2937", b: "#C9D2DF", h: "#FFFFFF", s: "#8796AD", a: "#FF9FB5" },
  base: shade(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.3 || d <= 1.0) return null; return d <= 2.4 ? "a" : "b"; }))) });

// ---------- images: two stacked photos ----------
{ const back = outline(paint((x, y) => (x >= 5 && x <= 14 && y >= 1 && y <= 9 ? "w" : null)));
  const front = outline(paint((x, y) => { if (x < 1 || x > 10 || y < 5 || y > 13) return null; if ((x === 7 || x === 8) && (y === 6 || y === 7)) return "k";
    const hill = y >= 13 - Math.max(0, 3 - Math.abs(x - 4)) || (y >= 12 && x >= 6); return hill ? "a" : "w"; }));
  save({ name: "images", tags: ["photos", "gallery", "album", "pictures"], category: "media", size: 16, colors: { o: "#13233F", w: "#CFE8FF", k: "#FFC531", a: "#34D399" }, base: over(back, front) }); }

// ---------- mic-off ----------
{ const m = readIcon("mic"); save({ name: "mic-off", tags: ["mute", "microphone off", "silent"], category: "media", size: 16, colors: m.colors, base: slashed(noFace(m.base)) }); }

// ---------- list-ordered: 3x5 digits ----------
{ const D = { 1: [".k.", "kk.", ".k.", "kkk"], 2: ["kk.", "..k", ".k.", "kkk"], 3: ["kkk", ".kk", "..k", "kkk"] };
  const g = parse(outline(paint((x, y) => ([2, 7, 12].includes(y) && x >= 6 && x <= 14 ? "b" : null))));
  [1, 2, 3].forEach((n, i) => D[n].forEach((r, dy) => [...r].forEach((c, dx) => { if (c === "k") g[1 + i * 5 + dy][1 + dx] = "a"; })));
  save({ name: "list-ordered", tags: ["numbered", "steps", "ordered", "ranking"], category: "interface", size: 16, colors: { ...VIOLET, a: "#FF9F1C" }, base: shade(rows(g)) }); }

// ---------- sidebar / layout / picture-in-picture ----------
{ const frame = (inner) => ["................", "................", ".oooooooooooooo.", ...Array(10).fill(0).map((_, i) => inner(i)), ".oooooooooooooo.", "................", "................"];
  save({ name: "sidebar", tags: ["panel", "navigation", "drawer", "layout"], category: "interface", size: 16, colors: { o: "#2B1F52", a: "#8C73F0", w: "#E6F4FF" }, base: frame(() => ".oaaaowwwwwwwwo.") });
  save({ name: "layout", tags: ["template", "page", "structure", "wireframe"], category: "interface", size: 16, colors: { o: "#13233F", a: "#3B82F6", b: "#9CC3FF", w: "#E6F4FF" },
    base: frame((i) => (i < 2 ? ".oaaaaaaaaaaaao." : i === 2 ? ".oooooooooooooo." : ".obbbbowwwwwwwo.")) });
  save({ name: "picture-in-picture", tags: ["pip", "video", "overlay", "window"], category: "interface", size: 16, colors: { o: "#13233F", a: "#3B82F6", w: "#E6F4FF" },
    base: frame((i) => (i === 4 || i === 8 ? ".owwwwwoooooooo." : i > 4 && i < 8 ? ".owwwwwoaaaaaoo." : ".owwwwwwwwwwwwo.")) }); }

// ======================= batch 12 (2026-12-20) =======================
// ---------- slash (ban sign) ----------
save({ name: "slash", tags: ["ban", "block", "forbidden", "disabled"], category: "interface", size: 16, colors: RED,
  base: shade(outline(paint((x, y) => (Math.abs(Math.hypot(x - 7.5, y - 7.5) - 5.3) <= 0.9 || (Math.hypot(x - 7.5, y - 7.5) <= 5.3 && Math.abs(x - y) <= 0.8) ? "b" : null)))) });

// ---------- infinity / copyright: 2px and 1px glyphs, no outline ----------
save({ name: "infinity", tags: ["loop", "forever", "unlimited", "endless"], category: "interface", size: 16, colors: { a: "#8C73F0", k: "#5B3FC4" },
  base: paint((x, y) => { const r1 = Math.hypot(x - 4.5, y - 7.5), r2 = Math.hypot(x - 10.5, y - 7.5); return (Math.abs(r1 - 2.6) <= 0.7 || Math.abs(r2 - 2.6) <= 0.7) ? (y > 7.5 ? "k" : "a") : null; }) });
save({ name: "copyright", tags: ["legal", "rights", "license", "c"], category: "interface", size: 16, colors: { a: "#7C889C", k: "#1F2937" },
  base: paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5), a = (Math.atan2(y - 7.5, x - 7.5) * 180) / Math.PI;
    if (Math.abs(d - 6.2) <= 0.5) return "a"; if (Math.abs(d - 2.8) <= 0.6 && !(a > -45 && a < 45)) return "k"; return null; }) });

// ---------- question-mark ----------
save({ name: "question-mark", tags: ["help", "unknown", "faq", "ask"], category: "status", size: 16, colors: BLUE,
  base: shade(outline(stroke(cellsOf([[range(5, 10), 2], [range(4, 11), 3], [[4, 5, 10, 11], 4], [[10, 11], 5], [range(9, 11), 6], [range(8, 10), 7], [range(7, 8), 8], [[7, 8], [12, 13]]])))) });

// ---------- monitor (face on the screen) ----------
faced({ name: "monitor", tags: ["screen", "desktop", "display", "computer"], category: "devices", size: 16,
  colors: { o: "#1F2937", w: "#CFE8FF", b: "#5B6B82", h: "#8796AD", s: "#3F4A5C", e: "#1F2937", p: "#FF9FB5" },
  base: shade([
    "................",
    ".oooooooooooooo.",
    ".owwwwwwwwwwwwo.",
    ".owwwwwwwwwwwwo.",
    ".owwwewwwwewwwo.",
    ".owwwewwwwewwwo.",
    ".owwpwwwwwwpwwo.",
    ".owwwwwwwwwwwwo.",
    ".owwwwwwwwwwwwo.",
    ".oooooooooooooo.",
    "......obbo......",
    "......obbo......",
    "....oobbbboo....",
    "...obbbbbbbbo...",
    "...oooooooooo...",
    "................",
  ]) }, 3300);

// ---------- battery-low / battery-charging ----------
{ const bat = readIcon("battery").base.map((r) => r.replace(/[ep]/g, "a"));
  save({ name: "battery-low", tags: ["power", "low", "charge", "energy"], category: "devices", size: 16, colors: { o: "#5A0F1E", a: "#FF3B5C", w: "#E6ECF5", k: "#7C889C" },
    base: bat.map((r) => [...r].map((c, x) => (c === "a" && x >= 4 ? "w" : c)).join("")) });
  save({ name: "battery-charging", tags: ["power", "charging", "energy", "plug"], category: "devices", size: 16, colors: { o: "#0F3A2E", a: "#34D399", w: "#FFFFFF", k: "#7C889C" },
    base: setCells(bat.map((r) => [...r].map((c, x) => (c === "w" && x >= 2 && x <= 12 ? "a" : c)).join("")), [[8, 4], [7, 5], [6, 6], [7, 6], [8, 6], [9, 6], [8, 7], [7, 8], [6, 9], [8, 5], [7, 7]], "w") }); }

// ---------- watch (face on the screen) ----------
faced({ name: "watch", tags: ["smartwatch", "wearable", "time", "fitness"], category: "devices", size: 16,
  colors: { o: "#1F2937", w: "#CFE8FF", a: "#8C73F0", e: "#1F2937", p: "#FF9FB5" },
  base: [
    ".....oooooo.....",
    ".....oaaaao.....",
    ".....oaaaao.....",
    "...oooooooooo...",
    "...owwwwwwwwo...",
    "...owwwwwwwwoo..",
    "...owwewwewwoao.",
    "...owwewwewwoao.",
    "...owpwwwwpwoo..",
    "...owwwwwwwwo...",
    "...owwwwwwwwo...",
    "...oooooooooo...",
    ".....oaaaao.....",
    ".....oaaaao.....",
    ".....oooooo.....",
    "................",
  ] }, 3100);

// ---------- handbag (face) ----------
faced({ name: "handbag", tags: ["purse", "fashion", "bag", "shopping"], category: "commerce", size: 16,
  colors: { o: "#3A0F52", b: "#B45CE8", h: "#DDB0F7", s: "#8E36C4", a: "#FFC531", e: "#3A0F52", p: "#FFD1E3" },
  base: shade([
    "................",
    "......oooo......",
    ".....o....o.....",
    "....o......o....",
    "...oooooooooo...",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    ".obbbebbbbebbbo.",
    ".obbbebbbbebbbo.",
    ".obbpbbaabbpbbo.",
    ".obbbbbbbbbbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
  ]) }, 3000);

// ---------- bank: wide roof, marble columns with dark gaps, stepped base (thin columns read as a trash can) ----------
save({ name: "bank", tags: ["finance", "money", "institution", "museum"], category: "commerce", size: 16, colors: { ...SILVER, k: "#3F4A5C" },
  base: shade([
    "................",
    ".......oo.......",
    ".....oobboo.....",
    "...oobbbbbboo...",
    ".oobbbbbbbbbboo.",
    "oooooooooooooooo",
    ".obbkbbkkbbkbbo.",
    ".obbkbbkkbbkbbo.",
    ".obbkbbkkbbkbbo.",
    ".obbkbbkkbbkbbo.",
    ".obbkbbkkbbkbbo.",
    ".oooooooooooooo.",
    "obbbbbbbbbbbbbbo",
    "oooooooooooooooo",
    "................",
    "................",
  ]) });

// ---------- rain (face): cloud lifted, drops underneath ----------
{ const c = readIcon("cloud");
  faced({ name: "rain", tags: ["weather", "rainy", "drops", "storm"], category: "nature", size: 16,
    colors: { ...c.colors, a: "#3B82F6" },
    base: setCells(shift(c.base, 0, -2), [[4, 11], [3, 12], [8, 11], [7, 12], [12, 11], [11, 12], [6, 13], [5, 14], [10, 13], [9, 14]], "a") }, 3300); }

// ---------- tornado: stacked 1px lines, no outline ----------
save({ name: "tornado", tags: ["storm", "wind", "weather", "twister"], category: "nature", size: 16, colors: { k: "#7C889C" },
  base: paint((x, y) => { const spans = { 2: [1, 14], 4: [3, 13], 6: [4, 11], 8: [5, 10], 10: [6, 9], 12: [6, 8], 14: [7, 8] }; const s = spans[y]; return s && x >= s[0] && x <= s[1] ? "k" : null; }) });

// ---------- tree (face) ----------
{ const t = outline(paint((x, y) => (Math.hypot(x - 7.5, y - 6) <= 5.3 ? "b" : x >= 6 && x <= 9 && y >= 11 && y <= 14 ? "a" : null)));
  faced({ name: "tree", tags: ["nature", "forest", "plant", "park"], category: "nature", size: 16, colors: { ...GREEN, a: "#8F5226", e: "#0F3A2E", p: "#FF9FB5" },
    base: shade(setCells(setCells(t, FACE_EYES(5, 10, 6), "e"), [[4, 8], [11, 8]], "p")) }, 3300); }

// ---------- contrast ----------
save({ name: "contrast", tags: ["theme", "dark mode", "light", "half"], category: "interface", size: 16, colors: { o: "#1F2937", w: "#FFFFFF", k: "#1F2937" },
  base: outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? (x <= 7 ? "w" : "k") : null))) });

// ---------- egg (face) ----------
{ const e = outline(paint((x, y) => { const rx = y >= 8.5 ? 4.8 : 4.8 - (8.5 - y) * 0.28; return ((x - 7.5) / rx) ** 2 + ((y - 8.5) / 6) ** 2 <= 1 ? "b" : null; }));
  faced({ name: "egg", tags: ["easter", "breakfast", "food", "start"], category: "nature", size: 16,
    colors: { o: "#3B1D14", b: "#FFF6E5", h: "#FFFFFF", s: "#F2C38B", e: "#3B1D14", p: "#FF9F8A" },
    base: shade(setCells(setCells(e, FACE_EYES(6, 9, 8), "e"), [[5, 10], [10, 10]], "p")) }, 3100); }

// ---------- feather ----------
save({ name: "feather", tags: ["write", "quill", "light", "author"], category: "nature", size: 16, colors: { o: "#13233F", b: "#E6F4FF", h: "#FFFFFF", s: "#9CC3FF" },
  base: setCells(shade(outline(paint((x, y) => { const u = (x - y) / Math.SQRT2, v = (x + y - 15) / Math.SQRT2; return (u / 6.4) ** 2 + (v / 2.9) ** 2 <= 1 ? "b" : null; }))),
    [[3, 12], [4, 11], [5, 10], [6, 9], [7, 8], [8, 7], [9, 6], [10, 5], [2, 13], [1, 14]], "o") });

// ---------- star-half: left half in accent, right half white ----------
{ const st = readIcon("star").base.map((r) => r.replace(/[ep]/g, "b"));
  save({ name: "star-half", tags: ["rating", "half", "review", "score"], category: "status", size: 16, colors: { o: "#5A3A00", a: "#FFC531", w: "#FFFFFF" },
    base: st.map((r) => [...r].map((c, x) => ("bhs".includes(c) ? (x <= 7 ? "a" : "w") : c)).join("")) }); }

// ---------- files: two sheets ----------
{ const back = outline(paint((x, y) => (x >= 6 && x <= 13 && y >= 1 && y <= 10 ? "w" : null)));
  const front = outline(setCells(paint((x, y) => (x >= 2 && x <= 9 && y >= 5 && y <= 14 ? "b" : null)), cellsOf([[range(4, 7), [7, 9, 11]]]), "k"));
  save({ name: "files", tags: ["documents", "pages", "copies", "papers"], category: "files", size: 16, colors: { o: "#1E2A44", w: "#E3E9F2", b: "#F4F7FB", k: "#A9B4C6" }, base: over(back, front) }); }

// ---------- folder-open (face) ----------
{ const back = outline(paint((x, y) => ((x >= 1 && x <= 5 && y === 3) || (x >= 1 && x <= 13 && y >= 4 && y <= 12) ? "a" : null)));
  const front = outline(paint((x, y) => (y >= 7 && y <= 12 && x >= 3 - (y - 7) * 0.4 && x <= 14 - (y - 7) * 0.4 ? "b" : null)));
  faced({ name: "folder-open", tags: ["directory", "open", "browse", "files"], category: "files", size: 16, colors: { ...YELLOW, a: "#F5A623" },
    base: shade(setCells(setCells(over(back, front), FACE_EYES(6, 10, 8), "e"), [[5, 10], [11, 10]], "p")) }, 3400); }

// ---------- note (sticky note, face) ----------
{ const n = outline(paint((x, y) => { if (x < 2 || x > 13 || y < 2 || y > 13) return null; if (x + y > 23) return null; return x + y >= 22 ? "a" : "b"; }));
  faced({ name: "note", tags: ["sticky", "memo", "reminder", "notes"], category: "files", size: 16, colors: { ...YELLOW, a: "#E09A00" },
    base: shade(setCells(setCells(n, FACE_EYES(5, 10, 6), "e"), [[4, 8], [11, 8]], "p")) }, 3200); }

// ======================= batch 13 (2026-12-20) =======================
const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };

// ---------- laptop (face on the screen) ----------
faced({ name: "laptop", tags: ["computer", "notebook", "macbook", "work"], category: "devices", size: 16,
  colors: { o: "#1F2937", w: "#CFE8FF", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C", k: "#7C889C", e: "#1F2937", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "..oooooooooooo..",
    "..owwwwwwwwwwo..",
    "..owwwwwwwwwwo..",
    "..owwewwwwewwo..",
    "..owwewwwwewwo..",
    "..owpwwwwwwpwo..",
    "..owwwwwwwwwwo..",
    "..oooooooooooo..",
    ".obbbbbbbbbbbbo.",
    "obbbbbbkkbbbbbbo",
    "oooooooooooooooo",
    "................",
    "................",
    "................",
  ]) }, 3200);

// ---------- paw: 2x2 toes spaced apart (round toes merged into a blob) ----------
save({ name: "paw", tags: ["pet", "dog", "cat", "animal"], category: "nature", size: 16, colors: { o: "#4A0F2A", b: "#FF9FB5", h: "#FFD1DC", s: "#F0789A" },
  base: shade(outline(setCells(paint((x, y) => (x >= 4 && x <= 11 && y >= 8 && y <= 13 && !([4, 11].includes(x) && [8, 13].includes(y)) ? "b" : null)),
    cellsOf([[[4, 5], [2, 3]], [[10, 11], [2, 3]], [[1, 2], [5, 6]], [[13, 14], [5, 6]]]), "b"))) });

// ---------- sparkles: outlined four-point stars with curved sides (thin crosses read as plus signs) ----------
save({ name: "sparkles", tags: ["ai", "magic", "new", "shine", "stars"], category: "status", size: 16, colors: YELLOW,
  base: shade(outline(paint((x, y) => { const star = (cx, cy, r) => Math.sqrt(Math.abs(x - cx)) + Math.sqrt(Math.abs(y - cy)) <= Math.sqrt(r) + 0.01;
    return star(5, 9, 4.5) || star(12, 3, 2.3) || star(12, 12, 1) ? "b" : null; }))) });

// ---------- presentation ----------
save({ name: "presentation", tags: ["slides", "board", "chart", "talk"], category: "files", size: 16, colors: { o: "#1F2937", w: "#FFFFFF", a: "#3B82F6" },
  base: setCells(setCells(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 2 && y <= 8 ? "w" : null))), cellsOf([[[11, 12], range(3, 7)], [[8, 9], range(5, 7)], [[5, 6], [6, 7]]]), "a"),
    [[7, 10], [8, 10], [6, 11], [9, 11], [5, 12], [10, 12], [4, 13], [11, 13]], "o") });

// ---------- gamepad ----------
save({ name: "gamepad", tags: ["game", "controller", "play", "console"], category: "objects", size: 16, colors: { ...VIOLET, k: "#2B1F52", a: "#FF3B5C" },
  base: setCells(setCells(shade(outline(paint((x, y) => ((x >= 2 && x <= 13 && y >= 5 && y <= 10) || Math.hypot(x - 3.5, y - 10) <= 2.4 || Math.hypot(x - 11.5, y - 10) <= 2.4 ? "b" : null)))),
    [[4, 7], [3, 7], [5, 7], [4, 6], [4, 8]], "k"), [[11, 6], [10, 7], [12, 7], [11, 8]], "a") });

// ---------- skull: the sockets are the drawing, always on ----------
save({ name: "skull", tags: ["danger", "death", "halloween", "pirate"], category: "objects", size: 16, colors: { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", k: "#1F2937" },
  base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 6.5) <= 5.5 || (x >= 4 && x <= 11 && y >= 10 && y <= 13) ? "b" : null)))),
    cellsOf([[[4, 5], [6, 7]], [[10, 11], [6, 7]], [[7, 8], 9], [[6, 9], 12]]), "k") });

// ---------- diamond (gem) ----------
save({ name: "diamond", tags: ["gem", "premium", "jewel", "value"], category: "objects", size: 16, colors: { o: "#13233F", b: "#7CC4FA", h: "#CFE8FF", s: "#3B82F6" },
  base: shade([
    "................",
    "................",
    "................",
    "....oooooooo....",
    "...ohhbbbbhho...",
    "..ohhhbbbbhhho..",
    ".oooooooooooooo.",
    "..obbbbbbbbbbo..",
    "...obbbbbbbbo...",
    "....obbbbbbo....",
    ".....obbbbo.....",
    "......obbo......",
    ".......oo.......",
    "................",
    "................",
    "................",
  ]).map((r, i) => (i === 4 || i === 5 ? r : r)) });

// ---------- hammer: straight T, metal head with a claw, wood handle (a rotated head read as an axe) ----------
save({ name: "hammer", tags: ["build", "tool", "construct", "fix"], category: "objects", size: 16, colors: { ...SILVER, a: "#C77D45" },
  base: shade(outline(paint((x, y) => { if (x >= 4 && x <= 12 && y >= 2 && y <= 5) return "b"; if ((x === 2 || x === 3) && y >= 4 && y <= 5) return "b"; if (x === 2 && y === 6) return "b";
    if ((x === 7 || x === 8) && y >= 6 && y <= 14) return "a"; return null; }))) });

// ---------- tools: wrench crossed with a screwdriver ----------
{ const w = readIcon("wrench");
  const sd = outline(paint((x, y) => (seg(x, y, 12.5, 12.5, 9.5, 9.5) <= 1.2 ? "a" : seg(x, y, 9, 9, 3, 3) <= 0.5 ? "w" : null)));
  save({ name: "tools", tags: ["settings", "repair", "build", "maintenance"], category: "objects", size: 16, colors: { ...w.colors, a: "#FF3B5C", w: "#E3E9F2" }, base: over(w.base, sd) }); }

// ---------- contacts (address book) ----------
save({ name: "contacts", tags: ["address book", "people", "phonebook", "directory"], category: "people", size: 16, colors: { ...BLUE, k: "#FFFFFF", a: "#FFC531" },
  base: setCells(shade(outline(paint((x, y) => { if (x >= 2 && x <= 12 && y >= 1 && y <= 14) { if (Math.hypot(x - 7, y - 6) <= 2) return "k"; if (y >= 10 && y <= 12 && Math.abs(x - 7) <= 3 - (y === 10 ? 1 : 0)) return "k"; return "b"; }
    if (x === 13 && [3, 4, 7, 8, 11, 12].includes(y)) return "a"; return null; }))), [], "k") });

// ---------- navigation ----------
save({ name: "navigation", tags: ["direction", "gps", "location", "arrow"], category: "maps", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => (inPoly([[13.5, 1.5], [1.5, 6.5], [7, 8.5], [9, 14]], x + 0.5, y + 0.5) ? "b" : null)))) });

// ---------- bed ----------
save({ name: "bed", tags: ["sleep", "hotel", "rest", "room"], category: "maps", size: 16, colors: { ...VIOLET, a: "#8F5226", w: "#FFFFFF" },
  base: shade(outline(paint((x, y) => { if ((x === 1 || x === 2) && y >= 3 && y <= 13) return "a"; if ((x === 13 || x === 14) && y >= 7 && y <= 13) return "a";
    if (x >= 3 && x <= 5 && y >= 6 && y <= 7) return "w"; if (x >= 3 && x <= 12 && y >= 8 && y <= 10) return "b"; return null; }))) });

// ---------- hospital ----------
save({ name: "hospital", tags: ["health", "medical", "clinic", "emergency"], category: "maps", size: 16, colors: { o: "#1F2937", w: "#FFFFFF", a: "#FF3B5C", k: "#3B82F6" },
  base: setCells(setCells(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 3 && y <= 14 ? "w" : null))), cellsOf([[[7, 8], range(5, 10)], [range(5, 10), [7, 8]]]), "a"), cellsOf([[[7, 8], [12, 13, 14]]]), "k") });

// ---------- backpack: no face (the pocket under a face reads as a screaming mouth) ----------
save({ name: "backpack", tags: ["school", "travel", "bag", "hiking"], category: "maps", size: 16,
  colors: { o: "#3B1D14", b: "#FF6B4A", h: "#FFC2B0", s: "#E0472A", a: "#FFC2B0" },
  base: shade([
    "................",
    "......oooo......",
    ".....o....o.....",
    "...oooooooooo...",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..obbbbbbbbbbo..",
    "..oboooooooobo..",
    "..oboaaaaaaobo..",
    "..oboaaaaaaobo..",
    "..oboooooooobo..",
    "..oooooooooooo..",
    "................",
    "................",
  ]) });

// ---------- alarm: clock hands, no face (two bells plus a face read as bear ears) ----------
save({ name: "alarm", tags: ["alarm clock", "wake up", "reminder", "time"], category: "time", size: 16, colors: { ...RED, w: "#FFFFFF", k: "#2A0A12" },
  base: shade(setCells(setCells(outline(paint((x, y) => { if (Math.hypot(x - 3, y - 3) <= 1.8 || Math.hypot(x - 12, y - 3) <= 1.8) return "b"; const d = Math.hypot(x - 7.5, y - 8.5); return d <= 5.3 ? (d > 4.1 ? "b" : "w") : null; })),
    [[4, 14], [11, 14]], "o"), [[7, 6], [7, 7], [7, 8], [8, 8], [9, 8]], "k")) });

// ---------- trending-down ----------
save({ name: "trending-down", tags: ["decrease", "loss", "chart", "decline"], category: "charts", size: 16, colors: RED, base: shade(flipY(readIcon("trending-up").base)) });

// ---------- file-plus ----------
save({ name: "file-plus", tags: ["new file", "add", "create", "document"], category: "files", size: 16, colors: { ...readIcon("file").colors, k: "#10B981" },
  base: setCells(noFace(readIcon("file").base), cellsOf([[[7, 8], range(6, 11)], [range(5, 10), [8, 9]]]), "k") });

// ======================= batch 14 (2026-12-20) =======================
// ---------- file-minus / calendar-plus / user-check / folder-check / cloud-off ----------
save({ name: "file-minus", tags: ["remove file", "delete", "document"], category: "files", size: 16, colors: { ...readIcon("file").colors, k: "#FF3B5C" },
  base: setCells(noFace(readIcon("file").base), cellsOf([[range(5, 10), [8, 9]]]), "k") });
{ const c = readIcon("calendar");
  save({ name: "calendar-plus", tags: ["add event", "new", "schedule", "booking"], category: "time", size: 16, colors: { ...c.colors, k: "#10B981" },
    base: setCells(noFace(c.base), cellsOf([[[7, 8], range(7, 12)], [range(5, 10), [9, 10]]]), "k") }); }
{ const badge = outline(setCells(rows(blank()), [[10, 11], [11, 12], [12, 11], [13, 10], [14, 9]], "k"));
  faced({ name: "user-check", tags: ["verified user", "approved", "friend", "follow"], category: "people", size: 16, colors: { ...USER, k: "#10B981" }, base: over(readIcon("user").base, badge) }, 3000); }
{ const f = readIcon("folder");
  save({ name: "folder-check", tags: ["done", "synced", "approved", "directory"], category: "files", size: 16, colors: { ...f.colors, k: "#FFFFFF" }, base: setCells(noFace(f.base), CHECK2, "k") }); }
{ const c = readIcon("cloud"); save({ name: "cloud-off", tags: ["offline", "no sync", "disconnected", "storage"], category: "actions", size: 16, colors: c.colors, base: slashed(noFace(c.base)) }); }

// ---------- history: ring with a gap and an arrowhead, clock hands inside ----------
save({ name: "history", tags: ["recent", "time", "undo", "past", "log"], category: "time", size: 16, colors: { ...BLUE, k: "#13233F" },
  base: setCells(shade(outline(paint((x, y) => { const d = Math.hypot(x - 8, y - 8), a = (Math.atan2(y - 8, x - 8) * 180) / Math.PI;
    if ([[1, 4], [2, 4], [3, 4], [2, 5], [2, 3]].some(([p, q]) => p === x && q === y)) return "b";
    return Math.abs(d - 5.6) <= 0.6 && !(a > -165 && a < -130) ? "b" : null; }))), [[8, 5], [8, 6], [8, 7], [8, 8], [9, 9], [10, 10]], "k") });

// ---------- dashboard: four tiles ----------
save({ name: "dashboard", tags: ["overview", "panels", "analytics", "home"], category: "interface", size: 16, colors: { ...BLUE, a: "#FF9F1C" },
  base: shade(outline(paint((x, y) => { const L = x >= 2 && x <= 5, R = x >= 10 && x <= 13;
    if ((L && y >= 2 && y <= 8) || (R && y >= 8 && y <= 13)) return "b"; if ((R && y >= 2 && y <= 4) || (L && y >= 12 && y <= 13)) return "a"; return null; }))) });

// ---------- gauge ----------
save({ name: "gauge", tags: ["speed", "performance", "meter", "dashboard"], category: "interface", size: 16, colors: { ...BLUE, k: "#13233F", a: "#FF3B5C" },
  base: setCells(shade(outline(paint((x, y) => (y <= 10 && Math.abs(Math.hypot(x - 7.5, y - 10) - 5.8) <= 0.9 ? "b" : null)))), [[7, 10], [8, 10], [8, 9], [9, 8], [10, 7], [11, 6]], "k") });

// ---------- backspace ----------
save({ name: "backspace", tags: ["delete", "erase", "keyboard", "remove"], category: "interface", size: 16, colors: { ...VIOLET, k: "#FFFFFF" },
  base: setCells(shade(outline(paint((x, y) => ((x >= 5 && x <= 14 && y >= 3 && y <= 12) || (x >= 1 && x <= 4 && Math.abs(y - 7.5) <= (x - 0.5) * 1.5) ? "b" : null)))),
    [[7, 5], [8, 6], [9, 7], [10, 8], [11, 9], [11, 5], [10, 6], [8, 8], [7, 9]].concat([[9, 7]]), "k") });

// ---------- columns ----------
save({ name: "columns", tags: ["layout", "split", "panels", "board"], category: "interface", size: 16, colors: { o: "#13233F", b: "#9CC3FF", h: "#CFE8FF", s: "#6FA6F0" },
  base: shade(["................", "................", ".oooooooooooooo.", ...Array(10).fill(".obbbbbobbbbbbo.".slice(0, 7) + "oo" + ".obbbbbobbbbbbo.".slice(9)), ".oooooooooooooo.", "................", "................"]) });

// ---------- translate: front card with an A, back card with a glyph ----------
{ const back = outline(setCells(paint((x, y) => (x >= 6 && x <= 14 && y >= 6 && y <= 14 ? "a" : null)), [[9, 9], [10, 9], [11, 9], [12, 9], [10, 8], [10, 10], [12, 10], [11, 11], [10, 12], [12, 12]], "w"));
  const front = outline(setCells(paint((x, y) => (x >= 1 && x <= 8 && y >= 1 && y <= 8 ? "b" : null)), [[4, 3], [3, 4], [5, 4], [3, 5], [4, 5], [5, 5], [3, 6], [5, 6]], "k"));
  save({ name: "translate", tags: ["language", "i18n", "localize", "multilingual"], category: "communication", size: 16, colors: { ...BLUE, a: "#FFC531", w: "#4A2A00", k: "#FFFFFF" }, base: shade(over(back, front)) }); }

// ---------- network ----------
save({ name: "network", tags: ["connections", "nodes", "lan", "topology"], category: "devices", size: 16, colors: { ...GREEN, k: "#0F3A2E" },
  base: shade(over(paint((x, y) => ((x === 7 || x === 8) && y >= 5 && y <= 8) || (y === 8 && x >= 3 && x <= 12) || ((x === 3 || x === 12) && y >= 8 && y <= 10) ? "k" : null),
    outline(paint((x, y) => ((x >= 6 && x <= 9 && y >= 1 && y <= 3) || (x >= 1 && x <= 4 && y >= 11 && y <= 13) || (x >= 11 && x <= 14 && y >= 11 && y <= 13) ? "b" : null))))) });

// ---------- scan ----------
save({ name: "scan", tags: ["qr", "camera", "capture", "focus"], category: "actions", size: 16, colors: { ...BLUE, a: "#FF3B5C" },
  base: shade(outline(setCells(stroke(cellsOf([[range(1, 4), 1], [1, range(1, 4)], [range(11, 14), 1], [14, range(1, 4)], [range(1, 4), 14], [1, range(11, 14)], [range(11, 14), 14], [14, range(11, 14)]])), cellsOf([[range(3, 12), 7]]), "a"))) });

// ---------- id-card (face in the photo) ----------
faced({ name: "id-card", tags: ["identity", "badge", "profile", "license"], category: "people", size: 16,
  colors: { o: "#13233F", b: "#9CC3FF", h: "#CFE8FF", s: "#6FA6F0", a: "#FFE38A", k: "#13233F", e: "#13233F", p: "#FF9FB5" },
  base: shade([
    "................",
    "................",
    "................",
    ".oooooooooooooo.",
    ".obbbbbbbbbbbbo.",
    ".obaaaaabbbbbbo.",
    ".obaaaaabkkkkbo.",
    ".obaeaeabbbbbbo.",
    ".obaeaeabkkkkbo.",
    ".obaaaaabbbbbbo.",
    ".obaaaaabkkbbbo.",
    ".obbbbbbbbbbbbo.",
    ".oooooooooooooo.",
    "................",
    "................",
    "................",
  ]) }, 3200);

// ---------- piggy-bank (face) ----------
{ const pig = outline(paint((x, y) => { if (((x - 7) / 5.5) ** 2 + ((y - 8.5) / 4.2) ** 2 <= 1) return "b"; if (x >= 12 && x <= 13 && y >= 7 && y <= 9) return "a";
    if ((x === 9 || x === 10) && (y === 3 || y === 4)) return "b"; if ((x === 4 || x === 5 || x === 9 || x === 10) && y === 13) return "b"; return null; }));
  faced({ name: "piggy-bank", tags: ["savings", "money", "budget", "finance"], category: "commerce", size: 16,
    colors: { o: "#4A0F2A", b: "#FF9FB5", h: "#FFD1DC", s: "#F0789A", a: "#F0789A", k: "#4A0F2A", e: "#4A0F2A", p: "#FF6F8F" },
    base: shade(setCells(setCells(setCells(pig, [[5, 5], [6, 5], [7, 5]], "k"), FACE_EYES(8, 10, 7), "e"), [[11, 10]], "p")) }, 3000); }

// ---------- braces { } and voicemail ----------
save({ name: "braces", tags: ["code", "json", "curly", "object"], category: "development", size: 16, colors: { a: "#8C73F0", k: "#5B3FC4" },
  base: (() => { const left = cellsOf([[range(3, 5), 2], [[2, 3], range(3, 6)], [[0, 1], [7, 8]], [[2, 3], range(9, 12)], [range(3, 5), 13]]); const g = parse(rows(blank()));
    for (const [x, y] of left) { g[y][x] = "a"; g[y][15 - x] = "k"; } return rows(g); })() });
save({ name: "voicemail", tags: ["voice message", "audio", "recording", "tape"], category: "communication", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => (Math.abs(Math.hypot(x - 4, y - 7.5) - 2.4) <= 0.5 || Math.abs(Math.hypot(x - 11, y - 7.5) - 2.4) <= 0.5 || (y === 10 && x >= 4 && x <= 11) ? "b" : null)))) });

// ======================= batch 15: vehicles (2026-12-20) =======================
/** wheels: dark 3x3 discs with a light hub, outlined, pasted over the body */
const wheels = (pts, r = 1.6) => outline(paint((x, y) => { for (const [cx, cy] of pts) { const d = Math.hypot(x - cx, y - cy); if (d <= r) return d < 0.5 ? "w" : "k"; } return null; }));
const vehicle = (body, wheelPts, extras = {}, r) => { let g = shade(outline(paint(body))); for (const [role, cells] of Object.entries(extras)) g = setCells(g, cells, role); return wheelPts.length ? over(g, wheels(wheelPts, r)) : g; };
const carBody = (x, y) => { if (y >= 8 && y <= 11 && x >= 1 && x <= 14 && !((x === 1 || x === 14) && y === 8)) return "b"; const half = y === 4 ? [5, 9] : y === 5 ? [4, 10] : y >= 6 && y <= 7 ? [3, 11] : null; return half && x >= half[0] && x <= half[1] ? "b" : null; };
const carWindows = cellsOf([[[5, 6], [5, 6, 7]], [[8, 9], [5, 6, 7]]]);
const VEH = { k: "#1F2937", w: "#CFE8FF" };

save({ name: "car", tags: ["auto", "drive", "vehicle", "transport"], category: "vehicles", size: 16, colors: { ...RED, ...VEH, a: "#FFC531" },
  base: vehicle(carBody, [[4, 12], [11, 12]], { w: carWindows, a: [[14, 9]] }) });
save({ name: "taxi", tags: ["cab", "ride", "uber", "transport"], category: "vehicles", size: 16, colors: { ...YELLOW, ...VEH, a: "#1F2937" },
  base: vehicle((x, y) => carBody(x, y) || (y === 3 && x >= 6 && x <= 8 ? "a" : null), [[4, 12], [11, 12]], { w: carWindows, a: [[2, 9], [4, 9], [6, 9], [8, 9], [10, 9], [12, 9]] }) });
save({ name: "police-car", tags: ["police", "cop", "emergency", "patrol"], category: "vehicles", size: 16, colors: { ...BLUE, ...VEH, a: "#FF3B5C", s: "#1D5FD1" },
  base: vehicle((x, y) => carBody(x, y) || (y === 3 && (x === 6 || x === 8) ? "a" : null), [[4, 12], [11, 12]], { w: [...carWindows, ...cellsOf([[range(2, 13), 9]])] }) });

const vanBody = (x, y) => (x >= 1 && x <= 14 && y >= 4 && y <= 11 && !(x === 14 && y === 4) ? "b" : null);
save({ name: "ambulance", tags: ["emergency", "hospital", "medical", "rescue"], category: "vehicles", size: 16, colors: { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", ...VEH, a: "#FF3B5C" },
  base: vehicle((x, y) => vanBody(x, y) || (y === 3 && (x === 3 || x === 4) ? "a" : null), [[4, 12], [11, 12]], { w: cellsOf([[range(11, 13), [5, 6]]]), a: cellsOf([[6, range(5, 9)], [range(4, 8), 7]]) }) });
save({ name: "van", tags: ["delivery", "minivan", "vehicle", "transport"], category: "vehicles", size: 16, colors: { ...ORANGE, ...VEH },
  base: vehicle(vanBody, [[4, 12], [11, 12]], { w: cellsOf([[range(2, 4), [5, 6]], [range(6, 8), [5, 6]], [range(11, 13), [5, 6]]]) }) });
save({ name: "truck", tags: ["delivery", "shipping", "cargo", "lorry"], category: "vehicles", size: 16, colors: { ...BLUE, ...VEH, a: "#FFC531" },
  base: vehicle((x, y) => (x >= 1 && x <= 9 && y >= 3 && y <= 11 ? "a" : x >= 10 && x <= 14 && y >= 6 && y <= 11 && !(x === 14 && y === 6) ? "b" : null), [[4, 12], [12, 12]], { w: cellsOf([[range(11, 13), [7, 8]]]) }) });
save({ name: "fire-truck", tags: ["fire", "emergency", "rescue", "firefighter"], category: "vehicles", size: 16, colors: { ...RED, ...VEH, a: "#FFC531" },
  base: vehicle((x, y) => (x >= 1 && x <= 14 && y >= 6 && y <= 11 && !(x === 14 && y === 6) ? "b" : x >= 11 && x <= 14 && y >= 4 && y <= 5 && !(x === 14 && y === 4) ? "b" : null), [[3, 12], [7, 12], [12, 12]],
    { a: [[2, 5], [4, 5], [6, 5], [8, 5], [2, 4], [4, 4], [6, 4], [8, 4], [3, 4], [5, 4], [7, 4]], w: cellsOf([[[12, 13], [5, 6]]]) }) });
save({ name: "bus", tags: ["transit", "school bus", "public transport", "commute"], category: "vehicles", size: 16, colors: { ...YELLOW, ...VEH, a: "#1F2937" },
  base: vehicle((x, y) => (x >= 1 && x <= 14 && y >= 3 && y <= 11 ? "b" : null), [[4, 12], [11, 12]], { w: cellsOf([[[2, 3, 5, 6, 8, 9], [5, 6]], [range(11, 13), [5, 6, 7]]]), a: cellsOf([[range(1, 14), 9]]) }) });
save({ name: "tram", tags: ["streetcar", "trolley", "transit", "city"], category: "vehicles", size: 16, colors: { ...RED, ...VEH },
  base: vehicle((x, y) => (x >= 1 && x <= 14 && y >= 4 && y <= 11 ? "b" : null), [[4, 12], [11, 12]], { w: cellsOf([[[2, 3, 5, 6, 9, 10, 12, 13], [6, 7]]]), o: [[6, 3], [7, 2], [8, 1], [9, 1], [10, 1], [8, 2]] }, 1.4) });
save({ name: "train", tags: ["railway", "locomotive", "steam", "travel"], category: "vehicles", size: 16, colors: { ...GREEN, ...VEH, a: "#FF3B5C" },
  base: vehicle((x, y) => { if (x >= 2 && x <= 9 && y >= 6 && y <= 10) return "b"; if (x >= 10 && x <= 13 && y >= 3 && y <= 10) return "a"; if ((x === 3 || x === 4) && y >= 3 && y <= 5) return "a"; if (x >= 1 && x <= 13 && y === 11) return "b"; return null; },
    [[4, 12], [8, 12], [12, 12]], { w: cellsOf([[[11, 12], [5, 6]]]) }, 1.4) });

// ---------- two-wheelers and small rides ----------
save({ name: "bike", tags: ["bicycle", "cycling", "ride", "sport"], category: "vehicles", size: 16, colors: { a: "#FF3B5C", k: "#1F2937" },
  base: paint((x, y) => { if (Math.abs(Math.hypot(x - 3.5, y - 10.5) - 2.8) <= 0.5 || Math.abs(Math.hypot(x - 11.5, y - 10.5) - 2.8) <= 0.5) return "k";
    if (seg(x, y, 3.5, 10.5, 7, 10.5) <= 0.5 || seg(x, y, 7, 10.5, 10, 6) <= 0.5 || seg(x, y, 10, 6, 5.5, 6) <= 0.5 || seg(x, y, 5.5, 6, 3.5, 10.5) <= 0.5 || seg(x, y, 10, 6, 11.5, 10.5) <= 0.5) return "a";
    if ((y === 4 && (x === 4 || x === 5 || x === 6)) || (x === 10 && y === 5) || (x === 11 && y === 4) || (x === 12 && y === 4)) return "k"; return null; }) });
save({ name: "motorcycle", tags: ["motorbike", "ride", "bike", "speed"], category: "vehicles", size: 16, colors: { ...RED, ...VEH, a: "#FFC531" },
  base: vehicle((x, y) => (x >= 5 && x <= 10 && y >= 7 && y <= 9 ? "b" : (x >= 4 && x <= 7 && y === 6) ? "b" : null), [[3, 11], [12, 11]], { k: [[11, 6], [12, 5], [12, 4], [13, 4]], a: [[11, 7]] }, 2.3) });
save({ name: "scooter", tags: ["kick scooter", "ride", "micro mobility"], category: "vehicles", size: 16, colors: { ...BLUE, ...VEH, a: "#A9B4C6" },
  base: over(shade(outline(paint((x, y) => ((y === 10 || y === 11) && x >= 2 && x <= 11 ? "b" : x === 11 && y >= 3 && y <= 9 ? "a" : y === 2 && x >= 9 && x <= 13 ? "a" : null)))), wheels([[3, 13], [12, 13]], 1.3)) });
save({ name: "skateboard", tags: ["skate", "board", "sport", "street"], category: "vehicles", size: 16, colors: { ...VIOLET, ...VEH, a: "#A9B4C6" },
  base: over(shade(outline(paint((x, y) => ((y === 9 || y === 10) && x >= 2 && x <= 13) || ((x === 1 || x === 14) && y === 8) ? "b" : y === 11 && ((x >= 3 && x <= 5) || (x >= 10 && x <= 12)) ? "a" : null))), outline(paint((x, y) => ([[4, 13], [11, 13]].some(([cx, cy]) => Math.hypot(x - cx, y - cy) <= 1.1) ? "k" : null)))) });
save({ name: "tractor", tags: ["farm", "agriculture", "field", "harvest"], category: "vehicles", size: 16, colors: { ...GREEN, ...VEH, a: "#FFC531" },
  base: over(setCells(shade(outline(paint((x, y) => (x >= 6 && x <= 14 && y >= 6 && y <= 10 ? "b" : x >= 3 && x <= 8 && y >= 2 && y <= 6 ? "b" : x === 11 && y >= 3 && y <= 5 ? "k" : null)))),
    cellsOf([[[4, 5, 6, 7], [3, 4]]]), "w"), outline(paint((x, y) => { const d1 = Math.hypot(x - 4.5, y - 10.5), d2 = Math.hypot(x - 12, y - 12.5); if (d1 <= 3.4) return d1 <= 1.1 ? "a" : "k"; if (d2 <= 1.9) return d2 < 0.6 ? "a" : "k"; return null; }))) });

// ---------- air and water ----------
save({ name: "plane", tags: ["airplane", "flight", "travel", "trip"], category: "vehicles", size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => { if ((x === 7 || x === 8) && y >= 1 && y <= 14) return "b"; if (y >= 6 && y <= 8 && Math.abs(x - 7.5) <= 6.5 - (y - 6) * 1.2 + (y - 6) * 0 && y - 6 <= (7.5 - Math.abs(x - 7.5)) * 0.6 + 0.5) return "b";
    if (y >= 12 && y <= 13 && Math.abs(x - 7.5) <= 3) return "b"; return null; }))) });
save({ name: "helicopter", tags: ["chopper", "flight", "rescue", "air"], category: "vehicles", size: 16, colors: { ...RED, ...VEH },
  base: setCells(setCells(shade(outline(paint((x, y) => (((x - 6.5) / 4.5) ** 2 + ((y - 8) / 3) ** 2 <= 1 ? "b" : x >= 10 && x <= 13 && y >= 7 && y <= 8 ? "b" : null)))),
    cellsOf([[range(8, 10), [6, 7]]]), "w"), [...cellsOf([[range(1, 12), 3], [6, 4], [14, range(5, 8)], [range(3, 10), 13]]), [4, 12], [9, 12]], "k") });
save({ name: "ship", tags: ["boat", "cruise", "cargo", "sea"], category: "vehicles", size: 16, colors: { ...RED, w: "#FFFFFF", a: "#FFC531", k: "#13233F" },
  base: setCells(shade(outline(paint((x, y) => { if (y >= 9 && y <= 12 && x >= 1 + (y - 9) && x <= 14 - (y - 9)) return "b"; if (x >= 3 && x <= 11 && y >= 6 && y <= 8) return "w"; if ((x === 8 || x === 9) && y >= 3 && y <= 5) return "a"; return null; }))),
    [[4, 7], [6, 7], [8, 7], [10, 7]], "k") });
save({ name: "sailboat", tags: ["boat", "sail", "sea", "yacht"], category: "vehicles", size: 16, colors: { o: "#13233F", b: "#C77D45", h: "#E8B07D", s: "#8F5226", w: "#FFFFFF", k: "#13233F" },
  base: setCells(shade(outline(paint((x, y) => { if (y >= 11 && y <= 13 && x >= 2 + (y - 11) && x <= 13 - (y - 11)) return "b"; if (x >= 8 && x <= 13 && y >= 2 && y <= 10 && x <= 8 + (y - 1) * 0.6) return "w";
    if (x >= 3 && x <= 6 && y >= 5 && y <= 10 && x >= 7 - (y - 4) * 0.6) return "w"; return x === 7 && y >= 1 && y <= 10 ? "k" : null; }))), [], "k") });
save({ name: "submarine", tags: ["sub", "underwater", "ocean", "navy"], category: "vehicles", size: 16, colors: { ...YELLOW, w: "#CFE8FF", k: "#1F2937" },
  base: setCells(setCells(shade(outline(paint((x, y) => ((((x - 7) / 6.4) ** 2 + ((y - 9.5) / 2.8) ** 2 <= 1) || (x >= 5 && x <= 8 && y >= 5 && y <= 7) ? "b" : null)))),
    [[7, 3], [7, 4], [8, 3], [14, 8], [15, 7], [14, 11], [15, 12], [14, 9], [14, 10]], "k"), [[3, 9], [6, 9], [9, 9]], "w") });

// ---------- faced: rocket, hot-air-balloon, ufo ----------
{ const r = outline(paint((x, y) => { if (x >= 5 && x <= 10 && y >= 4 && y <= 11) return "b"; if (y >= 1 && y <= 3 && Math.abs(x - 7.5) <= (y - 0.5) * 1.1) return "b";
    if ((x === 3 || x === 4 || x === 11 || x === 12) && y >= 9 && y <= 12 && (x === 4 || x === 11 || y >= 10)) return "a"; return null; }));
  faced({ name: "rocket", tags: ["launch", "startup", "space", "fast", "ship"], category: "vehicles", size: 16, colors: { o: "#1F2937", b: "#E6ECF5", h: "#FFFFFF", s: "#B9C6DE", a: "#FF3B5C", k: "#FF9F1C", e: "#1F2937", p: "#FF9FB5" },
    base: shade(setCells(setCells(setCells(r, [[7, 13], [8, 13], [7, 14]], "k"), FACE_EYES(6, 9, 6), "e"), [[5, 8], [10, 8]], "p")) }, 3000); }
{ const bl = outline(paint((x, y) => { if (Math.hypot(x - 7.5, y - 6) <= 5.5) return (x === 4 || x === 11) ? "a" : "b"; if (x >= 6 && x <= 9 && y >= 12 && y <= 14) return "k"; return null; }));
  faced({ name: "hot-air-balloon", tags: ["balloon", "travel", "adventure", "flight"], category: "vehicles", size: 16, colors: { ...RED, a: "#FFC531", k: "#8F5226", e: "#2A0A12", p: "#FFC2CF" },
    base: shade(setCells(setCells(setCells(bl, [[5, 11], [10, 11]], "o"), FACE_EYES(6, 9, 5), "e"), [[5, 7], [10, 7]], "p")) }, 3100); }
{ const u = outline(paint((x, y) => { if (y <= 7 && Math.hypot(x - 7.5, y - 7) <= 3.4) return "w"; if (((x - 7.5) / 7) ** 2 + ((y - 8.5) / 2.3) ** 2 <= 1) return "b"; return null; }));
  faced({ name: "ufo", tags: ["alien", "space", "saucer", "sci-fi"], category: "vehicles", size: 16, colors: { ...SILVER, w: "#B7F5C8", a: "#FFC531", e: "#1F2937", p: "#FF9FB5" },
    base: shade(setCells(setCells(u, [[3, 9], [6, 10], [9, 10], [12, 9]], "a"), FACE_EYES(6, 9, 5), "e")) }, 2900); }

// ======================= batch 16: characters, jobs (2026-12-20) =======================
// Chibi base: head rows 3-9, body rows 10-14. Skin is emoji yellow (no implied skin tone). Eyes are dark detail `k`
// and always on (a character with the face switched off would have a blank head); they still blink on idle.
const PERSON = [
  "................",
  "................",
  "................",
  "....oooooooo....",
  "...obbbbbbbbo...",
  "...obbbbbbbbo...",
  "...obbkbbkbbo...",
  "...obbkbbkbbo...",
  "...obbbbbbbbo...",
  "....obbbbbbo....",
  "...oooooooooo...",
  "..oaaaaaaaaaao..",
  ".oaaaaaaaaaaaao.",
  ".oaaaaaaaaaaaao.",
  ".oooooooooooooo.",
  "................",
];
const SKIN = { b: "#FFC531", h: "#FFF0A8", s: "#E09A00", k: "#3B2410", o: "#1F2937" };
const HAIR = { 3: "....oooooooo....", 4: "...okkkkkkkko...", 5: "...okbbbbbbko..." };
/** overlay rows onto a grid: spaces keep what is under them */
const lay = (rs, over) => rs.map((r, y) => (over[y] === undefined ? r : [...r].map((c, x) => (over[y][x] === " " || over[y][x] === undefined ? c : over[y][x])).join("")));
const character = (name, tags, category, colors, over, { eyes = [[6, 6], [9, 6]], cells = {}, shadeSkin = true } = {}) => {
  let g = lay(PERSON, over); for (const [role, cs] of Object.entries(cells)) g = setCells(g, cs, role); if (shadeSkin) g = shade(g);
  const blink = setCells(g, eyes, "b");
  save({ name, tags, category, size: 16, colors: { ...SKIN, ...colors }, base: g, frames: { blink: { rows: diffRows(g, blink) } }, animations: { idle: { seq: [["base", 3000 + (name.length % 7) * 100], BLINK] } } });
};
const J = "characters";

character("doctor", ["medical", "physician", "health", "hospital"], J, { w: "#FFFFFF", a: "#3B82F6" },
  { ...HAIR, 4: "...okkkwwkkko...", 11: "..owwwwaawwwwo..", 12: ".owwwwwaawwwwwo.", 13: ".owwwwwwwwwwwwo." });
character("nurse", ["medical", "care", "health", "hospital"], J, { w: "#FFFFFF", a: "#FF3B5C" },
  { 1: ".....oooooo.....", 2: "....owwaawwo....", 3: "...owwwaawwwo...", 4: "...okkkkkkkko...", 5: "...okbbbbbbko...", 11: "..owwwwaawwwwo..", 12: ".owwwwwwwwwwwwo.", 13: ".owwwwwwwwwwwwo." });
character("firefighter", ["fire", "rescue", "emergency", "hero"], J, { a: "#FF3B5C", w: "#FFC531" },
  { 1: ".....oooooo.....", 2: "....oaawwaao....", 3: "...oaaaaaaaao...", 4: ".oaaaaaaaaaaaao.", 5: ".ooobbbbbbbbooo.", 12: ".owwwwwwwwwwwwo." });
character("police-officer", ["police", "cop", "law", "security"], J, { a: "#1E3A8A", w: "#FFC531" },
  { 1: "....oooooooo....", 2: "...oaaaaaaaao...", 3: "...oaaawwaaao...", 4: "..okkkkkkkkkko..", 11: "..oaaaakkaaaao..", 12: ".oaawaakkaaaaao.", 13: ".oaaaaakkaaaaao." });
character("chef", ["cook", "kitchen", "food", "restaurant"], J, { w: "#FFFFFF", a: "#FF3B5C" },
  { 0: "....oooooooo....", 1: "...owwwwwwwwo...", 2: "..owwwwwwwwwwo..", 3: "...owwwwwwwwo...", 4: "...oooooooooo...", 11: "..owwwwaawwwwo..", 12: ".owwwkwwwwkwwwo.", 13: ".owwwkwwwwkwwwo." });
character("teacher", ["school", "education", "class", "professor"], J, { a: "#34D399", w: "#FFFFFF" },
  { 1: ".......oo.......", 2: "......okko......", 3: "....ookkkkoo....", 4: "...okkkkkkkko...", 5: "...okbbbbbbko...", 12: ".oaaaawwwwaaaao.", 13: ".oaaaawwwwaaaao." });
character("student", ["school", "learn", "kid", "class"], J, { a: "#FF3B5C", w: "#3B82F6" },
  { 2: "....oooooooo....", 3: "...oaaaaaaaao...", 4: "...oaaaaaaaaaaao", 5: "...okbbbbbbko...", 11: "..owwkwwwwkwwo..", 12: ".owwwkwwwwkwwwo.", 13: ".owwwwwwwwwwwwo." });
character("engineer", ["engineering", "build", "hard hat", "tech"], J, { w: "#FFFFFF", a: "#3B82F6" },
  { 1: ".....oooooo.....", 2: "....owwwwwwo....", 3: "...owwwwwwwwo...", 4: "..owwwwwwwwwwo..", 5: "..oobbbbbbbboo..", 11: "..oaaaakkaaaao..", 12: ".oaaaaakkaaaaao." });
character("construction-worker", ["builder", "construction", "worker", "site"], J, { a: "#FF7A1F", w: "#B6F24A" },
  { 1: ".....oooooo.....", 2: "....oaaaaaao....", 3: "...oaaaaaaaao...", 4: "..oaaaaaaaaaao..", 5: "..oobbbbbbbboo..", 11: "..owwwwwwwwwwo..", 12: ".ohhhhhhhhhhhho.", 13: ".owwwwwwwwwwwwo." });
character("farmer", ["farm", "agriculture", "harvest", "rural"], J, { a: "#C98A4B", w: "#3B82F6" },
  { 2: ".....oooooo.....", 3: "....oaaaaaao....", 4: ".ooaaaaaaaaaaoo.", 5: ".oooobbbbbbbooo.".slice(0, 16), 11: "..okkwwwwwwkko..", 12: ".okkwwwwwwwwkko.", 13: ".owwwwwwwwwwwwo." });
character("scientist", ["science", "lab", "research", "chemist"], J, { w: "#FFFFFF", a: "#3B82F6" },
  { 2: "...o.o.oo.o.o...", 3: "...owowwwwowo...", 4: "...owwwwwwwwo...", 5: "...oaaaaaaaao...", 11: "..owwwwaawwwwo..", 12: ".owwwwwaawwwwwo.", 13: ".owwwwwwwwwwwwo." });
character("pilot", ["aviation", "captain", "flight", "airline"], J, { a: "#1E3A8A", w: "#FFC531" },
  { 1: "....oooooooo....", 2: "...oaaaaaaaao...", 3: "...oaaawwaaao...", 4: "..okkkkkkkkkko..", 6: "...obkkkkkkkbo..".slice(0, 16), 7: "...obkkbbkkbbo..".slice(0, 16), 11: "..owaaaaaaaawo..", 12: ".oaaaaaaaaaaaao." }, { eyes: [] });
character("artist", ["art", "painter", "creative", "design"], J, { a: "#FF3B5C", w: "#FFFFFF" },
  { 1: "........o.......", 2: ".....oooooo.....", 3: "....oaaaaaaoo...", 4: "...oaaaaaaaaao..", 5: "...okbbbbbbko...", 11: "..owwwwwwwwwwo..", 12: ".owwawwwwwkwwwo.", 13: ".owwwwwawwwwwwo." });
character("developer", ["programmer", "coder", "engineer", "tech"], J, { a: "#8C73F0", w: "#FFFFFF" },
  { 2: "....oooooooo....", 3: "...okkkkkkkko...", 4: "..okkkkkkkkkko..", 5: "..okkbbbbbbkko..", 6: ".owwobkbbkbowwo.", 7: ".owwobkbbkbowwo.", 11: "..oaaaaaaaaaao..", 12: ".oaaawaaaawaaao.", 13: ".oaaaaaaaaaaaao." });
character("mail-carrier", ["postman", "delivery", "mail", "courier"], J, { a: "#3B82F6", w: "#FFFFFF" },
  { 1: "....oooooooo....", 2: "...oaaaaaaaao...", 3: "...oaaaaaaaaaao.", 4: "...okkkkkkkko...", 5: "...okbbbbbbko...", 11: "..okaaaaaaaaao..", 12: ".oaakaaaaawwwao.", 13: ".oaaaakaaawwwao." });
character("mechanic", ["repair", "garage", "car", "fix"], J, { a: "#FF3B5C", w: "#3B82F6" },
  { 2: "....oooooooo....", 3: "...oaaaaaaaao...", 4: ".oaaaaaaaaaao...", 5: "...okbbbbbbko...", 11: "..owwwwwwwwwwo..", 12: ".owkwwwwwwwwkwo.", 13: ".owwwwwwwwwwwwo." });
character("detective", ["investigate", "spy", "mystery", "search"], J, { a: "#7C889C", w: "#E0A96D" },
  { 1: ".....oooooo.....", 2: "....oaaaaaao....", 3: "....okkkkkko....", 4: ".ooaaaaaaaaaaoo.", 5: ".ooobbbbbbbbooo.", 11: "..oaawwwwwwaao..", 12: ".owwwwwwwwwwkkk.", 13: ".owwwwwwwwwwkok." });
character("gardener", ["garden", "plants", "landscaping", "green"], J, { a: "#34D399", w: "#C77D45" },
  { 2: ".....oooooo.....", 3: "....oaaaaaao....", 4: ".ooaaaaaaaaaaoo.", 5: ".ooobbbbbbbbooo.", 11: "..oaaaaaaaaaao..", 12: ".oaawwwwwwwwaao.", 13: ".oaawwwwwwwwaao." });
character("barista", ["coffee", "cafe", "drinks", "service"], J, { a: "#8F5226", w: "#FFFFFF" },
  { 2: "....oooooooo....", 3: "...okkkkkkkko...", 4: "...okkkkkkkko...", 5: "...okbbbbbbko...", 10: "...oooooooooooo.", 11: "..owaaaaaaaowwo.", 12: ".owwaaaaaaaowwo.", 13: ".owwaaaaaaaoooo." });

// astronaut: hand-drawn helmet (a painted ring came out dotted)
character("astronaut", ["space", "nasa", "explore", "moon"], J, { w: "#FFFFFF", a: "#FF3B5C" }, {
  0: "....oooooooo....",
  1: "...owwwwwwwwo...",
  2: "..owwwwwwwwwwo..",
  3: ".owwoooooooowwo.",
  4: ".owobbbbbbbbowo.",
  5: ".owobbbbbbbbowo.",
  6: ".owobbkbbkbbowo.",
  7: ".owobbkbbkbbowo.",
  8: ".owobbbbbbbbowo.",
  9: "..owoooooooowo..",
  10: "...owwwwwwwwo...",
  11: "..owwwwwwwwwwo..",
  12: ".owwwwwwaawwwwo.",
  13: ".owwwwwwwwwwwwo.",
});

// ======================= batch 17: heroes & fantasy (2026-12-20), all original designs =======================
character("caped-hero", ["superhero", "hero", "cape", "power"], J, { a: "#FF3B5C", w: "#3B82F6" },
  { ...HAIR, 10: "..oooooooooooo..", 11: ".oaowwwwwwwwoao.", 12: "oaaowwwbbwwwoaao", 13: "oaaowwwwwwwwoaao", 14: "oooooooooooooooo" });
character("masked-hero", ["superhero", "mask", "vigilante", "secret"], J, { a: "#10B981", w: "#FFC531", k: "#1F2937" },
  { ...HAIR, 6: "...oaakaakaao...", 7: "...oaakaakaao...", 13: ".owwwwwwwwwwwwo." }, { eyes: [] });
character("speedster", ["fast", "speed", "superhero", "lightning"], J, { a: "#FF3B5C", w: "#FFC531" },
  { 4: "..woaaaaaaaaow..", 5: "...oabbbbbbao...", 11: "..oaaaaawaaaao..", 12: ".oaaaaawwaaaaao.", 13: ".oaaaaaawaaaaao." });
character("ninja", ["stealth", "martial arts", "shadow", "warrior"], J, { k: "#1F2937", a: "#FF3B5C" },
  { 4: "...oaaaaaaaaoaa.", 5: "...okkkkkkkko.a.", 8: "...okkkkkkkko...", 9: "....okkkkkko....", 11: "..okkkkkkkkkko..", 12: ".okkkkaaaakkkko.", 13: ".okkkkkkkkkkkko." });
character("wizard", ["magic", "mage", "sorcerer", "fantasy"], J, { a: "#6A4FD8", w: "#FFFFFF" },
  { 0: ".......oo.......", 1: "......oaao......", 2: ".....oaawao.....", 3: "....oaaaaaao....", 4: "...oaawaaaaao...", 5: ".oaaaaaaaaaaaao.", 8: "...obwwwwwwbo...", 9: "....owwwwwwo....", 10: "...oowwwwwwoo...", 11: "..oaawwwwwwaao..", 12: ".oaaaawwwwaaaao." });
character("knight", ["armor", "medieval", "warrior", "shield"], J, { w: "#C9D2DF", a: "#FF3B5C", k: "#1F2937" },
  { 0: ".......oo.......", 1: "......oaao......", 2: ".....oaaaao.....", 3: "....oooooooo....", 4: "...owwwwwwwwo...", 5: "...owwwwwwwwo...", 6: "...owkbkkbkwo...", 7: "...owwwwwwwwo...", 8: "...owwwwwwwwo...", 9: "....owwwwwwo....",
    11: "..owwwwaawwwwo..", 12: ".owwwaaaaaawwwo.", 13: ".owwwwwaawwwwwo." }, { eyes: [] });
character("princess", ["royal", "crown", "fairy tale", "queen"], J, { a: "#FF7A1F", k: "#5A2E0E", w: "#FF9FB5" },
  { 1: "....o.o..o.o....", 2: "....oaoaaoao....", 3: "....oaaaaaao....", 4: "...okkkkkkkko...", 5: "..okbbbbbbbbko..", 6: "..okbbkbbkbbko..", 7: "..okbbkbbkbbko..", 8: "..okbbbbbbbbko..", 9: "..okkbbbbbbkko..",
    11: "..owwwwwwwwwwo..", 12: ".owwwwwwwwwwwwo.", 13: ".owwwwwwwwwwwwo." });
character("pirate", ["sea", "treasure", "captain", "adventure"], J, { a: "#FF3B5C", w: "#FFFFFF" },
  { 4: "...oaaaaaaaaoa..", 5: "...okbbbbbbaoaa.", 6: "...obkkbbkbbo...", 7: "...obkkbbkbbo...", 11: "..owwwwwwwwwwo..", 12: ".oaaaaaaaaaaaao.", 13: ".owwwwwwwwwwwwo." }, { eyes: [[9, 6]] });
character("viking", ["norse", "warrior", "helmet", "horns"], J, { w: "#C9D2DF", h: "#FFF0A8", a: "#FF7A1F" },
  { 1: ".oo..........oo.", 2: ".oho..oooo..oho.", 3: ".oho.owwwwo.oho.", 4: "..ooowwwwwwooo..", 5: "...owwwwwwwwo...", 8: "...oaabbbbaao...", 9: "....oaaaaaao....", 10: "...ooaaaaaaoo...",
    11: "..owwwwwwwwwwo..", 12: ".owwwwwwwwwwwwo.", 13: ".owwwwwwwwwwwwo." }, { shadeSkin: false });
character("alien", ["space", "extraterrestrial", "ufo", "martian"], J, { b: "#7DDB6B", h: "#B6F2A8", s: "#4CAF50", w: "#C9D2DF", a: "#FF3B5C", k: "#0F3A2E" },
  { 0: ".....a....a.....", 1: ".....o....o.....", 2: ".....o....o.....", 6: "...obkkbbkkbo...", 7: "...obkkbbkkbo...", 11: "..owwwwwwwwwwo..", 12: ".owwwwwwwwwwwwo.", 13: ".owwwwwwwwwwwwo." },
  { eyes: [[5, 6], [6, 6], [9, 6], [10, 6]] });
character("vampire", ["dracula", "halloween", "night", "fangs"], J, { b: "#C9C3E8", k: "#1F2937", a: "#FF3B5C", w: "#FFFFFF" },
  { 4: "...okkkkkkkko...", 5: "...okbbkkbbko...", 8: "...obkwkkwkbo...", 10: ".oaooooooooooao.", 11: ".oaokkkwwkkkoao.", 12: ".oakkkkwwkkkkao.", 13: ".oakkkkkkkkkkao." }, { shadeSkin: false });
character("zombie", ["undead", "halloween", "horror", "monster"], J, { b: "#8FBF6A", h: "#B6DB98", s: "#5E8F3E", k: "#1F2937", w: "#7CC4FA" },
  { 3: "....o.oooo.o....", 4: "...okkkkkkkko...", 5: "...okbbbbkbko...", 11: "..owwwwwwwwwwo..", 12: ".owwwwwwwwwwwwo.", 13: ".owwwowwwwowwwo." });
character("robot", ["bot", "ai", "machine", "android"], J, { w: "#C9D2DF", a: "#22D3EE", k: "#1F2937" },
  { 0: ".......aa.......", 1: ".......oo.......", 2: ".......oo.......", 3: "...oooooooooo...", 4: "...owwwwwwwwo...", 5: "...owaawwaawo...", 6: "..kowaawwaawok..", 7: "...owwwwwwwwo...", 8: "...owkkkkkkwo...", 9: "...oooooooooo...",
    11: "..owwwwwwwwwwo..", 12: ".owwwaawwwwwwwo.", 13: ".owwwwwwwwwwwwo." }, { eyes: [], shadeSkin: false });
{ const g = setCells(setCells(outline(paint((x, y) => { if (y < 2 || y > 13) return null; if (y <= 7) return Math.hypot(x - 7.5, y - 7.5) <= 5.6 ? "b" : null; if (x < 2 || x > 13) return null; if (y === 13) return x % 3 !== 1 ? "b" : null; return "b"; })),
    [[5, 6], [5, 7], [10, 6], [10, 7], [7, 9], [8, 9]], "k"), [], "k");
  const base = shade(g); const blink = setCells(base, [[5, 6], [10, 6]], "b");
  save({ name: "ghost", tags: ["boo", "halloween", "spooky", "spirit"], category: J, size: 16, colors: { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", k: "#1F2937" }, base,
    frames: { blink: { rows: diffRows(base, blink) } }, animations: { idle: { seq: [["base", 3200], BLINK] } } }); }

// ======================= batch 18: emoji (2026-12-20) =======================
// Yellow disc like smile; the face is the drawing, so features use always-on roles (k dark, a accent, w second accent).
const emojiDisc = (pal = YELLOW) => shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null))));
const emoji = (name, tags, colors, layers, { disc } = {}) => {
  let g = emojiDisc(); for (const [role, cells] of layers) g = setCells(g, cells, role);
  save({ name, tags, category: "emoji", size: 16, colors: { ...YELLOW, k: "#3A2200", ...colors }, base: disc ? disc(g) : g });
};
const SMILE = [[4, 9], [5, 10], [6, 11], [7, 11], [8, 11], [9, 11], [10, 10], [11, 9]];
const EYES = [[5, 5], [5, 6], [10, 5], [10, 6]];
emoji("happy", ["grin", "joy", "smile", "glad"], { a: "#FF3B5C", w: "#FF9A7A" },
  [["k", [...EYES, ...cellsOf([[range(4, 11), 9], [[4, 11], 10], [range(5, 10), 11]])]], ["a", cellsOf([[range(5, 10), 10]])], ["w", [[3, 7], [12, 7]]]]);
emoji("laugh", ["lol", "haha", "funny", "joy"], { a: "#FF3B5C", w: "#7CC4FA" },
  [["k", [[4, 6], [5, 5], [6, 6], [9, 6], [10, 5], [11, 6], ...cellsOf([[range(4, 11), 8], [[4, 11], [9, 10]], [range(5, 10), 11]])]], ["a", cellsOf([[range(5, 10), [9, 10]]])], ["w", [[2, 7], [2, 8], [13, 7], [13, 8]]]]);
emoji("heart-eyes", ["love", "crush", "adore", "smitten"], { a: "#FF3B5C" },
  [["a", [[4, 4], [6, 4], [4, 5], [5, 5], [6, 5], [5, 6], [9, 4], [11, 4], [9, 5], [10, 5], [11, 5], [10, 6]]], ["k", SMILE]]);
emoji("wink", ["flirt", "joke", "playful", "tease"], { a: "#FF3B5C" },
  [["k", [[4, 6], [5, 6], [6, 6], [10, 5], [10, 6], ...SMILE]], ["a", [[8, 12], [9, 12]]]]);
emoji("cool", ["sunglasses", "chill", "awesome", "confident"], { w: "#FFFFFF" },
  [["k", [...cellsOf([[range(3, 6), [5, 6]], [range(9, 12), [5, 6]], [[7, 8], 5]]), [6, 10], [7, 10], [8, 10], [9, 10], [10, 9]]], ["w", [[4, 5], [10, 5]]]]);
emoji("surprised", ["wow", "shock", "omg", "amazed"], { a: "#B91C3C" },
  [["k", [[5, 4], [5, 5], [5, 6], [10, 4], [10, 5], [10, 6], [7, 9], [8, 9], [6, 10], [9, 10], [6, 11], [9, 11], [7, 12], [8, 12]]], ["a", cellsOf([[[7, 8], [10, 11]]])]]);
emoji("sad", ["unhappy", "down", "upset", "frown"], {},
  [["k", [[4, 4], [5, 4], [10, 4], [11, 4], [5, 6], [5, 7], [10, 6], [10, 7], [5, 11], [6, 10], [7, 10], [8, 10], [9, 10], [10, 11]]]]);
emoji("cry", ["tears", "sob", "sad", "upset"], { a: "#3B82F6" },
  [["k", [[5, 6], [6, 6], [9, 6], [10, 6], [5, 11], [6, 10], [7, 10], [8, 10], [9, 10], [10, 11]]], ["a", [[5, 7], [5, 8], [5, 9], [10, 7], [10, 8], [10, 9], [4, 10], [11, 10]]]]);
emoji("angry", ["mad", "rage", "furious", "annoyed"], { b: "#FF6B4A", h: "#FFC2B0", s: "#E0472A", o: "#5A0F1E", k: "#3B0A0A" },
  [["k", [[4, 4], [5, 4], [6, 5], [11, 4], [10, 4], [9, 5], [5, 6], [5, 7], [10, 6], [10, 7], [6, 10], [7, 10], [8, 10], [9, 10], [5, 11], [10, 11]]]]);
emoji("sleepy", ["tired", "sleep", "zzz", "bored"], { a: "#3B82F6" },
  [["k", [[4, 6], [5, 6], [6, 6], [9, 6], [10, 6], [11, 6], [7, 10], [8, 10]]], ["a", [[11, 0], [12, 0], [13, 0], [12, 1], [11, 2], [12, 2], [13, 2]]]]);
emoji("thinking", ["hmm", "wonder", "consider", "idea"], { a: "#E09A00" },
  [["k", [[5, 4], [5, 5], [10, 4], [10, 5], [9, 2], [10, 2], [6, 10], [7, 10], [8, 10]]]],
  { disc: (g) => over(g, outline(setCells(rows(blank()), [[9, 12], [10, 12], [11, 12], [10, 13], [11, 13], [11, 11], [12, 11]], "a"))) });
{ const hat = outline(setCells(paint((x, y) => (y <= 4 && Math.abs(x - 7.5) <= (y + 1) * 0.75 ? "a" : null)), cellsOf([[range(6, 9), 2]]), "w"));
  emoji("party", ["celebrate", "birthday", "tada", "fun"], { a: "#8C73F0", w: "#FF3B5C" },
    [["k", [[4, 7], [5, 6], [6, 7], [9, 7], [10, 6], [11, 7], ...SMILE]]],
    { disc: (g) => setCells(setCells(over(g.map((r, y) => r), hat), [[1, 3], [14, 4], [1, 12], [14, 12]], "w"), [[2, 1], [13, 1], [0, 8], [15, 9]], "a") }); }

// ======================= batch 19: food & drink (2026-12-21) =======================
const food = (name, tags, colors, g, eyes, blush, ms = 3100) => faced({ name, tags, category: "food", size: 16, colors: { e: "#2A0A12", p: "#FF9FB5", ...colors }, base: shade(setCells(setCells(g, eyes, "e"), blush, "p")) }, ms);

food("pizza", ["slice", "food", "italian", "lunch"], { b: "#FFD166", h: "#FFF0A8", s: "#F2B13C", a: "#C77D45", w: "#FF3B5C", o: "#4A2A00" },
  setCells(outline(paint((x, y) => (y >= 2 && y <= 3 && x >= 1 && x <= 14 ? "a" : y >= 4 && y <= 13 && Math.abs(x - 7.5) <= (14 - y) * 0.6 ? "b" : null))), [[4, 5], [11, 5], [7, 11]], "w"),
  FACE_EYES(6, 9, 6), [[5, 8], [10, 8]]);
food("burger", ["hamburger", "fast food", "lunch", "meal"], { a: "#E0A96D", w: "#34D399", k: "#6B3A1E", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", o: "#3B1D14" },
  outline(paint((x, y) => { const span = { 2: [5, 10], 3: [3, 12], 4: [2, 13], 5: [2, 13], 6: [1, 14], 7: [2, 13], 8: [2, 13], 9: [2, 13], 10: [2, 13], 11: [2, 13], 12: [3, 12] }[y];
    if (!span || x < span[0] || x > span[1]) return null; return y <= 5 || y >= 10 ? "a" : y === 6 ? "w" : y <= 8 ? "k" : "b"; })),
  FACE_EYES(6, 9, 3), [[4, 5], [11, 5]]);
food("fries", ["french fries", "chips", "fast food", "snack"], { a: "#FF3B5C", b: "#FFC531", h: "#FFF0A8", s: "#E09A00", o: "#5A0F1E" },
  outline(paint((x, y) => { if (y >= 7 && y <= 14 && Math.abs(x - 7.5) <= 5.5 - (y - 7) * 0.25) return "a"; const top = { 3: 3, 5: 1, 7: 2, 9: 1, 11: 3, 4: 4, 6: 4, 8: 4, 10: 4 }[x]; return top !== undefined && y >= top && y <= 6 ? "b" : null; })),
  FACE_EYES(6, 9, 9), [[5, 11], [10, 11]]);
food("taco", ["mexican", "food", "lunch", "tuesday"], { b: "#FFD166", h: "#FFF0A8", s: "#F2B13C", w: "#34D399", a: "#FF3B5C", o: "#4A2A00" },
  outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 5.5); if (y >= 6 && d <= 7) return "b"; if (y >= 3 && y <= 5 && x >= 2 && x <= 13 && d <= 6.6) return x % 3 === 0 ? "a" : "w"; return null; })),
  FACE_EYES(6, 9, 8), [[5, 10], [10, 10]]);
save({ name: "donut", tags: ["doughnut", "dessert", "sweet", "snack"], category: "food", size: 16, colors: { b: "#E0A96D", h: "#F5D3A8", s: "#B97A3F", a: "#FF9FB5", w: "#7CC4FA", o: "#3B1D14" },
  base: shade(setCells(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.3 || d <= 1.8) return null; return d <= 5.6 && y <= 8 + (x % 3 === 0 ? 1 : 0) ? "a" : "b"; })), [[4, 4], [10, 3], [12, 6], [3, 7], [8, 2]], "w")) });
food("ice-cream", ["dessert", "cone", "sweet", "summer"], { b: "#FF9FB5", h: "#FFD1DC", s: "#F0789A", a: "#E0A96D", w: "#FF3B5C", o: "#4A0F2A", p: "#FF6F8F" },
  outline(paint((x, y) => { if ((x === 7 || x === 8) && y === 0) return "w"; if (Math.hypot(x - 7.5, y - 5.5) <= 4.6 || ((x === 4 || x === 10) && y === 10)) return "b"; if (y >= 10 && y <= 14 && Math.abs(x - 7.5) <= (14.5 - y) * 1.0) return "a"; return null; })),
  FACE_EYES(6, 9, 5), [[5, 7], [10, 7]]);
food("apple", ["fruit", "healthy", "food", "teacher"], { ...RED, a: "#34D399", k: "#6B3A1E", p: "#FFC2CF" },
  setCells(setCells(outline(paint((x, y) => (Math.hypot(x - 5.5, y - 9) <= 4.4 || Math.hypot(x - 9.5, y - 9) <= 4.4 ? "b" : null))), [[7, 3], [8, 2]], "k"), [[9, 2], [10, 1], [10, 2], [11, 1]], "a"),
  FACE_EYES(6, 9, 8), [[5, 10], [10, 10]]);
food("strawberry", ["fruit", "berry", "sweet", "summer"], { ...RED, a: "#34D399", w: "#FFE38A", p: "#FFC2CF" },
  setCells(outline(paint((x, y) => { if ([[5, 2], [6, 3], [7, 2], [8, 2], [9, 3], [10, 2], [7, 3], [8, 3]].some(([a, c]) => a === x && c === y)) return "a";
    if (y < 4 || y > 14) return null; if (y === 4 && (x < 4 || x > 11)) return null; return Math.abs(x - 7.5) <= 6 - Math.max(0, y - 7) * 0.8 ? "b" : null; })), [[4, 5], [11, 5], [3, 7], [12, 7], [5, 11], [10, 11], [7, 12]], "w"),
  FACE_EYES(6, 9, 7), [[5, 9], [10, 9]]);
food("watermelon", ["fruit", "summer", "slice", "juicy"], { b: "#FF5A6E", h: "#FFB3C1", s: "#D61F45", a: "#10B981", w: "#B6F2A8", k: "#1F2937", o: "#0F3A2E", p: "#FFC2CF" },
  setCells(outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 3); if (y < 3 || d > 7) return null; return d > 6.2 ? "a" : d > 5.4 ? "w" : "b"; })), [], "k"),
  FACE_EYES(6, 9, 4), [[5, 6], [10, 6]]);
food("avocado", ["guacamole", "healthy", "fruit", "green"], { a: "#3E7B27", w: "#C5E99B", b: "#B5651D", h: "#D9924F", s: "#8A4A14", o: "#1F3A0E" },
  outline(paint((x, y) => { const rx = (s) => (y >= 8 ? 5.5 : 5.5 - (8 - y) * 0.45) * s; const inside = (s) => ((x - 7.5) / rx(s)) ** 2 + ((y - 8) / (6.5 * s)) ** 2 <= 1;
    if (Math.hypot(x - 7.5, y - 9.5) <= 2.7) return "b"; if (inside(0.75)) return "w"; if (inside(1)) return "a"; return null; })),
  FACE_EYES(6, 9, 9), []);
food("tea", ["cup", "drink", "hot", "break"], { o: "#0F3A2E", b: "#34D399", h: "#A7F3D0", s: "#10B981", a: "#C97C2E", w: "#C9D2DF", p: "#FFD1C2" },
  readIcon("coffee").base.map((r) => r.replace(/[ep]/g, "b")), [[4, 7], [4, 8], [9, 7], [9, 8]], [[3, 9], [10, 9]]);
food("popcorn", ["movie", "snack", "cinema", "corn"], { a: "#FF3B5C", w: "#FFFFFF", b: "#FFF6E5", h: "#FFFFFF", s: "#F2C38B", o: "#5A0F1E" },
  outline(paint((x, y) => { if (y >= 7 && y <= 14 && Math.abs(x - 7.5) <= 5.5 - (y - 7) * 0.25) return Math.floor((x + 1) / 2) % 2 ? "a" : "w";
    return [[4, 5], [7, 3], [10, 4], [12, 6], [6, 6], [9, 6], [3, 7]].some(([cx, cy]) => Math.hypot(x - cx, y - cy) <= 1.6) ? "b" : null; })),
  FACE_EYES(6, 9, 9), [[5, 11], [10, 11]]);
{ const ban = outline(paint((x, y) => { const t = [[2, 2], [3, 8], [7, 12], [12, 12], [14, 9]]; let d = 9;
    for (let i = 0; i < t.length - 1; i++) d = Math.min(d, seg(x, y, t[i][0], t[i][1], t[i + 1][0], t[i + 1][1]));
    if ((x === 2 && y <= 2) || (x === 14 && y === 9)) return d <= 0.6 ? "k" : null; return d <= 1.7 ? "b" : null; }));
  food("banana", ["fruit", "yellow", "snack", "potassium"], { ...YELLOW, k: "#6B3A1E" }, ban, [[6, 10], [6, 11], [9, 11], [9, 12]], []); }

// ======================= batch 20: animals (2026-12-21) =======================
// Eyes are part of the drawing (k) and blink on idle, like the characters.
const creature = (name, tags, colors, g, eyes = [], lid = "b") => {
  const base = shade(g);
  if (!eyes.length) return save({ name, tags, category: "animals", size: 16, colors, base });
  const blink = setCells(base, eyes, lid);
  save({ name, tags, category: "animals", size: 16, colors, base, frames: { blink: { rows: diffRows(base, blink) } }, animations: { idle: { seq: [["base", 2900 + (name.length % 5) * 150], BLINK] } } });
};
const ell = (x, y, cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const E2 = (x1, x2, y) => [[x1, y], [x1, y + 1], [x2, y], [x2, y + 1]];

creature("cat", ["kitten", "pet", "meow", "animal"], { o: "#4A2A00", b: "#FF9F1C", h: "#FFD59A", s: "#E07B00", a: "#FF9FB5", k: "#3B1D14" },
  setCells(setCells(outline(paint((x, y) => { if (inPoly([[1.5, 1.5], [1.5, 7], [6.5, 5.5]], x + 0.5, y + 0.5) || inPoly([[14.5, 1.5], [14.5, 7], [9.5, 5.5]], x + 0.5, y + 0.5)) return (x === 2 || x === 13) && y >= 3 && y <= 5 ? "a" : "b";
    return ell(x, y, 7.5, 9.5, 6.2, 4.8) ? "b" : null; })), E2(5, 10, 8), "k"), [[7, 10], [8, 10]], "a"), [[5, 8], [10, 8]]);
creature("dog", ["puppy", "pet", "woof", "animal"], { o: "#3B1D14", b: "#E0A96D", h: "#F5D3A8", s: "#B97A3F", a: "#8F5226", w: "#FFF6E5", k: "#2E1608" },
  setCells(setCells(over(outline(paint((x, y) => (ell(x, y, 2.5, 7.5, 1.9, 3.8) || ell(x, y, 12.5, 7.5, 1.9, 3.8) ? "a" : null))),
    outline(paint((x, y) => (ell(x, y, 7.5, 11, 2.8, 2) ? "w" : ell(x, y, 7.5, 8.5, 5, 5.2) ? "b" : null)))), E2(5, 10, 7), "k"), [[7, 10], [8, 10]], "k"), [[5, 7], [10, 7]]);
creature("bear", ["teddy", "grizzly", "wild", "animal"], { o: "#2E1608", b: "#B5651D", h: "#D9924F", s: "#8A4A14", a: "#8A4A14", w: "#E0A96D", k: "#2E1608" },
  setCells(setCells(outline(paint((x, y) => { for (const cx of [3, 12]) { const d = Math.hypot(x - cx, y - 4); if (d <= 2.3) return d <= 1 ? "a" : "b"; }
    if (ell(x, y, 7.5, 11, 2.6, 1.8)) return "w"; return Math.hypot(x - 7.5, y - 9) <= 5.6 ? "b" : null; })), E2(5, 10, 7), "k"), [[7, 10], [8, 10]], "k"), [[5, 7], [10, 7]]);
creature("panda", ["bamboo", "cute", "bear", "animal"], { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", k: "#1F2937", w: "#FFFFFF" },
  setCells(setCells(outline(paint((x, y) => { if (Math.hypot(x - 3, y - 4) <= 2.1 || Math.hypot(x - 12, y - 4) <= 2.1) return "k"; if (ell(x, y, 5, 8.5, 1.4, 1.8) || ell(x, y, 10, 8.5, 1.4, 1.8)) return "k";
    return Math.hypot(x - 7.5, y - 9) <= 5.8 ? "b" : null; })), [[5, 8], [10, 8]], "w"), [[7, 11], [8, 11]], "k"), [[5, 8], [10, 8]], "k");
creature("fox", ["clever", "wild", "orange", "animal"], { o: "#3B1D14", b: "#FF7A1F", h: "#FFB07A", s: "#D9541A", w: "#FFFFFF", a: "#3B1D14", k: "#2E1608" },
  setCells(setCells(outline(paint((x, y) => { if (inPoly([[1.5, 0.5], [2, 6], [6.5, 4.5]], x + 0.5, y + 0.5) || inPoly([[14.5, 0.5], [14, 6], [9.5, 4.5]], x + 0.5, y + 0.5)) return (x === 2 || x === 13) && y >= 2 && y <= 4 ? "a" : "b";
    if (y < 4 || y > 13 || Math.abs(x - 7.5) > 6.3 - Math.max(0, y - 8) * 1.15) return null; return y >= 9 && Math.abs(x - 7.5) >= 2 ? "w" : "b"; })), E2(5, 10, 7), "k"), [[7, 12], [8, 12]], "k"), [[5, 7], [10, 7]]);
creature("rabbit", ["bunny", "easter", "pet", "animal"], { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", a: "#FF9FB5", k: "#1F2937" },
  setCells(setCells(outline(paint((x, y) => { if (ell(x, y, 5, 4, 1.4, 3.7) || ell(x, y, 10, 4, 1.4, 3.7)) return (x === 5 || x === 10) && y >= 2 && y <= 6 ? "a" : "b";
    return Math.hypot(x - 7.5, y - 10.5) <= 4.6 ? "b" : null; })), E2(5, 10, 9), "k"), [[7, 11], [8, 11]], "a"), [[5, 9], [10, 9]]);
creature("frog", ["toad", "pond", "green", "animal"], { o: "#0F3A2E", b: "#7DDB6B", h: "#B6F2A8", s: "#4CAF50", w: "#FFFFFF", k: "#0F3A2E", a: "#FF9FB5" },
  setCells(setCells(setCells(outline(paint((x, y) => { for (const cx of [4, 11]) { const d = Math.hypot(x - cx, y - 5); if (d <= 2.5) return d <= 1.5 ? "w" : "b"; } return ell(x, y, 7.5, 10, 6.6, 4) ? "b" : null; })),
    [[4, 5], [11, 5]], "k"), [[4, 11], [5, 12], [6, 12], [7, 12], [8, 12], [9, 12], [10, 12], [11, 11]], "k"), [[3, 10], [12, 10]], "a"));
creature("duck", ["duckling", "bird", "pond", "animal"], { ...YELLOW, a: "#FF7A1F", k: "#3A2200" },
  setCells(setCells(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 6) <= 4.3 || ell(x, y, 7.5, 11.5, 5.6, 3.2) ? "b" : null))), cellsOf([[range(6, 9), [7, 8]]]), "a"), E2(5, 10, 4), "k"), [[5, 4], [10, 4]]);
creature("penguin", ["bird", "cold", "arctic", "animal"], { o: "#111827", b: "#2B3A55", h: "#4B5F80", s: "#1B263A", w: "#FFFFFF", k: "#111827", a: "#FF9F1C" },
  setCells(setCells(setCells(outline(paint((x, y) => { if ((x === 5 || x === 6 || x === 9 || x === 10) && y === 15) return "a"; if (!ell(x, y, 7.5, 8.5, 5.2, 6.4)) return null; return ell(x, y, 7.5, 7.5, 3.4, 2.6) || ell(x, y, 7.5, 11, 3, 2.8) ? "w" : "b"; })),
    E2(6, 9, 6), "k"), [[7, 9], [8, 9]], "a"), [], "a"), [[6, 6], [9, 6]], "w");
creature("owl", ["bird", "night", "wise", "animal"], { o: "#2E1608", b: "#B5651D", h: "#D9924F", s: "#8A4A14", w: "#FFF6E5", k: "#2E1608", a: "#FF9F1C" },
  setCells(setCells(outline(paint((x, y) => { if (inPoly([[2, 1], [2.5, 5], [5.5, 3.5]], x + 0.5, y + 0.5) || inPoly([[14, 1], [13.5, 5], [10.5, 3.5]], x + 0.5, y + 0.5)) return "b";
    if (Math.hypot(x - 5, y - 7) <= 2.1 || Math.hypot(x - 10, y - 7) <= 2.1) return "w"; return ell(x, y, 7.5, 9, 5.6, 5.8) ? "b" : null; })), [[5, 7], [10, 7]], "k"), [[7, 9], [8, 9], [7, 10], [8, 10]], "a"), [[5, 7], [10, 7]], "w");
creature("bird", ["tweet", "fly", "blue", "animal"], { o: "#13233F", b: "#3B82F6", h: "#9CC3FF", s: "#1D5FD1", a: "#1D5FD1", w: "#FF9F1C", k: "#13233F" },
  setCells(setCells(outline(paint((x, y) => { if (inPoly([[12.5, 6.5], [15, 8], [12.5, 9]], x + 0.5, y + 0.5)) return "w"; if (inPoly([[0.5, 4.5], [4, 8], [0.5, 9]], x + 0.5, y + 0.5)) return "b";
    if (ell(x, y, 6.5, 9.5, 3, 2)) return "a"; return ell(x, y, 7.5, 8.5, 5.2, 4.2) ? "b" : null; })), [[10, 7]], "k"), [[6, 13], [8, 13]], "k"), [[10, 7]]);
creature("fish", ["sea", "ocean", "seafood", "animal"], { o: "#4A2A00", b: "#FF9F1C", h: "#FFD59A", s: "#E07B00", a: "#E07B00", w: "#FFFFFF", k: "#1F2937" },
  setCells(setCells(outline(paint((x, y) => { if (inPoly([[0.5, 3.5], [4, 8], [0.5, 12.5]], x + 0.5, y + 0.5)) return "a"; if (y >= 2 && y <= 4 && x >= 6 && x <= 9 && y >= 6 - (x - 5) * 0.6) return "a";
    return ell(x, y, 8, 8, 5.6, 4.2) ? "b" : null; })), [[11, 7]], "k"), [[6, 6], [6, 9]], "w"), [[11, 7]]);
creature("bee", ["honey", "insect", "buzz", "animal"], { ...YELLOW, k: "#1F2937", w: "#CFE8FF", o: "#3A2200" },
  setCells(over(outline(paint((x, y) => (Math.hypot(x - 2.8, y - 5) <= 2.3 || Math.hypot(x - 12.2, y - 5) <= 2.3 ? "w" : null))),
    outline(setCells(paint((x, y) => (Math.hypot(x - 7.5, y - 9) <= 5 ? ((y === 11 || y === 13) ? "k" : "b") : null)), [[5, 2], [6, 3], [10, 2], [9, 3]], "k"))), E2(6, 9, 7), "k"), [[6, 7], [9, 7]]);
creature("butterfly", ["insect", "spring", "wings", "animal"], { o: "#2B1F52", b: "#8C73F0", h: "#C9B8FF", s: "#6A4FD8", a: "#FF6FA8", w: "#FFFFFF", k: "#1F2937" },
  setCells(setCells(over(over(outline(paint((x, y) => (Math.hypot(x - 4.5, y - 11.5) <= 2.4 || Math.hypot(x - 10.5, y - 11.5) <= 2.4 ? "a" : null))),
    outline(paint((x, y) => (Math.hypot(x - 4, y - 5) <= 3.3 || Math.hypot(x - 11, y - 5) <= 3.3 ? "b" : null)))), paint((x, y) => ((x === 7 || x === 8) && y >= 3 && y <= 13 ? "k" : null))),
    [[6, 1], [5, 0], [9, 1], [10, 0]], "k"), [[4, 4], [11, 4]], "w"));
creature("snail", ["slow", "garden", "shell", "animal"], { o: "#3B1D14", b: "#C5E99B", h: "#E6F7CF", s: "#8FBF6A", a: "#C98A4B", k: "#3B1D14" },
  setCells(outline(paint((x, y) => { if (Math.hypot(x - 6, y - 7.5) <= 4.6) return Math.abs(Math.hypot(x - 6.5, y - 7.5) - 2.2) <= 0.55 || (x === 6 && y === 7) ? "k" : "a";
    if (y >= 11 && y <= 13 && x >= 1 && x <= 14) return "b"; if (x >= 12 && x <= 14 && y >= 8 && y <= 12) return "b"; if ((x === 12 || x === 14) && (y === 6 || y === 7)) return "k"; return null; })), [[12, 5], [14, 5]], "k"), []);
creature("turtle", ["slow", "shell", "sea", "animal"], { o: "#0F3A2E", a: "#10B981", w: "#B6F2A8", b: "#B6DB98", h: "#E6F7CF", s: "#8FBF6A", k: "#0F3A2E" },
  setCells(outline(paint((x, y) => { if (Math.hypot(x - 13, y - 8) <= 1.9) return "b"; if (y <= 9 && Math.hypot(x - 7, y - 9.5) <= 5.2) return [[5, 6], [8, 5], [6, 8], [9, 8]].some(([a, c]) => a === x && c === y) ? "w" : "a";
    if (y === 10 && x >= 2 && x <= 12) return "w"; if ((x === 4 || x === 9) && (y === 11 || y === 12)) return "b"; if (x === 1 && y === 10) return "b"; return null; })), [[13, 7]], "k"), [[13, 7]]);
creature("whale", ["ocean", "sea", "big", "animal"], { o: "#13233F", b: "#3B82F6", h: "#9CC3FF", s: "#1D5FD1", w: "#CFE8FF", a: "#7CC4FA", k: "#13233F" },
  setCells(setCells(outline(paint((x, y) => { if (inPoly([[0.5, 3.5], [4.5, 8.5], [0.5, 10]], x + 0.5, y + 0.5)) return "b"; if (!ell(x, y, 8.5, 9.5, 6.4, 4.2)) return null; return y >= 11 ? "w" : "b"; })),
    [[10, 3], [11, 2], [12, 3], [11, 1], [9, 2], [13, 2]], "a"), [[12, 8]], "k"), [[12, 8]]);
creature("unicorn", ["magic", "fantasy", "horse", "rainbow"], { o: "#2B1F52", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", a: "#FFC531", w: "#FF6FA8", k: "#1F2937" },
  setCells(outline(paint((x, y) => { if (seg(x, y, 8.5, 5, 11, 1) <= 0.8) return "a"; if (ell(x, y, 4, 8, 2.2, 4.8)) return "w"; if (ell(x, y, 7, 9, 4.5, 4.2) || (x >= 10 && x <= 13 && y >= 9 && y <= 12 && !(x === 13 && (y === 9 || y === 12)))) return "b"; return null; })),
    [[9, 8], [12, 11]], "k"), [[9, 8]]);
creature("dragon", ["fantasy", "fire", "monster", "myth"], { o: "#2B1F52", b: "#8C73F0", h: "#C9B8FF", s: "#6A4FD8", a: "#FFC531", w: "#B9A6F7", k: "#2B1F52" },
  setCells(setCells(over(outline(paint((x, y) => (inPoly([[0, 3], [4.5, 7], [1.5, 11]], x + 0.5, y + 0.5) || inPoly([[16, 3], [11.5, 7], [14.5, 11]], x + 0.5, y + 0.5) ? "w" : null))),
    outline(paint((x, y) => { if (inPoly([[3, 0.5], [4, 5], [6, 3.5]], x + 0.5, y + 0.5) || inPoly([[13, 0.5], [12, 5], [10, 3.5]], x + 0.5, y + 0.5)) return "a"; return Math.hypot(x - 7.5, y - 9) <= 5.3 ? "b" : null; }))),
    E2(5, 10, 8), "k"), [[6, 11], [9, 11]], "k"), [[5, 8], [10, 8]]);
creature("dinosaur", ["dino", "t-rex", "prehistoric", "jurassic"], { o: "#0F3A2E", b: "#34D399", h: "#A7F3D0", s: "#10B981", a: "#10B981", w: "#FFFFFF", k: "#0F3A2E" },
  setCells(setCells(outline(paint((x, y) => { if (x >= 7 && x <= 13 && y >= 2 && y <= 6 && !(x === 13 && y === 2)) return "b"; if (ell(x, y, 6, 9.5, 4.2, 3.4)) return "b"; if (seg(x, y, 4, 10.5, 0, 13) <= 1.1) return "b";
    if ((x === 5 || x === 6 || x === 8 || x === 9) && y >= 12 && y <= 14) return "b"; if (x === 10 && y === 9) return "b"; return null; })), [[10, 3]], "k"), cellsOf([[range(9, 13), 6]]), "k"), [[10, 3]]);

// ======================= batch 21: health, science & school (2026-12-21) =======================
const obj = (name, tags, category, colors, g, face) => face ? faced({ name, tags, category, size: 16, colors: { e: "#1F2937", p: "#FF9FB5", ...colors }, base: shade(setCells(setCells(g, face[0], "e"), face[1] ?? [], "p")) }, 3100)
  : save({ name, tags, category, size: 16, colors, base: shade(g) });
const uv = (x, y) => [(x - y) / Math.SQRT2, (x + y - 15) / Math.SQRT2];

obj("pill", ["medicine", "capsule", "drug", "pharmacy"], "health", { o: "#5A0F1E", a: "#FF3B5C", w: "#FFFFFF" },
  outline(paint((x, y) => (Math.hypot(Math.max(Math.abs(x - 7.5) - 3, 0), y - 7.5) <= 2.9 ? (x <= 7 ? "a" : "w") : null))), [FACE_EYES(6, 9, 7), [[5, 9], [10, 9]]]);
obj("first-aid", ["medical", "kit", "emergency", "health"], "health", { ...RED, k: "#FFFFFF" },
  setCells(outline(paint((x, y) => ((x >= 1 && x <= 14 && y >= 4 && y <= 13) || ((y === 2 || y === 3) && (x === 5 || x === 10)) || (y === 2 && x >= 5 && x <= 10) ? "b" : null))), cellsOf([[[7, 8], range(6, 11)], [range(5, 10), [8, 9]]]), "k"));
save({ name: "stethoscope", tags: ["doctor", "medical", "health", "checkup"], category: "health", size: 16, colors: { o: "#1F2937", k: "#1F2937", a: "#A9B4C6" },
  base: over(paint((x, y) => (seg(x, y, 4, 1, 4, 6) <= 0.5 || seg(x, y, 11, 1, 11, 6) <= 0.5 || seg(x, y, 4, 6, 7.5, 10) <= 0.5 || seg(x, y, 11, 6, 7.5, 10) <= 0.5 || seg(x, y, 7.5, 10, 7.5, 12) <= 0.5 || seg(x, y, 7.5, 12, 9, 13) <= 0.5 ? "k" : null)),
    outline(paint((x, y) => (Math.hypot(x - 11, y - 12.5) <= 1.6 ? "a" : null)))) });
obj("syringe", ["injection", "vaccine", "needle", "shot"], "health", { o: "#13233F", w: "#E6F4FF", a: "#FF3B5C", k: "#13233F", b: "#A9B4C6", h: "#E3E9F2", s: "#7C889C" },
  outline(paint((x, y) => { const [u, v] = uv(x, y); if (Math.abs(v) <= 1.6 && u >= -3 && u <= 3) return Math.abs(v) <= 0.8 && u >= -2 && u <= 2.5 ? "a" : "w"; if (Math.abs(v) <= 0.5 && u > 3 && u <= 6.8) return "k";
    if (Math.abs(v) <= 0.5 && u < -3 && u >= -6) return "b"; if (u >= -6.8 && u < -5.6 && Math.abs(v) <= 2) return "b"; return null; })));
{ const h = readIcon("heart"); obj("heart-pulse", ["health", "heartbeat", "cardio", "fitness"], "health", { ...h.colors, k: "#FFFFFF" },
  setCells(h.base.map((r) => r.replace(/[ep]/g, "b")), [[2, 8], [3, 8], [4, 8], [5, 7], [6, 6], [7, 9], [8, 10], [9, 8], [10, 8], [11, 8], [12, 8]], "k")); }
obj("tooth", ["dental", "dentist", "teeth", "health"], "health", { o: "#1E2A44", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF" },
  outline(paint((x, y) => { if (y >= 2 && y <= 8 && x >= 2 && x <= 13 && !((x === 2 || x === 13) && y === 2)) return "b"; if (y >= 9 && y <= 13 && ((x >= 3 && x <= 6 - Math.floor((y - 9) / 2)) || (x <= 12 && x >= 9 + Math.floor((y - 9) / 2)))) return "b"; return null; })),
  [FACE_EYES(5, 10, 4), [[4, 6], [11, 6]]]);
obj("bandage", ["band-aid", "plaster", "wound", "heal"], "health", { o: "#4A2A00", b: "#F2C38B", h: "#FFE3B8", s: "#D9A066", w: "#FFF6E5", k: "#D9A066" },
  setCells(outline(paint((x, y) => { const [u, v] = uv(x, y); if (Math.abs(v) > 2.3 || Math.abs(u) > 6.4) return null; return Math.abs(u) <= 1.9 ? "w" : "b"; })), [[3, 10], [5, 12], [12, 5], [10, 3]], "k"));
save({ name: "dna", tags: ["genetics", "biology", "science", "helix"], category: "health", size: 16, colors: { a: "#3B82F6", w: "#FF3B5C", k: "#A9B4C6" },
  base: paint((x, y) => { if (y < 1 || y > 14) return null; const s = Math.sin((y - 1) * 0.55) * 3.6, x1 = 7.5 + s, x2 = 7.5 - s;
    if (Math.abs(x - x1) <= 0.7) return "a"; if (Math.abs(x - x2) <= 0.7) return "w"; return y % 3 === 0 && x > Math.min(x1, x2) && x < Math.max(x1, x2) ? "k" : null; }) });
obj("virus", ["germ", "bacteria", "infection", "sick"], "health", { o: "#0F3A2E", b: "#34D399", h: "#A7F3D0", s: "#10B981", a: "#10B981" },
  outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d <= 4.3) return "b"; for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4, ex = 7.5 + Math.cos(t) * 6.3, ey = 7.5 + Math.sin(t) * 6.3;
      if (Math.hypot(x - ex, y - ey) <= 0.9) return "a"; if (seg(x, y, 7.5 + Math.cos(t) * 4, 7.5 + Math.sin(t) * 4, ex, ey) <= 0.5) return "b"; } return null; })), [FACE_EYES(6, 9, 6), [[5, 8], [10, 8]]]);
obj("brain", ["mind", "think", "smart", "ai"], "health", { o: "#4A0F2A", b: "#FF9FB5", h: "#FFD1DC", s: "#F0789A", a: "#D9547A" },
  setCells(outline(paint((x, y) => (ell(x, y, 7.5, 8, 6.4, 5.4) ? "b" : null))), [[7, 3], [7, 4], [8, 5], [8, 6], [4, 4], [5, 5], [11, 4], [10, 5], [3, 7], [12, 7], [4, 12], [11, 12]], "a"), [E2(5, 10, 8), [[4, 10], [11, 10]]]);

const SC = "science";
save({ name: "atom", tags: ["science", "physics", "nuclear", "react"], category: SC, size: 16, colors: { a: "#3B82F6", k: "#FF3B5C" },
  base: paint((x, y) => { if (Math.hypot(x - 7.5, y - 7.5) <= 1.2) return "k"; for (const deg of [0, 60, 120]) { const t = (deg * Math.PI) / 180, u = (x - 7.5) * Math.cos(t) + (y - 7.5) * Math.sin(t), v = -(x - 7.5) * Math.sin(t) + (y - 7.5) * Math.cos(t);
      if (Math.abs(Math.hypot(u / 7, v / 2.6) - 1) <= 0.085) return "a"; } return null; }) });
obj("flask", ["chemistry", "lab", "experiment", "science"], SC, { o: "#13233F", w: "#E6F4FF", a: "#34D399" },
  outline(paint((x, y) => { if (y >= 1 && y <= 5 && x >= 6 && x <= 9) return "w"; if (y >= 6 && y <= 13 && Math.abs(x - 7.5) <= 1.5 + (y - 5) * 0.72) return y >= 9 ? "a" : "w"; return null; })), [FACE_EYES(6, 9, 10), [[5, 12], [10, 12]]]);
save({ name: "microscope", tags: ["science", "lab", "biology", "research"], category: SC, size: 16, colors: { ...SILVER, a: "#3B82F6", k: "#1F2937" },
  base: setCells(shade(outline(paint((x, y) => { if (x >= 4 && x <= 6 && y >= 1 && y <= 8) return "b"; if (y >= 3 && y <= 4 && x >= 7 && x <= 9) return "b"; if ((x === 9 || x === 10) && y >= 3 && y <= 11) return "b";
    if (y === 10 && x >= 2 && x <= 8) return "a"; if (y >= 12 && y <= 13 && x >= 2 && x <= 12) return "b"; return null; }))), [[5, 9]], "k") });
save({ name: "test-tube", tags: ["chemistry", "lab", "sample", "science"], category: SC, size: 16, colors: { o: "#13233F", w: "#E6F4FF", a: "#8C73F0" },
  base: outline(paint((x, y) => { if (y >= 1 && y <= 2 && x >= 5 && x <= 10) return "w"; if ((x >= 6 && x <= 9 && y >= 3 && y <= 11) || Math.hypot(x - 7.5, y - 11.5) <= 2) return y >= 7 ? "a" : "w"; return null; })) });
save({ name: "magnet", tags: ["attract", "physics", "pull", "magnetic"], category: SC, size: 16, colors: { ...RED, w: "#E3E9F2" },
  base: shade(outline(paint((x, y) => { if (y <= 7 && Math.abs(Math.hypot(x - 7.5, y - 7) - 4.2) <= 1.6) return "b"; if (y >= 7 && y <= 13 && ((x >= 2 && x <= 4) || (x >= 11 && x <= 13))) return y >= 11 ? "w" : "b"; return null; }))) });
save({ name: "ruler", tags: ["measure", "length", "school", "design"], category: SC, size: 16, colors: { ...YELLOW, k: "#3A2200" },
  base: setCells(shade(outline(paint((x, y) => (x >= 1 && x <= 14 && y >= 5 && y <= 10 ? "b" : null)))), [...cellsOf([[[3, 6, 9, 12], [5, 6, 7]], [[2, 4, 5, 7, 8, 10, 11, 13], [5]]])], "k") });
save({ name: "graduation-cap", tags: ["education", "graduate", "school", "degree"], category: SC, size: 16, colors: { o: "#111827", b: "#2B3A55", h: "#4B5F80", s: "#1B263A", a: "#FFC531" },
  base: setCells(shade(outline(paint((x, y) => (Math.abs(x - 7.5) / 7 + Math.abs(y - 5) / 3.2 <= 1 || (x >= 4 && x <= 11 && y >= 7 && y <= 10 && !((x === 4 || x === 11) && y === 10)) ? "b" : null)))),
    [[8, 5], [9, 5], [10, 5], [11, 5], [12, 5], [13, 6], [13, 7], [13, 8], [13, 9], [12, 10], [13, 10], [12, 11], [13, 11]], "a") });
save({ name: "chalkboard", tags: ["blackboard", "school", "teach", "class"], category: SC, size: 16, colors: { o: "#2E1608", b: "#C77D45", h: "#E8B07D", s: "#8F5226", a: "#1F5F45", w: "#FFFFFF" },
  base: setCells(setCells(shade(outline(paint((x, y) => (x >= 1 && x <= 14 && y >= 1 && y <= 11 ? (x >= 2 && x <= 13 && y >= 2 && y <= 10 ? "a" : "b") : null)))), [...cellsOf([[range(3, 7), 4], [range(3, 10), 6], [range(3, 6), 8]])], "w"),
    [[3, 12], [2, 13], [12, 12], [13, 13]], "o") });
{ const planet = outline(paint((x, y) => { const t = -0.35, u = (x - 7.5) * Math.cos(t) + (y - 7.5) * Math.sin(t), v = -(x - 7.5) * Math.sin(t) + (y - 7.5) * Math.cos(t), r = Math.hypot(u / 7.4, v / 2.1), d = Math.hypot(x - 7.5, y - 7.5);
    if (r >= 0.82 && r <= 1.12 && (v > 0 || d > 4.6)) return "a"; return d <= 4.6 ? "b" : null; }));
  obj("planet", ["saturn", "space", "astronomy", "orbit"], SC, { o: "#4A2A00", b: "#FF9F1C", h: "#FFD59A", s: "#E07B00", a: "#8C73F0" }, planet, [FACE_EYES(6, 9, 5), [[5, 7], [10, 7]]]); }
save({ name: "binoculars", tags: ["search", "watch", "explore", "zoom"], category: SC, size: 16, colors: { o: "#111827", b: "#3F4A5C", h: "#5B6B82", s: "#2B3440", w: "#7CC4FA" },
  base: shade(outline(paint((x, y) => { for (const cx of [4, 11]) { const d = Math.hypot(x - cx, y - 10); if (d <= 3.1) return d <= 1.6 ? "w" : "b"; } if ((x >= 2 && x <= 5 || x >= 10 && x <= 13) && y >= 3 && y <= 8) return "b"; if (x >= 6 && x <= 9 && y >= 5 && y <= 6) return "b"; return null; }))) });

// ======================= batch 22: home & life, celebrations, sports & games (2026-12-21) =======================
const HM = "home", CB = "celebrations", SP = "sports";
// ---------- home & life ----------
obj("sofa", ["couch", "living room", "furniture", "relax"], HM, { o: "#0F3A36", b: "#2DD4BF", h: "#99F6E4", s: "#0D9488", a: "#99F6E4" },
  outline(paint((x, y) => { if ((x <= 2 || x >= 13) && y >= 6 && y <= 12) return "b"; if (x >= 3 && x <= 12 && y >= 3 && y <= 8) return "b"; if (x >= 3 && x <= 12 && y >= 9 && y <= 11) return "a"; if ((x === 2 || x === 13) && y === 13) return "b"; return null; })),
  [FACE_EYES(6, 9, 5), [[5, 7], [10, 7]]]);
obj("lamp", ["light", "desk lamp", "interior", "furniture"], HM, { ...YELLOW, a: "#8F5226", k: "#3B2410" },
  setCells(outline(paint((x, y) => { if (y >= 2 && y <= 7 && Math.abs(x - 7.5) <= 2.5 + (y - 2) * 0.6) return "b"; if ((x === 7 || x === 8) && y >= 8 && y <= 11) return "k"; if (y >= 12 && y <= 13 && x >= 4 && x <= 11) return "a"; return null; })), [], "k"),
  [FACE_EYES(6, 9, 4), [[5, 6], [10, 6]]]);
obj("door", ["entrance", "exit", "room", "open"], HM, { o: "#2E1608", b: "#C77D45", h: "#E8B07D", s: "#8F5226", a: "#8F5226", w: "#FFC531" },
  setCells(setCells(outline(paint((x, y) => (x >= 3 && x <= 12 && y >= 1 && y <= 14 ? "b" : null))), [...cellsOf([[range(5, 10), [3, 6]], [[5, 10], [4, 5]], [range(5, 10), [9, 12]], [[5, 10], [10, 11]]])], "a"), [[10, 8], [11, 8]], "w"));
save({ name: "bathtub", tags: ["bath", "bathroom", "relax", "spa"], category: HM, size: 16, colors: { o: "#1E2A44", w: "#FFFFFF", a: "#7CC4FA", k: "#A9B4C6" },
  base: setCells(outline(paint((x, y) => { if (y >= 7 && y <= 11 && x >= 1 && x <= 14 && !((x === 1 || x === 14) && y === 11)) return "w"; if ((x === 3 || x === 12) && y === 12) return "k"; if ((x === 2 || x === 3) && y >= 3 && y <= 6) return "k"; if (y === 3 && x === 4) return "k";
    for (const [cx, cy] of [[6, 5], [9, 4], [11, 6]]) if (Math.hypot(x - cx, y - cy) <= 1.2) return "a"; return null; })), [], "k") });
obj("plant", ["houseplant", "pot", "green", "nature"], HM, { ...GREEN, a: "#E07B4A" },
  outline(paint((x, y) => { if (y >= 9 && y <= 14 && Math.abs(x - 7.5) <= 4 - (y - 9) * 0.25) return "a"; const [u1] = uv(x, y); if (ell(x, y, 7.5, 3.5, 1.8, 3) || ell(x, y, 4.5, 6, 3, 1.8) || ell(x, y, 10.5, 6, 3, 1.8)) return "b"; return null; })),
  [FACE_EYES(6, 9, 10), [[5, 12], [10, 12]]]);
save({ name: "shirt", tags: ["t-shirt", "clothes", "fashion", "apparel"], category: HM, size: 16, colors: BLUE,
  base: shade(outline(paint((x, y) => ([[6, 2], [7, 3], [8, 3], [9, 2]].some(([a, c]) => a === x && c === y) ? null : inPoly([[5, 2], [11, 2], [15.5, 5.5], [13.5, 8.5], [11.5, 7.5], [11.5, 14.5], [4.5, 14.5], [4.5, 7.5], [2.5, 8.5], [0.5, 5.5]], x + 0.5, y + 0.5) ? "b" : null)))) });
obj("suitcase", ["travel", "luggage", "trip", "bag"], HM, { o: "#0F3A36", b: "#2DD4BF", h: "#99F6E4", s: "#0D9488", a: "#0D9488" },
  setCells(outline(paint((x, y) => ((x >= 1 && x <= 14 && y >= 4 && y <= 13) || (y === 2 && x >= 5 && x <= 10) || ((x === 5 || x === 10) && y === 3) ? "b" : null))), cellsOf([[[3, 12], range(4, 13)]]), "a"),
  [FACE_EYES(6, 9, 7), [[5, 9], [10, 9]]]);
save({ name: "tent", tags: ["camping", "outdoor", "adventure", "trip"], category: HM, size: 16, colors: { ...ORANGE, a: "#6B3A1E", k: "#4A2A00" },
  base: setCells(shade(outline(paint((x, y) => { if (y < 2 || y > 13 || Math.abs(x - 7.5) > (y - 1.5) * 0.62) return null; return y >= 7 && Math.abs(x - 7.5) <= (y - 6) * 0.45 ? "a" : "b"; }))), [[7, 0], [8, 1]], "k") });
obj("mailbox", ["mail", "post", "letters", "inbox"], HM, { ...BLUE, a: "#FF3B5C", k: "#8F5226" },
  outline(paint((x, y) => { if ((x === 7 || x === 8) && y >= 11 && y <= 14) return "k"; if (x === 13 && y >= 3 && y <= 6) return "a"; if (x === 12 && y === 3) return "a";
    if (x >= 2 && x <= 12 && y >= 6 && y <= 10) return "b"; if (y >= 3 && y <= 5 && Math.hypot(x - 7, y - 6) <= 5.2 && x >= 2 && x <= 12) return "b"; return null; })),
  [FACE_EYES(5, 9, 6), [[4, 8], [10, 8]]]);
// key-ring: the key icon moved down-right, with a silver ring through its bow (a diagonal key read as a magnifier)
{ const k = readIcon("key");
  save({ name: "key-ring", tags: ["keys", "keychain", "access", "home"], category: HM, size: 16, colors: { ...k.colors, a: "#A9B4C6" },
    base: over(shift(k.base, 1, 3), paint((x, y) => (Math.abs(Math.hypot(x - 4, y - 4) - 3.2) <= 0.6 && !(x >= 3 && y >= 7) ? "a" : null))) }); }

// ---------- celebrations ----------
obj("balloon", ["party", "birthday", "celebrate", "fun"], CB, { ...RED, a: "#D61F45", k: "#7C889C", p: "#FFC2CF" },
  setCells(outline(paint((x, y) => (ell(x, y, 7.5, 6, 4.8, 5.4) ? "b" : (x === 7 || x === 8) && y === 12 ? "a" : null))), [[7, 13], [8, 14], [7, 15]], "k"), [FACE_EYES(6, 9, 5), [[5, 7], [10, 7]]]);
save({ name: "party-popper", tags: ["celebrate", "tada", "party", "confetti"], category: CB, size: 16, colors: { ...YELLOW, w: "#FF3B5C", k: "#3B82F6", a: "#8C73F0" },
  base: setCells(setCells(setCells(shade(outline(paint((x, y) => (inPoly([[0.5, 15.5], [6, 4.5], [11.5, 10]], x + 0.5, y + 0.5) ? ((x + y) % 4 === 0 ? "w" : "b") : null)))),
    [[11, 2], [13, 4], [9, 1], [14, 7], [12, 0]], "w"), [[10, 4], [12, 6], [14, 2], [8, 2]], "k"), [[13, 9], [11, 1], [15, 5]], "a") });
save({ name: "christmas-tree", tags: ["xmas", "holiday", "pine", "winter"], category: CB, size: 16, colors: { ...GREEN, a: "#FFC531", k: "#8F5226", w: "#FF3B5C" },
  base: setCells(setCells(shade(outline(paint((x, y) => { if ((x === 7 || x === 8) && (y === 13 || y === 14)) return "k"; for (const [top, bot, hw] of [[2, 6, 3.5], [5, 9, 5], [8, 12, 6.5]]) if (y >= top && y <= bot && Math.abs(x - 7.5) <= 0.5 + ((y - top) / (bot - top)) * hw) return "b"; return null; }))),
    [[7, 1], [8, 1], [7, 0]], "a"), [[6, 5], [9, 8], [5, 11], [10, 11], [7, 10]], "w") });
save({ name: "pumpkin", tags: ["halloween", "jack-o-lantern", "autumn", "fall"], category: CB, size: 16, colors: { o: "#4A2A00", b: "#FF9F1C", h: "#FFD59A", s: "#E07B00", a: "#10B981", k: "#3B1D14" },
  base: setCells(setCells(shade(outline(paint((x, y) => ((x === 7 || x === 8) && y >= 1 && y <= 3 ? "a" : ell(x, y, 7.5, 9, 6.6, 5) ? "b" : null)))),
    [[4, 7], [5, 7], [5, 6], [10, 7], [11, 7], [10, 6], [7, 9], [8, 9], [4, 11], [5, 12], [6, 11], [7, 12], [8, 11], [9, 12], [10, 11], [11, 11]], "k"), [], "k") });
{ const g = setCells(setCells(setCells(outline(paint((x, y) => { if (y <= 2 && x >= 5 && x <= 10) return y === 2 ? "k" : x >= 6 && x <= 9 ? "k" : null; if (Math.hypot(x - 7.5, y - 5) <= 2.9 || Math.hypot(x - 7.5, y - 11) <= 4.2) return "b"; return null; })),
    cellsOf([[range(5, 10), 7]]), "a"), [[6, 4], [9, 4], [7, 10], [7, 12]], "k"), [[7, 5], [8, 5]], "w");
  const base = shade(g); save({ name: "snowman", tags: ["winter", "snow", "christmas", "cold"], category: CB, size: 16, colors: { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", a: "#FF3B5C", k: "#1F2937", w: "#FF9F1C" }, base,
    frames: { blink: { rows: diffRows(base, setCells(base, [[6, 4], [9, 4]], "b")) } }, animations: { idle: { seq: [["base", 3300], BLINK] } } }); }
save({ name: "fireworks", tags: ["celebrate", "new year", "festival", "night"], category: CB, size: 16, colors: { a: "#FFC531", w: "#FF3B5C", k: "#8C73F0" },
  base: paint((x, y) => { if (Math.hypot(x - 7.5, y - 7.5) <= 1) return "k"; for (let i = 0; i < 8; i++) { const t = (i * Math.PI) / 4, c = i % 2 ? "w" : "a", ex = 7.5 + Math.cos(t) * 6.6, ey = 7.5 + Math.sin(t) * 6.6;
    if (Math.hypot(x - ex, y - ey) <= 0.8) return c; if (seg(x, y, 7.5 + Math.cos(t) * 2, 7.5 + Math.sin(t) * 2, 7.5 + Math.cos(t) * 5, 7.5 + Math.sin(t) * 5) <= 0.5) return c; } return null; }) });
obj("candle", ["light", "birthday", "flame", "calm"], CB, { o: "#3B2410", b: "#FFF6E5", h: "#FFFFFF", s: "#F2C38B", a: "#FF7A1F", w: "#FFC531", k: "#3B2410" },
  outline(paint((x, y) => { if (ell(x, y, 7.5, 2.6, 1.6, 2.2)) return y >= 3 && (x === 7 || x === 8) ? "w" : "a"; if ((x === 7 || x === 8) && y === 5) return "k"; if (x >= 5 && x <= 10 && y >= 6 && y <= 14) return "b"; if (x === 11 && y === 7) return "b"; return null; })),
  [FACE_EYES(6, 9, 9), [[5, 11], [10, 11]]]);
save({ name: "ring", tags: ["wedding", "engagement", "diamond", "love"], category: CB, size: 16, colors: { o: "#13233F", b: "#7CC4FA", h: "#CFE8FF", s: "#3B82F6", a: "#FFC531" },
  base: shade(over(outline(paint((x, y) => (Math.abs(Math.hypot(x - 7.5, y - 10) - 4) <= 1 ? "a" : null))), outline(paint((x, y) => (y >= 2 && y <= 6 && Math.abs(x - 7.5) <= (y <= 3 ? 2.5 + (y - 2) : 3.5 - (y - 3) * 1.1) ? "b" : null))))) });
save({ name: "confetti", tags: ["celebrate", "party", "festival", "fun"], category: CB, size: 16, colors: { a: "#FF3B5C", w: "#3B82F6", k: "#FFC531", b: "#34D399" },
  base: setCells(setCells(setCells(setCells(rows(blank()), [[2, 2], [3, 3], [9, 4], [10, 5], [5, 11], [6, 12], [13, 13], [12, 12]], "a"), [[7, 1], [8, 1], [13, 3], [13, 4], [2, 8], [2, 9], [10, 10], [11, 10]], "w"),
    [[5, 6], [6, 6], [12, 7], [12, 8], [3, 13], [4, 13], [9, 14], [8, 14]], "k"), [[11, 1], [10, 2], [6, 9], [7, 8], [14, 10], [1, 5]], "b") });
obj("lantern", ["festival", "ramadan", "light", "decoration"], CB, { ...RED, a: "#FFC531", k: "#3B2410", p: "#FFC2CF" },
  setCells(outline(paint((x, y) => { if (y >= 2 && y <= 3 && x >= 5 && x <= 10) return "a"; if (y >= 12 && y <= 13 && x >= 5 && x <= 10) return "a"; if (ell(x, y, 7.5, 7.5, 6, 4.5) && y >= 4 && y <= 11) return "b"; if ((x === 7 || x === 8) && y === 14) return "a"; return null; })), [[7, 0], [7, 1]], "k"),
  [FACE_EYES(6, 9, 6), [[4, 8], [11, 8]]]);

// ---------- sports & games ----------
save({ name: "soccer-ball", tags: ["football", "sport", "goal", "match"], category: SP, size: 16, colors: { o: "#1F2937", w: "#FFFFFF", k: "#1F2937" },
  base: outline(paint((x, y) => { const d = Math.hypot(x - 7.5, y - 7.5); if (d > 6.3) return null; if (Math.abs(x - 7.5) + Math.abs(y - 7.5) <= 2) return "k";
    for (let i = 0; i < 5; i++) { const t = -Math.PI / 2 + (i * 2 * Math.PI) / 5; if (Math.hypot(x - (7.5 + Math.cos(t) * 5.4), y - (7.5 + Math.sin(t) * 5.4)) <= 1.4) return "k"; } return "w"; })) });
save({ name: "basketball", tags: ["sport", "hoop", "nba", "game"], category: SP, size: 16, colors: { o: "#4A2A00", b: "#FF7A1F", h: "#FFB07A", s: "#D9541A", k: "#4A2A00" },
  base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.1 && (x === 7 || y === 7 || Math.abs(Math.hypot(x + 2, y - 7.5) - 7.5) <= 0.5 || Math.abs(Math.hypot(x - 17, y - 7.5) - 7.5) <= 0.5) ? "k" : null))
    .flatMap((r, y) => [...r].map((c, x) => (c === "k" ? [x, y] : null)).filter(Boolean)), "k") });
save({ name: "baseball", tags: ["sport", "mlb", "ball", "game"], category: SP, size: 16, colors: { o: "#1F2937", b: "#F4F7FB", h: "#FFFFFF", s: "#C9D2DF", a: "#FF3B5C" },
  base: setCells(shade(outline(paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 6.3 ? "b" : null)))), paint((x, y) => (Math.hypot(x - 7.5, y - 7.5) <= 5.9 && y % 2 === 0 && (Math.abs(Math.hypot(x + 0.5, y - 7.5) - 6) <= 0.6 || Math.abs(Math.hypot(x - 15.5, y - 7.5) - 6) <= 0.6) ? "a" : null))
    .flatMap((r, y) => [...r].map((c, x) => (c === "a" ? [x, y] : null)).filter(Boolean)), "a") });
save({ name: "dumbbell", tags: ["gym", "fitness", "workout", "weights"], category: SP, size: 16, colors: { o: "#111827", b: "#5B6B82", h: "#8796AD", s: "#3F4A5C", a: "#A9B4C6" },
  base: shade(outline(paint((x, y) => { if (x >= 5 && x <= 10 && (y === 7 || y === 8)) return "a"; if ((x >= 2 && x <= 4) || (x >= 11 && x <= 13)) return y >= 3 && y <= 12 ? "b" : null; if ((x === 1 || x === 14) && y >= 5 && y <= 10) return "b"; return null; }))) });
save({ name: "chess-knight", tags: ["chess", "horse", "strategy", "game"], category: SP, size: 16, colors: { o: "#111827", b: "#5B6B82", h: "#8796AD", s: "#3F4A5C", a: "#3F4A5C", k: "#111827" },
  base: setCells(shade(outline(paint((x, y) => { if (y >= 12 && y <= 14 && x >= 3 && x <= 12) return "a"; return inPoly([[7, 1], [9, 1.5], [12, 4], [13, 8], [12, 11.5], [4, 11.5], [6, 8], [4.5, 8.5], [2.5, 8], [2.5, 6], [5.5, 3]], x + 0.5, y + 0.5) ? "b" : null; }))), [[6, 5]], "k") });
save({ name: "playing-cards", tags: ["cards", "poker", "casino", "game"], category: SP, size: 16, colors: { o: "#1F2937", w: "#FFFFFF", a: "#FF3B5C", k: "#1F2937" },
  base: over(outline(setCells(paint((x, y) => (x >= 1 && x <= 8 && y >= 1 && y <= 11 ? "w" : null)), [[3, 3], [2, 4], [3, 4], [4, 4], [3, 5]], "k")),
    outline(setCells(paint((x, y) => (x >= 6 && x <= 14 && y >= 4 && y <= 14 ? "w" : null)), [[9, 8], [11, 8], [8, 9], [9, 9], [10, 9], [11, 9], [12, 9], [9, 10], [10, 10], [11, 10], [10, 11]], "a"))) });
save({ name: "joystick", tags: ["game", "arcade", "control", "retro"], category: SP, size: 16, colors: { ...VIOLET, a: "#FF3B5C", k: "#2B1F52" },
  base: shade(over(outline(paint((x, y) => (x >= 2 && x <= 13 && y >= 10 && y <= 13 && !((x === 2 || x === 13) && y === 13) ? "b" : (x === 11 && y === 9) ? "a" : null))),
    outline(paint((x, y) => (Math.hypot(x - 7.5, y - 3) <= 2.3 ? "a" : (x === 7 || x === 8) && y >= 5 && y <= 9 ? "k" : null))))) });
save({ name: "sword", tags: ["weapon", "fight", "knight", "battle"], category: SP, size: 16, colors: { o: "#1F2937", b: "#E3E9F2", h: "#FFFFFF", s: "#A9B4C6", a: "#FFC531", k: "#8F5226" },
  base: shade(outline(paint((x, y) => { if (seg(x, y, 13.5, 1.5, 6, 9) <= 0.8) return "b"; if (seg(x, y, 3.5, 7.5, 7.5, 11.5) <= 0.7) return "a"; if (seg(x, y, 5, 10, 2.5, 12.5) <= 0.6) return "k"; if (Math.hypot(x - 2, y - 13) <= 0.9) return "a"; return null; }))) });
save({ name: "bow", tags: ["archery", "arrow", "target", "aim"], category: SP, size: 16, colors: { o: "#2E1608", b: "#C77D45", h: "#E8B07D", s: "#8F5226", k: "#1F2937", w: "#A9B4C6", a: "#FF3B5C" },
  base: setCells(setCells(over(paint((x, y) => (x === 5 && y >= 1 && y <= 14 ? "k" : y === 7 && x >= 3 && x <= 13 ? "w" : null)),
    shade(outline(paint((x, y) => (y >= 1 && y <= 14 && x <= 6 && Math.abs(Math.hypot(x - 12, y - 7.5) - 9.6) <= 0.7 ? "b" : null))))), [[14, 7], [13, 6], [13, 8]], "a"), [[3, 6], [3, 8]], "a") });
save({ name: "kite", tags: ["wind", "fly", "outdoor", "play"], category: SP, size: 16, colors: { ...RED, a: "#FFC531", k: "#1F2937", w: "#3B82F6" },
  base: setCells(setCells(shade(outline(paint((x, y) => (Math.abs(x - 7.5) / 5.2 + Math.abs(y - 6) / 5.8 <= 1 ? ((x < 7.5) === (y < 6) ? "b" : "a") : null)))), [[8, 12], [9, 13], [10, 13], [11, 14], [12, 15]], "k"), [[9, 14], [11, 15]], "w") });
