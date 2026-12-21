# Contributing to Pixel It Up

Thank you for wanting to help. Most contributions are new icons, so this guide is mostly about drawing one. Bug fixes and ideas are welcome too: open an issue first for anything bigger than a small fix, so we can agree on it before you spend your time.

## How Do I Set Up the Repo?

You need Node 24 and pnpm 11.

```bash
pnpm install
pnpm gen        # builds the SVGs and React components from icons/ and brands/
pnpm test       # checks every icon, every frame, both colour modes
pnpm dev        # the website at http://localhost:4321/pixels/
```

## What Is an Icon?

One JSON file in [`icons/`](icons/) (or [`brands/`](brands/) for a logo). Here is a small one:

```json
{
  "$schema": "../schema/icon.schema.json",
  "name": "star",
  "tags": ["favorite", "rating", "bookmark"],
  "category": "status",
  "size": 16,
  "colors": { "o": "#5A3A00", "b": "#FFC531", "h": "#FFF0A8", "s": "#E09A00" },
  "base": [
    ".......oo.......",
    "......ohbo......",
    "...16 rows of 16 cells..."
  ]
}
```

Each letter in `base` is a role, and `.` is empty:

| Role | Meaning | In one-colour mode |
|---|---|---|
| `o` | outline | 100% |
| `k` | detail (dark lines, eyes that are always on) | 100% |
| `a` | accent | 75% |
| `s` | shade, bottom-right edges | 45% |
| `b` | body | 22% |
| `h` | highlight, top-left edges | 22% |
| `w` | white | 22% |
| `e` | eye, only drawn when `face` is on | 100% |
| `p` | blush, only drawn when `face` is on | hidden |

`colors` sets the colour of each role in colour mode. VS Code autocompletes the whole file thanks to `$schema`.

Pick a `category` that already exists (the website groups icons by it): `interface`, `actions`, `arrows`, `media`, `communication`, `files`, `devices`, `commerce`, `status`, `people`, `time`, `security`, `charts`, `maps`, `design`, `development`, `nature`, `objects`, `characters`, `animals`, `food`, `emoji`, `vehicles`, `celebrations`, `home`, `health`, `science` or `sports`.

## How Do I Make It Move?

Add `frames` and `animations`. A frame starts from another frame and changes it:

```json
"frames": {
  "up": { "shift": [0, -1] },
  "blink": { "rows": { "6": "...ohbbbbbbso..." } }
},
"animations": {
  "idle": { "seq": [["base", 3000], ["blink", 120]] },
  "hover": { "seq": [["up", 110], ["base", 80], ["up", 110], ["base", 700]] }
}
```

- `shift: [dx, dy]` moves the whole drawing. Pixels pushed past the edge disappear, which is how the rocket launches and the cars drive off. A moved frame costs almost nothing, because the compiler turns it into a CSS move.
- `rows` replaces whole rows. Use it to move or recolour a part: a clock hand, an arrow inside a cloud, a battery's fill.
- `from` picks the frame to start from (default `base`), and `grid` gives a full 16-row frame.
- `seq` is a list of `[frame, milliseconds]`. `idle` and `hover` loop; `active` (press) plays once.

A good hover animation does its motion first and then rests on `base` for half a second or so, because it loops for as long as the pointer stays on the icon.

## How Do I Check My Drawing?

```bash
pnpm gen
pnpm preview star        # writes .preview/sheet.png
```

The sheet shows every frame at 8x, then the icon at real sizes in colour, with a face, and in one colour on light and dark. Please look at it before you send anything. Most first drafts read as something else at 16 pixels, and the sheet is where you catch it. Then run `pnpm test`.

## What Have I Learned Drawing 442 of These?

- Look at the real-size column, not only the big frames. An icon that looks fine at 8x can turn into a blob at 16 pixels.
- Thin shapes drown in their outline. Draw thin glyphs as 2px strokes with no outline, in `a` or `k`.
- In one-colour mode `b`, `h` and `w` are all 22%, so a subject drawn only in those vanishes. Put the main shape in `a` or `k`.
- Faces turn things into creatures. Prongs become ears and pockets become mouths. If a face makes an object look strange, leave it without one.
- Eyes need at least one body pixel between them and the outline, or they merge into it.
- Arrowheads need three rows or more to read as arrows.
- Slopes of 2:1 step cleanly on the grid. Other diagonals look jagged.

## What Are the Rules?

- Draw it yourself. No characters, sprites or art from games, films, shows or other icon sets. Original hero types are great; a famous superhero is not something we can ship.
- Follow the style: dark outline, light top-left, shade bottom-right, 16×16.
- Logos go in `brands/`: the brand's official colours, simplified to the shape people recognise, no face and no animation, and a `title` in the brand's own spelling (GitHub, C#, Next.js). Every logo stays a trademark of its owner.

## How Do I Send It?

Open a pull request with your JSON files. CI checks every icon and renders a preview sheet of the ones you added or changed, so reviewers can see your drawing right in the pull request (look for the **icon-preview** artifact). I review every icon by eye, and I might ask for a pixel or two to change. That is normal, and it is how the whole set got here.

Thank you so much for helping.
