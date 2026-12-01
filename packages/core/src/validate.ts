import { ANIM_STATES, ROLES, SIZES, type IconSource } from "./types";

const NAME = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const FRAME_ID = /^[a-z][a-z0-9-]*$/;
const HEX = /^#[0-9a-fA-F]{6}$/;
const CELL = new Set<string>([".", ...ROLES]);

export class IconError extends Error {
  constructor(
    readonly icon: string,
    readonly problems: string[],
  ) {
    super(`${icon}: ${problems.length} problem(s)\n  - ${problems.join("\n  - ")}`);
  }
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Checks an icon's structure. Returns a list of problems; empty means valid. */
export function validateIcon(input: unknown): string[] {
  const p: string[] = [];
  if (!isObj(input)) return ["icon must be a JSON object"];
  const src = input as Partial<IconSource>;

  if (typeof src.name !== "string" || !NAME.test(src.name)) p.push(`name must be kebab-case, got ${JSON.stringify(src.name)}`);
  if (src.title !== undefined && typeof src.title !== "string") p.push("title must be a string");
  if (!Array.isArray(src.tags) || !src.tags.every((t) => typeof t === "string")) p.push("tags must be an array of strings");
  if (typeof src.category !== "string" || !src.category) p.push("category must be a non-empty string");
  const size = src.size;
  if (!(SIZES as readonly number[]).includes(size as number)) p.push(`size must be one of ${SIZES.join(", ")}, got ${size}`);
  const n = typeof size === "number" ? size : 16;

  if (src.colors !== undefined) {
    if (!isObj(src.colors)) p.push("colors must be an object");
    else
      for (const [k, v] of Object.entries(src.colors)) {
        if (!(ROLES as readonly string[]).includes(k)) p.push(`colors.${k}: unknown role (use ${ROLES.join(", ")})`);
        if (typeof v !== "string" || !HEX.test(v)) p.push(`colors.${k}: must be #RRGGBB`);
      }
  }

  const checkRow = (row: unknown, where: string) => {
    if (typeof row !== "string") return p.push(`${where}: must be a string`);
    if (row.length !== n) p.push(`${where}: has ${row.length} cells, expected ${n}`);
    const bad = [...row].filter((c) => !CELL.has(c));
    if (bad.length) p.push(`${where}: unknown cell(s) ${[...new Set(bad)].map((c) => JSON.stringify(c)).join(" ")} (use . ${ROLES.join(" ")})`);
  };
  const checkGrid = (g: unknown, where: string) => {
    if (!Array.isArray(g)) return p.push(`${where}: must be an array of ${n} rows`);
    if (g.length !== n) p.push(`${where}: has ${g.length} rows, expected ${n}`);
    g.forEach((r, i) => checkRow(r, `${where}[${i}]`));
  };
  checkGrid(src.base, "base");
  if (Array.isArray(src.base) && src.base.every((r) => typeof r === "string" && /^\.*$/.test(r))) p.push("base is empty");

  const frameIds = new Set<string>(["base"]);
  if (src.frames !== undefined) {
    if (!isObj(src.frames)) p.push("frames must be an object");
    else {
      for (const id of Object.keys(src.frames)) frameIds.add(id);
      for (const [id, f] of Object.entries(src.frames)) {
        const at = `frames.${id}`;
        if (id === "base") p.push(`${at}: "base" is reserved`);
        if (!FRAME_ID.test(id)) p.push(`${at}: id must be lowercase letters, digits, dashes`);
        if (!isObj(f)) {
          p.push(`${at}: must be an object`);
          continue;
        }
        const keys = Object.keys(f);
        const unknown = keys.filter((k) => !["from", "shift", "rows", "grid"].includes(k));
        if (unknown.length) p.push(`${at}: unknown key(s) ${unknown.join(", ")}`);
        if (f.grid !== undefined) {
          if (keys.some((k) => k !== "grid")) p.push(`${at}: grid can't be combined with from/shift/rows`);
          checkGrid(f.grid, `${at}.grid`);
        } else if (!keys.length) p.push(`${at}: needs from, shift, rows or grid`);
        if (f.from !== undefined && typeof f.from !== "string") p.push(`${at}.from must be a frame id`);
        if (f.shift !== undefined) {
          const s = f.shift;
          if (!Array.isArray(s) || s.length !== 2 || !s.every((v) => Number.isInteger(v) && Math.abs(v as number) < n))
            p.push(`${at}.shift must be [dx, dy] integers`);
        }
        if (f.rows !== undefined) {
          if (!isObj(f.rows)) p.push(`${at}.rows must be an object of {rowIndex: row}`);
          else
            for (const [r, row] of Object.entries(f.rows)) {
              const i = Number(r);
              if (!Number.isInteger(i) || i < 0 || i >= n) p.push(`${at}.rows.${r}: row index must be 0-${n - 1}`);
              checkRow(row, `${at}.rows.${r}`);
            }
        }
      }
      for (const [id, f] of Object.entries(src.frames))
        if (isObj(f) && typeof f.from === "string" && !frameIds.has(f.from)) p.push(`frames.${id}.from: unknown frame "${f.from}"`);
      // cycles
      const fr = src.frames as Record<string, { from?: string }>;
      for (const id of Object.keys(fr)) {
        const seen = new Set<string>();
        let cur: string | undefined = id;
        while (cur && cur !== "base" && fr[cur]) {
          if (seen.has(cur)) {
            p.push(`frames.${id}: "from" chain loops (${[...seen, cur].join(" -> ")})`);
            break;
          }
          seen.add(cur);
          cur = fr[cur]?.from ?? "base";
        }
      }
    }
  }

  if (src.animations !== undefined) {
    if (!isObj(src.animations)) p.push("animations must be an object");
    else
      for (const [state, a] of Object.entries(src.animations)) {
        const at = `animations.${state}`;
        if (!(ANIM_STATES as readonly string[]).includes(state)) p.push(`${at}: state must be one of ${ANIM_STATES.join(", ")}`);
        if (!isObj(a) || !Array.isArray(a.seq) || a.seq.length === 0) {
          p.push(`${at}.seq must be a non-empty array of [frameId, ms]`);
          continue;
        }
        a.seq.forEach((step: unknown, i: number) => {
          if (!Array.isArray(step) || step.length !== 2) return p.push(`${at}.seq[${i}] must be [frameId, ms]`);
          const [id, ms] = step as [unknown, unknown];
          if (typeof id !== "string" || !frameIds.has(id)) p.push(`${at}.seq[${i}]: unknown frame ${JSON.stringify(id)}`);
          if (!Number.isInteger(ms) || (ms as number) < 16 || (ms as number) > 10000) p.push(`${at}.seq[${i}]: ms must be an integer 16-10000`);
        });
        if (a.loop !== undefined && typeof a.loop !== "boolean") p.push(`${at}.loop must be true or false`);
      }
  }
  return p;
}

/** Validates and returns the icon typed, or throws IconError listing every problem. */
export function parseIcon(input: unknown, label = "icon"): IconSource {
  const problems = validateIcon(input);
  const name = isObj(input) && typeof input.name === "string" ? input.name : label;
  if (problems.length) throw new IconError(name, problems);
  return input as unknown as IconSource;
}
