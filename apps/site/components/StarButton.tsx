import { GithubLogo } from "@pixelitup/brands";
import { PixelIcon } from "@pixelitup/react";
import { compact, DOWNLOADS_MIN, GITHUB, NPM, npmDownloads, githubStars } from "@/lib/site";
import { StarCount } from "./StarCount";

/** Monthly npm downloads, next to the star button. Hidden until the count is worth showing. */
export async function DownloadsPill() {
  const n = await npmDownloads();
  if (n == null || n < DOWNLOADS_MIN) return null;
  return (
    <a href={NPM} className="npm-pill" aria-label={`${n} npm downloads last month`}>
      <PixelIcon name="download" size={16} palette animate={false} />
      <span>{compact(n)}/mo</span>
    </a>
  );
}

/** "Star ★ 152" button for the nav. The count is fetched at build time, then refreshed in the browser (StarCount). */
export async function StarButton() {
  const stars = await githubStars();
  return (
    <a href={GITHUB} className="star-btn" aria-label="Star Pixel It Up on GitHub">
      <GithubLogo size={18} color="currentColor" />
      <span>Star</span>
      <PixelIcon name="star" size={16} palette animate={false} />
      <StarCount initial={stars} />
    </a>
  );
}
