import { PixelIcon } from "@pixelitup/react";
import { Catalog } from "@/components/Catalog";
import { InstallBox } from "@/components/InstallBox";
import { Stickers } from "@/components/Stickers";
import { loadIcons } from "@/lib/icons";

const GITHUB = "https://github.com/wajahatkarim3/pixel-it-up";

export default function Home() {
  const icons = loadIcons();
  return (
    <>
      <nav className="nav">
        <a className="brand" href="/">
          <PixelIcon name="heart" size={28} palette face />
          <span>pixel it up</span>
        </a>
        <div className="nav-pill">
          <a href="#icons">icons</a>
          <a href="#platforms">platforms</a>
          <a href={`${GITHUB}#readme`}>docs</a>
          <a href={GITHUB} className="pill dark">
            star on github
          </a>
        </div>
      </nav>

      <header className="hero">
        <Stickers />
        <div className="hero-copy">
          <p className="kicker">
            <PixelIcon name="flame" size={16} palette face />
            animated pixel icons · react · compose · swiftui
          </p>
          <h1>
            pixel icons
            <br />
            that come alive.
          </h1>
          <p className="sub">hover them. poke them. give them faces.</p>
          <p className="lede">
            Hand-drawn pixel-art icons that blink, beat and ring. One tiny component, no dependencies, crisp at every size.
          </p>
          <div className="cta">
            <a className="pill dark big" href="#icons">
              browse {icons.length} icons
            </a>
            <InstallBox />
          </div>
          <p className="fine">free & open source · MIT · drag the stickers around</p>
        </div>
      </header>

      <section id="platforms" className="bento">
        <div className="tile tile-yellow">
          <h3>every platform</h3>
          <p>One pixel grid, generated for each:</p>
          <ul className="chips">
            <li>React</li>
            <li>Jetpack Compose</li>
            <li>SwiftUI</li>
            <li>SVG</li>
            <li>PNG · GIF</li>
          </ul>
        </div>
        <div className="tile tile-pink pxu-group">
          <h3>alive on hover</h3>
          <p>Bells ring, hearts beat, trash lids pop. Pure CSS, so it works in Server Components.</p>
          <div className="tile-icons">
            <PixelIcon name="bell" size={64} palette face />
            <PixelIcon name="heart" size={64} palette face />
            <PixelIcon name="trash" size={64} palette face />
          </div>
        </div>
        <div className="tile tile-green">
          <h3>faces, if you want</h3>
          <p>
            Add <code>face</code> and the icon becomes a little buddy, like the ones in{" "}
            <a href="https://heysole.app">heysole</a>.
          </p>
          <div className="tile-icons">
            <PixelIcon name="flame" size={64} palette />
            <span className="arrow">→</span>
            <PixelIcon name="flame" size={64} palette face />
          </div>
        </div>
      </section>

      <main id="icons">
        <Catalog icons={icons} />
      </main>

      <footer className="footer">
        <PixelIcon name="heart" size={24} palette face />
        <p>
          MIT licensed. Made by the maker of <a href="https://heysole.app">heysole</a>. Inspired by{" "}
          <a href="https://github.com/Sam721166/stick-it-up">Stick It Up</a>.
        </p>
      </footer>
    </>
  );
}
