"use client";

import { useEffect, useRef, useState, type MouseEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Glyph } from "./Glyph";

/** Icons people recognise and smile at. A random 8 show on each visit. */
const POOL = [
  "cat", "dog", "panda", "fox", "rabbit", "frog", "penguin", "owl", "unicorn", "dragon", "dinosaur", "whale", "bee", "butterfly", "turtle", "duck", "bear",
  "pizza", "donut", "ice-cream", "watermelon", "strawberry", "burger", "avocado", "coffee", "cake",
  "rocket", "ufo", "car", "hot-air-balloon", "astronaut", "wizard", "robot", "ghost", "princess",
  "heart-eyes", "cool", "party", "heart", "star", "flame", "bell", "sun", "balloon", "gift", "crown", "snowman", "christmas-tree", "soccer-ball", "joystick", "diamond", "sparkles",
];
/** Where each sticker sits, as % of the hero, plus size (px). Kept to the sides so the headline stays clear. */
const SPOTS = [
  { x: 8, y: 14, size: 112 },
  { x: 20, y: 56, size: 96 },
  { x: 3, y: 74, size: 88 },
  { x: 84, y: 10, size: 104 },
  { x: 77, y: 50, size: 96 },
  { x: 90, y: 74, size: 84 },
  { x: 68, y: 84, size: 72 },
  { x: 29, y: 86, size: 72 },
];
/**
 * Phones and tablets (up to 900 px): the copy fills the width, so stickers sit in a band above it and a band below it (px from the hero's top or
 * bottom edge, see .hero padding in globals.css), small enough to never cover a word.
 */
const SPOTS_PHONE = [
  { x: 4, top: 14, size: 56 },
  { x: 44, top: 4, size: 44 },
  { x: 78, top: 16, size: 56 },
  { x: 8, bottom: 26, size: 60 },
  { x: 44, bottom: 12, size: 48 },
  { x: 76, bottom: 30, size: 60 },
];
/** Phones (600 px and less): four small stickers in the corners, so the short hero stays calm. */
const SPOTS_SMALL = [
  { x: 5, top: 12, size: 48 },
  { x: 79, top: 20, size: 48 },
  { x: 8, bottom: 22, size: 52 },
  { x: 76, bottom: 14, size: 48 },
];
type Spot = { x: number; size: number; y?: number; top?: number; bottom?: number };
const PHONE = "(max-width: 900px)";
const SMALL = "(max-width: 600px)";
const tilt = () => Math.round(Math.random() * 24 - 12);
const shuffle = <T,>(a: T[]) => {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [b[i], b[j]] = [b[j]!, b[i]!];
  }
  return b;
};

interface Slot { name: string; key: number; tilt: number; out?: boolean }
interface Drop { id: number; name: string; x: number; y: number; size: number; tilt: number }

/**
 * Stickers around the headline, after vlogmaxx.com: a random set each visit, one swaps every few seconds,
 * click a sticker for a new one, click anywhere else in the hero to drop one. Drag them around. Drawn the way the dock says.
 */
export function Stickers() {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [drops, setDrops] = useState<Drop[]>([]);
  const seq = useRef(100);
  const busy = useRef(new Set<number>());
  const drag = useRef<{ el: HTMLElement; i: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(null);
  const [mode, setMode] = useState<"wide" | "tablet" | "phone">("wide");
  const spots: Spot[] = mode === "phone" ? SPOTS_SMALL : mode === "tablet" ? SPOTS_PHONE : SPOTS;
  const nSpots = useRef(SPOTS.length);
  nSpots.current = spots.length;

  const swap = (i: number) => {
    setSlots((s) => s.map((x, j) => (j === i ? { ...x, out: true } : x)));
    setTimeout(() => {
      setSlots((s) => {
        const used = new Set(s.map((x) => x.name));
        const next = shuffle(POOL.filter((n) => !used.has(n)))[0] ?? POOL[0]!;
        return s.map((x, j) => (j === i ? { name: next, key: ++seq.current, tilt: tilt() } : x));
      });
    }, 220);
  };

  useEffect(() => {
    const tablet = window.matchMedia(PHONE);
    const phone = window.matchMedia(SMALL);
    const on = () => setMode(phone.matches ? "phone" : tablet.matches ? "tablet" : "wide");
    on();
    tablet.addEventListener("change", on);
    phone.addEventListener("change", on);
    return () => (tablet.removeEventListener("change", on), phone.removeEventListener("change", on));
  }, []);

  useEffect(() => {
    setSlots(shuffle(POOL).slice(0, SPOTS.length).map((name, i) => ({ name, key: i, tilt: tilt() })));
    let t: ReturnType<typeof setTimeout>;
    const tick = () => {
      t = setTimeout(() => {
        const free = Array.from({ length: nSpots.current }, (_, i) => i).filter((i) => !busy.current.has(i));
        if (!document.hidden && free.length) swap(free[Math.floor(Math.random() * free.length)]!);
        tick();
      }, 4000 + Math.random() * 2000);
    };
    tick();
    return () => clearTimeout(t);
  }, []);

  const down = (i: number) => (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const [ox, oy] = (el.dataset.d ?? "0,0").split(",").map(Number) as [number, number];
    drag.current = { el, i, sx: e.clientX, sy: e.clientY, ox, oy, moved: false };
    busy.current.add(i);
    el.classList.add("grab");
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.sx, dy = e.clientY - d.sy;
    if (Math.hypot(dx, dy) > 5) d.moved = true;
    d.el.dataset.d = `${d.ox + dx},${d.oy + dy}`;
    d.el.style.translate = `${d.ox + dx}px ${d.oy + dy}px`;
  };
  const up = () => {
    const d = drag.current;
    if (!d) return;
    d.el.classList.remove("grab");
    busy.current.delete(d.i);
    if (!d.moved) swap(d.i);
    drag.current = null;
  };

  const dropAt = (e: MouseEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    const r = e.currentTarget.getBoundingClientRect();
    const d: Drop = { id: ++seq.current, name: POOL[Math.floor(Math.random() * POOL.length)]!, x: e.clientX - r.left, y: e.clientY - r.top, size: 64 + Math.round(Math.random() * 32), tilt: tilt() };
    setDrops((ds) => [...ds.slice(-7), d]);
    setTimeout(() => setDrops((ds) => ds.filter((x) => x.id !== d.id)), 3100);
  };

  return (
    <div className="stickers" aria-hidden="true" onClick={dropAt}>
      {slots.slice(0, spots.length).map((s, i) => {
        const spot = spots[i]!;
        const place = spot.bottom !== undefined ? { bottom: spot.bottom } : spot.top !== undefined ? { top: spot.top } : { top: `${spot.y}%` };
        return (
          <div
            key={i}
            className="sticker pxu-group"
            style={{ left: `${spot.x}%`, ...place, animationDelay: `${-i * 0.7}s` }}
            onPointerDown={down(i)}
            onPointerMove={move}
            onPointerUp={up}
            onPointerCancel={up}
            onPointerEnter={() => busy.current.add(i)}
            onPointerLeave={() => !drag.current && busy.current.delete(i)}
          >
            <div key={s.key} className={s.out ? "sticker-in out" : "sticker-in"} style={{ rotate: `${s.tilt}deg` }}>
              <Glyph entry={{ name: s.name, kind: "icon" }} size={spot.size} />
            </div>
          </div>
        );
      })}
      {drops.map((d) => (
        <div key={d.id} className="drop" style={{ left: d.x, top: d.y, rotate: `${d.tilt}deg` }}>
          <Glyph entry={{ name: d.name, kind: "icon" }} size={d.size} />
        </div>
      ))}
    </div>
  );
}
