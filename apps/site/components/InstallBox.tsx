"use client";

import { useState } from "react";
import { CopyButton } from "./CopyButton";

const PMS = {
  npm: "npm i @pixelitup/react",
  pnpm: "pnpm add @pixelitup/react",
  bun: "bun add @pixelitup/react",
  yarn: "yarn add @pixelitup/react",
} as const;

export function InstallBox() {
  const [pm, setPm] = useState<keyof typeof PMS>("npm");
  return (
    <div className="install">
      <div className="tabs" role="tablist">
        {(Object.keys(PMS) as (keyof typeof PMS)[]).map((k) => (
          <button key={k} role="tab" aria-selected={pm === k} className={pm === k ? "tab on" : "tab"} onClick={() => setPm(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="install-row">
        <code>
          <span className="prompt">$</span> {PMS[pm]}
        </code>
        <CopyButton text={PMS[pm]} />
      </div>
    </div>
  );
}
