<div align="center"><img src=".github/readme/landing.webp" alt="Pixel It Up: pixel icons that come alive" width="100%"/></div>
<h1 align="center">👾 Pixel It Up</h1>
<h4 align="center">Cute pixel icons for React and SVG that come alive when you hover them.<br/>527 icons and logos, free and open source.</h4>
<p align="center"><a href="https://shipkaro.dev/pixels"><b>🌐 shipkaro.dev/pixels</b></a> &nbsp;·&nbsp; <a href="https://shipkaro.dev/pixels/icons/"><b>🔍 Browse every icon</b></a> &nbsp;·&nbsp; <a href="https://www.npmjs.com/package/@pixelitup/react"><b>📦 npm</b></a> &nbsp;·&nbsp; <a href="https://github.com/sponsors/wajahatkarim3"><b>💖 Sponsor</b></a></p>
<div align="center"><a href="https://twitter.com/intent/tweet?url=https%3A%2F%2Fshipkaro.dev%2Fpixels&text=Pixel%20It%20Up%3A%20527%20cute%20pixel%20icons%20for%20React%20that%20come%20alive%20on%20hover.%20Free%20and%20open%20source&hashtags=react%2Cicons%2Cpixelart%2Copensource">
        <img src="https://img.shields.io/twitter/url/http/shields.io.svg?style=social"/>
    </a> <a href="https://twitter.com/WajahatKarim">
        <img src="https://img.shields.io/twitter/follow/WajahatKarim?style=social"/>
    </a>
</div>
<br/>

<div align="center">
    <a href="https://shipkaro.dev/pixels">
        <img src="https://img.shields.io/badge/website-shipkaro.dev%2Fpixels-1F2A4D.svg"/>
    </a>
    <a href="https://www.npmjs.com/package/@pixelitup/react">
        <img src="https://img.shields.io/npm/v/@pixelitup/react.svg?label=%40pixelitup%2Freact&color=CB3837"/>
    </a>
    <img src="https://img.shields.io/badge/license-MIT-blue.svg"/>
    <img src="https://img.shields.io/badge/React-18%2B-61DAFB.svg?logo=react&logoColor=black"/>
    <img src="https://img.shields.io/badge/TypeScript-ready-3178C6.svg?logo=typescript&logoColor=white"/>
    <img src="https://img.shields.io/badge/Server%20Components-ready-000000.svg"/>
    <!-- PRs Welcome -->
    <a href="#-how-to-contribute">
        <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg"/>
    </a>
    <!-- Say Thanks! -->
    <a href="https://saythanks.io/to/wajahatkarim3">
        <img src="https://img.shields.io/badge/Say%20Thanks-!-1EAEDB.svg"/>
    </a>
</div>

<div align="center">
  <sub>Built with ❤︎ by
  <a href="https://twitter.com/WajahatKarim">Wajahat Karim</a> and
  <a href="https://github.com/wajahatkarim3/pixel-it-up/graphs/contributors">
    contributors
  </a>
</div>
<br/>
<br/>

<div align="center"><img src=".github/readme/launch.gif" alt="Pixel It Up in 46 seconds: normal icons turn into pixel icons, then land in a dashboard, a phone app and an empty screen, with brand logos and the React code" width="100%"/></div>
<br/>

Drop a pixel icon into your React app and hover it. Bells ring, rockets launch, clocks tick and padlocks
pop open. Characters and animals blink at you while they wait.

- **Free and open source** (MIT). No account, no API key, no paid tier.
- **Alive on hover.** 427 of the 442 icons move, in plain CSS, so they work in React Server Components too.
- **Tiny.** Zero dependencies, and every icon is its own module, so your bundle only gets the icons you import.
- **Faces if you want them.** Over a hundred icons get eyes and blush with one prop.
- **Not only React.** Every icon is also a plain SVG file, and there are 85 brand logos in their own package.

<br/>

## 🤔 Why

I first drew these sprites for [sole](https://heysole.app), my to-do app that lives in the MacBook notch.
Its little buddies blink, float and eat every task you finish.

I wanted the icons in my web apps to feel that alive too. So I took the same sprite engine and turned
it into a full icon set: 16×16 sprites with a dark outline, a light top-left and a shaded bottom-right,
each one checked by eye at its real size. Pixel It Up is that set, open sourced for everyone who
builds for the web.

<br/>

## ✨ Features

### They move when you hover them

<img src=".github/readme/motion.gif" alt="Twelve pixel icons playing their hover animations: a rocket launches, a car drives off, a clock ticks, a battery charges" width="100%"/>

- **427 icons move:** arrows fly out and back, cars drive off, the cloud swallows its arrow, the globe spins, rain falls and the toggle flips.
- **Characters, animals and faced icons blink** every few seconds while they sit still.
- **Plain CSS.** No hooks, no timers, no `"use client"`. Put `className="pxu-group"` on a button and its icons play when the whole button is hovered.
- **Polite.** People who turn on reduced motion see the still icon.

### Find any icon in seconds

<img src=".github/readme/catalog.webp" alt="The icon catalog with category tabs and search" width="100%"/>

- **Tabs and search** for UI, characters, animals, food, emoji, vehicles, life and fun, brands and languages.
- **Recolour everything** from the dock: the icons' own colours or any single colour, faces on or off, dark mode.
- **A ZIP for every tab**, next to the search box: one colour, colour, faces and animated SVGs.

### Every icon has its own page

<img src=".github/readme/sheet.webp" alt="The rocket icon's sheet with code, downloads and related icons" width="100%"/>

- **Copy the React code** with the props you picked, or the raw SVG.
- **Download** it as one colour, colour, with a face, or animated.
- **Play each animation** on its own: idle, hover or press.

### Try every prop live

<img src=".github/readme/playground.webp" alt="The docs playground with size, colour, face and animation controls" width="100%"/>

The [docs](https://shipkaro.dev/pixels/docs/) have a playground: pick an icon, change its size, colour, face and
animation, and copy the JSX it gives you.

<br/>

## 💻 Installation

```bash
npm i @pixelitup/react
```

Or `pnpm add`, `yarn add` or `bun add`. You need React 18 or newer. There is no CSS file to import.

Brand logos live in their own package:

```bash
npm i @pixelitup/brands
```

<br/>

## ❓ Usage

```tsx
import { HeartIcon, RocketIcon } from "@pixelitup/react";
import { GithubLogo } from "@pixelitup/brands";

<HeartIcon />
<RocketIcon size={32} palette face />
<GithubLogo size={32} palette />
```

When the name comes from data, use `<PixelIcon name="rocket" />`. It imports every icon, so stick to
named imports when you know which one you need.

<details>
<summary><b>Props</b></summary>
<br/>

| Prop | Default | What it does |
|---|---|---|
| `size` | `24` | Width and height, in px or any CSS length. 16, 32, 48 and 64 are pixel-perfect everywhere; 24 is pixel-perfect on 2x screens. |
| `color` | `currentColor` | The colour in one-colour mode. By default the icon takes the text colour around it. |
| `palette` | `false` | Use the icon's own colours. Pass an object to change a role, like `{ b: "#FF3B5C" }`. |
| `face` | `false` | Show the eyes and blush, if the icon has a face. Characters and animals always have eyes. |
| `animate` | `"auto"` | `"auto"` plays the idle loop, hover on hover and press on press. `"idle"`, `"hover"` or `"active"` loops that one. `false` keeps it still. |
| `title` | | The accessible name. Without it the icon is decorative (`aria-hidden`). |
| `...props` | | Any other SVG prop: `className`, `style`, `onClick`, `data-*`. |

</details>

<details>
<summary><b>Not using React?</b></summary>
<br/>

Every icon is a plain SVG file in [`svg/`](svg/): one colour, colour, with a face, and animated. An animated
SVG plays its idle loop anywhere, even inside an `<img>`. Hover and press need the SVG inline in your page.
The [website](https://shipkaro.dev/pixels/icons/) has a download button on every icon and a ZIP for each
category.

</details>

<details>
<summary><b>What is in the set</b></summary>
<br/>

| Group | Icons |
|---|---|
| UI: interface, arrows, media, files, devices, charts and more | 290 |
| Characters, all original | 34 |
| Vehicles | 23 |
| Animals | 20 |
| Food | 13 |
| Emoji | 12 |
| Life and fun: home, health, science, celebrations, sports | 50 |
| Brand logos | 60 |
| Languages and frameworks | 25 |

Every logo is a trademark of its owner, and Pixel It Up is not affiliated with any of them. The
[brands README](packages/brands/README.md) has the details.

</details>

<br/>

## 📱 Made for sole

<a href="https://heysole.app"><img src=".github/readme/sole-card.webp" alt="sole: a to-do app that lives in your MacBook's notch, with a pixel buddy that eats every task you finish" width="100%"/></a>

Pixel It Up started in sole. Its buddies are drawn in the same pixel style as these icons.

👉 **[heysole.app](https://heysole.app)**

<br/>

## 💖 Support & Sponsorship

Pixel It Up is an independent, 100% free open-source project. If these icons made your app a little
more fun, here is how you can help:

- **[Star the repo](https://github.com/wajahatkarim3/pixel-it-up)**: it really helps more people find it.
- **[Share it on X](https://twitter.com/intent/tweet?url=https%3A%2F%2Fshipkaro.dev%2Fpixels&text=Pixel%20It%20Up%3A%20527%20cute%20pixel%20icons%20for%20React%20that%20come%20alive%20on%20hover.%20Free%20and%20open%20source)** with your team or your followers.
- **[Sponsor me on GitHub](https://github.com/sponsors/wajahatkarim3)**: monthly or one time. Some tiers put your logo in this README and on the [website](https://shipkaro.dev/pixels).
- **[Ask me on X](https://twitter.com/WajahatKarim)** if you have a question about sponsoring.

### 🌟 Official Sponsors

<p align="center">
  <a href="https://kit.shipkaro.dev"><img src=".github/readme/sponsor-nowkit.png" alt="NowKit" width="64" height="64"/></a>
  &nbsp;&nbsp;
  <a href="https://heysole.app"><img src=".github/readme/sponsor-sole.png" alt="sole" width="64" height="64"/></a>
  &nbsp;&nbsp;
  <a href="https://github.com/sponsors/wajahatkarim3"><img src=".github/readme/sponsor-add.png" alt="Become a sponsor" title="Become a sponsor" width="64" height="64"/></a>
</p>

- **[NowKit](https://kit.shipkaro.dev)**: Mobile app starter kits.
- **[sole](https://heysole.app)**: A to-do app that lives in your MacBook's notch.

<br/>

## 👨 Developed By

<a href="https://twitter.com/WajahatKarim" target="_blank">
  <img src="https://avatars.githubusercontent.com/u/8867121?v=4" width="70" align="left">
</a>

**Wajahat Karim**, Google Developer Expert for Android

[![Twitter](https://img.shields.io/badge/-twitter-grey?logo=twitter)](https://twitter.com/WajahatKarim)
[![Web](https://img.shields.io/badge/-web-grey?logo=appveyor)](https://wajahatkarim.com/)
[![Medium](https://img.shields.io/badge/-medium-grey?logo=medium)](https://wajahatkarim.medium.com/)
[![Linkedin](https://img.shields.io/badge/-linkedin-grey?logo=linkedin)](https://www.linkedin.com/in/wajahatkarim/)

<br/>

## 👍 How to Contribute

New icons, bug reports, ideas and PRs are all welcome. An icon is one small JSON file: a 16×16 grid of
letters plus the frames it moves through. [CONTRIBUTING.md](CONTRIBUTING.md) walks you through drawing one,
checking it and sending it, and CI renders a preview of your icon right on the pull request.

1. Fork it
2. Create your feature branch (git checkout -b my-new-icon)
3. Draw your icon in `icons/`, then run `pnpm gen`, `pnpm preview <name>` and `pnpm test`
4. Commit your changes (git commit -am 'Add the kite icon')
5. Push to the branch (git push origin my-new-icon)
6. Create new Pull Request

Would rather ask for an icon? [Open an icon request](https://github.com/wajahatkarim3/pixel-it-up/issues/new?template=icon-request.yml).

<br/>

## 📃 License

    Copyright 2026 Wajahat Karim

    Licensed under the MIT License. See the LICENSE file for details.

The logos in `@pixelitup/brands` stay trademarks of their owners. The MIT license does not cover the
brand assets in [`apps/site/public/brand/`](apps/site/public/brand/) (the sole, NowKit and shipkaro logos,
the sole screenshot and my photo) or sole's buddy sprites in `apps/site/lib/sole-buddies.ts`: all rights
reserved. The website's share images use
[Jersey 15](https://github.com/google/fonts/tree/main/ofl/jersey15) under the SIL Open Font License 1.1
(see `apps/site/assets/`).
