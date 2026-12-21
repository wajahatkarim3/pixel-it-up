"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { Entry, Section, Tab } from "@/lib/icons";
import { GITHUB, REQUEST_ICON } from "@/lib/site";
import { zipUrl } from "@/lib/svg";
import { BrandLogo } from "@pixelitup/brands";
import { InstallBox } from "./InstallBox";
import { Glyph } from "./Glyph";
import { IconLink, useIconSheet } from "./IconSheet";
import { withBase } from "@/lib/base";

/** Tabs, search and every icon and logo, grouped in sections. Clicking one opens the site-wide sheet (components/IconSheet.tsx). */
export function Catalog({ entries, sections, tabs }: { entries: Entry[]; sections: Section[]; tabs: Tab[] }) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [tab, setTabState] = useState("all");
  const top = useRef<HTMLDivElement>(null);
  const bySlug = useMemo(() => new Map(entries.map((e) => [e.slug, e])), [entries]);

  const setTab = (id: string) => {
    setTabState(id);
    // Jump back to the first result, with the tabs where they stick.
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 12;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
    history.replaceState(history.state, "", withBase(id === "all" ? "/icons/" : `/icons/#${id}`));
  };
  const { seed } = useIconSheet();
  useEffect(() => seed({ entries, sections }), [seed, entries, sections]);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash === "search") document.getElementById("icon-search")?.focus();
    else if (tabs.some((t) => t.id === hash)) setTabState(hash);
  }, [tabs]);
  // A link to /icons/#brands while already here (footer, back/forward): switch tabs and scroll up to the results.
  const onHash = useRef(() => {});
  onHash.current = () => {
    const hash = location.hash.slice(1);
    if (hash === "search") document.getElementById("icon-search")?.focus();
    else if (tabs.some((t) => t.id === hash)) (setQuery(""), setTab(hash));
  };
  useEffect(() => {
    const on = () => onHash.current();
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);

  const shown = useMemo(() => {
    const hit = (e: Entry) => !q || [e.slug, e.title, e.section, ...e.tags].some((s) => s.toLowerCase().includes(q));
    return entries.filter((e) => (q || tab === "all" || e.tab === tab) && hit(e));
  }, [entries, q, tab]);
  // The ZIP button follows the open tab; while searching it offers everything.
  const zipTab = (!q && tabs.find((t) => t.id === tab)) || tabs[0]!;
  const groups = sections.map((s) => ({ ...s, items: shown.filter((e) => e.section === s.id) })).filter((g) => g.items.length);

  return (
    <section className="catalog">
      <div className="sec-head">
        <h1>the whole set</h1>
        <p>
          {entries.filter((e) => e.kind === "icon").length} icons and {entries.filter((e) => e.kind === "brand").length} brand logos. Hover to play, click for code and downloads, recolour from the dock.
        </p>
        <div className="sec-cta">
          <InstallBox />
          <a className="round-btn" href={GITHUB} aria-label="Pixel It Up on GitHub" title="GitHub">
            <BrandLogo name="github" size={20} color="currentColor" />
          </a>
        </div>
      </div>
      {/* Scroll targets for /icons/#brands etc.: Next and the browser scroll a link's hash to the element with that id. */}
      <div ref={top} className="tab-anchors">
        {tabs.map((t) => (
          <span key={t.id} id={t.id} />
        ))}
      </div>

      <div className="toolbar">
        <div className="search-row">
          <input
            id="icon-search"
            className="search"
            type="search"
            placeholder={`search ${entries.length} icons…`}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search icons"
          />
          <a className="zip-btn pxu-group" href={zipUrl(zipTab.id)} download aria-label={`Download ${zipTab.label === "All" ? "every icon" : zipTab.label} as a ZIP of SVGs`}>
            <Glyph entry={{ name: "download", kind: "icon" }} size={20} />
            <span>{zipTab.id}.zip</span>
          </a>
        </div>
        <div className="cat-tabs" role="tablist" aria-label="Categories">
          {tabs.map((t) => {
            const on = !q && tab === t.id;
            const sample = bySlug.get(t.sample);
            return (
              <button key={t.id} role="tab" aria-selected={on} className={on ? "cat-tab on" : "cat-tab"} onClick={() => (setQuery(""), setTab(t.id))}>
                {sample && <Glyph entry={sample} size={20} animate={false} />}
                <span>{t.label}</span>
                <small>{t.count}</small>
              </button>
            );
          })}
        </div>
      </div>

      {groups.map((g) => (
        <div key={g.id} className="cat-section" id={`s-${g.id}`}>
          <h2 className="cat-title">
            {g.label} <small>{g.items.length}</small>
          </h2>
          <div className="grid">
            {g.items.map((e) => (
              <IconLink key={e.slug} slug={e.slug} className="card pxu-group" aria-label={`${e.title} ${e.kind === "brand" ? "logo" : "icon"}`}>
                <span className="card-icon">
                  <Glyph entry={e} size={48} />
                </span>
                <span className="card-name">{e.kind === "brand" ? e.title : e.slug}</span>
                {e.states.length > 0 && <span className="badge" title={`animated: ${e.states.join(", ")}`} />}
              </IconLink>
            ))}
          </div>
        </div>
      ))}
      {groups.length === 0 && (
        <p className="empty">
          No icons match “{query}”. <a href={REQUEST_ICON}>Request it on GitHub</a>.
        </p>
      )}
    </section>
  );
}
