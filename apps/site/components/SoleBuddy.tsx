"use client";

import { useEffect, useState } from "react";
import { SOLE_BUDDIES } from "@/lib/sole-buddies";

/** sole's buddies, one at a time: floats, blinks, then sinks and the next one rises (like heysole.app). Click for the next. */
export function SoleBuddy({ size = 72 }: { size?: number }) {
  const [i, setI] = useState(0);
  const [out, setOut] = useState(false);
  const next = () => {
    setOut(true);
    setTimeout(() => {
      setI((x) => (x + 1) % SOLE_BUDDIES.length);
      setOut(false);
    }, 320);
  };
  useEffect(() => {
    const t = setInterval(() => !document.hidden && next(), 3400);
    return () => clearInterval(t);
  }, []);
  const b = SOLE_BUDDIES[i]!;
  return (
    <button type="button" className="buddy" style={{ width: size, height: size + 8 }} onClick={(e) => (e.preventDefault(), next())} aria-label={`sole buddy: ${b.name}. Show the next one`} title={b.name}>
      <span key={i} className={out ? "buddy-in out" : "buddy-in"}>
        <svg viewBox="0 0 13 13" width={size} height={size} shapeRendering="crispEdges" aria-hidden="true">
          {b.base.map(([c, d]) => (
            <path key={c} fill={c} d={d} />
          ))}
          <g className="buddy-blink">
            {b.blink.map(([c, d]) => (
              <path key={c} fill={c} d={d} />
            ))}
          </g>
        </svg>
      </span>
    </button>
  );
}
