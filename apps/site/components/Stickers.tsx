"use client";

import { PixelIcon, type IconName } from "@pixelitup/react";
import { useRef, type PointerEvent as ReactPointerEvent } from "react";

/** Where each sticker starts, as % of the hero, plus size (px) and tilt (deg). */
const SPOTS: { name: IconName; x: number; y: number; size: number; tilt: number }[] = [
  { name: "heart", x: 9, y: 16, size: 112, tilt: -8 },
  { name: "flame", x: 22, y: 58, size: 96, tilt: 6 },
  { name: "bell", x: 4, y: 74, size: 88, tilt: -4 },
  { name: "trash", x: 84, y: 12, size: 96, tilt: 7 },
  { name: "send", x: 76, y: 52, size: 88, tilt: -6 },
  { name: "download", x: 90, y: 76, size: 80, tilt: 5 },
  { name: "eye", x: 70, y: 84, size: 72, tilt: -3 },
  { name: "refresh", x: 30, y: 88, size: 64, tilt: 9 },
];

/** Big face-on icons floating around the headline. Drag them anywhere; hover plays them. */
export function Stickers() {
  const drag = useRef<{ el: HTMLElement; sx: number; sy: number; ox: number; oy: number } | null>(null);

  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    el.setPointerCapture(e.pointerId);
    const [ox, oy] = (el.dataset.d ?? "0,0").split(",").map(Number) as [number, number];
    drag.current = { el, sx: e.clientX, sy: e.clientY, ox, oy };
    el.classList.add("grab");
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const x = d.ox + e.clientX - d.sx;
    const y = d.oy + e.clientY - d.sy;
    d.el.dataset.d = `${x},${y}`;
    d.el.style.translate = `${x}px ${y}px`;
  };
  const up = () => {
    drag.current?.el.classList.remove("grab");
    drag.current = null;
  };

  return (
    <div className="stickers" aria-hidden="true">
      {SPOTS.map((s, i) => (
        <div
          key={s.name}
          className="sticker pxu-group"
          style={{ left: `${s.x}%`, top: `${s.y}%`, rotate: `${s.tilt}deg`, animationDelay: `${-i * 0.7}s` }}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerCancel={up}
        >
          <PixelIcon name={s.name} size={s.size} palette face />
        </div>
      ))}
    </div>
  );
}
