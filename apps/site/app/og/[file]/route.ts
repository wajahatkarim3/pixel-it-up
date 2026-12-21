import { findEntry, loadCatalog } from "@/lib/icons";
import { iconCard, siteCard } from "@/lib/og";

// og:image PNGs, written into out/og/ at build time: site.png plus one per icon (<slug>.png).
// A route (not opengraph-image.tsx) so the files end in .png and static hosts send image/png.
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => [{ file: "site.png" }, ...loadCatalog().entries.map((e) => ({ file: `${e.slug}.png` }))];

// A mix from every tab, in colour.
const PICKS = ["star", "cat", "rocket", "pizza", "astronaut", "heart", "ghost", "github-logo", "happy", "bell", "balloon", "typescript-logo"];

export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const slug = (await params).file.replace(/\.png$/, "");
  if (slug === "site") return siteCard(loadCatalog().entries.length, PICKS.map((s) => findEntry(s)).filter((e) => e !== undefined));
  const e = findEntry(slug);
  return e ? iconCard(e) : new Response("Not found", { status: 404 });
}
