# @pixelitup/brands

Brand logos and language marks drawn as 16×16 pixel art, in the same style as [Pixel It Up](https://github.com/wajahatkarim3/pixel-it-up) icons. Same props as `@pixelitup/react`.

```bash
npm i @pixelitup/brands
```

```tsx
import { GithubLogo, PythonLogo } from "@pixelitup/brands";

<GithubLogo size={32} />          // one colour (currentColor)
<PythonLogo size={32} palette />  // brand colours
```

Every logo is a named export ending in `Logo`, so the Apple logo (`<AppleLogo />`) never clashes with the apple icon (`<AppleIcon />`). `<BrandLogo name="github" />` picks one by name, but it imports every logo: use named imports when you know the brand.

Props: `size`, `width`/`height`, `color`, `palette`, `title`, and any SVG prop. Logos are static and have no face.

## Trademarks

Every logo and mark in this package is a trademark of its owner. Pixel It Up is not affiliated with or endorsed by any of them. Use a logo only to refer to that company, product or language, for example on a "Sign in with" button, a link to a profile, or a list of tools you use, and follow the owner's brand guidelines. Do not use a logo to suggest an endorsement or as part of your own branding.

If you own a mark and want it changed or removed, open an issue and we will act on it.

The MIT license covers this package's code and the pixel drawings. It grants no rights in the trademarks themselves.

## Credits

A few marks were traced at pixel size from existing outlines: PlayStation, Swift and Svelte from [Simple Icons](https://simpleicons.org) (CC0 1.0), and the OpenAI knot from [Tabler Icons](https://tabler.io/icons) (MIT, Copyright (c) 2020-2026 Paweł Kuna). Tabler's license notice is in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
