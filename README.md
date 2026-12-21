# Pixel It Up

**527 hand-drawn pixel icons for React and SVG. 427 of them move when you hover them.**

![Pixel It Up: a grid of pixel icons with faces](.github/readme/hero.png)

Bells ring, rockets launch, clocks tick and padlocks pop open. Characters and animals blink at you. Every icon is a 16×16 sprite with a dark outline, a light top-left and a shaded bottom-right. Over a hundred of them can also wear a face if you want one.

[Browse every icon](https://shipkaro.dev/pixels/icons/) · [Docs](https://shipkaro.dev/pixels/docs/) · [Request an icon](https://github.com/wajahatkarim3/pixel-it-up/issues/new?template=icon-request.yml)

## Why Did I Build This?

I first drew these sprites for [sole](https://heysole.app), my to-do app that lives in the MacBook notch. Its little buddies blink, float and eat every task you finish. I really liked that style, so I took the same sprite engine and turned it into an icon set for my web apps. It is free and open source, so now it is yours too.

## Install

```bash
npm i @pixelitup/react
```

Or `pnpm add`, `yarn add` or `bun add`. You need React 18 or newer. There are no other dependencies and no CSS file to import.

## Use It

Import icons by name. Each icon is its own module, so your bundle only gets the icons you use.

```tsx
import { HeartIcon, RocketIcon } from "@pixelitup/react";

<HeartIcon />
<RocketIcon size={32} palette face />
```

When the name comes from data, use `PixelIcon`. It imports every icon, so stick to named imports when you know which icon you need.

```tsx
import { PixelIcon } from "@pixelitup/react";

<PixelIcon name="rocket" size={32} />
```

## Props

| Prop | Default | What it does |
|---|---|---|
| `size` | `24` | Width and height, in px or any CSS length. 16, 32, 48 and 64 are pixel-perfect everywhere; 24 is pixel-perfect on 2x screens. |
| `color` | `currentColor` | The colour in one-colour mode. By default the icon takes the text colour around it. |
| `palette` | `false` | Use the icon's own colours. Pass an object to change a role, like `{ b: "#FF3B5C" }`. |
| `face` | `false` | Show the eyes and blush, if the icon has a face. Characters and animals always have eyes. |
| `animate` | `"auto"` | `"auto"` plays the idle loop, hover on hover and press on press. `"idle"`, `"hover"` or `"active"` loops that one. `false` keeps it still. |
| `title` | | The accessible name. Without it the icon is decorative (`aria-hidden`). |
| `...props` | | Any other SVG prop: `className`, `style`, `onClick`, `data-*`. |

## How Does the Animation Work?

It is plain CSS. There are no hooks and no timers, so the icons render in React Server Components without `"use client"`.

Hover an icon and it plays. Put `className="pxu-group"` on a button or a card and its icons play when the whole thing is hovered:

```tsx
<button className="pxu-group">
  <BellIcon /> Notifications
</button>
```

People who turn on reduced motion in their system settings see the still icon. With React 19, each animated icon adds its CSS to the page only once, however many times you render it.

## Brand Logos

Logos for apps, companies, languages and frameworks live in their own package, with the same props.

```tsx
import { GithubLogo } from "@pixelitup/brands";

<GithubLogo size={32} palette />
```

Every logo is a trademark of its owner. Pixel It Up is not affiliated with or endorsed by any of them. Use a logo only to refer to that company, product or language. The [brands README](packages/brands/README.md) has the details.

## Not Using React?

Every icon is also a plain SVG file in [`svg/`](svg/): one colour, colour, with a face, and animated. An animated SVG plays its idle loop anywhere, even inside an `<img>`. Hover and press need the SVG inline in your page.

The [website](https://shipkaro.dev/pixels/icons/) has a download button on every icon, and a ZIP for each category next to the search box.

## What Is in the Set?

| Group | Icons |
|---|---|
| UI: interface, arrows, media, files, devices, charts and more | 290 |
| Characters, all original | 34 |
| Animals | 20 |
| Vehicles | 23 |
| Food | 13 |
| Emoji | 12 |
| Life and fun: home, health, science, celebrations, sports | 50 |
| Brand logos | 60 |
| Languages and frameworks | 25 |

## Can I Add an Icon?

Yes, please. An icon is one small JSON file: a 16×16 grid of letters, plus the frames it moves through. [CONTRIBUTING.md](CONTRIBUTING.md) walks you through drawing one, checking it and sending a pull request. CI renders a preview of your icon on the pull request, so we can review the drawing without checking out your branch.

If you would rather ask for one, [open an icon request](https://github.com/wajahatkarim3/pixel-it-up/issues/new?template=icon-request.yml).

## Support

If Pixel It Up saves you some time, a star on GitHub helps a lot. Want your product on the sponsor wall on the website? [Send me a message on X](https://x.com/WajahatKarim).

## License

MIT, for the code and the drawings. The logos in `@pixelitup/brands` stay trademarks of their owners.

Made by [Wajahat Karim](https://wajahatkarim.com) at [shipkaro](https://shipkaro.dev).
