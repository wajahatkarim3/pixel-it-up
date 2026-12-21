import type { Metadata } from "next";
import { ogImage } from "@/lib/og";
import { Catalog } from "@/components/Catalog";
import { counts, loadCatalog } from "@/lib/icons";

const n = counts();
const DESCRIPTION = `Browse ${n.icons} pixel-art icons (${n.animated} animated) and ${n.logos} brand logos. Search, recolour, turn faces on, copy React code or download SVG.`;

export const metadata: Metadata = {
  title: "All icons",
  description: DESCRIPTION,
  alternates: { canonical: "/icons/" },
  openGraph: { type: "website", siteName: "Pixel It Up", title: "All icons · Pixel It Up", description: DESCRIPTION, images: [ogImage("site", "Pixel It Up: animated pixel icons for React and SVG")], url: "/icons/" },
};

export default function IconsPage() {
  const { entries, sections, tabs } = loadCatalog();
  return (
    <main>
      <Catalog entries={entries} sections={sections} tabs={tabs} />
    </main>
  );
}
