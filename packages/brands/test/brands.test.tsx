import { buildSync } from "esbuild";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { AppleIcon } from "@pixelitup/react";
import { AppleLogo, BrandLogo, brandNames, GoogleLogo } from "../src/index";

describe("brand logos", () => {
  it("renders a static mono logo by default, with no animation CSS", () => {
    const html = renderToStaticMarkup(<AppleLogo />);
    expect(html).toContain('class="pxu pxu-apple-logo"');
    expect(html).toContain('viewBox="0 0 16 16"');
    expect(html).toContain('fill="currentColor"');
    expect(html).not.toContain("<style");
  });

  it("never clashes with the icon of the same name", () => {
    expect(renderToStaticMarkup(<AppleIcon animate={false} />)).toContain(`class="pxu pxu-apple"`);
    expect(renderToStaticMarkup(<AppleLogo />)).not.toMatch(/pxu-apple[ "]/);
    expect(AppleLogo.displayName).toBe("AppleLogo");
    expect(AppleIcon.displayName).toBe("AppleIcon");
  });

  it("palette mode uses the brand colours", () => {
    const html = renderToStaticMarkup(<GoogleLogo palette />);
    for (const c of ["#4285F4", "#EA4335", "#FBBC05", "#34A853"]) expect(html).toContain(c);
  });

  it("takes the same props as the icons", () => {
    const html = renderToStaticMarkup(<GoogleLogo size={32} title="Google" className="x" />);
    expect(html).toContain('width="32"');
    expect(html).toContain("<title>Google</title>");
    expect(html).toContain("pxu-google-logo x");
  });

  it("BrandLogo renders by name", () => {
    expect(renderToStaticMarkup(<BrandLogo name="apple" />)).toContain("pxu-apple-logo");
    expect(brandNames).toContain("google");
  });
});

describe("bundle", () => {
  it("tree-shakes: importing one logo doesn't pull in the others", () => {
    const out = buildSync({
      stdin: { contents: `import { AppleLogo } from "./src/index"; console.log(AppleLogo);`, resolveDir: join(__dirname, ".."), loader: "ts" },
      bundle: true,
      write: false,
      format: "esm",
      external: ["react", "react/jsx-runtime", "@pixelitup/react"],
      minify: true,
    });
    const code = out.outputFiles[0]!.text;
    expect(code).toContain("apple-logo");
    expect(code).not.toContain("google-logo");
  });
});
