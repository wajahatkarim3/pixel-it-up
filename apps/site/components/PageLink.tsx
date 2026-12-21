"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { withBase } from "@/lib/base";

const bare = (p: string) => p.replace(/\/+$/, "");

/**
 * A link to a page of this site. To another page it is a Next link. To the page you are on (/icons/#brands from /icons/)
 * it is a plain anchor: the browser then fires `hashchange`, which the catalog listens to. Next's own same-page hash
 * navigation uses history.pushState, which fires nothing, so the catalog would never switch tabs.
 */
export function PageLink({ href, children }: { href: string; children: ReactNode }) {
  const here = usePathname();
  return bare(href.split("#")[0]!) === bare(here) ? <a href={withBase(href)}>{children}</a> : <Link href={href}>{children}</Link>;
}
