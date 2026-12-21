"use client";

import { useEffect, useState } from "react";

/** How long the hover motion plays when the sheet opens (every hover loop starts with its motion, then rests). */
const INTRO_MS = 1100;
import type { Entry } from "@/lib/icons";
import { svgUrl, type SvgKind } from "@/lib/svg";
import { CopyButton } from "./CopyButton";
import { Glyph } from "./Glyph";
import { INK, useLook, type Look } from "./Look";

type Play = "auto" | "none" | "idle" | "hover" | "active";
type Tab = "react" | "dynamic" | "svg";
const PLAY_LABEL: Record<Play, string> = { auto: "auto", none: "off", idle: "idle", hover: "hover", active: "press" };

/** One line under the animation buttons: what the chosen option does, in plain words. */
function playHint(entry: Entry, play: Play) {
  const idle = entry.blink ? "blinks every few seconds" : "its idle loop plays on its own";
  if (play === "auto") {
    const parts = [entry.states.includes("idle") && idle, entry.states.includes("hover") && "animates when you hover it", entry.states.includes("active") && "animates while you press it"].filter(Boolean);
    return `auto, the default: ${parts.join(", ")}.`;
  }
  if (play === "none") return "off: no animation, animate={false}.";
  const what = play === "idle" ? (entry.blink ? "the blink" : "the idle loop") : play === "hover" ? "the hover animation" : "the press animation";
  return `${PLAY_LABEL[play]}: plays ${what} over and over, animate="${play}".`;
}

function propsFor(look: Look, play: Play, face: boolean) {
  const p: string[] = [];
  if (look.palette) p.push("palette");
  else if (look.color !== INK) p.push(`color="${look.color}"`);
  if (face) p.push("face");
  if (play === "none") p.push("animate={false}");
  else if (play !== "auto") p.push(`animate="${play}"`);
  return p.join(" ");
}

/** Big preview, animation states, code and downloads for one icon. Used as the catalog sheet and on /icons/<slug>. */
export function IconDetail({ entry, onClose }: { entry: Entry; onClose?: () => void }) {
  const { look, set } = useLook();
  const animated = entry.states.length > 0;
  const [play, setPlay] = useState<Play>(animated ? "auto" : "none");
  // On open, the preview plays the hover motion once so you see it move, then behaves like your app (auto).
  const [intro, setIntro] = useState(entry.states.includes("hover"));
  useEffect(() => {
    const t = setTimeout(() => setIntro(false), INTRO_MS);
    return () => clearTimeout(t);
  }, []);
  const preview: Play = play === "auto" && intro ? "hover" : play;
  const [tab, setTab] = useState<Tab>("react");
  const face = look.face && entry.face;
  const brand = entry.kind === "brand";

  const svgKind: SvgKind = brand ? (look.palette ? "color" : "mono") : animated && play !== "none" ? "animated" : face ? "face" : look.palette ? "color" : "mono";
  const [svg, setSvg] = useState("Loading…");
  useEffect(() => {
    let live = true;
    fetch(svgUrl(entry, svgKind))
      .then((r) => r.text())
      .then((t) => live && setSvg(t.trim()));
    return () => {
      live = false;
    };
  }, [entry, svgKind]);

  const props = propsFor(look, play, face);
  const sp = props ? ` ${props}` : "";
  const pkg = brand ? "@pixelitup/brands" : "@pixelitup/react";
  const code: Record<Tab, string> = {
    react: `import { ${entry.component} } from "${pkg}";\n\n<${entry.component}${sp} />`,
    dynamic: brand
      ? `import { BrandLogo } from "${pkg}";\n\n<BrandLogo name="${entry.name}"${sp} />`
      : `import { PixelIcon } from "${pkg}";\n\n<PixelIcon name="${entry.name}"${sp} />`,
    svg,
  };
  const plays: Play[] = animated ? ["auto", ...(entry.states as Play[]), "none"] : [];
  const downloads: [SvgKind, string][] = brand
    ? [["mono", "svg"], ["color", "color svg"]]
    : [["mono", "svg"], ["color", "color svg"], ...(entry.face ? [["face", "face svg"] as [SvgKind, string]] : []), ...(animated ? [["animated", "animated svg"] as [SvgKind, string]] : [])];

  return (
    <div className="detail">
      {onClose && (
        <button className="close" onClick={onClose} aria-label="Close">
          ×
        </button>
      )}
      <div className="stage pxu-group">
        {/* The preview floats slowly up and down, unless someone switches an animated icon's animation off. */}
        <span className={animated && play === "none" ? "float off" : "float"}>
          <Glyph entry={entry} size={128} animate={preview === "none" ? false : preview} />
        </span>
      </div>
      <div className="detail-body">
        <h2>{entry.title}</h2>
        <p className="tags">{entry.tags.join(" · ")}</p>
        {animated && (
          <>
            <div className="seg" role="group" aria-label="Animation">
              {plays.map((p) => (
                <button key={p} className={play === p ? "on" : ""} onClick={() => setPlay(p)}>
                  {PLAY_LABEL[p]}
                </button>
              ))}
            </div>
            <p className="hint">{playHint(entry, play)}</p>
            {entry.blink && entry.face && !face && (play === "idle" || (play === "auto" && !entry.states.includes("hover"))) && (
              <p className="hint">
                The animation is an eye blink, so it needs the face.{" "}
                <button className="link-btn" onClick={() => set({ face: true })}>
                  turn face on
                </button>
              </p>
            )}
          </>
        )}
        {brand && <p className="hint">Trademark of its owner. Use it only to refer to {entry.title}.</p>}

        <div className="tabs code-tabs" role="tablist">
          {(["react", "dynamic", "svg"] as Tab[]).map((t) => (
            <button key={t} role="tab" aria-selected={tab === t} className={tab === t ? "tab on" : "tab"} onClick={() => setTab(t)}>
              {{ react: "react", dynamic: "react (by name)", svg: "svg" }[t]}
            </button>
          ))}
        </div>
        <pre className="code">
          <code>{code[tab]}</code>
        </pre>
        <div className="actions">
          <CopyButton text={code[tab]} label={tab === "svg" ? "copy svg" : "copy code"} className="pill dark" />
          {downloads.map(([kind, label]) => (
            <a key={kind} className="pill" href={svgUrl(entry, kind)} download={`${entry.slug}${kind === "mono" ? "" : `-${kind}`}.svg`}>
              {label}
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
