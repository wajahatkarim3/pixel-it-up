"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import type { Entry, Section, Tab } from "@/lib/icons";
import { GITHUB, REQUEST_ICON } from "@/lib/site";
import { zipUrl } from "@/lib/svg";
import { BrandLogo } from "@pixelitup/brands";
import { InstallBox } from "./InstallBox";
import { OPEN_EVENT } from "./Dock";
import { Glyph } from "./Glyph";
import { IconDetail } from "./IconDetail";
import { BASE, withBase } from "@/lib/base";

const slugFromPath = (p: string) => /^\/icons\/([^/]+)\/?$/.exec(p.slice(BASE.length))?.[1] ?? null;

/** Tabs, search and every icon and logo, grouped in sections. Opening one shows it in a sheet at /icons/<slug>/. */
export function Catalog({ entries, sections, tabs }: { entries: Entry[]; sections: Section[]; tabs: Tab[] }) {
  const [query, setQuery] = useState("");
  const q = useDeferredValue(query.trim().toLowerCase());
  const [tab, setTabState] = useState("all");
  const [open, setOpen] = useState<Entry | null>(null);
  const pushed = useRef(false);
  const top = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const bySlug = useMemo(() => new Map(entries.map((e) => [e.slug, e])), [entries]);

  const setTab = (id: string) => {
    setTabState(id);
    // Jump back to the first result, with the tabs where they stick.
    const y = (top.current?.getBoundingClientRect().top ?? 0) + window.scrollY - 12;
    if (window.scrollY > y) window.scrollTo({ top: y, behavior: "smooth" });
    history.replaceState(history.state, "", withBase(id === "all" ? "/icons/" : `/icons/#${id}`));
  };
  const show = useCallback(
    (slug: string) => {
      const e = bySlug.get(slug);
      if (!e) return;
      setOpen(e);
      history.pushState(history.state, "", withBase(`/icons/${slug}/`));
      pushed.current = true;
    },
    [bySlug],
  );
  // From one icon to another inside the sheet: replace the URL, so closing still goes straight back to /icons/.
  const swap = (e: Entry) => {
    setOpen(e);
    history.replaceState(history.state, "", withBase(`/icons/${e.slug}/`));
    sheet.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const close = useCallback(() => {
    if (pushed.current) history.back();
    else history.replaceState(history.state, "", withBase("/icons/"));
    pushed.current = false;
    setOpen(null);
  }, []);

  useEffect(() => {
    const hash = location.hash.slice(1);
    if (hash === "search") document.getElementById("icon-search")?.focus();
    else if (tabs.some((t) => t.id === hash)) setTabState(hash);
    const onPop = () => {
      const slug = slugFromPath(location.pathname);
      pushed.current = false;
      setOpen(slug ? (bySlug.get(slug) ?? null) : null);
    };
    const onOpen = (e: Event) => show((e as CustomEvent<string>).detail);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("popstate", onPop);
    window.addEventListener(OPEN_EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener(OPEN_EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, [tabs, bySlug, show, close]);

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
      <div ref={top} />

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
              <a
                key={e.slug}
                href={withBase(`/icons/${e.slug}/`)}
                className="card pxu-group"
                onClick={(ev) => {
                  if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
                  ev.preventDefault();
                  show(e.slug);
                }}
                aria-label={`${e.title} ${e.kind === "brand" ? "logo" : "icon"}`}
              >
                <span className="card-icon">
                  <Glyph entry={e} size={48} />
                </span>
                <span className="card-name">{e.kind === "brand" ? e.title : e.slug}</span>
                {e.states.length > 0 && <span className="badge" title={`animated: ${e.states.join(", ")}`} />}
              </a>
            ))}
          </div>
        </div>
      ))}
      {groups.length === 0 && (
        <p className="empty">
          No icons match “{query}”. <a href={REQUEST_ICON}>Request it on GitHub</a>.
        </p>
      )}

      {open && (
        <div className="backdrop" onClick={close}>
          <div ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-label={open.title} onClick={(e) => e.stopPropagation()}>
            <IconDetail key={open.slug} entry={open} onClose={close} />
            <Related entry={open} entries={entries} sections={sections} onPick={swap} />
            <a className="sheet-link" href={withBase(`/icons/${open.slug}/`)}>
              open page →
            </a>
          </div>
        </div>
      )}
    </section>
  );
}

/** Up to 12 more icons from the same section, shown under the detail in the sheet. */
function Related({ entry, entries, sections, onPick }: { entry: Entry; entries: Entry[]; sections: Section[]; onPick: (e: Entry) => void }) {
  const section = sections.find((s) => s.id === entry.section);
  const more = entries.filter((e) => e.section === entry.section && e.slug !== entry.slug).slice(0, 12);
  if (!section || more.length === 0) return null;
  return (
    <div className="sheet-related">
      <h3 className="cat-title">
        more {section.label.toLowerCase()} <small>{section.count}</small>
      </h3>
      <div className="grid">
        {more.map((e) => (
          <a
            key={e.slug}
            href={withBase(`/icons/${e.slug}/`)}
            className="card pxu-group"
            onClick={(ev) => {
              if (ev.metaKey || ev.ctrlKey || ev.shiftKey) return;
              ev.preventDefault();
              onPick(e);
            }}
            aria-label={`${e.title} ${e.kind === "brand" ? "logo" : "icon"}`}
          >
            <span className="card-icon">
              <Glyph entry={e} size={40} />
            </span>
            <span className="card-name">{e.kind === "brand" ? e.title : e.slug}</span>
          </a>
        ))}
      </div>
    </div>
  );
}
