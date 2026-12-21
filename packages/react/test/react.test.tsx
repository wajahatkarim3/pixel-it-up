import { buildSync } from "esbuild";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { compileIcon, pathToRects } from "../../core/src/index";
import { BellIcon, HeartIcon, iconNames, PixelIcon, RefreshIcon } from "../src/index";

describe("icon component", () => {
  it("renders an auto-animated mono icon by default, decorative", () => {
    const html = renderToStaticMarkup(<HeartIcon />);
    expect(html).toContain('class="pxu pxu-heart pxu-auto"');
    expect(html).toContain('width="24"');
    expect(html).toContain('viewBox="0 0 16 16"');
    expect(html).toContain('shape-rendering="crispEdges"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-href="pxu-heart"');
    expect(html).toContain('fill="currentColor"');
    expect(html).toContain('class="pxu-f pxu-heart-big"');
  });

  it("emits each icon's CSS once however many copies render (React 19 hoisting)", () => {
    const html = renderToStaticMarkup(
      <div>
        <HeartIcon />
        <HeartIcon size={48} />
        <BellIcon />
      </div>,
    );
    expect(html.match(/@keyframes pxu-heart-hover-big/g)).toHaveLength(1);
    expect(html.match(/@keyframes pxu-bell-hover-left/g)).toHaveLength(1);
  });

  it("is static with animate={false}", () => {
    const html = renderToStaticMarkup(<HeartIcon animate={false} />);
    expect(html).not.toContain("<style");
    expect(html).not.toContain("pxu-auto");
  });

  it("loops a state with animate=\"hover\"", () => {
    expect(renderToStaticMarkup(<HeartIcon animate="hover" />)).toContain("pxu-play-hover");
  });

  it("falls back to static for a state the icon doesn't have", () => {
    expect(renderToStaticMarkup(<RefreshIcon animate="idle" />)).not.toContain("<style");
  });

  it("supports size, width/height, color, className, title and extra SVG props", () => {
    const html = renderToStaticMarkup(
      <BellIcon size={48} height={32} color="tomato" className="x" title="Alerts" data-test="1" />,
    );
    expect(html).toContain('width="48"');
    expect(html).toContain('height="32"');
    expect(html).toContain("color:tomato");
    expect(html).toContain("pxu-bell pxu-auto x");
    expect(html).toContain('role="img"');
    expect(html).toContain("<title>Alerts</title>");
    expect(html).toContain('data-test="1"');
    expect(html).not.toContain("aria-hidden");
  });

  it("palette mode uses icon colors, and an object overrides roles", () => {
    expect(renderToStaticMarkup(<HeartIcon palette animate={false} />)).toContain("#FF3B5C");
    const over = renderToStaticMarkup(<HeartIcon palette={{ b: "#00FF00" }} animate={false} />);
    expect(over).toContain("#00FF00");
    expect(over).not.toContain("#FF3B5C");
  });

  it("face adds eyes and blush only when asked", () => {
    const plain = renderToStaticMarkup(<HeartIcon palette animate={false} />);
    const face = renderToStaticMarkup(<HeartIcon palette face animate={false} />);
    expect(plain).not.toContain("#2A0A12");
    expect(face).toContain("#2A0A12");
    expect(face).toContain("#FF9FB5");
    expect(renderToStaticMarkup(<HeartIcon palette face />)).toContain("#2A0A12"); // animated path too
  });

  it("PixelIcon renders by name", () => {
    expect(renderToStaticMarkup(<PixelIcon name="bell" />)).toContain("pxu-bell");
    expect(iconNames).toContain("heart");
  });
});

describe("bundle", () => {
  it("tree-shakes: importing one icon doesn't pull in the others", () => {
    const out = buildSync({
      stdin: { contents: `import { HeartIcon } from "./src/index"; console.log(HeartIcon);`, resolveDir: join(__dirname, ".."), loader: "ts" },
      bundle: true,
      write: false,
      format: "esm",
      external: ["react", "react/jsx-runtime"],
      minify: true,
    });
    const code = out.outputFiles[0]!.text;
    expect(code).toContain("pxu-heart");
    expect(code).not.toContain("pxu-bell");
    expect(code).not.toContain("pxu-loader");
  });
});

describe("static render of animated icons", () => {
  // Animated icons ship no static copy: animate={false} draws shared + the base frame. It must paint exactly the static SVG.
  const root = join(__dirname, "../../..");
  const cellsOf = (paths: [fill: string, d: string][]) => {
    const g = new Map<string, string>();
    for (const [fill, d] of paths) for (const r of pathToRects(d)) for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) g.set(`${x},${y}`, fill);
    return Object.fromEntries([...g].sort());
  };
  const fromHtml = (html: string) =>
    cellsOf([...html.matchAll(/<path fill="([^"]+)"(?: fill-opacity="([^"]+)")? d="([^"]+)"/g)].map((m) => [`${m[1]}@${m[2] ?? 1}`, m[3]!] as [string, string]));
  const files = readdirSync(join(root, "icons")).filter((f) => f.endsWith(".json"));
  it("paints the same pixels as the compiled static frame, for every animated icon", () => {
    let checked = 0;
    for (const f of files) {
      const icon = compileIcon(JSON.parse(readFileSync(join(root, "icons", f), "utf8")));
      if (!icon.animated) continue;
      for (const palette of [false, true])
        for (const face of [false, true]) {
          const m = palette ? icon.color : icon.mono;
          const layers = [...m.static, ...(face && icon.hasFace ? m.face.static : [])];
          const want = cellsOf(layers.map((l) => [`${l.fill}@${l.opacity ?? 1}`, l.d]));
          const html = renderToStaticMarkup(<PixelIcon name={icon.name as never} animate={false} palette={palette} face={face} />);
          expect(fromHtml(html), `${icon.name} palette=${palette} face=${face}`).toEqual(want);
        }
      checked++;
    }
    expect(checked).toBeGreaterThan(400);
  }, 60_000); // renders 427 icons x 4 looks: ~2 s locally, ~8 s on a CI runner
});
