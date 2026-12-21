import { GithubLogo } from "@pixelitup/brands";
import { PixelIcon } from "@pixelitup/react";
import { compact, DOWNLOADS_MIN, GITHUB, NPM, npmDownloads, githubStars } from "@/lib/site";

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

/** "Star ★ 152" button for the nav. The count comes from the GitHub API at build time. */
export async function StarButton() {
  const stars = await githubStars();
  return (
    <a href={GITHUB} className="star-btn" aria-label={`Star on GitHub${stars != null ? `, ${stars} stars` : ""}`}>
      <GithubLogo size={18} color="currentColor" />
      <span>Star</span>
      <PixelIcon name="star" size={16} palette animate={false} />
      {stars != null && <span className="star-count">{compact(stars)}</span>}
    </a>
  );
}
