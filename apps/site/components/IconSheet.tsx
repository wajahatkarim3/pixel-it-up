"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type AnchorHTMLAttributes, type ReactNode } from "react";
import { BASE, withBase } from "@/lib/base";
import type { Entry, Section } from "@/lib/icons";
import { Glyph } from "./Glyph";
import { IconDetail } from "./IconDetail";

/**
 * One rule for every icon click on the site: the icon opens in a sheet over the page you are on,
 * and the URL becomes its page (/icons/<slug>/), so a refresh or a shared link shows the full page.
 * Back, Escape, × or a click outside closes it.
 */

type CatalogData = { entries: Entry[]; sections: Section[] };
let seeded: CatalogData | undefined;
let fetched: Promise<CatalogData> | undefined;
// Icon data comes from one static file, fetched the first time someone opens an icon (the catalog page seeds it instead).
const catalog = (): Promise<CatalogData> => (seeded ? Promise.resolve(seeded) : (fetched ??= fetch(withBase("/catalog.json")).then((r) => r.json() as Promise<CatalogData>)));

const iconPath = (slug: string) => withBase(`/icons/${slug}/`);
const slugFromPath = (p: string) => /^\/icons\/([^/]+)\/?$/.exec(p.slice(BASE.length))?.[1] ?? null;
/** Marks history entries made by the sheet, with the URL of the page under it. */
const KEY = "pxuBase";
const here = () => location.pathname + location.search + location.hash;
const withKey = (base: string | null) => {
  const { [KEY]: _, ...rest } = (history.state ?? {}) as Record<string, unknown>;
  return base === null ? rest : { ...rest, [KEY]: base };
};

interface Api {
  open: (slug: string) => void;
  random: () => void;
  /** Hand over data the page already has, so the first open needs no fetch. */
  seed: (data: CatalogData) => void;
}
const Ctx = createContext<Api>({ open: () => {}, random: () => {}, seed: () => {} });
export const useIconSheet = () => useContext(Ctx);

export function IconSheetProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<CatalogData | null>(null);
  const [entry, setEntry] = useState<Entry | null>(null);
  const openRef = useRef<Entry | null>(null);
  const pushed = useRef(false);
  const base = useRef<string | null>(null);
  const sheet = useRef<HTMLDivElement>(null);

  const show = useCallback((e: Entry | null) => {
    openRef.current = e;
    setEntry(e);
  }, []);

  const open = useCallback(
    async (slug: string) => {
      const c = await catalog();
      setData(c);
      const e = c.entries.find((x) => x.slug === slug);
      if (!e) return;
      if (openRef.current) {
        // Icon to icon inside the sheet: replace, so closing still goes straight back to the page.
        history.replaceState(withKey(base.current), "", iconPath(slug));
        sheet.current?.scrollTo({ top: 0, behavior: "smooth" });
      } else {
        base.current = here();
        history.pushState(withKey(base.current), "", iconPath(slug));
        pushed.current = true;
      }
      show(e);
    },
    [show],
  );

  const close = useCallback(() => {
    if (!openRef.current) return;
    if (pushed.current) history.back();
    else if (base.current !== null) history.replaceState(withKey(null), "", base.current);
    pushed.current = false;
    base.current = null;
    show(null);
  }, [show]);

  const random = useCallback(async () => {
    const { entries } = await catalog();
    void open(entries[Math.floor(Math.random() * entries.length)]!.slug);
  }, [open]);

  const seed = useCallback((d: CatalogData) => {
    seeded ??= d;
  }, []);

  useEffect(() => {
    // Back and forward: an entry the sheet made reopens it over its page; any other entry closes it.
    const onPop = () => {
      const b = (history.state as Record<string, unknown> | null)?.[KEY];
      const slug = slugFromPath(location.pathname);
      pushed.current = false;
      if (typeof b === "string" && slug) {
        base.current = b;
        void catalog().then((c) => {
          setData(c);
          show(c.entries.find((x) => x.slug === slug) ?? null);
        });
      } else {
        base.current = null;
        show(null);
      }
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("popstate", onPop);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("keydown", onKey);
    };
  }, [close, show]);

  return (
    <Ctx.Provider value={{ open, random, seed }}>
      {children}
      {entry && data && (
        <div className="backdrop" onClick={close}>
          <div ref={sheet} className="sheet" role="dialog" aria-modal="true" aria-label={entry.title} onClick={(e) => e.stopPropagation()}>
            <IconDetail key={entry.slug} entry={entry} onClose={close} />
            <Related entry={entry} data={data} />
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

/** A link to an icon's page that opens the sheet instead (cmd/ctrl/shift-click still opens the page). */
export function IconLink({ slug, children, ...props }: { slug: string; children: ReactNode } & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const { open } = useIconSheet();
  return (
    <a
      {...props}
      href={iconPath(slug)}
      onClick={(ev) => {
        if (ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey || ev.button !== 0) return;
        ev.preventDefault();
        open(slug);
      }}
    >
      {children}
    </a>
  );
}

/** Up to 12 more icons from the same section, under the detail. */
export function Related({ entry, data, size = 40, className = "sheet-related" }: { entry: Entry; data: CatalogData; size?: number; className?: string }) {
  const section = data.sections.find((s) => s.id === entry.section);
  const more = data.entries.filter((e) => e.section === entry.section && e.slug !== entry.slug).slice(0, 12);
  if (!section || more.length === 0) return null;
  return (
    <div className={className}>
      <h3 className="cat-title">
        more {section.label.toLowerCase()} <small>{section.count}</small>
      </h3>
      <div className="grid">
        {more.map((e) => (
          <IconLink key={e.slug} slug={e.slug} className="card pxu-group" aria-label={`${e.title} ${e.kind === "brand" ? "logo" : "icon"}`}>
            <span className="card-icon">
              <Glyph entry={e} size={size} />
            </span>
            <span className="card-name">{e.kind === "brand" ? e.title : e.slug}</span>
          </IconLink>
        ))}
      </div>
    </div>
  );
}
