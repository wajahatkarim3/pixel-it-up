import Link from "next/link";
import { Glyph } from "@/components/Glyph";
import { InstallBox } from "@/components/InstallBox";
import { SoleBuddy } from "@/components/SoleBuddy";
import { Tip } from "@/components/Tip";
import { Stickers } from "@/components/Stickers";
import { RealUI } from "@/components/RealUI";
import { counts, loadCatalog } from "@/lib/icons";
import { GITHUB, MAKER_LINKS, NOWKIT, SOLE, SPONSOR, X } from "@/lib/site";
import { BrandLogo } from "@pixelitup/brands";
import { PixelIcon } from "@pixelitup/react";
import { withBase } from "@/lib/base";
import { IconLink } from "@/components/IconSheet";

const FAVOURITES = ["cat", "rocket", "pizza", "unicorn", "astronaut", "heart-eyes", "dinosaur", "ufo", "bell", "trash", "github-logo", "react-logo", "panda", "wizard", "donut", "hot-air-balloon"];

export default function Home() {
  const { entries, sections } = loadCatalog();
  const n = counts();
  const logos = entries.filter((e) => e.kind === "brand").length;
  const iconSets = sections.filter((s) => s.tab !== "brands" && s.tab !== "languages").length;
  const bySlug = new Map(entries.map((e) => [e.slug, e]));
  const icon = (name: string) => ({ name, kind: "icon" as const });
  return (
    <>
      <header className="hero">
        <Stickers />
        <div className="hero-copy">
          <a className="kicker" href={SPONSOR}>
            <Glyph entry={icon("heart")} size={16} />
            sponsor pixel it up on github →
          </a>
          <h1>
            pixel icons
            <br />
            that come alive.
          </h1>
          <p className="sub">hover them. poke them. give them faces.</p>
          <p className="lede">Hand-drawn pixel-art icons that blink, beat and ring. One tiny component, no dependencies, crisp at every size.</p>
          <div className="cta">
            <Link className="pill dark big" href="/icons/">
              browse {entries.length} icons
            </Link>
            <InstallBox />
          </div>
          <p className="fine">
            free & open source · MIT<span className="fine-hint"> · click anywhere for a sticker · recolour from the dock below</span>
          </p>
        </div>
      </header>

      <section className="bento">
        <div className="tile tile-yellow">
          <h3>made for the web</h3>
          <p>A React component per icon, a plain SVG file for everything else.</p>
          <ul className="chips">
            <li>React</li>
            <li>Next.js</li>
            <li>Server Components</li>
            <li>SVG files</li>
            <li>{logos} brand logos</li>
          </ul>
        </div>
        <div className="tile tile-pink pxu-group">
          <h3>alive on hover</h3>
          <p>{n.animated} icons move on hover. Rockets launch, clocks tick, padlocks pop open. Pure CSS, so it works in Server Components.</p>
          <div className="tile-icons">
            <Glyph entry={icon("rocket")} size={64} />
            <Glyph entry={icon("clock")} size={64} />
            <Glyph entry={icon("lock")} size={64} />
          </div>
        </div>
        <div className="tile tile-green">
          <h3>faces, if you want</h3>
          <p>
            Add <code>face</code> and the icon becomes a little buddy, like the ones in <a href="https://heysole.app">heysole</a>.
          </p>
          <div className="tile-icons">
            <Glyph entry={icon("flame")} size={64} face={false} />
            <span className="arrow">→</span>
            <Glyph entry={icon("flame")} size={64} face />
          </div>
        </div>
      </section>

      <section className="favs">
        <div className="sec-head">
          <h2>a few favourites</h2>
          <p>
            {entries.length - logos} icons in {iconSets} sets, from arrows to astronauts, plus {logos} logos for the apps and languages you use.
          </p>
        </div>
        <div className="favs-grid">
          {FAVOURITES.map((slug) => {
            const e = bySlug.get(slug)!;
            return (
              <IconLink key={slug} slug={slug} className="card pxu-group" aria-label={e.title}>
                <span className="card-icon">
                  <Glyph entry={e} size={48} />
                </span>
                <span className="card-name">{e.kind === "brand" ? e.title : slug}</span>
              </IconLink>
            );
          })}
        </div>
        <p className="favs-more">
          <Link className="pill dark big" href="/icons/">
            see all {entries.length}
          </Link>
        </p>
      </section>

      <RealUI />

      <section className="used">
        <div className="sec-head">
          <h2>used in</h2>
          <p>Apps that ship these icons.</p>
        </div>
        <a className="used-card" href={SOLE}>
          <div className="used-copy">
            <SoleBuddy size={72} />
            <h3>sole</h3>
            <p>A to-do app that lives in your MacBook&apos;s notch. One task at a time, and a pixel buddy that eats every task you finish. Its buddies are drawn in the same pixel style as these icons.</p>
            <span className="pill dark">heysole.app →</span>
          </div>
          <img className="used-shot" src={withBase("/brand/sole-notch.webp")} width={640} height={560} alt="sole's to-do list open in the MacBook notch" />
        </a>
      </section>

      <section className="sponsors">
        <h2>
          sponsors. <Glyph entry={icon("cat")} size={56} className="sp-mascot" />
        </h2>
        <p>
          I make Pixel It Up on my own, and every icon in it is free. NowKit and sole are my own products, keeping the first two spots warm. Sponsors pay for the
          time I spend drawing new icons.
        </p>
        <p className="sp-fine">The next spot is yours. Click the + to put your logo here.</p>
        <div className="sp-row">
          <a className="sp-tile tipped" href={NOWKIT} aria-label="NowKit">
            <img src={withBase("/brand/nowkit.png")} width={96} height={96} alt="" />
            <Tip title="NowKit" sub="Mobile app starter kits" />
          </a>
          <a className="sp-tile sp-light tipped" href={SOLE} aria-label="sole">
            <img src={withBase("/brand/sole.svg")} width={60} height={60} alt="" />
            <Tip title="sole" sub="A to-do app in your notch" />
          </a>
          <a className="sp-tile sp-add tipped" href={SPONSOR} aria-label="Become a sponsor">
            +
            <Tip title="Become a sponsor" sub="Your logo here" />
          </a>
        </div>
        <div className="sp-row">
          <a className="sp-tile sp-support tipped" href={GITHUB} aria-label="Star Pixel It Up on GitHub">
            <BrandLogo name="github" size={36} color="currentColor" />
            <span className="sp-badge">+</span>
            <Tip title="Star on GitHub" sub="Free, and it helps a lot" />
          </a>
          <a className="sp-tile sp-support tipped" href={SPONSOR} aria-label="Sponsor on GitHub">
            <PixelIcon name="heart" size={48} palette />
            <span className="sp-badge">+</span>
            <Tip title="Sponsor on GitHub" sub="Monthly or one time" />
          </a>
          <a className="sp-tile sp-support tipped" href={X} aria-label="Talk about sponsoring on X">
            <BrandLogo name="x" size={32} color="currentColor" />
            <span className="sp-badge">
              <PixelIcon name="chat" size={12} color="#fff" animate={false} />
            </span>
            <Tip title="Talk sponsorship" sub="@WajahatKarim on X" />
          </a>
        </div>
        <p className="sp-sign">
          Thank you so much,
          <br />
          Wajahat
        </p>
      </section>

      <section className="maker">
        <div className="mk-face">
          <img className="me" src={withBase("/brand/wajahat.jpg")} width={128} height={128} alt="Wajahat Karim" loading="lazy" />
          <span className="perch">
            <Glyph entry={icon("star")} size={52} face />
          </span>
        </div>
        <p className="eye">who made this</p>
        <h2>
          independent.
          <br />
          <span className="ink">bootstrapped.</span>
        </h2>
        <p className="mk-body">
          <b>Hi, I&apos;m Wajahat.</b> I draw every icon here myself and use them in my own apps. No investors, no paid tier, no reason to lock an icon
          behind a login. Just a free set that keeps growing.
        </p>
        <p className="mk-sig">Wajahat Karim · building in public</p>
        <nav className="mk-socials" aria-label="Wajahat Karim online">
          {MAKER_LINKS.map((l) => (
            <a key={l.href} className="tipped" href={l.href} target="_blank" rel="noopener noreferrer" aria-label={`${l.sub}: ${l.label}`}>
              <Glyph entry={{ name: l.icon, kind: l.kind }} size={24} palette face={false} animate={false} />
              <Tip title={l.sub} sub={l.label} />
            </a>
          ))}
        </nav>
      </section>

      <section className="final">
        <Glyph entry={icon("unicorn")} size={64} className="final-st fs-1" />
        <Glyph entry={icon("pizza")} size={64} className="final-st fs-2" />
        <Glyph entry={icon("ufo")} size={60} className="final-st fs-3" />
        <Glyph entry={icon("heart-eyes")} size={56} className="final-st fs-4" />
        <h2>
          ready to give your UI
          <br />
          some life?
        </h2>
        <div className="cta">
          <Link className="pill dark big" href="/docs/">
            get started →
          </Link>
          <InstallBox />
        </div>
      </section>
    </>
  );
}
