"use client";

import { useEffect, useState } from "react";
import { CopyButton } from "./CopyButton";

const PMS = { npm: "npm i", pnpm: "pnpm add", yarn: "yarn add", bun: "bun add" } as const;
type Pm = keyof typeof PMS;
const KEY = "pxu-pm";
const EVENT = "pxu-pm";

/** Install command with npm / pnpm / yarn / bun tabs. The choice is shared by every block on the page and remembered. */
export function PmTabs({ pkg }: { pkg: string }) {
  const [pm, setPm] = useState<Pm>("npm");
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved && saved in PMS) setPm(saved as Pm);
    const on = (e: Event) => setPm((e as CustomEvent<Pm>).detail);
    window.addEventListener(EVENT, on);
    return () => window.removeEventListener(EVENT, on);
  }, []);
  const pick = (p: Pm) => {
    try {
      localStorage.setItem(KEY, p);
    } catch {}
    window.dispatchEvent(new CustomEvent(EVENT, { detail: p }));
  };
  const cmd = `${PMS[pm]} ${pkg}`;
  return (
    <div className="pm">
      <div className="tabs" role="tablist" aria-label="Package manager">
        {(Object.keys(PMS) as Pm[]).map((p) => (
          <button key={p} role="tab" aria-selected={pm === p} className={pm === p ? "tab on" : "tab"} onClick={() => pick(p)}>
            {p}
          </button>
        ))}
      </div>
      <div className="doc-code">
        <pre className="code">
          <code>
            <span className="prompt">$</span> {cmd}
          </code>
        </pre>
        <CopyButton text={cmd} label="copy" className="pill doc-copy" />
      </div>
    </div>
  );
}
