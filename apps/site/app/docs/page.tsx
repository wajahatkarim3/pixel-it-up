import type { Metadata } from "next";
import { ogImage } from "@/lib/og";
import Link from "next/link";
import { zipUrl } from "@/lib/svg";
import { CopyButton } from "@/components/CopyButton";
import { Glyph } from "@/components/Glyph";
import { Playground, type PlayIcon } from "@/components/Playground";
import { PmTabs } from "@/components/PmTabs";
import { findEntry } from "@/lib/icons";

const DESCRIPTION = "Install Pixel It Up, use the icons in React or as SVG, and the props: size, color, palette, face, animate.";

export const metadata: Metadata = {
  title: "Docs",
  description: DESCRIPTION,
  alternates: { canonical: "/docs/" },
  openGraph: { type: "website", siteName: "Pixel It Up", title: "Docs · Pixel It Up", description: DESCRIPTION, images: [ogImage("site", "Pixel It Up: animated pixel icons for React and SVG")], url: "/docs/" },
};

const icon = (name: string) => ({ name, kind: "icon" as const });

// Icons in the playground: a mix of hover, press, idle-only, faces and one static icon.
const PLAY = ["heart", "bell", "trash", "send", "download", "star", "cat", "astronaut", "rocket", "settings"];
const playIcons = (): PlayIcon[] =>
  PLAY.map((n) => findEntry(n))
    .filter((e) => e !== undefined)
    .map(({ name, component, states, face, blink }) => ({ name, component, states, face, blink }));

function Code({ children }: { children: string }) {
  return (
    <div className="doc-code">
      <pre className="code">
        <code>{children}</code>
      </pre>
      <CopyButton text={children} label="copy" className="pill doc-copy" />
    </div>
  );
}

const PROPS: [string, string, string][] = [
  ["size", "24", "Width and height: a number (px) or any CSS length. 16, 32, 48 and 64 are pixel-perfect everywhere; 24 is pixel-perfect on 2x screens."],
  ["color", "currentColor", "Colour in one-colour mode. By default the icon takes the text colour around it."],
  ["palette", "false", "Use the icon's own colours. Pass an object to change roles, e.g. { b: \"#FF3B5C\" }."],
  ["face", "false", "Show the icon's eyes and blush, if it has a face. Characters and animals always have eyes."],
  ["animate", "\"auto\"", "\"auto\" plays idle loops, hover on hover and press on press. \"idle\", \"hover\" or \"active\" loops that state. false is static."],
  ["title", "", "Accessible name. Without it the icon is decorative (aria-hidden)."],
  ["...props", "", "Any other SVG prop: className, style, onClick, data-*."],
];

export default function DocsPage() {
  return (
    <main className="docs">
      <h1>docs</h1>
      <p className="docs-lede">Everything you need to use the icons in a React app, or as plain SVG anywhere else.</p>

      <section id="install">
        <h2>install</h2>
        <PmTabs pkg="@pixelitup/react" />
        <p>React 18 or newer. No other dependencies, no CSS file to import.</p>
      </section>

      <section id="use">
        <h2>use</h2>
        <p>Import icons by name. Each one is its own module, so your bundle only gets the icons you use.</p>
        <Code>{`import { HeartIcon, BellIcon } from "@pixelitup/react";

<HeartIcon />
<BellIcon size={32} palette face />`}</Code>
        <p>
          When the name comes from data, use <code>PixelIcon</code>. It imports every icon, so prefer named imports when you know the icon.
        </p>
        <Code>{`import { PixelIcon } from "@pixelitup/react";

<PixelIcon name="heart" size={32} />`}</Code>
      </section>

      <section id="props">
        <h2>props</h2>
        <table className="props">
          <thead>
            <tr>
              <th>prop</th>
              <th>default</th>
              <th>what it does</th>
            </tr>
          </thead>
          <tbody>
            {PROPS.map(([p, d, what]) => (
              <tr key={p}>
                <td>
                  <code>{p}</code>
                </td>
                <td>{d && <code>{d}</code>}</td>
                <td>{what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section id="playground">
        <h2>try the props</h2>
        <p>Pick an icon and change its props. The code under it updates as you go.</p>
        <Playground icons={playIcons()} />
      </section>

      <section id="animation">
        <h2>animation</h2>
        <p>
          Animation is plain CSS, with no hooks and no timers, so icons render in React Server Components without <code>&quot;use client&quot;</code>.
          Put <code>className=&quot;pxu-group&quot;</code> on a button or card and its icons play when the whole thing is hovered.
        </p>
        <div className="docs-demo pxu-group">
          <Glyph entry={icon("bell")} size={48} />
          <Glyph entry={icon("heart")} size={48} />
          <Glyph entry={icon("trash")} size={48} />
          <span>hover this box</span>
        </div>
        <Code>{`<button className="pxu-group">
  <BellIcon /> Notifications
</button>`}</Code>
      </section>

      <section id="logos">
        <h2>brand logos</h2>
        <p>Logos for apps, companies and languages live in their own package, with the same props.</p>
        <PmTabs pkg="@pixelitup/brands" />
        <Code>{`import { GithubLogo } from "@pixelitup/brands";

<GithubLogo size={32} palette />`}</Code>
        <p className="docs-note">
          Every logo is a trademark of its owner. Pixel It Up is not affiliated with or endorsed by any of them. Use a logo only to refer to that company,
          product or language, and follow the owner&apos;s brand guidelines. If you own a mark and want it changed or removed, open an issue.
        </p>
      </section>

      <section id="svg">
        <h2>plain svg</h2>
        <p>
          Not using React? Every icon page has SVG downloads: one colour, colour, with a face, and animated. An animated SVG plays its idle loop anywhere, even as an{" "}
          <code>&lt;img&gt;</code>; hover and press need the SVG inline in the page. Find an icon in the <Link href="/icons/">catalog</Link>.
        </p>
        <p>
          Want them all? The catalog has a ZIP for every tab, next to the search box: one colour, colour, faces and animated SVGs, plus the logos.
          Or grab <a href={zipUrl("all")}>everything in one ZIP</a>.
        </p>
      </section>
    </main>
  );
}
