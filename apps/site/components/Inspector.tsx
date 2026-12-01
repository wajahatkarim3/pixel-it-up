"use client";

import { PixelIcon, type IconName } from "@pixelitup/react";
import { useEffect, useState } from "react";
import type { IconEntry } from "@/lib/icons";
import type { Look } from "./Catalog";
import { CopyButton } from "./CopyButton";
import { svgUrl } from "@/lib/svg";

type Play = "auto" | "none" | "idle" | "hover" | "active";
type Tab = "react" | "dynamic" | "svg" | "compose" | "swiftui";

const PLAY_LABEL: Record<Play, string> = { auto: "Auto", none: "Static", idle: "Idle", hover: "Hover", active: "Press" };

function reactProps(look: Look, play: Play) {
  const p: string[] = [`size={${look.size}}`];
  if (look.palette) p.push("palette");
  else if (look.color.toUpperCase() !== "#1F1A2E") p.push(`color="${look.color}"`);
  if (play === "none") p.push("animate={false}");
  else if (play !== "auto") p.push(`animate="${play}"`);
  return p.join(" ");
}

export function Inspector({ icon, look, onClose }: { icon: IconEntry; look: Look; onClose: () => void }) {
  const [play, setPlay] = useState<Play>(icon.states.length ? "auto" : "none");
  const [tab, setTab] = useState<Tab>("react");
  const [dark, setDark] = useState(look.dark);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const props = reactProps(look, play);
  const animated = icon.states.length > 0;
  const svgKind = play === "none" || !animated ? (look.palette ? "color" : "mono") : "animated";
  const [svg, setSvg] = useState("Loading…");
  useEffect(() => {
    let live = true;
    fetch(svgUrl(icon.name, svgKind))
      .then((r) => r.text())
      .then((t) => live && setSvg(t.trim()));
    return () => {
      live = false;
    };
  }, [icon.name, svgKind]);
  const code: Record<Tab, string> = {
    react: `import { ${icon.component} } from "@pixelitup/react";\n\n<${icon.component} ${props} />`,
    dynamic: `import { PixelIcon } from "@pixelitup/react";\n\n<PixelIcon name="${icon.name}" ${props} />`,
    svg,
    compose: "// Jetpack Compose package is coming soon.",
    swiftui: "// SwiftUI package is coming soon.",
  };
  const plays: Play[] = icon.states.length ? ["auto", ...(icon.states as Play[]), "none"] : ["none"];

  return (
    <div className="backdrop" onClick={onClose}>
      <div className="sheet" role="dialog" aria-modal="true" aria-label={`${icon.title} icon`} onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">
          ×
        </button>
        <div className={dark ? "stage dark" : "stage"}>
          <PixelIcon
            name={icon.name as IconName}
            size={128}
            color={look.palette ? undefined : dark && look.color === "#1F1A2E" ? "#F4F1EA" : look.color}
            palette={look.palette}
            animate={play === "none" ? false : play}
          />
          <button className="stage-bg" onClick={() => setDark(!dark)}>
            {dark ? "Light" : "Dark"} background
          </button>
        </div>
        <div className="sheet-body">
          <h2>{icon.title}</h2>
          <p className="tags">
            {icon.category} · {icon.tags.join(", ")}
          </p>
          {icon.states.length > 0 && (
            <div className="seg" role="group" aria-label="Animation">
              {plays.map((p) => (
                <button key={p} className={play === p ? "on" : ""} onClick={() => setPlay(p)}>
                  {PLAY_LABEL[p]}
                </button>
              ))}
            </div>
          )}
          {play === "auto" && icon.states.length > 0 && <p className="hint">Auto: {icon.states.includes("idle") ? "loops by itself" : "hover the icon to play"}.</p>}

          <div className="tabs code-tabs" role="tablist">
            {(["react", "dynamic", "svg", "compose", "swiftui"] as Tab[]).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "tab on" : "tab"} onClick={() => setTab(t)}>
                {{ react: "React", dynamic: "React (by name)", svg: "SVG", compose: "Compose", swiftui: "SwiftUI" }[t]}
              </button>
            ))}
          </div>
          <pre className="code">
            <code>{code[tab]}</code>
          </pre>
          <div className="actions">
            <CopyButton text={code[tab]} label="Copy code" className="btn" />
            <a className="btn btn-ghost" href={svgUrl(icon.name, "mono")} download={`${icon.name}.svg`}>
              SVG
            </a>
            <a className="btn btn-ghost" href={svgUrl(icon.name, "color")} download={`${icon.name}-color.svg`}>
              Color SVG
            </a>
            {animated && (
              <a className="btn btn-ghost" href={svgUrl(icon.name, "animated")} download={`${icon.name}-animated.svg`}>
                Animated SVG
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
