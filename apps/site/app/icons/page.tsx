import type { Metadata } from "next";
import { Catalog } from "@/components/Catalog";
import { loadCatalog } from "@/lib/icons";

export const metadata: Metadata = {
  title: "All icons",
  description: `Browse ${loadCatalog().entries.length} animated pixel-art icons and brand logos. Search, recolour, turn faces on, copy React code or download SVG.`,
};

export default function IconsPage() {
  const { entries, sections, tabs } = loadCatalog();
  return (
    <main>
      <Catalog entries={entries} sections={sections} tabs={tabs} />
    </main>
  );
}
