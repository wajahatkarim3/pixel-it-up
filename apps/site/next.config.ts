import type { NextConfig } from "next";

// Served at shipkaro.dev/pixels. BASE_PATH="" builds for a site at the root of its own domain.
const basePath = process.env.BASE_PATH ?? "/pixels";

// Static export: plain files in out/, served by any CDN (Cloudflare later). No server, no database.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
  basePath,
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
};
export default config;
