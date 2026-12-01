"use client";

import { PixelIcon, type IconName } from "@pixelitup/react";
import { useEffect, useState } from "react";
import type { IconEntry } from "@/lib/icons";
import type { Look } from "./Catalog";
import { CopyButton } from "./CopyButton";
import { svgUrl } from "@/lib/svg";

type Play = "auto" | "none" | "idle" | "hover" | "active";
type Tab = "react" | "dynamic" | "svg" | "compose" | "swiftui";

const PLAY_LABEL: Record<Play, string> = { auto: "auto", none: "static", idle: "idle", hover: "hover", active: "press" };

function reactProps(look: Look, play: Play, face: boolean) {
  const p: string[] = [`size={${look.size}}`];
  if (look.palette) p.push("palette");
  else if (look.color.toLowerCase() !== "#121212") p.push(`color="${look.color}"`);
  if (face) p.push("face");
  if (play === "none") p.push("animate={false}");
  else if (play !== "auto") p.push(`animate="${play}"`);
  return p.join(" ");
}

export function Inspector({ icon, look, onClose }: { icon: IconEntry; look: Look; onClose: () => void }) {
  const [play, setPlay] = useState<Play>(icon.states.length ? "auto" : "none");
  const [tab, setTab] = useState<Tab>("react");
  const [dark, setDark] = useState(look.dark);
  const [face, setFace] = useState(look.face && icon.face);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const props = reactProps(look, play, face);
  const animated = icon.states.length > 0;
  const svgKind = play === "none" || !animated ? (face ? "face" : look.palette ? "color" : "mono") : "animated";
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
            color={look.palette ? undefined : dark && look.color === "#121212" ? "#f4f4f1" : look.color}
            palette={look.palette}
            face={face}
            animate={play === "none" ? false : play}
          />
          <div className="stage-tools">
            <button className="chip" onClick={() => setDark(!dark)}>
              {dark ? "light" : "dark"}
            </button>
            {icon.face && (
              <button className={face ? "chip on" : "chip"} onClick={() => setFace(!face)} aria-pressed={face}>
                face
              </button>
            )}
          </div>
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
          {play === "auto" && icon.states.length > 0 && (
            <p className="hint">auto: {icon.states.includes("hover") ? "hover the icon to play" : "loops by itself"}.</p>
          )}

          <div className="tabs code-tabs" role="tablist">
            {(["react", "dynamic", "svg", "compose", "swiftui"] as Tab[]).map((t) => (
              <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "tab on" : "tab"} onClick={() => setTab(t)}>
                {{ react: "react", dynamic: "react (by name)", svg: "svg", compose: "compose", swiftui: "swiftui" }[t]}
              </button>
            ))}
          </div>
          <pre className="code">
            <code>{code[tab]}</code>
          </pre>
          <div className="actions">
            <CopyButton text={code[tab]} label="copy code" className="pill dark" />
            <a className="pill" href={svgUrl(icon.name, "mono")} download={`${icon.name}.svg`}>
              svg
            </a>
            <a className="pill" href={svgUrl(icon.name, "color")} download={`${icon.name}-color.svg`}>
              color svg
            </a>
            {icon.face && (
              <a className="pill" href={svgUrl(icon.name, "face")} download={`${icon.name}-face.svg`}>
                face svg
              </a>
            )}
            {animated && (
              <a className="pill" href={svgUrl(icon.name, "animated")} download={`${icon.name}-animated.svg`}>
                animated svg
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
