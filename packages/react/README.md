# @pixelitup/react

**442 hand-drawn pixel icons for React. 427 of them move when you hover them.**

Bells ring, rockets launch, clocks tick and padlocks pop open. Every icon is a 16×16 sprite, and over a hundred of them can wear a face. Zero dependencies, and it works in React Server Components.

[Browse every icon](https://shipkaro.dev/pixels/icons/) · [Docs](https://shipkaro.dev/pixels/docs/) · [GitHub](https://github.com/wajahatkarim3/pixel-it-up)

```bash
npm i @pixelitup/react
```

```tsx
import { HeartIcon, RocketIcon } from "@pixelitup/react";

<HeartIcon />
<RocketIcon size={32} palette face />
```

Each icon is its own module, so your bundle only gets the icons you import. When the name comes from data, `<PixelIcon name="rocket" />` picks one by name, but it imports every icon.

## Props

| Prop | Default | What it does |
|---|---|---|
| `size` | `24` | Width and height, in px or any CSS length. 16, 32, 48 and 64 are pixel-perfect everywhere. |
| `color` | `currentColor` | The colour in one-colour mode. |
| `palette` | `false` | Use the icon's own colours, or pass an object to change a role: `{ b: "#FF3B5C" }`. |
| `face` | `false` | Show the eyes and blush, if the icon has a face. |
| `animate` | `"auto"` | `"auto"` plays idle, hover and press. `"idle"`, `"hover"` or `"active"` loops one. `false` keeps it still. |
| `title` | | The accessible name. Without it the icon is decorative. |

Any other SVG prop passes through.

## Animation

It is plain CSS, with no hooks and no timers. Hover an icon and it plays, or put `className="pxu-group"` on a button or card to play its icons when the whole thing is hovered. Reduced motion shows the still icon.

Brand logos live in [`@pixelitup/brands`](https://www.npmjs.com/package/@pixelitup/brands), with the same props.

MIT license. Made by [Wajahat Karim](https://wajahatkarim.com) at [shipkaro](https://shipkaro.dev).
