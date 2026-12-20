"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";

/** How every icon on the site is drawn. Set from the dock, kept in localStorage. */
export interface Look {
  /** Original colours (true) or one colour (false). */
  palette: boolean;
  /** Mono colour. INK follows the theme (dark ink on paper, light ink at night). */
  color: string;
  face: boolean;
  dark: boolean;
}

export const INK = "ink";
export const DEFAULT_LOOK: Look = { palette: true, color: INK, face: true, dark: false };
const KEY = "pxu-look";

const Ctx = createContext<{ look: Look; set: (p: Partial<Look>) => void }>({ look: DEFAULT_LOOK, set: () => {} });

export function LookProvider({ children }: { children: ReactNode }) {
  const [look, setLook] = useState(DEFAULT_LOOK);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
      if (saved) setLook({ palette: saved.palette ?? true, color: saved.color ?? INK, face: saved.face ?? true, dark: !!saved.dark });
    } catch {}
  }, []);
  const set = useCallback((p: Partial<Look>) => {
    setLook((l) => {
      const next = { ...l, ...p };
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", look.dark);
  }, [look.dark]);
  return <Ctx.Provider value={{ look, set }}>{children}</Ctx.Provider>;
}

export const useLook = () => useContext(Ctx);

/** Runs before paint so a saved dark theme doesn't flash light. */
export const THEME_SCRIPT = `try{if(JSON.parse(localStorage.getItem("${KEY}")||"{}").dark)document.documentElement.classList.add("dark")}catch(e){}`;

/** The mono colour to draw with: INK becomes the theme's ink. */
export const inkOf = (look: Look) => (look.color === INK ? (look.dark ? "#f4f4f1" : "#121212") : look.color);
