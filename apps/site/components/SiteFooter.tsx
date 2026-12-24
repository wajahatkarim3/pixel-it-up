import { PixelIcon } from "@pixelitup/react";
import { PageLink } from "./PageLink";
import { GITHUB, NPM, REQUEST_ICON, SHIPKARO, SOLE, SPONSOR } from "@/lib/site";
import { withBase } from "@/lib/base";

const COLUMNS: [string, [string, string][]][] = [
  ["Product", [["Icons", "/icons/"], ["Brand logos", "/icons/#brands"], ["Docs", "/docs/"], ["npm", NPM]]],
  ["Contribute", [["Request an icon", REQUEST_ICON], ["Report a bug", `${GITHUB}/issues/new?labels=bug`], ["Icon source files", `${GITHUB}/tree/main/icons`]]],
  ["Community", [["GitHub", GITHUB], ["Sponsor", SPONSOR], ["Issues & feedback", `${GITHUB}/issues`], ["Releases", `${GITHUB}/releases`]]],
  ["Legal", [["MIT license", `${GITHUB}/blob/main/LICENSE`], ["Trademarks", "/docs/#logos"]]],
];

/** "made with ♥ by shipkaro" pill, with the logo swapped for the theme. */
export function MadeBy() {
  return (
    <a className="made-by" href={SHIPKARO} target="_blank" rel="noopener">
      made with <PixelIcon name="heart" size={16} palette animate={false} /> by
      <img className="sk-light" src={withBase("/brand/shipkaro.png")} alt="shipkaro" width={78} height={19} />
      <img className="sk-dark" src={withBase("/brand/shipkaro-dark.png")} alt="shipkaro" width={78} height={19} />
    </a>
  );
}

export function SiteFooter() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <div className="footer-pitch">
          <p className="footer-line">
            pixel icons
            <br />
            that come alive.
          </p>
          <p className="footer-fine">
            Free and open source, MIT licensed. Made by the maker of <a href={SOLE}>sole</a>.
          </p>
          <MadeBy />
        </div>
        {COLUMNS.map(([title, links]) => (
          <div key={title} className="footer-col">
            <h3>{title}</h3>
            <ul>
              {links.map(([label, href]) => (
                <li key={label}>{href.startsWith("/") ? <PageLink href={href}>{label}</PageLink> : <a href={href}>{label}</a>}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="footer-mark" aria-hidden="true">
        <span>pixel it up</span>
        <PixelIcon name="cat" size={96} palette className="fm fm-1" />
        <PixelIcon name="star" size={72} palette face className="fm fm-2" />
        <PixelIcon name="rocket" size={84} palette face className="fm fm-3" />
      </div>
    </footer>
  );
}
