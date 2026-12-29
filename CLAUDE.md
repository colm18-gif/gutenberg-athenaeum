# The Library After Dark: notes for Claude

A 3D library of public-domain books you walk through in the browser (Three.js r160, no build step), live at
https://libraryafterdark.space (GitHub Pages from `main`). The owner does not review code: work on a branch, open a
PR, merge it once the `test` check passes, then bring the branch up to date with `main`.

## Working here

- Run the tests with `node --test *.test.cjs` (all must pass). Syntax-check changed files with `node --check`.
- Startup scripts are listed in `index.html` via `startupScript(...)`; `game.js` runs last and wires everything
  together by wrapping functions (`floorHeight`, `allowed`, `interact`, `selectBook`, `updateWorld`…). A new
  startup script means updating the script count in `experience.test.cjs` and bumping `BUILD` in `index.html`.
  Files the jobs rewrite without a new build are listed in `LIVE_DATA` there. `styles.css` has its own version
  (`styles.css?v=` in `index.html`): bump it whenever the stylesheet changes, or readers keep the old one from their cache.
- Rooms behind doors (`evening-room.js`, `learners-room.js`, `periodicals-room.js`, `international-wing.js`,
  `crusoe-island.js`, `mars.js`, `poe-room.js`, `house-of-wisdom.js`, `irish-room.js`, `map-room.js`, `medicine-room.js`, `set-texts-room.js`,
  `austen-room.js`, `burns-room.js`, `cinema-room.js`, `dinosaur-room.js`, `combat-room.js`, `alchemist-room.js`, `canada-room.js`, `long-corridor.js`, `basque-room.js`, `dickinson-room.js`, `gulliver-room.js`, `nemo-room.js`, `within-room.js`, `naturalist-room.js`, `forest.js`, `walden.js`, `uncatalogued-room.js`, `bindery-room.js`, `camera-obscura.js`, `railway-room.js`)
  are built only when the reader approaches and freed ~25 s after they leave. So are the Room of Chance (its portrait
  stays), the Lost Property Office (its hatch stays) and the high staircase, Rocket Hall, Moon and rocket cabin (`high-staircase.js`: only its door in the west wing
  is built at startup; a stair book carried away keeps it). That door was dressed on 20 December 2026 (the owner's wish: it was the kit's plain walnut, which game.js's `DRESSED_EXIT_TYPES` no longer touches): a midnight-blue leaf with the stair climbing it in gilt and Verne's projectile leaving the top, a fanlight on the night sky with tonight's moon in its real phase (`moonPhase`) and stars drifting over it, a small projectile crossing it now and then (`tickDoor`, only within 24 m), a riveted iron arch with a brass star for a keystone, and pale moonlight under the leaf. No light was added. The basement and the roof garden, built in `game.js` on a first visit, are
  freed the same way (`beginFreeable`/`endFreeable`/`freeBuild`: their zone's new parts go, and the colliders, seats,
  interactables and lamps they registered are given back). A freed room marks its lights `userData.freed` so the light
  budget lets them go. Each gets an ambience recipe in
  `room-ambience.js` and a place in `PLACE_GROUPS` in `game.js`.
- The Moon's sky (`moon-sky.test.cjs`, 27 December 2026): it had none, and from the outpost the impossible stair and the rocket's cabin
  were seen hanging in the dark past its edge. `high-staircase.js` now gives it a crater wall (`moon-crater`) where the walking ends and a black
  sky (`moon-sky`, `SKY` 36 m from its middle, nearer than either) with the stars of hall-ceiling.js's `FIGURES`, the pole overhead. The sky is
  drawn only from the Moon and through the roof telescope (`preview`), and `sightFor` in game.js looks no further. The glass dome is all but
  clear: lit, it filled the sky with haze. No lights added.
- The Moon made again by hand the same day (the owner's wish; `moon-outpost.js`, `moon-outpost.test.cjs`), with island-camp.js's kit and no files:
  dust with hollows a reader walks down into (`HOLLOWS`, `heightAt`: the floor is the ground that is drawn), the crater wall, broken stones, an iron
  glasshouse over the books (`DOME`, its door to the south), a lectern to each book, boards from the rocket, a telescope, footprints, and an Earth
  with the library's own coasts that turns under a fixed shadow. The sun (`SUN`) is low in the south-west: `moonLight` shines from there on the
  Moon only (`sunOn`), and the shadows are drawn on the ground to match, so a thing that is moved must move its shadow. What blocks is `clear`.
  It is made a piece a frame from the stair (`next`), or all at once on arriving. Verne's projectile (`createLunarProjectile`: riveted plates,
  brass bands, a hatch) stands in the Rocket Hall, on the Moon and on Mars; nothing of it reaches past 1.35 m, for the slide. No lights added.
- The Poe Room (`poe-room.js`, x −330, z −140) is behind a chamber door in the Gothic Parlour's west wall, under a raven on a
  bust of Pallas (`?room=poe`). A heart beats under the floor, louder near the loose board (made with game.js's `sound`, no
  file); lifting the board gives up Volume 2 of the Raven Edition, which opens at The Tell-Tale Heart (`pendingStory`).
- The Irish Room (`irish-room.js`, x −330, z −205), Seomra na hÉireann, is behind a green Georgian door in the Grand Hall's
  south wall (x −8.3; `?room=irish`), gilded IRELAND & SCOTLAND on the hall side because the Burns Room opens off it: shelves `irish-myth`, `irish-revival`, `irish-writers` and `irish-gaeilge` in
  `data/new-books.js` (the last checked as Irish, `ga`), round a turf fire, with a harp, a St Brigid's cross and an ogham stone.
  Books in Irish (25 December 2026, the owner's wish, from what librarians and Foras na Gaeilge said a reader of Irish would look for):
  a case either side of the door (`irish-gaeilge`, nine; `irish-scealta`, novels and stories, nine) and a stand for learners
  (`irish-foghlaim`, three; `STAND`, `buildStand`) under a chart of the old dotted letters and spellings (`CHART`; its card links to
  Teanglann). Thirteen are proofread texts from the old many-languaged Wikisource (`ga` in `WIKISOURCE_LANGUAGES`, host
  wikisource.org; `cleanIrish` takes out page numbers and its volunteers' spelling lists, and An t-Oileánach's foreword, whose editor died in 1964). Notes are in English.
  One place is left, in the first case. Not to be had: Dúil (in copyright), Jimín Mháire Thaidhg (in copyright in Ireland), and a clean text of Cúirt an
  Mheán Oíche or Tóraíocht Dhiarmada agus Ghráinne (only scans in Gaelic type, which machines read badly). The room was refitted the
  same day (`irish` in room-refit.js) and its ogham stone moved past the second case. `irish-books.test.cjs` checks texts, notes and chart.
  In the middle of the room, under a glass case on a plinth, the facsimile of the Book of Kells (`kells-book.js`) lies open at
  a real opening (folio 32v, Christ enthroned, facing 33r, the carpet page); anything on the case opens it in its own viewer:
  eighteen public-domain pages from Wikimedia Commons (`scripts/fetch-book-pages.mjs`, Book images workflow, `assets/kells`),
  a drawn title page and colophon, on thick board leaves that turn rigidly on the spine (drag, swipe or arrows; zoom; one
  page at a time on a narrow screen). While a fine book is open the world is not drawn; the book renders its own small
  scene with the same renderer. The room's secret: a sod fallen from the turf creel by the hearth; lifting it uncovers the
  Book of Durrow (`durrow-book.js`, Trinity MS 57, five pages in `assets/durrow`, and a drawn page on its older order of the
  evangelists' symbols), hidden as the great Gospel of Colum Cille was found under a sod in 1007 (found once, found for
  good: `athenaeum-durrow-found`; `?durrow` shows it at once).
  Library Ireland Week (the Sunday on or after 29 November, seven days; 29 November to 5 December in 2026; run by the Library
  Association of Ireland and CILIP Ireland): a poster on the south wall east of the door opens libraryirelandweek.ie (`liwWeek`; `?liw`).
- The Librarian's Office (`librarian-office.js`, x 300, z −70; its brass door in the east wing at x 35, z −13.65): dressed
  on 12 December 2026 (the owner's wish: it was plain) with the librarian's dry humour: IN, OUT and SHAKE IT ALL ABOUT
  trays, rubber stamps (RETURNED FROM THE MOON, SHH), a green lamp and a nameplate on the desk; a typewriter that types the
  library's cataloguing rules (`RULES`), a speaking tube that other departments answer (`TUBE`), a board of overdue
  notices (Nemo, Van Winkle, Havisham, Casaubon, the Bellman), the past librarians' portraits (one cardigan, and a frame
  marked NEXT), a biscuit tin of sewing things, Clio's RESERVED chair, a painted window on the rain, and How to Open This
  Bookcase, which does not. Its door (20 December 2026, the owner's wish: it was the kit's plain walnut, which game.js's
  `DRESSED_EXIT_TYPES` no longer touches) is hung from the door kit (`doorKit` is passed in; plain mahogany leaf, so it
  swings) and dressed in the module: frosted glass lit from within, gilt THE LIBRARIAN · Enquiries · Overdues · Lost
  Afternoons · KNOCK, AND WAIT. THEN WAIT., the coat stand's and cardigan's shadow behind it; a letterbox with an OVERDUE
  slip, a note pinned on, Back at a quarter to.; over the transom, a clock with every numeral and no hands; on the wall a
  bell, PLEASE RING · bell out of order (`librarian-office-bell`, rings nothing), and an IN/OUT indicator whose shutter
  changes its mind every 14–30 s (`tickDoor`, from the module's `update`, only within 24 m); a doormat, PLEASE WIPE YOUR
  FEET (both). No light added. The secret: the lost-keys drawer says STAFF ONLY is missing; it is in a cardigan's pocket on
  the coat stand (`athenaeum-office-key`), and it opens the STAFF ONLY cupboard (dusters, a camp bed, the dusting rota) on
  Blades's The Enemies of Books (1302), found for good (`athenaeum-office-cupboard`; `?staffonly`). Blades's words
  (`BLADES`) are checked against pg1302. No lights added; the librarian's traces are invented.
  The librarian's snug (14 December 2026, the owner's wish: a very small secret room with a book the librarian would be
  embarrassed by): on the east bookcase, beside How to Open This Bookcase, the Minutes of the Library Committee, Vol. XIV
  has the only worn spine; pulled, the bookcase (its own group, `eastCase`) rolls 2 m west and uncovers a low doorway in
  the office's south wall (`SNUG`: the wall is built in three pieces round it) into a room 4 m by 2.9 behind it. Inside:
  rose wallpaper, a rag rug, a sagging chintz armchair under a crocheted blanket (a seat, `registerSeat` passed in from
  game.js), tartan slippers on a footstool, the butter biscuits (the office tin holds sewing things), cocoa, a lamp with
  a fringed shade (drawn glow, no light), a wireless, a dressing-gown, and a sampler, IF FOUND, YOU SAW NOTHING. On the
  chair's arm, Gibbon's Decline and Fall, Volume the Third; TAKE OFF THE JACKET finds Amanda McKittrick Ros's Irene
  Iddesleigh (34181, shelf `office-snug`), found for good (`athenaeum-office-snug`, `athenaeum-office-irene`; `?snug`
  shows both). A place of its own, `librarian-snug` (Hidden ways), with an ambience and a despatch-tube hint. Her words
  (`ROS`) are checked against pg34181 (`librarian-snug.test.cjs`, which also walks a reader through the doorway).
- Clio's gallery (`clio-gallery.js`, x 3900, z 300; `?room=clio-gallery`, `clio-room`, `cat-gallery`, `cats`; 12 December
  2026, the owner's wish): the real Clio's photographs, lent by her family, through a cat flap with CLIO over it low in the
  Grand Hall's west wall between her basket and the fireside armchair (`FLAP`, x −18.7, z −22.45; hung at startup and kept,
  much too small for a reader, who goes through anyway; cream, with CLIO on a brass plate, the lit gallery painted in its opening, and paw prints out across the boards). The room's way out is the same cat flap, in its south wall over the HELLO / GOODBYE mat (firelight through it). A green paw-print gallery: twenty-four photographs hung salon fashion (five more, sent 20 December 2026, in a row along the top of the south wall)
  (`PHOTOS`, `assets/pictures/clio-<key>.jpg` and `-wall.jpg`, cropped of the phone's overlays; LOOK CLOSELY opens the picture
  card), the princess's portrait over a velvet cushion with a crown, an armchair under her blanket of coloured squares (a
  seat), her favourite treats (Coshida's creamy salmon sachets, drawn, no logo) on a little table beside it, an empty box,
  a climbing tower, a wicker basket, the HELLO / GOODBYE mat, a case of her presents, her house rules as a sampler, a panel
  on Pangur Bán (no quotation), and a shelf of books about cats (`OWN`: Just So Stories, both Alices, Tom Kitten, Perrault;
  then `clio-cats` in `data/new-books.js`). One lamp. The secret: a frame turned to the wall (NOT FOR DISPLAY. — C.);
  turned, it is Clio washing on the garden table, one leg in the air (`clio-washing`, sent 12 December 2026 for it; the
  yawn now hangs on the south wall as "a smile"), and Alice is offered at Dinah licking her paws by the fire (`ALICE`, checked against
  pg11), found for good (`athenaeum-clio-yawn`, the name kept; `?yawn`, `?washing`). The one photograph showing a family member's face was left out;
  captions keep to what each photograph shows.
  Her private room (18 December 2026, the owner's wish): a small cream door low in the east wall, under the photographs
  and south of the case (`PRIVATE`, `buildPrivate`), with a pussycat on a round brass plate and PRIVATE hung on the knob,
  where her tray is kept. Nobody goes in: KNOCK gets only an answer of a kind (`KNOCKS`), and the wall behind it is solid.
- The Restricted Catalogue (game.js, x 37–57, z −12–8, built at startup) has the Voynich Manuscript (`voynich-book.js`,
  Beinecke MS 408) lying open on its lectern at the pansy of folio 9v facing 10r, chained, its padlock open (moved aside to
  x 47.95): the one book there nobody has needed to forbid. Anything on it, or its card, opens the facsimile (`?room=voynich`
  stands the reader before it). Fifteen pages, a real opening from each part, from the Beinecke's numbered photographs on
  Commons (photograph n: 3 is folio 1r; checked against the folio numbers on the rectos), and drawn pages written in its
  script (`glyphs`, after its commonest EVA words); The whole book reads the Beinecke scan on Commons (214 images, one ahead
  of the photographs; marks checked against the scan's own captions). Behind the lectern, on the south wall, a case of
  books on ciphers, herbals and failed decipherments, the shelf `ciphers` in `data/new-books.js`.
- The fine books share one engine, `fine-books.js` (cradle, stiff board leaves, zoom, captions, loading only the spreads
  either side of the open one); each book is a description: `kells-book.js`, `durrow-book.js` (which borrows the Kells ornament), `kelmscott-book.js`,
  `vesalius-book.js`, `audubon-book.js`, `voynich-book.js`, `folio-book.js`, `messer-book.js`, `splendor-book.js` (pages and cards, drawn pages, binding, paper, type). Their photographs come from Wikimedia Commons by `scripts/fetch-book-pages.mjs` (Book
  images workflow; public domain only). A book listed with no pages is surveyed in the log instead (with `thumbs`, it also commits
  numbered sheets of the larger files to `<dir>/survey`, to be looked at and removed; `thumbOnly` picks which, to look far
  into a long numbered scan), which is how pages are chosen from
  what Commons really holds. A book whose description has `whole` (Kells, the Fabrica and the First Folio) also has
  a button, The whole book, that opens `whole-book.js`: every page of a complete public-domain scan on Commons (Trinity's
  681-image scan of Kells; the National Library of Medicine's 730-page Fabrica), fetched page by page from
  upload.wikimedia.org as the reader turns, never kept in the repository. Commons serves only standard widths (960 and 1280
  work; 640 is refused) and is slow the first time a page is drawn. Pages are numbered as in the scan; marked places and
  `pageFor` were checked by eye (Kells's scan runs two ahead of the folios from somewhere between folios 34 and 114). A room that shows pages in a glass case or a frame lists them as `display`, and loads the
  768-pixel `<key>-case.jpg` copies the workflow writes, never the full pages. Commons has no large copies of Kells 124r, 129v, 285r, 290v or 291v. For the twelve days of Christmas (25 December to 6 January, or `?chirho`) the case lies
  open at 33v facing the Chi Rho (34r, its `-case.jpg` in `display`); Commons has no photograph of 33v on its own, so the case
  takes it from Trinity's whole scan (image 67, as `pageFor` numbers it) at 960 wide, plain vellum until it loads. The Periodicals Room's secret is the Kelmscott Chaucer: pull the bar of the
  Albion hand press by the door and it prints the Chaucer's first page and gives up the book (`?kelmscott` shows it). Its
  pages are the woodcut title and seven facing openings from the Internet Archive's scan (a page's number is its place in
  the scan less twelve).
- The Bindery (`bindery-room.js`, x 3300, z −300; `?room=bindery`, `bookbinding`, `marbling`, `fore-edge`): a binder's
  workshop of about 1900 behind an oxblood door in the Periodicals Room's south wall, behind the Albion press (print the
  sheets there, bind them here). The door is hung through the Periodicals Room's `addDoorHook` whenever that room is built,
  so it goes when that room is freed. At the long bench the reader binds a book in five steps, in order (`STEPS`: folding,
  sewing, rounding and backing, covering, finishing); the book in hand moves along the bench, and at the end a copy from
  the library's own shelves (`BINDABLE`) goes on the BOUND TONIGHT shelf, readable (`athenaeum-bindery-bound` counts them).
  The marbling tray makes a new pattern every time (drawn, no files) and hangs it on the drying line. A standing press,
  the finishing stove (its embers flicker; no light), leather, boards, a Windsor chair (a seat), one lamp. Shelves
  `bindery-books` (Cockerell, Zaehnsdorf, Nicholson, Adam, Prideaux, Davenport, Halfer, Cobden-Sanderson, Blades) in
  `data/new-books.js`. The secret is a fore-edge painting: fanning a gilt-edged book shows the Grand Hall on its edge, and
  Dibdin's Bibliomania (`bindery-fore-edge`) is left beside it, found for good (`athenaeum-bindery-fore-edge`; `?foreedge`).
  Cards keep to what is attested (Doves Bindery 1893, Edwards of Halifax). Under the sign on the north wall, a glazed case
  of six famous bindings (`BINDINGS`, 12 December 2026): a Byzantine ivory in a Spanish treasure cover, a painted lacquer
  binding, Grolier's (IO. GROLIERII ET AMICORVM), a seventeenth-century embroidered Prayer Book, Robert Steel's cottage roof
  and Sangorski & Sutcliffe's 1913 inlay, chosen from a survey of Commons and fetched by `scripts/fetch-maps.mjs` as
  `binding-*` (looked at; the British Library's photographs carry a rule, cropped by `crop`). LOOK CLOSELY opens each in the
  picture card; each card keeps to what its museum or library records.
- The Camera Obscura (`camera-obscura.js`, x 3300, z 300; `?room=camera-obscura`, `obscura`, `camera`, `turret`): a
  turret on the roof garden's east parapet (door at x 16.66, z 58.3, south of the lavender bed; the turret's few meshes
  are built at startup and kept), a small dark round room with a lens in its roof. On the white table the game draws the
  Grand Hall live into a render target (`DRAW_EVERY` 0.2 s, 256 px, 192 on low bandwidth; exposure raised for that
  render, since the budget lights only the reader's nearest lamps), only while the reader is inside. The brass wheel turns
  between four `VIEWS`, all in the Grand Hall: the wings and rooms are not drawn from far away (a test keeps every eye in
  the hall). `snapshot(i)` (via `?debug`) returns a view as an image, for checking by eye. One dim lamp by the shelf
  (`obscura-books`: Brewster, Newton, Huygens, Tyndall, Luckiesh, Spectropia…), a bench (a seat). The secret: watching the
  hall, a tiny figure with a lantern crosses it to a door not yet opened (exploration.js's `doors`) and is gone, seen only
  on the table; the first time, O'Brien's The Diamond Lens (`obscura-figure`) is left on the table's rim, found for good
  (`athenaeum-obscura-figure`; `?figure`). Its card names Edinburgh's camera obscura on Castlehill (since 1853).
- The Medicine Room (`medicine-room.js`, x −420, z −140) is behind a green door in the middle of the Map Room's east wall
  (`?room=medicine`), between the atlas maps and the mapmakers' shelf (`EAST_SHELF`): pale jambs, a board with the staff of
  Asclepius and a doctor's red lamp on a bracket (no light), to be seen from the way in. Until 24 December 2026 it was at the wall's
  south end, hidden behind the stair (the owner's word): don't put it back there. A history of medicine on three shelves, `medicine-physic`, `medicine-discovery` and
  `medicine-healers` in `data/new-books.js`. In the middle, under glass, the
  facsimile of Vesalius's Fabrica of 1543 (`vesalius-book.js`) lies open at the skeletons of pages 164 and 165: its title,
  the portrait and eleven pages from Wikimedia Commons (`assets/vesalius`, chosen from a survey), named for their page in
  the 1543 edition. The title page and portrait also hang framed either side of the room's door. The muscle men are flayed
  figures: keep the plates on the walls and in the case to the skeletons, the title and the portrait.
  Furnished on 23 December 2026 (`medicine-furnishings.js`, `medicine-furnishings.test.cjs`, the owner's wish: it was three
  half-empty shelves, brown on brown): pale green walls, a bottle-green dado, a chequered floor, shelves cut to their books
  (with Burton, the Plague Year, Round the Red Lamp and Middlemarch, `also`). Things to use (type `medicine-use`; used first,
  then LOOK opens a card on the book, as in small-rooms.js), each from a book on the shelves: the thinking skeleton of page 164
  at its tomb, who looks up at a reader; Harvey's circulation (START THE HEART), an old engraving coloured by hand since
  24 December 2026 (the owner found the first, a glowing man of glass on black, out of keeping with the library); the Broad Street pump, whose handle comes off
  while Snow's Table I (`ATTACKS`) finishes itself on a board (its card keeps his caution that the outbreak was already
  falling); a microscope with three slides; Nightingale's sickroom window; an apothecary's drawers and a dial, WHAT AILS
  YOU? (`AILMENTS`, two authorities each; never real advice); a red lamp and night bell; Blackwell's letter; paper foxgloves.
  The secret is the corner closet by the Long Gallery's door: something raps three times; knock three times and it opens on the
  Gold-Headed Cane, for good (`athenaeum-medicine-cane`; `?cane`). Every quotation and figure is checked against the texts. No lights added.
- The Naturalist's Cabinet (`naturalist-room.js`, x −500, z −140) is behind a conservatory-green door at the south end of
  the Medicine Room's west wall (`?room=naturalist`, `darwin`); `medicine-room.js` sets its west shelf back (`WEST_SHELF`) to
  leave that end clear. Darwin's study and a cabinet of curiosities: shelves `nature-origin` (headed by the library's own
  Origin, 1228), `nature-collectors` and `nature-observers` (headed by its Selborne, 1408) in `data/new-books.js`, a dome of hummingbirds, a glazed case of shells, eggs and butterflies, a drawer of beetles,
  the Sandwalk through the south window, and the writing table with a microscope and Wallace's letter from Ternate.
  Darwin's armchair and the writing chair are seats. The secret is in the table's drawer: the essay of 1844 with his letter to
  Emma (shelf `nature-sealed`, The Foundations of the Origin of Species), found for good (`athenaeum-darwin-sketch`;
  `?sketch`); the letter's words, and Huxley's in his note, are checked against the bundled texts. Audubon's Birds of America
  (`audubon-book.js`, 12 December 2026) lies open at Plate I, the wild turkey, on a mahogany folio stand in the room's
  north-east, east of the collectors' shelf; anything on it opens the facsimile: ten plates (keyed by plate number) from
  the Bibliothèque nationale de France's copy on Commons (`assets/audubon`), each facing a drawn page that names it as
  the plate does (the plates were printed on one side only), with a title page and a colophon. Cards keep to what is
  attested (Lizars's first ten plates, the Bird of Washington now taken as a young bald eagle, Martha, 1 September 1914).
- The Austen Room (`austen-room.js`, x 500, z −160) is behind a door in the Grand Hall's west wall (x −18.72, z 12.9), between
  the gramophone and Spitzweg's Bookworm (`?room=austen`): a Regency drawing room for Jane Austen. Her six novels stand
  face-out on the north wall in the order they were published (`NOVELS`: five are the hall's own copies; Northanger Abbey is
  the shelf `austen-novels`), under a silhouette; shelves `austen-writings`, `austen-lives` and `austen-read` in
  `data/new-books.js`. A writing table by the window, a sofa and its chair are
  seats; the square pianoforte plays a country-dance strain (`tone`, game.js's `pianoTone`, no file); the door creaks, as the
  one at Chawton did. The room's secret is Catherine Morland's black japanned cabinet: opening it finds a list of linen and, behind it, Mrs Radcliffe
  (Udolpho, the library's own copy, and the shelf `austen-horrid`); found once, found for good (`athenaeum-austen-cabinet`;
  `?udolpho` opens it). None of the seven Northanger "horrid novels" is on Gutenberg.
- The Burns Room (`burns-room.js`, x 500, z −300) is through a planked green door at the east end of the Irish Room's
  south wall, past the harp (Kintyre is twelve miles from Antrim; `?room=burns`): an Ayrshire cottage for Robert Burns,
  with a box bed, a coal fire, a table set for a Burns Supper (haggis, quaich) and two chairs that are seats. Shelves
  `burns-works`, `burns-lives` and `burns-scotland` in `data/new-books.js` (a test
  walks the Irish Room's own floor to the door). The fiddle by the hearth plays Auld Lang Syne (`pianoTone` with voice
  `fiddle`). Its coal fire crackles (`crackle` and `snap` events in `room-ambience.js`) and its embers flicker. The secret is Tam o' Shanter's: the window looks out to Alloway Kirk; looking in, the witches dance to the
  Devil's pipes (voice `pipes`) until "Weel done, Cutty-sark!", and Tam O'Shanter (shelf `burns-cutty`) is left on the
  sill, found for good (`athenaeum-burns-cutty-sark`; `?cuttysark`). The Grand Hall's walls are full, which is why the
  door is in the Irish Room. Built for Burns Night (25 January): Burns clubs plan their suppers in November and December.
- The Canadian Room (`canada-room.js`, x 500, z −580) is through a barn-red door at the east end of the Burns Room's north
  wall, past the hearth and the fiddle (so many Scots went to Canada, and Service grew up in Ayrshire; `?room=canada`,
  `yukon`, `mcgee`): a log room with a box stove, a birchbark canoe hung from the beams, snowshoes, and a window on a
  frozen lake under the northern lights (a painted view with a second, additive texture that drifts; no light). Shelves
  `canada-stories` (after the library's own Anne, `OWN`), `canada-north` and `canada-poets` (left of the window) in
  `data/new-books.js`; a window seat on a point blanket and two chairs at the table are seats; loons in `room-ambience.js`.
  The secret is Sam McGee in the stove: opening it quotes him (`MCGEE`, checked against pg207 once bundled) and leaves The
  Spell of the Yukon (`canada-sourdough`) on the woodbox, found for good (`athenaeum-canada-sam-mcgee`; `?mcgee`). From 1 to
  11 November a wreath of poppies hangs inside the door with McCrae's lines (`?poppies` shows it). Service died in 1958:
  public domain in the US and Canada, not yet in Britain or Ireland (as with other Gutenberg authors here).
- The Waterford room (`waterford-room.js`, x 3000, z 900; `?room=waterford`, `port-lairge`, `deise`, `decies`, `ardmore`,
  `lismore`, `meagher`, `strongbow`, `reginalds-tower`): the owner's own county (28 November 2026). A first-floor room in
  a Georgian house on the Mall at night, at the end of the Britain and Ireland quarter's hall: its only door is the
  quarter's far end (`passages.js`, `wall:'south', at:-4`; the hall's plan moves to the left-hand wall when a door stands
  at its end). The window looks along the Quay to Reginald's Tower (painted; no photograph, since Commons has only modern
  ones under attribution). Shelves `waterford-deise` (Power's Lives of Declan and Mochuda), `waterford-lismore` (Boyle,
  and Raleigh, after the library's own Guiana, `OWN`), `waterford-people` (Tyrone Power,
  Meagher's Sword Speech from English Wikisource, Doheny, Gwynn's Redmond) and `waterford-history` (Young,
  Thackeray, Old Irish Glass, Cusack) in `data/new-books.js`. An English room may now take a book from English
  Wikisource (`ws:<page>`; `scripts/new-books.mjs` reads a room with no language of its own as `en`). Pictures (fetched
  by `scripts/fetch-maps.mjs`, looked at): Maclise's Marriage of Strongbow and Aoife on the south wall, Meagher (1848)
  and Tyrone Power (as Major O'Dogherty) either side of the window, Boyle (the Shannon portrait) over the marble
  chimneypiece, and the plate of Boyle's air pump (1660) behind the model on its pedestal; LOOK CLOSELY opens each large.
  A case of old Waterford glass, the tricolour folded on the table (its card says the Waterford date of 7 March 1848 is
  remembered there and doubted by some historians), an armchair by the fire and two chairs at the table (seats), a
  crystal chandelier (one InstancedMesh of drops; the room's one light). The chimneypiece (15 December 2026, the owner's wish: it was plain blocks) is veined marble (a drawn texture) with plinths, paterae, a frieze tablet and a moulded shelf, round an arched cast-iron register grate; its coal fire is built like the Grand Hall's (an ember bed, coal as two InstancedMeshes, additive flames that flicker in `update`), with a drawn glow, a slate hearth, fender, fire irons and a scuttle. No light. On the table, a plate of two blaas (29 November
  2026, after a Waterford reader said the room was half finished without one; `waterford-blaa`): one can be eaten, one
  is always left, and the card keeps to Wikipedia's article (PGI, 19 November 2013; the Huguenot story doubted). On the south
  wall between the door and Strongbow hangs the Waterford News & Star's article of 15 December 2026 (page 36, Well!), which
  pictured this room and its blaa (`NEWS`, `assets/pictures/waterford-news.jpg` and `-wall.jpg`, from the owner's photograph of
  the page, flattened and cropped; not in `PICTURES`, which are public domain); READ THE ARTICLE opens it in the picture card,
  and its card names the paper, not the journalist. The secret is the iron bell on the table:
  rung, the window shows Ardmore by night for a moment, and O'Brien's Round Towers of Ireland (`waterford-tower`, wrong
  about all of them, as its note says) is left on the table, found for good (`athenaeum-waterford-ardmore`;
  `?ardmore`). Cards say only what is well attested and quote nobody (`waterford.test.cjs`). Not on Gutenberg or
  Wikisource (or not matched): Speeches from the Dock (13112, its header did not match); Smith (1746), Ryland (1824) and Egan (1894), the county's histories (scanned only, at askaboutireland.ie);
  Giraldus's Conquest of Ireland; the Irish-language poets Donncha Rua Mac Conmara and Tadhg Gaelach Ó Súilleabháin.
- Lilliput and Brobdingnag (`gulliver-room.js`; Lilliput x −760, z 700; Brobdingnag x −760, z 880) are through a narrow
  door at the east end of the Irish Room's north wall, between the writers' shelves and the corner (Swift was Dean of St
  Patrick's; `?room=lilliput`, `gulliver`, `swift`, `brobdingnag`). Lilliput is a country at night at a twelfth of the
  reader's size: Mildendo in its wall "two feet and a half high" (the reader walks only its two streets and the palace
  court, `cityAllows`), houses and towers instanced, the royal park's seven-foot trees, the Blefuscu fleet (fifty ships,
  instanced, cables to the shore), the pegs and threads where Gulliver lay, his hat, and along the north wall the
  Emperor's library of very small books (shelves `lilliput-swift`, Swift and the Scriblerians, and `lilliput-small`, after
  the library's own Water-Babies, `OWN`) under signs written aslant. The secret: the Emperor's egg on its little table.
  The small end does nothing; the big end opens the locked press and lets out A Tale of a Tub (`lilliput-bigend`), found
  for good (`athenaeum-gulliver-big-end`; `?bigend`). Lilliput's north door leads to Brobdingnag, Glumdalclitch's room at
  twelve times size; its way back is a mouse-hole in the wainscot. The queen's joiner's reading machine is built as Swift
  measured it (25 ft high, steps 50 ft long, ten feet from the wall: `STEPS`, `STEP_RISE`, `MACHINE_GAP`), walkable a step
  at a time (`allowed` refuses a change of floor of more than one step), before a book leaning open on the wall with
  Swift's own words on its pages. Gulliver's chamber (sixteen feet square, twelve high, ceiling lifted off) holds the
  shelves `brob-giants`, `brob-seeing` and `brob-swift` (after the library's own Rabelais, Jacobs, Wilde, Micrographia,
  Candide, Erewhon, Utopia and Gulliver), and his chair is a seat. One lamp in each room. Every quotation (`SWIFT`) is
  checked against pg829 by a test.
- Captain Nemo's Salon (`nemo-room.js`, x 1000, z 200) is the library and drawing-room of the Nautilus, under the sea. The
  way in is the model Nautilus on its plinth in the Extraordinary Voyages (the theme room `verne`, x 220, z 70; its lit salon
  windows, on both sides, are type `nemo-model`); the iron hatch leads back to just south of the model (`toVerne` builds the
  theme room first). `?room=nemo` (`nautilus`, `captain-nemo`, `atlantis`). As Verne has it: black violet ebony inlaid with
  brass, brown leather divans (two seats, facing the panel), four unpolished globes, the great table of old pamphlets, and in
  the north wall the great panel: iron shutters that slide open a moment after the reader comes aboard (and on a click) on
  two crystal plates and the sea, with light shafts and fish (painted textures, no light of their own). Shelves `nemo-tales`
  (after the library's own 164 and 1268, `OWN`), `nemo-deep` and `nemo-lost` (south wall, west of the hatch) in
  `data/new-books.js`. The secret is the organ by the hatch: it plays on the black keys alone (`pianoTone` voice `organ`), the
  panels close and open on Atlantis with the word chalked on the basalt, and Plato's Critias (`nemo-atlantis`) is left on the
  music desk, found for good (`athenaeum-nemo-atlantis`; `?atlantis`). Every word given to Verne (`VERNE`) is checked against
  `texts/pg164.txt` by a test.
- The Extraordinary Voyages (`verne-voyages.js`, `verne-voyages.test.cjs`, 14 December 2026; made a room's size on 25 December 2026, the
  owner's wish: it was a hall 72 m by 48, mostly empty). Theme room `verne`, x 206–234, z 58–82 (`?room=verne`; the reader arrives at
  x 210.4 facing the model Nautilus, whose hatch still lands just south of it). The 53 Verne books stand in two of the Consulting
  Room's cases on the south wall (`doyleShelves`). Things to set going (`uses`; LOOK opens the card for 25 s after): a pin that takes
  Fogg's route round the map while a board counts the days (`LEGS`, his itinerary's own) and is one out; the Columbiad, fired from
  thirty-five to forty, whose shell goes twice round the Moon beside it; the balloon Victoria, which goes up when a sandbag goes over the side. The
  secret is the telegraph by the door: listened to twice, a new wire runs over the floor to a drawer in the Nautilus's plinth with The Secret of the
  Island (21489, the library's own), found for good (`athenaeum-verne-wire`; `?wire`). Also the whist table (two seats), the
  carpet-bag, the projectile, the diving dresses, the way down, the raft, the tablet, the kit and two panels after Hetzel.
  All drawn, no light. The module's own group stands at the origin, so it is ticked by an object at the room's middle. Cards tell without
  quoting, say only what their book says (18857 names the Professor Hardwigg and the nephew Harry), and open it at `PASSAGES`.
- Walden Pond (`walden.js`, centre x 900, z −100; walkable within 32 m) is out through a glazed green garden door at the east
  end of the Naturalist's Cabinet's south wall, past the window and the writing table (`?room=walden`, `thoreau`, `concord`):
  Thoreau's clearing on a summer night, with the house (ten feet by fifteen, door at the south end, brick fireplace
  opposite, a large window each side; walkable inside, the reader's radius shrinks to 0.25 m in and around it), his bed,
  his desk with the japanned lamp (the place's one light) and three chairs that are seats (solitude, friendship, society,
  the third outside). His own books are on the shelf in the house (shelf `walden-thoreau`); the library's own Walden (205)
  lies on his desk (`ownCopy`); the Concord circle's (`walden-concord`: Emerson, Fuller, Bronson Alcott, Hawthorne and their historians)
  stand by his three-legged table under an awning among the pines. The
  bean-field, the woodpile, the boat drawn up on the sand with his flute (`pianoTone` voice `flute`; the perch glint) and
  the cod-line he sounded the pond with (102 feet), a loon that dives, fireflies, and bullfrogs and whippoorwills in
  `room-ambience.js`. The secret is the hound, the bay horse and the turtle-dove (the page on his desk): going near each
  one's place (paw prints north-east, hoofprints on the road north-west, the east shore) brings it once; all three and his
  Journal (shelf `walden-journal`) is left on the doorstep, found for good (`athenaeum-walden-lost`, `athenaeum-walden-journal`;
  `?hound` shows it). Every word given to Thoreau is checked against `texts/pg205.txt` by a test (`WALDEN`, and every
  quotation on a card). Trees are two InstancedMeshes; inside the clearing the sky and fog are darkened and the library's
  ambient and moonlight turned down, as in the Deep Wood.
- The mountain in the painting (`mountain.js`, centre x 1100, z 700; `?room=mountain`, `peak`, `painting`, `climb`,
  `summit`, `brocken`): A Mountain by Moonlight hangs on the Grand Hall's north wall on the pier between the fireplace and
  the next window (x −7.78, z −29.93; `hangHallPainting`, built at startup and kept). Stepping in, the reader stands in a
  meadow at the foot of an imagined peak, by the frame they came through (the way back). One path (`PATH`, traced once at
  a steady 21% grade) climbs from the meadow round the mountain about two and a quarter times to the summit (y 46),
  higher, snowier and craggier as it goes: the flanks steepen towards the top, so the turns close in; the ground is one
  mesh coloured by height and slope (grass, scree, rock, snow); pines, boulders and crags are three InstancedMeshes
  (bigger and more of them higher up); snow falls above the trees (`THREE.Points`); the reader walks through a layer of
  cloud at y 30 and comes out above a sea of it, ringed by other peaks. Walking is allowed only on the path (its whole drawn
  width, `PATH_HALF`), the meadow ring and the summit; the floor is the path's own height. The hut can be walked into
  (only its walls are solid), and the signpost's arms point at the path, the hut and the frame (a test checks both). Books are found at small cairns beside the path, each
  scratched with the year of its climb (`STATIONS`, in order of the climbs, Whymper's last by the rope), shelf
  `mountain-path` plus the library's own Isabella Bird and Muir (`OWN`); the valley's books (`mountain-valley`: Heidi,
  Tartarin, A Tramp Abroad…) are on the shelf of a stone hut in the meadow, whose bench is a seat. At the top: the cairn
  and a summit register (signing it counts the reader's ascents, `athenaeum-mountain-summits`), a rail on the north rim
  over the cloud, and on the west rim a fixed rope: ABSEIL DOWN carries the reader down the west face into the cloud
  and sets them down in the Grand Hall in front of the painting, facing it (`ROPE_LANDING`; `travelling` while it runs;
  R lands at once). The secret: look down at the cloud on the side away from the moon from
  the summit, and the reader's own shadow stands on it with a glory round its head (the Brocken spectre); Coleridge's
  Complete Poetical Works (`mountain-spectre`), with Constancy to an Ideal Object, is then on the cairn, found for good
  (`athenaeum-mountain-spectre`). No lights; the sky is a dome that goes with the reader, with the far ranges painted
  on it. Its three places (`mountain`, `mountain-heights`, `mountain-summit`) each have an ambience in
  `room-ambience.js` (a cowbell in the meadow, the wind rising with height). Every quotation (Whymper, Muir, Coleridge)
  is checked against the bundled texts by a test. It is made ready a piece at a time while a reader is within 12 m of the painting
  (25 December 2026: `prepare`, `PIECES`; its ground is worked out once a visit, `relief`), so stepping in is quick; it is added to the scene, and
  counts as `built`, only when whole. Until the reader is in it, its sky waits over the peak: left at 0,0,0, the moon's halo turned the Grand Hall white and stopped the
  Gothic Parlour being built (27 December 2026). Anything `update` places must be given a place of its own when it is made. The falls (`FALLS` in mountain.js; `?room=falls`, `waterfall`): at the
  meadow's south-east edge a stream comes over a cliff into a pool (water, not ground: `inPool`); a ledge runs behind the
  falling water to a cave mouth, and walking into it goes into the cave behind the falls (`falls-cave.js`, x 1500, z 1000,
  built on entry and freed after; `?room=falls-cave`): a chamber with the falls a curtain across its mouth (walk into it to
  come out on the ledge, `behindFalls`), one lantern, a stone bench, and books in two niches: the library's own (`OWN`:
  the Memoirs for the Reichenbach, Hiawatha, Tom Sawyer, The Mysterious Island, Journey to the Centre of the Earth, King
  Solomon's Mines) and the shelf `falls-cave` (The Last of the Mohicans, Lorna Doone, Plato's Republic). Watson's
  Reichenbach and Longfellow's lines are checked against pg834 and pg19 by a test.
- The Deep Wood (`forest.js`, centre x 800, z 400; walkable within 40 m) is a forest at night, eerie, not frightening (no
  howling, nothing jumps out). Two ways in: the window hung on the Garden Room's west wall (the theme room at x 145, z 46;
  `hangGardenWindow` is called whenever that room is built), and a button, Step into the woodcut, that the reader shows
  for the Grimms' Fairy Tales (2591) alone (`?room=forest`, `grimm`, `woods`). The places of the tales stand in clearings:
  the house of bread with windows of clear sugar, Rapunzel's tower and braid, the cool spring with the golden ball,
  Grandmother's house under the three large oak-trees, Red-Cap's basket, the hedge of thorns round Briar Rose's palace,
  Baba Yaga's turning hut and the Little Glass Man's great fir. Books are found, not shelved: shelf `forest-tales` (each
  placed by `PLACES`) and `forest-eerie` (among the old oak's roots, for older readers) in `data/new-books.js` (a test
  walks from the arrival to every book). Hansel's white pebbles lead back to the
  freestanding window; the crumbs on the other path lead nowhere. A wisp goes ahead towards the nearest book not yet
  found (`athenaeum-forest-found`). Every Grimm quotation is checked against pg2591. Trees are two InstancedMeshes,
  no lights: inside the wood the sky and fog are darkened and the library's ambient and moonlight turned down.
- The Room of Books Within Books (`within-room.js`, x 500, z −440) is reached through the card catalogue against the Grand
  Hall's west wall (x −18.45, z 7.3, between the wing door and the gramophone; `?room=within`). The first drawer
  pulled holds a card for a book that was never written; the next, the drawer marked with a dash between Li–Ly and Ma–Me,
  slides out further than the cabinet is deep, and the reader goes in (found for good: `athenaeum-within-found`; `?within`).
  West wall: the books that never were (`NEVER`: Holmes's monographs, Moriarty's, Dr Mortimer's, then Casaubon's Key,
  Branderham's sermon, Mr Dick's Memorial, the Looking-glass book…), drawn on one atlas texture; reading a card twice opens
  the real book at the page (`openBook` in game.js sets `pendingPassage`, matched on letters alone). Dorian Gray and The King
  in Yellow are secret editions, so their cards never open them. East wall: real books read in other books (`READS`, shelves
  `within-copperfield` and `within-read`); Heimskringla on the lectern (`within-lectern`) with Saknussemm's parchment;
  some hosts are `within-hosts`. Every quotation on a card must be in its book: a test checks each
  against the bundled text where there is one, and the rest were checked against the texts by hand. Never invent a title for
  an imaginary book the text doesn't give (say so on the card, as for Holmes's cipher monograph).
- The English Reading Room furnished (`learners-furnishings.js`, `learners-furnishings.test.cjs`, 24 December 2026, the owner's
  wish: a second look at the older rooms; it was brown and bare). `learners-room.js` still builds the room, the graded shelves,
  the blackboard, the desks (their benches are now seats) and the notebook: primrose walls, a blue-green dado, a rug of letters,
  and each case painted in its level's colour and filled out with plain bindings. Everything added is about the odd ways
  of English (type `learners-use`): a picture alphabet along the north wall (`ALPHABET`, each letter from a book chosen for the
  room; drawn in `PICTURES`; a second press opens the book); a window where the sayings come true (`SAYINGS`: PULL THE BLIND; a
  new one needs a scene in `scenes`); a sentence mill of four drums (`MILL`, 10,000 sentences: any word must fit with any other);
  a dome of silent letters; a gramophone of tongue-twisters at three speeds (word-help.js's `speak(word, rate)`, the browser's own
  voice). The secret is Humpty Dumpty's portmanteau (slithy, then mimsy): the third time, Through the Looking-Glass (12) is in it, for good
  (`athenaeum-learners-portmanteau`; `?portmanteau`). Quotations are checked against the texts by the test. No lights added.
- The Set Texts Room (`set-texts-room.js`, x −330, z 60) is behind a blue door in the English Reading Room's east wall
  (`?room=set-texts`): the plays and novels most often set for GCSE English Literature (Shakespeare on the west wall, from
  `PLAYS` and the room `set-texts` in `data/new-books.js`; the nineteenth-century novel on the north wall, `NOVELS`), a long
  table of seats, and a board for teachers. They are kept out of the English Reading Room, which has only one darker book.
  Its page for teachers, `set-texts/index.html`, is generated by `scripts/book-pages.mjs` (never edit it by hand): each
  text with ways to read it, its LibriVox recording, and its plain text, where `read.html` gives every chapter, act and
  scene an address (`read.html?book=46#stave-iii`, `#act-ii-scene-ii`) and a Contents. On the lectern by the east wall lies
  *Poems from the Anthologies* (book 940001, added in game.js): the public-domain poems of the GCSE anthologies, bound
  from en.wikisource.org by `scripts/anthology.mjs` (Anthology workflow) into `texts/bundled-gzip/pg940001.txt.gz`. Each
  poem (`POEMS`) is taken from its named first line to its last, with its stanza shape checked where a page's layout
  can't be trusted and a transcriber's slip mended only by an explicit `fix`; the teachers' page links each one by its
  heading (`#ozymandias`). Its librarian's note counts the poems: keep it right when adding one. In the middle of the
  room, under glass between the novels and the table, the facsimile of the First Folio (`folio-book.js`, handed to the
  room as `folio`; `?room=folio`) lies open at Droeshout's title page facing Jonson's To the Reader. Its twenty-five pages
  are from the one copy on Commons photographed complete, `First Folio, Shakespeare - 0001.jpg` to `0907.jpg` (`SCAN`
  gives each page's place; Comedies page n is scan n+18; the Tragedies are misnumbered, so a page is named for the number
  printed on it), bound as real openings (a verso and the next photograph): the preliminaries, the Tempest, Much Ado, the
  Merchant and Twelfth Night each opposite the FINIS before them, Romeo's feast and orchard, Caesar's Ides, Macbeth's
  banquet and cauldron, Hamlet's "To be", and the colophon. Every quotation on its cards was read off the photograph. Its
  whole book reads the same series a file a page (`series`, with each file's MD5 folders in `hashes`; 960 wide only).
- The Long Corridor (`long-corridor.js`, x 1700, z 0, 5 m by 24 m; `?room=long-corridor`, `corridor`): the Grand Hall's
  walls are full, so new rooms open off this corridor rather than off the hall (the owner's choice, 14 November 2026).
  Its door is in the hall's east wall at x 18.72, z −24.25, between the Night Conservatory's door and The Long Road East,
  north of the subway steps (a test keeps it clear), with Miss Havisham's stopped clock hung over it (`y` in `CLOCKS`).
  Its entrance (`corridor-entrance.js`, `corridor-entrance.test.cjs`, 25 December 2026, the owner's wish: a great deal lies behind it, and it
  was one plain door): a glass leaf that shows the corridor itself (`assets/pictures/long-corridor-glimpse.jpg`, a render from
  inside the door: take it again if the corridor changes much), and round it a cabinet of fifteen niches, fourteen of them lit since Scrooge's was shut (`CURIOS`), one for every
  way on. A label hints until the room is found, then names it, and the board counts them; an unfound curiosity stirs now and then.
  LOOK opens a card whose button stands the reader before that door (`WAYS`, `goBefore` in long-corridor.js). A new room off the corridor
  needs a niche and a way, and the board's and door's Fourteen changed. No light. Inside: walnut wainscot, six bays a side between
  pilasters (`bayZ`), a runner, a painted window at the far end, a card by the door, two lamps. A new room's door goes in
  an empty bay (each is plain panelling until then: no doors that open on nothing), handed the corridor as the
  Gastronomic Athenaeum is (`foodDoor`, `standBefore`). Its way out is THE GRAND HALL.
  By the door, on the west wall's first bay (`PLAN_BAY`), hangs a lit plan of the library (28 November 2026): game.js
  hands over the journal's register (`plan`: every place in `PLACE_GROUPS`, found or not, by `placeKnown`), found rooms
  are written in and the rest are blank lines (a secret group shows only what has been found); it is redrawn on entering
  and every 20 s inside, and LOOK opens the journal at its map (`openPlan`). At the far end an arch (`ARCH`) opens on
  the north branch (`BRANCH`, x 1688–1712, z −17 to −12): a cross corridor with ten more bays (`branchBays`: six on its
  north wall, four on its south either side of the arch), plain panelling until a room is ready, a painted window at
  each end (the corridor's own far window moved there) and one lamp of its own. New rooms go there once the corridor's
  own bays are full; `allowed` lets the reader between the two only through the arch.
  The empty bays are works in progress (29 November 2026, the owner's wish; `buildWorks` in long-corridor.js): timber
  scaffolding with rope lashings against the branch's north wall and its south-west bay, bays stripped back to their
  laths, dust sheets, ladders, trestles, bricks, a lime tub, lanterns with no light, and the clerk of works' notice
  (WORKS IN PROGRESS) on an easel at the branch's west end (it stood before the arch until the House of Wisdom's
  screen took the middle of the north wall, 6 December 2026); the corridor's own bays are all taken since the Picture Palace took the last (west, sixth,
  19 December 2026). Poles, boards and bricks are InstancedMeshes; everything stands against the walls and is solid (`WORKS`), so
  the centre of the branch stays clear (a test walks it). When a room takes a bay, clear that bay's works first.
  Its doors dressed (19 December 2026, the owner's wish: they were one walnut door after another): long-corridor.js
  paints each room's door on the corridor side in its own colour (its own `LIBRARY_DOOR_COLOURS` entries, read by the door
  kit's `readingRoom`) and `dressDoors` hangs something of the room round six of them, drawn on two atlases, no light,
  merged and freed with the corridor: a still life over the Gastronomic Athenaeum's with copper pans either side; SCROOGE
  and MARLEY's weathered board over Scrooge's (Marley's name never painted out), a cobweb and a boot scraper; a map of
  the Americas from the library's coasts, crossed snowshoes and a paddle; honeysuckle round Emily Dickinson's and her
  basket on its cord (gingerbread for the children); a marble aedicula with ΒΙΒΛΙΟΘΗΚΗ ΚΕΛΣΟΥ for Celsus; a Georgian
  doorcase and lit fanlight for Britain and Ireland; a coir mat before each. The Indian, Picture Palace and Basque doors
  dress themselves. The quarters' boards were raised to y 4.55 to clear the overdoors. Flicker fixed the same day: the
  beams are deeper than the cornice (their undersides were one plane), the end beams stand off the end walls, the
  wainscot, rail and skirting stop at each door, and the drawn faces on the doors use polygonOffset (not the cut-outs,
  which would show through the dado rail).
  Kept light (28 November 2026, after readers felt it stutter): its fixed boxes are merged into one mesh a material as
  it is built (`mergeStatic`; anything marked stays separate), the plan is 1024 pixels and redrawn only when the rooms
  found change, and game.js's `libraryMayBuild` refuses to build rooms ahead while the reader walks along the corridor
  looking down it (`passingAlongCorridor`): its doors come every few metres, and nine rooms (Dickinson, Celsus, the
  Indian room, the six islands) used to be built in a few seconds of walking. They build when the reader stops or turns.
- The library that was never built (`boullee-library.js`, centre x 2000, z 0; `?room=boullee`, `never-built`,
  `basilica`, `amphitheatre`): Étienne-Louis Boullée's reading room of 1785 for the King's Library in Paris, which
  exists only as drawings in the Bibliothèque nationale de France. His drawing hangs framed in the Long Corridor's third
  east bay (`corridor.pictureBay`, kept clear of panelling; built at startup and kept); stepping into it, the reader
  stands at the south end of the hall, by the gilt frame that leads back. The hall is 96 m long: a marble floor 16 m
  wide, four tiers of bookcases a side (3.4 m high, terraces 3.6 m deep), a colonnade on the top terrace (y 13.6) and a
  coffered vault to 45 m, open to the sky along its crown. Stairs (`STACKS`: sixteen steps and a landing a tier,
  doubling back) are at both ends of both sides; the steps are the floor there, `allowed` takes a step or two at a time,
  and a tier's face is a wall. Everything is painted with unlit materials, no lights: the tiers' books are one tiling
  texture; columns, steps and the small figures in antique dress are InstancedMeshes; inside, the sky and fog are a
  pale haze. Eight of the library's own books about books (`OWN`, the core list's Archive) stand on stone lecterns up
  the tiers; a bench at the north end is a seat. The secret: brass letters in the floor (`PAVEMENT`), each line upright
  to the terrace opposite, are read by looking down from the top terrace's edge; that leaves the catalogue of John
  Dee's library (19553) on the stand between two columns at the north end of the east top terrace, found for good
  (`athenaeum-boullee-pavement`; `?pavement`). Its cards say only what is well attested (1785, never built, "a vast
  amphitheatre of books", the School of Athens, books passed from hand to hand): keep them to that.
- Emily Dickinson's room (`dickinson-room.js`, x 2200, z 300; `?room=dickinson`, `emily-dickinson`, `amherst`): her
  bedroom at the Homestead in Amherst, through a white-painted door in the Long Corridor's fourth west bay
  (`corridor.dickinsonDoor`; EMILY DICKINSON gilded on the corridor side); its way out is THE LONG CORRIDOR. Rose
  wallpaper, straw matting, a sleigh bed, three oval frames (Mrs Browning, George Eliot, Carlyle), and by the west
  window her writing table, about eighteen inches square, with the room's one lamp and her chair (a seat). The window
  is painted (the garden in a low sun; snow from November to February) and its light lies aslant on the floor (an
  additive patch, no light). Shelves `dickinson-poems` (the three series as first published, north wall),
  `dickinson-read` (after the library's own Jane Eyre, Middlemarch, Sonnets from the Portuguese and Representative Men,
  `OWN`), `dickinson-circle` (Higginson, Helen Hunt Jackson) and `dickinson-garden` in `data/new-books.js`. Framed: the
  daguerreotype of about 1847 and three poems in her own hand (`PICTURES`, fetched by `scripts/fetch-maps.mjs` into
  `assets/pictures` and looked at); LOOK CLOSELY opens one large in the picture card (`showRoomPicture` in game.js,
  Escape closes it). Under glass, her herbarium, drawn by the library and saying so: Commons has no photographs of the
  real one (Harvard's Houghton Library), so it shows four flowers she wrote poems about (`SPECIMENS`). Her white dress
  on a form; the basket at the window. The secret is the bureau's bottom drawer: the forty sewn booklets (one
  InstancedMesh) and the complete Poems (`dickinson-drawer`) left on top, found for good (`athenaeum-dickinson-drawer`;
  `?drawer`). Every line of hers (`LINES`, in the wording of the 1890s editions, which is what Gutenberg has) is checked
  against pg12242, and her letters (`LETTERS`) against Higginson's essay in pg68129, by a test; every “quotation” on a
  card must be one of them. Gutenberg has no Dickinson letters and no Single Hound.
- The Indian room (`india-room.js`, x 2800, z −300, 12 m by 11 m; `?room=india`, `indian-room`, `tagore`, `vetala`, `haveli`)
  is through a saffron door in the Long Corridor's fifth west bay (`corridor.indiaDoor`; THE INDIAN ROOM gilded on the
  corridor side). The door is the library's painted kit plus an Indian surround hung in its own group (`indianSurround`: a
  cusped sandstone arch with a lotus, pilasters with lotus capitals and brass finials, a chhajja, two swags of marigolds as
  one InstancedMesh), so it stays when the room is freed. Inside, a haveli reading room: ochre plaster under a painted band,
  a carpet, a jali screen, a divan with bolsters (a seat), a rehal with a book open, one brass lamp (the room's one light),
  and a south window on a banyan in the moonlight. Shelves `india-tagore` (with the library's own Gitanjali), `india-poets`,
  `india-epics`, `india-tales` (after the library's own Kim) and `india-history` in `data/new-books.js`: every book is in
  English, because Gutenberg has no Hindi, Bengali, Urdu or Sanskrit texts, and the cards say so. No Russian authors
  (Blavatsky's Caves and Jungles was left out for that reason: the owner's wish). The secret is the window: looked at, the
  vetala of the Twenty-Two Goblins hangs from the banyan for a few seconds and Burton's Vikram and the Vampire
  (`india-vampire`) is left on the sill, found for good (`athenaeum-india-vetala`; `?vetala`). The card tells the tale in
  the library's own words, not a quotation. Looked at in a browser (27 November 2026). Cultural detail, all drawn
  by the library with no new light (`furnish` in india-room.js; each has a card in `CARDS`): jootis and a rangoli at the door,
  a toran of mango leaves over it, three diya niches east of the door (flames flicker in `update`), a tanpura against the west
  wall that drones when plucked (`tone`, game.js's `pianoTone`, tuned to D; Pa Sa Sa low Sa), a pachisi cloth with six cowries
  on a low table, a tray of chai with kulhads by the divan, a jhoola (a seat) in the north-east and a matka in the
  south-east corner. Cards keep to what is well attested.
- Scrooge's chambers were put away on 29 December 2026 (the owner's wish). `scrooge-room.js` and its tests are kept, but `index.html` no
  longer loads it, and what depends on it (the corridor's door and dressing, the quarter's door, the journal, links) goes by
  `window.createScroogeRoom`; its bay in the Long Corridor is bare stone, its niche in the corridor's entrance is shut (`PUT_AWAY`), and its books are in the
  Lost Property Office and the Christmas parlour. To bring it back: load the script after long-corridor.js, empty `PUT_AWAY`, put its shelves back in `ROOM_NAMES` in
  `scripts/book-pages.mjs`, Fourteen back to Fifteen, and the tests with them. The room itself, as it was:
- Scrooge's chambers (`scrooge-room.js`, x 2200, z −300; `?room=scrooge`, `marley`, `carol`, `christmas-carol`): the
  gloomy suite up a yard from A Christmas Carol, made one room (sitting-room, bedroom, closet), through a heavy door in the
  Long Corridor's second east bay (`corridor.scroogeDoor`, opposite the Gastronomic Athenaeum; SCROOGE'S CHAMBERS gilded on
  the corridor side). Its brass knocker stays with the door, and the first time a reader comes up to it (once a page load)
  it is, for three seconds, Marley's face (a drawn pane that fades in and out over the ring; no light). Inside: the old
  fireplace paved with Dutch tiles of Scripture (one drawn texture), a very low fire (the room's one light, flickering), the
  gruel on the hob, Scrooge's armchair facing it (a seat), the little table with basin and dip, a curtained four-poster,
  the dressing-gown in its suspicious attitude, the closet, and a window on the foggy yard (snow in December and January).
  Shelves `scrooge-christmas` (after the library's own Carol, 46), `scrooge-winter` (after 7256, 69297 and 1597) and
  `scrooge-london` (after Pickwick and four of the novels) in `data/new-books.js` (`OWN`). The secret is the disused bell
  high by the chimney breast: looked at, it swings, every bell in the house rings (`tone`), they cease together, a chain
  is dragged over the casks below (`sound`), the cellar door booms, the dying flame leaps up and there is a copy of old
  Marley's head on every tile; then The Chimes (`scrooge-chimes`) lies on the table, found for good
  (`athenaeum-scrooge-chimes`; `?chimes`). Every word of Dickens (`QUOTES`) is checked against `texts/pg46.txt` by a test,
  and every “quotation” on a card must be one of them. Eerie, not frightening: Marley is never seen, only his face. On Christmas Day (or `?christmas-morning`) the window is clear,
  bright and cold, with a boy in Sunday clothes in the yard; opened, the City's bells ring a peal (`tone`) and the boy
  answers “Why, CHRISTMAS DAY.” (`QUOTES`, checked like the rest).
- Ships in bottles (`ships-in-bottles.js`; `?room=ships-in-bottles`, `bottles`): a mahogany shelf in the Long Corridor's
  fourth east bay (`corridor.bottleBay`, between Boullée's drawing and Celsus), built at startup and kept, under a brass
  plate, SHIPS IN BOTTLES. Each bottle lies in a cradle with a ship under sail for an island; looking in goes to that
  island, and a bottle there brings the reader back to stand before the shelf (`standBefore(key)`). Islands hand the
  shelf their bottle with `add` (six slots since 21 November 2026: the bay is 3.58 m between pilasters, so the shelf is
  3.5 m and its bottles and cradles are drawn at `SCALE` 0.9); a second tier below (`LOWER`, `TIERS` 2, `slotY`) takes six more, its plank and cradles put up only as its bottles come; only bottles that lead somewhere are on it. The owner's choice of a way in
  for small places nobody expects to find (17 November 2026). Montserrat is the first bottle, Pitcairn the second, Tristan da
  Cunha the third, St Helena the fourth and Norfolk Island the fifth (the owner's choices, 20 November 2026: places whose
  people would be surprised to find themselves there), and the Faroe Islands the sixth (the owner's suggestion, 21 November
  2026), and the Galápagos the seventh, the first on the lower tier (28 November 2026), and Tahiti the eighth (11 December 2026). Samoa has the strongest books if a ninth is wanted.
- Montserrat (`montserrat-room.js`, the house x 2600, z 600, a verandah to the south; `?room=montserrat`, `emerald-isle`,
  `plymouth`, `soufriere`): the first bottle. A timber house in the north of the island at night; the verandah looks south
  over the Centre Hills to the Soufrière Hills, the dome glowing and its plume drifting west, the ash fan running down
  to Plymouth (painted inside a half cylinder with a dome of stars and a dark hillside below the rail; the dome's glow
  is an additive patch that breathes; the eye's height is the horizon). One light, the lamp on the table. The Emerald
  Isle of the Caribbean: its cards (`CARDS`) keep to what is attested — settled from St Kitts in 1632, Irish Catholics
  after, mostly Irish among its Europeans by the 1670s, Erin with her harp and cross on the flag since 1909 (shown on
  a 1929 penny stamp, `assets/pictures/montserrat-stamp`), St Patrick's Day a holiday that also remembers the rising
  planned for 17 March 1768 (a plaque with a candle, no game). Indentured servants were bound for years; the enslaved
  for life: a test keeps the "Irish slaves" myth off the cards, the notes and the source. Gutenberg has no book about
  the island, so the shelves are the Caribbean around it: `montserrat-voices` (after the library's own Equiano and
  Seacole, `OWN`), `montserrat-islands` and `montserrat-travellers` (Trollope, Froude, Kingsley, with notes that say
  what they were; Froudacity answers Froude across the room). Equiano bought his freedom here on 10 July 1766: his deed
  hangs on the north wall as his book prints it (`MANUMISSION`), and his words (`EQUIANO`, including his climb of the
  hot springs above Plymouth) are checked against pg15399 by a test; every “quotation” on a card must be one of them.
  Framed: the Admiralty chart of 1869, the oriole plate from The Ibis of 1882 (credited to the plate, not to Keulemans
  as Commons has it: the lithograph is signed J. Smit), the stamp, and a photograph of the hills on the verandah's
  west wall. Two chairs at the table and the rocking chair are seats. The secret: something whoops now and then among
  the potted ferns at the verandah's west end (`tone`, flute); looking there finds the mountain chicken, found for good
  (`athenaeum-montserrat-mountain-chicken`; `?mountainchicken`). Whistling frogs and the whoop are in
  `room-ambience.js` (`treefrog`, `whoop`). Built ahead while the reader stands at the shelf.
  Made again by hand on 27 December 2026 (the owner's wish; `montserrat-house.test.cjs`) with island-camp.js's kit, the last of the islands to be: sage-green boards in a
  painted frame, open to the rafters, turned posts, and fretwork (`fretwork`: splats, brackets and eaves cut as shapes with holes, InstancedMeshes); mahogany cases, a green
  cloth, an iron pot on three feet, a caned rocking chair, real ferns, and bananas, hibiscus and palms beyond the rail. The view is `assets/pictures/montserrat-view.jpg`
  (`scripts/montserrat-view.py`, by hand, several minutes), after the photograph in the room and the chart of 1869: the south only, `VIEW` degrees, as the house hides
  the rest. `montserrat-glow.jpg` is what glows in it, laid over it again (`GLOW`) and breathing. The ground out to it is `bankY`, the same line as the script's `near`: change
  both. The verandah's eaves are high enough that the dome shows from where a reader arrives (a test looks): keep them so. The mountain chicken is sculpted (`frog.mjs`,
  `frog` in residents.js, after the photograph on its card). At the shelf it is built a piece a frame (`byPieces`). The simple shapes are kept only for the older test. No lights added.
- Pitcairn Island (`pitcairn-island.js`, the square x 9000, z −3000; `?room=pitcairn`, `adamstown`, `bounty`, `sailho`):
  the second bottle (the Bounty under sail for a steep green island). The square at Adamstown at dawn, open ground
  walled on its south edge above Bounty Bay: the public hall on its north side (open-fronted, white ceiling, the
  shelves and pictures, a long table with two benches that are seats and the bottle home), the church to the east
  (hollow, dim inside, the Bounty's Bible under glass by its open door), the bell under its own roof and the
  Bounty's anchor on its plinth to the west, palms. A painted ring all round (the dawn in the east, the island rising
  behind, the bay below with its landing and boat sheds), a dome of sky, and the ring's foot far below so nothing of
  the library shows under the bay. One light, the sun, while it is built. Shelves `pitcairn-island` (headed by
  Rosalind Amelia Young's history, the only book here by an islander), `pitcairn-bounty` (Bligh's two accounts, the
  Pandora) and `pitcairn-seas` (Cook's first journal, O'Brien); Barrow is in the first. Cards keep to what is
  attested (28 April 1789, the women "some of whom had not come by choice", the killings, Adams alone by 1800, the
  Topaz 1808, the Briton and Tagus 1814, the Bible taken 1839 and given back 1949, the anchor raised 1957). Every
  quotation (`QUOTES`: Bligh's cabin at sun-rising from pg20337; Young's "Won't you heave us a rope now?", the
  paafata "with their posts turned wrong end up", the Bible and prayer book, Ship-landing Point, from pg69363) is
  checked by a test. Pictures (looked at): Dodd's print of 1790, Beechey's chart (surveyed 1825, published 1829), the
  Bounty's sheer draught of 1787, Shillibeer's Thursday October Christian (1814), Adams after Richard Beechey (1829),
  Fanshawe's house and grave (1849), Bounty Bay from Lady Belcher (1870), and the 1940 threepenny stamp's map (none of
  that set shows the Bible). The secret is the bell: rung, a sail comes up out of the sea to the south-east, told in
  the islanders' own words of 1814, and Ballantyne's The Lonely Island (`pitcairn-bell`) is left on its ledge, found
  for good (`athenaeum-pitcairn-sail`). Twain's Great Revolution in Pitcairn is not in Gutenberg's Stolen White
  Elephant (3181 is the title story alone), and Nordhoff and Hall's Faery Lands did not resolve: neither is shelved.
  Made again by hand on 26 December 2026 (the owner's wish; `pitcairn-square.test.cjs`) with island-camp.js's kit, as St Helena and the
  Galápagos were: the boarded hall under an iron roof, the church, the bell, the anchor, a dry-stone wall, palms, bananas and hibiscus. The view is
  `assets/pictures/pitcairn-view.jpg` (`scripts/pitcairn-view.py`, by hand, about two minutes), after Beechey's chart and Lady Belcher's
  Bounty Bay; the bank out to it is `bankY`, the same line as the script's `near`: change both. Whites are set blue and everything dark, for the lamplight.
  At the shelf it is built a piece a frame (`byPieces`). The simple shapes are kept only for the older test. No lights added.
  The whole island is there to be walked (27 December 2026, the owner's wish; `pitcairn-land.js`, `pitcairn-land.test.cjs`): a quarter of its real
  size, in its true proportions, about 900 m by 520, and turned as it lies, so the square's sea wall (+z) faces nearly north and east is −x. It stands at x 9000,
  z −3000, clear of everything and north of z 28 (above y 8 beyond that is the roof garden), with the sea at y 0 and the square lifted to `LIFT` 16.25: whatever stands there needs
  that height (Island bottles' `stand` has a `y`). `scripts/pitcairn-land.py` (by hand, about 20 s; needs a Copernicus height tile and OpenStreetMap's data, fetched with the
  Catalogue lookup) makes `assets/pitcairn`: `land.bin.gz` (heights, trees, where one can walk, undergrowth, distance from the shore, light), `ground.jpg` (the ground from above with its
  sun and shade painted in) and `sky.jpg`; bump `?v=` in pitcairn-land.js after a change. Both sources must stay credited: the chart by the hall does it. The ground is fetched when the
  reader looks at the bottle or arrives; until it is here, or if it fails, the painted ring (`outside`) stands and the square alone is walked. Eleven places (`PLACES`), each with a card that
  opens Rosalind Young at the passage, are named on signposts worked out by the script and filled in on the chart (`athenaeum-pitcairn-places`); a test walks to each. Nothing there is lit: `sunny` shades
  what stands on it, `grade` keeps every colour muted (at first it was poster-bright), and `sun.userData.shines` keeps the square's one sun over the animals.
  The way out (27 December 2026, the owner's word: it was not obvious how to reach the rest): the reader arrives in the hall looking out through a gate in the sea wall
  (`GATE`, `hangGate`: its board, and the stones that fill it until the land is there), along a trodden way to a signpost on the Main Road, which the script lays past the gate. Keep that view clear.
  Trees, ferns and grass are
  set out near the reader (`around`), the rest are one mesh of small pictures; the ground under the reader is laid in small squares (`underfoot`), or a wide one is drawn blank. `sightFor` lets the camera see 1,500 m there. The real
  places' heights are the survey's, but the landing, the sand Down Rope, the zigzag to it and the way to the Lookout were shaped by the script, and the carved figures are the library's own drawing.
  `island-land.js` is what every walkable island shares (split from pitcairn-land.js the same day): `createIslandLand(spec, opts)` lays the ground, sea, sky, walls, trees, signposts and chart, and
  knows where one can walk; a new island gives it a `spec` (places, quotes, leaves, plants, houses, `pieces`) and a script for its ground. A change there changes both islands: look at both.
- Tristan da Cunha (`tristan-island.js`, the cottage x 9000, z −6000, its yard to the north; `?room=tristan`,
  `tristan-da-cunha`, `edinburgh`, `seven-seas`, `glass`): the third bottle (a ship for a lone cone with a cap of cloud).
  A stone cottage in the Settlement on an evening after a gale, thatched, limewashed inside, its beams and boards from
  wrecks; its door (the only way, `allowed`) opens north on a walled yard with a canvas longboat on trestles and flax;
  the north window has the telescope and the sill; a small south window on the cliffs. A painted ring all round (the sea
  to the north with the low sun in the north-west, the plain and the village's houses, the cone of 1961 to the east, the
  cliffs and the peak in its cloud to the south), a dome, the ring's foot far below. Two lights: the sun and the hearth's
  fire (flickering). Shelves: `ships` on the west wall (the library's own books that call there or try to: Poe's Pym,
  Verne's Castaways, Bligh, Flinders, Darwin, `OWN`, then `tristan-ships`, the Quest), `island` (Katherine Barrow's
  Three Years in Tristan da Cunha, 8213, the one book about the island, after the library's Earle, Curiosities of Food and
  Book of Buried Treasure) and `atlantic` (St Helena, Slocum, the Australia) on the south wall. Cards keep to what
  Barrow and the books say, or is well attested (1506; the garrison of 1816 against a rescue of Napoleon; Glass of Kelso
  staying in 1817 with his wife and two children; the women from St Helena; Repetto and Lavarello in the 1890s; the seven
  surnames; Prince Alfred in 1867; 10 October 1961 and the return in 1963). Every quotation (`QUOTES`, with `SOURCES`
  naming its book) is checked by a test. Pictures (looked at): Earle's Solitude (1824), Glass at his house after Earle,
  Smit's thrush and bunting (1881), the island from the ISS (2013), the first stamps (1952). The secret is the
  telescope: "Do many ships put in to Tristan d'Acunha?" "As many as we require" (Verne's Glass). Each look brings a ship
  from a book (`SHIPS`: Poe's Jane, Verne's Duncan, Verne's Halbrane) fading in on the sea; after the third, An Antarctic
  Mystery (10339) is on the window sill, found for good (`athenaeum-tristan-ships`; `?glass`).
  Made again by hand on 27 December 2026 (the owner's wish; `tristan-cottage.test.cjs`) with island-camp.js's kit, as Pitcairn was, after Barrow's
  account of the houses and Earle's picture: a front of soft stone in courses (`blocks`), tussock thatch with turf along its ridge, limewash over a
  boarded dado, ships' beams, a hearth with two iron bars and a newspaper cut in points, a longboat of canvas on ribs, dry-stone walls. The view is
  `assets/pictures/tristan-view.jpg` (`scripts/tristan-view.py`, by hand, about two minutes); the south window shows a piece of the same picture;
  the common out to it is `bankY`, the same line as the script's `near`: change both. The yard could not be walked into before that day (a strip
  inside the door refused the reader): the test walks from the table to the wall. At the shelf it is built a piece a frame (`byPieces`). The simple
  shapes are kept only for the older test. No lights added.
  The plain round it is there to be walked (27 December 2026, the owner's wish, after Pitcairn; `tristan-land.js`, `tristan-land.test.cjs`): Pigbite and the
  lava of 1961, the village, the island's one road to the Potato Patches, and the real path up to the edge of the Base, at a quarter of its size, with the rest of the
  mountain behind to be looked at (`far`, coarse). The cottage moved for it to x 9000, z −6000, lifted to `LIFT` 6.5, where the Thatched House Museum stands. North is −z. The way out is a
  gate opposite the door (`hangGate`), a signpost and a chart: keep them the first things seen from the hearth. Until the land is laid, or if it cannot be fetched, the painted ring and
  the whole wall (`outside`) stand as before. The cottage's back and gables are made with the land (`closeHouse`). `scripts/tristan-land.py` (by hand, about 20 s, as Pitcairn's; its three
  arguments are the height tile, OpenStreetMap's data and a folder for previews) makes `assets/tristan`; bump `?v=` in tristan-land.js after. The heights, coast, tracks and walls are the
  survey's; of 571 houses 112 are kept, as at this size they would touch; the harbour's basin, the trees' places and the spur to the lookout were shaped by the script. Ten places (`athenaeum-tristan-places`), a
  test walks to each. The sheep are one sculpture (`sheep.mjs`, `flock` in residents.js), drawn a company at a time.
- St Helena (`st-helena.js`, the garden room x 9000, z −12000, the lawn to its north; `?room=st-helena`, `sthelena`,
  `jonathan`, `tortoise`, `longwood`, `saints`): the fourth bottle (the owner's choice, 20 November 2026: a place whose
  people would be surprised to be in the library). The lawn of Plantation House, the governor's house, on a misty
  afternoon: a small stone garden room the library has put at the lawn's edge, open to the grass on four pillars, with the
  shelves `captive` (Napoleon's exile: the library's Runciman, then `st-helena-captive`: Las Cases, Montholon's appeal,
  Maitland, Betsy Balcombe) and `callers` (the library's own Cook, Darwin and Slocum, who called), six pictures (Jonathan
  about 1886, Daniell's Governor's House of 1794, Marchand's Longwood, Thun's drawing of the Longwood buildings, Jacob's
  Ladder, the island from the ISS), brass plates (1502 and 1659, Napoleon, Rupert's Valley, the Boer prisoners), the table
  with the bottle home; the lawn with a bench (a seat), two younger tortoises and Jonathan; a painted ring (the house among
  its trees, Norfolk pines, the hills into cloud, the sea far below in the west). Two lights, the sun and the lamp. Cards
  keep to what is attested (Jonathan came from the Seychelles in 1882, full grown; "thought to be" the oldest living land
  animal, never more). The secret is Jonathan: a reader who stands still on the lawn within reach brings him over at a
  tortoise's pace (`PACE`); the first time he arrives Lawrence's Tortoises (`st-helena-jonathan`) is on the bench, found
  for good (`athenaeum-sthelena-jonathan`; `?jonathan`). Slocum slept in Plantation House's haunted west room in 1898. Over the table, between Jacob's Ladder and the island from space, hangs a drawn cutting of The Sentinel's page of letters of 3 December 2026 (Vol. 15, Issue 36), which printed the librarian's letter about the room (card `sentinel`; it names the paper, not its editor). The frame shows the letter as printed, cropped from the paper's PDF to the librarian's own letter only (`SENTINEL`, `assets/pictures/sthelena-sentinel.jpg` and `-wall.jpg`; not in `PICTURES`, which are public domain), and READ THE LETTER opens it in the picture card.
  Every quotation (`QUOTES`, `SOURCES`) is checked by a test.
  The middle of the island is there to be walked (27 December 2026, the owner's wish, after Norfolk; `st-helena-land.js`, `st-helena-land.test.cjs`): from Jamestown and
  Rupert's Bay up to Plantation House, High Knoll and St Paul's, and over by the tomb to Longwood and Deadwood, a sixth of its real size, with the rest of the island behind. The garden room moved
  for it to x 9000, z −12000, lifted to `LIFT` 91.25, by the Tortoise Corner of Plantation's paddock; north is −z. A reader arrives facing north over the lawn at a gate in its far wall (`hangGate`), with the
  signpost seen through it and a chart beside it: keep them the first things seen. Until the ground is laid, or if it cannot be fetched, the painted ring and the whole wall (`outside`) stand; the room's back and
  roof (`closeRoom`) are made with the land. `scripts/st-helena-land.py` (by hand, about 15 s; a Copernicus tile, OpenStreetMap's data, a folder for previews and the tile to the south) makes `assets/st-helena`; bump
  `?v=` in st-helena-land.js after. Coast, heights, roads, walls, the great buildings and the wind turbines are the survey's; 551 of 2,478 houses are kept, larger than life; the rows along Jamestown's streets, the houses' looks,
  the even slope under Jacob's Ladder and the cliff of the Heart Shaped Waterfall (the survey has it as a slope) are the library's. Fourteen places (`athenaeum-sthelena-places`), a test walks to each and down the Ladder. Its
  pine, flax, masonry and way of building are Norfolk's (`createNorfolkLand.parts`). For so many houses island-land.js took `simple`: those far from the reader are plain shapes, the nearest are in full (`homes` metres).
  The script paints roads from their own lines, not the four-metre squares, or footpaths vanish. Phones are given a lighter tortoise (`make.mjs tortoise 1.7`, `tortoise-light.bin.gz`): make both again after a change.
- Norfolk Island (`norfolk-island.js`, the house x 9000, z −9000, its verandah to the south; `?room=norfolk`,
  `norfolk-island`, `kingston`, `sirius`, `morayshire`): the fifth bottle, Pitcairn's sequel. A room in a stone house of
  Quality Row at Kingston on an autumn evening, its south wall a doorway between two sash windows onto a verandah (posts,
  rail, a table and a cane chair, a seat) over the lawns and pines to Slaughter Bay, its reef, and Nepean and Phillip
  Islands (a painted ring). Shelves `pitcairners` (the library's Rosalind Young, Barrow and Bligh) and `first` (`norfolk-first`:
  Hunter's journal with King's, Chaplain Johnson's address, and the library's Clarke); six pictures (Raper's loss of the
  Sirius, the convict establishment of 1848, Government House about 1855, Kingston, its beach and gaol in 1898). Two
  lights. Cards keep to what is attested (Cook 1774; King, 6 March 1788; the Sirius, 19 March 1790; the second settlement
  1825 to 1855; the Morayshire, 8 June 1856, Bounty Day; World Heritage 2010). The secret is the reef: the tide turns every
  `TIDE` seconds, and looked at while it is out the Sirius is there as Raper painted her; Tench's Complete Account
  (`norfolk-sirius`) is then on the verandah table, found for good (`athenaeum-norfolk-sirius`; `?sirius`). Every quotation
  is checked by a test.
  Made again by hand on 27 December 2026 (the owner's wish; `norfolk-verandah.test.cjs`) with island-camp.js's kit, as Pitcairn and Tristan were: grey-green plaster
  over a painted dado, twelve-paned sashes, cedar cases (`bookcase`), a plaited mat, Windsor chairs; a verandah of flags with crossed rails, as in Wilson's drawing of
  Government House; a garden wall, flax and two of the island's pines. The view is `assets/pictures/norfolk-view.jpg` at low water, and `norfolk-tide.jpg` is its bay
  again with the tide in, laid over it and faded by the tide (`TIDE_AT`); both are painted by `scripts/norfolk-view.py` (by hand, about a minute and a half), and the
  lawn out to them is `bankY`, the same line as the script's `near`: change both. The reef used to stand 24 m off, where game.js's focus never asks, so no reader could
  find the Sirius (nor did anything's `reach` count past 6.5 m, the ray's own length, until `updateFocus` was mended that day: the hall ceiling's signs too): it now stands by the rail with its shape out in the bay (`reach`), and answers only from the verandah. The ship is drawn after Raper, sails and all.
  At the shelf it is built a piece a frame (`byPieces`). The simple shapes are kept only for the older test. No lights added.
  Kingston round it is there to be walked (27 December 2026, the owner's wish, after Pitcairn and Tristan; `norfolk-land.js`, `norfolk-land.test.cjs`): from Arthur's
  Vale and Flagstaff Hill over the convicts' town to Emily Bay, Point Hunter and Bloody Bridge, at a third of its size, with the reef, the rest of the island behind and Nepean and
  Phillip Islands at sea. The house moved for it to x 9000, z −9000, lifted to `LIFT` 8, in the last plot of Quality Row; +z is the sea. `scripts/norfolk-land.py` (by hand, about 15 s; two
  Copernicus tiles, OpenStreetMap's data and a folder for previews) makes `assets/norfolk`; bump `?v=` in norfolk-land.js after. The coast, reef, tracks, walls, great buildings and the gaol's
  ruins are the survey's; ninety of its houses are kept; the trees' places inside their woods and rows, and the shapes of the houses (`HOUSES`, seven sorts), are the library's. Thirteen places
  (`athenaeum-norfolk-places`), a test walks to each. The gap in the verandah, the gate (`hangGate`) and the signpost are the first things seen: keep them so. Until the ground is laid, or if it cannot
  be fetched, the painted view, its rail across the gap (`outside`) and the old secret stand. In Kingston the town hides the reef from the house, so the Sirius is looked at from the beach
  (`aimReef`: a pane that goes with the reader) and Tench is left on the stone there. The tide moves the sea itself (`tick`). The cattle are one sculpture (`cow.mjs`, `flock`'s `kind`).
  For it island-land.js took `air` (thinner haze), `stone` and `masonry` (a wall's colour and drawing), a wall's own height (its fifth number), `earth` and `books`; without them it is as it was.
- The Faroe Islands (`faroe-islands.js`, the house x 9000, z −15000, its yard to the south; `?room=faroe`, `faroes`,
  `foroyar`, `kirkjubour`, `torshavn`, `roykstova`, `sealwoman`, `kopakonan`): the sixth bottle (a ship for steep green islands
  with cloud on their tops). The roykstova, the smoke-room of an old farmhouse at Kirkjubøur, on a light night at midsummer,
  built after Johannes Klein's photograph of 1898 (which hangs there): the turf fire on a hearth boxed in planks, the kettle
  on a wooden arm, a smoke-hole in the ceiling (no chimney), a turf roof; its door opens on a walled yard with a hjallur, a
  bench (a seat) and Merkið on its pole, and a painted ring of the fjord, Hestur and Koltur, Sandoy, the roofless cathedral of
  St Magnus and St Olaf's church. Two lights: the fire (it breathes) and the pale night. Shelves `islands` (the library's
  Nansen, for Dicuil's hermits, Verne and Markham, then `faroe-islands`: Symington's Pen and Pencil Sketches of 1862, the one
  English book of the century with the islands at length, Bisiker, and Hammershaimb's Færøsk Anthologi in Faroese,
  read from an Internet Archive scan at the National Library of the Faroe Islands' suggestion, with Kópakonan in it), `sagas` (Heimskringla, then `faroe-sagas`: Olaf
  Tryggvason, Chadwick's Faroese ballads) and `neighbours` (`faroe-neighbours`: the Orkneyinga saga, Johnston, Dixon's sea-birds).
  Six pictures (looked at): Klein's roykstova at Skipanes, milkmaids at Haraldsund and fishermen (1898), Tórshavn from the
  harbour (1898), Sophie Petersen's chain dance (about 1930), Debes's map of 1673. Cards keep to what is attested (Dicuil
  about 825; the Norse; Sigmund Brestisson and Thrand of Gata; the bishops at Kirkjubøur and the cathedral begun about 1300;
  Hammershaimb 1846; Merkið, 25 April 1940). The grind is left alone. The secret is the sea chest in the north-west corner
  with its key in the lock, after the seal woman of Mikladalur (told without quotation marks: Gutenberg has no book of it):
  opened, it is empty, a seal looks back from the fjord, and Selous's Bird Watcher in the Shetlands, with its notes on seals
  (`faroe-seal`), is left on the lid, found for good (`athenaeum-faroe-seal`; `?sealwoman`). Every quotation (`QUOTES`,
  `SOURCES`: Symington, Nansen's Dicuil, Heimskringla, Verne, Selous, Chadwick) is checked by a test. A second bottle joins it
  to the Burns Room (see Island bottles).
  Made again by hand on 27 December 2026 (the owner's wish; `faroe-roykstova.test.cjs`) with island-camp.js's kit, as Pitcairn, Tristan and Norfolk were,
  after Klein's photograph: pine boards, an earth floor, a hearth of planks on stones with its ash and peats, a toothed wooden hanger for the kettle (not an
  arm: it is a toothed hanger in the photograph), a stool from a forked bough; no ceiling, but the rafters and a smoke-hole; outside, tarred boards, a red door, a thick
  turf roof, turfed dry-stone walls, a slatted hjallur with what hangs in it. The view is `assets/pictures/faroe-view.jpg` (`scripts/faroe-view.py`, by hand, about a
  minute and a half); the infield out to it is `bankY`, the same line as the script's `near`: change both. The secret's book lies on the chest's own lid and is not shown until the lid is
  down again. At the shelf it is built a piece a frame (`byPieces`). The simple shapes are kept only for the older test. No lights added.
  The south of Streymoy round it is there to be walked (27 December 2026, the owner's wish, after St Helena; `faroe-land.js`, `faroe-land.test.cjs`): Kirkjubøur, the two old
  footpaths over the hill, the road by Velbastaður, Argir and Tórshavn, at a seventh of its size, with Hestur, Koltur, Sandoy and Nólsoy at sea. The house moved for it to x 9000, z −15000, lifted to
  `LIFT` 2.5; −z is ten degrees east of north. The gate in the yard's wall (`hangGate`), the signpost and the chart are what is seen through the door on arriving: keep them so. Until the ground is laid, or if it
  cannot be fetched, the painted ring and the whole wall (`outside`) stand; the gables and back (`closeHouse`) are made with the land. `scripts/faroe-land.py` (by hand, about 20 s; two Copernicus tiles for
  N61 and N62 with their neighbours to the west, OpenStreetMap's data and a folder for previews) makes `assets/faroe`; bump `?v=` in faroe-land.js after. The coast, heights, roads, footpaths, walls and great buildings
  are the survey's. The library's own: Kirkjubøur and old Tórshavn are drawn larger than the rest (`lens`), the farm stands two metres higher than it should, the beds of basalt are cut into the hillsides (the survey smooths
  them), 914 of 5,467 houses are kept, their colours are chosen, the cathedral's stones are laid by faroe-land.js, and Reynsmúlalág's exact spot is a guess (its card says so). Fifteen places (`athenaeum-faroe-places`), a test
  walks to each. The cathedral is not to be called never finished: research since says it was roofed and used for a time (Symington's own words may stay). The seal comes up in the real fjord (`SEAL`): keep the way from the yard to the sea clear.
  Its far houses are St Helena's (`createStHelenaLand.simple`), its churches' and sheds' way of building Norfolk's; load both first. HMS Clio, which took Skansin in 1808, is on its card.
- The Galápagos (`galapagos-island.js`, the shelter x 9000, z −18000, its beach to the north; `?room=galapagos`, `floreana`,
  `post-office-bay`, `encantadas`, `beagle`, `barrel`): the seventh bottle, the first on the shelf's lower tier (the owner's
  wish, 28 November 2026). Post Office Bay on Floreana (Darwin's Charles Island) at dusk: a shelter of driftwood planks on
  whale-ship timbers, open to the sea, with three shelves (`beagle` on the west wall: the library's Voyage and Journal of
  Researches, then `galapagos-beagle`: FitzRoy's Narrative vol. 2, the Beagle's Zoology, Gould's birds and Bell's reptiles;
  `whalers` on the east: Moby-Dick, then Chase's Essex; `taught` on the north: the Origin and Wallace's Island Life), and on
  the north wall FitzRoy's Admiralty chart (1841), the four finch heads after Gould (the 1845 Journal's figure, not a
  Zoology plate), Cassell's tortoises (1878) and a map of 1794, Galapagos or Inchanted Islands (all looked at). The table
  has the lantern and the bottle home; a sea chest and a driftwood bench on the beach are seats. On the sand among the
  lava: the post-office barrel on its post, a giant tortoise, three prickly pears, a sea lion asleep, marine iguanas on the
  rocks (two InstancedMeshes, picked by a clear box); a painted ring of the bay at sunset with islets and a whale-ship at
  anchor. Two lights, the sun and the lantern. Cards keep to what is attested (the Beagle there 15 September to 20 October
  1835; Darwin ashore on Chatham, Charles, Albemarle and James; Gould saw the finches were distinct species, in 1837, and
  the Origin does not mention them; Ecuador's since 1832, World Heritage since 1978; the barrel's tradition told without
  quotation). Every quotation (`QUOTES`, `SOURCES`: Darwin's Voyage pg944, Melville's Encantadas in The Piazza Tales
  pg15859, Chase's Essex pg61931, which took "three hundred turtle" and then sixty more at Charles Island) is checked by
  a test. The secret is the barrel: looked in, letters for all over the world and, with no address, Melville's Piazza
  Tales (`galapagos-encantadas`) left on its lid, found for good (`athenaeum-galapagos-barrel`; `?barrel`); Melville was
  among the islands on the whaler Acushnet in 1841. A second bottle joins it to the Naturalist's Cabinet (Island
  bottles). Not on Gutenberg: Porter's Journal of a Cruise, Beebe's Galápagos: World's End, Colnett; Bullen's Cruise of
  the Cachalot did not resolve.
  Floreana round it is there to be walked (27 December 2026, the owner's wish, after the Faroes; `galapagos-land.js`, `galapagos-land.test.cjs`): Post Office Bay, the old trail
  up through the dry wood to Cerro Allieri, Cerro Pajas and Asilo de la Paz, the road down to Puerto Velasco Ibarra and La Lobería, and the shore to Punta Cormorant, at a ninth of its size.
  The shelter moved for it to x 9000, z −18000, lifted to `LIFT` .25. The bay faces north: +z is north and the sea, +x is west, so the sun and the old painted view are turned to match (its beach is not black: Black
  Beach is at the village). The shelter opens on the sea, so the way out is a gate on the beach to the right (`GATE`, `hangGate`), with the signpost seen through it and a chart beside it: the reader arrives looking
  at them, keep it so. Until the ground is laid, or if it cannot be fetched, the painted ring (`outside`) stands. Beyond 135 m the shelter and its animals are not drawn (`minding`): they are heavier than the island.
  `scripts/galapagos-land.py` (by hand, about 10 s; a Copernicus tile, OpenStreetMap's data and a folder for previews) makes `assets/galapagos`; bump `?v=` in galapagos-land.js after. The coast, heights, road, trails
  and houses are the survey's. The library's own: the bay, the village and the spring are drawn larger (`lens`), 117 of 242 houses are kept, the path along the shore to Punta Cormorant (in life one goes by boat; its card
  says so), the hill at the Baroness's lookout is raised, and what the Norwegians left is drawn. Fifteen places (`athenaeum-galapagos-places`), a test walks to each. Keep the Baroness's card gentle: nobody knows what
  happened. Quotations are FitzRoy's, Darwin's and Melville's. For it island-land.js took `wash` (no foam over the shallows) and `above`/`below` (which heights an undergrowth keeps to); without them it is as it was.
- Tahiti (`tahiti-island.js`, the fare x 2600, z 2700, its beach to the south; `?room=tahiti`, `otaheite`, `matavai`,
  `point-venus`, `venus`, `transit`): the eighth bottle, the second on the lower tier (11 December 2026, the owner's wish).
  Matavai Bay at sunset: a fare of plaited walls under thatch, open to the south, with four shelves (`ancient` on the west
  wall: Teuira Henry's Ancient Tahiti and Ellis's Polynesian Researches, from Internet Archive scans; `ships` on the north:
  the library's Cook journal, Bligh's Voyage and his Log, then Banks and the Duff's Missionary Voyage; `writers` on the east:
  Omoo, Loti, La Farge, Brooke, London, Gordon Cumming, Calderon, after the library's O'Brien; `francais`, in French:
  Bougainville, Loti, Gauguin's Noa Noa, Segalen) in `data/new-books.js` (`tahiti-*`), and on the walls Hodges's Point Venus
  and Matavai Bay (1773) and his war galleys (1776), Tupaia's chart (the British Library's copy), and two Gauguins of 1891,
  I raro te oviri (Commons files it as Paul Gauguin 070.jpg, misnamed Tahitian Women on the Beach) and the Met's Ia Orana
  Maria (bare figures are fine: the owner's word). On the black sand: a telescope on a tripod with a
  camp table and the transit plate, a breadfruit tree, palms, an outrigger canoe, tiare, a driftwood bench (a seat); a
  painted ring of the bay with Moorea under the sun. Two lights, the sun and the lamp. Cards keep to what is attested
  (Wallis's Dolphin 1767, Bougainville 1768, Cook's transit on 3 June 1769, Tupaia, the Bounty's breadfruit, the Duff 1797)
  and never call the island a paradise. Every quotation (`QUOTES`: Cook's journal pg8106, Bligh's Voyage pg15411) is checked
  by a test. The secret is the telescope: looked through, Venus crosses the sun as on 3 June 1769, and Bougainville's
  Voyage Round the World (`tahiti-venus`) is left on the camp table, found for good (`athenaeum-tahiti-venus`; `?venus`).
  A table bottle joins it to Pitcairn (Island bottles): the Bounty sailed from one to the other.
  Made again by hand on 27 December 2026 (the owner's wish; `tahiti-beach.test.cjs`) with island-camp.js's kit, as the Galápagos and the Faroes were: a fare of
  round posts, plaited walls and a pandanus roof with mats on its floor, a breadfruit with cut leaves, palms, a carved va'a, tiare, a brass telescope. The view is
  `assets/pictures/tahiti-view.jpg` (`scripts/tahiti-view.py`, by hand, about three and a half minutes), with Hodges's evening of 1773 in mind; the sea laid flat out to the
  ring carries the same picture as seen from the middle of the beach, and its sun stands where `SUN` says: change `SUN`, `EYE`, `HORIZON` or the sea's height in both. The
  telescope now shows its own glass (`eyepiece`): the sun filling it and Venus crossing, hung before whatever is looking (`onBeforeRender`), so a headset sees it too. At the shelf it is
  built a piece a frame (`byPieces`). The simple shapes are kept only for the older test. No lights added.
  Its sounds (`room-ambience.js`): the lagoon, the reef across the bay (Pitcairn's surf recording, low-passed), the palms,
  birds, a house gecko's chucks (synthesised, `gecko`), and now and then Ute, a Tahitian song from a Mareva record of 1950
  (public domain on Commons, `tahiti-ute.ogg`), far off along the shore. Commons has no usable reef, palm or island birds.
- The Library of Celsus (`celsus-room.js`; the court x 2500, z 9, the hall x 2500, z −6, the vault under its apse;
  `?room=celsus`, `ephesus`, `library-of-celsus`): the library at Ephesus, through a plain marble door in the Long
  Corridor's fifth east bay (`corridor.celsusDoor`); its way out is THE LONG CORRIDOR. The reader arrives in the court
  before the two-storey front at dusk, the sun low in the west (a painted sky dome and one warm light; the owner's
  choice of dusk over the Aegean noon, 15 November 2026). The front is a screen wall on z=0 with three doorways, and it
  is solid everywhere else: `inDoorway` and the thresholds through its own metre of thickness are the only way between
  the court and the hall, and the three steps are climbed in the doorways. Four statues stand in its lower niches —
  Sophia, Episteme, Ennoia and Arete — and they are the room's catalogue: each has a case in the hall under her name
  cut in Greek (Sophia west, Episteme east, Ennoia and Arete either side of the apse), stocked from the library's own
  classical books (`GROUPS`, plus the shelves `celsus-*` in `data/new-books.js`). Every number must be one that is
  always loaded, from game.js's core list or `data/new-books.js`: the Latin Reading Room's Boethius, Tacitus and Ovid
  are in `data/new-books-wing.js`, fetched only near the International Wing, and came up empty here until a test
  caught it. The hall's upper niches hold the scrolls (InstancedMeshes, out of reach, with coloured tags); its walls are double, as they
  were, to keep the damp off. Dressed (16 November 2026, to be more interesting to look at): fluted columns with
  acanthus capitals, Celsus's name on the lintel, a garland frieze, triangular pediments, draped statues (`figure`, a
  lathe) standing between each pair of columns as at Ephesus; in the court, paving, ashlar walls, cypresses, two torches
  and a marble bench; in the hall, opus sectile, coloured marble panelling, a coffered ceiling, pilasters, framed
  niches lined with timber (`boxes`, one InstancedMesh a material), a candelabrum for the lamp and a reading table with an
  open roll. The bench and the table's two benches are seats. Flames are drawn and flicker (`flames`); no light was added. Only the front ever survived at Ephesus, so the hall is a reconstruction and its card and
  the arrival notice both say so; the statues there are copies too (the originals are in Vienna). The secret is the
  vault: the hall floor is laid in four pieces round a real opening east of the apse, a stair of twelve goes down, and
  reading the inscription on Celsus's sarcophagus leaves the library's Meditations on the lid, found for good
  (`athenaeum-celsus-crypt`; `?crypt`). Colliders carry the floor they stand on (`block(...,'vault')`), because they
  are flat and Arete's case fenced off the sarcophagus beneath it until they did. Two lights, the sun and the apse's
  bronze lamp. Three ambiences: `celsus-court`, `celsus-hall`, `celsus-crypt`. Cards keep to what is attested (the
  consulship of 92, twelve thousand scrolls, the anastylosis of 1970–78): no stories about Goths or Alexandria.
- The House of Wisdom (`house-of-wisdom.js`, x 4600, z −300, 16 m by 12 m; `?room=house-of-wisdom`, `bayt-al-hikma`,
  `baghdad`, `arabic`, `mashrabiya`, `euclid`, `khwarizmi`; 6 December 2026, the owner's wish for an Arabic room that is
  not just another door): Baghdad about 830, at night, where the Greek books were put into Arabic. The way in is a
  carved screen, a mashrabiya, at the far end of the Long Corridor: straight ahead through the arch, against the middle
  of the north branch's north wall (`SCREEN`, from the corridor's `wisdomScreen`; the bays either side stay plain wall
  behind its tiles and the pilaster between them is gone, `behindScreen`), lamplit from behind (a painted hall seen
  through the lattice, no light), on a panel of zellige, with بيت الحكمة · بغداد across its head and a plate on its left
  leaf; it glows at the end of the corridor from its door, 24 m away, and the corridor's welcome points to it. It was a
  great astrolabe in the court at Ephesus until the owner found that too easy to miss (6 December 2026): don't put it
  back. Its two leaves fold back towards the reader (`openScreen`, `open`/`want`, animated in `update`; its parts carry
  userData, so the static batcher leaves them alone), the light comes through, and the reader is in Baghdad; hung in the
  scene at startup and kept. The way back is the same screen from the other side, in the west wall (`BACK`, THE LONG
  CORRIDOR, towards the Grand Hall, the corridor's lamplight through it), right behind where the reader arrives; the arrival notice says so. Inside: a floor of eight-pointed
  stars, a painted ceiling, brass lanterns (one InstancedMesh, two lights), a band reading بيت الحكمة · بغداد, an arcade
  of pointed arches on the Tigris by night (painted: the far bank, palms, a bridge of boats; no light), paper drying on
  cords (InstancedMesh), an armillary sphere, and four translators' places down the middle (rug, cushion that is a
  seat, low desk, the Greek on a stand and the Arabic beside it: Galen, Ptolemy, Aristotle, Euclid; only titles are
  legible on the others, never invented writing). Shelves: `wisdom-arabic` (north wall, books in Arabic from Arabic
  Wikisource, `ws:` with `ar` in `WIKISOURCE_LANGUAGES` and `ROOM_LANGUAGES`; authors written `الجاحظ (al-Jahiz)`),
  `wisdom-translated` (west), `wisdom-history` and `wisdom-mahjar` (east: Gibran and Rihani in English). Arabic books
  read right to left: game.js's `setReaderText` sets `dir` and puts the first page on the right where two are shown;
  `read.html` sets `dir="rtl"`; book pages keep Arabic letters in their names. Notes are in English. The secret is the
  fourth desk, left in the middle of a word: TAKE UP THE PEN finishes Euclid's first three definitions (`EUCLID`: the
  Greek as Heiberg edited it; the Arabic the library's own rendering, and its card says so) and leaves
  Cornelius Van Dyck's Arabic Euclid (`wisdom-euclid`, كتاب في الأصول الهندسية from Arabic Wikisource; Gutenberg's
  Euclids, Casey's and Archibald's Divisions of Figures, have no plain text to bundle) on the desk, found for good
  (`athenaeum-wisdom-euclid`; `?euclid`). Cards keep to what is attested and admit that historians differ over what
  the House of Wisdom was; no "Tigris black with ink". Not on Gutenberg or not matched: Kalila in English, the
  Muʿallaqāt in English, Ibn Battuta; on Arabic Wikisource the Muqaddima's front page is only a contents (try its
  parts), and دمعة وابتسامة has a dated page name (`دمعة وابتسامة (1914)`).
- The Gastronomic Athenaeum (`food-history-wing.js`, hall x −780, z −420; `?room=food-history`, `food`, `gastronomy`)
  is through a walnut door, its name gilded on the glass, in the second bay of the Long Corridor's west wall
  (`corridor.foodDoor`; until 14 November 2026 it was squeezed onto the Grand Hall's west wall between the
  Horologist's round door and the Kipling bookcase); its way out is THE LONG CORRIDOR: a hall with the Historical
  Cookbook Gallery (north), the Preservation Vault (west) and the Global Spice Exchange (east), from the shelves
  `food-cookbooks`, `food-preservation` and `food-spices` in `data/new-books.js` (never numbers typed into the room;
  every number is checked in `docs/food-history-catalogue.md`: four first used there named other books). A planked
  door at the west end of the hall's north wall (`KITCHEN_DOOR`) leads to the Ancient Kitchen (x −780, z −462;
  `?room=kitchen`, `ancient-kitchen`, `apicius`): a Roman kitchen of the first century AD west of a stone arch (raised
  masonry hearth, lararium, amphorae with garum, mortarium, Pompeian bread, the courtyard through a doorway) and an
  English one of about 1400 east of it (great fireplace with a cauldron on a crane, trestle table with trenchers, churn,
  barrels, herbs drying on a beam as one InstancedMesh, the spice chest), shelf `food-kitchen`. Two lights, the oil lamp
  and the fire, flickering only while the reader is near. The secret is the dormouse jar (glirarium): lifting its lid
  wakes a dormouse and leaves Trimalchio's dinner from the Satyricon (`food-dormouse`) on the stool, found for good
  (`athenaeum-food-dormouse`; `?dormouse`). Clio may be found asleep before the kitchen fire. A green baize door at the
  east end of the hall's north wall (`BAIZE_DOOR`) goes down the back stairs to the kitchen below stairs (x −780,
  z −492; `?room=victorian-kitchen`, `below-stairs`, `beeton`), a London basement kitchen of about 1860: the range in its
  chimney breast, the dresser of willow plates (one InstancedMesh), the copper, the scrubbed table with scales and a
  raised pie, the scullery through a doorway, the area window with railings and feet going by, the Windsor chair and
  the board of servants' bells (`BELLS`); its books are the shelf `food-victorian`. A green door under the room's sign, by
  the foot of the back stairs (`BELOW_EXIT`), goes up through the baize door to the hall, so the dining room is not the only way out. Its back stairs (`STAIR`) are
  walked: the steps are the floor there (`floorAt`), `allowed` refuses a change of floor of more than about two steps
  (game.js eases the reader's height, so a climber trails a step), and at the top the reader goes on into the dining room. Two lights, the gas and the range. The secret: the bell labelled THE LIBRARY rings (game.js's `pianoTone`,
  passed as `tone`) soon after the reader comes down and every minute or so after; answered while it still swings, the
  dumbwaiter by the dresser brings down a tray with Fanny and the Servant Problem (`food-bells`), found for good
  (`athenaeum-food-library-bell`; `?bell`). The kitchen's back stairs climb to the dining room it serves (x −780, z −522;
  `?room=victorian-dining`, `dining-room`, `timmins`): red flock walls, a mahogany table laid for eight à la russe
  (plates, glasses and silver as three InstancedMeshes; an epergne and two candelabra), eight chairs that are the
  library's seats (`registerSeat`, each opening one of the shelf `food-dining`), the sideboard, the marble chimneypiece
  with a looking-glass, the gasolier, and a menu card at the head of the table showing this month's dinner for eight
  from Beeton (`MENUS`, checked line by line against pg10136 by a test). A papered jib door in the east wall goes back
  down to the kitchen; the double doors in the south wall go out to the hall. Two lights, the gasolier and the fire.
  The secret: pull the bell-pull by the chimneypiece, the DINING ROOM bell rings below, and a few seconds later the
  dumbwaiter comes up with a covered dish and A Little Dinner at Timmins's (`food-dinner`), found for good
  (`athenaeum-food-timmins`; `?timmins`). The brief's other rooms
  are not built: add them one at a time, each with its own shelf, and keep to cards that say only what the books and
  sound history support (the spices-hid-rotten-meat story is a myth; a test keeps it off the cards).
- The Room of Chance (`chance-room.js`, x 500, z 60, clear of the Moon at x 340, z 30) is behind a portrait on four boards
  in the Restricted Catalogue, against its south wall west of the case of ciphers (x 39.95, facing north; moved there
  from the east wing's east wall on 20 December 2026, the owner's wish: that wall was crowded) (`?room=chance`): forty-two books shuffled afresh on each visit, a table, and a plaque, NO ORDER GOVERNS THESE SHELVES.
  Its way in (24 December 2026, the owner's wish: a small brown picture, easily passed by): a tall case, A SITTER DRAWN BY
  LOT, with a portrait whose crown, eyes, mouth and collar are on separate boards, each cut from one of eight real old
  paintings (`SITTERS`, `chance-*` in `scripts/fetch-maps.mjs`; `assets/pictures/chance-sitters.jpg` is the sheet made from
  them by hand, eyes and mouths level at 38% and 55% of each 512 by 672 tile, two mirrored). A board turns by itself now
  and then while a reader is near (never with less motion); the brass handle turns all four, and by the seventh turn at
  the latest all agree, when LOOK CLOSELY opens the whole painting. The picture is the door: the leaf swings out on a
  painted, lamplit passage. No lights. Real paintings, not drawn faces: keep it so. One sitter may be known, so nothing says they all are nameless.
- The Uncatalogued (`uncatalogued-room.js`, x 1400, z −250) is behind a plain planked door marked UNCATALOGUED in the west
  wall of the staff Sorting Room (`after-dark-expansion.js`, x −180, z −24; the door at x −193.72, z −26.4, between the
  service shelves and the hand truck; `?room=uncatalogued`, `estate`, `heaps`, `piles`, `unsorted`): a house's library
  delivered this evening, not yet sorted. Books in leaning towers, drifts across the boards, four tea chests (one
  tipped on its side and spilled, one stacked on despite its stencil), an armchair under a dust sheet (a seat), a
  trestle table with the day book, and five empty cases with pencilled cards (`KINDS`: POETRY & PLAYS, NOVELS,
  CHILDREN'S BOOKS, LIVES & LETTERS, PHILOSOPHY & SCIENCE). Among the heaps is a lot of twenty of the library's own
  books, four of each kind, drawn afresh each time the room is built. A reader carries one to a case: game.js's
  carrying wrapper asks `accepts` (a wrong case says so; the second time it names the kind) and `placeSelected` lets a
  target with a `place` function stand the book in it. A whole lot sorted brightens the lamp and is counted for good
  (`athenaeum-uncatalogued-lots`, on the day book). Taking a book off a tower makes it settle. The heaps are two
  InstancedMeshes (covers with instance colours, and a pages block that shows at head, tail and fore-edge); one lamp.
  A book listed in `KINDS` must be in the core list in game.js and plainly of its kind.
- The Wandering Door (`wandering-door.js`, x 6, z −24.5, facing east) stands on its own, in no wall, at the north end of
  the Grand Hall behind the long bookcase (`?room=wandering-door`, `elsewhere`): ELSEWHERE gilded on its glass. Opened
  from the front, it shows the kit's lamplit passage and sends the reader into a room chosen at random through
  `roomLink` (never the last one twice running, `athenaeum-wandering-door-last`; seven times in ten a room not yet in the
  journal). Its list in game.js is rooms behind ordinary doors only (theme rooms, reading rooms, the International Wing):
  not the rooms reached by carpet, balloon, boat, rocket, the globe, the model Nautilus or the window, nor the secret ones
  (a test checks). The way back is the room's own door. From behind, or with a book in hand, it stays shut.
- The Children's Attic (`curious-doors.js`, x −240, z 60) is behind the small painted NURSERY door in the Grand Hall's
  east wall (x 18.72, z −13.5; knock first), one of the four curious doors (`?room=attic`, `nursery`, `childrens-attic`,
  `slide`; `curious-attic` in `roomLink`). Its books are `room:'attic'` in
  `data/curious-rooms-books.js`: the ledge over the window seat, and with `shelf:'case'` the painted nursery bookcase on
  the west wall (picture books and rhymes on the top tier, stories to grow into below; split evenly between the tiers).
  A curious room's book is looked up by id (`roomBooks`), so a book the library already shelves elsewhere shows that
  copy. Their texts are `texts/pg<id>.txt` or `texts/bundled-gzip`. Against the east wall a painted slide (`SLIDE`):
  its steps and chute are the floor there (`slideHeight`), `allowed` takes the steps one at a time, and at the top the
  slide carries the reader down the chute to the cushion.
  Every attic copy wears a drawn picture cover (`atticCoverArt`, a scene per book id, no files; `pictureCover` keeps
  game.js's real-cover swap off them): a new attic book needs its own `case`. Marmalade, the attic's ginger kitten
  (`attic` in curious-doors.js, ticked only while the reader is in the attic), pads between `SPOTS`, naps in her basket
  every fifth stop (purring softly when a reader comes near), runs to the tin of treats (`attic-treats`, three in five
  minutes), chases the ball of yarn (`attic-yarn`) and purrs when stroked (game.js's `purr`, passed in). `?debug` exposes
  `__athenaeum.curiousDoors`.
  Its toys (`attic-toy`, `attic.play`), each in open floor clear of the kitten's `SPOTS`, the yarn and the way in (a test
  checks): a teddy bear on the window seat (it growls), a jack-in-the-box, a humming top, a drum, ninepins with a ball
  (they go down and stand up again) and a Noah's ark, beside the rocking horse, blocks, doll's house, train and slide.
- The Station Subway (`station-subway.js`) is the plain way to the night trains: in the Grand Hall's east aisle (x 12.6–15.4, z −21 to −14.5, clear of the Wandering Door's forecourt), steps go down through the floor under an
  iron arch with two lamps, signed TO THE TRAINS. The well is really sunk: its tiles and steps are drawn first (`renderOrder`
  −2), then a lid at floor level that writes depth only (−1), so the parquet is not drawn over the opening; railings on
  three sides are colliders; readers walk down the first steps (to about −0.9 m, above the basement's reach) and are taken
  on into the subway (GO DOWN does the same). That (x 1260, z −640 to −600, built
  on entry, freed 25 s after, one lamp of its own) is white-tiled under a vault: a stair down from the way out, posters for
  the line's stops and two of its books (The Railway Children, Mugby Junction; every card says only what is so), a
  departure board, a ticket machine, and gates that use the railway's own entrance to the Library Platform. A WAY OUT arch
  on the platform's south wall (hung in the platform's group once the railway is built) leads back. The long way beyond
  the Repository stays. Footsteps in the subway are stone; on the platforms and in the train they are the library's
  ordinary ones (`footstepSurface` gives the railway no surface of its own, at the owner's wish). `?room=subway` (`station`, `trains`, `railway`, `night-train`).
- The night railway's stops (`railway-stops.js`, `railway-stops.test.cjs`, 22 December 2026, the owner's wish: they were
  dull, and the waiting train was hard to find). night-train.js still builds the floors, trains, doors, books, lamps and
  conductors; `createRailwayStops` dresses each stop as the railway is built (each part belongs to its platform's group, so
  only the reader's stop is drawn; `update` runs only the reader's zone). Every platform has a painted sky and country all
  round (`backdrop`, radius 40) in place of blank walls. The train: its door stands on the runner at z −20, opposite the
  reading room's door, open and lit, under a lit board, with light on the platform and steam; coming out of a reading room
  the reader is put at its door facing the train (`move(cx+8.6,-20,Math.PI/2)`; keep it so). The train's windows are lit
  (`litWindow`: brass panels used to stand in front of them). The Signal House: hills, a viaduct, a signal box, three
  levers that work three signals; all three off, and the night mail crosses the viaduct. Tidebound Quay: a pier in the sea,
  a harbour office, a boat, a lighthouse, and the tide clock, which sends the sea out (`TIDE`) and shows the old station
  with its lamps lit, for about half a minute. The unmarked stop: drifting fog, a sign that tries on names (`NAMES`),
  figures who fade as the reader comes near, a clock with no hands. The depot: a wall of glass on its own train
  (`exteriorTrain(depot,260,false,true)`), racks of parcels, and a chute whose bell brings a parcel with a book from the
  open shelves (`parcelBook` in game.js: never a hidden one). Benches facing the train are seats. No lights added.
- The Railway Room (`railway-room.js`, x 3900, z −300, 12 m by 9 m; `?room=railway-room`, `railways`, `railway-books`,
  `waiting-room`, `signalman`; 5 December 2026, the owner's wish, for railway societies): the waiting room of a country
  junction on a winter night, through a green glazed door marked WAITING ROOM, under a double-faced enamel sign on a
  bracket, in the Station Subway's east wall (x 1261.8, z −614, between the ticket machine and the Collections Depot
  poster). The door is hung in the subway's group (`stationSubway.root`) whenever the subway is built, so it goes when
  the subway is freed; the way out is THE STATION SUBWAY, `onward` towards the Grand Hall, and `leave` builds the subway
  first. Inside: green matchboard and cream paint, a coal fire (its glow flickers), a station clock keeping the reader's
  time, the Rocket under glass, a table with a Bradshaw and an Edmondson ticket, posters of Rainhill (1829) and the Dublin
  and Kingstown (1834), a noticeboard for the railway societies (the Talyllyn, built 1865, saved by volunteers in 1951),
  a single-needle telegraph instrument with its bell, a window on a deep cutting with a tunnel and a red light, two
  slatted benches (seats), one gas lamp (the room's one light). Shelves `railway-stories` either side of the fire (after
  the library's own Railway Children, Mugby Junction, Across the Plains, The Iron Horse, The Man in Lower Ten, The Day's
  Work, The Octopus, Claudius Bombarnac and Round the Fire Stories, `OWN`), `railway-lines` on the west wall and
  `railway-engineers` either side of the door, in `data/new-books.js`. The secret is the Signal-Man's: now and then the
  bell on the instrument quivers and makes no sound; looking out of the window while it does (or within 10 s) shows a
  figure by the red light, the left arm across the face and the right arm waving, with his cries, and then Dickens's
  Three Ghost Stories (`railway-signalman`) is on the bench under the window, found for good (`athenaeum-railway-signalman`;
  `?signalman`). Every word given to the Signal-Man (`QUOTES`) is checked against `texts/pg27924.txt` by a test, and
  every “quotation” on a card must be one of them. Cards keep to what is well attested.
- The Picture Palace (`cinema-room.js`, x 4200, z 300, 14 m by 22 m, walls 8 m; `?room=cinema`, `picture-palace`,
  `picture-house`, `films`, `film`, `movies`, `silent-films`; 19 December 2026, the owner's wish): a cinema of about 1925
  for the silent films on Wikimedia Commons, through a red door in the Long Corridor's west sixth bay (`corridor.cinemaDoor`;
  the bay's works were cleared), under a canopy, THE PICTURE PALACE · NOW SHOWING, ringed with drawn bulbs that chase
  (instance colours, no light) while the reader is within 14 m, with a poster either side (Méliès's Moon, Edison's
  Frankenstein). Inside: red flock between gilt pilasters, a stage with a proscenium and velvet curtains drawn back, the
  screen, a gilt box on each side wall above the side aisles, eight rows of seven plush seats either side of the middle aisle (the aisles widened on 19 December 2026, the owner's wish: 2.1 m in the middle, 1.75 m at the sides; a test walks each)
  (each row one InstancedMesh of a unit box and one of the library's seats; the blocks are solid, so readers keep to the
  aisles). The seats are for watching (19 December 2026, the owner's wish): SIT & WATCH (`watch`, `eyeFor`, `onSit` on
  the seat; game.js's `sitToWatch`) sits the reader in the seat they look at, facing the screen, with no book, and starts
  a film if none is running; walking, or E on anything but the screen, programme, projector or pianola, stands them up.
  A reader carrying a book can still sit and read it. The screen is `quiet`: looking at it shows only its key, which
  fades after 1.8 s, so nothing is written over the picture (game.js's focus honours `quiet` for any object), a pianola in the pit, the projection box at the back (its door in its
  south side, a passage behind it), the beam (a four-sided additive pyramid from the lens to the screen with dust in it;
  it shows only while a film runs), a box office by the door, the programme board on the east wall, posters for the films
  made from books (each card opens the book, game.js's `openLinkCard` and `openBookAt`), and two shelves: FROM THE BOOK on
  the south wall (`OWN`, the books the films came from) and ON THE PICTURES on the west wall (`cinema-books`: Münsterberg,
  Talbot, Esenwein and Leeds, Horstmann and Tousley). Two lights: the house lamp and the screen's spill, which flickers
  while a film runs. The films (`FILMS`, in order of year: the Lumières' train, Scrooge 1901, five Méliès, Hepworth's Alice, the Edison
  Carol and Frankenstein, Gertie, the 1916 Twenty Thousand Leagues, Caligari, Barrymore's Jekyll, Chaney's Hunchback, the
  1924 Peter Pan, The Lost World and Dovzhenko's Zvenyhora; and, added 19 December 2026 at the owner's wish, Méliès's
  Cendrillon, The Great Train Robbery, Funny Faces, Selig's Oz, L'Inferno, Snow White 1916, Edison's Kidnapped, the 1920
  Mohicans, Sherlock Jr. and Watson and Webber's Usher; twenty-seven in all. The board runs in two columns once there are
  more than sixteen, between its pilasters, with `short` titles; the posters, eight frames for the nineteen films from
  books, change every night; FROM THE BOOK is three rows of `OWN`, a book for each such film; `noMov` marks a film with no
  QuickTime copy on Commons) were found with the Catalogue lookup's `film? <words>` line,
  which lists Commons's videos with their licences and transcodes. They stream from upload.wikimedia.org as the reader
  watches, never kept in the repository: Commons's 480p VP9 transcode (`hash` is the file's MD5 folder), or the file
  itself for small ones (`original`), with the 360p QuickTime copy as a second source; muted (they are silent). The video
  becomes a VideoTexture only after a frame can be drawn (`canDraw`, which catches a refused cross-origin load), is
  paused while the reader is out of the room, and is let go when it is freed; a film that cannot be played shows THE FILM
  HAS JAMMED on the screen. Looking at a line of the programme shows that film; the screen and the projector stop and
  start it; a short ends with THE END and the next comes on. In the Christmas season the programme starts with Scrooge.
  The pianola plays the library's own music to each film's mood (`MOODS`: bright, tender, eerie; a bar at a time on
  `pianoTone`, only while a film runs and the reader is in); looking at it stops and starts it. The secret: on the rack
  in the projection box, a can marked LOST; threaded, the screen goes white and shows what is known of London After
  Midnight (1927, Browning, Chaney; no print is known to survive, the last believed lost in the MGM vault fire of 1965),
  and Lindsay's The Art of the Moving Picture (`cinema-lost`) is left on the rewind bench, found for good
  (`athenaeum-cinema-lost`; `?lostfilm`). Cards say only what is well attested and quote nobody. The notice board in the
  hall gives tonight's programme (`lived-in.js`, `pictures`, in place of the found glasses). Looked at in a browser with a
  stand-in reel (19 December 2026); Commons itself could not be reached from the session.
- The Fighting School (`combat-room.js`, `combat-room.test.cjs`, x 4900, z 300; `?room=combat`, `fighting-school`, `armour`,
  `messer`; 25 December 2026, the owner's wish: medieval combat): a fencing master's hall of about 1480, in the second bay of the
  south wall of the Long Corridor's north branch (`combatDoor`), under a banner; a suit of armour just inside the arch
  (`combatPost`) holds a board, second door on the left. Five lessons (`LESSONS`), a pennon for each: two limewood scholars who show
  Lecküchner's four guards and a parry (`GUARDS`, `POSES`), a harness put on in the old order, a balance that says what a sword
  weighs, a quintain (strike, then DUCK), a bow at the window. Five helmets to look out of (`HELMETS`). After all five the cloth
  comes off a barber's basin and Tirant lo Blanc (378) is there, for good (`athenaeum-combat-lessons`; `?tirant`). On the stand, a
  fine book: Lecküchner's Art of the Messer (`messer-book.js`, Heidelberg Cpg 430, 1478, `assets/fight`, with its whole scan); the
  owner sent a modern translation, which is in copyright, so only the manuscript is used, and what is quoted was read off it. Six
  leaves of Talhoffer (1467, `assets/talhoffer`) on the south wall. Shelves `combat-arms`, `-sword`, `-chronicles`, `-tales`.
  Its figures were made again on 26 December 2026 (the owner's wish: they were tubes and balls, and looked like toys) in
  `combat-figures.js`: a German harness of about 1480 in eight pieces (`harness`), the armourer's dummy under it (`dummy`) and
  two scholars carved in limewood (`scholar`, moved by combat-room.js), surfaces bent out of a grid with the colour and the dark
  of the seams in the vertices. Keep them so: no plain tubes, no egg heads, no drawn eyes or mouths. A piece is made the first time it goes on, and
  the suit in the corridor (`HOLD`) a piece a frame when a reader first comes in; `bare` is the same steel for the helmets on the bench.
- The Alchemist's Laboratory (`alchemist-room.js`, `alchemist-room.test.cjs`, x 5200, z 300; `?room=alchemy`, `alchemist`,
  `splendor-solis`, `ripley-scroll`; 25 December 2026, the owner's wish): a workshop of about 1600, in the third bay of the same
  wall (`alchemistDoor`), under a lunette of the sun and moon and a gilt flask on a bracket. Five things to do (`WORKS`), and a roundel
  over the furnace turns gold for each: the great work, seven stages (`STAGES`, after the regimens in Muir's Story of Alchemy)
  asked for in code on a recipe and done with a ring, a bellows or a sand-glass (the wrong one, and it goes back to the crow; what
  comes out is the ring that went in); a still marked PLEASE DO NOT LIGHT; a silver tree in a jar; a letter to a wife with its metals
  in signs, read from seven drawers (`METALS`, `LETTER`: the library's own); and the Ripley Scroll on rollers (`STOPS`). Then three
  knocks, and Helvetius's stranger has left his ivory box and The Golden Calf (14641), for good (`athenaeum-alchemy-works`; `?calf`).
  On the stand, Splendor Solis (`splendor-book.js`, `assets/splendor`): the 22 paintings of the British Library's copy of 1582
  (Harley 3469; the Berlin copy's photographs on Commons are harsh and incomplete), each facing a drawn page. Wright, Teniers and
  Bruegel on the south wall (`alchemy-*` in `scripts/fetch-maps.mjs`). Shelves `alchemy-old`, `-history`, `-tales`, `-calf`. Keep it
  dusky: it was first built too bright. Both rooms have two lights, and are furnished with late-rooms.js's workshop, whose `SETS`
  take each module's `QUOTES`, `CARDS` and `makers`; keys must be unique across all of them. Every quotation is checked.
- The Dinosaur Gallery (`dinosaur-room.js`, `dinosaur-room.test.cjs`, hall x 4600, z 300, inside the Iguanodon x 4600, z 345;
  `?room=dinosaur`, `dinosaurs`, `iguanodon`, `fossils`, `mary-anning`, `crystal-palace`; 24 December 2026, the owner's wish: the
  dinosaurs as the nineteenth and early twentieth centuries knew them): a museum hall of about 1905 after closing, through a
  terracotta doorway with a skull looking out over it, in the sixth bay of the north wall of the Long Corridor's north branch
  (`corridor.dinosaurDoor`; the trestles that stood before it went to the south wall). The same animal stands in it twice:
  the Crystal Palace's Iguanodon of 1854 and the skeleton of Bernissart as mounted in 1882. Three mistakes can be put right
  (`puts`, `act`): the horn goes from the nose to the thumb, Cope's Elasmosaurus gets its head off its tail, and an
  ichthyosaur is chipped out of a block from Lyme (five blows) under Mary Anning's portrait. Then lamplight shows round a plate
  in the 1854 beast's side, and CLIMB IN leads to the dinner of 31 December 1853, laid in the mould like a wide open boot, with
  Owen's guide (62414, shelf `dinosaur-dinner`) at his place: found for good (`athenaeum-dinosaur-dinner`; `?iguanodon`), and
  already lit on New Year's Eve. Also: a Pteranodon on a cord, footprints once taken for birds', a crate from the Red Deer
  River, two benches, a camp chair and three dinner chairs (seats). Shelves `dinosaur-early`, `-monsters`, `-hunters`, `-tales` in
  `data/new-books.js`, after some of the library's own (`OWN`). Skeletons are InstancedMeshes (`bones`), bodies lofted rings
  (`loft`). Three lights, two in the hall and one at the dinner. The bill of fare, the seating and the invitation are as Hawkins and the
  surviving cards give them; it is not certain that the party sat in the model rather than its mould, and the song sung there
  was left out for want of a source. Quotations (`QUOTES`) are checked by the test. Extinct Monsters (42584) and Owen's
  guide have their old pictures in the reader (`data/book-pictures.js`).
- The Basque Room (`basque-room.js`, x 4200, z −300, 11 m by 9 m; `?room=basque`, `euskara`, `euskal-herria`, `baserri`,
  `axular`, `gero`, `txalaparta`, `etxepare`; 5 December 2026): the first room off the Long Corridor's north branch, through
  the fifth bay of its north wall (`corridor.basqueDoor`, x 1706, where a dust sheet hung: `buildWorks` and the bay's panel
  skip it), the library's walnut under a carved oak lintel (1545 · lauburu · EUSKARA), hung at startup and kept. Inside, the
  sukalde of a farmhouse on a winter night: whitewash between oak beams, flags, a wide hearth with a banked fire (its glow
  flickers; the one light is the oil lamp over the table), a long table with two benches (seats), a txalaparta on its
  trestles (struck, it plays two players' answering beats on game.js's `sound`), a window on the village square with its
  frontón and church tower (painted), a drawn title page of Etxepare's book, a makila and a txapela on pegs. Shelves (each as
  long as its books need): `basque-euskara` left of the hearth (Axular's Gero and Agirre's Garoa, `ws:` books from Wikiteka,
  the Basque Wikisource, `eu` in `ROOM_LANGUAGES`), `basque-country` on the west wall (Webster's Basque Legends, Ramuntcho,
  Mansfield, Baring-Gould, Taine), `basque-erdaraz` right of the hearth (`es`: Salaverría's Alma vasca, El intruso,
  Unamuno's Niebla) and `basque-frantsesez` on the south wall (`fr`: Jammes). Gutenberg has no book in Basque, and a card
  says so. The secret is the carved chest by the hearth, GERO (later) chalked on its lid: twice it will not open, the third
  time it does, on Etxepare's Linguae vasconum primitiae (Bordeaux, 1545, the first book printed in Basque; shelf
  `basque-etxepare`), found for good (`athenaeum-basque-etxepare`; `?etxepare`). Every quotation (`QUOTES`: Gero's title
  page, Etxepare's Kontrapas and Sautrela in the 1545 spelling, its last line) is checked against the Wikiteka texts by a
  test, and every “quotation” on a card must be one of them. Pelota (5 December 2026, the owner's wish: a family
  connection): five public-domain pictures of about 1900 to 1906 (`PICTURES`, fetched by `scripts/fetch-maps.mjs` as
  `basque-*` and looked at), Chiquito de Cambo (Joseph Apesteguy of Cambo-les-Bains, born 1881) fitting his chistera and
  his match with Héguy at the Fronton du Brun (Biarritz postcards), Arruty at Neuilly in 1904 (Agence Rol) under a plate,
  PILOTA, on the south wall west of the door; the fronton at Saint-Jean-de-Luz and the match either side of the west
  shelf; the fronton at Neuilly in the Games of 1900 (pelota's only Games as an official sport) on the east wall over the
  txalaparta. LOOK CLOSELY opens each in the picture card (`showRoomPicture`). Left out: Agence Rol's 1906 Chiquito (the
  plate is half broken away), Tardets (only the stands), and the Kutxa Fototeka's photographs (CC BY-SA). Beside them,
  on the east wall north of the window, a drawn panel, ÉIRE · EUSKADI (`IRELAND`, `buildIreland`; 5 December 2026): Irish
  handball and Basque pelota from 1932 (Aramendi and Urcelay in Dublin) through the 2002 delegation to Azkoitia 2004,
  Roscommon 2005 and Segura 2006, and the Basque Pelota Federation at the World Handball Council's World Championships in Ireland in 2012 (added at the federation's word, 7 December 2026, after it checked the panel), dedicated to Tom O'Connor of Dungarvan, the owner's father, International Officer of Irish handball on
  that delegation; its card (game.js's `openLinkCard`) opens his history of handball on US Handball's site. Every fact on
  it was read in its source through the Catalogue lookup's `page <url>` line (HoganStand 20 June 2006, the Irish Examiner
  29 September 2004, the Eirball archive, his essay); it quotes nobody. Add to it only what a source read that way says. Beside it on the same wall, south of the window over the txalaparta, hangs the owner's own photograph of the Basque players' visit to Tyrone in 2005 (he first said 2006, then corrected it), his father at the back (`tyrone` in `PICTURES`, `family:true`, its credit without the family's name at the owner's wish; 6 December 2026): the one picture there not from Commons. Its 1545 scan (`Linguae Vasconum primitiae (1545).djvu`) is public domain,
  for a fine book one day.
- The Lost Property Office (`book-lift.js`, x 500, z 220) is reached by a book lift, not a door: a dumbwaiter hatch in the
  west wing's south wall (x −33.9, set in the wainscot between the hidden passage and the STAFF · SORTING door). Ring the
  bell and the shutter rolls up; the reader rides the car down a shaft (floors painted on its wall: WEST WING, BASEMENT,
  SUB-BASEMENT) and steps out into the office; the car, or the plaque over its mouth, takes them up again (`?room=lost-property`,
  `lift`). Its stock is the shelf `lost-property` in `data/new-books.js`: books of every kind. Eighteen
  are out at random on each visit, in pigeonholes, each with an invented tag saying where it was found (`FOUND`); the
  bell on the counter clears them and brings out a lot that was not just there. A book carried to the car is put back.
  Keep the stock at thirty or more so two lots never overlap.
- The Unwelcome Spines (`buildContestedRoom` in `game.js`, x 170, z 14) is behind the door bound in banned books beyond
  the Restricted Catalogue: books once banned, burned, prosecuted or suppressed, from the shelf `contested` in
  `data/new-books.js` (category `Contested`, which the room's chair and the east-side recommendations draw on), in
  three cases of ten. Both sides of its door are the kit's `banned` style (`library-doors.js`): the leaf pasted over with
  torn, censored pages, a leather spine of raised bands, iron straps, a chain hanging from an open padlock, and a frame
  of the books themselves (stacked up the jambs, upright along the lintel, `BANNED` titles gilt on one spine atlas, merged
  into one mesh). `dressContestedRoom` dresses the room: a brazier of embers with sparks and smoke (the room's one lamp
  flickers as firelight; no new light), the Index's title page, Milton's Areopagitica (`CONTESTED_MILTON`, checked
  against pg608) and Heine's Almansor on the walls, the censor's desk, pages pegged on lines and trodden into the floor
  (InstancedMeshes). Claims on its cards come from the shelf's own notes.
- The four memory rooms below the catalogue (`buildMemoryRooms` in `game.js`, x 72–167, z −20, through the basement:
  Names in the Dust, The Longer Silence, St—ll W—ting and What Was Kept) are stocked from the shelves `returning`,
  `quiet`, `unread` and `repository` in `data/new-books.js`. The Repository's
  four racks hold 36 distinct books and its request desk one more.
- The Ukrainian Reading Room (`international-wing.js`, `dressUkrainian` and `furnishUkrainian`) is 24 m by 20 m (made 5 m
  deeper to the south on 22 November 2026, at the owner's wish: it had grown cramped; its north wall, the arch and
  everything on its east wall stayed put, so the arch is at the children's room's middle, `CHILDREN_ROOM.cz`, not the
  room's, and east-wall things are placed from `AZ`). In its south wall east of the door, under a lintel and a lower
  ceiling, is the memorial bay (`BAY`, `bayBox`; `allowed` lets the reader in only through its opening; a test walks in).
  It keeps apart from the main racks (`apart`) the shelf of the Executed Renaissance on the bay's west wall (`MEMORIAL`:
  eight titles from the room's list, under a plaque), the candle on its back wall between the two memorials (its flame
  flickers in `room.ticks`, a drawn glow behind it, no light), a bench before it (a seat, opening one of the eight), and on
  the bay's east wall, at eye level, The Unwritten, `UNWRITTEN`: fifteen dark blank spines, one InstancedMesh, on the upper of
  two shelves left otherwise empty (their back panel stands clear of the dado: in its plane, the two flickered), for the books Ukraine's writers killed by Russia since 2014 did not
  live to write, beside a plaque whose card (from Chytomo's report of 6 November 2026; "more than three hundred", so it
  does not date) opens that report, `intl-link`: the spines and the plaque both open the card in a dialog with a real link,
  `openLinkCard` in game.js, since a tab opened from the game loop is often blocked; keep `UNWRITTEN` below `MEMORIAL`.
  An InstancedMesh must stand where its instances are: focus is found by each object's own position) and the book in Shevchenko's boot (`boot:'Княжна'`):
  a soldier's boot under his 1848 drawing of Raim on the Syr Darya; looking in finds the little book he hid there in exile, which then lies on
  the trunk beside it, found for good (`athenaeum-shevchenko-boot`). Its pictures (Kateryna, «Укріплення Раїм. Вид з верфі на Сир-Дар'ї», 1848, not a self-portrait as Commons has it,
  Pymonenko's Ukrainian Night) are fetched by `scripts/fetch-maps.mjs` (`PICTURES`, into `assets/pictures`). The bandura
  plays Leontovych's Shchedryk on the synthesiser's plucked `bandura` voice (`tone`, game.js's `pianoTone`); a didukh
  stands from 24 December to 19 January; from 27 October (the Day of Ukrainian Writing and Language since 2023) to 9 November (its old date) the Eneida is on the
  lectern. In the middle of its west side, under glass, the Peresopnytsia Gospel (`peresopnytsia-book.js`, handed to the
  wing as `gospel`) lies open at Mark's portrait facing leaf 129, the first page of his Gospel: three colour photographs
  from Commons and seven plates of Gruzinsky's printed facsimile of 1911 (pages of its PDF on Commons, `trimScan` cuts away
  the bare page round each plate), with drawn notes on the word оукраины on leaf 82 and on the presidents' oath. Commons
  has no other usable photographs of it. The Catalogue lookup also searches Ukrainian Wikisource (`ws <page>`, `ws? <words>`, `ws-index <category>`) and Commons
  (`commons? <words>`). A Wikisource page that only lists editions has too little text: give the edition's own page.
- The Forest Song (`forest-song.js`, centre x 600, z 900; walkable within 32 m): the world of Lesia Ukrainka's Лісова пісня
  (book 999793, in the wing's list), on a spring night. Two ways in: Lukash's reed pipe on two pegs across a linen towel in
  the Ukrainian Reading Room's south-west corner, under a plaque (`intl-sopilka`; the wing is given `forestSong`), and a
  button in the reader for that play alone (`?room=forest-song`, `lisova-pisnia`, `mavka`, `lesia-ukrainka`; a link
  loads the wing's books first). As the prologue sets it: the glade with the weeping birch and the great oak, the forest
  lake (not walkable) under duckweed and lilies, clear in the middle, the stream in and out, reeds, the old split willow
  half-withered, the fallen tree where the Forest Elder smoked (a seat; the play lies on it) and the embers of a fire.
  The trees start almost bare; the pipe against the oak plays Lukash's tune (the library's own, `TUNE`, on `pianoTone`'s
  flute) and the forest unfolds in real time over about eight seconds (crowns, catkins, white lilies); then Mavka, a
  sprite with a clear pane to pick her by, steps out by the willow, with a wreath of fireflies (`THREE.Points`), once a
  visit (`athenaeum-forest-song-mavka`); played to again, she answers «Як солодко грає…». A blue door with a rushnyk
  leads back to the room. No lights. Every «quotation» is checked against the bundled text by a test; the English after
  each is the library's own plain rendering.
- The press on the walls: Chytomo's article about the Ukrainian Reading Room (10 November 2026; `CHYTOMO`
  in `international-wing.js`, its card linking the Ukrainian and, as `en`, the English version: the link card shows a
  second button for `also`) hangs framed on that room's east wall between Kateryna and the arch; across the arch, between it and the drawing of Raim,
  the Lviv paper Vysokyi Zamok's own article (18 November 2026; `ZAMOK`), which took the place of Ukrinform's piece (taken off
  that spot on 20 November 2026; the owner wanted it kept, so on 21 November it went into the cuttings); five cuttings in one frame on the
  east wall south of Raim, between the Prosvita sheet and the Vernadsky postcard (moved from beside the west window on 22 November 2026), three over two (`RETOLD`: Ukrinform, TyKyiv, Shotam, Inkorr in English, Foro3D in Spanish; November 2026, mostly retelling Chytomo,
  added at the owner's wish; Foro3D's headline is shown without the owner's name); and NATE's blog piece,
  A library made for exploration (29 October 2026; `NATE` in `set-texts-room.js`); and The Experiment's interview, An Irish librarian opens a digital door to Ukrainian literature (4 December 2026; `EXPERIMENT`), framed at the south end of the Ukrainian Reading Room's east wall past the postcard, on the Set Texts Room's east wall north
  of the board for teachers. Each card opens its article in game.js's `openLinkCard` (`intl-link`, `settexts-nate`). Cards
  name the publication, never the journalist (a correspondent). PROSVITA DIGITAL (`PROSVITA`, prosvita.digital, which
  carries on the Prosvita society's work and keeps the Slovo Prosvity archive) links to the room, and the room links back
  (November 2026): a framed sheet on its east wall south of the drawing of Raim, opening the site in Ukrainian or, as `en`, English.
- The polonyna (`carpathians.js`, centre x 200, z 1300; walkable within 30 m): the high summer pasture under Chornohora in
  Kotsiubynsky's Shadows of Forgotten Ancestors (book 988269, in the wing's list), on a summer night. Two ways in: a
  trembita standing in the Ukrainian Reading Room's north-east corner, between the racks' end and Kateryna, under a plaque
  (`intl-trembita`; the wing is given `carpathians`), and a button in the reader for that story alone (`?room=carpathians`,
  `polonyna`, `karpaty`, `chornohora`, `hutsul`, `trembita`, `tini`; a link loads the wing's books first). A polonyna lies
  above the forest: the top is level (`heightAt`), the spruces stand down its slopes below the reader's eye (the forest
  comes up only on the west, to the stone, and on the north, behind the cows; the way to Chornohora and to the knoll is
  kept clear), and a sea of mist and far ranges lie beyond. The staia (log hut, open to the south) with its fire that
  must not go out all summer and the black cauldron; its bench is a seat with the story on it; the vatah's trembita by
  its door plays a call on `pianoTone`'s `trembita` voice (`CALL`); the sheep pen (fence rails merged, the flock two
  InstancedMeshes, a clear box answers for them); four sheepdogs; three cows with bells; a log bench at the north-west
  edge turned to Chornohora (a seat). The secret is Ivan's floyara on the mossy stone at the forest's edge: it plays the
  shcheznyk's tune (`LOST`, then `FOUND`, the library's own, flute voice), bearded goats shake their heads out of the
  windfall's roots and go back into them, and Cheremshyna's Верховина (`FOUND_BOOK`) is left on the stone, found for good
  (`athenaeum-carpathians-goats`; `?goats`). Once a visit, 40 s in, the white herdsman and his deer are seen by the lone
  spruce on the knoll and vanish. No lights. Every «quotation» is checked against `texts/bundled-gzip/pg988269.txt.gz`
  by a test (`carpathians.test.cjs`); the English after each is the library's plain rendering.
- «Слава Україні!»: at the east end of the Ukrainian Reading Room's north racks, on the middle tier past the last book,
  a thin blue volume stands pushed in crooked (`intl-slava`). Pulled, it tips out, and carved into the back of the shelf
  behind it, in gilded letters, is «Слава Україні!»; the card gives the answer, «Героям слава!». Found once, kept
  (`athenaeum-slava-ukraini`): a reader who has found it sees the book tipped out on every visit.
- The way to the Ukrainian Reading Room is marked (the owner wants it prominent): in the Grand Hall, beside the
  International Wing's door, a blue and yellow sign and a jar of sunflowers (`intl-ukraine`, built in `buildDoor`; either
  goes through the wing door straight into the room); its door straight ahead across the wing's lobby, between sunflower
  jars (`sunflowerJar`, shared materials) and two Ukrainian flags; the librarian's topic «Where is the Ukrainian Reading Room?»; and the last step of the
  first-visit tour. A test keeps all four.
- The Ukrainian Reading Room's west wall is a window, not a bookcase (`window:true` on its def skips the west racks, and
  sets its north racks at twelve columns a tier, 36 places: a test keeps every book that stands on them in one): a
  painted night over a village by the Dnipro (moon, poplars, a whitewashed хата, the cherry orchard, a stork), framed with
  a rushnyk; its card (`WINDOW`) quotes «Садок вишневий коло хати…» from the room's own Kobzar (book 962510, Кобзарь 1876,
  in place of «В казематі»), checked by a test. Keep `WINDOW` above `MITTEN`: the mitten's test reads every «quotation»
  between `MITTEN` and `MEMORIAL` against Рукавичка.
- The Ukrainian Reading Room's stacks (`STACKS` in `international-wing.js`, `def.stacks`): its north racks hold 36 and
  were full, so wall cases stand on the west wall either side of the window (five columns north of it, six south, four
  tiers, 44 places; until 22 November 2026 they were two freestanding cases in the middle of the room, and the owner
  wanted them on a wall), under a sign, З ВІКІДЖЕРЕЛ (`STACKS_CARD`). Books beyond the racks' 36 go there in list order,
  tier by tier from the bottom, the two cases taking turns (a test keeps them on the wall and none in the middle). game.js's
  focus still skips a book whose `userData.facing` is away from the reader, though no book here sets it now. They hold the
  books added on Wikimedia Ukraine's advice (20 November 2026), found with the Catalogue lookup's `ws-index <category
  or w.wiki link>` from Wikisource's proofread and validated indexes (one physical book each, checked page by page by
  its volunteers): the first Kobzar (1840), Shevchenko's primer, the first Eneida (1798), Franko, Kobylianska, Khvylovy,
  Pidmohylny, Antonych, Olzhych and more. A book compiled by someone with no author's page on Wikisource cannot pass the
  author check (the 1921 Перша читанка). Of the younger readers' books, До української дитини is on the youngest
  shelf and За сестрою on the older; Славні побратими (it tells the killing of Poles and Jews with approval, and its
  note says so) and Зіля-королевич (a village drama, not a children's book) stay on the stacks. Keep `STACKS` and its
  card above `MITTEN`.
- English for English speakers: every Ukrainian book has an English rendering of its librarian's note in
  `ATHENAEUM_NOTES_EN` (end of `data/new-books-wing.js`, keyed by title; a test wants one for each book, three sentences
  or more), shown after the Ukrainian when a book is picked and on its book page (`noteEn`). The welcome, the lectern
  (`lecternSub`) and the cards carry English after the Ukrainian. A new Ukrainian book needs its English note too.
- Україна англійською (Ukraine in English): a case of two tiers of three on the Ukrainian Reading Room's south wall,
  west of the door, between it and Pymonenko's picture (x cx−3.6): Ukrainian books in English translation and English
  books about Ukrainian writers, the shelf `ukrainian-english` in `data/new-books.js` (English texts, so not on the
  `ukrainian` list, which checks each text is in Ukrainian; their notes are in English). `TRANSLATIONS` in
  `international-wing.js` links a book and its translation by id, both ways (a test wants each link returned); the reader
  shows a button, In English · Англійською or Українською · In Ukrainian, that opens the other (fetching the wing's
  books first). Gutenberg's English Ukrainian books are few: check the Catalogue lookup before promising one.
- For Ukrainian children (now in the children's room, above): a low green bookcase under the Petrykivka painting holds the
  children's shelf (`CHILDREN`, kept apart from the main racks): the folk tales «Рукавичка» and «Пан Коцький» (from the 1918
  children's collection Баю-баю), «Котигорошко», «Кирило Кожум'яка», the 1920 «Українські народні казки» (ten tales),
  Franko's «Коли ще звірі говорили» (19 of its 20 tales: «Війна між Псом і Котом» is not on Wikisource) and «Лис Микита»,
  and Hlibov's fables. Folk tales link to no author's page, so `scripts/wikisource.mjs` takes a book shelved as
  "Українська народна казка" when Wikisource files it as folk work, or when it is one of `FOLK_PAGES` (checked by hand);
  `COLLECTIONS` names, in the book's own order, the tales of a collection whose front page is only a preface or a contents.
  In front of the shelf, «Рукавичка» as paper cut-outs round a red mitten on a snowy rug (`MITTEN`, `intl-mitten`): each
  press brings the next animal in the tale's own words (checked against book 952693 by a test), the mitten swells, and
  the dog's bark scatters them (`athenaeum-rukavychka`). Six wooden letter blocks hidden about the room (`LETTERS`,
  `intl-letter`), each with a word for children, spell КАЛИНА and then stand on the shelf (`athenaeum-kalyna-letters`).
  When Clio sleeps on the reading table, the bandura softly plays «Котику сіренький» (`playKotyku` in game.js),
  transcribed bar by bar from the public-domain score on Commons (`kotyku-score` in `scripts/fetch-maps.mjs`, which takes
  a GIF when an entry says `gif: true`).
- The children's room, Дитяча кімната (in `international-wing.js`: `CHILDREN_ROOM`, x −509, z 100, the Ukrainian room's
  `annex`), shares the Ukrainian Reading Room's east wall and opens from it by a wide arch (`ARCH`) under the rushnyk and a
  sign, ДИТЯЧА КІМНАТА, with four of the mitten's animals as cut-outs on their way in. `roomAt` counts it as the
  Ukrainian room (one room for lamps, building and freeing; `allowed` lets the reader across the shared wall only at the
  arch). It adds no light: `placeLamps` sends the wing's second lamp there. Inside: the Petrykivka painting over two low
  shelves, for the youngest (`CHILDREN` less `OLDER`) and for older readers (`OLDER`, which also stand on the main racks; every book on both was read for a child's shelf, and Облога
  Буші was kept off it, for a hero nicknamed for killing Jews and a mass death at its end; so were Franko's Малий Мирон,
  which ends foretelling the boy's ruin, and Marko Vovchok's Галя, which ends with her in the Dnipro: a new book is read
  before it is shelved there),
  the mitten, the КАЛИНА blocks, picture covers on its own copies (`coverArt`, a scene drawn for each title, no files;
  `userData.pictureCover` keeps game.js's real-cover swap off them), pictures from old public-domain editions
  (`BOOK_PICTURES`, by title, shown by the reader's «Малюнки · Pictures» button in game.js: El Lissitzky's 1922 «Пан Коцький»)
  and two letters of Narbut's Ukrainian alphabet framed by the arch (З and И; his А was left out as a caricature), all
  fetched by `scripts/fetch-maps.mjs` and looked at before use (that script now gives up rather than search for nothing), a cushioned bench (two seats), a slide in the south-west quarter (`SLIDE`: its steps and
  chute are the floor there, `slideHeight`; `allowed` takes the steps one at a time; at the top `intl-slide` carries the
  reader down the chute), the grey kitten from the lullaby «Котику сіренький» (`intl-kitten`), who pads between a few spots
  and every fifth stop curls up asleep in her basket by the south wall for 45 s, and a small yellow door to the lobby, whose own small
  yellow door beside the Ukrainian door goes straight in (`intl-children`). Seasons: St Nicholas's pillow 1–19 December
  (`?mykolai`), bunting on 1 June (`?bunting`), and the painted window over the bench: a snowy evening of sledging,
  a snowman and a dropped red mitten from November to February, a summer evening of sunflowers, a stork and a kite the
  rest of the year (`?winter`, `?summer`; no light). The secret: a pea rolls along the south skirting; picked up, Kotyhoroshko's
  mace and his tale are in the south-east corner, found for good (`athenaeum-kotyhoroshko-pea`; `?pea`); its words
  (`KOTYHOROSHKO`) are checked against the library's Котигорошко. `children-room.test.cjs` builds the wing for real.
- The chronicle frieze (22 November 2026, at the owner's wish, to show Ukraine's long history): thirteen painted panels in
  a band along the top of the Ukrainian Reading Room's south wall (y 4.75–5.75, over the door, the bay's lintel and the
  cases), between two embroidered borders, read left to right from inside the room: Trypillia, the Scythians' pectoral,
  Yaroslav's Kyiv and St Sophia, the Peresopnytsia Gospel, the Ostroh Bible, Orlyk's Constitution, the Eneida, the
  Kobzar, the Valuev circular and the Ems decree, the Fourth Universal and the Act of Unity, the Holodomor and the
  Executed Renaissance, 1991, and the Revolution of Dignity and the war (`HISTORY`, each panel drawn by `drawHistory`
  on one texture, one material, each its own mesh with its own card, Ukrainian then English; keep the cards to what is
  firmly attested). Six panels open a public-domain document large in the picture card (`HISTORY_DOCS`, `intl-history`,
  game.js's `showRoomPicture` passed as `showPicture`; fetched by `scripts/fetch-maps.mjs` into `assets/pictures` as
  `ua-*` and looked at: the Ostroh Bible's title page, Orlyk's original front page, the Valuev circular as sent to the
  Kyiv censors on 18 July 1863, the printed Fourth Universal, the signed Act of 1991, the pectoral; Commons's only
  Trypillia photograph was sherds of no stated source, so that panel opens none). The panels are high, so they carry
  `reach` (7.4 m), which game.js's focus honours for any object. Hrushevsky's Illustrated History of Ukraine
  (`ws:Ілюстрована історія України`) was added to the room's list as the frieze's companion.
- Beauplan's map (23 November 2026, the owner's choice of a way into the shelves): a sloping map table in the
  Ukrainian Reading Room in front of the north racks (x cx, z cz−4.9), with Beauplan's general map of Ukraine on it
  (Delineatio Generalis Camporum Desertorum vulgo Ukraina, engraved by Hondius at Gdańsk in 1648, the Library of
  Congress's copy on Commons, `ua-beauplan-1648` in `scripts/fetch-maps.mjs`), south at the top. The library has drawn
  red rings and names on it at towns Beauplan names (`BEAUPLAN.places`, `at` found by eye on the 2048-pixel image):
  Kaniv, Kyiv, Stebliv, Vinnytsia, Chernihiv, Poltava, Myrhorod, Zviahel and Lviv. A brass pin in each (`intl-beauplan`)
  gives its card and lights that place's writers' books (`authors`, any word of a book's author) wherever they stand in
  the room for 16 s: a pale glow behind each, one shared material, no light. The map itself opens large in the picture
  card, where a click on the picture or Look closer opens it full screen to zoom and drag (`lookCloser` in game.js, for
  every picture the card shows; Escape goes back to the card). A picture with `large` (Beauplan's: `large: 6000` in
  `scripts/fetch-maps.mjs` writes `<key>-large.jpg`) opens at the card's copy and swaps to the large one, keeping the
  view, once it has loaded; only the zoom fetches it. A test wants every pin to light at least one book: a new place needs a writer who is on the shelves. Cards say
  only what is well attested.
- The Holodomor candle: in the Ukrainian Reading Room, from the Sunday before the fourth Saturday of November (the Day of
  Remembrance of the Victims of the Holodomor) to the day itself, a candle in a glass with ears of wheat stands where the
  didukh stands at Christmas; the reader lights it (`intl-holodomor`). On the day, the room's welcome names it.
  `?holodomor` shows it on any day.
- The Kipling bookcase (`kipling-shelf.js`) stands against the Grand Hall's west wall in the south-west corner (x −18.54,
  z 29.1, south of the Horologist's round door; `?room=kipling`): Rudyard Kipling's books face-out in the order he
  published them, four shelves of three, from the shelf `kipling` in `data/new-books.js`, under a brass plate whose card says where his other books are. Added after the Kipling Society wrote in.
- The Map Room (`map-room.js`, x −420, z −60, 26 m by 20, walls 10 m; `?room=maps`): a great hall behind a door in the west
  wing's north wall (x −21.4), rebuilt on 18 December 2026 (the owner's wish, for it to be the library's jewel, and Matthew
  Edney's suggestion that the maps be shown at their correct relative sizes, to show wall maps against atlas maps). Below
  its gallery (floor at 4.8 m, 2 m deep, all round; the atlases' cases are painted on its east and west walls) every map with a
  size in `SIZES` hangs at its real size (`realSize`; the Ricci copy at the 1602 printing's size), foot just above the
  dado or centred at eye height if small, with a brass plate saying its size, and a brass rule in tenths of a metre along
  the dado: the north wall holds the wall maps in the order they were made (Hereford, Waldseemüller, Mercator, Ricci,
  Smith, between pilasters), the west the maps drawn by hand (de la Cosa, Piri Reis, and the Catalan Atlas's six leaves
  at their real size, left plain, in a case under its photograph, a detail not to scale), the east the atlas maps
  (Ptolemy, the two Orteliuses, Hondius, Speed, Cellarius), and the map table Snow's and Stevenson's at real size. Above
  the gallery, under a sign NOT TO SCALE, hang the maps with no size given (al-Idrisi, Schiaparelli, Riccioli, the
  Bellman's; `reach` 11). Two globes at the size of Coronelli's for Louis XIV (3.87 m; terrestrial with today's coasts,
  celestial with hall-ceiling.js's `FIGURES`; TURN IT spins them, heard as they go: `globeSound`, a rumble, a creak of the stand and the bearing ticking slower as the globe stops, the celestial's ticks ringing; made from noise and tones on the `audio` game.js passes in, no file), the world in two hemispheres laid in the floor
  between them, a dome over the middle (night sky, a rose at the crown, the eight Mediterranean winds round its foot),
  a chandelier (three lights in all), a bench before the wall maps and two chairs at the table (seats), a plan chest.
  Each map's card is in `MAPS`; looking at one opens the map viewer (zoom, drag, pinch; arrows walk round the room's
  maps; Escape puts it back). The viewer gives each map its real
  size (`SIZES`, centimetres across and down, from the holders' catalogues and standard accounts; a map with no
  well-attested size is left out, and hangs above the gallery) with a drawing of it beside a reader 1.7 m tall, and All
  to scale lays every sized map out at one scale (a picture of only part of a thing, `part`, is a plain sheet there).
  Its credit names who holds the original or the copy photographed (`HOLDERS`, from each file's Source on Commons,
  which `scripts/fetch-maps.mjs` keeps in `maps.json` as `credit`), and the Hereford Mappa Mundi's points to the Mappa
  Mundi Trust's own site, the Ebstorf's to Leuphana University's (whose card says where full-size copies can be seen) (29 November 2026, suggested by a map curator).
  Its way in from the Grand Hall (22 December 2026, the owner's wish; `map-door.js`, `map-door.test.cjs`): a folded map in
  worn cloth covers on the hall's west wall between the west wing's books and the Room of the Day (`AT`, x −18.7, z −8.2),
  which unfolds as a reader comes up the aisle (`NEAR` 9 m) into Mercator's map of 1569, 6.2 m wide, along the real joins
  of its eighteen sheets (`PX`, `foldsAt`, `place`: one mesh for the engraving, one for its cloth back, positions worked out
  only while it moves). Nearer, the four sheets under its middle (the Atlantic and Africa) open like doors on a picture of
  the room (`assets/maps/hall-glimpse.jpg`, a render taken from inside the door); E or walking in goes through, and the
  rest of the map opens Mercator in the viewer. It folds up once the reader is 15 m off. No light. Its pictures
  (`mercator-hall.jpg` is the library's Mercator aged by hand) are fetched only within `FETCH`. The room's way out
  goes back by whichever door the reader came in by (`via`, `hangExit`; a link counts as the hall). It took the place of
  the Waldseemüller that hung over the card catalogue from 18 December. The west wing's door stays, and
  a glazed sidelight beside the room's door in the wing shows a drawn glimpse of the
  hall (`SIDELIGHT`, no light), the ceiling's folded-map sign, Treasure Island among the fallen book's `LURES`, a line on the
  cover, and the globe's rumble in the room's ambience (`globe` in room-ambience.js), heard through the door until it is found. The images are public-domain files from
  Wikimedia Commons, fetched by `scripts/fetch-maps.mjs` (Map images workflow) into `assets/maps` (`<key>.jpg` for the
  viewer, `<key>-wall.jpg` for the frame, `maps.json` for the credits); the Bellman's blank chart from the Snark is
  drawn there instead. Deep zoom (18 December 2026, the owner's wish: the Peutinger Table was blurred close up): a
  map given `deep: <width>` in `scripts/fetch-maps.mjs` also gets a copy that wide cut into 1024-pixel squares
  (`assets/maps/deep/<key>/<col>-<row>.jpg`, each a pixel over its place so no seam shows; `deep` in `maps.json`), and
  the viewer's `deepTiles` lays only the squares on the screen over the 2048-pixel copy once that is magnified past its
  own pixels (zoom then goes to twice the deep copy's pixels, `maxScale`). `crop` gives the deep copy the crop the
  2048-pixel one had by hand (Peutinger's margins, the Kangnido's caption); one whose shape does not match, or whose
  original is little larger, is refused (`refused` in `maps.json`: Smith, Piri Reis, de la Cosa, Minard). Nineteen maps
  have them, the Peutinger Table at 24000 by 1302 (about 60 MB in all). New maps: add them to the script, then to `MAPS`, `HANG` and, with a well-attested size, `SIZES`
  (`map-room.test.cjs` checks real sizes, overlaps, pilasters, the Medicine Room's door and that a reader can stand
  before each). The kit locker to the explorers' anteroom is in its north-west corner (exploration.js `LOCKER`).
  The gallery is walkable (18 December 2026, the owner's wish): a stair of twenty-four steps (`STAIR`) climbs eastwards
  along the south gallery's edge from the middle of the hall and lands on the east gallery, whose balustrade opens there;
  `floorAt` gives the step underfoot, and on the gallery's ring the gallery's floor to a reader up there and the hall's
  to one underneath (by `player.pos.y`, as under the Grand Hall's gallery); `allowed` refuses a change of floor of more
  than about two steps and keeps a reader upstairs on the ring; blockers carry `up`. Up there the NOT TO SCALE maps are
  at eye level. Shelves `map-voyages` south-west of the door and `map-makers` on the east wall below; `map-lands` on
  the west gallery, in `data/new-books.js`. The Medicine Room's door is in the middle of the east wall below, north of the makers' shelf.
  More maps and books (18 December 2026, the owner's wish): the west wall now holds the maps drawn by hand in the order
  made (the Catalan case, Gough, Fra Mauro, Martellus, de la Cosa, Cantino, Piri Reis; ONE OF A KIND); the Ebstorf map
  (3.6 m, destroyed 1943) on the north wall and the Peutinger Table (6.75 m by 0.35, Miller's facsimile) on the east
  hang at real size above the gallery (`TOO_LARGE`, the only real-size maps up there); the Nuremberg Chronicle's map and
  a printed T-O map are NOT TO SCALE there too; the Psalter map (17 cm) lies on the map table between Snow and the
  treasure map; the plan chest is on the south wall east of the door. `scripts/fetch-maps.mjs` takes `full` and `wall`
  widths per map (Peutinger's are wider); peutinger.jpg was cropped to the facsimile's parchment, and ebstorf.jpg and
  fra-mauro.jpg recompressed under 1.2 MB. Shelves stand three rows high, with new books (Wright's Leardo map,
  Stevenson's globes, Putnam's charts, Marco Polo, Benjamin of Tudela, Barbosa, Jordanus, Dampier, Park, News from
  Nowhere, Niels Klim…) and some of the library's own (Cook, Darwin, Gulliver, Treasure Island…).
  For teaching (18 December 2026, the owner's wish, to make the hall useful to those who teach or study cartography): in
  the open floor south-east of the way in, a lectern (`LECTERN`, THE SHAPE OF THE WORLD) draws the library's coasts on
  five projections (`PROJECTIONS`: plate carrée, Mercator, Gall–Peters, Mollweide, azimuthal equidistant), with Tissot's
  circles; its wheel (`map-projection`) turns to the next, and a test checks each stretches as it should. Beside it a
  glazed case, HOW MAPS WERE MADE (`MADE`): Gunter's chain, compass and log line, mariner's astrolabe and theodolite on
  the left, and the pen, woodcut, copper plate and lithographic stone on the right, each with a card. South-west of the
  way in, a plane table with a survey begun and a waywiser (`PLANE`), and the table MAPS FROM ELSEWHERE (`OTHER`,
  `ELSEWHERE`, not to scale): Tupaia's chart (British Library), a Cheonhado (Yeungnam), a Marshallese rebbelib (Library of
  Congress) and Holm's drawing of the Ammassalik wooden maps. The Kangnido hangs on the north wall at its real size
  between Hereford and Waldseemüller: the photograph on Commons is the Kyujanggak's copy of the Ryūkoku copy (its own
  printed caption says so and gives 158 × 168 cm; the caption was cut off by hand). The plates' sheet grows a row for
  each two maps (`PLATE_ROWS`). No lights were added.
  The Drawing Office (18 December 2026, the owner's wish: thematic maps, the survey of Ireland, marked places and a page
  for teachers): an annex 18 m by 14 south of the hall (`ANNEX`, x −425.7 to −407.7, z −50 to −36), built and freed with
  the room, through an arch (`ARCH`, 2.4 m wide, 3.2 high) in the hall's south wall between the door's pilaster and the
  stair's foot; the hall's south wall and dado are built in pieces round it, and `contains`, `floorAt` and `allowed` take
  in the annex (the reader crosses only between the jambs, on the floor). The arch's oak frame stands 2 cm into the opening and below the wall over it, so none of its faces lies in a face of the wall (they flickered). `?room=drawing-office` (`thematic-maps`,
  `survey-of-ireland`) arrives inside it. East wall, MAPS OF THINGS (`ANNEX_HANG`, in the order made): Hondius's map of
  religions (1607), Halley's isogonic chart (1701), Woodbridge's isothermal chart (1823), Minard's Russian campaign (1869,
  62 × 30 cm, at its real size) and Booth's poverty map (sheet 6, LSE); west wall, THE SURVEY OF IRELAND: Petty's
  Hiberniae Delineatio (1685) and his County of Waterford, the OS plan of Londonderry (1835, from Colby's Memoir of
  Templemore), the six-inch Tyrone sheet 46 (1837, NLS) and Hull's geological map; all fetched by `scripts/fetch-maps.mjs`
  and looked at; only Minard's has an attested size. The Lough Foyle base in brass across the floor (not to scale: the
  sources disagree on its length), Colby's compensation bars on a trestle, two drawing tables with chairs (seats), O'Donovan's
  name book on a lectern (only its title legible), the plan chest (moved from the hall), the shelf MEASURING THE WORLD
  (group `survey`: Snow, then `map-survey` in `data/new-books.js`) and a board FOR TEACHERS (`map-link`, game.js's
  `openLinkCard` passed as `openLink`). One lamp (the room now has four). Marked places (`MARKS`, read off the pictures by
  eye): the viewer lists them as buttons that close in on a ring and a sentence (Hereford, Waldseemüller, Snow, checked
  against pg72894, Minard, Treasure Island); a link `?room=maps&map=<key>&mark=<n>` opens the room with that map down at
  that place. The page for teachers, `map-room/index.html`, is generated by `scripts/book-pages.mjs` (`mapRoomPage`, from
  `window.ATHENAEUM_MAP_ROOM` and `maps.json`; never edit it by hand): themes for lessons and every map with where it
  hangs, its size, its holder and links into the room; no book lists.
- The Antipodes (`antipodes.js`, x −330, z −290; the well at x −330, z −420) is reached through the Earth, not a door: turn
  the great globe in the middle of the Grand Hall (x 0, z −9.6) and a trapdoor opens at its foot; stepping in, the reader
  falls down a well like Alice's (shelves, cupboards, maps on pegs, the marmalade jar) past the glowing centre, turns over,
  and comes up in a hall under a skylight of southern stars, with live clocks for Perth, Sydney and Wellington. The
  Australian Room is to the west, the New Zealand Room to the east (rooms `antipodes`, `australian`, `new-zealand` in
  `data/new-books.js`); a second globe there falls back home. `?room=antipodes`, `australia` or `nz` go straight there.
- The southern passage (`antipodes.js`) starts at the sea-chart cabinet in the New Zealand Room's south-west corner
  (x −321.8, z −283; moved from the Australian Room on 21 November 2026, at the owner's wish: Lyttelton was the last
  port of Scott's Discovery and Terra Nova and Shackleton's Nimrod, and the New Zealand Room had no other way on). Turn the compass: the panel swings aside over a real cut-out in the wall and dado, revealing a
  walkable lantern-lit quay. Board the expedition ship, then turn its brass wheel to cast off. The outward voyage is
  30 seconds (return 24; reduced motion 14 with no roll), with departure, ocean/icebergs and approach stages. The
  voyage card offers cast-off, an optional continue-to-landing control and explicit disembarkation (E casts off or
  finishes the crossing; G steps ashore; Escape releases mouse lock without opening pause while aboard). The open hut at
  x −345, z −327 holds the four polar books on its back shelves. Follow the lanterns from the landing to its door;
  use the waiting ship to return. The quay, deck and hut enter the journal only as discovered. All scenery and sea
  chart art are procedural, with no extra downloads or point lights; the ocean is built on cast-off and freed with
  the Antipodes. Moving boat controls use `performanceDynamic` for the focus index and batching exclusions.
  `travelling` locks walking only while sailing; aboard a moored ship, `floorAt` supplies the deck's 0.91 m floor.
  Reset cancels the voyage synchronously, so R cannot trigger a late arrival; a new Antipodes visit remooring in
  New Zealand keeps the boat available. Sea, wind and timber sounds use existing generated ambience recipes.
  The hut's back wall holds THE POLAR SHELF in two rows of six (`SHELVES` ids, then the shelf `antarctic` in
  `data/new-books.js`, passed in as `arrivals.antarctic`): the Antarctic only, the Heroic Age and the Belgica; the Arctic
  is to have a room of its own. Two painted displays, no lights: the Endurance in the pack on the east wall (`ENDURANCE`,
  quoting South, pg5199) and the Belgica's calendar by the door (`BELGICA`, quoting Cook's Through the First Antarctic
  Night, pg72211); `polar-hut.test.cjs` checks every quotation.
  The hut's night-sky dome (`polarDome`) is set north of the hut and drawn shallower southward so it stops short of the
  Antipodes rooms (a sphere round the hut stood in the Australian Room as a blue wall), and it is drawn only on the ice.
  Snow is a `THREE.Points` object: using the mesh helper would connect the flakes into huge triangles across the hut.
  Both moorings have walkable 1.8 m gangways rising continuously from shore to deck height. `GANGWAYS` supplies the
  visible ramps, floor heights and walking bounds; the boat rail has matching gaps. Walking on/off the deck updates
  boarding automatically, with E/G and the voyage card retained as alternatives. Keep these paths available before
  `aboard` is set: making deck or gangway collision depend on boarding first prevents walking aboard.
  In the hut, Ukraine's Antarctic station (`VERNADSKY`, `buildVernadsky`): on the west wall a picture of Akademik Vernadsky
  (drawn for the library and saying so: Commons has no public-domain photograph), its card in Ukrainian and English (Base F
  from 1947, Faraday from 1977, Ukraine's flag raised on 6 February 1996, Vernadsky the Academy's first president, ozone
  and the ionosphere still measured), and a little flag; in the top of the crate by the books, a pound coin, as one is said
  to be set into the station's bar (found for good, `athenaeum-vernadsky-pound`; its card keeps the symbolic pound a story).
  A postcard from the station (`POSTCARD` in international-wing.js), pinned on the Ukrainian Reading Room's east wall
  south of the cuttings, tells the way there. Made before writing to the National Antarctic
  Scientific Center of Ukraine (20 November 2026).
- The African Reading Room (`african-room.js`, courtyard x −600, z −294; room north of it) is reached by balloon: a
  balloon moored in the roof garden's south-west corner (x −13, z 51.5) rises over the town, crosses a cloud sea (built at
  x −900 for the flight, inside the camera's 130 m) and sinks into a walled courtyard with a baobab. The room is in the
  Sahelian manner of Djenné and Timbuktu (shelves `african-ancient`, `african-voices`, `african-tales` in
  `data/new-books.js`); the courtyard's balloon flies home. `?room=africa` goes straight to the courtyard.
- The Thousand and One Nights (`nights-room.js`, courtyard x 700, z −420; the qa'a north of it) is reached by flying carpet:
  a carpet lies rolled and tied by the Grand Hall's fire (x −11.5, z −14, clear of Clio's corner and the north rug). Untie it
  and it unrolls (it rolls itself up again once the reader is 14 m away); sit on it and it lifts, crosses a desert at night
  (a sky built at x 900, y 300, z 600 for the flight, then freed) and sinks into a courtyard with a fountain and orange trees;
  the carpet there flies home to the fire. Shelves `nights-tales` (the Nights in English: Burton, Payne, Lane, Galland, Dulac),
  `nights-poets` (Persia and Arabia) and `nights-echoes` (the West's Nights) in `data/new-books.js` (Lang's own
  Arabian Nights, 128, stays in the Room of Books Within Books). The divan is a seat. The secret is the lamp on
  the brass tray: rubbed, it smokes, asks "What is thy will?" and leaves Payne's Alaeddin (`nights-lamp`) and a card on Hanna
  Diyab, who told Galland Aladdin in 1709 (found for good: `athenaeum-nights-lamp`; `?lamp`). A brass plate by the door counts
  the nights the reader has come (`athenaeum-nights-visits`). Words given to Scheherazade and the genie are Lang's, checked
  against `texts/bundled-gzip/pg128.txt.gz` by a test (`LANG`). `?room=nights` (`carpet`, `scheherazade`, `aladdin`) goes to
  the courtyard. Two lights only (a lantern and the room's lamp); the hanging lanterns are one InstancedMesh.
- Crusoe's island (`crusoe-island.js`, through the Boathouse door in the Grand Hall's south wall) has Robinson himself by his
  fire (goatskin cap, umbrella of skins, his old dog at his right hand), who turns to the reader and speaks lines from the book
  (`ROBINSON`; the footprint and Fridays change what he says), his goats in their pen, the barley, the great canoe that never
  reached the water, two earthen jars, raisins drying, the "O drug!" money and his journal on the table (`JOURNAL`, opened at
  today's date or the last entry before it), and the wreck on the reef. Every word given to him is checked against
  `texts/pg521.txt` by a test. His own copy of Robinson Crusoe lies on the sea chest (`ownCopy`).
- Crusoe's whole island is there to be walked (28 December 2026, the owner's wish: bigger, and as the book has it; `crusoe-land.js`, `crusoe-land.test.cjs`): about 900 m by
  500, at x 9000, z −21000 (`BIG` in crusoe-island.js), its sea at y 0 and his castle's plain at `LIFT` 8. There is no survey of it: `scripts/crusoe-land.py` (by hand, about 15 s; its one argument
  is a folder for previews) shapes the ground from his own directions and paints it, with the first sun in it, into `assets/crusoe`; bump `?v=` in crusoe-land.js after. North is +z, east −x. It uses
  `island-land.js`, so a change there changes it too. The boat still leaves the boathouse at night: at `HALFWAY` the screen goes dark for a moment and the row is taken up off the big island (`OFFING`). If its ground cannot
  be fetched, or is not there twelve seconds after halfway, the small island stands at x −420, z 182 as it always did (`wide` false), so keep that place clear. The camp is one code for both
  (`makeIsland`): on the big island it stands on its plain, and the cross, the return boat, a chart, the spyglass, the footprint, the canoe, the dig and the wreck go to places of their own (`ABOUT`, `place`).
  Sixteen places (`athenaeum-crusoe-places`), each with a card that opens the book at the passage; a test walks to each. The signpost, the cross and the chart are what is seen on stepping ashore: keep them so. The
  chart's card says that the library drew it, and that his directions do not always agree. CREEP IN at the grotto leads to its chamber (`createCrusoeGrotto`, x 9620; place `crusoe-grotto`), drawn unlit, with
  Dampier's Voyage to New Holland (15675) on the chest. At the south-west point there is only a cold fire: show nothing more, and keep its card, and Friday's, gentle. The library's moon stands
  where the sun is for the camp (`applyMorning`), and is put back on leaving; the camp's woods are let down (`madeBig`), or daylight turns them orange. No lights added. `?debug` has `crusoeIsland.ashore()`.
- Clio (once Quill), the library cat, is modelled on the owner's own cat (photographs, 13 November 2026): sixteen, a
  long-haired black cat with four little white socks, a white bib and chin, pale green eyes and a black tail; fussy, very
  brave (she guards a door rather than refusing it), fond of climbing (an errand, `perch`, takes her to the top of her
  scratching post to survey the hall) and of her Avoca blanket (a drawn throw of colour blocks in her basket), and sure she
  is a princess. Keep what she says and does to that.
  From 1 December to Twelfth Night (christmas.js's `christmasSeason`, or `?christmas`) she wears a Christmas hat, red with
  a white brim and bobble, between her ears (`clio-hat`, a child of her head, so it goes where her head goes; part of
  `catParts`, so petting it pets her).
- Clio has a corner on the Grand Hall's west wall by the fire (the Veiled Widow's portrait over it was taken down on 19
  December 2026, at the owner's wish: the corner was cluttered)
  (`clioCorner` in game.js, x −18, z −21 to −19): a wicker basket she sometimes sleeps in, a saucer of milk she drinks
  from (the jug beside it fills it), a scratching post, and a tin of treats on a shelf. Her errands to them are run
  after her haunts ("Clio's errands", wrapping `updateCat`, `guideCat` and `interact`); shaking the tin brings her at a
  run for a treat, three in five minutes and then she has had enough. Showing the reader something always comes first.
  She purrs (`purr` in game.js, made from pulsed noise, no file) when petted, after a treat, and in her basket when a
  reader comes close.
- Clio and the pen (5 December 2026, the owner's wish): an errand (`pen`, `goPen`) takes her round the returns table to
  the correspondence desk's east end, up onto it, a long look at the reader, and the pen (with its feather, in a group of
  its own, `deskPen`) goes off the edge onto the chair; someone puts it back once nobody is near. `?debug` can
  `__athenaeum.clioCorner.run('pen')`.
- Clio guards a door, brings presents and slow-blinks (6 December 2026, the owner's wish; `clio-errands.test.cjs`).
  Guarding (errand `guard`, `goGuard`): now and then she sits squarely before a way out of the hall the reader has not
  yet taken (exploration.js's `DOORS` within the hall, `guardDoors`), facing the hall, tail round her socks, until the
  reader has been through (`placeKnown`) or for about two minutes; ways that are not doors are named for what they are
  (`DOOR_WHAT`). Her present (`goGift`, every six to ten minutes with the reader in the hall): she trots up carrying a felt
  mouse, a bookmark ribbon or a folded slip, and drops it a metre before them (`clio-gift`, PICK IT UP); the slip is one
  of the despatch tube's hints (exploration.js `takeHint`, shared with the tube so neither repeats the other), and an
  unclaimed present is tidied away. Her walks now go round the shelves on the night porter's grid (`routeTo`) once it is
  surveyed, falling back to the old waypoints. The slow blink (`slowBlink`): a reader standing still within 6.5 m who
  looks at her for 2.4 s gets one back (her eyes close and open), at most every 25 s.
- Clio and the librarian are sculpted figures (`residents.js`, `residents.test.cjs`, 26 December 2026, the owner's wish: they were balls,
  cones and tubes, and looked cartoony). `scripts/figures` holds the sculpture: `clio.mjs` (after her photographs) and `librarian.mjs`
  (middle-aged and not clearly a man or a woman, the owner's wish the same day, so say they, never he or she: short brown hair greying at the
  temples, spectacles, the cardigan, tweed trousers, two books) describe rounded forms tied to bones, `sculpt.mjs` finds
  the skin, and `node scripts/figures/make.mjs [clio|librarian|kitten|crusoe|dog|goat|parrot|tortoise|sealion|iguana|frog|sheep|cow|rabbit|velveteen|realrabbit|holmes]` writes `assets/figures/*.bin.gz` (never edit those; after a change bump
  `?v=` in residents.js). game.js still builds and steers the old simple shapes, now unseen: they answer the reader's look, and all
  Clio's errands, the curl and the blink move them; residents.js reads them each frame and poses the figure (stand, sit, lap, curl,
  and a walk worked out from how far she has gone). If a file cannot be fetched, the simple shapes are shown. A still Clio sits down and
  looks up at a reader close by. Her coat is shells of one instanced mesh, fourteen close to, fewer further off or on a phone. `temper`
  lets down the lamps on both, or black fur goes brown and skin white. No lights.
  The two kittens the same day (`kitten.mjs`, one file, a third of Clio's size): Clio's form with a bigger head, shorter legs and a stub of a
  tail, painted as Marmalade, a ginger tabby; residents.js turns the ginger to grey for the kitten of the lullaby. curious-doors.js and
  international-wing.js still build and steer their old shapes (which face +z) and are handed `kitten` by game.js: sit, walk, lap,
  `reach` (up at the scratching post) and curl.
- Crusoe, his dog, his three goats and Poll are sculpted figures too (26 December 2026, the owner's wish; `crusoe.mjs`, `dog.mjs`, `goat.mjs`,
  `parrot.mjs` in `scripts/figures`, `residents.test.cjs`). Crusoe is dressed as he sketches himself in the book (pg521, "Be pleased to take a
  sketch of my figure"): keep him to it, the short beard and the monstrous moustachios too (he used to have a long pointed beard, which is
  wrong). sculpt.mjs also makes parts directly (`sheet`, `tube`, `plate`, each `rigid` to one bone) for the umbrella, gun, saw, hatchet and
  basket. crusoe-island.js still builds and steers the old shapes and hands each to `figure` (game.js's `figureOver`, which the kittens use
  as well); residents.js's `creature` gives them their coat in shells, eyes and fewer shells further off. The dog lifts his head for a reader and
  wags when patted; the goats' coats are cream, brown and pied from the one file.
- The White Rabbit (`rabbit` in residents.js, `rabbit.mjs`; 27 December 2026, the owner's wish) is sculpted too: a real white rabbit on his four feet with
  Carroll's pink eyes, a checked wool waistcoat (drawn in the shader, `kind` 9), a white collar, and his watch flying out on its chain. game.js still steers and hops the old
  shapes, at midnight and when Clio chases him (`?rabbit`); his bounds keep step with those hops (`HOP`): change both. He is fetched 20 s after a reader comes in, not at startup.
  The Velveteen Rabbit in the Evening Room the same day (`velveteen`, `realrabbit`), as the book describes him: keep to it. The toy is spotted brown and white, with
  boot-button eyes, sateen ears, seams, and no hind legs; the love he has had (`love`) fades him and lolls his ear. Real, he is the White Rabbit's form undressed (`shape` in
  `rabbit.mjs`), brown, his spots showing through; he sits up when a reader keeps still. late-rooms.js steers its old shapes and hands them to `figure`.
- Jonathan and the two younger tortoises on St Helena's lawn are sculpted too (26 December 2026, the owner's wish; `tortoise.mjs`, one file,
  after the photograph of about 1886 in the room). They have no fur: residents.js's `hide` draws the shell's seams and rings, on the same
  `PLATES` as the sculpture (a test checks), and the scales. `old` is Jonathan: his shell worn, his eyes a little clouded. He grazes, walks one foot at a time and
  puts up his head to a reader. st-helena.js keeps its old shapes, unseen, to answer the reader's look.
  Their lawn the same day (the owner's wish: beside them it looked cartoony; `growLawn` in st-helena.js, `st-helena-lawn.test.cjs`), by
  island-camp.js's kit: mown grass, tufts, a dry-stone wall, New Zealand flax, agapanthus, two Norfolk pines, a teak bench and turned pillars. All round
  is one painted picture, `assets/pictures/sthelena-view.jpg`, made by `scripts/st-helena-view.py` (run by hand, about 45 s: a height map washed in
  after Daniell's drawing of 1794 in the room), north to east to south to west; `VIEW_FOOT` and `VIEW_SKY` in st-helena.js are its colours at foot and top:
  keep them the same if it is painted again. No lights added.
  The garden room the same day (the owner's wish: bare white boxes and black sticks; `furnishRoom`, `bookcase`, `craftTable`, `craftChair`): green walls
  over a painted dado, a boarded ceiling, worn flags, a rush mat, two mahogany bookcases, a turned table and chairs, blinds rolled up between the pillars,
  ferns in pots, and the room's lamp in a brass lantern. The four brass plates are lettered and hang on the south wall (they used to be blank, behind the
  books). Its shades are set darker than they look: the lamp and exposure bleach anything pale.
- The Galápagos the same day (the owner's wish; `galapagos-shore.test.cjs`): made again by island-camp.js's kit, as St Helena was. The tortoise is
  Jonathan's sculpture bent into a saddleback (`saddled` in residents.js, after the Cassell's plate in the shelter), a long neck, eating a fallen
  pad and putting up his head to a reader; a sea lion asleep (`sealion.mjs`) and nine marine iguanas in one InstancedMesh (`iguana.mjs`, `SPOTS`). Black sand, a flow of
  lava that is level where an iguana lies (`lavaAt`), crabs, prickly pears grown to trees, palo santo, a shelter of a ship's timbers under palm. The view is
  `assets/pictures/galapagos-view.jpg` (`scripts/galapagos-view.py`, by hand, about two minutes); the sea laid flat out to the ring carries the same
  picture as seen from the middle of the beach, so there is no edge between them: change `EYE`, `HORIZON` or the sea's height in both. Colours are set much darker
  than they look (`dim`): the lamplight turns wood and rock orange. No lights added.
- Crusoe's camp and island (`island-camp.js`, `crusoe-island.test.cjs`, 26 December 2026, the owner's wish: beside the sculpted figures it was
  boxes, cones and cylinders). crusoe-island.js says what stands where, what blocks and what answers; island-camp.js makes each thing, with no
  files: `kit(x,y,z)` gathers shapes in the island's own metres (`grid`, `pole`, `plank`, `lathe`, `stone`, `blade`), coloured by the vertex,
  and `mesh` stands them at x, y, z, which must be the thing's own place or the reader's look misses it. Grained things take `solid`, mottled
  ones (`plain:true`) `soft`, the beach `sandy`. The camp is as the book has it: two rows of stakes with the ship's cable between and turf
  outside, a tent under a rock with the cave behind, a short ladder (leaning by a gap left for readers), a table and chair. The whole
  island is built a piece a frame from the boathouse (`makeIsland`), and is a few merged meshes and three InstancedMeshes (fronds, scrub, grass); shade on the sand is painted (`shade`), flames are drawn; no
  lights added.
  The boathouse the same day (the owner's wish), by the same kit: `raiseHouse` in crusoe-island.js, a piece a frame while the reader is still in
  the hall. Boards between posts under a trussed roof, a plank jetty on roped piles, its three lamps now lanterns hung from the beams, a boat
  turned over on trestles, nets, casks, creels, oars, a bench and an anchor. The night has stars (`nightTexture`, laid over the painted
  dawn and let go in `applyAtmosphere`), and the sea's ripples no longer make a lattice.
- Clio climbs (6 December 2026, the owner's wish; `clio-errands.test.cjs`): now and then she walks to the foot of something
  and is up it (`goUp`, kinds in `UP`): on top of the long bookcase nearest the reader (`HIGH`, y 7.71), along the gallery
  handrail (`RAIL`, x 11.5, z 16.2–28.2, there and back), or, on real full-moon nights (exploration.js `moonPhase`, or
  `?fullmoon`), on the ledge of the north window at x −4 (`SILL`, the one with open floor before it), frost on it in
  December. A reader who looks straight at her up there gets a line, and the times are counted (`athenaeum-clio-heights`).
  The secret: once in a long while she is asleep on top of the great globe (`GLOBE`, y 2.77, the sphere's top); going
  up to her, or petting her, finds her for good (`athenaeum-clio-globe`; `?clioglobe` sends her within seconds), and the
  card opens the Just So Stories (2781) at The Cat That Walked by Himself. `?debug` gives `__athenaeum.clioCorner.cat`.
  All the Christmas season she now and then inspects her stocking (errand `inspect`, 6 December 2026): a look, her nose in
  the toe, a pat that sets it swinging (christmas.js `stocking.nudge`), and her verdict; with treats in it she has them.
- The mouse's reading room (`mouseHole` in game.js, 5 December 2026): a mousehole in the skirting of the hall's west wall
  between the round door and the Kipling case (x −18.74, z 26.3), its doorway painted as a lit room; outside, a mat, a
  thimble, a matchbox with Alice open at the Mouse's tale (`MOUSE_TALE`, checked against pg11) and a candle stub (drawn
  flame, no light). A mouse reads on the thimble and is through its door when a reader comes within 2.2 m. Drawn at a
  mouse's size and scaled 2.6, as the hall's things are larger than life. Its card opens Alice at the page.
- Clio, the library cat, is sometimes found asleep in the Irish Room, the Poe Room, a wing reading room or her own gallery (under her portrait, one time in four) (the same
  cat moved and curled up; `?clio` makes it every time). The librarian stays in the Grand Hall. She is also found with
  the kittens: on the attic rug inside the train's track, and on the children's room floor (half the time in the
  Ukrainian room, always when the reader comes in by the little yellow door). When the reader comes near, the kitten
  trots over and curls up against her (`meet` on Marmalade and on `internationalWing.kitten`) and Clio washes its ears.
  Her lines show outside the hall only while she is asleep in the reader's room (`clioCorner.away`; otherwise
  `showNotice` keeps her news to the hall).
- Christmas (`christmas.js`, 4 December 2026, the owner's wish): from 1 December to Twelfth Night (6 January), or any
  day with `?christmas` (`?room=christmas`, `advent`, `christmas-tree`, `advent-calendar`), in the Grand Hall's
  west half, left of a reader coming in: the tree in the floor at x −13, z 13.5, between the Austen Room's door and the
  west wing's (moved on 19 December 2026 from before the Time Laboratory's door, which it hid; from the rug it hides
  neither Spitzweg's Bookworm nor the round door), the calendar against the south wall between the Time Machine's and
  the Irish Room's doors (spread out on 5 December 2026: bunched in the floor with the toy cupboard, they looked cramped). A tree dressed as in the 1840s after the Illustrated London
  News's Windsor engraving of December 1848 (drawn candles whose flames flicker, gilt walnuts, apples, paper cornucopias,
  little books, all InstancedMeshes; a star; parcels; a red baize skirt; no light); a second look offers Andersen's The
  Fir Tree. Beside it the Advent calendar: twenty-four doors (`ADVENT`), each opening from its own day (`?advent=N` acts as
  N December) on a picture drawn by the library and a Christmas passage from a book always on the shelves; again, and
  game.js's `openBookAt` (shared with the Room of Books Within Books) opens the book at the page. A test checks every
  passage against the bundled text. Doors opened are kept for the season (`athenaeum-advent-<year>`, December's year);
  all twenty-four light the cabinet's star (`athenaeum-advent-complete`). A door's passage, and the tree's note, show in game.js's link card (`showCard`, `openLinkCard` with `go`: its button opens the book at the page), not a notice, which cut long passages off. Clio's errands then include `tree` (up on a low
  branch, batting the gilt walnut on its thread) and `skirt` (asleep on the tree skirt, her throne).
  Clio's stocking (`STOCKING`, 5 December 2026, the owner's wish) hangs low on the chimney breast west of the hall's fire,
  CLIO on its cuff; from Christmas morning to Twelfth Night (or `?stocking`) a twist of treats is in its toe, once a season
  (`athenaeum-clio-stocking-<year>`): Clio fetches it herself (errand `stocking`), or comes when a reader shakes it
  (`callCat`). Frost (`HALL_WINDOWS`) grows in from the edges of the hall's four north windows a little more each day of
  December (one drawn texture, no light; `?advent=N` shows N December's) and stays to Twelfth Night.
- Christmas sounds (`christmas-sounds.js`, `christmas-sounds.test.cjs`, 24 December 2026, the owner's wish), in the same season
  (`?carols` brings the singers within seconds). Heard through the Grand Hall's north windows, one at a time with gaps of a
  minute and a half or more: carol singers (`CAROLS`, the U.S. Army Band's chorus, public domain), a sleigh, and church bells
  (`scrooge-bells.ogg`); Christmas Eve starts with Silent Night, Christmas Day with the bells. Muffled from the rug, clearer
  nearer the windows (`through`); faintly in the Christmas parlour too; never over a record, an audiobook or a menu. On a stool
  under the windows (`STOOL`), mince pies: KNOCK ON THE GLASS asks for a carol, GIVE THEM THE PIES sends the singers home for the
  visit (`athenaeum-carols-home`, sessionStorage), a fresh plate brings them back: it is the way to turn them off, so keep it. By
  the gramophone (`STAND`, between it and the Austen Room's door) a stand of four old records (`RECORDS`: Edison's Carol
  Singers, Schumann-Heink's Stille Nacht, Prince's Orchestra 1912, and Koshyts's Ukrainian choir singing Shchedryk in New York in
  1922), played through its horn; a record and a book read aloud stop one another. Carols are decoded one at a time at 24 kHz;
  records stream. Low-bandwidth mode fetches only what the reader asks for. No lights. Recordings by `scripts/fetch-sounds.mjs`.
- What goes after Twelfth Night, by itself (28 December 2026, the owner's wish; `season-over.test.cjs`): the tree, calendar, stocking,
  hat, frost, sounds, records and toy cupboard, on 7 January by the reader's own clock. The journal and the plan list the Christmas parlour only
  in its season (`season`; its link works all year), and the board's DINNER notice is up only in December. Scrooge's chambers were put away for good on 29 December 2026 (below).
- New Year in the Grand Hall (`new-year.js`, `new-year.test.cjs`, 24 December 2026, the owner's wish): at midnight on New Year's Eve, by the
  reader's own clock, the ebony clock strikes twelve (made with oscillators, no file) and the hall's three stopped clocks (`exploration.dials`)
  go for one minute: their hands run on to twelve, tick once and turn back to their books' hours (`shown`, worked out from the time alone;
  with less motion they do not sweep). Then the church bells ring outside (`christmasSounds.ring()`). Once a year
  (`athenaeum-new-year`), waiting up to five minutes for a reader who is reading or elsewhere; `?newyear` brings it about twelve seconds
  after the reader is in the hall, on any day. From 31 December to Twelfth Night a card under the ebony clock (`CARD`) has the bells of
  Tennyson's In Memoriam (shelf `new-year`; `VERSE` is checked against the text) and opens the book there. No lights. On the notice board
  (lived-in.js) the season's notice announces it from 27 December, and DINNER points to the Dinosaur Gallery without giving its secret away.
- The Christmas parlour (`christmas-parlour.js`, x 3600, z 0; `?room=christmas-parlour`, `nutcracker`, `stahlbaum`,
  `mouse-king`, `christmas-room`; 4 December 2026, the owner's wish): the Stahlbaums' parlour on Christmas Eve in
  Hoffmann's Nutcracker and the King of Mice. In season (as `christmas.js`, or `?christmas`) a glass-fronted toy cupboard
  stands in the hall (`HALL`, against the west wall under the Hatter's stopped clock, between the Austen door and Spitzweg's Bookworm): the
  nutcracker on its shelf bows, the doors open and the reader steps through; in the room, Marie's cupboard on the south
  wall (THE GRAND HALL) leads back. Inside: striped paper, a tall tree hung with gold and silver apples, sugared almonds
  and tapers (instanced; the story's tree stood on a table, and the card says so), a fire (flickering) and a candle
  chandelier (the two lights), the wall clock with the gilt owl, a window on a snowy street, the table of presents (the
  castle, the hussars, the doll, the nutcracker in his violet jacket, who cracks a nut), an armchair by the fire and
  Marie's little chair (seats). Shelves `christmas-books` (north wall) and `christmas-fireside` (west, ghost stories) in
  `data/new-books.js`. The secret: something scratches behind the skirting by the window; looking at the mouse-hole there
  shows the Mouse King's seven crowns and leaves Ewing's Serapion Brethren (`christmas-crowns`, 31820, which holds the
  tale; Gutenberg has no English Nutcracker on its own) on the hearth, found for good (`athenaeum-christmas-mouse-crowns`;
  `?crowns`); its card's button opens the book at the tale. Every quotation (`QUOTES`) is checked against pg31820 by a test.
- Now and then (every five to ten minutes, with the reader in the hall and within 16 m of her) the White Rabbit runs
  close by Clio and she chases it (`CHASE` in Clio's errands, kind `rabbit`), the rabbit through the west wing door to
  its little door, Clio only as far as the threshold (`CHASE_STOP`), where she sits with her tail lashing. She never
  catches it. The midnight rabbit comes first; showing the reader something comes before a chase; `?rabbit` brings
  one within seconds.
- Back ways (`passages.js`): short passages join neighbouring rooms behind doors, so a reader can wander without
  going back to the Grand Hall: the Cellar Stair (Poe Room ↔ Irish Room, down), the Night Corridor (English Reading Room
  ↔ Poe Room), the Long Gallery (Medicine Room ↔ English Reading Room; the Map Room's walls are hung edge to edge, so it
  is reached through the Medicine Room), the Back Stair (Burns Room ↔ Austen Room, up), the Stacks Stair (Burns Room ↔
  Room of Books Within Books, up), the Servants' Passage (Evening Room ↔ Periodicals Room, with the Set Texts Room's door
  halfway), the Sorting Corridor (Room of Chance ↔ Lost Property Office) and the Coppermine Trail (Canadian Room ↔ Arctic Room, 28 November 2026: a trail painted from spruce in the snow over the
  tundra to the frozen sea, `paint:'north'`; mileposts for Fort Enterprise, Akaitcho, Hearne at the Coppermine and the Arctic
  Ocean in 1821, saying only what is attested, quoting nobody; doors in both rooms' north walls), the Portage (Walden ↔ Canadian Room: a trail,
  `kind:'trail'`, its walls, floor and sky painted from Walden's summer through September's leaves to snow, as Thoreau went
  to Canada in 1850; mileposts and his palm-leaf hat carry his words from A Yankee in Canada, pg70123, checked by a test;
  footsteps are soft there). Walden has no walls, so its end is a door standing in the pines west of the clearing at
  `SPOTS.trail` (an end with `spot:'trail'` takes its place from the room's `trail`); the Canadian end is at the east end
  of that room's south wall. The Homestead Stair (Emily Dickinson's room ↔ Walden, down: her bedroom was upstairs at the
  Homestead; its door in her west wall south of the window, its Walden end a white door by the road north-west of the
  clearing, `SPOTS.homestead`) joins the Long Corridor's rooms to the western ones; the Stoa (the Latin Reading Room's
  east wall, north of its door to the Italian room ↔ the court at Ephesus, `stoa` in celsus-room.js, between the
  cypresses on the west wall) joins the International Wing to them. The Latin room is reached through the wing
  (`activateRoom`), and the wing's books are fetched while the reader is in the Stoa or the court (`wingBooks.near`).
  These two came from a plan of every room's ways in and out (20 November 2026): 30 of 68 places were dead ends. The rooms reached by air (the Nights, the
  African room), by boat (Crusoe's island) and by rocket (Moon, Mars) stay that way, at the owner's wish (a test checks).
  Each door is a wall and a distance along it (`ends`), measured clear of the rooms' shelves and pictures; a door is hung
  only while its room is built, and a passage is built when entered and freed 25 s after. Passages stand at x 1200
  (z −600, 40 m apart), floors between y 0 and 3 (below 0 wakes the basement). One lamp, the module's own, moves to the
  passage in use. Rooms export `activate` so a passage can build the room before the reader steps in. New back ways:
  add them to `PASSAGES`, the journal's "Back ways" group and `room-ambience.js`.
- Nineteen more back ways (25 December 2026, the owner's wish: the mountain, the Uncatalogued and other rooms had no way on;
  `back-ways.test.cjs`), after the quarters in `PASSAGES`: the Shepherds' Path (mountain ↔ polonyna) and the Spring Path (Forest
  Song ↔ polonyna), trails with their own painting (`paint:'high'`, `'wood'`); the Mending Stair (Uncatalogued ↔ Bindery), the Staff
  Stair (Librarian's Office ↔ Uncatalogued), the Road of the Books (House of Wisdom ↔ Alchemist), the Strata Stair (Time Laboratory ↔
  Dinosaur Gallery), the Clockmaker's Stair (Horologist ↔ Time Laboratory), the Spice Passage (Gastronomic Athenaeum ↔ Indian Room), the
  Luggage Passage (Departures ↔ Lost Kingdoms), the Candle Stair (Gothic Parlour ↔ Ghost-Story Parlour), the Armoury Passage (Fighting School
  ↔ Gothic Parlour), the Glass Passage (Garden Room ↔ Night Conservatory), the Nursery Stair (Drawing Room ↔ Attic), the Seventeen Steps
  (Inquiry Room ↔ Consulting Room), the Gangway (Chart Room ↔ Extraordinary Voyages), the Open Question (A Room for Doubt ↔ Unwelcome
  Spines), the Dark Passage (Camera Obscura ↔ Picture Palace, behind the projection box), the Passage of Things That Never Were (Books
  Within Books ↔ Boullée) and the Cat's Way (Clio's gallery ↔ Attic, a cat flap at each end). Rooms built in game.js are wrapped in
  `moreBackWays`. Doors with no wall stand at a spot the place keeps (`polonyna`, `mountainDoor`, `volynDoor`, `pathDoor`, `withinDoor`,
  `palaceDoor`; `step` is how far out the reader is put). Their `runner` is a quiet blue, green or grey, never red. Still with one way in, for want of a clear wall:
  the Basque Room, the Railway Room (it is off the Station Subway) and Nemo's salon and Lilliput (reached their own way, like the islands).
- The quarters (`passages.js`, kind `quarter`; 28 November 2026, at the owner's wish): the rooms gathered by where their
  books come from, each quarter named on gilt boards over its bays in the Long Corridor (`QUARTER_SIGNS` in
  long-corridor.js). Two have halls, built like the back ways (x 1200, z −1000 and −1040): Britain and Ireland, through the
  corridor's east sixth bay (`britainDoor`), with doors to the Irish, Burns and Austen Rooms, and at
  its far end the Waterford room's; and the
  Americas, through the west third bay beside Dickinson's door (`americasDoor`), with doors to Emily Dickinson's room,
  Walden Pond (a door in the pines at `SPOTS.quarter`), the Canadian Room and the Poe Room. A side door is `side` and
  `along`; a plan of the quarter hangs on the far wall. Only the Irish, Canadian and Poe Rooms and Walden have a door back
  into the hall (their `wall`/`at` were measured clear of shelves and looked at); rooms with no wall to spare (Burns,
  Austen) or already on the corridor (Scrooge, Dickinson) are gone into by their own `enter()` (`enter:true`). Old
  Libraries (Boullée's drawing and Celsus) and Islands & Seas (the bottle shelf) are already together in the corridor and
  have only boards; the islands reached by boat, globe, model or ship keep those ways only (the owner's rule), and the
  Islands board names them. A test keeps all of this (`passages.test.cjs`).
- Island bottles (`island-bottles.js`, `LINKS`): ships in bottles that join an island to a room, both ways, so the bottle
  shelf is not a dead end: Montserrat ↔ the Irish Room (a bottle on the mantel, right of the St Brigid's cross; in the
  house, a little shelf in the north-west corner, past the deed) and Norfolk Island ↔ the Australian Room (a little shelf on
  each north wall; the Antipodes are entered through their own `enter('australian-room')`). Each bottle stands only while
  its room is built (as the back ways' doors do), no light; looking in builds the other end and stands the reader before
  its bottle, facing it (`stand`). A test keeps each in its room, against a wall, and the reader facing it. Their cards
  say only what is so (St Patrick's Day a public holiday on Montserrat; Norfolk settled from Sydney in 1788, Australian
  since 1914), and the Faroe Islands ↔ the Burns Room (the bottle on the left of the Burns mantel, under the sampler; in the
  roykstova, a little shelf on the south wall east of the door: the steamers for the Faroes sailed from Leith, and Symington
  found Thorshavn's scenery like Loch Long's; the owner's suggestion, 21 November 2026). The islands also sail to one another from bottles on their tables, beside each bottle home (`table:true`):
  Pitcairn ↔ Norfolk Island (the Morayshire's voyage of 1856) and St Helena ↔ Tristan da Cunha (one South Atlantic
  territory; women from St Helena went out to Tristan in 1827). Every island now has at least two ways out. Pole to pole
  (28 November 2026): the Arctic Room's bottle, beside Erebus and Terror, sails for the polar hut (a little shelf inside its
  front wall, east of the doorway), and back; `antipodes.enter('antarctica')` builds the Antipodes and moors the
  expedition ship at the landing, so the sea way home still works. The Galápagos ↔ the Naturalist's Cabinet (28 November
  2026): a little shelf on the cabinet's east wall between the specimen cabinet and the door, and one on the east wall of
  the island's shelter south of the whalers' shelf; the Beagle sails both ways. Tahiti ↔ Pitcairn (11 December 2026): table bottles in both, the Bounty's way.
- Exploration (`exploration.js`, loaded just before `passages.js`; wired at the end of game.js as `exploration`): small
  things that make wandering worth it, none with a light of its own. A room not yet found is heard through its closed door
  (`DOORS`, room-ambience.js `leak`: muffled, quieter, one at a time). Now and then the night porter's lantern (no light,
  no figure) appears ahead in the hall and goes towards a door not yet opened, waiting if the reader falls behind; it goes round the shelves
  (`gridPath`, A* over a grid of floor a reader could stand on, surveyed a slice a frame; then `smoothPath`). The
  journal's plan keeps the reader's route (`athenaeum-hall-route`), a compass, and "here be dragons" while it has blanks.
  Dust drifts towards a mystery not yet recorded (`DRAUGHTS`). Footprints: the reader's own in the basement, memory rooms
  and tunnel, and an earlier reader's from the hatch to the narrow door behind the pipes. A brass despatch tube on the hall's
  west wall at z −16.9 drops a capsule every few minutes with a slip saying how to find a room (`HINTS`; a room behind
  another only once that one is found). A book picked up may have a pencilled note pointing to its room (`MARGINS`). Until the Book of Kells has been opened
  (`athenaeum-kells-seen`, set in game.js), the tube sometimes sends a slip to its case and a Celtic or Irish book picked up
  outside the Irish Room may carry a note pointing to it (`TREASURES`). Closing
  time (`dimFor`): from 22:30 the west wing's lamps dim, from 23:30 the east wing's, from 00:30 the hall's (to 55%, back by
  06:00), and the reader carries a lantern (seen in hand) there and in the dusty places. The moonlight follows the real
  moon (`moonPhase`; the time label names it), and the Antipodes skylight turns with the sky over Sydney. Three stopped
  clocks on the hall's walls (Havisham's over the Long Corridor's door; `CLOCKS`: Havisham's twenty to nine, the Hatter's six o'clock, Poe's ebony clock at
  midnight; quotations checked against the texts) are found for good (`athenaeum-stopped-clocks`). The explorers'
  anteroom (x 1320, z 320, freed like the basement; `?room=explorers`) is through the kit locker in the Map Room's
  north-west corner: kit on its pegs, a sledge, a chart left blank (Conrad, checked against pg219), the map-voyages shelf,
  a camp chair, and a ledger of departures the reader can sign (`DEPARTURES`, `athenaeum-departures`). 
- The Arctic Room (`arctic-room.js`, x 1320, z 262; `?room=arctic`, `franklin`, `north-west-passage`, `victory-point`,
  `erebus`): the great cabin of a ship wintering in the ice, through a planked door at the east end of the explorers'
  anteroom's north wall, past the kit pegs (hung only while the anteroom is built; `exploration.anteroom.build` builds it
  for the way back). The Antarctic is the polar hut's; this is the north (the owner's choice, 20 November 2026: split
  the two poles). 12 m wide since 28 November 2026 (it was 10, and had no wall to spare). Painted panelling under deck beams, stern windows on the frozen sea, a sister ship housed over and the
  aurora (painted, no light), a settee under them and a captain's chair at the chart table (seats), the chart of the
  archipelago with The Frozen Deep open on it (`arctic-table`), the box stove (its glow flickers), one hanging lamp (the
  room's one light). Shelves `arctic-passage` (west: after the library's Franklin and Hearne, `OWN`), `arctic-inuit` (east)
  and `arctic-pole` (south, either side of the door, after its Henson and Farthest North II) in `data/new-books.js`. The
  Franklin card keeps the Inuit at the heart of the story (Rae 1854, Schwatka, Erebus 2014 and Terror 2016 found with
  Inuit knowledge, Kamookak, Kogvik). The secret is the cairn on the sea chest: lifting its stones finds the tin and the
  Victory Point record, Gore's form of May 1847 and Crozier's margin of April 1848 (`RECORD`, checked against M'Clintock's
  text, pg37669, by a test; every “quotation” on a card or notice must be one of them), and leaves In the Arctic Seas
  (`arctic-record`) on the chest, found for good (`athenaeum-arctic-victory-point`; `?victorypoint`). Notes call the
  people Inuit; old titles keep the word of their day. Erebus and Terror (the owner's wish, 28 November 2026): models of
  the two ships in a glazed case on a low cabinet against the north wall, west of the stern windows (`buildShips`, card
  `ships`: bomb vessels, Ross's Antarctic voyage of 1839–43 and Mount Erebus and Mount Terror, Franklin's of 1845, the wrecks
  found in 2014 and 2016 with Inuit knowledge); beside them the ship in a bottle that sails for the polar hut (Island
  bottles). East of the windows, the Coppermine Trail's door to the Canadian Room (Back ways), sized for the low cabin.
- The doors between the Grand Hall and each wing (x ±19) are a two-volume set of giant books (`wingVolume` in `game.js`):
  THE WEST WING (or EAST WING), Volume the First and Volume the Second, spines at the jambs, gilt fore-edges meeting in the
  middle. As the reader comes near, each block of pages gathers into its spine and each cover swings into the wing like a
  leaf of a double door, its first leaves fanning after it (marbled endpapers inside). A cover is half the doorway wide
  (3.68 m), so its swing clears the reading tables at x ±28 and the doors on the wings' walls: a single 7.8 m cover would
  hit them (a test keeps the width). Covers, endpapers, page and edges are drawn once and shared; spine bands are instanced.
- Pictures in books (5 December 2026, the owner's wish): a book listed in `data/book-pictures.js` (by number) shows a
  Pictures (n) button in the reader that opens the picture card on each picture printed in an old edition, with the
  library's caption and a credit. They come from Gutenberg's own illustrated HTML editions, by
  `scripts/fetch-book-illustrations.mjs` (Book illustrations workflow, into `assets/illustrations/<id>`): list a Gutenberg
  number in `SURVEY` to get numbered contact sheets, look at them, put the chosen `src`s in `CHOSEN` (`from` names
  another edition), then remove the sheets. First four: Leech's Carol (46, its own edition), Rackham's Alice (11, from
  28885), Rhead's Treasure Island (120, its own) and Paget's Holmes (1661, from 48320; the Twisted Lip's "Lascar" picture
  left out). `book-pictures.test.cjs` checks every quotation in a caption against the book's text and every printed
  caption against the edition's survey. The card's buttons are in English, or Ukrainian and English for the Ukrainian
  rooms (`pictureCardLabels`); on a phone held sideways the picture sits beside its caption. Tenniel's Through the Looking-Glass (12, 12 December 2026) comes from Commons instead, as Gutenberg's HTML has
  none: fifteen whole pages of the Polona copy of Macmillan's 1907 edition, fetched by `scripts/fetch-maps.mjs` as
  `tenniel-*` (entries marked `commons`, which the test checks against `pictures.json`). Not yet chosen: Tom Sawyer, Huckleberry Finn, the Jungle Book (its 1908
  Detmold plates are not public domain everywhere).
- Ask the librarian (21 December 2026, after a library wrote that a book sent them out to Project Gutenberg and that
  listening seemed to lead off the site): the button on a book in hand shows its note for a few seconds, as it always
  has (a card with questions and a letter was tried the same day and taken out again at the owner's wish: too busy).
  The reader's source link, About this edition, opens the book's own page in the library (named by `book-page-name.js`,
  shared with `scripts/book-pages.mjs`; asked for once with HEAD, falling back to the source's own page). The audiobook
  player streams from `https://archive.org/download/` directly, tries a failed chapter once more after 1.5 s, then says
  it could not be reached (▶ tries again), and credits LibriVox's volunteers and the public domain. Never send a reader
  off the page to listen (`ask-librarian.test.cjs`).
- Plain text: `read.html?book=ID` shows any book as one readable page (linked from every book page and the reader). Reading
  cards (`reading-card.js`, `/card` on the visitors' book worker) carry bookmarks between devices by a four-word code.
- Keys & controls (29 November 2026): a card (`#controls` in `index.html`, `openControls` in game.js) lists every key, the
  touch controls and a controller's buttons, opened from the pause menu, from Settings, with ? or a controller's Select;
  on a phone the touch section comes first. A new key or button goes on it too (`controls.test.cjs` checks every key it
  names is handled). On a phone held sideways (`max-height:480px`) the touch controls are smaller and spaced further apart (5 December
  2026). Full screen is the pause menu's button and F (hidden where the browser cannot). Controllers use the
  Gamepad API's standard layout, polled only while one is connected: `padMoveX`/`padMoveY` walk as the touch stick
  does, the right stick looks, and when the reader is not walking the d-pad and A steer the topmost open panel (`PANELS`).
- About the library (`#about` in `index.html`, `openAbout` in game.js, `about.test.cjs`, 28 December 2026, the owner's wish): a card in the pause menu, above
  Support the library, says what it is, that it was made by an Irish librarian (the owner's words: no name there) and where its things come from; its number of books
  must match the catalogue's. The sound on/off switch it took the place of is now first in Settings (`#soundOn`), the only one a phone has.
- Looking with the mouse (`mouse-look.js`, `mouse-look.test.cjs`, 22 December 2026, the owner's wish: the view could pan
  quickly and suddenly): the mouse's reports are gathered and `turnByMouse` in game.js turns the view by them a frame at a
  time, about 30% slower than before. A false jump while the pointer is held, the first reports as it is taken, and most of
  what was moved while a frame stalled are let go, so the view never whips round. A drag let go of outside the window ends.
  No click is needed first (28 December 2026, the owner's wish):
  browsers give a page the pointer only within a few seconds of a click or key, and the click on Enter is past once the library has loaded, so until it is held the view
  follows the arrow (`mayFollow` in game.js) and the first walking key takes it. Settings has How fast the view turns (`#lookSpeed`, 25 to 250%, `athenaeum-look-speed`), for mouse, touch and controller.
- Every chair, sofa and bench is one of the library's seats: build it with `chair()`/`sofa()`/`bench()` in game.js, or
  pass `registerSeat` into a room module and call it (with `bookIds`, an array of that room's books' numbers, not a function; push the parts
  onto the room's list so they are freed with it). `?debug` exposes `__athenaeum.seats`.
- The Grand Hall's stair and the wall under the roof stair are the hall's own sandstone (`hallWall`; 22 December 2026, the
  owner's wish: they were a dark drawn brick, `masonryTex`, that looked out of place), each stair block meeting the next. The
  same day the wall beside each wing door was closed (a metre was missing at z 9 to 10, and a slit under the lintel, and the
  outside showed), and the secret portrait, which had come down through the gallery floor, was hung on the gallery alone
  (2.4 m by 3.6): the opening behind it is at gallery height and the wall below is whole.
- The grand staircase (`grand-staircase.js`, `grand-staircase.test.cjs`, 24 December 2026, the owner's wish: the gallery stair was bare
  blocks between posts with no handrail, and a blank wall towards the hall). It dresses the stair where it stood: `floorHeight` keeps its
  slope, the sandstone core is still game.js's, and only the foot is new floor (`SWEEP`, `sweepFloor`: the lowest three steps run round the
  newel in ellipses, out into the hall to x 10.2). Its hall side and the owl's newel are solid (`BLOCKS`): before, a reader could walk
  into the stair's side and be lifted onto it. Thirteen rises; a blue runner under brass rods (one drawn tile); a turned balustrade (one
  InstancedMesh) carried on along the gallery, whose rail stays at y 7.02 for Clio; Clio and an owl in bronze, each holding a drawn lamp;
  a wall rail. In its side, four bookcases that climb with it (`BAYS`, books drawn at half size) hold twelve of the library's own books
  with a staircase in them (`LINES`; the plate ON THE STAIRS opens one at its page, a different one each time). lived-in.js leaves
  these books alone. The secret: a thin book, How Many Steps?, quotes Holmes to Watson; a reader who has been up to the gallery
  (`athenaeum-stair-climbed`) and asks again is told thirteen, and the drawer beneath opens on the Adventures (1661), for good
  (`athenaeum-stair-counted`; `?steps`). Quotations are checked by the test. It is built before `publicFinish`, for the hall's woods. No
  lights. The sign on its post moved to x 9.6, z 7.5, clear of the foot and the books.
- The upper gallery runs along the Grand Hall's east side south of the stair (x 11–19, z 16 and beyond): `floorHeight` gives
  that floor as the gallery's (y 5) to a reader up there and as the hall's (y 0) to one on the ground (by the reader's own
  height), so the space under it is walkable; a ground-only collider stops readers at the stair's masonry. In its south-east
  corner is the cupboard under the stairs (`stairCupboard` in game.js): a walnut door that opens on brooms, a candle stub and
  The Circular Staircase. A door at ground level needs open hall floor in front of it (the Austen Room's test checks its own
  approach against `floorHeight`).
- The fallen book (`fallenBook` in game.js, 4 December 2026): a new reader's first seconds begin with something
  happening, not instructions. As the first-visit tour starts, a book (one of `LURES`: Alice, Pride and Prejudice, The
  Celtic Twilight, an Arabian Nights, Treasure Island, whose line sends the reader to its map in the Map Room) falls through the lamplight onto the entrance rug ahead (`AT`, clear of the tour
  box and of Clio's path), with a thump, a breath of dust and a soft pool of light (no light of its own); Clio goes and
  sits beyond it, and the tour's first step is "Something fell. Go and see". Its cover holds a pencilled line to a room
  off this hall, shown in the tour's own box (`tour.aside`), so the first book hands the reader a first door. The
  marginalia leave it alone (`pencilled`). Umami counts `First Book Opened` once a reader (`when`, `how`).
- The cover's line (`#tagline` in `index.html`, 5 December 2026, the owner's wish): under the title, one of `LINES` at
  random, then the next every 6.5 s, faded (no fade for a reader who asks for less motion), until the library is
  entered. Every line says only what is so of the library; keep them short enough for a phone (`taglines.test.cjs`).
- The room welcome (`WELCOME` in game.js's tour, 5 December 2026): a first-time reader who arrives by a `?room=` link
  (how most letters bring people in) gets three steps in the tour's box (how to move, that things have cards and rooms
  keep secrets, that the way out leads on and R goes to the Grand Hall), done for good (`athenaeum-room-welcome-done`);
  the full tour, with the fallen book, then waits for their first time at the hall's entrance. Skipping the welcome
  skips the tour too. Its second step counts a use through an `interact` wrapper kept outermost (`room-welcome.test.cjs`).
- The way up to the roof garden is signed (29 November 2026, the owner's wish: readers arrive facing north and never
  saw the stairs, off to their right under the gallery). The stairs stay where they are (`roofWay` in game.js): a board
  THE ROOF GARDEN hung under the gallery's edge facing the rug, a second board, THE ROOF GARDEN, hung from the beam over the roof stair's foot facing the gallery (11 December 2026, with a moon in the arch's sky; the gallery's brass lamp, which hung at head height before the stair, now hangs high over the librarian's side table on a rod), a sign on a post at the gallery stair's foot, lanterns on
  the newels of the roof stair, the roof garden's wisteria trailing over the gallery rail and down beside the arch, and a
  pale night sky with stars in the arch at the top of the roof stair, fading as the reader climbs into it. No lights.
  The roof stair goes up inside a small stair house (`stairHouse` in game.js, 25 December 2026: past the hall's south wall it stood in the open,
  and a reader saw the bare outside of the building): blue stone walls, a sloping ribbed ceiling, sloping handrails, an arch at the top onto the
  garden, dark stone and lead outside. The garden is built and drawn from the third step on (`onRoofWay`). No light.
- The two return-and-discovery tables either side of the rug are 4.6 m long, centred at z 5.4 (`RETURN_TABLE` in game.js:
  shortened from 7 m on 29 November 2026, and the private study carrel east of the rug taken out, at the owner's wish, so
  the gallery stair shows from the entrance; moved 3 m north that day, they blocked the way to the wing doors, so they
  went back south). Their model table is stretched to the full 3.2 m depth everything on them was placed for (it had
  shown 1.9 m, so the return slips hung off the west edge), and the two armchairs are drawn up to the tables' outer sides
  (`RETURN_CHAIR_X`), clear of the gallery sign's post (4 December 2026: the east chair stood a metre off its table, the post
  through its back). Also taken out that day: the book trolley, the wandering Wendigo, and the gallery's book outside the
  portrait door (the mystery `book-balcony`, so the hall has ten). What stands on and beside them (the lamp, stamp and
  slips, the reading stand, the collection display, the invented return histories and the two chairs) is placed from it.
- Lived in (`lived-in.js`, 11 December 2026, the owner's wish: signs that the Grand Hall is used; `lived-in.test.cjs`).
  Built at startup, no light of its own. Three of five seats (`PLACES`: the wing chairs, the fireside armchair, the two
  rain-window seats) are left a moment ago each visit: a book face down on the seat (READ opens it), reading glasses, a cup
  of tea on the floor (steaming, or cold with a ring), a scarf over a chair, the chair turned. Twelve shelf books stand
  pulled out (their `home` moves with them), three lie in a pile TO BE RESHELVED on the floor by a wing table, and one gap
  has a BEING READ slip. A reshelving trolley stands in the west wing (never the east since 20 December 2026: it stood before the panel to Verne's descent) with the night's route (`ROUTES`, one a night; before 6 am
  is the night before). On the gallery, a side table with the librarian's cardigan over its edge (the Gothic chair that stood in the way of the
  roof stair was taken out, 11 December 2026), a kettle, biscuit tin, a desk calendar and date stamp at today's date, sometimes Back in 5 minutes). A notice board on
  the south wall between the Periodicals door and the Ukrainian sign (`NOTICES`: the Thursday circle on The Moonstone,
  a glove lost in the Map Room, a chess mate in one, tonight at the Picture Palace, a seasonal notice, volunteers for the Uncatalogued);
  a notice that leads somewhere opens game.js's link card. Worn patches on the floor before the most-used doors, and a
  standing lamp left on between the north window seats (a lit shade and a pool), which SWITCH OFF puts out for the night
  (`athenaeum-lamp-left-on`). Traces of other readers here are invented, like the rest.
- The library's days (`day-book.js`, `data/day-book.js`, `day-book.test.cjs`, 30 December 2026, the owner's wish: something new each day, so
  that the hall feels lived in): sixty days that go round, a new one at six each morning by the reader's own clock (`dayOf`; `?day=N` shows one, 1 to 60),
  in runs of three that lead into one another (the leak, the lamp, Gerald the fern, the hen). Each has the night's entries in the day book, a ledger on a
  clerk's desk at the south end of the eastern returns table (`DESK`; it turns back a page at a time for a week); one thing left behind (`SPOTS`, made in
  `LEFT`), whose card takes the reader to the room it came from, after which the ledger says so (`athenaeum-day-returned`); the job in hand west of
  the rug (`WORK`, its front to the rug, made from `PROPS`); and now and then an evening just over, its chairs still out (`EVENT`), and marks on the floor.
  The librarian goes and sees to all this between their rounds (`JOBS`, `librarian`: they walk by the porter's grid; `pose` in residents.js bends or lifts their
  head) and from eleven at night may be asleep on their feet at the ledger. All invented, and made with island-camp.js's kit: no lights, no files. A new
  day: no weekday, month or season, nobody he or she, a room that `roomLink` knows, and a caption that says only what `PROPS` shows. Keep the job and the
  chairs off the rug and clear of the doors and the Christmas tree (a test checks all sixty).
- The Grand Hall's ceiling (`hall-ceiling.js`, 11 December 2026, the owner's wish; `hall-ceiling.test.cjs`): built at
  startup, no lights. Coffers between the old beams (fifteen across, rows of 2.25 m; walnut ribs and, since 24 December 2026, the wings' own ivory plaster panel in
  each, `plaster`, InstancedMeshes, skipped over the roof stair's head), and in the middle, between the four central beams, a
  gilt-framed opening on the sky over Waterford as it is now: the bright stars and their figures (`FIGURES`, J2000
  catalogue positions) placed for the real time (`altAz`; the zenith in the middle, north to the north wall, east to the
  right of a reader facing north, `onCeiling`), redrawn every minute, with their names; the faint stars and the Milky Way
  are the library's own. Thirteen coffers over the hall's doors carry that door's sign (`SIGNS`: the harp over the Irish
  Room, the sunflower over the International Wing, the cat over Clio's corner, the folded map over the unfolding map for
  the Map Room beyond it…), each with a card saying where it leads.
  The hall's focus looks only at things within 7.6 m of their own position, so the signs and the sky's four picking
  planes stand at y 5 with their geometry raised to the ceiling, and carry `reach` 20.
- Whimsy (13 December 2026, the owner's choice of touches; the game played a move a night was taken out on 14 December 2026, at the owner's wish; each a startup module, no lights). Authors' birthdays
  (`author-birthdays.js`): on a writer's day of birth (`BIRTHDAYS`, only writers in the catalogue, a test checks, and
  only days well established: New Style for the Ukrainians; nobody known only by baptism or tradition), every copy of
  their books in a built room wears a red ribbon and bow, with a candle stub beside it on the shelf (hidden while the
  book is carried), and the first time that day the reader is in the Grand Hall a notice names them and their age
  (`athenaeum-birthday-told`; `?birthday=MM-DD`). The rolling ladder
  (`library-ladder.js`): a brass rail along the long bookcase (x −10.55 to 10.55, y 6.85, in front of the top shelf),
  an oak ladder on it; RIDE THE LADDER climbs, rolls to the far end, squeals (recordings from Commons, `ladder-roll.ogg`, a
  rail trolley's wheels, and `ladder-squeal.ogg`, a hinge, lazy in game.js's `sampleDefinitions` and fetched when a reader
  comes near; game.js's `sound` stands in until they load), and sets the reader down there
  (`travelling` locks walking and the module moves the camera, as the book lift does; its feet are solid, `blocks`).
- The letter corner (`letterCorner` in game.js, 19 December 2026, the owner's wish; no title yet): the correspondence desk
  moved from west of the rug to the south-east corner under the gallery, beside the Restoration Fund box and facing it
  (`LETTER_DESK`, x 14.4, z 25.6, turned to face east; `writingDesk` takes a rotation, and the seat's yaw and collider
  follow it), on a rug of its own, with a pigeonhole cabinet of letters against the east wall south of the box (clear of
  the cupboard door's swing). Nothing stands north of z 23 there: the secret portrait swings open over that floor. The letters in the pigeonholes, the reserved chair's
  open book, and the pages on the desks and returns table are written on (22 December 2026, the owner's wish: they were bright and
  blank): `writtenPaper` in game.js, four shared drawn materials (a printed page, a letter, two envelopes), aged and darker
  than `MAT.paper`, whose strokes suggest words and spell none. Clio's
  pen errand now walks there on the porter's grid (`route`), and other-readers.js's spot on the desk moved with it.
- The reserved chair (`RESERVED` in game.js, 19 December 2026, the owner's wish: the floor east of the rug was cluttered
  and its translucent ghost unappealing): A chair reserved for someone absent stands in the letter corner under the gallery,
  where the fund box stood, facing the correspondence desk (it stood under Spitzweg's Bookworm for an hour, hid it and
  flickered). No ghost: the absent
  reader shows only by their book, open on a little side table beside the chair with a silver RESERVED card, turning a
  page now and then while a reader is within 22 m (`reservedBook`, ticked from `updateSeating`; no light). The Continue
  Reading stand moved a metre nearer the rug (x 7.4, z 18.4) so the letter corner shows from it (`reserved-chair.test.cjs`).
  The fund box moved the same day to the corner by the gallery stair (x 16.9, z 16.55, facing the rug, drawn at 0.85),
  its back to the stair's masonry and its front clear of the secret portrait's open leaf.
- The Library Restoration Fund box (`supportBox` in game.js, Light Another Lamp, three candles on its lid; its card sends readers to Ko-fi, `KOFI_URL`, since 14 December 2026 (suggested by the first donor; it was a direct Stripe link before, and Ko-fi takes cards through the same Stripe account)) stands in the
  corner where the gallery stair's masonry meets the east wall (x 16.9, z 16.55, facing the rug; 19 December 2026, the
  owner's wish; from 6 December it stood under the gallery beside Poe's ebony clock, and before that on the rug's west side). Its corner is dark (22 December 2026, the owner's
  wish, so its candles tell; `supportCorner` in game.js): painted shadow over the stone, floor and gallery's underside,
  thinner where the two burning candles reach the stone, a little warmth over it and a halo at each flame, flickering; no
  light, and no shadow in high contrast. The serendipity machine (by the west long bookcase, its dial to the fire)
  was dressed that day: plinth, cornice, corner columns, a gilt arch with an open book, a hand and two gears that turn
  (fast while the lever is pulled; `userData.turns` keeps them out of the static batches).
- The cellar, Below the catalogue (`cellar.js`, `cellar.test.cjs`, 22 December 2026, the owner's wish: it was bare). game.js's
  `buildBasement` still builds the shell, the desk with the redacted catalogue, the furnace, the bookcases, the ladder and
  the door to the memory rooms; `furnishCellar`, called before the zone is registered so that it is freed with the rest,
  gives it brick walls, a flagged floor and brick arches on four piers (`PIERS`), and: a rack of years laid down like wine
  on the east wall (`VINTAGES`: UNCORK A YEAR opens a book first published in it; the year must be the book's own); the
  furnace's front, its valves to rooms above (`DUCTS`) and a box of dead index cards to feed it; the drip bowls, each a
  different note (`BOWLS`); the library's retired signs (`SIGNS`); roots through the vault with small unripe books on them,
  kept clear of the sign WHAT LIES BENEATH. The secret is the ink well: WIND THE BUCKET brings up Verne's The Underground
  City (1355, the library's own), left on the stool beside it, found for good (`athenaeum-cellar-well`; `?bucket`).
  No lights added: the furnace's own light turned from green to firelight, the rest is drawn. Keep the way from the ladder
  to the narrow door clear, for the earlier reader's footprints (exploration.js).
- The serendipity machine's works (`serendipity-machine.js`, `serendipity-machine.test.cjs`, 22 December 2026, the owner's
  wish: a Rube Goldberg machine across the whole back of the long bookcase). The cabinet, dial, lever and tray are still
  game.js's `machine`; the module hangs the rest on the bare back of the three cases (z −17.45, facing the fire), in a
  group turned to face the reader, so `u` runs to their right (world x is −u). The lever sends a brass ball up a glass
  tube and along the top to the far end (`TUBE`); it rolls back (`TRACKS`) past three bells, a pair of scales, a paddle
  wheel and a screw, over the archway under a globe, into a card catalogue and on to a date stamp, while a very small
  librarian in a theatre turns one book down and lets the next through (the chosen book's own colour), which goes by tube
  (`CAPSULE`) into the cabinet. About nine and a half seconds (`TIMES`, played at `RATE`); pulling again skips to the book,
  less motion gives the old short pull, and leaving the hall finishes it. One pull in eight (`ERRATA_ODDS`, never the
  first; `?errata`) the wheel drops the ball in the ERRATA box and an odd book comes (`ODD`, core list only). Every moving
  part's place is worked out from the time alone (`pose(t, errata)`, which `?debug` can call as
  `__athenaeum.serendipity.pose(9.2)` to look at one moment). Fixed parts are one mesh a material; no lights: the bulbs and
  their glow are drawn; nothing is drawn while the reader is south of the bookcase. Keep it flat to the wood (0.6 m), keep
  the archway clear, and keep dark space between the parts.
- Door lamps and the hall's layout (`door-lamps.js`, 18 December 2026, the owner's wish, after an audit found the hall's
  doors small, dark and alike from where readers arrive, and the north half of the hall hidden from the rug). Each room's
  door off the hall and its wings (`DOORS`) has a brass bracket lamp either side (drawn shades and halos, no light), a
  warm line of light under the leaf with a fan of it on the boards, and over most of them a medallion with the room's sign
  (quill, newspaper, boat, harp, compass rose, open book, moon) and its name on a gilt board beneath, read across the
  hall; signs and names are one atlas each (eight cells: a ninth sign needs a wider atlas). The Long Corridor (Havisham's
  clock), the International Wing (its lintel) and the Room of the Day (its plate) keep their own and get lamps only; the
  Evening Room keeps its lantern. In the wings the lamps light the alleys' ends where the Map Room, English Reading Room
  and Evening Room doors stand. The hall-side leaves are painted in `LIBRARY_DOOR_COLOURS`. The long bookcase's middle
  case has an arch through its two lowest shelves (`shelf(...,arch)`: planks, back, books and filler stop at the piers,
  two colliders), so the north wall shows from the rug through it, over the globe; the two side cases were moved in from
  x ±15 to x ±12.4, clear of the doors along the side walls. The tour has a step after the first book, "Now turn round",
  done when the reader faces south, since readers arrive with the south wall's doors behind them (`door-lamps.test.cjs`).
  A door the reader has not yet been through (`PLACES`, checked with game.js's `placeKnown` every 2 s) has warmer, brighter
  light under it, a wider pool on the boards and stronger halos, breathing slowly; once they have, it settles (`fresh()`
  lists them). Every door's pieces are merged into one mesh a material under `root` (8 draw calls for the lot, measured
  against 40-odd unmerged; the glows are merged again when a door changes), and the names' ribbons are 6:1 so they read
  from the rug on a phone held sideways (checked in iPhone 13 landscape, 18 December 2026).
- The hidden doors dressed (19 December 2026, the owner's wish: two were plain panels). `hiddenDoor(...,{style})` hands a
  door to `dressHiddenDoor` in game.js; moving parts go in `hiddenDoorTicks`, ticked only within 22 m. `gothic` (the
  Gothic Parlour's, north wall between the frosted windows): a pointed stone lancet doorway, a tympanum of night sky with
  a moon and a raven, an oak plank leaf with iron strap hinges and studs, a candlelit grille (it flickers) and a ring
  knocker. `time` (the Time Laboratory's, south wall behind the Christmas tree): brass rivets up the jambs, a clock over
  it marked A.D. 802,701 whose hands turn opposite ways, three turning cogs, a porthole on a small movement at work (a balance wheel
  swinging, the escape wheel ticking round, wheels of the train and rubies behind glass; it was a violet swirl, which the
  owner found out of keeping), and a brass plate. No lights. The wing doors were dressed the same day: `chart` (west wing, south wall at x −30, behind a shelf):
  a leaf painted as an old sea chart, a rope moulding, a compass rose over it whose needle swings and settles, a porthole
  on a moonlit sea (its waves drift), a ship's bell and a plate PAST THE LAST WINDOW; `study` (east wing, x 30): buttoned
  oxblood leather with brass nails, a THINKING card, a lit transom of book spines, and Minerva's owl on three books, who
  blinks now and then.
  Both stood in aisles a metre wide behind the wings' bookcases, out of sight, so the same day the west wing's south case
  moved 4 m east (x −24) and the east wing's north case became a narrow one of two columns (`shelf(..., narrow)`, x 25.65,
  between the hinged Doyle case and the study door); the wainscot is broken round each door.
- The Consulting Room (theme room `doyle`, x 128–152, z 91–109; `?room=consulting-room`): the sitting-room at 221B
  Baker Street, made a room's size on 19 December 2026 (the owner's wish; it was a hall 56 m by 38). Its way in is the
  glazed picture on the east wing's north wall (`hiddenEvidenceCase`): since 19 December 2026 Sidney Paget's Holmes,
  cropped from his Silver Blaze plate (The Strand, December 1892; `paget-holmes` in `scripts/fetch-maps.mjs`, cropped and
  toned by hand as `assets/pictures/paget-holmes-portrait.jpg`), lit like its neighbours behind clear glass, with a sound of its
  own, `evidenceCaseSound`: two catches click and Holmes's violin plays a few notes on `pianoTone`'s fiddle voice; a
  hidden passage's `passageSound` may be a function). The eighty-nine Doyle books stand face out in three cases of five
  shelves (`doyleCase`, books in a group drawn at half size), two on the north wall and one on the west. The room is
  furnished from the stories: the fire on the east wall between Watson's and Holmes's armchairs (seats), the violin on a
  side table, cigars in the coal-scuttle, the poker Roylott bent and Holmes straightened, letters under the jack-knife,
  the Persian slipper, V.R. in bullet pocks, the spirit case and gasogene, Dr Mortimer's stick by the door, the
  Inverness and travelling cap, the chemical bench, the wax bust by the window, the bureau with the commonplace books
  and Irene Adler's photograph, General Gordon framed and Beecher unframed on top of a case, the dancing men, a Bradshaw
  and the orange pips on the consulting table, and a glazed case with the blue carbuncle, the empty Agra box, Jabez
  Wilson's foolscap and Henry Baker's hat. Each relic (`DOYLE_RELICS`) opens a card whose button opens the story at its
  quotation (`DOYLE_QUOTES`, every one checked against the bundled text by `doyle-room.test.cjs`); likenesses are drawn
  silhouettes, and cards say only what the stories say. No lights were added.
- A Room for Doubt furnished (20 December 2026, the owner's wish: it was boring). The theme room behind the study door
  (theme room `study`, x 110–130, z 38–54; `?room=study`) is dressed by `studyRoomDetails` in game.js when it is built:
  five painted beams with sentences of the sceptics, Greek, Latin and French, each with its English (as Montaigne had
  his library's beams painted; his medal of 1576, Que sçay-je?); Hume's billiard table (STRIKE THE BALL), Descartes's
  piece of wax by a candle (WARM THE WAX), a stick that looks bent in a jar of water, a balance that swings and settles
  (PUT A WEIGHT IN), a painted window (LOOK OUT), and a second case of books, the shelf `doubt` in `data/new-books.js`
  (Montaigne, Descartes, Hume, Berkeley, Pascal, Bacon, Russell; the Meditations did not resolve). The usable things are type `doubt-room` with a `use`;
  moving parts tick through `hiddenDoorTicks`. No lights.
- Verne's descent signposted (20 December 2026, the owner's wish: easy to miss, and the trolley stood before it). The
  panel in the east wing's south wall (verne-descent.js) is painted with a cut-away of the earth from Sneffels's crater
  down to its porthole, which glows as the centre, with Saknussemm's DESCENDE, AUDAX VIATOR, ET TERRESTRE CENTRUM
  ATTINGES in gilt and his runes; a stone arch round it holds a lunette of Sneffels and Scartaris at sunset, two
  Ruhmkorff lamps hang on the jambs, a glow lies under the panel with dust rising in it, and a brass plate on a post
  before the west jamb gives the message in English (READ). Both are checked against pg3748. No light; the glow and
  dust tick only within 24 m (`tickEntrance`).
- Verne's descent made the book's (25 December 2026, the owner's wish; `verne-descent.js`, `verne-underworld.js` and their
  tests; `?room=verne-descent`, `centre-of-the-earth`, `sneffels`; the shore `verne-sea`, `liedenbrock-sea`). The stair keeps its
  twelve flights; its layers (`STRATA`), rock (`ROCKS`) and plates (`MARKERS`, Axel's words) now go as he did: crater, chimney
  (a landing with a star at the top of the tube), lava gallery hung with quartz, two roads, Silurian, coal, schist, mica, granite.
  It no longer gets hotter (Davy was right, in the book), and the lamps are Ruhmkorff's, white. The Hansbach breaks out of the
  tenth landing (DRINK) and runs beside the last flights to the sea; the wall of the eleventh answers (`WHISPER`). The grotto opens on
  the shore of the Liedenbrock Sea (x 9–65, z 238–253, y −57.6): cliffs, waterfalls, bones, mushrooms at Axel's thirty to forty feet,
  and `descent-shore` in `data/new-books.js` on a slab. Its light is painted (`bake`, unlit materials: none was added) and game.js
  lifts the fog there by `verneDescent.shore`. Keep it pale and sad, not a tropical blue. The secret: a rusty dagger in the sand fits the runes
  A. S. on the slab, and leaves The Smoky God (`descent-dagger`), for good (`athenaeum-verne-dagger`; `?saknussemm`). The raft (`T`, `pose(t, calm)`, everything
  worked out from the time) goes home as they did in a little over a minute: the battle (both go under, a whirlpool, and the plesiosaur comes up
  to die), the fuse and the blast, the sea going in after the rocks, the fall, the chimney, Stromboli, and then the Extraordinary Voyages;
  E, Space or the touch button goes on to the next part, R comes home. A click on the view must not: readers click to look round, and it threw
  them out of the battle (25 December 2026). The brass bell still works. `box` lays rock out in metres and
  `facing` roughens a wall by up to 0.3 m: stand things that far off it. Quotations (`Q`, `CARDS`) are checked against pg3748.
- The east wing's east wall spaced out (20 December 2026, the owner's wish: the Chance portrait, the Verne engraving and
  the Departures door stood shoulder to shoulder by Verne's descent). The portrait went next door into the Restricted
  Catalogue (above); the engraving moved north to z 3 and the Departures door (after-dark-expansion.js, door-lamps.js)
  to z 7.3. The Departures door's leaf is painted as an old chart (`chartLeaf`): the world in two hemispheres from the
  library's own coasts, dotted tracks named for nothing, a compass rose, a ship, a cartouche DEPARTURES · voyages ·
  expeditions · uncertain returns, and luggage labels (NOT WANTED on voyage, PASSENGER'S luggage, CABIN). No light.
- The Departures hall (20 December 2026, the owner's wish: it held twelve books on two tables and added little). The
  room behind the chart door in the east wing (after-dark-expansion.js, `rooms.departures`, x −180, z 28) is a steamship
  line's departure hall of about 1900, after hours: five cases of covers face out (`DEPARTURE_CASES`: EUROPE, THE EAST,
  AFRICA and THE AMERICAS on the north wall, ROUND THE WORLD on the west; shelves `departures-*` in `data/new-books.js`,
  plus the library's own Inland Voyage and Eighty Days, `own`), the rest of each tier plain spines (one InstancedMesh a
  case); a booking counter on the east wall with three brass grilles (TICKETS, BAGGAGE, ENQUIRIES), a bell (RING: a ticket
  under the grille for a book in the cases) and a board of sailings (`SAILINGS`: every vessel, port and year is in a book
  in the hall, checked by `departures-hall.test.cjs`, except the Jane Guy, NOT EXPECTED, which is Poe's); a hanging
  clock keeping the reader's time; two benches (seats; `registerSeat`, `arrivals` and `findBook` are passed in from
  game.js); two posters drawn by the library (THE LIBRARY LINE, an invented company, and the Nile); a pile of trunks with
  hotel labels of no hotel in particular. The twelve books stay on the map tables, and the luggage label of the paper
  trail stays (`departures-label`). The secret: the unclaimed trunk by the south wall (held since the spring of 1790;
  the passenger never left his room); OPEN shows a room papered inside its lid and de Maistre's A Journey Round My Room
  (`departures-trunk`), found for good (`athenaeum-departures-trunk`; `?trunk`). No light added (the lantern was there).
  Not on Gutenberg or not matched: Ida Pfeiffer's Lady's Voyage, Nellie Bly; only the second volumes of Stevens's
  bicycle ride and Burton's Lake Regions resolved, and only Brassey's Last Voyage, not the Sunbeam's round the world.
- The Lost Kingdoms made a room's size (20 December 2026, the owner's wish; it was a hall 72 m by 30): theme room
  `haggard`, x 108–132, z 63–81, through A lost kingdom under old varnish on the west wing's west wall (`?room=lost-kingdoms`;
  the reader arrives facing in, at z 66). Haggard's 65 books stand in the Consulting Room's cases (`doyleShelves`).
  `haggardRoomDetails` furnishes it from the stories: the expedition chest with da Silvestra's map and a lantern that only
  glows, Foulata's basket of diamonds (one InstancedMesh), Good's eyeglass and teeth and the almanac open at the eclipse on
  a camp table (its stool a seat), the silver casket and the Sherd of Amenartas, the Silent Ones on a plinth, the three
  Expresses in a rack, tusks either side of the way back, Quatermain's shooting-coat on a peg, Inkosi-kaas on a board, a
  chain shirt on a stand, and on the west wall The Road to Kukuanaland drawn from the book's own names. Each relic
  (`HAGGARD_RELICS`) opens a card whose button opens the book at its quotation (`HAGGARD_QUOTES`, checked against the
  texts by `haggard-room.test.cjs`). Things on a theme room's wall stand 0.225 m in from its edge (the walls are 0.45
  thick). No lights.
- The Time Laboratory (`time-laboratory.js`, `time-laboratory.test.cjs`, 23 December 2026, the owner's wish: it was the emptiest
  room in the library, a hall 72 m by 30). Theme room `wells`, now x 206–234, z 100–120, behind the hall's brass door
  (`?room=time-laboratory`, `time-machine`, `laboratory`; the reader arrives at z 103 facing in). Wells's 82 books stand in the
  Consulting Room's cases (`doyleShelves`). In the middle stands the Time Machine, before a great window in the south wall.
  Its starting lever, or its saddle (a watching seat, game.js's `sitToWatch`; both levers work from it), sends the window
  through the ages in 72 s (`T`, `pose(t, calm)`, everything worked out from the time alone, one shader over four drawn
  pictures): days and nights, the blue greyness, 802,701 and the White Sphinx, the red beach and its crabs, the eclipse
  more than thirty million years on, and home; the stopping lever turns back. Days never go faster than about 1.6 a second,
  and with less motion there is no blinking at all (a test checks both): keep it so. The plate over the window and the four
  dials keep time with it, and the room's lamp dims (none was added). The secret: a reader who has been as far as 802,701
  finds Weena's two white flowers on the bench when the laboratory comes back, for good (`athenaeum-time-flowers`; `?flowers`).
  Round the walls, each with a card that opens its book at the passage: the little model on its octagonal table (it goes, and
  comes back 26 s later), quartz bars and drawings, camphor and matches; Gibberne's green phial, which slows everything that
  moves in the room for ten seconds (`slow`), a bee among it; the Invisible Man, who turns to look, and his cypher books; the
  cylinder unscrewing in its pit, the red weed and a fighting-machine; an orrery that keeps time with the window; the crystal
  egg, which lights as a reader comes near; a sheet of Cavorite under a blind, with things that float when it is opened, and
  Cavor's sphere; and Little Wars on the floor (FIRE). `QUOTES` and `STAGES` are checked against the books by the test.
  The same day the Gothic Parlour, Inquiry Room, Drawing Room and Garden Room were given arrivals just inside the door,
  facing the shelves (yaw 0): readers used to arrive in the middle, facing a blank wall and the way out.
- The four small reading rooms furnished (`small-rooms.js`, `small-rooms.test.cjs`, 23 December 2026, the owner's wish): the
  Gothic Parlour, Inquiry Room, Drawing Room and Garden Room (theme rooms `gothic`, `inquiry`, `drawing`, `garden`, each 20 m
  by 16), dressed by game.js's `smallRoomDetails` as each is built. One module, a branch a room, in coordinates from the
  room's middle. Everything comes out of a book on that room's own shelves: the first press uses a thing (type `small-room`),
  and for 25 s after that LOOK opens its card, whose button opens the book at the passage (`QUOTES`, `CARDS`; the test checks
  every quotation, and that each book is on its room's shelves). Gothic: Catherine's window (LISTEN), the veiled picture, a
  pier-glass without the reader in it, the box of earth, the scorpion and the grasshopper, Jekyll's draught, Frankenstein's
  candle, a pumpkin. Keep the black hearth at x 101 clear: it is cinder-archive.js's way into the Cinder Room. Inquiry: a case
  to solve, WHERE DID SHE GO?: five clues (`CLUES`) pin themselves to a board, and then a red thread runs to the Memoirs of
  Sherlock Holmes at The Final Problem (`athenaeum-inquiry-clues`, `athenaeum-inquiry-case`; `?case`); a dog, an umbrella, one
  boot. Drawing: the Bishop's candlesticks, Beth's piano, Miss Havisham's cake, Wentworth's and Darcy's letters, Emma's
  letters, Miss Flite's birds, the Vanity Fair puppets, Mr Dick's kite. Garden: the robin shows the key, the key opens the
  door in the ivy, and the beds flower for good (`athenaeum-garden-bloom`; `?bloom`); the rose-tree, the Tiger-lily, the silver
  shoes (three knocks, and the Grand Hall), Tinker Bell, the Emperor's suit, the tiger, Whitman's grass. The upper shelves are
  filled with plain bindings (one InstancedMesh), the walls were lightened, and the rooms' name boards raised clear of the
  bookcases. No lights added, only the rooms' own lamps brightened. A sprite here has its `raycast` emptied: the focus ray
  has no camera, and three.js throws without one.
- The Chart Room furnished (19 December 2026, the owner's wish: it was dull). The reading room behind the chart door
  (theme room `chart`, x 135–155, z 6–22; `?room=chart`) is dressed by `chartRoomDetails` in game.js when it is built: a
  second case of sea books on the west wall (`CHART_SHELF`: Captains Courageous, Lord Jim, Typhoon, The Sea-Wolf, The
  Riddle of the Sands, Slocum, Cook's journal, the Beagle, The Coral Island, In Search of the Castaways; each must be in
  the core list or resolved, `chart-room.test.cjs`) under a fishing net with glass floats; a ship in full sail under glass
  before the gap between the north cases; a chart table with a drawn chart (the coast is the library's own), dividers, a
  parallel rule, a sextant, a lamp that only glows and the navigator's chair (a seat; it and the room's reading chair
  are drawn at 0.72 by `shrinkChair`, which keeps the seated eye height and shrinks the collider: at full size they hid the room); the ship's wheel on the east wall
  (TURN THE WHEEL spins it) over a sea chest and a coil of rope; a banjo barometer north of the painting; two portholes
  on a moving sea either side of the door, a lifebuoy, and a telescope on a tripod (LOOK THROUGH); two ship's lanterns
  that sway; signal flags strung corner to corner under the ceiling. No lights. Wood and brass are merged; the moving
  things tick through `hiddenDoorTicks`, so only near the room. The usable things are type `chart-room` with a `use`.
- The public rooms' palette (`public-palette.test.cjs`, 23 December 2026, the owner's wish: it was all red-brown): the Grand
  Hall and both wings have dusty blue walls (`hallWall`; the sandstone is warm, so its tint is bluer than it looks), inky blue
  rugs (`PUBLIC_RUG`, drawn in that colour, not tinted) and a quieter walnut floor (`walnutParquet`). Rooms behind doors keep
  their own colours and the warmer boards (`warmParquet`). The wings' wooden slabs lie below their parquet and rugs: 2 cm too
  high, they had hidden both.
  Once all is built, `publicFinish` in game.js hands whatever stands in the hall and wings lighter woods and bottle-green
  leather in place of the shared `MAT` ones (`public-woods.test.cjs`); a thing built there later must ask for them itself
  (`publicFinish.get(MAT.darkWood)`). The window seats' cushions are mustard, and the ceiling's coffers ivory plaster like the
  wings' (24 December 2026, the owner's wish: as gilt on deep blue under walnut it read as brown), round the sky, which stays. The wings' ceilings are coffered too (`createWingCeilings` in
  hall-ceiling.js; painted a plain blue for a few hours that day, they looked like open sky, the owner's word: don't put it
  back): walnut ribs under ivory plaster panels, with a painted roundel in the middle of each, a compass rose in the west
  (true overhead) and an open book in laurel in the east. No lights.
- The older rooms refitted (`room-refit.js`, `room-refit.test.cjs`, 25 December 2026, the owner's wish: the banned books room and some
  others still had the old textures and colours: orange boards, maroon rugs, drawn brick, black ceilings). Fifteen rooms share one set
  of materials, each made once: walnut boards, three ceilings (`CEILINGS`: ivory coffers, painted boards, limewash), and the hall's own
  woods (`publicFinish`, less its leather, which was too green there). `LOOKS` gives each room its walls (light by channel over the
  sandstone, which is warm, as are the lamps: blue is set higher than it looks; plain hex colours all came out olive) and its ceiling:
  the Unwelcome Spines, the Restricted Catalogue, the Chart Room, A Room for Doubt, the Extraordinary Voyages, the Lost Kingdoms, the
  Consulting Room, the Sorting Room, Departures, the Librarian's Office, the Naturalist's Cabinet, the Gastronomic Athenaeum's hall,
  the Room of the Day (walls by its kind, `room` in `PALETTES`), the International Wing's lobby and the Ukrainian room. A room calls
  `refit(root, key, {size, walls})` once built; floor and ceiling slabs are known by the room's size. No light was added; the theme
  rooms' own lamps are whiter and brighter. Rugs are cut into squares, since a rug of two triangles drew one of them blank underfoot.
  Refitted walls carry `userData.wall`, or `dressExitDoors` hides them (the office had lost the wall round its door).
  Rooms with a look of their own (the cinema, the Map Room, the kitchens, the Poe Room) were left alone.
  The Long Corridor and its north branch the same day (`corridor` in `LOOKS`; the owner's wish: it was all dark brown): pale stone
  walls, the ivory coffers, walnut boards, the hall's woods (the doors, bottle shelf and frames hung there for good are in
  `publicFinish`'s bounds), an inky blue runner (`drawRunner`) and whiter, brighter lamps (`LAMP`), no more of them. It calls
  `refit` before `mergeStatic`, which leaves the walls out; keep the lamps low enough for the carved screen at the end to glow.
- The Grand Hall has no columns (all sixteen were taken out on 14 November 2026, at the owner's wish: they cluttered the
  floor and half blocked the Gastronomic Athenaeum's door). Don't put them back; hang things on the walls instead.
- Doors come from the shared kit in `library-doors.js`. A room behind a door is given `doorKit` and hangs both sides of
  its door with `doorKit.hang(parent,{data,mark,...look})` (`color`, `glazed`, `planked`, `plain`, `fanColor`, `frame`,
  `cornice`, `pediment`; no light of its own), then lets the reader through with `doorKit.pass(data.kit,data,go)` so
  the leaf swings first. On the Grand Hall's side, a room's door has its name gilded on the glass
  (`...doorKit.readingRoom('THE X ROOM','sub line')` after the room's own look), painted in the room's colour if
  door-lamps.js's `LIBRARY_DOOR_COLOURS` gives one (since 18 December 2026), else the library's walnut; the room's side keeps its colours. Mark the hall side of a door so it is not among the room's own parts, or it stops answering
  once the room is freed. A room's way out carries a brass plate naming the room it opens on; where that is not the
  Grand Hall, pass `onward:'towards the Grand Hall'` too, for a second line beneath (a test lists them).
- Performance matters (many visitors are on phones): merge static parts by material, use `InstancedMesh`, avoid
  adding lights where the library's own can be borrowed.
  Small things far away are not drawn (19 December 2026, after a performance audit found 670 to 1,000 draw calls
  from the hall's ends, a fifth to a third of them on objects a few pixels tall): `updateDetail` in static-batching.js
  hides, a slice a frame, any opaque lit mesh whose bounding sphere is under `RATIO` (0.005) of its distance, the way a
  batched original is hidden, and shows it again past `RATIO_BACK`. Glows, flames, labels, instanced and batched meshes
  are left alone; other cameras (the camera obscura's, a headset's) and the telescope see everything; `?nocull` turns
  it off, and `userData.noDetailCull` exempts a mesh. Batched originals no longer recompose their matrices each frame.
  Startup (19 December 2026): measured at four times slower CPU, the ~100 room scripts together cost well under a
  second; the time to the first tour box went on the shader warm-up. `warmShaders` compiles each piece in one
  `renderer.compile` call (every call walks the whole scene for its lamps, and it was called once an object, seven
  hundred times), and behind the loading bar its pieces are 16 objects. Lazy-loading the room scripts was weighed and
  not done: about 1 MB compressed and little CPU, against rewiring every room's creation in game.js. The hall holds
  about 58 megapixels of textures, 40 of them drawn canvases.
  Opening looked into again (29 December 2026, the owner's word: slower to open). The code had grown from 2.2 to 2.7 MB compressed in five
  days, nearly all of it only asked for on Enter, and the first frame meets about ten more kinds of shader (50 to 62). `fetchAhead` in
  `index.html` now fetches the startup files at low priority while the reader looks at the cover (not when saving data, in low-bandwidth
  mode or on a 2G line): on 10 Mbit, with four seconds on the cover, the doors open about 2.7 s sooner. Sharing the figures' shaders and
  holding the figures back made no difference that could be measured, and was not kept.
  Drawn pictures are not kept twice (19 December 2026): `canvasTexture.release(t)` (or `releasedTexture(draw,w,h)`, which
  game.js passes as `canvasTexture` to the door kit, door-lamps.js, christmas.js, hall-ceiling.js, living-library.js,
  mountain.js, boullee-library.js and within-room.js, and uses for book covers, the wing doors and signs) shrinks the canvas
  to a pixel once three.js has uploaded it, or after 20 s if it was never shown, and draws it again whenever it is needed:
  three.js reading `image` to upload it again, or code reading it. Drawing on it (getContext) or needsUpdate marks it as
  changing and it is never let go again. The hall's canvases held went from 40 to about 14 megapixels. Use it only for a
  drawing whose code keeps no context of its own to draw on later (the map room's projections, clocks, the visitors' book
  and plateTexture do), and whose draw function can be run again. The door glass's gilt lettering is drawn at 384 by 336 and door-lamps.js's name ribbons at 768
  by 128 (halved on 19 December 2026, looked at nose to the glass and from the rug: no visible loss).
  The whole library was measured on 25 December 2026 (every room `roomLink` knows: draw calls, triangles, build time, textures; frame
  time is nearly all drawing, about half a millisecond is the library's own rules; rooms freed give their memory back). Three things were found
  and mended: the shut rooms behind the wings (the theme rooms, the memory rooms, the Unwelcome Spines) drew the whole Grand Hall through
  their walls, so in them the camera now looks no further than the room (`sightFor`, `fitSight` in game.js; `sight.test.cjs`; the Gothic
  Parlour went from 1,144 draw calls to 128); the four memory rooms were furnished all at once, and now one at a time, the one entered first
  (`furnishNextMemory`); and a clear box that is only there to be picked has `visible:false` on its material (it is still found by the
  focus), not opacity 0, which costs a draw call. The Grand Hall was the heaviest place left.
  The hall and the Restricted Catalogue made lighter the same day (the owner's wish; `hall-weight.test.cjs`, which runs the batcher on three.js):
  static-batching.js now also merges still pieces across neighbouring groups (`standing`, squares of `wideCell` 20 m, under the scene for whatever
  stands there for good, else under the zone's or room's own root), things with a card among them. Every group a merged piece hangs from is
  watched: one that moves, hides or is taken away gets its pieces back in the same frame, and after that they are merged only within their
  own group. So nothing need be marked, but a part that is going to move is better marked `turns` or `performanceDynamic`, which
  spares a rebuild when it first does. And while a wing's great books are shut, what is on their far side is not drawn (`unseenFrom` in game.js,
  `unseen` in the batcher), whatever it is made of; it is back in the frame the covers start to part. Things drawn, as counted before and after:
  the hall from the rug about 770 to 440, from the fire 1,040 to 515, the Restricted Catalogue looking back through the wing 1,170 to 250.
  Phones found slow in the hall, at the bottles' shelf and on the islands (27 December 2026, the owner's word; `light-load.test.cjs`). Four faults:
  a sculpted figure settled its shells only while its room was awake, so the attic's kitten was drawn with its whole coat in every frame
  everywhere (90,000 triangles): `coat` in residents.js now settles them as it is drawn, for whoever looks, and every figure is culled.
  static-batching.js sorted still pieces by where they are measured from, and merged those of rooms kilometres apart into one that was never
  out of the picture: it goes by the middle of their shape (`middle`). Each island's sun lit the whole library, and every shader was built again
  as each came: there is now one sun only, the library's `moon`, lent for the frame to the sun the reader is under (`lendMoon`; a light is known
  by its target within 45 m, or by `userData.shines`), so a new island may still have a DirectionalLight of its own. And the shelf made all
  eight islands at once: only the one whose bottle is looked at (`wants` in ships-in-bottles.js, after `DWELL`). Triangles drawn, before and
  after: the hall by the subway 229,000 to 53,000, the shelf 193,000 to 21,000, Pitcairn 334,000 to 182,000.
- Taps are answered first (Cloudflare showed slow taps on phones, November 2026): for 300 ms after a tap, click or
  non-movement key (`heavyWorkWaits` in game.js) work that can wait holds off, and at most one room is built ahead of
  the reader per frame. A room that preloads near its door asks first: `if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate()`
  (a test checks every module). The static batcher scans and merges a few milliseconds a frame (`SLICE_MS`); a piece
  stays drawn on its own until its batch is merged.
- To check things visually, serve the repo (`python3 -m http.server 8765`) and drive it with Playwright using
  `/opt/pw-browsers` Chromium with `--use-angle=swiftshader`; `index.html?debug&noktx2` exposes `window.__athenaeum`
  (teleport, placeAt, rooms, books…). Three.js r160 is served from the site, `vendor/three@0.160.1` (29 November 2026:
  jsDelivr is unreliable in mainland China, and a CDN outage stopped the whole library); jsDelivr and unpkg are only
  fallbacks. Its add-ons (GLTFLoader, KTX2Loader and their imports, the basis transcoder) import `three-global.js`,
  which hands them the page's own `THREE`, so one copy runs; a new add-on is copied in with its `from 'three'` pointed there.
- The room walkthrough (`scripts/room-walkthrough.mjs`, Room walkthrough workflow: by hand, and weekly) visits every room
  `roomLink` knows (its list is read from game.js), photographs each and writes a contact sheet (`walkthrough/index.html`,
  kept as the run's artifact). It fails a room that throws, is never reached, stands the reader where `allowed` refuses,
  or draws a blank picture; very dark rooms are only flagged. Locally: `--three <unpacked three@0.160.1>` stands in for
  the CDN, `--only key,key` walks a few (about 90 s a room under swiftshader).
- Gutenberg and most external sites are blocked from the cloud sessions; GitHub Actions has the network. Anything that
  needs to fetch texts runs as a workflow. To find books' numbers, add lines to `scripts/catalog-queries.txt` (`title ; author ;
  language`, patterns are regexes) and push to a `claude/` branch: the Catalogue lookup workflow prints the matches from
  Gutenberg's own catalogue in its log. A line `ws-try@<lang> <page> ; <author>` (`scripts/wikisource-trial.mjs`, run by the
  same workflow) reads a Wikisource book as the New books workflow would, without shelving it: the author check, its
  length, opening, middle and end. A line `page <url>` prints a web page's readable text, to check a card against a
  source this session cannot reach (a PDF, read with pdftotext, prints only its lines with an email address, for finding
  whom to write to). The workflow can also be dispatched on the working branch itself.
- Walls in the hall and reading rooms are Poly Haven sandstone laid out in metres, with contact shadows in the shader
  (`wall-finish.js`; build walls with `addBox` and a `photoWall` material). New Poly Haven models or materials: add
  them to `scripts/fetch-polyhaven-assets.mjs`; the Poly Haven assets workflow downloads, compresses and commits them.

## The library remembers (4 October 2026)

- `living-library.js` keeps two optional paper trails in `athenaeum-library-memory-v1`: sorting ticket → Bellman’s map → Signal House ledger → *Mugby Junction*, and return slips → Departures luggage → Treasure Island map → *Treasure Island*. Only examined clues appear under **Loose leaves** in the journal; later clues never skip earlier ones. The map viewer callback also handles Previous/Next.
- Three fictional return histories rotate each visit on the western returns table. They use existing books; these are invented traces, not visitor data.
- The librarian acknowledges the Kells discovery, the Antipodes, the Map Room and completed trails, with repeatable conversation topics. Acknowledgements persist locally.
- The existing Continue Reading stand uses saved reading timestamps, including the first page and progress below 2%. Its sign resumes the most recent available unfinished book. Failed/offline editions must not overwrite a genuine saved bookmark.
- Seven secret editions have original library-designed gilt bindings and location notes: Dorian Gray, The Yellow Wallpaper and The King in Yellow behind the upper portrait; The House on the Borderland, The Door in the Wall and A Voyage to Arcturus in the breathing-wall passage; The Private Library in the final archive. Arcturus uses the local Standard Ebooks edition (900002), not the unbundled Gutenberg duplicate. They remain normal readable/carryable books, with binding textures protected from cover replacement. Their display stands leave the passage centre clear.

## Books and data

- A book may stand on several shelves: every room shows its own copy (the single-copy register that hid all but one
  copy of a title was removed on 27 October 2026, at the owner's wish).
- The catalogue: the core list in `game.js`, plus `data/*` catalogues and the new arrivals. `scripts/book-pages.mjs`
  rebuilds the same list (2,097 books on 25 December 2026, the International Wing's included).
  That is the library's public figure: the catalogue page derives it, so quote 2,097, not the journal's
  running total, which counts only the books loaded so far (the wing's are fetched near its door).
- **Books from Internet Archive scans** (`scripts/internet-archive.mjs`, 5 December 2026): an entry's id may be
  `ia:<identifier>` or `ia:<lang>:<identifier>` (the language given when the record's own is wrong or missing), with
  `#start|end` markers (and `|only` to keep only paragraphs in the book's language, for a book printed facing a
  translation). The New books workflow fetches the Archive's machine-read text (year 1929 or earlier, author checked),
  strips Google's notices, page numbers and running heads, and bundles it under a stable number from 930000 with an
  INTERNET ARCHIVE TEXT header. Its note must say it was read by machine from a scan and not proofread (a test checks).
- **New books**: add `[id or null, title, author, category, room, note]` to `data/new-books.js` (rooms are listed at
  the top of that file and in `ROOMS` in `scripts/new-books.mjs`); the International Wing's rooms go in
  `data/new-books-wing.js`, which the library fetches only within 9 m of the wing door, at one of its doors, or at
  startup for a `?book=` or a `?room=` in the wing. The New books workflow checks each against the
  text's own title and author, bundles it into `texts/bundled-gzip`, counts words and writes
  `data/new-books-resolved.js`. Only resolved books appear. Every book needs a librarian's note.
  The match wants three quarters of the title's words in the text's `Title:` line (so give the short title, not the
  volume and date that follow on the next line) and the author's last word among its `Author:` lines (for two authors,
  put last the one the header surely names).
- Editions (`data/editions.js`, 28 November 2026, after a food historian pointed out that cookbooks change radically
  between editions): for a book, the printed edition its text was transcribed from, as its own title page (or its
  transcriber) gives it, finishing the sentence "Transcribed from …". The librarian's note ("Ask the librarian") and the
  book pages show it. The food rooms' books have theirs; others may be added the same way. Write only what the front
  matter says (where it gives only a year, say so); `editions.test.cjs` checks every year and publisher named against
  the text's own front matter, and it caught a guess. The illustrated covers (`covers/books`, 211, with their shards)
  are mostly from Open Library and many are modern publishers' covers, not the edition the text came from.
- Covers (`data/cover-editions.js`, `cover-editions.test.cjs`, 25 December 2026, the same food historian's advice): the edition each picture in
  `covers/books` comes from, shown on the book page (The cover shown) and in the librarian's note; an empty entry is one the Open Library
  ties to no edition. Found by `scripts/cover-sources.py` (Cover sources workflow: it compares the pictures themselves, and with no numbers
  given looks only for covers the file does not name), then looked at: where the cover or title page itself says otherwise, it is believed.
  A new cover needs its entry.
- Færøsk Anthologi (935503) was mended on 25 December 2026, after the National Library of the Faroe Islands said many letters were wrong:
  `scripts/mend-faroese.py`, run once, by two scans, the words that recur and the book's own glossary; Danish footnotes and line numbers
  taken out. Errors remain, and its note says so: it wants a reader of Faroese. The New books workflow leaves it alone while it is bundled.
- Librarian notes: `data/librarian-notes.json` and the notes files in `data/`. Voice: three sentences, dry, warm,
  accurate; never invent facts.
- **Book pages**: `book/<id>-<slug>.html`, `book/index.html`, `book/authors.html`, `sitemap.xml`, `robots.txt` are
  generated by `scripts/book-pages.mjs` (Book pages workflow, and the New books workflow). Never edit them by hand;
  a test checks they are up to date.
- The six language rooms furnished (`language-rooms.js`, `language-rooms.test.cjs`, 24 December 2026, the owner's wish: a second
  look at the older rooms; they were one room six times, orange walls and dark racks). `international-wing.js` still builds the
  racks, tables, doors and lecterns; `LOOKS` gives each room its walls (light by channel, as the stone is warm), woods, floor and
  ceiling (`GROUNDS`), and `ROOMS` what there is to use (type `intl-room`), each from a book on that room's shelves, in the
  room's language and then English. Used once, a thing offers its card for 25 s (`CARDS`), whose button opens the book.
  Spanish: windmills that turn into giants, geraniums, and the secret, a wall that sounds hollow: the third knock finds
  Lazarillo behind it, as one was found at Barcarrota in 1992, for good (`athenaeum-spanish-wall`; `?barcarrota`). Portuguese: a
  pavement of waves, ninety-six tiles that turn over into Adamastor, a hammock (a seat), a parrot who knows how books begin
  (`BEGINNINGS`). French: a chandelier round the wing's own lamp, the crow and the fox in a window over Paris, and Combray
  coming up out of a cup of tea. Italian: an arcade over Florence, Pinocchio's nose (`LIES`), Leonardo's page and a mirror.
  Latin: Livia's painted garden, a pool under the open roof, CAVE CANEM, and Virgil's lots (`LOTS`); the Stoa's door is north
  of the Italian one: keep that wall clear. Chinese: a moon gate where Li Bai drinks with the moon and his shadow (the couplet
  reads from the right), lanterns, and a brush that writes the Thousand Character Classic (`CHARACTERS`). The wing's first
  lamp is brighter in these rooms (`placeLamps`); none was added. Every quotation is checked against the texts by the test.
- Four older rooms furnished (`late-rooms.js`, `late-rooms.test.cjs`, 24 December 2026, the owner's wish: a second look at the older
  rooms): the Room of Chance, the Lost Property Office, the Periodicals Room and the Evening Room. Their own modules still build them
  and call `furnish` (game.js's `furnishLate(key)`) at the end, handing over their walls, floor, ceiling and chairs; everything
  added belongs to the room and is freed with it. Things to use are type `late-room`; one with a card offers it for 25 s after use.
  Chance: a wheel that picks a book off the shelves (it comes forward and glows), two dice that send every book flying to another
  place (`flight`; the books' `home`s are swapped, and `finish` lands them if the room is freed), nine first sentences cut in half
  (`STARTS`, `ENDS`: any must go with any), Alice's pack rising off the table, and a coin that by the seventh toss stands on its
  edge, for good, beside The Luck of Roaring Camp (`athenaeum-chance-edge`; `?edge`). Lost Property: seven things lost in books on a
  shelf behind the counter and a tray of claims (`CLAIMS`: the letters are the library's own, the losses are in the books); all
  matched (`athenaeum-lost-claims`), the parcel opens on Paradise Lost (`athenaeum-lost-paradise`; `?paradise`). Periodicals: news from
  the novels in lamps round the wall and on the kiosk's bill (`NEWS`), a Gazette folded into a dart, and The Hound of the
  Baskervilles a chapter a night (`HOUND`, `athenaeum-hound-part`: a new part only on a new day; `?instalment=9`). The Evening Room:
  a sand-glass that lights the books which can be finished in the time (`TIMES`), a shadow theatre of four of its tales (`S`), and a toy
  rabbit who becomes Real the third time he is picked up, for good, and hops about the hearthrug (`LOOP` keeps clear of the chairs;
  `athenaeum-evening-love`, `athenaeum-evening-real`; `?real`). No lights added, only the rooms' own brightened. Every quotation is
  checked by the test.
- The Evening Room's fire (`hearth-fire.js`, `hearth-fire.test.cjs`, 27 December 2026, the owner's wish: it was three plain cones): a chimney
  breast built round a real opening, a brick firebox with splayed sides and soot, firedogs, charred logs with fire in their cracks, embers and
  ash (one mesh, `about` tells the shader what each part is and how hot), and three panes of flames worked out in a shader, with a few sparks. No
  files, no light added; with less motion it holds still. `createHearthFire` takes a parent, a place and an opening's size, so any other room's
  fire can use it: prefer it to cones. The Grand Hall has burnt it since the same day, in a breast of the hall's stone round a real opening with a
  carved frame (`mainHearth` in game.js; `scale` 1.8 makes the logs and flames larger and leaves the bricks their size). Its top must stay under the lintel's underside (2.9 m).
  The Consulting Room burns coal the same day (`coal:true`: an iron basket grate in place of logs on firedogs), in a black marble chimneypiece with a slip of
  old tiles and a brass fender (`doyleFireplace` in game.js; nothing on the shelf moved but the violin case, now shaped like one).
  Watson's and Holmes's chairs beside it were four boxes each until the same day: `leather-chair.js` (`leather-chair.test.cjs`) makes a deep-buttoned
  Victorian armchair, quilted in the geometry, `high` with wings; use it for any other leather chair.
  Holmes's violin and bow lie on a tripod table between them (`violin.js`, `violin.test.cjs`): made to a real violin's measurements, its belly one drawing.
  The wax bust by the south window is sculpted too (`holmes.mjs`, `holmes-bust.test.cjs`; `statue` in residents.js draws any figure that never moves, as one plain mesh):
  Holmes in profile, as the book has him (a hawk nose, a square chin), his old dressing-gown over a small round table, Moran's bullet hole in the back of the head. Look at it from inside the room, against the window.
  His chemical corner (`chemistry-bench.js`, `chemistry-bench.test.cjs`) has the retort of The Naval Treaty boiling over its Bunsen burner and dripping into the measure,
  with a card that opens the story there. Its glass is one material, clear face on and gathering at the edges; use it, not white balls, for any other glass.
  `baker-street.js` has the coal-scuttle of cigars and the V. R. in bullet-pocks, both from The Musgrave Ritual (`baker-street.test.cjs`).
  Things under these lamps must be painted far darker than they look. Its back must stay in front of the room's dado and rail (`depth`), or they show through the bricks.
- Five barer rooms furnished (`more-rooms.js`, `more-rooms.test.cjs`, 24 December 2026, the owner's wish): Books Within Books, the
  Australian and New Zealand Rooms, the Set Texts Room and the explorers' anteroom. `more-rooms.js` is loaded before
  `late-rooms.js` and only holds what is in them; late-rooms.js's workshop builds it (`makers`, type `late-room`), and each room's
  own module calls `furnish` (`furnishLate(key)`: within, australia, newzealand, settexts, anteroom). Books Within Books: papered in
  printed pages, two of them Tweedledum's; a model of the room with the reader in it, moving as they move, and LOOK IN brings an eye
  to the ceiling; a book on a stand that writes what the reader has been doing; the Red King, who puts everything out when woken
  (`dark`, a black globe round the reader's head: no lamp is touched). Australia: weatherboards and an iron ceiling, the Magic
  Pudding (the third slice sends him round the room: `LOOP` must keep clear of the furniture), the ride from Snowy River in a box
  with a handle, a lyrebird who does the library's noises (`CALLS`). New Zealand: Kezia's doll's house, whose front opens and whose
  lamp lights; the statues of Erewhon in the cloud over the Alps window; sheep to count, and the room drops off. The walls with the
  arches are shared with the hall between, so `lining` boards the rooms' side of them. Set Texts: a stage, with curtains at the door
  and the heavens on the ceiling; a dagger that will not be clutched, a spot that comes back elsewhere, the three caskets, a
  prompter (`PROMPTS`), and Birnam Wood on a table, which moves only while the reader is in the room and not looking. The
  back door from the Servants' Passage is at x 4 in its south wall: keep that clear. The anteroom: papered in the library's
  coasts; its blank chart draws the seven voyages in the ledger (`ROUTES`, in the order of `DEPARTURES`) and fills in only what
  they passed; a barometer that brings snow, rain, fog or fair weather indoors; and a crate marked BOOTS with an Adélie penguin
  in it, out for good once found (`athenaeum-anteroom-stowaway`; `?stowaway`), who comes when sung to and keeps to `SPOTS` and
  `HOP`. No lights added, only the rooms' own brightened. Every quotation is checked by the test.
- The four memory rooms furnished (`memory-rooms.js`, `memory-rooms-furnished.test.cjs`, 24 December 2026, the owner's wish: they were the plainest
  rooms left). game.js's `buildMemoryRooms` still builds the shells, shelves, desks, doors and cobwebs (`memoryShell` hands back its walls,
  floor and ceiling; the desks take `publicFinish`'s woods) and calls `furnishLate(room.key)`; late-rooms.js's workshop builds what is here (type
  `late-room`), ticked only in the room the reader is in. Links: `?room=names-in-the-dust`, `longer-silence`, `still-waiting`, `what-was-kept`.
  Names in the Dust: dust in the lamplight (`THREE.Points`) spells the authors' names; WIPE nine plates and the tenth clears itself, Harriet
  Jacobs, for good (`athenaeum-names-wiped`; `?names`). The Longer Silence: standing still (`STILL`; looking about is allowed) lights a
  candle, brings footprints and fills six portraits of empty chairs, then leaves Poe's Silence (`athenaeum-silence`; `?silence`); moving undoes
  it; a porthole that will not stay shut; Carnacki's pentacle, kept dim. St—ll W—ting: a waiting room with books on the benches,
  a bell that calls one of the shelved books forward (`YEARS`), posters, and three letters of the sign to find, which leave The Beast in the
  Jungle (`athenaeum-waiting-letters`; `?waiting`). What Was Kept: six trays of what is left of lost books, then a seventh, Browne's Musæum
  Clausum (`athenaeum-kept-trays`; `?clausum`), a book railway round the top of the walls (`way`), and a request bell. The books found are the
  rooms `memory-names`, `memory-waiting`, `memory-kept` in `data/new-books.js`. Keep the way between the doors (z −20) clear: the near
  racks were moved north for it. No lights added, only the rooms' own brightened and whitened. Every quotation is checked by the test.
- Three curious rooms furnished (`curious-rooms.js`, `curious-rooms.test.cjs`, 25 December 2026, the owner's wish: they were dark, brown
  and nearly empty): the Horologist's Study, the Night Conservatory and the Ghost-Story Parlour. curious-doors.js still builds them and calls
  `furnish('curious-<key>')`, handing over its walls, floor, ceiling, dust sheets, `clocks` (`at` holds every clock at one hour) and `fire`
  (`level`). Links: `?room=horologist`, `conservatory`, `ghost-story-parlour`. In each, five things to try, each from a book on the room's own shelf
  (type `late-room`), and something that keeps count. Horologist (`HOURS`): Flatland under glass with a sphere to lower, Rip's flagon, music by a
  screw, the amulet's arch, a calendar that runs to 2100; then all the clocks agree at 12.03 and the orrery's sun goes out, leaving A
  Connecticut Yankee (`athenaeum-horologist-hours`; `?noon`). Conservatory (`PETALS`): Rappaccini's shrub, the advertisement that brings the
  wistaria down, the Sheridans' lilies, the snail at Kew, a voice that moves away; an orchid opens a petal for each, and Wells's The Stolen
  Bacillus is left (`athenaeum-conservatory-petals`; `?orchid`). Parlour (`TALES`): the whistle and what sits up, mezzotint No. 978, which
  changes only while nobody looks, the Canterville stain, Carmilla's eight letters, door 14 (13 A); a candle goes out for each, then a third
  chair comes out from under its sheet with The Turn of the Screw (`athenaeum-parlour-tales`; `?chair`). No lights added, only the rooms' own
  brightened. `userData.wall` keeps game.js's `dressExitDoors` from hiding the wall behind a dressed door, which it used to do here.
- The period finish (`period-finish.js`, `period-finish.test.cjs`, 24 December 2026, the owner's word: the day's new rooms were out of
  keeping with the library and too modern, the pudding and the sheep among them). `more-rooms.js`, `late-rooms.js`,
  `language-rooms.js`, `learners-furnishings.js` and `medicine-furnishings.js` paint through `ATHENAEUM_PERIOD`: `colour` lets a colour
  down to an old pigment, `print` tones a drawing, hatches its darks like an engraving and foxes it (`tile` for walls and floors, which
  repeat), and `paint` gives plain surfaces a shared texture of rubbed paint. Keep to it in anything new: no poster colours, no flat
  vector pictures, no glossy plastic, no backlit panels, no cartoon faces or eyes. Pictures should look engraved, painted or printed; things
  should look like wood, brass, china, cloth or paper. The bunting and the rainbow desks in the English Reading Room were taken out that day
  (its desks are oak), the sheep became a wood engraving, and the Puddin' a boiled pudding with a face in the folds of his crust.
  The same day (the owner's wish) the Time Laboratory and the Gothic Parlour, Inquiry, Drawing and Garden Rooms were given it too
  (`time-laboratory.js`, `small-rooms.js`): greyer walls and a browner floor (`quietParquet`), a Persian-style rug drawn on each room's own
  ground (`drawFieldRug` in game.js: a `rug` given as text is that ground, a number still tints the old maroon), the great window
  printed like a coloured engraving at the end of its shader, no neon greens, thin-tongued fires, and flowers after a botanical plate. The
  Veiled Widow hangs in the Gothic Parlour (`assets/portrait-veiled-widow.jpg`): the file was deleted when the portrait left Clio's corner,
  and until this day the parlour showed flat purple shapes; it is not to go back over Clio's corner.
- The Polish Reading Room (`polish-room.js`, `polish-room.test.cjs`, 25 December 2026, the owner's wish: exciting, with the Irish links;
  `?room=polish`, `pl`, `polska`, `krakow`, `twardowski`), Czytelnia polska, in the International Wing at x −530, z 164, through the white
  painted door between the Spanish and Ukrainian ones. The wing builds its shell and language-rooms.js calls `build` with its workshop.
  A room in Kraków on a winter night: the west window on the Market Square (OPEN IT: the real trumpet call, `polish-hejnal.ogg`, comes in
  and breaks off; keep its card gentle, about no attack and with the arrow only as a story first written in 1928); Copernicus's table (`paths`:
  the planets' true distances and years; with the Earth in the middle they tie themselves in loops, with the Sun they are circles); the
  Straw-man of Wyspiański's Wedding; a wind-up Kraków crib; a piano (Field's left hand, then Chopin's Op. 9 No. 2); a straw
  chandelier, which the Poles call a spider; and Twardowski's mirror (`MIRROR`, a shadow play: silhouettes, no faces, as the first drawn
  devils looked like cartoons), Mickiewicz's ballad in five looks. The secret: once the devil has fled, a spider comes down on a thread by
  the window; followed, Twardowski is on the Moon and Rydel's Pan Twardowski (`polish-moon`) on the sill, for good (`athenaeum-polish-moon`;
  `?spider`). On the east wall, a map, IRLANDIA · POLSKA, with a red thread and seven labels (`PINS`: Connor, Field, Strzelecki, the
  Markieviczes, Rolleston, the containers of 1981, today), each saying only what its linked source says; and a case of Yeats, Swift and Wilde in
  Polish (`polish-irish`). By the door, Poland in English (`polish-english` in `data/new-books.js`). Past the piano, short visits over
  the children's books (`polish-short`: Prus and Konopnicka, then Na jagody! and Korczak's two King Matt books): with these and Dziady II the Polish
  Librarians' Association's twelve titles are all here. A book from Wikisource whose words come out tripled is mended in `cleanPolish`. Seven pictures from Commons (`polish-*` in
  `scripts/fetch-maps.mjs`). Books are Gutenberg's and Polish Wikisource's (`cleanPolish`); no Russian authors. No lights added. Notes are in
  Polish with an English one each; a Polish speaker has yet to check them and the signs. `/pl/` is its landing page.
- **The International Wing** (door beside the visitors' book) opens on its lobby (`hub` in `ROOMS`, x −470, z 66, no
  books; `?room=international-wing`, `wing`, `lobby`): a great globe with the eight languages marked where they are spoken
  (`SPOKEN`, coasts from antipodes.js's `ATHENAEUM_LAND`), set left of the way in so nothing hides the Ukrainian door,
  a compass rose in the floor, an atlas open at the world and at a page of welcomes, pennants in the doors' colours,
  and a door to each reading room (`HUB_DOORS`, `ROOM_DOORS`): Spanish, Polish, Ukrainian (in the middle) and French in the north
  wall, Portuguese and Latin in the west, Chinese and Italian in the east; every room's way out leads back to the lobby
  (the Italian's to whichever door the reader came in by). `?room=es` (`spanish-room`) goes to the Spanish room, and the
  Spanish book pages link there. The rooms: the Spanish Reading Room (room `spanish` in
  `data/new-books.js`, notes in Spanish), behind the green door the Portuguese Reading Room (`portuguese`,
  notes in Portuguese; titles in the spelling of their editions, so they match the texts' headers) behind the
  red door the Chinese Reading Room (`chinese`, notes in traditional characters; authors written `曹雪芹 (Cao Xueqin)`
  because Gutenberg's headers give titles in characters but authors in pinyin; Chinese is counted by the character,
  book pages keep the characters in their file names, and the reader breaks lines between characters) behind
  the blue door the French Reading Room (`french`, notes in French), behind the stone door the Latin Reading Room (`latin`, notes and book pages in English, signs in Latin), behind
  the blue door with a rushnyk the Ukrainian Reading Room (`ukrainian`, notes in Ukrainian, authors in
  Cyrillic, book-page addresses in Latin letters by Ukraine's official transliteration), and behind the green door
  under a della Robbia roundel (a second stands in the Latin room's east wall, from
  Virgil to Dante), the Italian Reading Room (`italian`,
  notes in Italian, maiolica tiles, a lemon tree; x −530, z 132; a door with `from:'latin'` in `ROOM_DOORS` opens from the Latin room, and `room:` names the room a
  second door opens on; the Italian room's way out leads back through whichever door the reader came in by). Gutenberg's Italian holdings are thinner than one might think (no Decameron, Petrarch,
  Tasso, Verga, Goldoni or Svevo in Italian): check the Catalogue lookup before promising a title. Gutenberg has no Ukrainian texts,
  so its books are `['ws:<Wikisource page>', …]`: `scripts/wikisource.mjs` reads the page and its chapter subpages from
  uk.wikisource.org (checking it links to the author's page, leaving out navigation and editors' notes), keeps it in
  `texts/bundled-gzip` under a stable number from 950000 with a `WIKISOURCE TEXT` header, and credits Wikisource. Rooms in `ROOM_LANGUAGES` (`scripts/new-books.mjs`, and in `game.js`) are
  searched on Gutendex in their language, get `book.language` (word help steps aside) and book pages in it;
  `/es/`, `/pt/`, `/fr/`, `/la/`, `/it/`, `/uk/` and `/zh/` are the landing pages. Their books are keyed
  in `data/new-books-resolved.js` as `Title [lang]` (`resolvedKey`), so a French *Madame Bovary* and the English one
  can both stand. The rooms share two lamps
  that move to the reader's room, so adding a room adds no lights. Their reading-table chairs are the library's
  own seats (`registerSeat`), opening one of the room's books. Rooms stand at x −410, −470 and −530 (the Latin room at z 164, the Ukrainian at x −530): keep them clear of
  Crusoe's island (x −420, z 165–199; a test checks).
  For these rooms the text's own `Language:` line must match (a title alone lets translations through). Gutendex
  is often slow; Project Gutenberg's `cache/epub/feeds/pg_catalog.csv` (fetched in a workflow) is the reliable way
  to find a book's number in a given language.
- `/?book=ID` opens a book in the reader; `/?room=mars` (international-wing or es, portuguese-room or pt, chinese-room or zh, french-room or fr, latin-room or la, italian-room or it, ukrainian-room or uk, evening-room, periodicals-room, learners-room, subway, boathouse,
  daily-room, long-corridor, bindery, camera-obscura, arctic, ships-in-bottles, montserrat, pitcairn, tristan, st-helena, norfolk, faroe, galapagos, tahiti, boullee, dickinson, poe, irish, maps, medicine, naturalist, walden, mountain, austen, burns, canada, nemo, forest, carpathians, within, set-texts, voynich, chance, uncatalogued, antipodes, australia, nz, africa, moon, rocket-hall, consulting-room, time-laboratory, lost-kingdoms, verne-rooms, kipling, forest-song, attic, waterford, christmas, christmas-parlour, railway-room, basque, house-of-wisdom, clio-gallery, cinema, dinosaur, combat, alchemy) goes to a room.
- `scripts/repair-texts.mjs` (weekly Repair texts workflow) replaces any damaged bundled text, then bundles any catalogue
  book from Gutenberg that has no text of its own (`--missing` lists them). A book without one is fetched live from
  gutenberg.org in the reader's browser, and when that fails the reader gets an "offline shelf copy": keep them bundled.
  Gutenberg's audio books (catalogue type Sound) have numbers like texts but no text: never list one as a book (the
  Doyle, Verne, Wells and Haggard lists held 79, all recordings of books held as text; a test keeps them out). The
  Catalogue lookup line `= 8613 8614 …` prints each number's type and the texts with the same title. An anthology is
  bundled when its title matches and the author is named in its opening pages (its header names only the editor).
- The Room of the Day runs nightly from `data/daily-rooms.js` (`scripts/daily-room.mjs`). Texts it bundled are swept up two weeks later: a room that quotes
  or lends one of its books needs that number in `LENT_TO_ROOMS` there (28 December 2026: Edwin Drood was swept up, its test failed, and
  nothing was published; `daily-room.test.cjs` now looks for others). Its door on the Grand Hall's west wall (`daily-room.js`,
  `buildDoor`; 20 December 2026, the owner's wish: it was the kit's plain walnut) changes with the room: still hung from
  the kit (plain leaf, so it swings), its face is painted each day in that day's kind's `PALETTES` colours (`leafTexture`:
  ten spines on a lit shelf in its window, the kind and title under them, OPEN TODAY · tomorrow, another room); the
  fanlight is a dial of the month's days round a gilt sun whose ray points at today (`fanTexture`: a CircleGeometry's UVs
  cover the whole square, so a half disc shows the canvas's upper half, centre in the middle); the last three days' leaves,
  torn off the calendar above, lie on the boards at its foot (`tornTexture`). `refreshCalendar` redraws all of it when the
  day changes. No light added.

## Services

- The visitors' book's lectern (`other-readers.js`, `LECTERN`) stands on the rug's west side a few steps ahead of where
  readers arrive (x 0, z 24, facing north), turned to them; its plaque stays on the south wall. Its open pages are aged paper and dark ink with only a faint glow (22 December 2026, the owner's wish: they glared and the names were too pale to read). Since 26 December 2026 (the owner's
  wish) the book is a great volume in oxblood leather with one thin gilt line, a ribbon and a goose quill in a stoneware ink on the ledge
  behind it (to the left: the sign hides the right), and the dialog is the same book lying open (`.vb-book`, `.vb-verso` the
  signatures, `.vb-recto` the form or the letter; one page after the other under 760 px): the cover turns as it opens, a new
  signature is written while a quill crosses the page (`vb-fresh`), and neither moves with less motion. Signatures are in La Belle
  Aurore (Latin only: one with any other letter is set whole in the italic, `HAND`). On touch screens no field takes the cursor on
  opening, so the keyboard does not cover the book. Its pictures are photographs and careful drawings, not gradients (`assets/guest-book`, made by
  `scripts/guest-book-art.py`, run by hand: the First Folio's bare paper, Poly Haven's leather, a quill drawn barb by barb), since the first ones, with flat
  brass corners and a clip-art feather, looked cartoony to the owner: don't put those back. The ✒ button and the pause
  menu open it from anywhere, and a reader who has never signed is reminded once, six minutes in.
- Readers may add a few words of their own to a signature (`words`, at most 200 characters, shown at once after the
  worker's filter: unsuitable words, links, email addresses and long numbers are refused; the owner's choice, 20
  November 2026), and can write privately to the librarian from the same dialog ("Write to the librarian", `/message`):
  a letter is never shown in the book; it is kept for the owner's inbox page, `librarian.html` (unlinked, `noindex`,
  opened with the `VISITORS_BOOK_ADMIN_TOKEN` password; it can also remove signatures), and emailed through Cloudflare
  Email Routing when the `LIBRARIAN_EMAIL` and `LIBRARIAN_EMAIL_FROM` secrets are set (never put the owner's address
  in the repository). The dialog's new strings are in `EXTRA_UI`, one list per language.
- The easel by the rug (`comment-card.js`, `comment-card.test.cjs`; first the decorators', 23 December 2026, asking about the renovations;
  since 26 December, the owner's wish, about the new Clio and librarian): on the rug's east side, across from the visitors' book (`EASEL`), a
  sign with their portraits (`assets/pictures/new-faces.jpg`, a toned picture of the two sculpted figures) opens a comment card (`ASK`: a
  verdict on each, words, name, email; one verdict or a few words will do), sent as a private letter to the librarian
  (`visitorsBook.write`, headed COMMENT CARD), so it is read in the same inbox. Meant for a while, not for good: to ask about something
  else change `ASK`, `TITLE`, `HEADING`, `SENT_KEY`, the sign and the picture; to take it down, remove its script from `index.html` (and
  the count in `experience.test.cjs`). It is only there when the visitors' book service is.
- The visitors' book is a Cloudflare Worker (`worker/visitors-book`, workflow `visitors-book.yml`) at
  library-visitors-book.colm18.workers.dev with KV storage. Never touch the owner's other worker, `theaijournal-mcp`.
  Secrets live in GitHub (`CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`, optionally `VISITORS_BOOK_ADMIN_TOKEN`);
  never ask for tokens to be pasted into chat.
- Analytics: Umami Cloud (events, from an allow-list of names in `analytics.js`) and Cloudflare Web Analytics (page views).
  The library is one page, so each place a reader settles in for three seconds is also sent to Umami as a page view at
  `/room/<place>` (`libraryAnalytics.view`, from game.js's room timer, 18 December 2026): without them every visit read
  as a bounce of 0 s. Bounce rate, visit duration and the Pages report follow rooms from that day on.

## Owner's wishes

- The AI Journal is not to be featured anywhere in the library.
- The English Reading Room keeps only one darker book (Jekyll and Hyde, with a note).
- The library will never have a Russian reading room (the owner's answer to the Ukrainian Book Institute, 28 October
  2026): the Ukrainian Reading Room was made out of admiration for the Ukrainian people and to support them.
- No Russian literature on the shelves, in any language (the owner's wish, 2 November 2026, after the Embassy of
  Ukraine to the UK asked; Russia uses culture as a tool of propaganda). Tolstoy and Dostoyevsky were taken off then.
- Traces of other readers are invented, not real data.
- The point of the library is exploration: in outreach and replies to readers, never offer a list of books or a direct
  plain-text link as a way round the rooms. Send people to a room and help them find their way in it.
- Outbound email uses short links (`https://libraryafterdark.space`, `https://libraryafterdark.space/?room=irish`). The Gmail
  connector rewrites every link it is given, in `body` or as an `href`, with or without `https://`, into a long
  `google.com/url?q=…` redirect; the emails sent up to 11 October went out that way. Write drafts as `htmlBody` with each
  address broken by tags, unlinked (`https<span>://</span>libraryafterdark<span>.</span>space/?room=irish`), which it leaves
  alone and mail programs show (and usually link) as typed. Check a draft with `get_draft` before it is sent.

## Open to-dos

- The Irish texts survey workflow (`scripts/ia-irish-survey.mjs`, 4 December 2026, after Foras na Gaeilge pointed to the
  Internet Archive's books in Irish) ranks the Archive's texts in Irish from 1929 or earlier by how much of each scan's
  text is Irish and how cleanly it was read, to choose books for the shelf in Irish (`irish-gaeilge`); its report is the
  run's artifact. It settles no copyright: check each author's death date. Run by hand with `lang` `basque`
  (5 December 2026), it surveys the Archive's books in Basque the same way, for a possible Basque room. Two are on the shelf from it (5 December
  2026): Hyde's An Sgéaluidhe Gaedhealach and Caoineadh Airt Uí Laoghaire; the shelf holds six. Foras na Gaeilge also pointed to a
  standardised Foras Feasa ar Éirinn on cadhan.com, asked about (not yet answered).
- Gutenberg has no Hindi, Urdu or Bengali texts (Wikisource would be the source, now that `scripts/wikisource.mjs` exists; Urdu needs right-to-left reading)
  and only a handful in Irish (four are on the Irish Room's shelf, beside two from the Internet Archive); CELT (celt.ucc.ie) needs permission to republish.
- The Basque Room was built on 5 December 2026 (above). Still to do there: Kresala is only partly transcribed on Wikiteka;
  Peru Abarka has no author page to check against; Xabiertxo's author died in 1977 (not public domain in Spain); Baroja died
  in 1956 (public domain in the US, not in Spain until 2037); Unamuno's Paz en la guerra and Recuerdos de niñez are not on
  Gutenberg. The Archive survey (`lang basque`) may find more in Basque.
- The Spanish room's *María* (Jorge Isaacs) and Silva's *Poesías* are not on Gutenberg: es.wikisource would need
  `scripts/wikisource.mjs` to read Spanish Wikisource.
- Keep the walk from the Grand Hall through the globe to the Antipodes working: it may be shown live in a talk.

## Outreach and correspondence

This repository is public, so the record of who has been written to about the library, their names and addresses, what
they replied and what corrections they asked for is kept privately, in the Google Doc "The Library After Dark: outreach
log" in the owner's Google Drive (it was in this file until 2 November 2026). Before writing to anyone or answering a
reply, find it with the Google Drive connector (search for its title) and read it; afterwards, add what was sent and what
came back there. Never put a correspondent's name, address or message in the repository, in a commit message or in a
pull request. Corrections that come back are made here like any other change.
