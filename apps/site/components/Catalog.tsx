"use client";

import { PixelIcon, type IconName } from "@pixelitup/react";
import { useCallback, useDeferredValue, useEffect, useMemo, useState } from "react";
import type { IconEntry } from "@/lib/icons";
import { Inspector } from "./Inspector";

export interface Look {
  size: number;
  color: string;
  palette: boolean;
  face: boolean;
  dark: boolean;
}

const SIZES = [16, 24, 32, 48, 64];
const INK = "#121212";
const PAPER = "#f4f4f1";

export function Catalog({ icons }: { icons: IconEntry[] }) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [look, setLook] = useState<Look>({ size: 48, color: INK, palette: true, face: true, dark: false });
  const [open, setOpenState] = useState<IconEntry | null>(null);
  // #icon=heart opens that icon, so links can point straight at one.
  const setOpen = useCallback((i: IconEntry | null) => {
    setOpenState(i);
    history.replaceState(null, "", i ? `#icon=${i.name}` : location.pathname + location.search);
  }, []);
  useEffect(() => {
    const name = new URLSearchParams(location.hash.slice(1)).get("icon");
    const hit = icons.find((i) => i.name === name);
    if (hit) setOpenState(hit);
  }, [icons]);
  const set = (p: Partial<Look>) => setLook((l) => ({ ...l, ...p }));

  const shown = useMemo(
    () => (q ? icons.filter((i) => [i.name, i.title, i.category, ...i.tags].some((s) => s.toLowerCase().includes(q))) : icons),
    [icons, q],
  );

  return (
    <section className={look.dark ? "catalog dark" : "catalog"}>
      <div className="sec-head">
        <h2>the whole set</h2>
        <p>Hover to play. Click for code and downloads.</p>
      </div>

      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder={`search ${icons.length} icons…`}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search icons"
        />
        <div className="seg" role="group" aria-label="Color mode">
          <button className={look.palette ? "on" : ""} onClick={() => set({ palette: true })}>
            color
          </button>
          <button className={!look.palette ? "on" : ""} onClick={() => set({ palette: false })}>
            mono
          </button>
        </div>
        {!look.palette && (
          <label className="swatch" title="Icon color">
            <input type="color" value={look.color} onChange={(e) => set({ color: e.target.value })} />
            <span style={{ background: look.color }} />
          </label>
        )}
        <button className={look.face ? "chip on" : "chip"} onClick={() => set({ face: !look.face })} aria-pressed={look.face}>
          <PixelIcon name="heart" size={16} palette face={look.face} animate={false} /> face
        </button>
        <div className="seg" role="group" aria-label="Icon size">
          {SIZES.map((s) => (
            <button key={s} className={look.size === s ? "on" : ""} onClick={() => set({ size: s })} title={s % 16 ? "Pixel-perfect on 2x screens" : "Pixel-perfect everywhere"}>
              {s}
            </button>
          ))}
        </div>
        <button
          className={look.dark ? "chip on" : "chip"}
          onClick={() => set({ dark: !look.dark, color: look.dark ? INK : PAPER })}
          aria-pressed={look.dark}
        >
          dark
        </button>
      </div>

      <div className="grid">
        {shown.map((i) => (
          <button key={i.name} className="card pxu-group" onClick={() => setOpen(i)} aria-label={`${i.title} icon`}>
            <span className="card-icon">
              <PixelIcon
                name={i.name as IconName}
                size={look.size}
                color={look.palette ? undefined : look.color}
                palette={look.palette}
                face={look.face}
              />
            </span>
            <span className="card-name">{i.name}</span>
            {i.states.length > 0 && <span className="badge" title={`animated: ${i.states.join(", ")}`} />}
          </button>
        ))}
        {shown.length === 0 && <p className="empty">No icons match “{query}”. Request one on GitHub.</p>}
      </div>

      {open && <Inspector icon={open} look={look} onClose={() => setOpen(null)} />}
    </section>
  );
}
