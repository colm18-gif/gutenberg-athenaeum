# Third-party asset credits

The Library After Dark uses the following 1K glTF models as progressive visual enhancements. They are downloaded from Poly Haven during development and served locally from `assets/polyhaven`; the game retains procedural fallback furniture when assets are unavailable or low-bandwidth mode is enabled.

All six models are released under [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/).

| In-game use | Asset | Creator | Source |
|---|---|---|---|
| Victorian reading chair | Arm Chair 01 | Kirill Sannikov | https://polyhaven.com/a/ArmChair_01 |
| Shared Gothic sofa | Sofa 01 | Kirill Sannikov | https://polyhaven.com/a/Sofa_01 |
| Librarian's feature chair | Wooden Chair 01 | Jake Mobley | https://polyhaven.com/a/WoodenChair_01 |
| Ordinary catalogue chairs | Painted Wooden Chair 01 | Kuutti Siitonen | https://polyhaven.com/a/painted_wooden_chair_01 |
| Roof benches | Painted Wooden Bench | Kuutti Siitonen | https://polyhaven.com/a/painted_wooden_bench |
| Window and constellation seats | Painted Wooden Sofa | Kuutti Siitonen | https://polyhaven.com/a/painted_wooden_sofa |
| Return-and-discovery table | Wooden Table 01 | Poly Haven | https://polyhaven.com/a/WoodenTable_01 |
| Sorting-room crates | Cheese Box 01, Wooden Crate 01 and 02 | Poly Haven | https://polyhaven.com/a/CheeseBox_01 |
| Sorting-room ladder | Wooden Ladder 02 | Poly Haven | https://polyhaven.com/a/wooden_ladder_02 |
| Sorting-room hand truck | Hand Truck | Poly Haven | https://polyhaven.com/a/hand_truck |
| Rocket Hall console | Vintage Spacecraft Instrument | Poly Haven | https://polyhaven.com/a/vintage_spacecraft_instrument |
| Departures compass | Seadog's Compass | Poly Haven | https://polyhaven.com/a/seadogs_compass |
| Departures luggage | Vintage Suitcase | Poly Haven | https://polyhaven.com/a/vintage_suitcase |

The shared 1K materials `smoked_walnut_veneer` and `leather_red_02` are also
locally cached from Poly Haven under the same CC0 licence. The exact source
URLs and generated local file manifest are recorded in
`assets/polyhaven/manifest.json`; `scripts/fetch-polyhaven-assets.mjs`
rebuilds that cache and verifies upstream checksums.

Attribution is not legally required for CC0 assets, but is retained here to make provenance and future maintenance clear.

The roof benches intentionally use the project's own procedural dark-oak Gothic
design rather than the progressive painted bench/sofa models, so their material
and silhouette remain consistent with the library.

## Night railway hardware

The platform uses the detailed track segment and train connector from Kenney's
**Train Kit 1.1** as locally cached progressive enhancements. Kenney's complete
vehicles were reviewed but not used because their bright, toy-like finish did
not suit the library's Victorian night-service direction. The locomotive,
carriage, portals and buttoned-leather seats therefore retain bespoke geometry
and materials while the imported hardware supplies accurate rail proportions.

- Creator/distributor: Kenney (with additional credits to Guus Vermeulen and Tony Schaer)
- Source: https://kenney.nl/assets/train-kit
- Licence: [CC0 1.0 Universal](https://creativecommons.org/publicdomain/zero/1.0/)
- Cached files: `assets/models/kenney-train/track-detailed.glb` and `train-connector.glb`

## Hidden-room paintings and book covers

The H. Rider Haggard lost-kingdom painting and Arthur Conan Doyle consulting-room painting were generated specifically for this project with OpenAI image generation and then locally optimized for the game.

The edition each illustrated cover in `covers/books` comes from is named in `data/cover-editions.js`.

Scans used for the twelve newly added Haggard and Doyle covers are cached locally from the Open Library Covers API. Their Open Library cover identifiers are: 830243, 12640128, 8228482, 3064908, 1748730, 6477640, 2009278, 5815386, 5659856, 5788361, 9987819, and 9987794.

## The Bookworm (Grand Hall)

`assets/spitzweg-bookworm.jpg` is Carl Spitzweg's Der Bücherwurm (about 1850, Museum Georg Schäfer, Schweinfurt), public domain, from Wikimedia Commons (`Carl Spitzweg 021.jpg`, fetched by `scripts/fetch-maps.mjs` as `spitzweg-bookworm`), resized for the wall.

## Typefaces

Self-hosted from `assets/fonts` (Latin subsets, WOFF2, via the Fontsource packages).
All are licensed under the [SIL Open Font License 1.1](https://openfontlicense.org);
the full licence texts sit beside the font files.

| Use | Typeface | Designer | Licence file |
|---|---|---|---|
| Title, headings, HUD mark | IM Fell English SC | Igino Marini (after the Fell types) | `assets/fonts/OFL-IM-Fell.txt` |
| Notes, prompts, dialogue | Cormorant Garamond | Christian Thalmann / Catharsis Fonts | `assets/fonts/OFL-Cormorant.txt` |
| The Book of Kells facsimile's title page, colophon and cover | Uncial Antiqua | Brian J. Bonislawsky (Astigmatic) | `assets/fonts/OFL-Uncial-Antiqua.txt` |

## The Book of Kells

The twelve pages of the Irish Room's facsimile (`assets/kells`) are photographs of Trinity College Dublin, MS 58,
from Wikimedia Commons, all marked public domain there. `scripts/fetch-book-pages.mjs` (the Book images workflow)
downloads them and records each file's Commons page and licence in `assets/kells/kells.json`; the book credits each
page beneath it. The title page, colophon, pastedowns and binding are drawn by the library.

## The Kelmscott Chaucer

The Periodicals Room's facsimile (`assets/kelmscott`) shows sixteen pages of The Works of Geoffrey Chaucer (Kelmscott
Press, 1896), rendered from the Internet Archive's scan of a copy held on Wikimedia Commons as a PDF marked public
domain. `scripts/fetch-book-pages.mjs` records the scan and each page in `assets/kelmscott/kelmscott.json`, and the book
credits each page beneath it. Its title page, colophon, pastedowns and white pigskin binding are drawn by the library;
their headings are set in IM Fell English SC (above).

## Generated sound and light

`soundscape.js` synthesises the room reverberation, rain on glass, storm thunder
and the entrance clock's tick in the browser with the Web Audio API, and
`visual-quality.js` renders its reflection environment from a small procedural
scene. `room-ambience.js` likewise synthesises each room's ambience (clocks,
water, wind, waves, birds, insects, fire). None of them uses any third-party
recording or image.

## Texts for the curious-door rooms

The 22 books in the Horologist's Study, Night Conservatory, Ghost-Story Parlour and
Children's Attic are public-domain Project Gutenberg editions, fetched from the
[GITenberg](https://github.com/GITenberg) mirror and stored as `texts/pg<id>.txt`
with their Project Gutenberg headers intact (the old legal preamble of #778 was
trimmed to the book itself). The list is in `NEW-BOOKS.md`.

## Railway lamps

Two models from the [Khronos glTF Sample Assets](https://github.com/KhronosGroup/glTF-Sample-Assets),
with textures downscaled to 512 px for the web. Licence files sit beside each model.

| In-game use | Asset | Creator | Licence |
|---|---|---|---|
| Station lamp-posts on the railway platforms | Lantern | © 2017 Microsoft | CC0 1.0 |
| Tiffany-style table lamps in the reading carriage | Stained Glass Lamp | © 2021 Wayfair LLC, model and textures by Eric Chadwick | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |

The luggage on the carriage racks reuses Poly Haven's CC0 Vintage Suitcase, and the new
panelled doors throughout the library are modelled in code using the Poly Haven walnut
veneer already listed above.

## Period plates

Five drawn stand-ins were replaced by real nineteenth-century illustrations.
The drawings remain as the low-bandwidth fallback. The scans come from Project
Gutenberg's illustrated editions, taken from the GITenberg mirror on GitHub.
All are public domain. Each was converted to greyscale, printed onto a toned
paper ground with a plate mark and its original caption, and saved in
`assets/plates` at about 60–140 KB.

| In-game use | Plate | Source |
|---|---|---|
| Verne portal and Verne room | Alphonse de Neuville, “Une fenêtre ouverte sur ces abîmes inexplorés”, *Vingt mille lieues sous les mers* (Hetzel, 1871) | Project Gutenberg #54873 |
| The Time Laboratory (Wells) | “The Great Orrery … made by Tho: Wright”, frontispiece to Thomas Wright's *The Description and Use of the Globes and the Orrery* (1731) | Project Gutenberg #61683 |
| The Unfinished Question (Inquiry door) | Sidney Paget, “A man entered”, *A Scandal in Bohemia* (1891) | Project Gutenberg #48320 |
| After the Conversation (Parlour door) | Sidney Paget, “I will wish you all a very good night”, *The Noble Bachelor* (1892) | Project Gutenberg #48320 |
| Map on the Lost Kingdoms chest | The da Silvestra map from H. Rider Haggard's *King Solomon's Mines* (1885) | Project Gutenberg #2166 |

## Pocket dictionary (English Reading Room)

Word meanings in `data/learner-dictionary.json` come from WordNet 3.0, built by `scripts/build-learner-data.mjs`
from the `wordnet-db` npm package. WordNet's licence requires this notice on all copies:

> WordNet 3.0 Copyright 2006 by Princeton University. All rights reserved.
>
> THIS SOFTWARE AND DATABASE IS PROVIDED "AS IS" AND PRINCETON UNIVERSITY MAKES NO REPRESENTATIONS OR
> WARRANTIES, EXPRESS OR IMPLIED. BY WAY OF EXAMPLE, BUT NOT LIMITATION, PRINCETON UNIVERSITY MAKES NO
> REPRESENTATIONS OR WARRANTIES OF MERCHANTABILITY OR FITNESS FOR ANY PARTICULAR PURPOSE OR THAT THE USE OF THE
> LICENSED SOFTWARE, DATABASE OR DOCUMENTATION WILL NOT INFRINGE ANY THIRD PARTY PATENTS, COPYRIGHTS, TRADEMARKS
> OR OTHER RIGHTS.

The meanings are shortened, and the words chosen and ranked by how often they appear in the library's own books.
A few meanings are rewritten by hand where WordNet's first sense is unusual (see `OVERRIDES` in the build script).

## Cinder Archive materials

The archive reuses the locally hosted **Sandstone Blocks 08** (Rob Tuytel,
https://polyhaven.com/a/sandstone_blocks_08) and **Smoked Walnut Veneer**
(https://polyhaven.com/a/smoked_walnut_veneer) diffuse and normal maps, both
CC0 1.0. Source paths are recorded in `assets/polyhaven/manifest.json`.
The vault ribs, lamps, display furniture, flagstone pattern and fire damage are
original geometry and canvas artwork. Maps load only upon entering the room.
