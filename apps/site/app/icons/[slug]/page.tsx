import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Glyph } from "@/components/Glyph";
import { IconDetail } from "@/components/IconDetail";
import { IconLink } from "@/components/IconSheet";
import { findEntry, loadCatalog } from "@/lib/icons";
import { ogImage } from "@/lib/og";

export const dynamicParams = false;
export const generateStaticParams = () => loadCatalog().entries.map((e) => ({ slug: e.slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const e = findEntry((await params).slug);
  if (!e) return {};
  const what = e.kind === "brand" ? "logo" : "icon";
  const title = `${e.title} pixel ${what}`;
  const description =
    e.kind === "brand"
      ? `${e.title} logo as 16×16 pixel art, in brand colours or one colour. Free React component and SVG. Trademark of its owner.`
      : `Free ${e.states.length ? "animated " : ""}pixel-art ${e.title.toLowerCase()} icon for React and SVG${e.face ? ", with an optional face" : ""}. ${e.tags.join(", ")}.`;
  const url = `/icons/${e.slug}/`;
  return { title, description, alternates: { canonical: url }, openGraph: { type: "website", siteName: "Pixel It Up", title, description, url, images: [ogImage(e.slug, `${e.title} ${what}, 16×16 pixel art`)] } };
}

export default async function IconPage({ params }: Props) {
  const entry = findEntry((await params).slug);
  if (!entry) notFound();
  const { entries, sections } = loadCatalog();
  const section = sections.find((s) => s.id === entry.section)!;
  const related = entries.filter((e) => e.section === entry.section && e.slug !== entry.slug).slice(0, 12);
  return (
    <main className="icon-page">
      <p className="crumbs">
        <Link href="/icons/">icons</Link> / <Link href={`/icons/#${section.tab}`}>{section.label.toLowerCase()}</Link> / <span>{entry.slug}</span>
      </p>
      <div className="sheet sheet-page">
        <IconDetail entry={entry} />
      </div>
      {related.length > 0 && (
        <section className="related">
          <h2 className="cat-title">
            more {section.label.toLowerCase()} <small>{section.count}</small>
          </h2>
          <div className="grid">
            {related.map((e) => (
              <IconLink key={e.slug} slug={e.slug} className="card pxu-group" aria-label={e.title}>
                <span className="card-icon">
                  <Glyph entry={e} size={48} />
                </span>
                <span className="card-name">{e.kind === "brand" ? e.title : e.slug}</span>
              </IconLink>
            ))}
          </div>
        </section>
      )}
    </main>
  );
}
