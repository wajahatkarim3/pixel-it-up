import { GithubLogo } from "@pixelitup/brands";
import { PixelIcon } from "@pixelitup/react";
import { compact, GITHUB, githubStars } from "@/lib/site";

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
