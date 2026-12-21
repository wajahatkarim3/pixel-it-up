import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { Entry } from "./icons";
import { SITE_URL } from "./site";

// og:image for the site and for every icon page, rendered once at build time (static export).
export const OG_SIZE = { width: 1200, height: 630 };
const ROOT = join(process.cwd(), "../..");
const PAPER = "#f4f4f1";
const INK = "#121212";
const INK_2 = "rgba(18,18,18,0.5)";

const jersey = () => readFileSync(join(process.cwd(), "assets/Jersey15-Regular.ttf"));

/** Colour SVG of an icon (face on when it has one) as a data URI that satori can draw. */
export function svgData(e: Pick<Entry, "name" | "kind" | "face">) {
  const file = e.kind === "brand" ? `brands/color/${e.name}.svg` : e.face ? `face/${e.name}.svg` : `color/${e.name}.svg`;
  return `data:image/svg+xml;base64,${readFileSync(join(ROOT, "svg", file)).toString("base64")}`;
}

/** A pixel icon drawn with sharp pixels at any size. */
function Pix({ e, size }: { e: Pick<Entry, "name" | "kind" | "face">; size: number }) {
  return <img src={svgData(e)} width={size} height={size} style={{ imageRendering: "pixelated" }} />;
}

const Brand = () => (
  <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
    <Pix e={{ name: "star", kind: "icon", face: true }} size={48} />
    <span style={{ fontFamily: "Jersey", fontSize: 44, color: INK }}>pixel it up</span>
  </div>
);

/** og:image entry for page metadata. */
export const ogImage = (file: string, alt: string) => ({ url: `/og/${file}.png`, ...OG_SIZE, alt, type: "image/png" });

/** The page's address, printed on the card: shipkaro.dev/pixels, shipkaro.dev/pixels/icons/cat. */
function Url({ path = "" }: { path?: string }) {
  const text = SITE_URL.replace(/^https?:\/\//, "") + path;
  // One line always: long icon URLs get a smaller font (Jersey is about 0.5em per character).
  const fontSize = Math.min(30, Math.floor(1000 / text.length));
  return (
    <div style={{ display: "flex", marginTop: 28 }}>
      <span style={{ fontFamily: "Jersey", fontSize, whiteSpace: "nowrap", color: "#fff", background: INK, borderRadius: 999, padding: "10px 22px 12px" }}>{text}</span>
    </div>
  );
}

export function render(node: React.ReactElement) {
  return new ImageResponse(node, { ...OG_SIZE, fonts: [{ name: "Jersey", data: jersey(), weight: 400, style: "normal" }] });
}

/** Site-wide card: name, pitch and a grid of icons. */
export function siteCard(count: number, picks: Pick<Entry, "name" | "kind" | "face">[]) {
  return render(
    <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, padding: 64 }}>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 560 }}>
        <Brand />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: "Jersey", fontSize: 120, lineHeight: 0.9, color: INK }}>{`${count} pixel icons`}</span>
          <span style={{ marginTop: 24, fontSize: 30, color: INK_2 }}>Animated, free, for React and SVG.</span>
          <Url />
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", alignContent: "center", gap: 20, marginLeft: "auto", width: 476 }}>
        {picks.map((e) => (
          <div key={e.name} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 104, height: 104, borderRadius: 26, background: "#fff", border: "1px solid rgba(18,18,18,0.08)" }}>
            <Pix e={e} size={64} />
          </div>
        ))}
      </div>
    </div>,
  );
}

/** One icon's card: the icon big, its name and what it is. */
export function iconCard(e: Entry) {
  const what = e.kind === "brand" ? "pixel logo" : e.states.length ? "animated pixel icon" : "pixel icon";
  return render(
    <div style={{ display: "flex", width: "100%", height: "100%", background: PAPER, padding: 64, alignItems: "center", gap: 64 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 440, height: 440, borderRadius: 56, background: "#fff", border: "1px solid rgba(18,18,18,0.08)" }}>
        <Pix e={e} size={320} />
      </div>
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: 440, flex: 1 }}>
        <Brand />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontFamily: "Jersey", fontSize: e.title.length > 14 ? 76 : 104, lineHeight: 0.9, color: INK }}>{e.title}</span>
          <span style={{ marginTop: 20, fontSize: 30, color: INK_2 }}>{`${what} for React and SVG`}</span>
          <Url path={`/icons/${e.slug}`} />
        </div>
      </div>
    </div>,
  );
}
