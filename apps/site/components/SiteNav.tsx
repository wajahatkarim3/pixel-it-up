import { PixelIcon } from "@pixelitup/react";
import Link from "next/link";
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
        <Link href="/icons/#brands">logos</Link>
        <Link href="/docs/">docs</Link>
        <DownloadsPill />
        <StarButton />
      </div>
    </nav>
  );
}
