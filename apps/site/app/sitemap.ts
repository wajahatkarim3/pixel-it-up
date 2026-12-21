import type { MetadataRoute } from "next";
import { loadCatalog } from "@/lib/icons";
import { SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

// Every page, built once per deploy. No lastModified: the build date would mark all 530 pages changed on each deploy.
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/icons/", "/docs/", ...loadCatalog().entries.map((e) => `/icons/${e.slug}/`)];
  return pages.map((p) => ({ url: SITE_URL + p }));
}
