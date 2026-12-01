"use client";

import { PixelIcon, type IconName } from "@pixelitup/react";
import { useDeferredValue, useMemo, useState } from "react";
import type { IconEntry } from "@/lib/icons";
import { Inspector } from "./Inspector";

export interface Look {
  size: number;
  color: string;
  palette: boolean;
  dark: boolean;
}

const SIZES = [16, 24, 32, 48, 64];

export function Catalog({ icons }: { icons: IconEntry[] }) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [look, setLook] = useState<Look>({ size: 32, color: "#1F1A2E", palette: false, dark: false });
  const [open, setOpen] = useState<IconEntry | null>(null);
  const set = (p: Partial<Look>) => setLook((l) => ({ ...l, ...p }));

  const shown = useMemo(
    () => (q ? icons.filter((i) => [i.name, i.title, i.category, ...i.tags].some((s) => s.toLowerCase().includes(q))) : icons),
    [icons, q],
  );

  return (
    <section className={look.dark ? "catalog dark" : "catalog"}>
      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder={`Search ${icons.length} icons…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search icons"
        />
        <div className="seg" role="group" aria-label="Icon size">
          {SIZES.map((s) => (
            <button key={s} className={look.size === s ? "on" : ""} onClick={() => set({ size: s })} title={s % 16 ? "Pixel-perfect on 2x screens" : "Pixel-perfect everywhere"}>
              {s}
            </button>
          ))}
        </div>
        <label className="swatch" title="Icon color (single-color mode)">
          <input type="color" value={look.color} onChange={(e) => set({ color: e.target.value, palette: false })} />
          <span style={{ background: look.color }} />
        </label>
        <button className={look.palette ? "toggle on" : "toggle"} onClick={() => set({ palette: !look.palette })}>
          Full color
        </button>
        <button className={look.dark ? "toggle on" : "toggle"} onClick={() => set({ dark: !look.dark, color: look.dark ? "#1F1A2E" : "#F4F1EA" })}>
          Dark
        </button>
      </div>

      <p className="hint">Hover an icon to play it. Click for code and downloads.</p>

      <div className="grid">
        {shown.map((i) => (
          <button key={i.name} className="card pxu-group" onClick={() => setOpen(i)} aria-label={`${i.title} icon`}>
            <PixelIcon name={i.name as IconName} size={look.size} color={look.palette ? undefined : look.color} palette={look.palette} />
            <span className="card-name">{i.name}</span>
            {i.states.length > 0 && <span className="badge" title={`Animated: ${i.states.join(", ")}`} />}
          </button>
        ))}
        {shown.length === 0 && <p className="empty">No icons match “{query}”. Request one on GitHub.</p>}
      </div>

      {open && <Inspector icon={open} look={look} onClose={() => setOpen(null)} />}
    </section>
  );
}
