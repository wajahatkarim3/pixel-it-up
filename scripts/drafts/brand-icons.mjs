// Drafts for the brand logos and language marks (@pixelitup/brands), sprite style.
// Run with an output folder (never brands/ directly):
//   node scripts/drafts/brand-icons.mjs <out> [names...] && ICONS_DIR=<out> pnpm preview
// then copy the approved JSON into brands/ and run pnpm gen.
//
// Rules for logos:
// - Official brand colours. Simplify to the silhouette people recognise; drop fine detail.
// - No faces and no animation (core test enforces it). `title` carries the brand's own spelling.
// - Mono mode draws o/k as ink, a at 75%, s at 45%, b/h/w at 22%. So a glyph on a b body is k (white in
//   colour), and neighbouring regions in different colours sit in different mono tones where it matters.
import { writeFileSync } from "node:fs";
const OUT = process.argv[2];
if (!OUT) throw new Error("usage: node brand-icons.mjs <out-dir> [names...]");
const ONLY = process.argv.slice(3);
const N = 16;
const chk = (name, rs) => { if (rs.length !== N) throw new Error(`${name}: ${rs.length} rows`); rs.forEach((r, i) => { if (r.length !== N) throw new Error(`${name} row ${i}: ${r.length} cells`); if (/[ep]/.test(r)) throw new Error(`${name} row ${i}: logos have no face cells`); }); };
const parse = (rs) => rs.map((r) => [...r]);
const rows = (g) => g.map((r) => r.join(""));
const blank = () => Array.from({ length: N }, () => Array(N).fill("."));
const isOut = (g, x, y) => x < 0 || y < 0 || x >= N || y >= N || g[y][x] === "." || g[y][x] === "o";
/** paint cells where fn(x, y) returns a role */
const paint = (fn) => { const g = blank(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const c = fn(x, y); if (c) g[y][x] = c; } return rows(g); };
/** add a 1px outline around every filled cell (4-neighbour, so corners stay round) */
const outline = (rs, c = "o") => { const g = parse(rs), o = parse(rs); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (g[y][x] === "." && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !isOut(g, x + dx, y + dy))) o[y][x] = c; return rows(o); };
/** re-shade body pixels: edges facing up/left get highlight, edges facing down/right get shade */
const shade = (rs) => { const g = parse(rs).map((r) => r.map((c) => ("hs".includes(c) ? "b" : c))), o = g.map((r) => [...r]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (g[y][x] !== "b") continue; const sc = isOut(g, x, y - 1) + isOut(g, x - 1, y) - isOut(g, x, y + 1) - isOut(g, x + 1, y); o[y][x] = sc > 0 ? "h" : sc < 0 ? "s" : "b"; }
  return rows(o); };
/** paste layer b over layer a (b wins wherever it has a pixel) */
const over = (a, b) => rows(parse(a).map((r, y) => r.map((c, x) => (b[y][x] !== "." ? b[y][x] : c))));
/** replace one role with another everywhere, or only where fn(x, y) is true */
const recolor = (rs, from, to, fn = () => true) => rows(parse(rs).map((r, y) => r.map((c, x) => (c === from && fn(x, y) ? to : c))));
const setCells = (rs, cells, c) => { const g = parse(rs); for (const [x, y] of cells) g[y][x] = c; return rows(g); };
const flipX = (rs) => rs.map((r) => [...r].reverse().join(""));
const seg = (x, y, x0, y0, x1, y1) => { const dx = x1 - x0, dy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - x0 - t * dx, y - y0 - t * dy); };
const inPoly = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c; } return c; };
const ang = (x, y, cx = 7.5, cy = 7.5) => (Math.atan2(y - cy, x - cx) * 180) / Math.PI; // 0 = right, 90 = down

/** SVG path data -> list of polygons (one per subpath), curves sampled, arcs as straight lines. Enough for icon paths. */
const pathPolys = (d, scale = 1, dx = 0, dy = 0) => {
  const toks = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+)(?:e-?\d+)?/g);
  const polys = []; let poly = [], cmd = "", i = 0, x = 0, y = 0, sx = 0, sy = 0, lc = null;
  const num = () => +toks[i++];
  const pt = (px, py) => poly.push([px * scale + dx, py * scale + dy]);
  const cubic = (x1, y1, x2, y2, ex, ey) => { for (let k = 1; k <= 12; k++) { const t = k / 12, u = 1 - t; pt(u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey); } lc = [x2, y2]; x = ex; y = ey; };
  while (i < toks.length) {
    if (/[a-zA-Z]/.test(toks[i])) cmd = toks[i++];
    const rel = cmd === cmd.toLowerCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    switch (cmd.toLowerCase()) {
      case "m": if (poly.length) polys.push(poly); poly = []; x = ox + num(); y = oy + num(); sx = x; sy = y; pt(x, y); cmd = rel ? "l" : "L"; lc = null; break;
      case "l": x = ox + num(); y = oy + num(); pt(x, y); lc = null; break;
      case "h": x = ox + num(); pt(x, y); lc = null; break;
      case "v": y = oy + num(); pt(x, y); lc = null; break;
      case "c": { const a = [ox + num(), oy + num(), ox + num(), oy + num(), ox + num(), oy + num()]; cubic(...a); break; }
      case "s": { const r1 = lc ? [2 * x - lc[0], 2 * y - lc[1]] : [x, y]; const a = [ox + num(), oy + num(), ox + num(), oy + num()]; cubic(...r1, ...a); break; }
      case "a": { // endpoint -> centre parameterisation (SVG spec F.6.5), then sampled
        let rx = Math.abs(num()), ry = Math.abs(num()); const phi = (num() * Math.PI) / 180, fa = num(), fs = num(), ex = ox + num(), ey = oy + num();
        const c = Math.cos(phi), sn = Math.sin(phi), hx = (x - ex) / 2, hy = (y - ey) / 2, x1 = c * hx + sn * hy, y1 = -sn * hx + c * hy;
        const L = x1 ** 2 / rx ** 2 + y1 ** 2 / ry ** 2; if (L > 1) { rx *= Math.sqrt(L); ry *= Math.sqrt(L); }
        const k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, (rx ** 2 * ry ** 2 - rx ** 2 * y1 ** 2 - ry ** 2 * x1 ** 2) / (rx ** 2 * y1 ** 2 + ry ** 2 * x1 ** 2)));
        const cx1 = (k * rx * y1) / ry, cy1 = (-k * ry * x1) / rx, cx = c * cx1 - sn * cy1 + (x + ex) / 2, cy = sn * cx1 + c * cy1 + (y + ey) / 2;
        const an = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
        const t1 = an(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry); let dt = an((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
        if (!fs && dt > 0) dt -= 2 * Math.PI; if (fs && dt < 0) dt += 2 * Math.PI;
        for (let q = 1; q <= 16; q++) { const t = t1 + (dt * q) / 16; pt(cx + rx * Math.cos(t) * c - ry * Math.sin(t) * sn, cy + rx * Math.cos(t) * sn + ry * Math.sin(t) * c); }
        x = ex; y = ey; lc = null; break;
      }
      case "z": x = sx; y = sy; lc = null; break;
      default: throw new Error(`path command ${cmd}`);
    }
  }
  if (poly.length) polys.push(poly);
  return polys;
};
/** pixels within w of any open path (for stroked marks) */
const strokePaths = (ds, scale, w, dx = 0, dy = 0) => { const lines = ds.flatMap((d) => pathPolys(d, scale, dx, dy)); return (x, y) => lines.some((pl) => pl.some((p, i) => i > 0 && seg(x + 0.5, y + 0.5, ...pl[i - 1], ...p) <= w)); };
/** even-odd fill of a path at a pixel centre */
const inPath = (polys, x, y) => polys.reduce((n, p) => n ^ inPoly(p, x + 0.5, y + 0.5), false);
/** share of a pixel a path covers (4x4 samples), for bolder or thinner tracing than centre sampling */
const cover = (polys, x, y) => { let n = 0; for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) n += polys.reduce((m, p) => m ^ inPoly(p, x + (i + 0.5) / 4, y + (j + 0.5) / 4), false); return n / 16; };

// ---------- tiles: a shaded body with a glyph on top ----------
/** rounded-square body inside a 1px outline at the canvas edge; r = how many cells each corner loses */
const sq = (r = 2, x0 = 1, y0 = 1, x1 = 14, y1 = 14) => (x, y) => {
  if (x < x0 || x > x1 || y < y0 || y > y1) return null;
  const dx = Math.min(x - x0, x1 - x), dy = Math.min(y - y0, y1 - y);
  return dx + dy < r ? null : "b";
};
const disc = (r = 6.6, cx = 7.5, cy = 7.5) => (x, y) => (Math.hypot(x - cx, y - cy) <= r ? "b" : null);
/** outlined, shaded body from a shape fn, then the glyph rows on top ('.' = keep body) */
const tile = (shape, glyph) => over(shade(outline(paint(shape))), glyph ?? paint(() => null));
/** glyph rows: any non-'.' char is copied as is */
const G = (...rs) => rs;

// ---------- save ----------
const save = (icon) => {
  if (ONLY.length && !ONLY.includes(icon.name)) return;
  chk(icon.name, icon.base);
  writeFileSync(`${OUT}/${icon.name}.json`, JSON.stringify({ $schema: "../schema/icon.schema.json", ...icon, size: 16 }, null, 2) + "\n");
};
const logo = (name, title, category, tags, colors, base) => save({ name, title, tags, category, colors, base });

// ======================= batch 1 (2026-12-21): big tech, AI, chat, payments =======================

// ---------- google: the four-colour G ----------
logo("google", "Google", "big-tech", ["search", "alphabet", "g"],
  { o: "#1F1F1F", b: "#4285F4", h: "#EA4335", w: "#FBBC05", s: "#34A853" },
  outline(paint((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5), a = ang(x, y);
    if (y >= 7 && y <= 8 && x >= 8 && x <= 13) return "b"; // the bar
    if (d < 3.4 || d > 6.4) return null;
    if (a > -48 && a < 4) return null; // the opening, upper right
    if (a >= 4 && a < 50) return "b";
    if (a >= 50 && a < 140) return "s";
    if (a >= 140 || a < -150) return "w";
    return "h";
  })));

// ---------- microsoft: four squares ----------
logo("microsoft", "Microsoft", "big-tech", ["windows", "office", "azure"],
  { o: "#1F1F1F", b: "#F25022", h: "#7FBA00", w: "#00A4EF", s: "#FFB900" },
  paint((x, y) => {
    const ix = x % 8, iy = y % 8;
    if (ix === 0 || ix === 7 || iy === 0 || iy === 7) return "o";
    return x < 8 ? (y < 8 ? "b" : "w") : (y < 8 ? "h" : "s");
  }));

// ---------- apple: the bitten apple ----------
logo("apple", "Apple", "big-tech", ["mac", "iphone", "ios", "macos"],
  { o: "#000000", b: "#3A3A3C", h: "#8E8E93", s: "#1D1D1F" },
  shade(outline([
    "................",
    "..........bb....",
    ".........bbb....",
    ".........bb.....",
    "................",
    "...bbbb..bbbb...",
    "..bbbbbbbbbbbb..",
    ".bbbbbbbbbbbb...",
    ".bbbbbbbbbbb....",
    ".bbbbbbbbbbb....",
    ".bbbbbbbbbbbb...",
    ".bbbbbbbbbbbbb..",
    "..bbbbbbbbbbbb..",
    "..bbbbb..bbbbb..",
    "...bbb....bbb...",
    "................",
  ])));

// ---------- amazon: the a and the smile ----------
logo("amazon", "Amazon", "big-tech", ["shopping", "aws", "prime", "store"],
  { o: "#232F3E", a: "#FF9900", s: "#E47911" },
  [
    "................",
    "....oooooo......",
    "...o......oo....",
    "..........oo....",
    "....ooooooooo...",
    "...oo.....oo....",
    "...oo....ooo....",
    "....ooooo.ooo...",
    "................",
    ".............o..",
    ".o...........ao.",
    ".oao.......oao..",
    "..oaaoooooaao.o.",
    "...ooaaaaaoo....",
    ".....ooooo......",
    "................",
  ]);

// ---------- meta: the infinity loop, darker on the left like the logo's gradient ----------
{
  const pts = [];
  for (let i = 0; i < 600; i++) { const t = (i / 600) * 2 * Math.PI, q = 1 + Math.sin(t) ** 2; pts.push([7.5 + 6.9 * Math.cos(t) / q, 7.5 + 11 * Math.sin(t) * Math.cos(t) / q, Math.cos(t) > 0]); }
  logo("meta", "Meta", "big-tech", ["facebook", "infinity", "metaverse"],
    { o: "#0064E0", k: "#0081FB" },
    paint((x, y) => {
      let best = 9, right = false;
      for (const [px, py, r] of pts) { const d = Math.hypot(x - px, y - py); if (d < best) { best = d; right = r; } }
      return best <= 0.85 ? (right ? "k" : "o") : null;
    }));
}

// ---------- android: the bot head ----------
logo("android", "Android", "big-tech", ["google", "mobile", "robot", "bugdroid"],
  { o: "#0B3D24", b: "#3DDC84", h: "#A6F2C8", s: "#2BB56A", k: "#0B3D24" },
  over(shade(outline([
    "................",
    "................",
    "................",
    "................",
    "................",
    "......bbbb......",
    "....bbbbbbbb....",
    "...bbbbbbbbbb...",
    "..bbbbbbbbbbbb..",
    "..bbbbbbbbbbbb..",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbbb.",
    "................",
    "................",
    "................",
    "................",
  ])), [
    "................",
    "................",
    "...o........o...",
    "....o......o....",
    ".....o....o.....",
    "................",
    "................",
    "................",
    ".....k....k.....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ]));

// ---------- claude: the spark ----------
{
  const rays = [[-90, 7.2], [-58, 6.2], [-25, 7.4], [8, 6.6], [38, 7.3], [70, 6.4], [100, 7.4], [133, 6.6], [163, 7.3], [-160, 6.4], [-125, 7.2]];
  logo("claude", "Claude", "ai", ["anthropic", "ai", "assistant", "llm", "chatbot"],
    { o: "#D97757", s: "#B85C3E" },
    paint((x, y) => {
      if (Math.hypot(x - 7.5, y - 7.5) <= 1.6) return "o";
      for (const [a, len] of rays) {
        const r = (a * Math.PI) / 180, ex = 7.5 + Math.cos(r) * len, ey = 7.5 + Math.sin(r) * len;
        if (seg(x, y, 7.5, 7.5, ex, ey) <= 0.62) return "o";
      }
      return null;
    }));
}

// ---------- anthropic: A\ ----------
logo("anthropic", "Anthropic", "ai", ["claude", "ai", "research"],
  { o: "#191919" },
  [
    "................",
    "................",
    "................",
    "...oo...oo......",
    "...oo...oo......",
    "..oooo...oo.....",
    "..o..o...oo.....",
    "..o..o....oo....",
    ".oo..oo...oo....",
    ".oooooo....oo...",
    ".o....o....oo...",
    "oo....oo....oo..",
    "oo....oo....oo..",
    "................",
    "................",
    "................",
  ]);

// ---------- openai: the knot, six strokes (shape after Tabler's brand-openai, MIT) ----------
{
  const knot = strokePaths([
    "M11.217 19.384a3.501 3.501 0 0 0 6.783 -1.217v-5.167l-6 -3.35",
    "M5.214 15.014a3.501 3.501 0 0 0 4.446 5.266l4.34 -2.534v-6.946",
    "M6 7.63c-1.391 -.236 -2.787 .395 -3.534 1.689a3.474 3.474 0 0 0 1.271 4.745l4.263 2.514l6 -3.348",
    "M12.783 4.616a3.501 3.501 0 0 0 -6.783 1.217v5.067l6 3.45",
    "M18.786 8.986a3.501 3.501 0 0 0 -4.446 -5.266l-4.34 2.534v6.946",
    "M18 16.302c1.391 .236 2.787 -.395 3.534 -1.689a3.474 3.474 0 0 0 -1.271 -4.745l-4.308 -2.514l-5.955 3.42",
  ], 0.8, 0.62, -1.6, -1.6);
  logo("openai", "OpenAI", "ai", ["chatgpt", "gpt", "ai", "llm"],
    { o: "#000000" },
    paint((x, y) => (knot(x, y) ? "o" : null)));
}

// ---------- gemini: the four-point sparkle ----------
logo("gemini", "Gemini", "ai", ["google", "ai", "bard", "llm"],
  { o: "#1B2A6B", h: "#9CC2FF", b: "#4796E3", s: "#9177C7", a: "#CA6673" },
  outline(paint((x, y) => {
    const dx = Math.abs(x - 7.5), dy = Math.abs(y - 7.5), p = 0.62;
    if (dx ** p + dy ** p > 6.9 ** p) return null;
    const t = x + y;
    return t < 12 ? "h" : t < 17 ? "b" : "s";
  })));

// ---------- whatsapp: bubble with a phone ----------
logo("whatsapp", "WhatsApp", "chat", ["chat", "messaging", "meta", "phone"],
  { o: "#075E54", b: "#25D366", h: "#8BF0B4", s: "#128C7E", k: "#FFFFFF" },
  over(shade(outline(paint((x, y) => (Math.hypot(x - 8, y - 7) <= 6.2 || inPoly([[1, 14.6], [2.6, 10], [5.8, 13]], x + 0.5, y + 0.5) ? "b" : null)))),
    G(
      "................",
      "................",
      "................",
      "................",
      ".....kk.........",
      "....kkk.........",
      "....kkk.........",
      "....kk..........",
      ".....kk.........",
      ".....kkk...kk...",
      "......kkkkkkkk..",
      ".......kkkkkkk..",
      ".........kkk....",
      "................",
      "................",
      "................",
    )));

// ---------- telegram: the paper plane ----------
logo("telegram", "Telegram", "chat", ["chat", "messaging", "plane"],
  { o: "#0E4F7A", b: "#2AABEE", h: "#8AD4FA", s: "#229ED9", k: "#FFFFFF", w: "#C8DAEA" },
  tile(disc(), G(
    "................",
    "................",
    "................",
    "................",
    "...........kk...",
    ".........kkkk...",
    ".......kkk.kk...",
    "....kkkk..kk....",
    "...kkkk..kk.....",
    "......kwwk......",
    ".......wkk......",
    ".......w.k......",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- messenger: bubble with the zigzag, blue to purple to pink ----------
logo("messenger", "Messenger", "chat", ["chat", "facebook", "meta", "messaging"],
  { o: "#2A0F6B", b: "#0099FF", s: "#A033FF", a: "#FF5C87", k: "#FFFFFF" },
  over(outline(paint((x, y) => {
    if (!(Math.hypot(x - 8, y - 7.2) <= 6.4 || (x >= 2 && x <= 4 && y >= 11 && y <= 14 && x - 2 + (y - 11) <= 3))) return null;
    const t = x - y;
    return t < 3 ? "b" : t < 10 ? "s" : "a";
  })), paint((x, y) => {
    const pts = [[3.5, 9.5], [6.5, 6.5], [9, 8.8], [12, 5.5]];
    for (let i = 0; i < 3; i++) if (seg(x, y, ...pts[i], ...pts[i + 1]) <= 0.72) return "k";
    return null;
  })));

// ---------- discord: Clyde ----------
logo("discord", "Discord", "chat", ["chat", "gaming", "voice", "server"],
  { o: "#2A2F8F", b: "#5865F2", h: "#A8B0FF", s: "#4752C4", k: "#FFFFFF" },
  over(shade(outline([
    "................",
    "................",
    "................",
    "...bb......bb...",
    "..bbbbbbbbbbbb..",
    "..bbbbbbbbbbbb..",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbbb.",
    "..bbbb....bbbb..",
    "..bbb......bbb..",
    "................",
    "................",
    "................",
  ])), G(
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "....kk....kk....",
    "....kk....kk....",
    "....kk....kk....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- slack: the pinwheel hash (pill + square per colour) ----------
{
  // [x0, y0, x1, y1, role]; pills get round ends, squares stay square
  const parts = [
    [0, 4, 6, 6, "k", "pill"], [4, 0, 6, 2, "k"],
    [9, 0, 11, 6, "a", "pill"], [13, 4, 15, 6, "a"],
    [9, 9, 15, 11, "s", "pill"], [9, 13, 11, 15, "s"],
    [4, 9, 6, 15, "o", "pill"], [0, 9, 2, 11, "o"],
  ];
  logo("slack", "Slack", "chat", ["chat", "work", "team", "hashtag"],
    { o: "#E01E5A", k: "#36C5F0", a: "#2EB67D", s: "#ECB22E" },
    paint((x, y) => {
      for (const [x0, y0, x1, y1, c, pill] of parts) {
        if (x < x0 || x > x1 || y < y0 || y > y1) continue;
        const corner = (x === x0 || x === x1) && (y === y0 || y === y1);
        if (corner && pill) return null;
        return c;
      }
      return null;
    }));
}

// ---------- wechat: two bubbles, green behind, white in front ----------
logo("wechat", "WeChat", "chat", ["chat", "weixin", "messaging", "china"],
  { o: "#03592E", b: "#07C160", h: "#6EE7A8", s: "#05A350", w: "#FFFFFF", k: "#03592E" },
  [
    "................",
    "...oooooo.......",
    "..ohhhhhhoo.....",
    ".ohbbbbbbbbo....",
    "ohbkbbbbkbbso...",
    "ohbbbbbbbbbso...",
    "ohbbbbbbbooooo..",
    ".ohbbbbbowwwwwo.",
    "..osssssowwwwwwo",
    "..osoooowkwwkwwo",
    "..oo...owwwwwwwo",
    ".......owwwwwwwo",
    "........owwwwwo.",
    ".........ooowwo.",
    "............oo..",
    "................",
  ]);

// ---------- stripe: the S on its tile ----------
logo("stripe", "Stripe", "payments", ["payments", "checkout", "billing"],
  { o: "#2A1F8F", b: "#635BFF", h: "#A9A4FF", s: "#4B44D6", k: "#FFFFFF" },
  tile(sq(2), G(
    "................",
    "................",
    "................",
    "......kkkkk.....",
    ".....kkkkkkk....",
    ".....kk.........",
    ".....kkkkkk.....",
    "......kkkkkk....",
    "...........kk...",
    "....kkkkkkkkk...",
    ".....kkkkkkk....",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- paypal: the double P ----------
logo("paypal", "PayPal", "payments", ["payments", "money", "wallet"],
  { o: "#001C64", b: "#60CDFF", h: "#A9E6FF", a: "#0070E0", k: "#003087" },
  [
    "................",
    "....kkkkkkk.....",
    "....kaaaaaak....",
    "...kaaaaaaaak...",
    "...kaakk.kaak...",
    "...kaak.kbaak...",
    "..kaakkkbbaak...",
    "..kaaaaaaaak....",
    "..kaaaaaaak.....",
    ".kaakkkkkk......",
    ".kaakbbk........",
    ".kaakbk.........",
    "kaak.bk.........",
    "kkkk............",
    "................",
    "................",
  ]);

// ---------- shopify: the bag ----------
logo("shopify", "Shopify", "payments", ["store", "ecommerce", "shop", "bag"],
  { o: "#1E3A0F", b: "#95BF47", h: "#C8E39A", s: "#5E8E3E", k: "#FFFFFF" },
  over(recolor(shade(outline([
    "................",
    "................",
    "................",
    "................",
    "..bbbbbbbbbbb...",
    "..bbbbbbbbbbb...",
    "..bbbbbbbbbbb...",
    ".bbbbbbbbbbbb...",
    ".bbbbbbbbbbbb...",
    ".bbbbbbbbbbbbb..",
    ".bbbbbbbbbbbbb..",
    ".bbbbbbbbbbbbb..",
    "bbbbbbbbbbbbbb..",
    "bbbbbbbbbbbbbb..",
    "................",
    "................",
  ])), "b", "s", (x) => x >= 11), [
    "................",
    ".....ooooo......",
    "....o.....o.....",
    "....o.....o.....",
    "................",
    "................",
    "......kkkk......",
    ".....kk.........",
    ".....kkk........",
    "......kkkk......",
    ".........kk.....",
    ".........kk.....",
    ".....kkkkk......",
    "................",
    "................",
    "................",
  ]));

// ======================= batch 2 (2026-12-21): social =======================

// ---------- facebook: the f in a disc, stem running off the bottom ----------
logo("facebook", "Facebook", "social", ["social", "meta", "fb"],
  { o: "#0A2F7A", b: "#0866FF", h: "#7FAEFF", s: "#0050D0", k: "#FFFFFF" },
  tile(disc(), G(
    "................",
    "................",
    "................",
    "........kkkk....",
    ".......kkkkk....",
    ".......kk.......",
    ".......kk.......",
    ".....kkkkkkk....",
    ".....kkkkkkk....",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
  )));

// ---------- instagram: camera on the sunset gradient ----------
logo("instagram", "Instagram", "social", ["social", "photos", "meta", "camera", "reels"],
  { o: "#4A1666", h: "#FEDA75", w: "#FA7E1E", b: "#D62976", s: "#962FBF", k: "#FFFFFF" },
  over(outline(paint((x, y) => {
    if (!sq(3)(x, y)) return null;
    const t = x - y;
    return t < -7 ? "h" : t < -1 ? "w" : t < 6 ? "b" : "s";
  })), G(
    "................",
    "................",
    "...kkkkkkkkkk...",
    "..k..........k..",
    "..k........k.k..",
    "..k...kkkk...k..",
    "..k..k....k..k..",
    "..k..k....k..k..",
    "..k..k....k..k..",
    "..k..k....k..k..",
    "..k...kkkk...k..",
    "..k..........k..",
    "..k..........k..",
    "...kkkkkkkkkk...",
    "................",
    "................",
  )));

// ---------- x: the hollow stroke and the thin one ----------
{
  const outer = [[0.8, 1], [5.6, 1], [15.2, 15], [10.4, 15]], inner = [[2.6, 2.1], [4.9, 2.1], [13.4, 13.9], [11.1, 13.9]];
  logo("x", "X", "social", ["twitter", "social", "tweet"],
    { o: "#000000" },
    paint((x, y) => {
      const cx = x + 0.5, cy = y + 0.5;
      if (inPoly(outer, cx, cy)) return inPoly(inner, cx, cy) ? null : "o";
      return seg(cx, cy, 14.6, 1, 1.4, 15) <= 0.75 ? "o" : null;
    }));
}

// ---------- threads: the @ loop ----------
logo("threads", "Threads", "social", ["social", "meta", "instagram"],
  { o: "#000000" },
  [
    "................",
    ".....oooooo.....",
    "...oooooooooo...",
    "..ooo......ooo..",
    ".oo..........oo.",
    ".oo...oooo...oo.",
    "oo...oo..oo...oo",
    "oo...o....o...oo",
    "oo...o....o...oo",
    "oo...oo..ooo..oo",
    ".oo...oooo.ooooo",
    ".oo..........oo.",
    "..ooo...........",
    "...oooooooooo...",
    ".....oooooo.....",
    "................",
  ]);

// ---------- tiktok: the note with its cyan and red ghosts ----------
{
  const note = [
    "................",
    "........bb......",
    "........bbb.....",
    "........bbbbb...",
    "........bb.bbb..",
    "........bb...b..",
    "........bb......",
    "........bb......",
    "....bbbbbb......",
    "...bbbbbbb......",
    "..bbb...bb......",
    "..bb....bb......",
    "..bbb..bbb......",
    "...bbbbbb.......",
    "....bbbb........",
    "................",
  ];
  const shift = (rs, dx, dy, c) => paint((x, y) => (rs[y - dy]?.[x - dx] === "b" ? c : null));
  logo("tiktok", "TikTok", "social", ["social", "video", "short video", "music"],
    { k: "#010101", w: "#25F4EE", s: "#FE2C55" },
    over(over(shift(note, -1, 0, "w"), shift(note, 1, 1, "s")), shift(note, 0, 0, "k")));
}

// ---------- youtube: the red play button ----------
logo("youtube", "YouTube", "social", ["video", "google", "play", "stream"],
  { o: "#5A0000", b: "#FF0000", h: "#FF8080", s: "#CC0000", k: "#FFFFFF" },
  tile(sq(3, 1, 3, 14, 12), G(
    "................",
    "................",
    "................",
    "................",
    "................",
    "......k.........",
    "......kkk.......",
    "......kkkkk.....",
    "......kkkkk.....",
    "......kkk.......",
    "......k.........",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- linkedin: in ----------
logo("linkedin", "LinkedIn", "social", ["social", "jobs", "work", "career"],
  { o: "#03294F", b: "#0A66C2", h: "#6FA8E0", s: "#08509A", k: "#FFFFFF" },
  tile(sq(2), G(
    "................",
    "................",
    "................",
    "...kk...........",
    "...kk...........",
    "................",
    "...kk..kk.kkk...",
    "...kk..kkkkkkk..",
    "...kk..kkk..kk..",
    "...kk..kk...kk..",
    "...kk..kk...kk..",
    "...kk..kk...kk..",
    "...kk..kk...kk..",
    "................",
    "................",
    "................",
  )));

// ---------- reddit: Snoo on the orange disc ----------
logo("reddit", "Reddit", "social", ["social", "forum", "community", "snoo"],
  { o: "#6B1D00", b: "#FF4500", h: "#FF9A73", s: "#D63A00", k: "#FFFFFF" },
  tile(disc(), G(
    "................",
    "................",
    "...........kk...",
    ".........kkkk...",
    "........k.......",
    "...k.kkkkkk.k...",
    "....kkkkkkkk....",
    "...kkbbkkbbkk...",
    "...kkbbkkbbkk...",
    "...kkkkkkkkkk...",
    "....kkkkkkkk....",
    ".....kkkkkk.....",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- pinterest: the P with its pin ----------
logo("pinterest", "Pinterest", "social", ["social", "pins", "ideas", "boards"],
  { o: "#5A000E", b: "#E60023", h: "#FF7A90", s: "#B8001C", k: "#FFFFFF" },
  tile(disc(), G(
    "................",
    "................",
    "................",
    ".....kkkkkk.....",
    "....kkkkkkkk....",
    "...kkk....kkk...",
    "...kk......kk...",
    "...kk..kk..kk...",
    "...kkk.kk.kkk...",
    "....kk.kkkkk....",
    ".......kkkk.....",
    "......kk........",
    "......kk........",
    ".....kk.........",
    ".....kk.........",
    "................",
  )));

// ---------- snapchat: the ghost ----------
logo("snapchat", "Snapchat", "social", ["social", "ghost", "snap", "stories"],
  { o: "#000000", b: "#FFFC00", h: "#FFFFA8", s: "#E0DC00" },
  shade(outline([
    "................",
    "................",
    "......bbbb......",
    ".....bbbbbb.....",
    "....bbbbbbbb....",
    "....bbbbbbbb....",
    "....bbbbbbbb....",
    "..bbbbbbbbbbbb..",
    "....bbbbbbbb....",
    "....bbbbbbbb....",
    "...bbbbbbbbbb...",
    ".bbbbbbbbbbbbbb.",
    "..bbbbbbbbbbbb..",
    "....bb.bb.bb....",
    "................",
    "................",
  ])));

// ---------- bluesky: the butterfly ----------
logo("bluesky", "Bluesky", "social", ["social", "butterfly", "bsky", "atproto"],
  { o: "#00306B", b: "#1185FE", h: "#8CC4FF", s: "#0062D1" },
  shade(outline([
    "................",
    "................",
    "................",
    ".bb..........bb.",
    ".bbbb......bbbb.",
    ".bbbbbb..bbbbbb.",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbbb.",
    "..bbbbbbbbbbbb..",
    ".....bbbbbb.....",
    "...bbbbbbbbbb...",
    "..bbbbbbbbbbbb..",
    "..bbbbb..bbbbb..",
    "...bbbb..bbbb...",
    "....bb....bb....",
    "................",
  ])));

// ---------- mastodon: the m in its bubble ----------
logo("mastodon", "Mastodon", "social", ["social", "fediverse", "toot", "decentralized"],
  { o: "#2A1F8F", b: "#6364FF", h: "#A9AAFF", s: "#4B44D6", k: "#FFFFFF" },
  tile((x, y) => sq(3, 1, 1, 14, 12)(x, y) ?? (y === 13 && x >= 3 && x <= 8 ? "b" : null), G(
    "................",
    "................",
    "................",
    "................",
    "....kkk..kkk....",
    "...kkkkkkkkkk...",
    "...kk..kk..kk...",
    "...kk..kk..kk...",
    "...kk..kk..kk...",
    "...kk......kk...",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- twitch: the glitch ----------
logo("twitch", "Twitch", "social", ["stream", "gaming", "live", "video"],
  { o: "#9146FF", w: "#FFFFFF" },
  [
    "................",
    "...ooooooooooooo",
    "..oooooooooooooo",
    ".oowwwwwwwwwwwoo",
    ".oowwwwwwwwwwwoo",
    ".oowwwoowwoowwoo",
    ".oowwwoowwoowwoo",
    ".oowwwoowwoowwoo",
    ".oowwwwwwwwwwwoo",
    ".oowwwwwwwwwwooo",
    ".oowwwwwwwwwoooo",
    ".ooooooooooooo..",
    ".oooooooooooo...",
    "....ooo.........",
    "....oo..........",
    "................",
  ]);

// ---------- tumblr: the t ----------
logo("tumblr", "Tumblr", "social", ["social", "blog", "microblog"],
  { o: "#000814", b: "#001935", h: "#3C5A7A", s: "#000F20", k: "#FFFFFF" },
  tile(sq(2), G(
    "................",
    "................",
    "................",
    ".......kk.......",
    "......kkk.......",
    ".....kkkkkkk....",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk.......",
    ".......kk..k....",
    "........kkkk....",
    "................",
    "................",
    "................",
    "................",
  )));

// ======================= batch 3 (2026-12-21): developer tools =======================

// ---------- github: the Octocat in a disc ----------
logo("github", "GitHub", "developer-tools", ["git", "code", "octocat", "repository"],
  { o: "#000000", b: "#24292F", h: "#57606A", s: "#1B1F23", k: "#FFFFFF" },
  tile(disc(), G(
    "................",
    "................",
    "................",
    "....k......k....",
    "....kk....kk....",
    "....kkkkkkkk....",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "....kkkkkkkk....",
    "......kkkk......",
    "..k...kkkk......",
    "...kkkkkkk......",
    "......kkkk......",
    "......kkkk......",
    "................",
  )));

// ---------- gitlab: the tanuki ----------
logo("gitlab", "GitLab", "developer-tools", ["git", "code", "tanuki", "devops"],
  { o: "#6B1D00", s: "#E24329", b: "#FC6D26", h: "#FCA326" },
  outline([
    "................",
    "..s..........s..",
    "..ss........ss..",
    "..sss......sss..",
    ".ssss......ssss.",
    ".hbbbssssssbbbh.",
    ".hhbbbssssbbbhh.",
    "..hhbbbssbbbhh..",
    "...hhbbssbbhh...",
    "....hbbssbbh....",
    ".....bbssbb.....",
    "......bssb......",
    ".......ss.......",
    "................",
    "................",
    "................",
  ].map((r, y) => r)).slice(0, 16).map((r, y, a) => a[y]));

// ---------- stack-overflow: the tray and the fanned bars ----------
{
  const bars = [[[4, 12.6], [11.1, 12.6]], [[4.3, 9.2], [11.3, 10.6]], [[5.3, 5.9], [11.9, 8.9]], [[7.3, 2.9], [12.8, 7.2]], [[9.9, 0.6], [14, 6]]];
  logo("stack-overflow", "Stack Overflow", "developer-tools", ["questions", "answers", "code", "forum"],
    { o: "#F48024", s: "#BCBBBB" },
    paint((x, y) => {
      if (((x === 1 || x === 13) && y >= 10) || (y === 15 && x >= 1 && x <= 13)) return "s";
      for (const [[x0, y0], [x1, y1]] of bars) if (seg(x, y, x0, y0, x1, y1) <= 0.62) return "o";
      return null;
    }));
}

// ---------- codepen: the wireframe box ----------
{
  const T = [7.5, 1], TR = [14, 4.8], BR = [14, 10.2], B = [7.5, 14], BL = [1, 10.2], TL = [1, 4.8];
  const iT = [7.5, 5], iR = [11, 7.5], iB = [7.5, 10], iL = [4, 7.5];
  const lines = [[T, TR], [TR, BR], [BR, B], [B, BL], [BL, TL], [TL, T], [iT, iR], [iR, iB], [iB, iL], [iL, iT], [T, iT], [iB, B], [TL, iL], [TR, iR], [BL, iL], [BR, iR]];
  logo("codepen", "CodePen", "developer-tools", ["code", "editor", "pen", "frontend"],
    { o: "#000000" },
    paint((x, y) => (lines.some(([[x0, y0], [x1, y1]]) => seg(x, y, x0, y0, x1, y1) <= 0.5) ? "o" : null)));
}

// ---------- vscode: the folded ribbon ----------
logo("vscode", "VS Code", "developer-tools", ["editor", "code", "microsoft", "ide", "visual studio code"],
  { o: "#0B3A5E", b: "#23A9F2", h: "#8ED3FA", s: "#0065A9" },
  recolor(shade(outline([
    "................",
    "...........bb...",
    "..........bbbb..",
    ".b.......bbbbb..",
    ".bb.....bbb.bb..",
    ".bbb...bbb..bb..",
    "..bbb.bbb...bb..",
    "...bbbbb....bb..",
    "...bbbbb....bb..",
    "..bbb.bbb...bb..",
    ".bbb...bbb..bb..",
    ".bb.....bbb.bb..",
    ".b.......bbbbb..",
    "..........bbbb..",
    "...........bb...",
    "................",
  ])), "b", "s", (x) => x >= 12));

// ---------- npm: the n block ----------
logo("npm", "npm", "developer-tools", ["node", "package", "javascript", "registry"],
  { o: "#5A1414", b: "#CB3837", h: "#E8807F", s: "#A32A29", k: "#FFFFFF" },
  tile(sq(0), G(
    "................",
    "................",
    "................",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...kkkkkkkkkk...",
    "...kkkkk..kkk...",
    "...kkkkk..kkk...",
    "...kkkkk..kkk...",
    "...kkkkk..kkk...",
    "...kkkkk..kkk...",
    "...kkkkk..kkk...",
    "................",
    "................",
    "................",
    "................",
  ).map((r) => r.replace(/(?<=k)\.\.(?=k)/, "bb"))));

// ---------- docker: the whale and its containers ----------
logo("docker", "Docker", "developer-tools", ["containers", "whale", "devops", "moby"],
  { o: "#0B3A6B", b: "#2496ED", h: "#8CCBFA", s: "#1D74BE", a: "#2496ED", k: "#0B3A6B" },
  over(shade(outline([
    "................",
    "................",
    "................",
    "................",
    "................",
    "..............b.",
    ".............bb.",
    ".............bb.",
    ".............bb.",
    ".bbbbbbbbbbbbbb.",
    ".bbbbbbbbbbbbb..",
    "..bbbbbbbbbbbb..",
    "...bbbbbbbbbb...",
    ".....bbbbbb.....",
    "................",
    "................",
  ])), [
    "................",
    ".......aa.......",
    ".......aa.......",
    "................",
    "....aa.aa.aa....",
    "....aa.aa.aa....",
    "................",
    ".aa.aa.aa.aa....",
    ".aa.aa.aa.aa....",
    "................",
    "................",
    "...k............",
    "................",
    "................",
    "................",
    "................",
  ]));

// ---------- figma: the five shapes ----------
logo("figma", "Figma", "developer-tools", ["design", "ui", "prototype", "vector"],
  { o: "#F24E1E", h: "#FF7262", a: "#A259FF", w: "#1ABCFE", s: "#0ACF83" },
  [
    "....oooohhhh....",
    "...ooooohhhhh...",
    "...ooooohhhhh...",
    "...ooooohhhhh...",
    "....oooohhhh....",
    "....aaaa.www....",
    "...aaaaawwwww...",
    "...aaaaawwwww...",
    "...aaaaawwwww...",
    "....aaaa.www....",
    "....ssss........",
    "...sssss........",
    "...sssss........",
    "...ssss.........",
    "....ss..........",
    "................",
  ]);

// ---------- notion: the N in its box ----------
logo("notion", "Notion", "developer-tools", ["notes", "docs", "wiki", "workspace"],
  { o: "#000000", w: "#FFFFFF", k: "#000000" },
  over(outline(paint((x, y) => (sq(1, 1, 1, 13, 13)(x, y) ? "w" : null))), [
    "................",
    "...............o",
    "...............o",
    "...kkk...kkk...o",
    "....kk....k....o",
    "....kkk...k....o",
    "....k.kk..k....o",
    "....k..kk.k....o",
    "....k...kkk....o",
    "....k....kk....o",
    "....k.....k....o",
    "...kkk....k....o",
    "...............o",
    "...............o",
    "...............o",
    ".ooooooooooooooo",
  ]));

// ---------- firebase: the flame ----------
logo("firebase", "Firebase", "developer-tools", ["google", "backend", "database", "flame"],
  { o: "#7A2E00", h: "#FFCA28", b: "#FFA000", a: "#F57C00" },
  outline([
    "................",
    "....h...........",
    "....hh..........",
    "....hhh.........",
    "...hhhhh..b.....",
    "...hhhhhh.bb....",
    "...hhhhhhbbbb...",
    "..hhhhhhhbbbbb..",
    "..hhhhhhbbbbbb..",
    "..hhhhhhbbbbbbb.",
    "..hhhhhbbbbbbbb.",
    "..ahhhbbbbbbbbb.",
    "...aaaabbbbbbb..",
    "....aaaaaaaaa...",
    "......aaaaa.....",
    "................",
  ]));

// ---------- supabase: the bolt ----------
logo("supabase", "Supabase", "developer-tools", ["database", "postgres", "backend", "bolt"],
  { o: "#0F3A2E", b: "#3ECF8E", h: "#8BE5BC", s: "#249361" },
  shade(outline([
    "................",
    "..........b.....",
    ".........bb.....",
    "........bbb.....",
    ".......bbbb.....",
    "......bbbbb.....",
    ".....bbbbbb.....",
    "...bbbbbbbbbbb..",
    "...bbbbbbbbbbb..",
    ".....bbbbbb.....",
    ".....bbbbb......",
    ".....bbbb.......",
    ".....bbb........",
    ".....bb.........",
    ".....b..........",
    "................",
  ])));

// ---------- cloudflare: the orange cloud with its lighter puff ----------
{
  const big = outline([
    "................",
    "................",
    "................",
    "................",
    ".......bbbb.....",
    "......bbbbbb....",
    ".....bbbbbbbb...",
    "..bb.bbbbbbbb...",
    ".bbbbbbbbbbbbb..",
    ".bbbbbbbbbbbbb..",
    ".bbbbbbbbbbbbb..",
    "................",
    "................",
    "................",
    "................",
    "................",
  ]);
  const small = outline([
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "...........ww...",
    "..........wwww..",
    "..........wwww..",
    "................",
    "................",
    "................",
    "................",
    "................",
  ]);
  logo("cloudflare", "Cloudflare", "developer-tools", ["cdn", "cloud", "workers", "dns"],
    { o: "#6B2E00", b: "#F38020", h: "#FFB878", s: "#D5650D", w: "#FAAE40" },
    over(shade(big), small));
}

// ---------- vercel: the triangle ----------
logo("vercel", "Vercel", "developer-tools", ["deploy", "hosting", "nextjs", "triangle"],
  { o: "#000000" },
  paint((x, y) => (inPoly([[8, 1.4], [15.4, 14.2], [0.6, 14.2]], x + 0.5, y + 0.5) ? "o" : null)));

// ---------- linear: the disc with speed lines ----------
logo("linear", "Linear", "developer-tools", ["issues", "project", "tracker", "planning"],
  { o: "#5E6AD2" },
  paint((x, y) => {
    if (Math.hypot(x - 7.5, y - 7.5) > 7.3) return null;
    const t = x + y;
    return t <= 12 && t % 3 === 0 ? null : "o";
  }));

// ======================= batch 4 (2026-12-21): apps & stores =======================

// ---------- spotify: three sound waves on the green disc ----------
{
  const arcs = [[7.5, 11.9, 7.25, 0.72, 3, 12], [7.5, 14.4, 6, 0.62, 3.8, 11.2], [7.5, 16.4, 5, 0.52, 4.6, 10.4]];
  logo("spotify", "Spotify", "apps", ["music", "streaming", "podcasts", "playlist"],
    { o: "#0B3D1F", b: "#1ED760", h: "#8CF0B0", s: "#17B04E", k: "#000000" },
    over(shade(outline(paint(disc()))), paint((x, y) => {
      for (const [cx, cy, r, t, x0, x1] of arcs) if (x >= x0 && x <= x1 && Math.abs(Math.hypot(x - cx, y - cy) - r) <= t) return "k";
      return null;
    })));
}

// ---------- netflix: the ribbon N ----------
logo("netflix", "Netflix", "apps", ["movies", "tv", "streaming", "video"],
  { s: "#B1060F", o: "#E50914" },
  paint((x, y) => {
    if (y < 1 || y > 14) return null;
    const d = 3 + ((y - 1) * 7) / 13;
    if (x >= d && x < d + 3) return "o";
    if ((x >= 3 && x <= 5) || (x >= 10 && x <= 12)) return "s";
    return null;
  }));

// ---------- steam: the piston mark ----------
logo("steam", "Steam", "apps", ["games", "valve", "store", "pc gaming"],
  { o: "#000000", b: "#1B2838", h: "#2A475E", s: "#171A21", k: "#FFFFFF" },
  over(shade(outline(paint(disc()))), paint((x, y) => {
    const d1 = Math.hypot(x - 10, y - 5.5), d2 = Math.hypot(x - 4.8, y - 10.2);
    if ((d1 >= 1.7 && d1 <= 2.7) || d1 <= 0.8) return "k";
    if (d2 >= 0.7 && d2 <= 1.8) return "k";
    if (seg(x, y, 8.4, 7.2, 5.8, 9.4) <= 0.75) return "k";
    return null;
  })));

// ---------- xbox: the X on the green sphere ----------
logo("xbox", "Xbox", "apps", ["games", "microsoft", "console", "gaming"],
  { o: "#053B05", b: "#107C10", h: "#5DC25D", s: "#0B5C0B", k: "#FFFFFF" },
  tile(disc(), G(
    "................",
    "................",
    "................",
    "...kk......kk...",
    "....kk....kk....",
    ".....kk..kk.....",
    "......kkkk......",
    ".......kk.......",
    "......kkkk......",
    ".....kk..kk.....",
    "....kk....kk....",
    "...kk......kk...",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- playstation: P and S, traced from the Simple Icons mark (CC0) ----------
logo("playstation", "PlayStation", "apps", ["games", "sony", "console", "ps5"],
  { o: "#00439C" },
  (() => { const ps = pathPolys("M8.984 2.596v17.547l3.915 1.261V6.688c0-.69.304-1.151.794-.991.636.18.76.814.76 1.505v5.875c2.441 1.193 4.362-.002 4.362-3.152 0-3.237-1.126-4.675-4.438-5.827-1.307-.448-3.728-1.186-5.39-1.502zm4.656 16.241l6.296-2.275c.715-.258.826-.625.246-.818-.586-.192-1.637-.139-2.357.123l-4.205 1.5V14.98l.24-.085s1.201-.42 2.913-.615c1.696-.18 3.785.03 5.437.661 1.848.601 2.04 1.472 1.576 2.072-.465.6-1.622 1.036-1.622 1.036l-8.544 3.107V18.86zM1.807 18.6c-1.9-.545-2.214-1.668-1.352-2.32.801-.586 2.16-1.052 2.16-1.052l5.615-2.013v2.313L4.205 17c-.705.271-.825.632-.239.826.586.195 1.637.15 2.343-.12L8.247 17v2.074c-.12.03-.256.044-.39.073-1.939.331-3.996.196-6.038-.479z", 0.667, 0, -0.3); return paint((x, y) => (cover(ps, x, y) >= 0.4 ? "o" : null)); })());

// ---------- google-play: the four-colour triangle ----------
{
  const TL = [1.6, 0.6], BL = [1.6, 15.4], TIP = [15.2, 8], C = [8.6, 8], P1 = [11.4, 5.7], P2 = [11.4, 10.3];
  logo("google-play", "Google Play", "apps", ["store", "android", "apps", "play"],
    { o: "#1F1F1F", b: "#4285F4", h: "#34A853", w: "#EA4335", s: "#FBBC04" },
    outline(paint((x, y) => {
      const p = [x + 0.5, y + 0.5];
      if (!inPoly([[2, 1.6], [2, 14.4], [13.6, 8]], ...p)) return null;
      if (inPoly([TL, BL, C], ...p)) return "b";
      if (inPoly([TL, C, P1], ...p)) return "h";
      if (inPoly([BL, C, P2], ...p)) return "w";
      return "s";
    })));
}

// ---------- app-store: the stick A on the blue tile ----------
logo("app-store", "App Store", "apps", ["apple", "ios", "store", "apps"],
  { o: "#0A3D7A", b: "#1A8CF8", h: "#7CC4FF", s: "#1466D8", k: "#FFFFFF" },
  over(tile(sq(3)), paint((x, y) => {
    if (seg(x, y, 7.6, 3.2, 4.4, 9.4) <= 0.7) return "k";
    if (seg(x, y, 3.6, 11.2, 3.2, 11.9) <= 0.55) return "k";
    if (seg(x, y, 8.2, 4.2, 12, 11.6) <= 0.7) return "k";
    if (y === 9 && x >= 3 && x <= 12) return "k";
    return null;
  })));

// ---------- dropbox: the open box of diamonds ----------
logo("dropbox", "Dropbox", "apps", ["files", "storage", "cloud", "sync"],
  { o: "#0061FF" },
  [
    "...o........o...",
    ".ooooo....ooooo.",
    "ooooooo..ooooooo",
    ".ooooo....ooooo.",
    "...o........o...",
    "................",
    "...o........o...",
    ".ooooo....ooooo.",
    "ooooooo..ooooooo",
    ".ooooo....ooooo.",
    "...o........o...",
    ".......oo.......",
    ".....oooooo.....",
    "...oooooooooo...",
    ".....oooooo.....",
    ".......oo.......",
  ]);

// ---------- medium: the three ellipses ----------
logo("medium", "Medium", "apps", ["blog", "writing", "articles", "publishing"],
  { o: "#000000" },
  paint((x, y) => {
    const e = (cx, cy, rx, ry) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
    return e(3.8, 7.5, 3.9, 4.3) || e(10.3, 7.5, 1.9, 4) || e(14.4, 7.5, 0.9, 3.6) ? "o" : null;
  }));

// ---------- dribbble: the pink ball ----------
logo("dribbble", "Dribbble", "apps", ["design", "portfolio", "shots", "ball"],
  { o: "#6B0F35", b: "#EA4C89", h: "#F7A6C6", s: "#C32361", k: "#6B0F35" },
  over(shade(outline(paint(disc()))), paint((x, y) => {
    if (Math.hypot(x - 7.5, y - 7.5) > 5.8) return null;
    const on = (cx, cy, r) => Math.abs(Math.hypot(x - cx, y - cy) - r) <= 0.55;
    return on(-4, 17, 12.5) || on(17, -3, 12.3) || on(7.5, 26, 15.5) ? "k" : null;
  })));

// ---------- behance: Bē ----------
logo("behance", "Behance", "apps", ["design", "portfolio", "adobe", "creative"],
  { o: "#0A2F7A", b: "#1769FF", h: "#7FAEFF", s: "#0F4FCC", k: "#FFFFFF" },
  tile(sq(2), G(
    "................",
    "................",
    "................",
    "..kkkk...kkkk...",
    "..kk.kk.........",
    "..kk.kk..kkkk...",
    "..kkkk..kk..kk..",
    "..kk.kk.kkkkkk..",
    "..kk.kk.kk......",
    "..kk.kk.kk..kk..",
    "..kkkk...kkkk...",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- zoom: the video camera ----------
logo("zoom", "Zoom", "apps", ["video", "meetings", "calls", "conference"],
  { o: "#0A2A7A", b: "#0B5CFF", h: "#7FA6FF", s: "#0847CC", k: "#FFFFFF" },
  tile(sq(3), G(
    "................",
    "................",
    "................",
    "................",
    "................",
    "..kkkkkkk.......",
    "..kkkkkkkk..k...",
    "..kkkkkkkk.kk...",
    "..kkkkkkkkkkk...",
    "..kkkkkkkk.kk...",
    "..kkkkkkkk..k...",
    "...kkkkkkk......",
    "................",
    "................",
    "................",
    "................",
  ).map((r) => r.replace(/^\.\./, "..").replace(/k{3}\.\.\.$/, (m) => m))));

// ---------- canva: the C on the teal-to-purple disc ----------
logo("canva", "Canva", "apps", ["design", "graphics", "templates"],
  { o: "#2A1466", h: "#00C4CC", b: "#4F7BEA", w: "#7D2AE8", k: "#FFFFFF" },
  over(outline(paint((x, y) => {
    if (!disc()(x, y)) return null;
    const t = x + y;
    return t < 12 ? "h" : t < 18 ? "b" : "w";
  })), G(
    "................",
    "................",
    "................",
    "................",
    "......kkkk......",
    ".....kk..kk.....",
    "....kk..........",
    "....kk..........",
    "....kk..........",
    "....kk..........",
    ".....kk..kk.....",
    "......kkkk......",
    "................",
    "................",
    "................",
    "................",
  )));

// ======================= batch 5 (2026-12-21): languages & frameworks =======================
const hexagon = (x, y) => (Math.abs(x - 7.5) <= 6.5 && Math.abs(y - 7.5) <= 7.4 - Math.abs(x - 7.5) * 0.55 ? "b" : null);
const shield = (x, y) => (inPoly([[1.2, 1], [14.8, 1], [13.6, 12.8], [8, 14.8], [2.4, 12.8]], x + 0.5, y + 0.5) ? "b" : null);
/** a shaded shield whose right half is a second colour (role w), like the HTML5 and CSS3 marks */
const twoTone = (shape, glyph) => over(recolor(recolor(outline(paint(shape)), "b", "w", (x) => x >= 8), "w", "w"), glyph);
const JS_S = ["..kkkk..", ".kk.....", ".kkk....", "..kkk...", "....kk..", "....kk..", ".kkkk..."];

// ---------- javascript: JS on the yellow square ----------
logo("javascript", "JavaScript", "languages", ["js", "web", "ecmascript", "node"],
  { o: "#4A4000", b: "#F7DF1E", h: "#FFF27A", s: "#D9C200", k: "#000000" },
  tile(sq(0), G(
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "......kk..kkkk..",
    "......kk.kk.....",
    "......kk.kkk....",
    "......kk..kkk...",
    "......kk....kk..",
    "..kk..kk....kk..",
    "...kkkk..kkkk...",
    "................",
    "................",
    "................",
  )));

// ---------- typescript: TS on the blue square ----------
logo("typescript", "TypeScript", "languages", ["ts", "javascript", "types", "web"],
  { o: "#0F2E57", b: "#3178C6", h: "#8AB4E6", s: "#235A9A", k: "#FFFFFF" },
  tile(sq(1), G(
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "..kkkkkk..kkkk..",
    "....kk...kk.....",
    "....kk...kkk....",
    "....kk....kkk...",
    "....kk......kk..",
    "....kk......kk..",
    "....kk...kkkk...",
    "................",
    "................",
    "................",
  )));

// ---------- python: the two snakes ----------
logo("python", "Python", "languages", ["py", "snake", "scripting", "data"],
  { o: "#1E3F66", b: "#3776AB", w: "#FFFFFF", a: "#FFD43B", s: "#C9A100" },
  (() => {
    const blue = [
      "................",
      ".....bbbbb......",
      "....bwbbbbb.....",
      "....bbbbbbb.....",
      ".......bbbb.....",
      "..bbbbbbbb......",
      ".bbbbbbbbb......",
      ".bbbbbbbb.......",
      ".bbbb...........",
      ".bbbb...........",
      "..bbb...........",
      "................",
      "................",
      "................",
      "................",
      "................",
    ];
    // the yellow snake is the blue one turned 180 degrees
    return paint((x, y) => {
      const c = blue[y][x], r = blue[15 - y][15 - x];
      return c !== "." ? c : r === "b" ? "a" : r === "w" ? "w" : null;
    });
  })());

// ---------- java: the steaming cup ----------
logo("java", "Java", "languages", ["jvm", "coffee", "oracle", "android"],
  { o: "#1E3A52", b: "#5382A1", h: "#9DBBD1", s: "#3A6585", a: "#E76F00" },
  over(shade(outline([
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "..bbbbbbbbb.....",
    "..bbbbbbbbb.bb..",
    "..bbbbbbbbb..b..",
    "...bbbbbbb..bb..",
    "...bbbbbbbbb....",
    "....bbbbbbb.....",
    ".bbbbbbbbbbbbb..",
    "................",
    "................",
  ])), [
    "................",
    ".......a........",
    "......a..a......",
    "......a.a.......",
    ".......a.a......",
    "......a..a......",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  ]));

// ---------- kotlin: the notched square ----------
logo("kotlin", "Kotlin", "languages", ["android", "jvm", "jetbrains", "kmp"],
  { o: "#7F52FF", k: "#C711E1", a: "#E44857" },
  paint((x, y) => {
    if (x < 1 || x > 14 || y < 1 || y > 14) return null;
    if (inPoly([[15.5, 0.5], [8, 8], [15.5, 15.5]], x + 0.5, y + 0.5)) return null;
    const t = x - y;
    return t > 2 ? "o" : t > -5 ? "k" : "a";
  }));

// ---------- swift: the bird on the orange tile, bird traced from the Simple Icons mark (CC0) ----------
{
  const [, bird] = pathPolys("M7.508 0c-.287 0-.573 0-.86.002-.241.002-.483.003-.724.01-.132.003-.263.009-.395.015A9.154 9.154 0 0 0 4.348.15 5.492 5.492 0 0 0 2.85.645 5.04 5.04 0 0 0 .645 2.848c-.245.48-.4.972-.495 1.5-.093.52-.122 1.05-.136 1.576a35.2 35.2 0 0 0-.012.724C0 6.935 0 7.221 0 7.508v8.984c0 .287 0 .575.002.862.002.24.005.481.012.722.014.526.043 1.057.136 1.576.095.528.25 1.02.495 1.5a5.03 5.03 0 0 0 2.205 2.203c.48.244.97.4 1.498.495.52.093 1.05.124 1.576.138.241.007.483.009.724.01.287.002.573.002.86.002h8.984c.287 0 .573 0 .86-.002.241-.001.483-.003.724-.01a10.523 10.523 0 0 0 1.578-.138 5.322 5.322 0 0 0 1.498-.495 5.035 5.035 0 0 0 2.203-2.203c.245-.48.4-.972.495-1.5.093-.52.124-1.05.138-1.576.007-.241.009-.481.01-.722.002-.287.002-.575.002-.862V7.508c0-.287 0-.573-.002-.86a33.662 33.662 0 0 0-.01-.724 10.5 10.5 0 0 0-.138-1.576 5.328 5.328 0 0 0-.495-1.5A5.039 5.039 0 0 0 21.152.645 5.32 5.32 0 0 0 19.654.15a10.493 10.493 0 0 0-1.578-.138 34.98 34.98 0 0 0-.722-.01C17.067 0 16.779 0 16.492 0H7.508zm6.035 3.41c4.114 2.47 6.545 7.162 5.549 11.131-.024.093-.05.181-.076.272l.002.001c2.062 2.538 1.5 5.258 1.236 4.745-1.072-2.086-3.066-1.568-4.088-1.043a6.803 6.803 0 0 1-.281.158l-.02.012-.002.002c-2.115 1.123-4.957 1.205-7.812-.022a12.568 12.568 0 0 1-5.64-4.838c.649.48 1.35.902 2.097 1.252 3.019 1.414 6.051 1.311 8.197-.002C9.651 12.73 7.101 9.67 5.146 7.191a10.628 10.628 0 0 1-1.005-1.384c2.34 2.142 6.038 4.83 7.365 5.576C8.69 8.408 6.208 4.743 6.324 4.86c4.436 4.47 8.528 6.996 8.528 6.996.154.085.27.154.36.213.085-.215.16-.437.224-.668.708-2.588-.09-5.548-1.893-7.992z", 0.667, 0, 0);
  logo("swift", "Swift", "languages", ["apple", "ios", "macos", "bird"],
    { o: "#6B1A0A", b: "#F05138", h: "#FF9A88", s: "#C93A24", k: "#FFFFFF" },
    over(tile(sq(3)), paint((x, y) => (x >= 1 && x <= 14 && y >= 1 && y <= 14 && cover([bird], x, y) >= 0.45 ? "k" : null))));
}

// ---------- go: GO with speed lines ----------
logo("go", "Go", "languages", ["golang", "google", "gopher"],
  { o: "#00ADD8" },
  [
    "................",
    "................",
    "................",
    "................",
    "....oooo...oooo.",
    "...oo..oo.oo..oo",
    "oo.oo.....oo..oo",
    "...oo.ooo.oo..oo",
    "oo.oo..oo.oo..oo",
    "...oo..oo.oo..oo",
    "....oooo...oooo.",
    "................",
    "................",
    "................",
    "................",
    "................",
  ].map((r, y, a) => a[(y + 15) % 16]));

// ---------- rust: R in the gear ----------
logo("rust", "Rust", "languages", ["cargo", "crab", "systems", "ferris"],
  { o: "#000000" },
  over(paint((x, y) => {
    const d = Math.hypot(x - 7.5, y - 7.5), a = ang(x, y) + 180;
    if (d >= 4.7 && d <= 6.2) return "o";
    if (d > 6.2 && d <= 7.5 && Math.floor((a + 9) / 36) % 1 === 0 && ((a + 9) % 36) < 18) return "o";
    return null;
  }), [
    "................",
    "................",
    "................",
    "................",
    "................",
    ".....oooo.......",
    ".....o...o......",
    ".....oooo.......",
    ".....o.o........",
    ".....o..o.......",
    ".....o...o......",
    "................",
    "................",
    "................",
    "................",
    "................",
  ]));

// ---------- c, cpp, csharp: letters on hexagons ----------
logo("c", "C", "languages", ["c language", "systems", "programming"],
  { o: "#14205E", b: "#283593", h: "#7986CB", s: "#1A237E", k: "#FFFFFF" },
  tile(hexagon, G(
    "................",
    "................",
    "................",
    "................",
    "......kkkk......",
    ".....kk..kk.....",
    "....kk..........",
    "....kk..........",
    "....kk..........",
    "....kk..........",
    ".....kk..kk.....",
    "......kkkk......",
    "................",
    "................",
    "................",
    "................",
  )));
logo("cpp", "C++", "languages", ["c plus plus", "systems", "programming"],
  { o: "#00264D", b: "#00599C", h: "#5B9BD5", s: "#004482", k: "#FFFFFF" },
  tile(hexagon, G(
    "................",
    "................",
    "................",
    "................",
    ".....kkkk.......",
    "....kk..k.......",
    "...kk...........",
    "...kk.....k..k..",
    "...kk....kkkkkk.",
    "...kk.....k..k..",
    "....kk..k.......",
    ".....kkkk.......",
    "................",
    "................",
    "................",
    "................",
  )));
logo("csharp", "C#", "languages", ["c sharp", "dotnet", "microsoft", "unity"],
  { o: "#2E0E36", b: "#68217A", h: "#B07CC0", s: "#511A60", k: "#FFFFFF" },
  tile(hexagon, G(
    "................",
    "................",
    "................",
    "................",
    ".....kkkk.......",
    "....kk..k.......",
    "...kk.....k.k...",
    "...kk....kkkkk..",
    "...kk.....k.k...",
    "...kk....kkkkk..",
    "....kk..k.k.k...",
    ".....kkkk.......",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- php: php in the purple ellipse ----------
logo("php", "PHP", "languages", ["web", "backend", "laravel", "wordpress"],
  { o: "#2E3060", b: "#777BB4", h: "#B4B7DA", s: "#5A5E9A", k: "#1A1A2E" },
  tile((x, y) => (((x - 7.5) / 6.5) ** 2 + ((y - 7.5) / 4.3) ** 2 <= 1 ? "b" : null), G(
    "................",
    "................",
    "................",
    "................",
    "................",
    ".......k........",
    "...kkk.kkk.kkk..",
    "...k.k.k.k.k.k..",
    "...kkk.k.k.kkk..",
    "...k.......k....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- ruby: the gem ----------
logo("ruby", "Ruby", "languages", ["rails", "gem", "scripting"],
  { o: "#4A0A07", h: "#FF6A5E", b: "#CC342D", s: "#8B1A13", w: "#FFB3AD" },
  outline(paint((x, y) => {
    const m = [
      "................",
      "................",
      "................",
      "....bbbbbbbb....",
      "...bbbbbbbbbb...",
      "..bbbbbbbbbbbb..",
      "..bbbbbbbbbbbb..",
      "...bbbbbbbbbb...",
      "....bbbbbbbb....",
      ".....bbbbbb.....",
      "......bbbb......",
      ".......bb.......",
      "................",
      "................",
      "................",
      "................",
    ][y][x];
    if (m !== "b") return null;
    if (y === 5) return "s";
    if (y < 5) return x < 6 ? "w" : x < 10 ? "h" : "b";
    return x < 8 ? "b" : "s";
  })).map((r, y, a) => a[(y + 15) % 16]));

// ---------- dart: fins, inner triangle and body, traced from the logo's regions ----------
{
  const A = [2.85, 2.85];
  const regions = [
    ["s", [A, [8.7, 0.15], [9.9, 0.6], [12.6, 3.3], [12.4, 2.85]]], // top fin, light
    ["o", [A, [0.3, 8.2], [0.15, 8.85], [0.6, 10], [3.3, 12.75], [2.85, 12.75]]], // left fin, dark
    ["a", [A, [2.85, 12.75], [3.3, 13.2], [13.2, 13.2]]], // inner triangle, light
    ["o", [A, [12.4, 2.85], [12.6, 3.3], [16, 6.75], [16, 13.2], [13.2, 13.2]]], // body, dark
    ["s", [[3.3, 13.2], [6.6, 16], [13.2, 16], [13.2, 13.2]]], // bottom, light
  ];
  logo("dart", "Dart", "languages", ["flutter", "google", "programming"],
    { o: "#01579B", s: "#40C4FF", a: "#29B6F6" },
    paint((x, y) => {
      let best = null, most = 0, total = 0;
      for (const [role, poly] of regions) { const c = cover([poly], x, y); total += c; if (c > most) { most = c; best = role; } }
      return total >= 0.45 ? best : null;
    }));
}

// ---------- html, css: the shields ----------
logo("html", "HTML", "languages", ["html5", "web", "markup"],
  { o: "#5A1A00", b: "#E34F26", w: "#F06529", k: "#FFFFFF" },
  twoTone(shield, G(
    "................",
    "................",
    "................",
    ".....kkkkkk.....",
    ".....kk.........",
    ".....kkkkkk.....",
    ".........kk.....",
    ".........kk.....",
    ".........kk.....",
    ".....kkkkkk.....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));
logo("css", "CSS", "languages", ["css3", "web", "styles"],
  { o: "#0A2E4D", b: "#1572B6", w: "#33A9DC", k: "#FFFFFF" },
  twoTone(shield, G(
    "................",
    "................",
    "................",
    ".....kkkkkk.....",
    ".........kk.....",
    ".......kkkk.....",
    ".........kk.....",
    ".........kk.....",
    ".........kk.....",
    ".....kkkkkk.....",
    "................",
    "................",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- react: the atom, orbits traced one pixel wide ----------
logo("react", "React", "languages", ["javascript", "frontend", "ui", "meta"],
  { o: "#61DAFB" },
  (() => {
    const g = paint((x, y) => (x >= 7 && x <= 8 && y >= 7 && y <= 8 ? "o" : null)).map((r) => [...r]);
    for (const deg of [0, 60, 120]) {
      const t = (deg * Math.PI) / 180;
      for (let k = 0; k < 2000; k++) {
        const a = (k / 2000) * 2 * Math.PI, u = 7.4 * Math.cos(a), v = 2.75 * Math.sin(a);
        const px = Math.floor(8 + u * Math.cos(t) - v * Math.sin(t)), py = Math.floor(8 + u * Math.sin(t) + v * Math.cos(t));
        if (px >= 0 && px < 16 && py >= 0 && py < 16) g[py][px] = "o";
      }
    }
    return rows(g);
  })());

// ---------- vue: the two Vs ----------
logo("vue", "Vue", "languages", ["vuejs", "javascript", "frontend"],
  { o: "#41B883", s: "#34495E" },
  paint((x, y) => {
    const p = [x + 0.5, y + 0.5];
    if (!inPoly([[0, 1.5], [16, 1.5], [8, 15]], ...p)) return null;
    if (!inPoly([[3.4, 1.5], [12.6, 1.5], [8, 9.6]], ...p)) return "o";
    if (!inPoly([[6.4, 1.5], [9.6, 1.5], [8, 4.6]], ...p)) return "s";
    return null;
  }));

// ---------- angular: the A on the shield ----------
logo("angular", "Angular", "languages", ["javascript", "typescript", "frontend", "google"],
  { o: "#5A0014", b: "#DD0031", w: "#C3002F", k: "#FFFFFF" },
  twoTone((x, y) => (inPoly([[8, 0.4], [15.2, 3], [14, 12.2], [8, 15.6], [2, 12.2], [0.8, 3]], x + 0.5, y + 0.5) ? "b" : null), G(
    "................",
    "................",
    "................",
    ".......kk.......",
    "......kkkk......",
    "......kkkk......",
    ".....kk..kk.....",
    ".....kk..kk.....",
    "....kkkkkkkk....",
    "....kk....kk....",
    "...kk......kk...",
    "...kk......kk...",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- svelte: the S link, traced from the Simple Icons mark (CC0) ----------
{
  const [sShape, link] = pathPolys("M10.354 21.125a4.44 4.44 0 0 1-4.765-1.767 4.109 4.109 0 0 1-.703-3.107 3.898 3.898 0 0 1 .134-.522l.105-.321.287.21a7.21 7.21 0 0 0 2.186 1.092l.208.063-.02.208a1.253 1.253 0 0 0 .226.83 1.337 1.337 0 0 0 1.435.533 1.231 1.231 0 0 0 .343-.15l5.59-3.562a1.164 1.164 0 0 0 .524-.778 1.242 1.242 0 0 0-.211-.937 1.338 1.338 0 0 0-1.435-.533 1.23 1.23 0 0 0-.343.15l-2.133 1.36a4.078 4.078 0 0 1-1.135.499 4.44 4.44 0 0 1-4.765-1.766 4.108 4.108 0 0 1-.702-3.108 3.855 3.855 0 0 1 1.742-2.582l5.589-3.563a4.072 4.072 0 0 1 1.135-.499 4.44 4.44 0 0 1 4.765 1.767 4.109 4.109 0 0 1 .703 3.107 3.943 3.943 0 0 1-.134.522l-.105.321-.286-.21a7.204 7.204 0 0 0-2.187-1.093l-.208-.063.02-.207a1.255 1.255 0 0 0-.226-.831 1.337 1.337 0 0 0-1.435-.532 1.231 1.231 0 0 0-.343.15L8.62 9.368a1.162 1.162 0 0 0-.524.778 1.24 1.24 0 0 0 .211.937 1.338 1.338 0 0 0 1.435.533 1.235 1.235 0 0 0 .344-.151l2.132-1.36a4.067 4.067 0 0 1 1.135-.498 4.44 4.44 0 0 1 4.765 1.766 4.108 4.108 0 0 1 .702 3.108 3.857 3.857 0 0 1-1.742 2.583l-5.589 3.562a4.072 4.072 0 0 1-1.135.499m10.358-17.95C18.484-.015 14.082-.96 10.9 1.068L5.31 4.63a6.412 6.412 0 0 0-2.896 4.295 6.753 6.753 0 0 0 .666 4.336 6.43 6.43 0 0 0-.96 2.396 6.833 6.833 0 0 0 1.168 5.167c2.229 3.19 6.63 4.135 9.812 2.108l5.59-3.562a6.41 6.41 0 0 0 2.896-4.295 6.756 6.756 0 0 0-.665-4.336 6.429 6.429 0 0 0 .958-2.396 6.831 6.831 0 0 0-1.167-5.168Z", 0.667, 0, 0);
  logo("svelte", "Svelte", "languages", ["javascript", "frontend", "sveltekit"],
    { o: "#6B1A00", b: "#FF3E00", h: "#FF9A73", s: "#CC3200", k: "#FFFFFF" },
    over(shade(outline(paint((x, y) => (cover([link], x, y) >= 0.45 ? "b" : null)))), paint((x, y) => (cover([sShape], x, y) >= 0.5 && cover([link], x, y) >= 0.45 ? "k" : null))));
}

// ---------- nextjs: the N in the black disc ----------
logo("nextjs", "Next.js", "languages", ["react", "vercel", "framework", "javascript"],
  { o: "#000000", b: "#111111", h: "#444444", s: "#000000", k: "#FFFFFF" },
  tile(disc(), G(
    "................",
    "................",
    "................",
    "................",
    "....kk....kk....",
    "....kkk...kk....",
    "....kkkk..kk....",
    "....kk.kk.kk....",
    "....kk..kkkk....",
    "....kk...kk.....",
    "....kk....kk....",
    "....kk.....kk...",
    "................",
    "................",
    "................",
    "................",
  )));

// ---------- nodejs: the green hexagon ----------
logo("nodejs", "Node.js", "languages", ["node", "javascript", "backend", "npm"],
  { o: "#1E3A14", b: "#5FA04E", h: "#A6D395", s: "#3E7A30", k: "#FFFFFF" },
  tile(hexagon, G(
    "................",
    "................",
    "................",
    "................",
    "................",
    "......kk.kkkk...",
    "......kk.k......",
    "......kk.kkkk...",
    "......kk....k...",
    "...kk.kk....k...",
    "....kkk..kkkk...",
    "................",
    "................",
    "................",
    "................",
    "................",
  ).map((r) => r.slice(1) + ".")));

// ---------- flutter: the chevrons ----------
logo("flutter", "Flutter", "languages", ["dart", "google", "mobile", "cross-platform"],
  { o: "#47C5FB", k: "#0553B1" },
  paint((x, y) => {
    const p = [x + 0.5, y + 0.5];
    if (inPoly([[10, 0], [2, 8], [4.5, 10.5], [15, 0]], ...p)) return "o";
    if (inPoly([[10, 7.4], [5.7, 11.7], [10, 16], [15, 16], [10.7, 11.7], [15, 7.4]], ...p)) return p[1] < 11.7 ? "o" : "k";
    return null;
  }));

// ---------- tailwind: the two waves, traced from the mark ----------
{
  const waves = pathPolys("M12.001 4.8c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624C13.666 10.618 15.027 12 18.001 12c3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C16.337 6.182 14.976 4.8 12.001 4.8zm-6 7.2c-3.2 0-5.2 1.6-6 4.8 1.2-1.6 2.6-2.2 4.2-1.8.913.228 1.565.89 2.288 1.624 1.177 1.194 2.538 2.576 5.512 2.576 3.2 0 5.2-1.6 6-4.8-1.2 1.6-2.6 2.2-4.2 1.8-.913-.228-1.565-.89-2.288-1.624C10.337 13.382 8.976 12 6.001 12z", 0.667, 0, -0.5);
  logo("tailwind", "Tailwind CSS", "languages", ["css", "utility", "frontend"],
    { o: "#38BDF8" },
    paint((x, y) => (cover(waves, x, y) >= 0.3 ? "o" : null)));
}

// ---------- linux: Tux ----------
logo("linux", "Linux", "languages", ["tux", "penguin", "kernel", "os", "open source"],
  { o: "#000000", w: "#FFFFFF", a: "#FCC624", s: "#D9A400" },
  [
    "................",
    "......oooo......",
    ".....oooooo.....",
    ".....owoowo.....",
    ".....oooooo.....",
    ".....oaaaao.....",
    "....ooosaooo....",
    "....owwwwwwo....",
    "...owwwwwwwwo...",
    "...owwwwwwwwo...",
    "..oowwwwwwwwoo..",
    "..oowwwwwwwwoo..",
    "..oowwwwwwwwoo..",
    "...aaowwwwoaa...",
    "..aaaaoooo.aaaa.",
    "................",
  ].map((r) => r.slice(0, 16)));
