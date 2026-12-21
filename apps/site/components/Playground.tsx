"use client";

import { useState } from "react";
import { PixelIcon, type IconName } from "@pixelitup/react";
import { CopyButton } from "./CopyButton";
import { Glyph } from "./Glyph";

export interface PlayIcon {
  name: string;
  component: string;
  states: string[];
  face: boolean;
  blink: boolean;
}

type Play = "auto" | "idle" | "hover" | "active" | "none";
const PLAY_LABEL: Record<Play, string> = { auto: "auto", idle: "idle", hover: "hover", active: "press", none: "off" };
const SIZES = [16, 24, 32, 48, 64];
// "palette" = the icon's own colours; null = currentColor; anything else = a mono colour.
const COLORS: [string | null, string][] = [
  ["palette", "Palette"],
  [null, "Text colour"],
  ["#FF3B5C", "Red"],
  ["#FF7A1A", "Orange"],
  ["#22B573", "Green"],
  ["#3B82F6", "Blue"],
  ["#A259FF", "Purple"],
];

/** Live props demo for the docs: pick an icon and props, see it change and the JSX that makes it. */
export function Playground({ icons }: { icons: PlayIcon[] }) {
  const [icon, setIcon] = useState(icons[0]!);
  const [size, setSize] = useState(48);
  const [color, setColor] = useState<string | null>("palette");
  const [face, setFace] = useState(true);
  const [play, setPlay] = useState<Play>("auto");

  const plays: Play[] = icon.states.length ? ["auto", ...(icon.states as Play[]), "none"] : ["none"];
  const p = plays.includes(play) ? play : plays[0]!;
  const showFace = face && icon.face;

  const props: string[] = [];
  if (size !== 24) props.push(`size={${size}}`);
  if (color === "palette") props.push("palette");
  else if (color) props.push(`color="${color}"`);
  if (showFace) props.push("face");
  if (p === "none" && icon.states.length) props.push("animate={false}");
  else if (p !== "auto" && p !== "none") props.push(`animate="${p}"`);
  const code = `import { ${icon.component} } from "@pixelitup/react";\n\n<${icon.component}${props.length ? " " + props.join(" ") : ""} />`;

  return (
    <div className="pg">
      <div className="pg-top">
        <div className="pg-stage stage pxu-group">
          <PixelIcon
            name={icon.name as IconName}
            size={size}
            palette={color === "palette"}
            color={color && color !== "palette" ? color : undefined}
            face={showFace}
            animate={p === "none" ? false : p}
          />
          <span className="pg-size">{size}px</span>
        </div>
        <div className="pg-controls">
          <Row label="icon">
            <div className="pg-icons">
              {icons.map((i) => (
                <button key={i.name} className={i.name === icon.name ? "pg-icon on" : "pg-icon"} onClick={() => setIcon(i)} aria-label={i.name} aria-pressed={i.name === icon.name}>
                  <Glyph entry={{ name: i.name, kind: "icon" }} size={24} animate={false} />
                </button>
              ))}
            </div>
          </Row>
          <Row label="size">
            <Seg items={SIZES} value={size} label={(s) => String(s)} onPick={setSize} />
          </Row>
          <Row label="color">
            <div className="pg-swatches" role="radiogroup" aria-label="Colour">
              {COLORS.map(([c, name]) => (
                <button
                  key={name}
                  role="radio"
                  aria-checked={color === c}
                  aria-label={name}
                  title={name}
                  className={`sw ${c === "palette" ? "sw-orig" : c === null ? "sw-ink" : ""}${color === c ? " on" : ""}`}
                  style={c && c !== "palette" ? { background: c } : undefined}
                  onClick={() => setColor(c)}
                />
              ))}
            </div>
          </Row>
          <Row label="face">
            {icon.face ? <Seg items={[false, true]} value={face} label={(f) => (f ? "on" : "off")} onPick={setFace} /> : <span className="hint">this icon has no face</span>}
          </Row>
          <Row label="animate">
            {icon.states.length ? <Seg items={plays} value={p} label={(x) => PLAY_LABEL[x]} onPick={setPlay} /> : <span className="hint">this icon is static</span>}
          </Row>
          {p === "auto" && icon.states.length > 0 && (
            <p className="hint pg-hint">
              {[
                icon.states.includes("idle") && (icon.blink ? (icon.face && !showFace ? "blinks, once the face is on" : "blinks every few seconds") : "the idle loop plays on its own"),
                icon.states.includes("hover") && "hover the box to play hover",
                icon.states.includes("active") && "press it to play press",
              ]
                .filter(Boolean)
                .join(", ")}
              .
            </p>
          )}
        </div>
      </div>
      <div className="doc-code">
        <pre className="code">
          <code>{code}</code>
        </pre>
        <CopyButton text={code} label="copy" className="pill doc-copy" />
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="pg-row">
      <span className="pg-label">{label}</span>
      {children}
    </div>
  );
}

function Seg<T>({ items, value, label, onPick }: { items: T[]; value: T; label: (t: T) => string; onPick: (t: T) => void }) {
  return (
    <div className="seg" role="group">
      {items.map((t) => (
        <button key={label(t)} className={t === value ? "on" : ""} aria-pressed={t === value} onClick={() => onPick(t)}>
          {label(t)}
        </button>
      ))}
    </div>
  );
}
