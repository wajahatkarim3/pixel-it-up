import type { NextConfig } from "next";

// Static export: plain files in out/, served by any CDN (Cloudflare later). No server, no database.
const config: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  trailingSlash: true,
};
export default config;
