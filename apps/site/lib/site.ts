/**
 * Where the site lives, for canonical URLs, the sitemap, og:image links and the URL printed on og images.
 * Must end in the same path as basePath in next.config.ts. Override with SITE_URL at build time.
 */
export const SITE_URL = (process.env.SITE_URL ?? "https://shipkaro.dev/pixels").replace(/\/$/, "");
export const GITHUB = "https://github.com/wajahatkarim3/pixel-it-up";
export const NPM = "https://www.npmjs.com/package/@pixelitup/react";
export const REQUEST_ICON = `${GITHUB}/issues/new?labels=icon-request&title=${encodeURIComponent("[Icon request]: ")}`;
export const X = "https://x.com/WajahatKarim";
/** The maker's links, for the "who made this" section. */
export const MAKER_LINKS = [
  { href: "https://wajahatkarim.com", label: "wajahatkarim.com", sub: "Website", icon: "globe", kind: "icon" },
  { href: X, label: "@WajahatKarim", sub: "X", icon: "x", kind: "brand" },
  { href: "https://linkedin.com/in/WajahatKarim", label: "Wajahat Karim", sub: "LinkedIn", icon: "linkedin", kind: "brand" },
  { href: "https://github.com/wajahatkarim3", label: "wajahatkarim3", sub: "GitHub", icon: "github", kind: "brand" },
  { href: "https://youtube.com/@wajahatkarim-yt", label: "@wajahatkarim-yt", sub: "YouTube", icon: "youtube", kind: "brand" },
] as const;
/** Where every "become a sponsor" link goes: the GitHub Sponsors page. */
export const SPONSOR = "https://github.com/sponsors/wajahatkarim3";
export const SHIPKARO = "https://shipkaro.dev";
export const SOLE = "https://heysole.app";
export const NOWKIT = "https://kit.shipkaro.dev";

/**
 * GitHub star count, fetched once per build (static export: refreshed on each deploy, never per visitor).
 * null while the repo is private or the API is unreachable; the button then shows no count.
 */
/** npm package whose downloads the nav shows. */
export const NPM_PACKAGE = "@pixelitup/react";
/** The downloads pill stays hidden below this many a month, so a brand-new package doesn't show "4 downloads". */
export const DOWNLOADS_MIN = 100;

/** Last month's npm downloads of the React package, fetched once per build. null when npm can't be reached. */
export async function npmDownloads(): Promise<number | null> {
  try {
    const r = await fetch(`https://api.npmjs.org/downloads/point/last-month/${NPM_PACKAGE}`, { next: { revalidate: 3600 } });
    if (!r.ok) return null;
    const n = (await r.json()).downloads;
    return typeof n === "number" ? n : null;
  } catch {
    return null;
  }
}

export async function githubStars(): Promise<number | null> {
  try {
    const r = await fetch("https://api.github.com/repos/wajahatkarim3/pixel-it-up", {
      headers: { Accept: "application/vnd.github+json", "User-Agent": "pixel-it-up-site" },
      next: { revalidate: 3600 }, // not force-cache: the build cache (kept between Vercel builds) would keep an old count forever
    });
    if (!r.ok) return null;
    const n = (await r.json()).stargazers_count;
    return typeof n === "number" ? n : null;
  } catch {
    return null;
  }
}

export const compact = (n: number) => (n < 1000 ? String(n) : `${(n / 1000).toFixed(n < 10000 ? 1 : 0).replace(/\.0$/, "")}k`);
