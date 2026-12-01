import { PixelIcon, type IconName } from "@pixelitup/react";
import { Catalog } from "@/components/Catalog";
import { InstallBox } from "@/components/InstallBox";
import { loadIcons } from "@/lib/icons";

const GITHUB = "https://github.com/wajahatkarim3/pixel-it-up";

export default function Home() {
  const icons = loadIcons();
  const animated = icons.filter((i) => i.states.length);
  return (
    <>
      <nav className="nav">
        <a className="brand" href="/">
          <PixelIcon name="heart" size={24} palette animate="hover" />
          Pixel It Up
        </a>
        <div className="nav-links">
          <a href="#icons">Icons</a>
          <a href={GITHUB} className="btn btn-small">
            Star on GitHub
          </a>
        </div>
      </nav>

      <header className="hero">
        <h1>
          Pixel icons
          <br />
          that <span className="hl">move.</span>
        </h1>
        <p className="lede">
          Animated pixel-art icons for React, Jetpack Compose and SwiftUI. Hover to play. Free and open source.
        </p>
        <InstallBox />
        <div className="hero-actions">
          <a className="btn" href="#icons">
            Browse {icons.length} icons
          </a>
          <a className="btn btn-ghost" href={GITHUB}>
            GitHub
          </a>
        </div>
        <div className="hero-grid" aria-hidden="true">
          {animated.map((i) => (
            <PixelIcon
              key={i.name}
              name={i.name as IconName}
              size={64}
              palette
              animate={(i.states.includes("idle") ? "idle" : i.states[0]) as "idle" | "hover" | "active"}
            />
          ))}
        </div>
      </header>

      <main id="icons">
        <Catalog icons={icons} />
      </main>

      <footer className="footer">
        <p>
          MIT licensed. Inspired by <a href="https://github.com/Sam721166/stick-it-up">Stick It Up</a>.
        </p>
      </footer>
    </>
  );
}
