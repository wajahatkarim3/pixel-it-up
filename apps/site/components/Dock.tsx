"use client";

import { PixelIcon } from "@pixelitup/react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { INK, useLook } from "./Look";
import { Tip } from "./Tip";
import { withBase } from "@/lib/base";

/** Mono colours; the first swatch (rainbow) means the icons' own colours. */
const COLORS = [
  [INK, "Ink"],
  ["#FF3B5C", "Red"],
  ["#FF7A1A", "Orange"],
  ["#FFC531", "Yellow"],
  ["#22B573", "Green"],
  ["#22B8E6", "Sky"],
  ["#3B82F6", "Blue"],
  ["#A259FF", "Purple"],
  ["#EC4899", "Pink"],
] as const;

/** Open an icon by slug: in the catalog as a sheet, anywhere else as its page. */
export const OPEN_EVENT = "pxu:open";
let slugs: Promise<string[]> | undefined;

/** Floating controls at the bottom of every page, after Trazo's dock: colour, face, theme, random, search. */
export function Dock() {
  const { look, set } = useLook();
  const path = usePathname();
  const router = useRouter();
  const onCatalog = path === "/icons" || path === "/icons/";

  const search = () => document.getElementById("icon-search")?.focus();
  const random = async () => {
    slugs ??= fetch(withBase("/slugs.json")).then((r) => r.json());
    const all = await slugs;
    const slug = all[Math.floor(Math.random() * all.length)]!;
    if (onCatalog) window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: slug }));
    else router.push(`/icons/${slug}/`);
  };

  // ⌘K searches the catalog; on other pages the dock button is a plain link, with no shortcut.
  useEffect(() => {
    if (!onCatalog) return;
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        search();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <div className="dock" role="toolbar" aria-label="Icon look">
      <Link className="dock-pill dock-brand" href="/">
        <PixelIcon name="star" size={24} palette face />
        <span>pixel it up</span>
      </Link>

      <div className="dock-pill dock-swatches" role="radiogroup" aria-label="Icon colour">
        <button
          role="radio"
          aria-checked={look.palette}
          className={look.palette ? "sw sw-orig on tipped" : "sw sw-orig tipped"}
          onClick={() => set({ palette: true })}
          aria-label="Original colours"
        >
          <Tip title="Original colours" sub="Each icon's own palette" />
        </button>
        {COLORS.map(([c, label]) => {
          const on = !look.palette && look.color === c;
          return (
            <button
              key={c}
              role="radio"
              aria-checked={on}
              className={on ? "sw on tipped" : "sw tipped"}
              style={{ background: c === INK ? "var(--ink-0)" : c }}
              onClick={() => set({ palette: false, color: c })}
              aria-label={`${label}, one colour`}
            >
              <Tip title={label} sub="One colour" />
            </button>
          );
        })}
      </div>

      <button className={look.face ? "dock-round on tipped" : "dock-round tipped"} onClick={() => set({ face: !look.face })} aria-pressed={look.face} aria-label="Faces">
        <PixelIcon name="heart" size={26} palette face={look.face} animate={false} />
        <Tip title={look.face ? "Faces on" : "Faces off"} sub="Eyes and blush" />
      </button>


      <button className="dock-round tipped" onClick={() => set({ dark: !look.dark })} aria-pressed={look.dark} aria-label="Dark theme">
        <PixelIcon name={look.dark ? "sun" : "moon"} size={26} palette face={look.face} animate={false} />
        <Tip title={look.dark ? "Light theme" : "Dark theme"} />
      </button>
      <button className="dock-round tipped" onClick={random} aria-label="Random icon">
        <PixelIcon name="dice" size={26} palette animate={false} />
        <Tip title="Random icon" sub="Roll the dice" />
      </button>

      {onCatalog ? (
        <button className="dock-pill dock-cta" onClick={search}>
          <PixelIcon name="search" size={18} color="currentColor" animate={false} />
          <span>search</span>
          <kbd>⌘K</kbd>
        </button>
      ) : (
        <Link className="dock-pill dock-cta" href="/icons/">
          <PixelIcon name="grid" size={18} color="currentColor" animate={false} />
          <span>icons</span>
        </Link>
      )}
    </div>
  );
}
