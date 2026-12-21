import { PixelIcon } from "@pixelitup/react";
import Link from "next/link";
import { PageLink } from "./PageLink";
import { DownloadsPill, StarButton } from "./StarButton";

export function SiteNav() {
  return (
    <nav className="nav">
      <Link className="brand" href="/">
        <PixelIcon name="star" size={30} palette face />
        <span>pixel it up</span>
      </Link>
      <div className="nav-pill">
        <Link href="/icons/">icons</Link>
        <PageLink href="/icons/#brands">logos</PageLink>
        <Link href="/docs/">docs</Link>
        <DownloadsPill />
        <StarButton />
      </div>
    </nav>
  );
}
