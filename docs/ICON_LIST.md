# Icon list

**Target: 527 icons** (launch headline "500+"), all before launch (decided 2026-12-20). Done: **527** (bold). Left: 0.

| Group | Icons |
|---|---|
| Core UI | 270 |
| More UI | 20 |
| Characters, animals, food and other fun sets | 152 |
| Brand logos (separate set) | 60 |
| Languages & frameworks (separate set) | 25 |

## Rules

- **Faces** where the shape fits (characters, animals, food, rounded objects). Arrows, chevrons, glyphs and logos get none. Every icon also ships without a face, which is the default.
- **Characters** use emoji-yellow skin (no implied skin tone) and always-on eyes (`k`), because a character with its face switched off would have a blank head; they still blink on idle.
- **Characters are original.** No third-party characters (Spider-Man, Batman, etc.): they are copyrighted and trademarked, and the MIT license cannot pass on rights we do not have. Hero types (caped hero, masked hero, speedster) are our own designs.
- **Logos and language marks** are trademarks of their owners. They ship as a separate set (`@pixelitup/brands`, `<GithubLogo />`-style names, so `apple` the fruit and `apple` the logo never clash) with a notice: for referring to the brand only, removed on the owner's request.
- **Logos** keep official brand colours and simplify to the silhouette people recognise. No faces, no animation. Drawn in `scripts/drafts/brand-icons.mjs`; the hardest marks are traced from Simple Icons paths (CC0) at pixel size.
- **Batches** of ~20 with a preview sheet each (`scripts/drafts/static-icons.mjs`, `scripts/drafts/brand-icons.mjs`). Order: core UI by rank first, then the fun sets, then logos.

## How core UI was picked

Icon names from 10 popular sets (Feather 287, Heroicons 324, Pixelarticons 704, Iconoir 1,383, Bootstrap 1,408, Phosphor 1,512, Remix ~1,660, Lucide 2,199, Material Symbols 3,949, Tabler 5,701), synonyms merged (x / x-mark / close, cog / gear / settings…), ranked by how many sets include each. In at least N of 10 sets: 10 → 52, 9 → 111, 8 → 170, 7 → 230, 6 → 282. Core UI is the 6+ group minus plain shapes and the Apple logo, plus redo, laptop, sparkles and paw, with vehicles, robot, ghost and GitHub moved to their own sets. "More UI" comes from the 5-of-10 group.

## Core UI (270)

### Actions (29)

**plus**, **minus**, **close**, **check**, **plus-circle**, **minus-circle**, **check-circle**, **close-circle**, **edit**, **trash**, **copy**, **scissors**, **save**, **search**, **zoom-in**, **zoom-out**, **filter**, **share**, **download**, **upload**, **cloud-download**, **cloud-upload**, **link**, **print**, **refresh**, **eye**, **eye-off**, **bookmark**, **recycle**

### Arrows (27)

**arrow-up**, **arrow-down**, **arrow-left**, **arrow-right**, **chevron-up**, **chevron-down**, **chevron-left**, **chevron-right**, **arrow-up-left**, **arrow-up-right**, **arrow-down-left**, **arrow-down-right**, **arrow-up-circle**, **arrow-down-circle**, **arrow-left-circle**, **arrow-right-circle**, **external-link**, **login**, **logout**, **undo**, **redo**, **forward**, **repeat**, **shuffle**, **sort**, **maximize**, **minimize**

### Media (27)

**play**, **pause**, **stop**, **play-circle**, **pause-circle**, **stop-circle**, **skip-back**, **skip-forward**, **eject**, **music**, **album**, **disc**, **film**, **video**, **video-off**, **camera**, **image**, **images**, **mic**, **mic-off**, **volume**, **volume-low**, **volume-off**, **headphones**, **radio**, **cast**, **tv**

### Interface (21)

**home**, **settings**, **menu**, **more-horizontal**, **more-vertical**, **grid**, **list**, **list-ordered**, **sidebar**, **layout**, **table**, **sliders**, **toggle**, **checkbox**, **picture-in-picture**, **loader**, **slash**, **asterisk**, **infinity**, **copyright**, **question-mark**

### Devices (20)

**smartphone**, **tablet**, **laptop**, **monitor**, **keyboard**, **mouse**, **cpu**, **hard-drive**, **server**, **database**, **wifi**, **wifi-off**, **bluetooth**, **battery**, **battery-low**, **battery-charging**, **plug**, **power**, **usb**, **watch**

### Commerce (18)

**cart**, **bag**, **handbag**, **credit-card**, **wallet**, **dollar**, **coin**, **money**, **bank**, **receipt**, **store**, **gift**, **tag**, **ticket**, **barcode**, **qr-code**, **box**, **briefcase**

### Weather & nature (19)

**sun**, **moon**, **cloud**, **rain**, **snowflake**, **storm**, **tornado**, **wind**, **droplet**, **leaf**, **tree**, **thermometer**, **umbrella**, **flame**, **bolt**, **contrast**, **egg**, **feather**, **paw**

### Status & feedback (16)

**bell**, **bell-off**, **info**, **warning**, **help**, **flag**, **heart**, **star**, **star-half**, **thumbs-up**, **thumbs-down**, **smile**, **award**, **trophy**, **crown**, **sparkles**

### Files (14)

**file**, **file-text**, **files**, **folder**, **folder-open**, **folder-plus**, **folder-minus**, **archive**, **clipboard**, **paperclip**, **book**, **book-open**, **note**, **presentation**

### Design & text (12)

**brush**, **palette**, **crop**, **layers**, **eraser**, **text**, **bold**, **italic**, **underline**, **align-left**, **align-center**, **align-right**

### Fun & objects (12)

**lightbulb**, **puzzle**, **coffee**, **cake**, **cookie**, **dice**, **gamepad**, **skull**, **diamond**, **hammer**, **wrench**, **tools**

### Communication (11)

**mail**, **mail-open**, **chat**, **send**, **phone**, **at**, **inbox**, **rss**, **megaphone**, **contacts**, **news**

### Maps & places (10)

**map**, **map-pin**, **globe**, **compass**, **navigation**, **anchor**, **building**, **bed**, **hospital**, **backpack**

### Development (9)

**code**, **terminal**, **bug**, **command**, **hash**, **git-branch**, **git-commit**, **git-merge**, **git-pull-request**

### Charts & math (8)

**bar-chart**, **pie-chart**, **trending-up**, **activity**, **target**, **calculator**, **percent**, **divide**

### Time (6)

**clock**, **calendar**, **calendar-check**, **hourglass**, **timer**, **alarm**

### Security (6)

**lock**, **unlock**, **key**, **shield**, **shield-check**, **fingerprint**

### People (5)

**user**, **users**, **user-plus**, **user-minus**, **user-circle**

### More UI (20)

**trending-down**, **file-plus**, **file-minus**, **calendar-plus**, **user-check**, **reply**, **history**, **dashboard**, **gauge**, **backspace**, **columns**, **cloud-off**, **translate**, **network**, **scan**, **id-card**, **piggy-bank**, **folder-check**, **braces**, **voicemail**

## Fun sets (152)

### Vehicles (23)

**car**, **bus**, **train**, **bike**, **plane**, **truck**, **rocket**, **taxi**, **ambulance**, **fire-truck**, **police-car**, **motorcycle**, **scooter**, **van**, **tractor**, **helicopter**, **ship**, **sailboat**, **submarine**, **tram**, **skateboard**, **hot-air-balloon**, **ufo**

### Characters: jobs (20)

**doctor**, **nurse**, **firefighter**, **police-officer**, **chef**, **teacher**, **student**, **engineer**, **construction-worker**, **farmer**, **scientist**, **astronaut**, **pilot**, **artist**, **developer**, **mail-carrier**, **mechanic**, **detective**, **gardener**, **barista**

### Characters: heroes & fantasy (14)

**caped-hero**, **masked-hero**, **speedster**, **ninja**, **wizard**, **knight**, **princess**, **pirate**, **viking**, **alien**, **vampire**, **zombie**, **robot**, **ghost**

### Emoji (12)

**happy**, **laugh**, **heart-eyes**, **wink**, **cool**, **surprised**, **sad**, **cry**, **angry**, **sleepy**, **party**, **thinking**

### Food & drink (13)

**pizza**, **burger**, **fries**, **taco**, **donut**, **ice-cream**, **apple**, **banana**, **strawberry**, **watermelon**, **avocado**, **tea**, **popcorn**

### Animals (20)

**cat**, **dog**, **fish**, **bird**, **rabbit**, **bear**, **fox**, **panda**, **frog**, **duck**, **penguin**, **owl**, **bee**, **butterfly**, **snail**, **turtle**, **whale**, **unicorn**, **dragon**, **dinosaur**

### Health (10)

**pill**, **first-aid**, **stethoscope**, **syringe**, **heart-pulse**, **tooth**, **bandage**, **dna**, **virus**, **brain**

### Science & school (10)

**atom**, **flask**, **microscope**, **test-tube**, **magnet**, **ruler**, **graduation-cap**, **chalkboard**, **planet**, **binoculars**

### Home & life (10)

**sofa**, **lamp**, **door**, **bathtub**, **plant**, **shirt**, **suitcase**, **tent**, **mailbox**, **key-ring**

### Celebrations (10)

**balloon**, **party-popper**, **christmas-tree**, **pumpkin**, **snowman**, **fireworks**, **candle**, **ring**, **confetti**, **lantern**

### Sports & games (10)

**soccer-ball**, **basketball**, **baseball**, **dumbbell**, **chess-knight**, **playing-cards**, **joystick**, **sword**, **bow**, **kite**

## Brand logos (60)

### Big tech (6)

**google**, **microsoft**, **apple**, **amazon**, **meta**, **android**

### AI (4)

**claude**, **anthropic**, **openai**, **gemini**

### Social (14)

**facebook**, **instagram**, **x**, **threads**, **tiktok**, **youtube**, **linkedin**, **reddit**, **pinterest**, **snapchat**, **bluesky**, **mastodon**, **twitch**, **tumblr**

### Chat (6)

**whatsapp**, **telegram**, **messenger**, **discord**, **slack**, **wechat**

### Developer tools (14)

**github**, **gitlab**, **stack-overflow**, **codepen**, **vscode**, **npm**, **docker**, **figma**, **notion**, **firebase**, **supabase**, **cloudflare**, **vercel**, **linear**

### Apps & stores (13)

**spotify**, **netflix**, **steam**, **xbox**, **playstation**, **google-play**, **app-store**, **dropbox**, **medium**, **dribbble**, **behance**, **zoom**, **canva**

### Payments (3)

**stripe**, **paypal**, **shopify**

## Languages & frameworks (25)

### Languages & frameworks (25)

**javascript**, **typescript**, **python**, **java**, **kotlin**, **swift**, **go**, **rust**, **c**, **cpp**, **csharp**, **php**, **ruby**, **dart**, **html**, **css**, **react**, **vue**, **angular**, **svelte**, **nextjs**, **nodejs**, **flutter**, **tailwind**, **linux**

