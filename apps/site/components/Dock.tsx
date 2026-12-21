"use client";

import { PixelIcon } from "@pixelitup/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { INK, useLook } from "./Look";
import { Tip } from "./Tip";
import { useIconSheet } from "./IconSheet";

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

/** Floating controls at the bottom of every page, after Trazo's dock: colour, face, theme, random, search. */
export function Dock() {
  const { look, set } = useLook();
  // Phones: the swatches fold into one button that opens them above the dock.
  const [pick, setPick] = useState(false);
  const choose = (p: Parameters<typeof set>[0]) => (set(p), setPick(false));
  const path = usePathname();
  const onCatalog = path === "/icons" || path === "/icons/";

  const search = () => document.getElementById("icon-search")?.focus();
  const { random } = useIconSheet();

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

      <button
        className="dock-round dock-colour"
        onClick={() => setPick((p) => !p)}
        aria-expanded={pick}
        aria-label="Icon colour"
      >
        <span className={look.palette ? "sw sw-orig" : "sw"} style={look.palette ? undefined : { background: look.color === INK ? "var(--ink-0)" : look.color }} />
      </button>

      <div className={pick ? "dock-pill dock-swatches open" : "dock-pill dock-swatches"} role="radiogroup" aria-label="Icon colour">
        <button
          role="radio"
          aria-checked={look.palette}
          className={look.palette ? "sw sw-orig on tipped" : "sw sw-orig tipped"}
          onClick={() => choose({ palette: true })}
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
              onClick={() => choose({ palette: false, color: c })}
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
