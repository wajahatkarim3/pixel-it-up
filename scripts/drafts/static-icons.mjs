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
faced({ name: "star", tags: ["favorite", "rating", "bookmark", "like"], category: "social", size: 16,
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
faced({ name: "home", tags: ["house", "start", "main", "dashboard"], category: "navigation", size: 16,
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
