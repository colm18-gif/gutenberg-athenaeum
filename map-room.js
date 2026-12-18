// The Map Room: a great hall off the west wing, behind a door in its north wall (public-domain images from Wikimedia
// Commons, fetched by scripts/fetch-maps.mjs into assets/maps). Below its gallery every map whose size is known hangs at
// its real size, so that a wall map can be seen beside an atlas map (Matthew Edney's suggestion, December 2026): the
// printed and painted wall maps on the north wall, the charts and manuscripts drawn by hand on the west, the maps from
// atlases and books on the east and on the table, and above the gallery, marked NOT TO SCALE, the maps whose size is not
// given here. Two great globes stand either side of the world laid in the floor, under a dome. Any map can be taken down
// and looked at closely in the map viewer. Three shelves: voyages of discovery, maps and their makers, and lands that
// are not on any map. Like the other rooms behind doors, nothing is built until the reader walks up to it, and it is
// freed a little while after they leave.
(function(){
  'use strict';

  // Three shelves. The new arrivals for each (data/new-books.js, rooms map-*) are added to the books listed here.
  const GROUPS=[
    {key:'voyages',name:'VOYAGES OF DISCOVERY',sub:'The journeys the maps were made from',ids:[10636,8106,24777,77820,12929]},
    {key:'makers',name:'MAPS AND THEIR MAKERS',sub:'Geographers, surveyors and the history of the map',ids:[]},
    {key:'lands',name:'NOT ON ANY MAP',sub:'Imaginary lands, most of them with maps',ids:[120,2166,829,2130,13,12,16,1906,201,55,139,32,1951,4032,95]}
  ];
  const RECORDS={10636:['The Travels of Marco Polo — Volume 1','Marco Polo'],8106:['Captain Cook’s Journal During His First Voyage Round the World','James Cook'],24777:['Celebrated Travels and Travellers, Part 1','Jules Verne'],77820:['Select Letters of Christopher Columbus','Christopher Columbus'],12929:['A Voyage to Terra Australis','Matthew Flinders'],
    120:['Treasure Island','Robert Louis Stevenson'],2166:['King Solomon’s Mines','H. Rider Haggard'],829:['Gulliver’s Travels','Jonathan Swift'],2130:['Utopia','Thomas More'],13:['The Hunting of the Snark','Lewis Carroll'],
    12:['Through the Looking-Glass','Lewis Carroll'],16:['Peter Pan','J. M. Barrie'],1906:['Erewhon','Samuel Butler'],201:['Flatland','Edwin A. Abbott'],55:['The Wonderful Wizard of Oz','L. Frank Baum'],139:['The Lost World','Arthur Conan Doyle'],
    32:['Herland','Charlotte Perkins Gilman'],1951:['The Coming Race','Edward Bulwer-Lytton'],4032:['Atlantis','Ignatius Donnelly'],95:['The Prisoner of Zenda','Anthony Hope']};

  // The maps: [title, maker and date, the card]. Their images are assets/maps/<key>.jpg (and <key>-wall.jpg for the
  // frame); assets/maps/maps.json says which Commons file each is, who made it and its licence.
  const MAPS={
    mercator:['A new and enlarged description of the Earth','Gerardus Mercator, Duisburg, 1569','Mercator drew it for sailors: on his projection a course of constant compass bearing is a straight line, which is worth a great deal at sea. The price is that the far north and south are stretched, so Greenland looks as big as Africa, which is about fourteen times larger. It was engraved on eighteen sheets, and most of the maps on phones still use his projection.'],
    waldseemuller:['Universalis Cosmographia','Martin Waldseemüller, Saint-Dié, 1507','The first map to give the New World the name America, after Amerigo Vespucci, whose letters Waldseemüller had read. A thousand copies are thought to have been printed and only one survives; the Library of Congress bought it in 2003 for ten million dollars. Waldseemüller left the name off his later maps, but by then it had caught on.'],
    hondius:['A new map of the whole world, by land and sea','Hendrik Hondius, Amsterdam, 1630','Published in Amsterdam when the Dutch were the finest mapmakers in Europe, it shows the world in two hemispheres. In the corners are portraits of Julius Caesar, Ptolemy, Mercator and the mapmaker’s father, Jodocus Hondius. It was also the first dated map in an atlas to show any part of Australia, a few stretches of coast the Dutch ships had found.'],
    ortelius:['Typus Orbis Terrarum','Abraham Ortelius, Antwerp, 1570','The world map from Ortelius’s Theatrum Orbis Terrarum, usually called the first modern atlas: maps of one size and style, bound together as a book. Along the bottom runs a vast southern continent, Terra Australis, marked as not yet known, which was honest. Ortelius later wondered whether the Americas had once been joined to Europe and Africa, three centuries before anyone could say why.'],
    ptolemy:['The world according to Ptolemy','After Claudius Ptolemy; printed at Ulm, 1482','In about 150 AD Ptolemy, working in Alexandria, listed some eight thousand places by latitude and longitude, so that anyone could draw the world from his tables. No map from his own time survives; this one was drawn from them thirteen centuries later, when his Geography had been rediscovered in the West. The Indian Ocean is a closed lake and Asia runs on far too long, which encouraged Columbus.'],
    hereford:['The Hereford Mappa Mundi','Made about 1300; it names Richard of Haldingham','Drawn on a single calf skin about a metre and a half high, it is the largest medieval map to survive, and it still hangs in Hereford Cathedral. Jerusalem is at the centre and east is at the top, with Paradise, and the world is full of history, scripture and strange peoples. Europe and Africa are labelled the wrong way round, which is a comfort to anyone who has ever made a map.'],
    'piri-reis':['The Piri Reis map','Piri Reis, Gallipoli, 1513','Piri Reis, an Ottoman admiral, drew this world map on parchment in 1513, and only its western part survives, with the Atlantic coasts of Europe, Africa and South America. His notes on it say he worked from about twenty older maps, among them one by Columbus that is now lost. It was found in the Topkapı Palace in Istanbul in 1929, while the palace was being made into a museum.'],
    idrisi:['The Tabula Rogeriana','Muhammad al-Idrisi, Palermo, 1154','Al-Idrisi, a geographer from Ceuta, made his map of the world for King Roger II of Sicily, with a book about it called The Pleasure of Him Who Longs to Cross the Horizons. As on most Arab maps of the time, south is at the top. It survives in later copies of the book as seventy regional maps; this is Konrad Miller’s copy of the 1920s, which puts them together as one, with the names written out in the Latin alphabet.'],
    catalan:['The Catalan Atlas','Attributed to Abraham Cresques, Majorca, 1375','Made on Majorca and sent to King Charles V of France, it is one of the most splendid maps of the Middle Ages, painted on leaves of vellum. In West Africa sits Mansa Musa, king of Mali, holding up a nugget of gold; his pilgrimage to Mecca half a century before had made Mali famous for its wealth. Timbuktu is marked near him.'],
    ricci:['A map of the myriad countries of the world','Matteo Ricci with Li Zhizao, Beijing, 1602; a later coloured copy, made in Japan','Matteo Ricci, an Italian Jesuit, made it in Beijing with the scholar Li Zhizao, with China near the middle and the Americas at the right, for the first time on a Chinese map. It was printed from wooden blocks on six large panels, and the Wanli Emperor had copies made. Its notes, in Chinese, describe the lands and peoples of the world and explain, politely, that the earth is round.'],
    pacific:['Maris Pacifici','Abraham Ortelius, Antwerp, 1589','The first printed map of the Pacific Ocean on its own, made by Ortelius from Spanish and Portuguese sources. Magellan’s ship the Victoria sails across it, the only one of his five ships to come home. Below lies the great southern land the mapmakers were sure of, not yet discovered, and indeed not there.'],
    'de-la-cosa':['The map of Juan de la Cosa','Juan de la Cosa, 1500','Juan de la Cosa sailed with Columbus, and owned the Santa María, which ran aground off Hispaniola on the first voyage. His map, drawn on two hides joined together, is the oldest to survive that shows the New World. It is kept in the Naval Museum in Madrid, and the new lands on it are painted green.'],
    snow:['Cholera in Soho','John Snow, London, 1854','In the cholera outbreak of 1854 the doctor John Snow marked each death in Soho as a small black bar at its house, and the bars piled up around the water pump in Broad Street. He persuaded the parish to take the handle off the pump, though by then the outbreak was already waning. The map, published the next year, helped to show that cholera is carried in water, not in bad air.'],
    smith:['A delineation of the strata of England and Wales','William Smith, London, 1815','William Smith, a canal surveyor with little schooling, spent years noting which rocks lay under which, and made the first geological map of a whole country, more than two and a half metres tall and coloured by hand. The gentlemen of the Geological Society borrowed his work without much credit, and he was in a debtors’ prison in 1819. In 1831 the same society gave him the first Wollaston Medal.'],
    'speed-ireland':['The Kingdome of Irland','John Speed, London, 1610','From John Speed’s atlas of the British Isles, The Theatre of the Empire of Great Britaine, published in 1611 and 1612. Down the sides stand Irish men and women of different ranks in their dress, as an English mapmaker imagined them. The Irish Room, across the Grand Hall, has the country’s own books.'],
    'treasure-island':['The map of Treasure Island','Robert Louis Stevenson, 1883','One wet summer at Braemar in 1881, Stevenson drew a map of an island with his stepson, and the story of Treasure Island grew out of it. The first map was lost in the post on its way to the publishers, and he had to draw it again to fit the book, which he said was much harder. Billy Bones’s notes in the corner are worth reading closely.'],
    snark:['The Bellman’s map','After Henry Holiday’s chart for Lewis Carroll’s The Hunting of the Snark, 1876','“He had bought a large map representing the sea, / Without the least vestige of land: / And the crew were much pleased when they found it to be / A map they could all understand,” Carroll wrote of the Bellman. Henry Holiday drew it for the first edition, and this copy was made for the library from the poem. It is the only map in this room that is entirely accurate.'],
    mars:['A map of Mars','Giovanni Schiaparelli’s map of 1888, from a book of the time','In 1877 the Italian astronomer Giovanni Schiaparelli mapped Mars, naming its seas and lands from classical myth and geography, and crossing them with fine dark lines he called canali, channels. In English they became canals, and Percival Lowell spent years arguing that Martians had dug them. The Reading Room of Helium, on Mars itself, has the rest of the argument.'],
    riccioli:['The Moon','Giovanni Battista Riccioli and Francesco Maria Grimaldi, Bologna, 1651','Two Jesuit astronomers at Bologna drew this map of the Moon for Riccioli’s Almagestum Novum, and named its craters after astronomers and philosophers and its dark plains after the weather. Most of their names are still in use. Apollo 11 came down in their Sea of Tranquillity.'],
    cellarius:['The Copernican system','Andreas Cellarius, Harmonia Macrocosmica, Amsterdam, 1660–61','Andreas Cellarius, a schoolmaster in Hoorn, made the most beautiful celestial atlas of his age. This plate shows the Sun at the centre with the planets around it, as Copernicus had argued; other plates in the same book put the Earth at the centre, so readers could take their pick. It is a map of the heavens, the one map nobody has finished.'],
    peutinger:['The Peutinger Table','A medieval copy of a Roman map of the roads; drawn again by Konrad Miller, 1887','Thought to be the only map of the Roman roads to survive, copied on a scroll in the Middle Ages from a Roman original: eleven sheets of parchment, 6.75 metres long and only 35 centimetres high, from the Atlantic to India. The world is pulled out sideways to fit, and what matters is the roads, the stopping places along them and the distances between. It is named for Konrad Peutinger of Augsburg, who was left it in 1508, and it is in Vienna now.'],
    ebstorf:['The Ebstorf Map','Made in northern Germany, perhaps between 1234 and 1240; destroyed in 1943; a facsimile','Painted on thirty sheets of parchment sewn together, about 3.6 metres square, it was larger even than the Hereford map: Christ’s head at the top, his hands at either side and his feet at the bottom, with Jerusalem in the middle and east at the top. It was found in the convent at Ebstorf in 1843. The original was destroyed in the bombing of Hanover in 1943, and it is known now from photographs taken in 1891 and from the facsimiles made before then.'],
    psalter:['The Psalter map','Made in England between 1262 and 1280; the British Library','This little map of the world, 17 centimetres high, was painted in a psalter, a book of psalms, and it has as much in it as maps a hundred times its size: Christ blessing at the top, Jerusalem at the centre, east at the top and the strange peoples of the world along its edge. No other psalter of the Middle Ages is known to have one. Set it beside the Hereford map and the Ebstorf: the same world, made to be held in the hand.'],
    'fra-mauro':['The world map of Fra Mauro','Fra Mauro, Murano, about 1450; Carlo Naya’s photograph of 1873','Fra Mauro, a monk of the monastery of San Michele on the island of Murano, made this map of the world on vellum in a gilded frame 2.4 metres square, with south at the top and some three thousand notes. It is the largest map to survive from early modern Europe. He drew on old maps and books and on what travellers told him in Venice, and he believed, rightly, that the Indian Ocean was no closed sea and that a ship could sail round Africa.'],
    martellus:['A map of the world','Henricus Martellus, Florence, about 1491','Henricus Martellus, a German mapmaker in Florence, drew this great map of the world, 201 by 122 centimetres, about 1491, the year before Columbus sailed. Its writing had faded past reading until it was photographed in many wavelengths of light in 2014, which brought back names, creatures and the peoples of its edges. It was found again in the 1960s and given to Yale, where it is in the Beinecke Library.'],
    cantino:['The Cantino planisphere','A Portuguese map, Lisbon, 1502','In 1502 Alberto Cantino, an agent of the Duke of Ferrara, paid twelve gold ducats for this map in Lisbon and smuggled it to Italy. It shows what the Portuguese had just learned: the coast of Brazil, reached by Cabral’s fleet in 1500, and the coast of Africa with the stone crosses set up by Diogo Cão and Bartolomeu Dias. It measures 220 by 105 centimetres and is in the Biblioteca Estense at Modena.'],
    gough:['The Gough Map','England, about 1400','A map of Great Britain with east at the top, London and York in gold, and red lines between the towns marked with distances in Roman numerals: its England and Wales are good, its Scotland very poor. Nobody knows who made it, and recent study finds layers added over years, from about 1390 into the fifteenth century. It is named for Richard Gough, who left it to the Bodleian Library in Oxford in 1809.'],
    nuremberg:['The world in the Nuremberg Chronicle','Hartmann Schedel, printed by Anton Koberger, Nuremberg, 1493','A woodcut map of the world after Ptolemy, printed in Hartmann Schedel’s great illustrated chronicle of the world the year after Columbus sailed, and showing nothing he found. The three sons of Noah hold up its corners, and down one side stand the monstrous peoples that the ancient writers put at the edges of the earth. It is a book map, made to fill a page of a very large book.'],
    't-o':['The first printed map','From Isidore of Seville’s Etymologies, printed by Günther Zainer, Augsburg, 1472','The world as a circle, an O, divided by a T into three parts: Asia above, Europe and Africa below, each with the name of the son of Noah who peopled it. Isidore wrote his encyclopaedia in the seventh century, and this little woodcut from the edition printed at Augsburg in 1472 is usually called the first map printed in Europe. It is the smallest idea of the world in this hall, and one of the oldest.'],
  };
  // Each map's real size, in centimetres across and down as it is shown, from the holding libraries' catalogues and the
  // standard accounts, so that the viewer can show how small Snow's map is and how large Smith's. `part` marks a
  // picture of only part of the thing measured (the lineup then draws the whole as a plain sheet). A map with no
  // well-attested size is left out rather than guessed.
  const SIZES={
    mercator:[202,124,'its eighteen sheets together, with the border'],
    waldseemuller:[233,128,'its twelve sheets together'],
    hondius:[54,38,'the sheet, about'],
    ortelius:[49,34,'the printed map, about'],
    ptolemy:[56,40,'the sheet, about'],
    hereford:[133,158,'a single calf skin, about'],
    'piri-reis':[63,87,'the surviving fragment, about'],
    catalan:[300,65,'its six leaves laid side by side, about; the picture is part of one',true],
    ricci:[365,182,'the six panels of the 1602 printing together, about; the copy shown is a later one',true],
    pacific:[49,34,'the printed map, about'],
    'de-la-cosa':[186,96,'the parchment at its widest, about'],
    snow:[39,37,'the map folded out of Snow’s book, about'],
    smith:[183,259,'its fifteen sheets together: more than six feet by eight'],
    'speed-ireland':[51,39,'the sheet, about'],
    'treasure-island':[12.5,19,'no larger than a page of the first edition, which is 19 by 12.5 cm'],
    cellarius:[53,44,'the plate, about'],
    peutinger:[675,35,'its eleven sheets of parchment together'],
    ebstorf:[360,360,'its thirty sheets of parchment sewn together, about; the original was destroyed in 1943'],
    psalter:[12.5,17,'the map on its page of the psalter'],
    'fra-mauro':[240,240,'the map in its gilded frame'],
    martellus:[201,122,'the map, about'],
    cantino:[220,105,'the parchment, about'],
    gough:[115,56,'the parchment, about']
  };
  // Who holds the original (for a map of which there is only one) or the copy photographed, from each file's own Source
  // on Wikimedia Commons (kept in maps.json as `credit`). A link only where the address is the institution's own.
  const HOLDERS={
    mercator:['This copy: the University Library, Basel'],
    waldseemuller:['The only surviving copy: the Library of Congress, Washington','https://www.loc.gov/resource/g3200.ct000725'],
    ortelius:['This copy: the Library of Congress, Washington','https://www.loc.gov/maps/'],
    hereford:['The original: Hereford Cathedral','https://www.themappamundi.co.uk/','Explore it on the Mappa Mundi Trust’s own site'],
    'piri-reis':['The original: the Topkapı Palace Museum Library, Istanbul (H. 1824)'],
    idrisi:['Konrad Miller’s assembly of the sectional maps in al-Idrisi’s book, from a manuscript in Oxford (Bodleian, MS. Pococke 375) or Paris (BnF, MS. Arabe 2221)'],
    hondius:['This copy: the State Library of New South Wales, Sydney','https://www.sl.nsw.gov.au/'],
    snow:['This copy: as restored for the John Snow site of UCLA’s Department of Epidemiology','https://www.ph.ucla.edu/epi/snow.html'],
    cellarius:['This copy: from Robert van Gent’s pages on the atlas, Utrecht University','https://webspace.science.uu.nl/~gent0113/cellarius/cellarius_plates.htm'],
    'treasure-island':['This copy: the Beinecke Rare Book and Manuscript Library, Yale','https://beinecke.library.yale.edu/'],
    catalan:['The original: the Bibliothèque nationale de France, Paris','https://gallica.bnf.fr/ark:/12148/btv1b55002481n'],
    ricci:['This copy: the Kano Collection, Tohoku University Library','https://www.library.tohoku.ac.jp/en/'],
    'speed-ireland':['This copy: the British Museum, London','https://www.britishmuseum.org/collection/object/P_1870-0514-2830-'],
    'de-la-cosa':['The original: the Museo Naval, Madrid'],
    peutinger:['Konrad Miller’s facsimile of 1887; the original is in the Austrian National Library, Vienna'],
    ebstorf:['This copy: a facsimile of the destroyed original, from Leuphana University, Lüneburg'],
    psalter:['The original: the British Library, London (Add MS 28681)'],
    'fra-mauro':['This copy: Carlo Naya’s life-size photograph of 1873; the original is in the Biblioteca Nazionale Marciana, Venice'],
    martellus:['The original: the Beinecke Rare Book and Manuscript Library, Yale','https://beinecke.library.yale.edu/'],
    cantino:['The original: the Biblioteca Estense Universitaria, Modena'],
    gough:['The original: the Bodleian Library, Oxford','https://www.goughmap.org/'],
    nuremberg:['This copy: the PJ Mode Collection of Persuasive Cartography, Cornell University Library'],
    't-o':['This copy: from Günther Zainer’s edition of the Etymologies, Augsburg, 1472']
  };
  const READER=170;   // the reader drawn beside each map, in centimetres
  // A reader standing, as a path 170 units tall (feet at y 170), for the drawings to scale.
  const FIGURE='M50 0a12 12 0 1 1 0 24a12 12 0 1 1 0-24M38 29h24l8 60h-8l-5-38v119h-10v-70h-2v70h-10V51l-5 38h-8z';
  const CARDS={
    sign:['The Map Room','Maps of the world as it was known and as it was imagined, from the Middle Ages to the age of the surveyors. Below the gallery every map hangs at its real size, so the great wall maps can be set against the maps from books. Look at any map and it will come down for you to read closely.'],
    wall:['Wall maps','Wall maps were made to be seen from across a room: printed ones came on many sheets, engraved or cut in wood, to be pasted together and hung, Waldseemüller’s on twelve, Mercator’s on eighteen and Smith’s on fifteen. The Hereford map was drawn on a single skin to hang in its cathedral. Maps that hang on walls fade, crack and are thrown away, which is why Waldseemüller’s is known from one copy.'],
    manuscript:['One of a kind','Drawn and painted by hand, each of these is the only one of its kind, from the Catalan Atlas of 1375 to Piri Reis’s map of 1513, in the order they were made. Most were drawn on parchment or vellum, and Fra Mauro’s fills a frame taller than a reader. They were made for kings, dukes, admirals and pilots, not for sale, and one of them, the Cantino map, was smuggled.'],
    book:['Maps from books','Atlas maps were printed to be bound into books, a sheet folded down the middle, so none could be much larger than the book opened flat. Ortelius’s Theatrum of 1570, often called the first modern atlas, put maps of one size together as a volume, and his two maps here hang at that size. Set them beside the wall maps across the hall: the difference is the difference between a book and a wall.'],
    upper:['Not to scale','Most maps up here hang at no particular size, because their own is not given here: a plate from a book whose edition is uncertain, a copy pieced together from a manuscript’s pages, a woodcut from a book, a chart drawn for the library. Two are here because they are too large to hang below, and they are at their real size: the Ebstorf map on the north wall, and the Peutinger table, 6.75 metres long, on the east. Below the gallery every map is at its real size.'],
    rule:['At their real size','Every map below the gallery hangs at its real size, and a brass rule marked in tenths of a metre runs along the dado under them to measure them by. The maps on the table are at their real size too, and so are the two largest, up on the gallery. A reader standing in front of one is the best scale of all.'],
    catalan:['The Catalan Atlas, at its real size','The Catalan Atlas is six leaves of vellum, each about fifty centimetres wide and sixty-five high, mounted on boards that fold like a screen; this case shows them at that size, left plain. The photograph above is a detail of one leaf, Mansa Musa and the Sahara, and is not to scale. The atlas is in the Bibliothèque nationale de France.'],
    terrestrial:['The terrestrial globe','Vincenzo Coronelli made a pair of globes for Louis XIV, finished in 1683, each 3.87 metres across; they are now in the Bibliothèque nationale de France. This one is made to the same size, with the coasts as the library knows them today. Give it a turn.'],
    celestial:['The celestial globe','Coronelli’s pair had a celestial globe as well as a terrestrial one, of the same size. This one shows the stars the library’s ceiling shows, with the ecliptic in gold and the hours of right ascension in brass. Give it a turn and the heavens go round.'],
    floor:['The world in the floor','In the Citizens’ Hall of Amsterdam’s town hall, now the Royal Palace, the world is laid in the marble floor for everyone to walk across. This one is the library’s own, two hemispheres in marble and brass. The coasts are those of today, which no map on these walls quite agrees with.'],
    dome:['The dome','Painted with the night sky, a rose of thirty-two points at its crown, as on the old charts, and the names of the eight winds of the Mediterranean round its foot. Tramontana blows from the north, Levante from the east, Ostro from the south and Ponente from the west. The others come between.'],
    gallery:['The gallery','The atlases are kept up here, closed and flat, as atlases should be, with the lands that are not on any map on the west wall. The stair in the south-east corner comes up to it, and the maps of no particular size hang at eye level along it, with the Ebstorf map and the Peutinger table at their real size. Their atlas maps are the ones below, at the size their pages allow.'],
    table:['The map table','Three maps from books, laid under glass at their real size: Snow’s cholera map, the Psalter map and the map of Treasure Island. Snow’s is not much larger than a page; the other two would fit in a hand. The Psalter map shows the whole world, and the Ebstorf map up on the gallery shows the same world more than twenty times as wide.'],
    chest:['A plan chest','Wide, shallow drawers for maps kept flat, as map libraries keep them, because a rolled map wants to stay rolled and a folded one tears along its folds. The drawers are labelled by sea and by century. One is marked TERRA INCOGNITA and is empty.'],
    glass:['A reading glass','For the small print at the edges of old maps, where the sea monsters live. Any map in this hall can be looked at closely: just look at it.'],
    stair:['The gallery stair','Twenty-four oak steps up to the gallery, where the atlases are kept and the maps of no particular size hang at eye level. Mind the handrail; it is older than it looks.'],
    dividers:['A pair of dividers','Brass map dividers, for walking distances across a chart one step at a time. Set them to a league on the scale and count.']};

  // Where each map hangs: [key, wall, its centre along the wall from the room's middle, and, for the maps above the
  // gallery and the Catalan detail only, the height of its centre and the largest it may be]. Every other map hangs at
  // its real size (SIZES), its foot on the line just above the dado, or centred at eye height if it is small.
  const HANG=[
    // the north wall: the wall maps, in the order they were made
    ['hereford','north',-10],['waldseemuller','north',-5],['mercator','north',0],['ricci','north',5],['smith','north',10],
    // the west wall: one of a kind, drawn by hand, in the order they were made from the south end to the north (the
    // kit locker is in its north end): the Catalan Atlas in its case, the Gough map, Fra Mauro's, Martellus's, Juan de
    // la Cosa's, the Cantino planisphere and Piri Reis's
    ['catalan','west',7.82,2.42,.9,.68],['gough','west',5.215],['fra-mauro','west',3.09],['martellus','west',.535],['de-la-cosa','west',-1.75],['cantino','west',-4.13],['piri-reis','west',-5.895],
    // the east wall: maps from atlases (its south end holds the mapmakers' shelf and the Medicine Room's door)
    ['ptolemy','east',8.4],['ortelius','east',7.15],['pacific','east',5.9],['hondius','east',4.65],['speed-ireland','east',3.4],['cellarius','east',2.15],
    // above the gallery: the maps whose size is not given here, and the two too large to hang below it, which are at
    // their real size: the Ebstorf map between al-Idrisi's and Mars, the Peutinger table along the east gallery between
    // two book maps
    ['idrisi','north',-6.5,7.1,3.8,1.9],['ebstorf','north',0,6.98],['mars','north',6.5,7.1,3,1.9],['riccioli','south',-6.5,7.1,2.2,2.2],['snark','south',6.5,7.1,2.8,2],
    ['nuremberg','east',5.6,6.6,1.6,1.2],['peutinger','east',0,6.45],['t-o','east',-5.2,6.5,.9,.9]
  ];
  // Three maps from books, laid flat on the map table under glass at their real size.
  const TABLE=[['snow',-.42],['psalter',.02],['treasure-island',.42]];
  const ORDER=[...HANG.map(h=>h[0]),...TABLE.map(t=>t[0])];

  // ---------- the map viewer ----------
  // A page over the library: the map as large as the screen allows, to be zoomed (wheel, pinch, + and −, a double
  // click) and dragged, with its card beside it and arrows to walk round the room's other maps.
  function createViewer({base,manifest,onOpen,onClose,onView}){
    let root=null,img=null,stage=null,caption=null,index=0,open=false,scale=1,x=0,y=0,fitScale=1,lining=false;
    const pointers=new Map();let pinch=null,drag=null;
    function style(){
      if(document.getElementById('mapViewerStyle'))return;const s=document.createElement('style');s.id='mapViewerStyle';
      s.textContent=`#mapViewer{position:fixed;inset:0;z-index:42;display:grid;grid-template-columns:1fr minmax(260px,340px);background:rgba(8,9,8,.94);color:#e8dcc0;font-family:Georgia,serif}
#mapViewer.hidden{display:none}#mapViewer .mv-stage{position:relative;overflow:hidden;touch-action:none;cursor:grab;background:radial-gradient(circle at 50% 50%,#2a2218,#0b0a08)}
#mapViewer .mv-stage.dragging{cursor:grabbing}#mapViewer img{position:absolute;left:0;top:0;transform-origin:0 0;max-width:none;user-select:none;-webkit-user-drag:none;box-shadow:0 10px 60px #000}
#mapViewer .mv-missing{position:absolute;inset:0;display:grid;place-items:center;padding:30px;text-align:center;font-style:italic;color:#bfae8e}
#mapViewer aside{padding:28px 24px 20px;overflow:auto;border-left:1px solid #5a4528;background:linear-gradient(160deg,#241a10,#121512)}
#mapViewer small{color:#c9a46b;letter-spacing:.2em;font-size:12px}#mapViewer h2{font-weight:normal;font-size:25px;line-height:1.2;color:#f3e3bf;margin:10px 0 6px}
#mapViewer .mv-maker{font-style:italic;color:#cbb58c;margin:0 0 14px}#mapViewer .mv-note{line-height:1.55;margin:0 0 16px}#mapViewer .mv-credit{font-size:13px;color:#a8987a;line-height:1.45}
#mapViewer .mv-credit a{color:#d9b97a}#mapViewer .mv-tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:18px}
#mapViewer button{font:inherit;font-size:15px;color:#f0dfbd;background:#2c2014;border:1px solid #9a7a48;border-radius:3px;padding:7px 12px;cursor:pointer}#mapViewer button:hover,#mapViewer button:focus-visible{background:#4a3520;outline:none}
#mapViewer .mv-size{font-size:14px;line-height:1.45;color:#d6c6a4;margin:0 0 12px}#mapViewer .mv-size svg{display:block;margin:8px 0 2px;overflow:visible}
#mapViewer .mv-lineup{position:absolute;inset:0;overflow:auto;padding:22px 26px 40px;display:flex;flex-wrap:wrap;align-items:flex-end;align-content:flex-start;gap:26px 22px;cursor:default;touch-action:pan-x pan-y}
#mapViewer .mv-lineup>p{flex:1 0 100%;margin:0;font-style:italic;color:#cbb58c;line-height:1.45}
#mapViewer .mv-lineup button{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;gap:6px;padding:0;background:none;border:0;color:#cbb58c;font-size:12px;max-width:none}
#mapViewer .mv-lineup button>span:last-child{max-width:150px;text-align:center;line-height:1.3}#mapViewer .mv-lineup button:hover,#mapViewer .mv-lineup button:focus-visible{background:none;color:#f3e3bf}#mapViewer .mv-lineup button:focus-visible .mv-sheet{outline:2px solid #d9b97a}
#mapViewer .mv-sheet{display:block;background:#b79a6a center/100% 100% no-repeat;box-shadow:0 6px 24px #000;border:1px solid #6b5432}#mapViewer .mv-sheet.part{background-image:none;background-color:#bba277}
#mapViewer .mv-lineup .mv-reader{display:flex;flex-direction:column;align-items:center;gap:6px;color:#8f826a;font-size:12px}
#mapViewer .mv-close{position:absolute;top:10px;right:12px}#mapViewer .mv-hint{font-size:13px;color:#8f826a;margin-top:14px;font-style:italic}
@media (max-height:520px) and (min-width:761px){#mapViewer{grid-template-columns:1fr minmax(220px,36vw)}#mapViewer aside{padding:14px 16px}#mapViewer h2{font-size:19px;margin-top:4px}#mapViewer .mv-note{font-size:14px;line-height:1.45}#mapViewer .mv-hint{display:none}}
@media (max-width:760px){#mapViewer{grid-template-columns:1fr;grid-template-rows:1fr auto}#mapViewer aside{max-height:42vh;border-left:0;border-top:1px solid #5a4528;padding:16px 16px 14px}#mapViewer h2{font-size:20px;margin-top:6px}#mapViewer .mv-close{top:auto;bottom:calc(42vh + 10px)}}`;
      document.head.appendChild(s);
    }
    function build(){
      style();root=document.createElement('div');root.id='mapViewer';root.className='hidden';root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby','mvTitle');
      root.innerHTML=`<div class="mv-stage" aria-label="The map. Drag to move it, scroll or pinch to zoom."><img alt=""><div class="mv-missing hidden">This map has not arrived yet. Its card is beside it.</div><div class="mv-lineup hidden" role="list" aria-label="The maps to one scale"></div></div>
        <aside><small>THE MAP ROOM</small><h2 id="mvTitle"></h2><p class="mv-maker"></p><p class="mv-note"></p><div class="mv-size"></div><p class="mv-credit"></p>
        <div class="mv-tools"><button type="button" data-act="prev" aria-label="The previous map">← Previous</button><button type="button" data-act="next" aria-label="The next map">Next →</button>
        <button type="button" data-act="out" aria-label="Zoom out">−</button><button type="button" data-act="in" aria-label="Zoom in">+</button><button type="button" data-act="fit">Whole map</button><button type="button" data-act="scale" aria-pressed="false">All to scale</button></div>
        <p class="mv-hint">Drag to move the map; scroll, pinch or double-click to look closer. Escape puts it back.</p></aside>
        <button type="button" class="mv-close" data-act="close">Back to the room</button>`;
      document.body.appendChild(root);stage=root.querySelector('.mv-stage');img=root.querySelector('img');caption=root.querySelector('aside');
      root.addEventListener('click',e=>{const act=e.target.closest('[data-act]')?.dataset.act;if(!act)return;if(act==='close')close();else if(act==='prev')show(index-1);else if(act==='next')show(index+1);else if(act==='in')zoom(1.6);else if(act==='out')zoom(1/1.6);else if(act==='fit'){lineup(false);fit()}else if(act==='scale')lineup(!lining);else if(act==='pick')show(ORDER.indexOf(e.target.closest('[data-key]').dataset.key))});
      img.addEventListener('load',()=>{root.querySelector('.mv-missing').classList.add('hidden');fit()});
      img.addEventListener('error',()=>{root.querySelector('.mv-missing').classList.remove('hidden');img.style.visibility='hidden'});
      stage.addEventListener('wheel',e=>{if(lining)return;e.preventDefault();const r=stage.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.0015),e.clientX-r.left,e.clientY-r.top)},{passive:false});
      stage.addEventListener('dblclick',e=>{if(lining)return;const r=stage.getBoundingClientRect();if(scale>fitScale*1.5)fit();else zoom(2.5,e.clientX-r.left,e.clientY-r.top)});
      stage.addEventListener('pointerdown',e=>{if(lining)return;stage.setPointerCapture?.(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1)drag={x:e.clientX-x,y:e.clientY-y};else if(pointers.size===2){const [a,b]=[...pointers.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),scale};drag=null}stage.classList.add('dragging')});
      stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
        if(pinch&&pointers.size===2){const [a,b]=[...pointers.values()],r=stage.getBoundingClientRect(),d=Math.hypot(a.x-b.x,a.y-b.y);zoomTo(pinch.scale*d/pinch.d,(a.x+b.x)/2-r.left,(a.y+b.y)/2-r.top)}
        else if(drag){x=e.clientX-drag.x;y=e.clientY-drag.y;apply()}});
      const up=e=>{pointers.delete(e.pointerId);if(pointers.size<2)pinch=null;if(pointers.size===1){const p=[...pointers.values()][0];drag={x:p.x-x,y:p.y-y}}else if(!pointers.size){drag=null;stage.classList.remove('dragging')}};
      stage.addEventListener('pointerup',up);stage.addEventListener('pointercancel',up);
      window.addEventListener('resize',()=>{if(open)fit()});
      // While the map is down, keys belong to it: nothing walks, and Escape puts it back.
      window.addEventListener('keydown',e=>{if(!open)return;e.stopImmediatePropagation();const k=e.key;
        if(k==='Escape'){e.preventDefault();close()}else if(k==='ArrowRight'){e.preventDefault();show(index+1)}else if(k==='ArrowLeft'){e.preventDefault();show(index-1)}
        else if(k==='+'||k==='='){zoom(1.4)}else if(k==='-'||k==='_'){zoom(1/1.4)}else if(k==='0'){fit()}},true);
      window.addEventListener('keyup',e=>{if(open)e.stopImmediatePropagation()},true);
    }
    function apply(){if(!img.naturalWidth)return;const r=stage.getBoundingClientRect(),w=img.naturalWidth*scale,h=img.naturalHeight*scale;
      // Keep some of the map on the screen however far it is dragged.
      const m=60;x=Math.min(r.width-m,Math.max(m-w,x));y=Math.min(r.height-m,Math.max(m-h,y));img.style.transform=`translate(${x}px,${y}px) scale(${scale})`}
    function fit(){if(!img.naturalWidth)return;const r=stage.getBoundingClientRect();fitScale=Math.min((r.width-24)/img.naturalWidth,(r.height-24)/img.naturalHeight);scale=fitScale;x=(r.width-img.naturalWidth*scale)/2;y=(r.height-img.naturalHeight*scale)/2;apply()}
    function zoomTo(next,cx,cy){const r=stage.getBoundingClientRect();if(cx==null){cx=r.width/2;cy=r.height/2}next=Math.max(fitScale*.8,Math.min(fitScale*14,Math.max(next,.02)));x=cx-(cx-x)*next/scale;y=cy-(cy-y)*next/scale;scale=next;apply()}
    function zoom(f,cx,cy){zoomTo(scale*f,cx,cy)}
    function show(i){
      index=(i+ORDER.length)%ORDER.length;const key=ORDER[index],[title,maker,note]=MAPS[key],info=manifest()[key];
      caption.querySelector('h2').textContent=title;caption.querySelector('.mv-maker').textContent=maker;caption.querySelector('.mv-note').textContent=note;
      lineup(false);caption.querySelector('.mv-size').replaceChildren(...sizeParts(key));
      const credit=caption.querySelector('.mv-credit');credit.replaceChildren();
      const held=HOLDERS[key];
      if(held){if(held[1]&&!held[2]){const a=link(held[1],held[0]);credit.append(a,'. ')}else credit.append(held[0]+'. ');if(held[2]){credit.append(link(held[1],held[2]),'. ')}}
      if(info?.drawn)credit.append('Drawn for the library after the poem; the chart itself is in the public domain.');
      else if(info){credit.append('Image: ');const a=document.createElement('a');a.href=info.page;a.target='_blank';a.rel='noopener';a.textContent='Wikimedia Commons';credit.append(a,`, ${/public domain|^pd/i.test(info.licence)?'in the public domain':info.licence}.`)}
      img.style.visibility='visible';root.querySelector('.mv-missing').classList.add('hidden');img.removeAttribute('src');img.alt=`${title}, ${maker}`;
      if(info)img.src=`${base}${key}.jpg`;else{img.style.visibility='hidden';root.querySelector('.mv-missing').classList.remove('hidden')}
      const trailText=onView?.(key);let slip=caption.querySelector('.mv-trail');if(trailText){if(!slip){slip=document.createElement('p');slip.className='mv-note mv-trail';caption.querySelector('.mv-note').after(slip)}slip.textContent='A loose slip — '+trailText+' (Kept in your journal.)'}else slip?.remove();
    }
    function link(href,text){const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener';a.textContent=text;return a}
    // Its real size, and a drawing of it beside a reader 1.7 m tall, at the one scale every map is drawn to (so Snow's
    // map is a postcard by the reader's knee and Smith's stands a metre over their head).
    function sizeParts(key){
      const size=SIZES[key];if(!size){const p=document.createElement('span');p.textContent='Its real size is not given here.';return [p]}
      const [w,h,how]=size,k=.42,fw=60*k,gap=10,W=fw+gap+w*k,H=Math.max(READER,h)*k,NS='http://www.w3.org/2000/svg';
      const fmt=n=>n>=100?`${(n/100).toFixed(n%100?2:0).replace(/0$/,'')} m`:`${n} cm`;
      const text=document.createElement('span');text.textContent=`Real size: ${fmt(w)} across, ${fmt(h)} down (${how}).`;
      const svg=document.createElementNS(NS,'svg');svg.setAttribute('width',String(Math.ceil(W)));svg.setAttribute('height',String(Math.ceil(H)+1));
      svg.setAttribute('viewBox',`0 0 ${W} ${H+1}`);svg.setAttribute('role','img');svg.setAttribute('aria-label',`The map drawn to scale beside a reader 1.7 metres tall`);
      const fig=document.createElementNS(NS,'path');fig.setAttribute('d',FIGURE);fig.setAttribute('fill','#8f826a');fig.setAttribute('transform',`translate(${-20*k} ${H-READER*k}) scale(${k})`);
      const sheet=document.createElementNS(NS,'rect');sheet.setAttribute('x',String(fw+gap));sheet.setAttribute('y',String(H-h*k));sheet.setAttribute('width',String(w*k));sheet.setAttribute('height',String(h*k));
      sheet.setAttribute('fill','#c9a46b');sheet.setAttribute('fill-opacity','.55');sheet.setAttribute('stroke','#e2c690');sheet.setAttribute('stroke-width','1');
      const floor=document.createElementNS(NS,'line');floor.setAttribute('x1','0');floor.setAttribute('x2',String(W));floor.setAttribute('y1',String(H+.5));floor.setAttribute('y2',String(H+.5));floor.setAttribute('stroke','#5a4528');
      svg.append(floor,fig,sheet);return [text,svg];
    }
    // Every map with a known size, side by side at one scale with a reader among them; choosing one opens it.
    function lineup(on){
      if(!root)return;lining=on;const box=root.querySelector('.mv-lineup');box.classList.toggle('hidden',!on);
      root.querySelector('[data-act="scale"]').setAttribute('aria-pressed',String(on));
      img.style.visibility=on?'hidden':(img.getAttribute('src')?'visible':'hidden');
      if(!on)return;
      const r=stage.getBoundingClientRect(),keys=ORDER.filter(key=>SIZES[key]);
      // Big enough to tell them apart, small enough that the widest and the tallest fit the screen.
      const k=Math.max(.12,Math.min((r.width-60)/Math.max(...keys.map(key=>SIZES[key][0])),(r.height*.38)/Math.max(...keys.map(key=>SIZES[key][1]))));
      box.replaceChildren();const intro=document.createElement('p');intro.textContent='The maps to one scale, beside a reader 1.7 metres tall. Choose one to look at it.';box.append(intro);
      const reader=document.createElement('span');reader.className='mv-reader';reader.setAttribute('role','listitem');
      reader.innerHTML=`<svg width="${Math.ceil(60*k)}" height="${Math.ceil(READER*k)}" viewBox="20 0 60 170" aria-hidden="true"><path d="${FIGURE}" fill="#8f826a"/></svg>A reader`;box.append(reader);
      for(const key of keys){
        const [w,h,,part]=SIZES[key],b=document.createElement('button');b.type='button';b.dataset.act='pick';b.dataset.key=key;b.setAttribute('role','listitem');
        const sheet=document.createElement('span');sheet.className='mv-sheet'+(part?' part':'');sheet.style.width=`${Math.max(4,w*k)}px`;sheet.style.height=`${Math.max(4,h*k)}px`;
        if(!part&&manifest()[key])sheet.style.backgroundImage=`url("${base}${key}-wall.jpg")`;
        const label=document.createElement('span');label.textContent=MAPS[key][0]+(part?' (the whole of it, not pictured)':'');b.setAttribute('aria-label',`${MAPS[key][0]}: ${w} by ${h} centimetres`);
        b.append(sheet,label);box.append(b);
      }
      box.scrollTop=0;
    }
    function openAt(key){if(!root)build();open=true;root.classList.remove('hidden');onOpen?.();show(Math.max(0,ORDER.indexOf(key)));setTimeout(()=>root.querySelector('.mv-close').focus(),30)}
    function close(){if(!open)return;lineup(false);open=false;root.classList.add('hidden');img.removeAttribute('src');onClose?.()}
    return {open:openAt,close,get isOpen(){return open},get current(){return ORDER[index]}};
  }

  window.createMapRoom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,doorKit=null,
      base='assets/maps/',fetchJson=url=>fetch(url).then(r=>r.ok?r.json():{}),loadTexture=null,onViewerOpen=null,onViewerClose=null,onMapViewed=null}=options;
    // In the west wing's north wall, between the wing's doorway from the Grand Hall and its bookcase.
    const DOOR={x:-21.4,z:-13.45,yaw:0};
    // The hall: 26 m by 20, its walls 10 m high under a coffered ceiling, with a dome over the middle and a gallery
    // all round at 4.5 m (for the atlases; no reader goes up). Below the gallery every map hangs at its real size.
    const ROOM={cx:-420,cz:-60,w:26,d:20,h:10};
    const GALLERY={y:4.5,depth:2},DOME={r:5.5},BASE=1.12;
    // The gallery's floor is at 4.8 m. A stair of twenty-four steps climbs to it along the south gallery's edge, eastwards
    // from the middle of the hall, and lands on the east gallery (whose balustrade is open there).
    const UP=GALLERY.y+.3,STAIR={steps:24,rise:.2,run:.27,width:1.5};
    STAIR.x1=ROOM.cx+ROOM.w/2-GALLERY.depth;STAIR.x0=STAIR.x1-STAIR.steps*STAIR.run;STAIR.z1=ROOM.cz+ROOM.d/2-GALLERY.depth;STAIR.z0=STAIR.z1-STAIR.width;
    const PRELOAD=8,KEEP=25;
    // The east wall's shelf, from its middle (along the wall from the room's centre, southwards) and its length: it leaves
    // the wall's south end clear for the door to the Medicine Room.
    const EAST_SHELF={z:2.2,length:5.4};
    // The two great globes, either side of the world laid in the floor, and the table of maps from books.
    const GLOBES=[{key:'terrestrial',dx:-6.5,dz:-2},{key:'celestial',dx:6.5,dz:-2}],GLOBE_R=1.935,GLOBE_Y=BASE-.12+GLOBE_R;
    const TABLE_AT={dz:3.2},BENCH_AT={dz:-6.6},CHEST_AT={along:-3.4},CASE_AT={along:7.82};
    // Its own side of the door: oak, with a fanlight lit warm from the hall.
    const DOOR_LOOK={style:'walnut',color:0x6b4a2a,fanColor:0xffc878,width:1.9,height:3.1};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    let root=null,time=0,lastNeeded=-1e9,manifest={},manifestAsked=false;
    const owned=[],ours=[],books=[],blockers=[],frames=[],spinning=[];
    const own=thing=>{owned.push(thing);return thing};
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    // The door in the wing stays when the room is freed, so its parts are not among the room's own.
    function markDoor(object,data){object.userData=data;interactables.push(object);return object}
    function block(x,z,w,d,up=false){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,up})}
    const card=key=>({type:'map-card',title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    const viewer=createViewer({base,manifest:()=>manifest,onOpen:onViewerOpen,onClose:onViewerClose,onView:key=>{analytics?.track('Map Viewed',{map:key});return onMapViewed?.(key)}});
    function askManifest(){if(manifestAsked)return;manifestAsked=true;Promise.resolve().then(()=>fetchJson(`${base}maps.json`)).then(data=>{manifest=data&&typeof data==='object'?data:{};if(root)for(const f of frames)dress(f)}).catch(()=>{manifestAsked=false})}
    // A little seeded randomness, so the drawn things look the same on every visit.
    const seeded=seed=>()=>{seed=(seed*16807)%2147483647;return (seed-1)/2147483646};
    const repeat=(texture,x,y)=>{if(!texture)return texture;texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat?.set(x,y);return texture};

    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#1d2a24';c.fillRect(0,0,W,H);c.strokeStyle='#c9a45a';c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#f1e2b8';c.textAlign='center';let size=30;c.font=`bold ${size}px Georgia`;while(c.measureText(text).width>W-40&&size>14){size-=2;c.font=`bold ${size}px Georgia`}c.fillText(text,W/2,sub?50:H/2+11);if(sub){let s=20;c.font=`italic ${s}px Georgia`;while(c.measureText(sub).width>W-40&&s>11){s-=1;c.font=`italic ${s}px Georgia`}c.fillText(sub,W/2,82)}},560,sub?104:72));
      return add(own(new THREE.PlaneGeometry(w,h)),own(new THREE.MeshStandardMaterial({map,emissive:0x2a2414,emissiveIntensity:.3,roughness:.85})),x,y,z,parent);
    }

    // The books for each shelf: those listed, then the new arrivals; a book the library does not hold is left out.
    const ROOM_FOR={voyages:24,makers:15,lands:24};
    function catalogue(){
      return GROUPS.map(group=>({...group,books:[...new Set([...group.ids,...(arrivals[group.key]||[])])].map(id=>{const [title,author]=RECORDS[id]||[];return findBook(id,title?{id,title,author}:null)}).filter(Boolean).slice(0,ROOM_FOR[group.key])}));
    }

    // ---------- each map's size in the hall ----------
    // A map with a size in SIZES hangs at that size (the Ricci copy at the size of the 1602 printing); the Catalan Atlas's
    // photograph is a detail, and the maps hung above the gallery have no size given here: those carry their own space.
    const realSize=key=>!!SIZES[key]&&key!=='catalan';
    const TOO_LARGE=['ebstorf','peutinger'];   // at their real size, above the gallery
    function space(entry){const [key,,,,mw,mh]=entry;if(mw)return [mw,mh];const [w,h]=SIZES[key];return [w/100,h/100]}
    function centreY(entry){const [,,,y]=entry;return y!=null?y:Math.max(1.62,BASE+space(entry)[1]/2)}
    const fmt=n=>n>=100?`${(n/100).toFixed(2).replace(/\.?0+$/,'')} m`:`${n} cm`;
    function plateText(key){
      const size=SIZES[key];
      if(key==='ricci')return 'The 1602 printing’s size, 3.65 × 1.82 m; the copy is later';
      if(key==='catalan')return 'A detail of one leaf: not to scale';
      if(!realSize(key))return 'Its size is not given here: not to scale';
      return `${fmt(size[0])} × ${fmt(size[1])}: its real size`;
    }
    const shortMaker=key=>MAPS[key][1].split(/[;,]/).filter(s=>/\d{3,4}/.test(s)).slice(-1)[0]?.trim()||'';

    // ---------- the door, in the west wing ----------
    function buildDoor(){
      const g=new THREE.Group();g.name='map-room-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const data={type:'map-door',title:'The Map Room',author:'A great hall of old maps, each hung at its real size, and the books of the voyages they came from.',action:'ENTER'};
      if(!doorKit?.hang(g,{data,mark:markDoor,...DOOR_LOOK,...doorKit.readingRoom?.('THE MAP ROOM','A hall of maps at their real size')}))markDoor(add(new THREE.BoxGeometry(1.9,3.1,.14),new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.7}),0,1.55,.08,g),data);
    }

    // ---------- the maps ----------
    // A frame is a dark moulding, a gilt slip and the map, all from unit shapes stretched to the map's own proportions;
    // the moulding is narrower round a small map, so Stevenson's is not lost in its frame.
    let unit=null;
    function unitParts(){if(unit)return unit;unit={moulding:own(new THREE.BoxGeometry(1,1,.06)),slip:own(new THREE.BoxGeometry(1,1,.02)),face:own(new THREE.PlaneGeometry(1,1)),
      frame:own(new THREE.MeshStandardMaterial({color:0x2a1a0e,roughness:.6,map:MAT.darkWood?.map||null})),gilt:own(new THREE.MeshStandardMaterial({color:0xb08a44,roughness:.4,metalness:.6})),
      parchment:own(new THREE.MeshStandardMaterial({color:0xcdb88c,roughness:.95}))};return unit}
    function wallPose(wall,along,y){const {cx,cz,w,d}=ROOM;
      if(wall==='north')return {x:cx+along,y,z:cz-d/2+.2,yaw:0};if(wall==='south')return {x:cx-along,y,z:cz+d/2-.2,yaw:Math.PI};
      if(wall==='west')return {x:cx-w/2+.2,y,z:cz+along,yaw:Math.PI/2};return {x:cx+w/2-.2,y,z:cz-along,yaw:-Math.PI/2}}
    function hangMap(key,pose,maxW,maxH,{flat=false,high=false}={}){
      const u=unitParts(),g=new THREE.Group();g.position.set(pose.x,pose.y,pose.z);g.rotation.y=pose.yaw;if(flat)g.rotation.x=-Math.PI/2;root.add(g);
      // Layers a few centimetres apart, so the gilt never shows through the map at a distance.
      const moulding=add(u.moulding,u.frame,0,0,0,g),slip=add(u.slip,u.gilt,0,0,.045,g),face=add(u.face,u.parchment,0,0,.08,g);
      const data={type:'map-view',key,title:MAPS[key][0],author:MAPS[key][1],action:'LOOK CLOSELY'};if(high)data.reach=11;mark(face,data);mark(moulding,data);
      const frame={key,g,moulding,slip,face,maxW,maxH,flat,high,real:realSize(key)&&(!high||TOO_LARGE.includes(key)),material:null,texture:null};frames.push(frame);fitFrame(frame,maxW/maxH);dress(frame);return frame;
    }
    function fitFrame(f,aspect){let w=f.maxW,h=w/aspect;if(h>f.maxH){h=f.maxH;w=h*aspect}const b=Math.min(.12,.03+.035*Math.max(w,h),.02+.12*Math.min(w,h));
      f.face.scale.set(w,h,1);f.slip.scale.set(w+b*.5,h+b*.5,1);f.moulding.scale.set(w+b*2,h+b*2,1)}
    function dress(f){
      const info=manifest[f.key];if(!info||f.texture)return;if(info.width&&info.height)fitFrame(f,info.width/info.height);
      const done=texture=>{if(!root||!frames.includes(f)){texture.dispose?.();return}texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4;f.texture=own(texture);
        f.material=own(new THREE.MeshStandardMaterial({map:texture,roughness:.9,emissive:0xffffff,emissiveMap:texture,emissiveIntensity:f.flat?.05:f.high?(f.real?.07:.16):.11}));f.face.material=f.material;
        const img=texture.image;if(img?.width&&img?.height)fitFrame(f,img.width/img.height)};
      f.texture=true;(loadTexture||((url,ok,fail)=>new THREE.TextureLoader().load(url,ok,undefined,fail)))(`${base}${f.key}-wall.jpg`,done,()=>{f.texture=null});
    }

    // The brass plates under the maps: every one on one drawn sheet, two columns of ten.
    const PLATE_KEYS=[...HANG.filter(e=>centreY(e)<4).map(e=>e[0]),...TABLE.map(t=>t[0])];
    function plates(){
      const tex=own(canvasTexture((c,W,H)=>{const cw=W/2,ch=H/10;
        PLATE_KEYS.forEach((key,i)=>{const x=(i%2)*cw,y=Math.floor(i/2)*ch;const g=c.createLinearGradient(0,y,0,y+ch);g.addColorStop(0,'#c9a45a');g.addColorStop(1,'#8f6c32');c.fillStyle=g;c.fillRect(x+2,y+2,cw-4,ch-4);
          c.strokeStyle='#5b4320';c.lineWidth=3;c.strokeRect(x+8,y+8,cw-16,ch-16);c.fillStyle='#2a1b0a';c.textAlign='center';
          const title=MAPS[key][0],when=shortMaker(key);let s=26;c.font=`bold ${s}px Georgia`;while(c.measureText(title).width>cw-40&&s>13){s--;c.font=`bold ${s}px Georgia`}c.fillText(title,x+cw/2,y+38);
          c.font='italic 19px Georgia';let line=(when?when+' · ':'')+plateText(key);let t=19;while(c.measureText(line).width>cw-36&&t>11){t--;c.font=`italic ${t}px Georgia`}c.fillText(line,x+cw/2,y+72)})},1024,1024));
      const mat=own(new THREE.MeshStandardMaterial({map:tex,metalness:.35,roughness:.5,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.08}));
      return (key,parent,x,y,z,yaw,flat)=>{const i=PLATE_KEYS.indexOf(key);if(i<0)return null;const geo=own(new THREE.PlaneGeometry(.6,.117)),uv=geo.attributes?.uv;
        if(uv){const u0=(i%2)*.5,v1=1-Math.floor(i/2)*.1;uv.setXY(0,u0,v1);uv.setXY(1,u0+.5,v1);uv.setXY(2,u0,v1-.1);uv.setXY(3,u0+.5,v1-.1);uv.needsUpdate=true}
        const m=add(geo,mat,x,y,z,parent);m.rotation.y=yaw;if(flat)m.rotation.x=-Math.PI/2;return m};
    }

    // ---------- drawn things ----------
    function marbleFloor(){return repeat(own(canvasTexture((c,W,H)=>{const r=seeded(7),n=4,s=W/n;
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){c.fillStyle=(i+j)%2?'#cfc5ae':'#8a8473';c.fillRect(i*s,j*s,s,s);c.strokeStyle=(i+j)%2?'rgba(120,110,95,.22)':'rgba(220,210,190,.16)';c.lineWidth=1.2;
        for(let k=0;k<5;k++){c.beginPath();let x=i*s+r()*s,y=j*s;c.moveTo(x,y);for(let t=0;t<6;t++){x+=(r()-.5)*s*.35;y+=s/6;c.lineTo(x,y)}c.stroke()}}
      c.strokeStyle='#a08758';c.lineWidth=2;for(let i=0;i<=n;i++){c.beginPath();c.moveTo(i*s,0);c.lineTo(i*s,H);c.stroke();c.beginPath();c.moveTo(0,i*s);c.lineTo(W,i*s);c.stroke()}},512,512)),ROOM.w/2.4,ROOM.d/2.4)}
    // The coasts as the library knows them (antipodes.js's ATHENAEUM_LAND), in an orthographic hemisphere.
    function hemisphere(c,cx,cy,R,lon0,{sea,land,edge,grid}){
      const rad=Math.PI/180,P=(lon,lat)=>{const dl=(lon-lon0)*rad,f=lat*rad;let x=Math.cos(f)*Math.sin(dl),y=Math.sin(f);const front=Math.cos(f)*Math.cos(dl);if(front<0){const k=Math.hypot(x,y)||1;x/=k;y/=k}return [cx+x*R,cy-y*R]};
      c.save();c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fillStyle=sea;c.fill();c.clip();
      c.strokeStyle=grid;c.lineWidth=R/220;for(let lat=-60;lat<=60;lat+=30){c.beginPath();for(let lon=lon0-90;lon<=lon0+90;lon+=3){const [x,y]=P(lon,lat);lon===lon0-90?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
      for(let lon=lon0-90;lon<=lon0+90;lon+=30){c.beginPath();for(let lat=-90;lat<=90;lat+=3){const [x,y]=P(lon,lat);lat===-90?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}
      c.fillStyle=land;c.strokeStyle=edge;c.lineWidth=R/180;
      for(const poly of (window.ATHENAEUM_LAND||[])){const vis=poly.some(([lon,lat])=>Math.cos(lat*rad)*Math.cos((lon-lon0)*rad)>0);if(!vis)continue;c.beginPath();poly.forEach(([lon,lat],i)=>{const [x,y]=P(lon,lat);i?c.lineTo(x,y):c.moveTo(x,y)});c.closePath();c.fill();c.stroke()}
      c.restore();c.lineWidth=R/40;c.strokeStyle='#c9a45a';c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.stroke();c.lineWidth=R/140;c.strokeStyle='#6b5228';c.beginPath();c.arc(cx,cy,R*1.03,0,Math.PI*2);c.stroke();
    }
    function floorMap(){return own(canvasTexture((c,W,H)=>{c.fillStyle='#2c2a26';c.fillRect(0,0,W,H);c.strokeStyle='#c9a45a';c.lineWidth=10;c.strokeRect(14,14,W-28,H-28);
      const R=H*.42,style={sea:'#9fb2b4',land:'#d8c49a',edge:'#7a5a2a',grid:'rgba(90,70,40,.35)'};hemisphere(c,W*.27,H*.5,R,-110,style);hemisphere(c,W*.73,H*.5,R,70,style);
      c.fillStyle='#c9a45a';c.font=`italic ${H*.045}px Georgia`;c.textAlign='center';c.fillText('the western hemisphere',W*.27,H*.975);c.fillText('the eastern hemisphere',W*.73,H*.975)},2048,1024))}
    function globeMap(kind){return own(canvasTexture((c,W,H)=>{
      const lon=x=>(x+180)/360*W,lat=y=>(90-y)/180*H;
      if(kind==='terrestrial'){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#cdbb8f');g.addColorStop(.5,'#d9c79c');g.addColorStop(1,'#cdbb8f');c.fillStyle=g;c.fillRect(0,0,W,H);
        c.strokeStyle='rgba(110,80,40,.35)';c.lineWidth=1.5;for(let a=-180;a<=180;a+=15){c.beginPath();c.moveTo(lon(a),0);c.lineTo(lon(a),H);c.stroke()}for(let b=-75;b<=75;b+=15){c.beginPath();c.moveTo(0,lat(b));c.lineTo(W,lat(b));c.stroke()}
        c.strokeStyle='rgba(150,40,30,.5)';c.lineWidth=3;c.beginPath();c.moveTo(0,lat(0));c.lineTo(W,lat(0));c.stroke();for(const t of [23.44,-23.44]){c.setLineDash([12,10]);c.beginPath();c.moveTo(0,lat(t));c.lineTo(W,lat(t));c.stroke()}c.setLineDash([]);
        c.fillStyle='#c4a06a';c.strokeStyle='#6b4a22';c.lineWidth=2.5;for(const poly of (window.ATHENAEUM_LAND||[])){c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(lon(x),lat(y)):c.moveTo(lon(x),lat(y)));c.closePath();c.fill();c.stroke()}
        c.fillStyle='rgba(70,50,25,.75)';c.textAlign='center';c.font='italic 38px Georgia';for(const [t,x,y] of [['OCEANUS ATLANTICUS',-35,20],['MARE PACIFICUM',-145,0],['OCEANUS INDICUS',78,-22],['MARE PACIFICUM',165,22]])c.fillText(t,lon(x),lat(y));
      }else{c.fillStyle='#14233f';c.fillRect(0,0,W,H);const r=seeded(31);c.fillStyle='rgba(235,225,190,.55)';for(let i=0;i<1600;i++){const x=r()*W,y=Math.acos(r()*2-1)/Math.PI*H;c.fillRect(x,y,1.6,1.6)}
        c.strokeStyle='rgba(201,164,90,.45)';c.lineWidth=1.5;for(let a=0;a<=24;a+=2){c.beginPath();c.moveTo(a/24*W,0);c.lineTo(a/24*W,H);c.stroke()}c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2);c.stroke();
        // The ecliptic, as a gilt band.
        c.strokeStyle='rgba(222,190,110,.8)';c.lineWidth=5;c.beginPath();for(let a=0;a<=360;a+=3){const e=23.44*Math.PI/180,l=a*Math.PI/180,ra=Math.atan2(Math.sin(l)*Math.cos(e),Math.cos(l)),dec=Math.asin(Math.sin(e)*Math.sin(l)),x=((ra+2*Math.PI)%(2*Math.PI))/(2*Math.PI)*W,y=(Math.PI/2-dec)/Math.PI*H;a?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
        const figures=window.createHallCeiling?.FIGURES||[],at=([ra,dec])=>[(1-ra/24)*W,(90-dec)/180*H];
        for(const [name,stars,lines] of figures){c.strokeStyle='rgba(222,200,140,.6)';c.lineWidth=2;for(const [a,b] of lines){const p=at(stars[a]),q=at(stars[b]);if(Math.abs(p[0]-q[0])>W/2)continue;c.beginPath();c.moveTo(...p);c.lineTo(...q);c.stroke()}
          for(const s of stars){const [x,y]=at(s),m=Math.max(1.5,6-s[2]*1.3);c.fillStyle='#fff3cf';c.beginPath();c.arc(x,y,m,0,Math.PI*2);c.fill()}
          const [x,y]=at(stars[0]);c.fillStyle='rgba(230,210,160,.85)';c.font='italic 26px Georgia';c.textAlign='center';c.fillText(name,x,y-18)}
      }},2048,1024))}
    // The dome: a night sky, the eight winds of the old charts round its foot, and a rose at the crown. Seen from inside, the
    // canvas runs from west through south, east and north (u = 0, .25, .5, .75), and its words are drawn mirrored.
    function domeMap(){return own(canvasTexture((c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1a2b4a');g.addColorStop(.8,'#22385a');g.addColorStop(1,'#2f4438');c.fillStyle=g;c.fillRect(0,0,W,H);
      const r=seeded(11);c.fillStyle='rgba(255,240,200,.7)';for(let i=0;i<900;i++){const y=r()*H*.78;c.fillRect(r()*W,y,1.5,1.5)}
      c.fillStyle='#c9a45a';c.fillRect(0,H*.84,W,3);c.fillRect(0,H*.95,W,3);
      const WINDS=[['TRAMONTANA',.75],['GRECO',.625],['LEVANTE',.5],['SCIROCCO',.375],['OSTRO',.25],['LIBECCIO',.125],['PONENTE',0],['MAESTRO',.875]];
      c.font='bold 30px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillStyle='#e7d29c';for(const [word,u] of WINDS)for(const x of [u*W-W,u*W,u*W+W]){c.save();c.translate(x,H*.895);c.scale(-1,1);c.fillText(word,0,0);c.restore()}
      // The rose: thirty-two points from the crown (the canvas's top edge), the north one lily-tipped.
      for(let i=0;i<32;i++){const u=(.75-i/32+1)%1,len=i%8===0?.36:i%4===0?.27:i%2===0?.2:.15,wd=(i%8===0?.02:i%4===0?.014:.009);
        for(const shift of [0,1,-1]){const x=(u+shift)*W;c.beginPath();c.moveTo(x-wd*W,0);c.lineTo(x,len*H);c.lineTo(x+wd*W,0);c.closePath();c.fillStyle=i%8===0?'#e7d29c':i%4===0?'#b8955a':'#8a6e44';c.fill()}}
      c.strokeStyle='rgba(201,164,90,.6)';c.lineWidth=3;for(const y of [.06,.4,.43])c.beginPath(),c.moveTo(0,y*H),c.lineTo(W,y*H),c.stroke()},2048,512))}
    function ceilingMap(){return own(canvasTexture((c,W,H)=>{c.fillStyle='#22302a';c.fillRect(0,0,W,H);const n=13,m=10,cw=W/n,ch=H/m;
      for(let i=0;i<n;i++)for(let j=0;j<m;j++){const x=i*cw,y=j*ch;c.fillStyle='#3b2a18';c.fillRect(x,y,cw,ch);c.fillStyle='#1d2a24';c.fillRect(x+6,y+6,cw-12,ch-12);c.fillStyle='#2a3a32';c.fillRect(x+12,y+12,cw-24,ch-24);c.fillStyle='#c9a45a';c.beginPath();c.arc(x+cw/2,y+ch/2,5,0,Math.PI*2);c.fill()}
      // The opening for the dome is cut out, and ringed in gilt.
      const R=DOME.r/ROOM.w*W;c.globalCompositeOperation='destination-out';c.beginPath();c.arc(W/2,H/2,R,0,Math.PI*2);c.fill();c.globalCompositeOperation='source-over';c.strokeStyle='#c9a45a';c.lineWidth=8;c.beginPath();c.arc(W/2,H/2,R+4,0,Math.PI*2);c.stroke()},1300,1000))}
    function shelvesMap(n){return repeat(own(canvasTexture((c,W,H)=>{const r=seeded(23);c.fillStyle='#2a1a0e';c.fillRect(0,0,W,H);const rows=3,rh=H/rows;
      for(let k=0;k<rows;k++){let x=4;const base=(k+1)*rh-10;while(x<W-6){const w=10+r()*16,h=rh*(.62+r()*.3),hue=[[110,40,30],[40,60,45],[60,45,30],[30,40,70],[120,90,40]][Math.floor(r()*5)];c.fillStyle=`rgb(${hue.map(v=>v+Math.floor(r()*25)).join(',')})`;c.fillRect(x,base-h,w,h);c.fillStyle='rgba(201,164,90,.7)';c.fillRect(x+2,base-h+8,w-4,3);c.fillRect(x+2,base-14,w-4,3);x+=w+1}
        c.fillStyle='#4a3018';c.fillRect(0,base,W,10)}},1024,256)),n,1)}
    function ruleMap(len){return repeat(own(canvasTexture((c,W,H)=>{c.fillStyle='#b8914a';c.fillRect(0,0,W,H);c.fillStyle='#3a2610';for(let i=0;i<10;i++){const x=i/10*W,len=i===0?H:i===5?H*.7:H*.45;c.fillRect(x,0,3,len)}},512,32)),len,1)}

    // ---------- the room ----------
    function buildRoom(){
      root=new THREE.Group();root.name='map-room';const {cx,cz,w,d,h}=ROOM;
      // Deep green walls above an oak dado, a marble floor and a coffered ceiling.
      const wall=own(new THREE.MeshStandardMaterial({color:0x2f4438,roughness:.95,emissive:0x0c1410,emissiveIntensity:.6})),oak=own(new THREE.MeshStandardMaterial({color:0x6b4a2a,roughness:.7,map:MAT.wood?.map||null}));
      const gilt=own(new THREE.MeshStandardMaterial({color:0xb08a44,roughness:.4,metalness:.6}));
      box(w,.3,d,own(new THREE.MeshStandardMaterial({map:marbleFloor(),roughness:.35,metalness:.05})),cx,-.15,cz,root);
      box(w,h,.3,wall,cx,h/2,cz-d/2,root);box(w,h,.3,wall,cx,h/2,cz+d/2,root);box(.3,h,d,wall,cx-w/2,h/2,cz,root);box(.3,h,d,wall,cx+w/2,h/2,cz,root);
      for(const [x,z,sw,sd] of [[cx,cz-d/2+.17,w-.4,.05],[cx,cz+d/2-.17,w-.4,.05],[cx-w/2+.17,cz,.05,d-.4],[cx+w/2-.17,cz,.05,d-.4]]){box(sw,.95,sd,oak,x,.47,z,root);box(sw+.02,.06,sd+.03,MAT.darkWood,x,.97,z,root)}
      // The brass rule along the dado's cap under the maps of the north, east and west walls, marked in tenths of a metre.
      for(const [wallName,len] of [['north',w-.5],['west',d-.5],['east',d-.5]]){const p=wallPose(wallName,0,.915),rule=own(new THREE.MeshStandardMaterial({map:ruleMap(len),metalness:.5,roughness:.45,emissive:0x3a2a10,emissiveIntensity:.4}));
        const m=add(own(new THREE.PlaneGeometry(len,.05)),rule,p.x+Math.sin(p.yaw)*.02,p.y,p.z+Math.cos(p.yaw)*.02,root);m.rotation.y=p.yaw;mark(m,card('rule'))}
      // The gallery all round at 4.5 m: a floor on brackets, a balustrade, and the atlases' cases on its east and west walls.
      const gy=GALLERY.y,gd=GALLERY.depth;
      for(const [x,z,sw,sd] of [[cx,cz-d/2+gd/2,w,gd],[cx,cz+d/2-gd/2,w,gd],[cx-w/2+gd/2,cz,gd,d-2*gd],[cx+w/2-gd/2,cz,gd,d-2*gd]]){box(sw,.3,sd,MAT.darkWood,x,gy+.15,z,root)}
      const eastLen=STAIR.z0-(cz-d/2+gd);for(const [x,z,sw,sd] of [[cx,cz-d/2+gd,w-2*gd+.1,.08],[cx,cz+d/2-gd,w-2*gd+.1,.08],[cx-w/2+gd,cz,.08,d-2*gd+.1],[cx+w/2-gd,cz-d/2+gd+eastLen/2,.08,eastLen+.05]]){box(sw,.34,sd,gilt,x,gy+.14,z,root);box(sw+.02,.08,sd+.04,oak,x,gy+1.08,z,root);box(sw,.06,sd,oak,x,gy+.36,z,root)}
      const baluster=own(new THREE.CylinderGeometry(.035,.05,.66,8)),posts=[];
      const ix=w/2-gd,iz=d/2-gd;for(let x=-ix;x<=ix+1e-6;x+=.36)posts.push([cx+x,cz-iz],[cx+x,cz+iz]);for(let z=-iz+.36;z<iz-1e-6;z+=.36){posts.push([cx-ix,cz+z]);if(cz+z<STAIR.z0-.05)posts.push([cx+ix,cz+z])}
      const balusters=new THREE.InstancedMesh(baluster,oak,posts.length),dummy=new THREE.Object3D();posts.forEach(([x,z],i)=>{dummy.position.set(x,gy+.71,z);dummy.updateMatrix();balusters.setMatrixAt(i,dummy.matrix)});balusters.instanceMatrix.needsUpdate=true;root.add(own(balusters));
      const bracketAt=[];for(const along of [-7.5,-2.5,2.5,7.5])for(const wallName of ['north','south'])bracketAt.push(wallPose(wallName,along,gy-.25));
      const brackets=new THREE.InstancedMesh(own(new THREE.BoxGeometry(.18,.5,.22)),MAT.darkWood,bracketAt.length);
      bracketAt.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z+Math.cos(p.yaw)*.05);dummy.updateMatrix();brackets.setMatrixAt(i,dummy.matrix)});brackets.instanceMatrix.needsUpdate=true;root.add(own(brackets));
      // The atlases' cases on the gallery's east wall, and either side of the lands' shelf on its west wall.
      const caseMat=n=>own(new THREE.MeshStandardMaterial({map:shelvesMap(n/3),roughness:.85}));
      for(const [wallName,along,len] of [['east',7.75,2.2],['west',-(d-2.2)/2+1.8,3.6],['west',(d-2.2)/2-1.8,3.6]]){const p=wallPose(wallName,along,UP+1.4),m=add(own(new THREE.PlaneGeometry(len,2.6)),caseMat(len),p.x,p.y,p.z,root);m.rotation.y=p.yaw;mark(m,card('gallery'))}
      // The stair: solid oak steps, a string and a handrail on the open side, and the soffit of the gallery above its foot.
      {const tread=own(new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:.7,map:MAT.wood?.map||null})),zc=(STAIR.z0+STAIR.z1)/2;
        for(let i=0;i<STAIR.steps;i++){const hgt=(i+1)*STAIR.rise,x=STAIR.x0+(i+.5)*STAIR.run;const step=box(STAIR.run+.01,hgt,STAIR.width,tread,x,hgt/2,zc,root);if(!i)mark(step,card('stair'));box(STAIR.run+.03,.035,STAIR.width+.04,oak,x,hgt+.017,zc,root)}
        const len=Math.hypot(STAIR.steps*STAIR.run,UP),ang=Math.atan2(UP,STAIR.steps*STAIR.run),mx=STAIR.x0+STAIR.steps*STAIR.run/2;
        const rail=add(own(new THREE.BoxGeometry(len,.07,.07)),oak,mx,UP/2+.95,STAIR.z0-.03,root);rail.rotation.z=ang;
        const string=add(own(new THREE.BoxGeometry(len,.3,.06)),MAT.darkWood,mx,UP/2+.05,STAIR.z0-.03,root);string.rotation.z=ang;
        const stairPosts=[];for(let i=0;i<STAIR.steps;i+=2)stairPosts.push(i);const sp=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.025,.03,.9,6)),oak,stairPosts.length);
        stairPosts.forEach((i,k)=>{dummy.position.set(STAIR.x0+(i+.5)*STAIR.run,(i+1)*STAIR.rise+.47,STAIR.z0-.03);dummy.updateMatrix();sp.setMatrixAt(k,dummy.matrix)});sp.instanceMatrix.needsUpdate=true;root.add(own(sp));
        box(.12,1.2,.12,oak,STAIR.x0-.06,.6,STAIR.z0-.03,root);add(own(new THREE.SphereGeometry(.09,10,8)),MAT.brass,STAIR.x0-.06,1.25,STAIR.z0-.03,root);
        const s=sign(root,'THE GALLERY','Up the stair: the maps of no particular size',1.7,.32,STAIR.x0-.06,1.55,STAIR.z0-.1);mark(s,card('gallery'))}
      // Pilasters between the bays of the north wall and framing the south door, below and above the gallery; a cornice.
      const pil=own(new THREE.BoxGeometry(.5,1,.14)),pils=[];
      for(const along of [-12.55,-7.5,-2.5,2.5,7.5,12.55]){pils.push(['north',along,1,gy]);pils.push(['north',along,gy+.3,9.2]);pils.push(['south',along,gy+.3,9.2])}
      for(const along of [-1.7,1.7,-12.55,12.55])pils.push(['south',along,1,gy]);
      const pilMesh=new THREE.InstancedMesh(pil,oak,pils.length);pils.forEach(([wallName,along,y0,y1],i)=>{const p=wallPose(wallName,along,(y0+y1)/2);dummy.position.set(p.x,p.y,p.z+(wallName==='north'?-.1:.1));dummy.rotation.set(0,p.yaw,0);dummy.scale.set(1,y1-y0,1);dummy.updateMatrix();pilMesh.setMatrixAt(i,dummy.matrix)});
      pilMesh.instanceMatrix.needsUpdate=true;root.add(own(pilMesh));dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);
      for(const [x,z,sw,sd] of [[cx,cz-d/2+.22,w-.4,.16],[cx,cz+d/2-.22,w-.4,.16],[cx-w/2+.22,cz,.16,d-.4],[cx+w/2-.22,cz,.16,d-.4]]){box(sw,.3,sd,MAT.darkWood,x,9.35,z,root);box(sw,.06,sd+.06,gilt,x,9.18,z,root)}
      // The coffered ceiling, open in the middle on the dome.
      const ceiling=add(own(new THREE.PlaneGeometry(w,d)),own(new THREE.MeshStandardMaterial({map:ceilingMap(),roughness:.9,alphaTest:.5,side:THREE.DoubleSide})),cx,h-.02,cz,root);ceiling.rotation.x=Math.PI/2;
      const dome=add(own(new THREE.SphereGeometry(DOME.r,48,16,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshStandardMaterial({map:domeMap(),side:THREE.BackSide,roughness:.9,emissive:0xffffff,emissiveMap:null,emissiveIntensity:0})),cx,h-.05,cz,root);
      dome.material.emissiveMap=dome.material.map;dome.material.emissiveIntensity=.22;mark(dome,{...card('dome'),reach:16});
      // A chandelier of candles hung from the crown: drawn flames, one light among them.
      const ring=add(own(new THREE.TorusGeometry(1.3,.05,8,40)),MAT.brass,cx,7.4,cz,root);ring.rotation.x=Math.PI/2;add(own(new THREE.CylinderGeometry(.02,.02,h+DOME.r-7.4,6)),MAT.brass,cx,(7.4+h+DOME.r)/2,cz,root);
      const flames=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.05,8,6)),own(new THREE.MeshBasicMaterial({color:0xffd48a})),16);for(let i=0;i<16;i++){const a=i/16*Math.PI*2;dummy.position.set(cx+Math.cos(a)*1.3,7.55,cz+Math.sin(a)*1.3);dummy.scale.set(1,1.6,1);dummy.updateMatrix();flames.setMatrixAt(i,dummy.matrix)}
      flames.instanceMatrix.needsUpdate=true;root.add(own(flames));dummy.scale.set(1,1,1);
      // The world laid in the floor, between the globes.
      const floor=add(own(new THREE.PlaneGeometry(8,4)),own(new THREE.MeshStandardMaterial({map:floorMap(),roughness:.3,metalness:.1})),cx,.004,cz-2,root);floor.rotation.x=-Math.PI/2;mark(floor,card('floor'));
      // The signs: over the door, over each wall's maps under the gallery, and the two that say what is to scale.
      mark(sign(root,'THE MAP ROOM','The world as it was known and as it was imagined',3.6,.67,cx,4.0,cz+d/2-.2),card('sign')).rotation.y=Math.PI;
      const sections=[['north',0,'WALL MAPS','Printed or painted to be seen across a room','wall'],['west',.535,'ONE OF A KIND','Charts and manuscripts, drawn by hand, 1375 to 1513','manuscript'],['east',5.3,'MAPS FROM BOOKS','Atlases, and the pages of books','book']];
      for(const [wallName,along,name,sub,key] of sections){const p=wallPose(wallName,along,4.05),s=sign(root,name,sub,wallName==='north'?3.2:2.9,wallName==='north'?.6:.54,p.x,p.y,p.z);s.rotation.y=p.yaw;mark(s,card(key))}
      {const p=wallPose('south',0,7.85),s=sign(root,'NOT TO SCALE','Up here, the maps whose own size is not given',3.6,.67,p.x,p.y,p.z);s.rotation.y=p.yaw;mark(s,{...card('upper'),reach:11})}
      {const p=wallPose('south',0,6.6),s=sign(root,'BELOW THE GALLERY','Every map is hung at its real size',3.6,.67,p.x,p.y,p.z);s.rotation.y=p.yaw;mark(s,{...card('rule'),reach:11})}
      // The maps, and their plates.
      const plate=plates();
      for(const entry of HANG){const [key,wallName,along]=entry,[mw,mh]=space(entry),y=centreY(entry),high=y>4.6;const f=hangMap(key,wallPose(wallName,along,y),mw,mh,{high});
        if(!high){const below=y-mh/2-.14,py=Math.min(.8,below-.08);const p=wallPose(wallName,along,below>1.05?below-.02:py),m=plate(key,root,p.x,p.y,p.z,p.yaw);if(m){const nx=Math.sin(p.yaw)*.025,nz=Math.cos(p.yaw)*.025;m.position.x+=nx;m.position.z+=nz;
          if(below<=1.05){m.position.x+=Math.sin(p.yaw)*.03;m.position.z+=Math.cos(p.yaw)*.03}mark(m,{type:'map-view',key,title:MAPS[key][0],author:plateText(key),action:'LOOK CLOSELY'})}}}
      // The Catalan Atlas's six leaves at their real size in a glazed case under the photograph of its detail.
      {const p=wallPose('west',CASE_AT.along,0),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;root.add(g);
        box(3.3,.85,.5,oak,0,.425,.25,g);box(3.36,.05,.56,MAT.darkWood,0,.875,.25,g);
        const vellum=own(new THREE.MeshStandardMaterial({map:own(canvasTexture((c,W,H)=>{c.fillStyle='#d9c69c';c.fillRect(0,0,W,H);c.strokeStyle='rgba(120,60,40,.28)';c.lineWidth=1.2;const k=[W/2,H/2];for(let i=0;i<16;i++){const a=i/16*Math.PI*2;c.beginPath();c.moveTo(...k);c.lineTo(k[0]+Math.cos(a)*W,k[1]+Math.sin(a)*W);c.stroke()}c.strokeStyle='rgba(90,60,30,.5)';c.lineWidth=4;c.strokeRect(6,6,W-12,H-12)},256,332)),roughness:.95}));
        for(let i=0;i<6;i++){const leaf=box(.5,.65,.012,vellum,-1.25+i*.5,1.25,.12+(i%2)*.06,g);leaf.rotation.y=(i%2?-1:1)*.12;mark(leaf,card('catalan'))}
        box(3.1,.04,.3,MAT.darkWood,0,.9,.14,g);const glass=add(own(new THREE.BoxGeometry(3.24,.78,.36)),own(new THREE.MeshStandardMaterial({color:0xcfe0e8,transparent:true,opacity:.1,roughness:.05,metalness:.2,depthWrite:false})),0,1.29,.2,g);mark(glass,card('catalan'));
        block(p.x+.3,p.z,.8,3.5)}
      // A plan chest, as map libraries keep maps flat, with the reading glass and the dividers on it.
      // It stands against the south wall east of the door, behind the foot of the stair.
      {const p=wallPose('south',CHEST_AT.along,0),g=new THREE.Group();g.position.set(p.x,0,p.z);g.rotation.y=p.yaw;root.add(g);const chest=box(2.1,1,1,oak,0,.5,.6,g);mark(chest,card('chest'));
        for(let i=0;i<5;i++){box(2.0,.15,.02,MAT.darkWood,0,.14+i*.18,1.105,g);box(.24,.03,.03,MAT.brass,0,.17+i*.18,1.12,g)}box(2.16,.05,1.06,MAT.darkWood,0,1.025,.6,g);
        const lens=new THREE.Group();lens.position.set(.5,1.07,.75);lens.rotation.y=.5;g.add(lens);const ring2=add(own(new THREE.TorusGeometry(.11,.014,8,24)),MAT.brass,0,0,0,lens);ring2.rotation.x=-Math.PI/2;const handle=add(own(new THREE.CylinderGeometry(.016,.02,.22,8)),MAT.darkWood,.21,0,0,lens);handle.rotation.z=Math.PI/2;
        mark(ring2,card('glass'));mark(handle,card('glass'));
        const div=new THREE.Group();div.position.set(-.5,1.07,.55);div.rotation.y=-.4;g.add(div);for(const s of [-1,1]){const leg=add(own(new THREE.CylinderGeometry(.008,.012,.36,6)),MAT.brass,s*.04,0,0,div);leg.rotation.set(Math.PI/2,0,s*.22);mark(leg,card('dividers'))}
        block(p.x,p.z-.6,2.4,1.3)}
      // The two great globes on their stands.
      for(const globe of GLOBES){const gx=cx+globe.dx,gz=cz+globe.dz,g=new THREE.Group();g.position.set(gx,0,gz);root.add(g);
        const data=card(globe.key);data.action='TURN IT';data.type='map-globe';data.globe=globe.key;
        const tilt=new THREE.Group();tilt.position.y=GLOBE_Y;tilt.rotation.z=23.44*Math.PI/180;g.add(tilt);
        const tex=globeMap(globe.key),sphere=add(own(new THREE.SphereGeometry(GLOBE_R,64,32)),own(new THREE.MeshStandardMaterial({map:tex,roughness:.55,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:globe.key==='celestial'?.25:.1})),0,0,0,tilt);mark(sphere,data);
        const meridian=add(own(new THREE.TorusGeometry(GLOBE_R+.08,.035,8,96)),MAT.brass,0,0,0,tilt);meridian.rotation.y=Math.PI/2;
        const horizon=add(own(new THREE.TorusGeometry(GLOBE_R+.2,.09,6,96)),oak,0,GLOBE_Y,0,g);horizon.rotation.x=Math.PI/2;mark(horizon,data);
        const legGeo=own(new THREE.CylinderGeometry(.09,.13,GLOBE_Y,10));for(let i=0;i<4;i++){const a=Math.PI/4+i*Math.PI/2;add(legGeo,MAT.darkWood,Math.cos(a)*(GLOBE_R+.2),GLOBE_Y/2,Math.sin(a)*(GLOBE_R+.2),g)}
        for(const a of [Math.PI/4,-Math.PI/4]){const s=box((GLOBE_R+.2)*2*1.414*.72,.1,.12,MAT.darkWood,0,.45,0,g);s.rotation.y=a}
        add(own(new THREE.CylinderGeometry(.1,.16,.5,10)),MAT.darkWood,0,.75,0,g);
        spinning.push({sphere,speed:0});block(gx,gz,(GLOBE_R+.35)*2,(GLOBE_R+.35)*2)}
      // The table of maps from books, under glass, with two chairs.
      const tx=cx,tz=cz+TABLE_AT.dz,top=1.0;box(2.4,.08,1.3,oak,tx,top-.04,tz,root);for(const sx of [-1.05,1.05])for(const sz of [-.5,.5])box(.1,top-.08,.1,MAT.darkWood,tx+sx,(top-.08)/2,tz+sz,root);
      box(2.2,.05,1.1,MAT.darkWood,tx,.18,tz,root);block(tx,tz,2.7,1.6);
      for(const [key,dx] of TABLE){const [sw,sh]=SIZES[key].map(v=>v/100);hangMap(key,{x:tx+dx,y:top+.005,z:tz-.08,yaw:0},sw,sh,{flat:true});const m=plate(key,root,tx+dx,top+.006,tz+.42,0,true);if(m)mark(m,{type:'map-view',key,title:MAPS[key][0],author:plateText(key),action:'LOOK CLOSELY'})}
      const glassTop=add(own(new THREE.PlaneGeometry(2.2,1.1)),own(new THREE.MeshStandardMaterial({color:0xcfe0e8,transparent:true,opacity:.08,roughness:.05,metalness:.3,depthWrite:false})),tx,top+.06,tz,root);glassTop.rotation.x=-Math.PI/2;mark(glassTop,card('table'));
      const leather=own(new THREE.MeshStandardMaterial({color:0x4a2a1a,roughness:.65}));
      const seat=(x,z,yaw,width,title,author)=>{const chair=new THREE.Group();chair.position.set(x,0,z);chair.rotation.y=yaw;root.add(chair);
        const s=box(width,.1,.6,leather,0,.5,0,chair),back=box(width,.7,.08,leather,0,.9,.28,chair);for(const sx of [-width/2+.05,width/2-.05])for(const sz of [-.25,.25])box(.06,.48,.06,MAT.darkWood,sx,.24,sz,chair);block(x,z,width+.2,.8);
        if(registerSeat){const data=registerSeat([s,back],chair,new THREE.Vector3(0,1.25,.05),yaw,{title,author});
          Object.defineProperty(data,'bookIds',{get:()=>books.map(mesh=>mesh.userData.book.id),configurable:true});ours.push(s,back)}};
      for(const dx of [-.6,.6])seat(tx+dx,tz+1.25,0,.62,'A chair at the map table','Sit and read one of the Map Room’s books.');
      seat(cx,cz+BENCH_AT.dz,0,3,'A bench before the wall maps','Sit with the great maps, and one of the Map Room’s books.');
      // The books: voyages and lands not on any map either side of the door, the mapmakers on the east wall.
      const groups=catalogue(),geometry=own(new THREE.BoxGeometry(.72,.96,.13)),ROWS=[1.1,2.08,3.06];
      const per=count=>Math.ceil(count/ROWS.length),place=(i,count)=>{const n=per(count),row=Math.floor(i/n),col=i%n;return {row,col,n:row<ROWS.length-1?n:count-n*(ROWS.length-1)}};
      const southSpots=(side,count)=>{const out=[];for(let i=0;i<count;i++){const {row,col}=place(i,count);out.push({x:cx+side*(2.6+col*1.2),z:cz+d/2-.3,y:ROWS[row],yaw:Math.PI})}return out};
      const eastSpots=count=>{const out=[],x=cx+w/2-.3,gap=Math.min(1.25,(EAST_SHELF.length-.6)/Math.max(1,per(count)-1));for(let i=0;i<count;i++){const {row,col,n}=place(i,count);out.push({x,z:cz+EAST_SHELF.z+(col-(n-1)/2)*gap,y:ROWS[row],yaw:-Math.PI/2})}return out};
      const westSpots=count=>{const out=[],x=cx-w/2+.3;for(let i=0;i<count;i++){const {row,col,n}=place(i,count);out.push({x,z:cz+(col-(n-1)/2)*1.2,y:UP+ROWS[row],yaw:Math.PI/2})}return out};
      const spots={voyages:southSpots(-1,groups[0].books.length),makers:eastSpots(groups[1].books.length),lands:westSpots(groups[2].books.length)};
      for(const group of groups){
        group.books.forEach((book,i)=>placeBook(book,spots[group.key][i],geometry,group.key));
        const info={type:'map-card',title:group.name,author:group.sub+'.',action:'READ'};
        if(group.key==='makers'){const x=cx+w/2-.3;for(const y of ROWS)box(.34,.05,EAST_SHELF.length,MAT.darkWood,x,y-.5,cz+EAST_SHELF.z,root);
          const label=sign(root,group.name,group.sub,2.9,.4,x-.08,3.8,cz+EAST_SHELF.z);label.rotation.y=-Math.PI/2;mark(label,info);block(x,cz+EAST_SHELF.z,.7,EAST_SHELF.length+.4)}
        else if(group.key==='lands'){const x=cx-w/2+.3;for(const y of ROWS)box(.34,.05,10.2,MAT.darkWood,x,UP+y-.5,cz,root);
          const label=sign(root,group.name,group.sub,2.8,.4,x+.08,UP+3.8,cz);label.rotation.y=Math.PI/2;mark(label,info);block(x,cz,.7,10.4,true)}
        else{const mid=cx-6.95;for(const y of ROWS)box(9.7,.05,.34,MAT.darkWood,mid,y-.5,cz+d/2-.34,root);
          const label=sign(root,group.name,group.sub,2.8,.4,mid,3.75,cz+d/2-.2);label.rotation.y=Math.PI;mark(label,info);block(mid,cz+d/2-.4,9.9,.6)}
      }
      // The kit locker in the north-west corner (exploration.js hangs it) is solid.
      block(cx-w/2+.55,cz-d/2+2,.8,1.3);
      // Three lamps: one in the chandelier, one before the wall maps, one by the door.
      const lamp=new THREE.PointLight(0xffd49a,5.2,26,2);lamp.position.set(cx,7,cz);root.add(lamp);
      const wallLamp=new THREE.PointLight(0xffe0b0,3.6,16,2);wallLamp.position.set(cx,3.6,cz-d/2+3.4);root.add(wallLamp);
      const doorLamp=new THREE.PointLight(0xffd8a8,3,16,2);doorLamp.position.set(cx,3.4,cz+d/2-3.6);root.add(doorLamp);
      // The door back to the west wing.
      const exit={type:'map-exit',title:'Back to the west wing',author:'The wing, and the Grand Hall beyond it.',action:'RETURN'};
      if(!doorKit?.hang(root,{data:exit,mark,x:cx,z:cz+d/2-.2,yaw:Math.PI,onward:'towards the Grand Hall',label:'THE WEST WING',own,...DOOR_LOOK}))mark(box(1.9,3.1,.16,own(new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.7})),cx,1.55,cz+d/2-.2,root),exit);
      scene.add(root);
    }
    function placeBook(book,spot,geometry,group){
      if(!spot)return null;
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,root);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw;mesh.rotation.x=-.08;
      mesh.userData={type:'book',book,loaded:false,mapRoom:true,shelf:group,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent:root}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh;
    }

    // ---------- walking ----------
    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    // The floor: the step underfoot on the stair; on the gallery's ring, the gallery's for a reader up there and the hall's
    // for one underneath it (by the reader's own height, as under the Grand Hall's gallery).
    const upHere=()=>(player.pos?.y||0)>2.5;
    function inStair(x,z){return x>=STAIR.x0&&x<STAIR.x1&&z>=STAIR.z0&&z<=STAIR.z1}
    function stairAt(x,z){return inStair(x,z)?Math.min(STAIR.steps,Math.floor((x-STAIR.x0)/STAIR.run)+1)*STAIR.rise:null}
    function inGallery(x,z,m=0){const {cx,cz,w,d}=ROOM,g=GALLERY.depth-m;return x<cx-w/2+g||x>cx+w/2-g||z<cz-d/2+g||z>cz+d/2-g}
    function floorAt(x,z){if(!contains(x,z))return null;const s=stairAt(x,z);if(s!=null)return s;return upHere()&&inGallery(x,z)?UP:0}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42,up=upHere();
      if(x-r<ROOM.cx-ROOM.w/2+.45||x+r>ROOM.cx+ROOM.w/2-.45||z-r<ROOM.cz-ROOM.d/2+.45||z+r>ROOM.cz+ROOM.d/2-.45)return false;
      // A change of floor of much more than a step is refused, so the stair is climbed from its foot and nobody walks off the gallery.
      const here=player.pos?.y||0,there=floorAt(x,z)??0;if(Math.abs(there-here)>STAIR.rise*2.5)return false;
      // Up there, the reader keeps to the gallery's ring (or the stair), clear of the balustrade, except where it opens on the stair.
      if(up&&!inStair(x,z)&&!inGallery(x,z,r)&&!(x>=STAIR.x1&&z>STAIR.z0+r&&z<STAIR.z1))return false;
      return !blockers.some(b=>!!b.up===up&&x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ);
    }

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.4,0);playSample?.('doorOpen',.8,.96);
      showNotice('The Map Room. Below the gallery every map hangs at its real size: the wall maps ahead, the maps from books on the right, the charts drawn by hand on the left. The stair on the right goes up to the gallery. Look at any map to see it closely.',10);
      analytics?.track('Room Explored',{room:'map-room'});
    }
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('map-'))return false;
      if(data.type==='map-door'){through(data,enter);return true}
      if(data.type==='map-exit'){through(data,()=>{move(DOOR.x+Math.sin(DOOR.yaw)*1.9,DOOR.z+Math.cos(DOOR.yaw)*1.9,DOOR.yaw+Math.PI);playSample?.('doorOpen',.8,1);showNotice('The west wing again.',3)});return true}
      if(data.type==='map-view'){viewer.open(data.key);playSample?.('pageTurn',.6,1);return true}
      if(data.type==='map-globe'){const i=GLOBES.findIndex(g=>g.key===data.globe);if(spinning[i])spinning[i].speed=1.6;showNotice(`${data.title}: ${data.author}`,10);return true}
      if(data.type==='map-card'){showNotice(`${data.title}: ${data.author}`,10);return true}
      return false;
    }

    // ---------- lifecycle ----------
    function activate(){askManifest();if(!root)buildRoom();lastNeeded=time}
    function unload(){
      // Its lamps are marked freed, so the light budget lets them go.
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;unit=null;frames.length=0;spinning.length=0;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0;
    }
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),near=Math.hypot(player.pos.x-DOOR.x,player.pos.z-DOOR.z)<PRELOAD;
      if(viewer.isOpen)activate();
      else if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==root))unload();
      // A globe given a turn slows to a stop.
      for(const s of spinning)if(s.speed>0){s.sphere.rotation.y+=s.speed*dt;s.speed=Math.max(0,s.speed-dt*.35)}
    }
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,unload,catalogue,viewer,door:DOOR,room:ROOM,eastShelf:EAST_SHELF,groups:GROUPS,records:RECORDS,maps:MAPS,sizes:SIZES,holders:HOLDERS,hang:HANG,table:TABLE,
      gallery:GALLERY,stair:STAIR,galleryFloor:UP,globes:GLOBES,realSize,space,centreY,plateText,blockers:()=>blockers.slice(),
      get built(){return !!root},get books(){return books.slice()},get frames(){return frames.slice()},get manifest(){return manifest},zoneAt:(x,z)=>contains(x,z)?'map-room':null};
  };
})();
