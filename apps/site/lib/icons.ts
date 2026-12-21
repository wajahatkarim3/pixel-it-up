import "server-only";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ANIM_STATES, compileIcon, pascal } from "@pixelitup/core";

/** One entry in the catalog: an icon from icons/ or a brand logo from brands/. */
export interface Entry {
  /** URL and key: "cat", "github-logo". Never clashes between icons and logos. */
  slug: string;
  /** Name the component registry knows: icon name, or brand file name ("github"). */
  name: string;
  kind: "icon" | "brand";
  title: string;
  /** Named export: CatIcon, GithubLogo. */
  component: string;
  tags: string[];
  section: string;
  tab: string;
  /** Animation states this icon has, e.g. ["hover"]. Empty = static. */
  states: string[];
  /** Has a switchable face (the face prop does something). */
  face: boolean;
  /** Its idle animation is only an eye blink (base, then blink). On an icon with a switchable face, it shows only with the face on. */
  blink: boolean;
}

export interface Section {
  id: string;
  label: string;
  tab: string;
  count: number;
}
export interface Tab {
  id: string;
  label: string;
  count: number;
  /** Slug of the icon shown on the tab. */
  sample: string;
}

// Sections in display order (the `category` in each JSON file), grouped into tabs.
const SECTIONS: [id: string, label: string, tab: string][] = [
  ["interface", "Interface", "ui"],
  ["actions", "Actions", "ui"],
  ["arrows", "Arrows", "ui"],
  ["media", "Media", "ui"],
  ["communication", "Communication", "ui"],
  ["files", "Files", "ui"],
  ["devices", "Devices", "ui"],
  ["commerce", "Shopping & money", "ui"],
  ["status", "Status", "ui"],
  ["people", "People", "ui"],
  ["time", "Time", "ui"],
  ["security", "Security", "ui"],
  ["charts", "Charts", "ui"],
  ["maps", "Maps & places", "ui"],
  ["design", "Design & text", "ui"],
  ["development", "Development", "ui"],
  ["nature", "Weather & nature", "ui"],
  ["objects", "Objects", "ui"],
  ["characters", "Characters", "characters"],
  ["animals", "Animals", "animals"],
  ["food", "Food & drink", "food"],
  ["emoji", "Emoji", "emoji"],
  ["vehicles", "Vehicles", "vehicles"],
  ["celebrations", "Celebrations", "life"],
  ["home", "Home & life", "life"],
  ["health", "Health", "life"],
  ["science", "Science & school", "life"],
  ["sports", "Sports & games", "life"],
  ["big-tech", "Big tech", "brands"],
  ["ai", "AI", "brands"],
  ["social", "Social", "brands"],
  ["chat", "Chat", "brands"],
  ["developer-tools", "Developer tools", "brands"],
  ["apps", "Apps & stores", "brands"],
  ["payments", "Payments", "brands"],
  ["languages", "Languages & frameworks", "languages"],
];
const TABS: [id: string, label: string, sample: string][] = [
  ["all", "All", "star"],
  ["ui", "UI", "settings"],
  ["characters", "Characters", "astronaut"],
  ["animals", "Animals", "cat"],
  ["food", "Food", "pizza"],
  ["emoji", "Emoji", "happy"],
  ["vehicles", "Vehicles", "rocket"],
  ["life", "Life & fun", "balloon"],
  ["brands", "Brands", "github-logo"],
  ["languages", "Languages", "javascript-logo"],
];

const ROOT = join(process.cwd(), "../..");
const read = (dir: string) =>
  readdirSync(join(ROOT, dir))
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => JSON.parse(readFileSync(join(ROOT, dir, f), "utf8")));

/** True when an animation only shows "base" and "blink". */
function isBlink(anim: { seq?: [string, number][] } | undefined) {
  const frames = (anim?.seq ?? []).map(([f]) => f);
  return frames.length > 0 && frames.every((f) => f === "base" || f === "blink");
}

let cache: { entries: Entry[]; sections: Section[]; tabs: Tab[] } | null = null;

/** Read and compile every icon and logo at build time. Runs once per build, never per visitor. */
export function loadCatalog() {
  if (cache) return cache;
  const sectionOf = new Map(SECTIONS.map(([id, , tab]) => [id, tab]));
  const entries: Entry[] = [];
  for (const [dir, kind] of [["icons", "icon"], ["brands", "brand"]] as const) {
    for (const raw of read(dir)) {
      const slug = kind === "brand" ? `${raw.name}-logo` : raw.name;
      const icon = compileIcon({ ...raw, name: slug });
      const tab = sectionOf.get(icon.category);
      if (!tab) throw new Error(`${dir}/${raw.name}.json: category "${icon.category}" has no section in apps/site/lib/icons.ts`);
      entries.push({
        slug,
        name: raw.name,
        kind,
        title: icon.title,
        component: pascal(slug) + (kind === "icon" ? "Icon" : ""),
        tags: icon.tags,
        section: icon.category,
        tab,
        states: ANIM_STATES.filter((s) => icon.animations[s]),
        face: icon.hasFace,
        blink: isBlink(raw.animations?.idle),
      });
    }
  }
  const order = new Map(SECTIONS.map(([id], i) => [id, i]));
  entries.sort((a, b) => order.get(a.section)! - order.get(b.section)! || a.slug.localeCompare(b.slug));
  const count = (f: (e: Entry) => boolean) => entries.filter(f).length;
  const sections = SECTIONS.map(([id, label, tab]) => ({ id, label, tab, count: count((e) => e.section === id) })).filter((s) => s.count);
  const tabs = TABS.map(([id, label, sample]) => ({ id, label, sample, count: id === "all" ? entries.length : count((e) => e.tab === id) }));
  cache = { entries, sections, tabs };
  return cache;
}

/** Totals for copy: icons, logos, and icons that animate (logos never do). */
export function counts() {
  const { entries } = loadCatalog();
  const icons = entries.filter((e) => e.kind === "icon");
  return { all: entries.length, icons: icons.length, logos: entries.length - icons.length, animated: icons.filter((e) => e.states.length > 0).length };
}

export const findEntry = (slug: string) => loadCatalog().entries.find((e) => e.slug === slug);
