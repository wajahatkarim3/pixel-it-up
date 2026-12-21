"use client";

import { useEffect, useState } from "react";
import { compact } from "@/lib/site";

const API = "https://api.github.com/repos/wajahatkarim3/pixel-it-up";
const KEY = "pxu-stars";
const HOUR = 60 * 60 * 1000;

/**
 * The star count. The build bakes in the count it saw; the browser then asks GitHub for the current one, at most once an
 * hour per visitor (cached in localStorage), so new stars show up without a redeploy. GitHub's unauthenticated API
 * allows 60 calls an hour per visitor's IP; if it says no, the build-time count stays.
 */
export function StarCount({ initial }: { initial: number | null }) {
  const [stars, setStars] = useState(initial);
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { n: number; at: number } | null;
      if (saved && Date.now() - saved.at < HOUR) return setStars(Math.max(saved.n, initial ?? 0));
    } catch {}
    const ctl = new AbortController();
    fetch(API, { signal: ctl.signal, headers: { Accept: "application/vnd.github+json" } })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (typeof d?.stargazers_count !== "number") return;
        setStars(d.stargazers_count);
        try {
          localStorage.setItem(KEY, JSON.stringify({ n: d.stargazers_count, at: Date.now() }));
        } catch {}
      })
      .catch(() => {});
    return () => ctl.abort();
  }, [initial]);
  return stars != null ? <span className="star-count">{compact(stars)}</span> : null;
}
