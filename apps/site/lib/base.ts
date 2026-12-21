/**
 * The site lives under a path (shipkaro.dev/pixels), set as `basePath` in next.config.ts.
 * next/link and the router add it themselves; raw URLs (img src, fetch, history, plain <a>, downloads) go through withBase.
 */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const withBase = (path: string) => BASE + path;
