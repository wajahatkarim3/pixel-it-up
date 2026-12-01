import { buildSync } from "esbuild";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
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
