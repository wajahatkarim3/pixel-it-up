"use client";

import { useState } from "react";

const CMD = "npm i @pixelitup/react";

export function InstallBox() {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="pill install"
      onClick={async () => {
        await navigator.clipboard.writeText(CMD);
        setDone(true);
        setTimeout(() => setDone(false), 1400);
      }}
      aria-label={`Copy install command: ${CMD}`}
    >
      <span className="prompt">$</span> {CMD}
      <span className="copy">{done ? "copied" : "copy"}</span>
    </button>
  );
}
