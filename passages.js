// Back ways: short passages between neighbouring rooms behind doors, so a reader can wander from one to the next without
// going back through the Grand Hall every time. Each is a door in one room, a few steps of hallway, stair or gallery,
// and a door into the next: the Cellar Stair (Poe Room to Irish Room), the Night Corridor (English Reading Room to Poe
// Room), the Long Gallery (Medicine Room to English Reading Room), the Back Stair (Austen Room to Burns Room), the Stacks
// Stair (Burns Room to the Room of Books Within Books), the Servants' Passage (Evening Room, Set Texts Room and
// Periodicals Room), the Sorting Corridor (Room of Chance to Lost Property Office) and the Portage (Walden Pond to the
// Canadian Room: Thoreau's own week in Canada, in September 1850, walked in a few steps from summer to snow), the
// Homestead Stair (Emily Dickinson's room down to Walden Pond) and the Stoa (the Latin Reading Room to the Library of
// Celsus). The rooms reached by air, by boat and by rocket are left that way on purpose. The quarters' halls, Britain
// and Ireland and the Americas, are built the same way, off the Long Corridor (see `quarter-britain` below).
// Nothing here is built at startup. A passage's door appears in a room only while that room is built, the passage
// itself is built when the reader steps in and freed a little while after they leave, and one lamp, the module's own,
// moves to whichever passage is in use, so no passage adds a light. Each stands far out to the east (x 1200), beyond
// the camera's reach from anything else.
(function(){
  'use strict';

  // Where each passage's doors are, as a wall of a room and a distance along it from the wall's middle (x for the north
  // and south walls, z for the east and west), measured clear of the rooms' shelves, pictures and furniture. The Map
  // Room's walls are hung edge to edge, so its way round is through the Medicine Room next door.
  const PASSAGES=[
    {key:'cellar-stair',name:'The Cellar Stair',kind:'stair',length:15,width:2.3,rise:2.4,walls:0x4b4540,stone:true,
      ends:[{room:'poe',label:'THE POE ROOM',wall:'north',at:5,high:true},{room:'irish',label:'THE IRISH ROOM',wall:'south',at:-6}],
      look:{style:'painted',color:0x241a14,planked:true,fanColor:0xffb35c},
      prints:[{motif:'raven',side:-1,at:3.4,title:'A raven',text:'A small print of a raven, hung where the stair leaves the Poe Room. Someone has pencilled “Nevermore” on the mount, and someone else has rubbed it out.'},
        {motif:'harp',side:1,at:12.2,title:'A harp',text:'The harp, Ireland’s emblem, on a little framed card at the foot of the stair. The Irish Room is through the door below.'}],
      candle:{side:1,at:7.6}},
    {key:'night-corridor',name:'The Night Corridor',kind:'hall',length:14,width:2.6,walls:0x23352d,
      ends:[{room:'learners',label:'THE ENGLISH READING ROOM',wall:'north',at:5.6},{room:'poe',label:'THE POE ROOM',wall:'south',at:4}],
      look:{style:'walnut',fanColor:0xffc27a},
      windows:[{scene:'storm',side:-1,at:7}],
      prints:[{motif:'quill',side:1,at:4.4,title:'A quill',text:'A goose quill and an inkwell, framed. Between the English Reading Room and the Poe Room, it seemed the right thing to hang.'},
        {motif:'lamp',side:1,at:9.6,title:'A reading lamp',text:'A green-shaded reading lamp in a little frame, for anyone reading late in the rooms at either end.'}]},
    {key:'long-gallery',name:'The Long Gallery',kind:'hall',length:20,width:3,walls:0x5a4632,
      ends:[{room:'medicine',label:'THE MEDICINE ROOM',wall:'south',at:6},{room:'learners',label:'THE ENGLISH READING ROOM',wall:'west',at:5.3}],
      look:{style:'painted',color:0x30413a,glazed:true,fanColor:0xe8d8a8},
      windows:[{scene:'garden',side:-1,at:5},{scene:'garden',side:-1,at:10},{scene:'garden',side:-1,at:15}],
      prints:[{motif:'globe',side:1,at:5,title:'A terrestrial globe',text:'An engraving of a terrestrial globe on its stand. The Map Room, with its twenty maps, is through the Medicine Room at this gallery’s far end.'},
        {motif:'compass',side:1,at:10,title:'A compass rose',text:'A compass rose of thirty-two points, of the kind drawn on the old sea charts.'},
        {motif:'leaf',side:1,at:15,title:'A pressed leaf',text:'A pressed leaf in a frame, with a herbalist’s careful label too faded to read.'}]},
    {key:'back-stair',name:'The Back Stair',kind:'stair',length:14,width:2.2,rise:2.6,walls:0x9c8e70,
      ends:[{room:'burns',label:'THE BURNS ROOM',wall:'south',at:2.4},{room:'austen',label:'THE AUSTEN ROOM',wall:'south',at:-2.6}],
      look:{style:'painted',color:0x2f4a3a,fanColor:0xf0e0b0},
      prints:[{motif:'thistle',side:-1,at:3.2,title:'A thistle',text:'A Scottish thistle, framed at the foot of the stair by the Burns Room’s door.'},
        {motif:'profile',side:1,at:11.4,title:'A silhouette',text:'A cut-paper profile of a lady in a Regency cap, the kind of likeness taken in an afternoon at Bath. The Austen Room is at the top of the stair.'}]},
    {key:'stacks-stair',name:'The Stacks Stair',kind:'stair',length:14,width:2.2,rise:3,walls:0x3a3530,stacks:true,iron:true,
      ends:[{room:'burns',label:'THE BURNS ROOM',wall:'north',at:-4.5},{room:'within',label:'BOOKS WITHIN BOOKS',wall:'south',at:-4}],
      look:{style:'iron'},
      prints:[{motif:'key',side:1,at:7,title:'A key on a nail',text:'A long iron key hangs on a nail halfway up the stacks. Nobody remembers what it opens.'}]},
    {key:'servants-passage',name:'The Servants’ Passage',kind:'hall',length:22,width:2.4,walls:0x9a927e,bells:true,
      ends:[{room:'evening',label:'THE EVENING ROOM',wall:'south',at:4},{room:'periodicals',label:'THE PERIODICALS ROOM',wall:'east',at:4.5},{room:'setTexts',label:'THE SET TEXTS ROOM',wall:'south',at:4,middle:true}],
      look:{style:'painted',color:0x5b6b58,fanColor:0xf2e6c4},
      windows:[{scene:'town',side:-1,at:6},{scene:'town',side:-1,at:16}],
      prints:[{motif:'hooks',side:-1,at:11,title:'Coat hooks',text:'A row of coat hooks, with one forgotten scarf.'}]},
    {key:'sorting-corridor',name:'The Sorting Corridor',kind:'hall',length:14,width:2.4,walls:0x4a4238,pigeonholes:true,
      ends:[{room:'chance',label:'THE ROOM OF CHANCE',wall:'east',at:5.5},{room:'lostProperty',label:'LOST PROPERTY',wall:'east',at:-4.5}],
      look:{style:'iron'},
      prints:[{motif:'tag',side:-1,at:7,title:'A luggage label',text:'A brown luggage label pinned to the wall: “Found between two shelves. Owner unknown.” It might belong to either room.'}]},
    // A trail through the woods, not a hall: its walls and floor are painted with the seasons, from Walden's summer
    // night through the turning leaves of the end of September, when Thoreau went to Canada, to the snow outside the
    // Canadian Room. Walden is a clearing with no walls, so its end is a door standing on its own in the pines, at a
    // place the clearing keeps for it (walden.js, `trail`). Every word given to Thoreau is in A Yankee in Canada
    // (texts/bundled-gzip/pg70123.txt.gz), and a test checks it.
    {key:'portage',name:'The Portage',kind:'trail',length:24,width:3.4,walls:0x1a2430,lamp:0xc8d6ff,
      ends:[{room:'walden',label:'WALDEN POND',spot:'trail'},{room:'canada',label:'THE CANADIAN ROOM',wall:'south',at:5}],
      look:{style:'painted',color:0x4a3a26,planked:true,fanColor:0xffd08a},
      posts:[{side:1,at:4.6,head:'CONCORD',sub:'September 25th, 1850',title:'A milepost',text:'Thoreau set out for Canada from here, with his friend Ellery Channing: “I left Concord, Massachusetts, Wednesday morning, September 25th, 1850, for Quebec.”'},
        {side:-1,at:9.2,head:'NORTH-WEST',sub:'up the country',title:'The trees',text:'“As we travel northwest up the country, sugar-maples, beeches, birches, hemlocks, spruce, butternuts, and ash trees prevail more and more.” It was the end of September, and the leaves were turning: “I was also struck by the bright yellow tints of the yellow-birch.”'},
        {side:1,at:13.8,head:'',sub:'',hat:true,title:'A palm-leaf hat',text:'Hung on a post where the snow begins, and much too thin for it: “I had for all head-covering a thin palm-leaf hat without lining, that cost twenty-five cents.” He began his account: “I fear that I have not got much to say about Canada, not having seen much; what I got by going to Canada was a cold.”'},
        {side:-1,at:18.3,head:'QUEBEC',sub:'510 miles from Boston',title:'A milepost',text:'“Fare, seven dollars there and back; distance from Boston, five hundred and ten miles.” And on his return: “The whole expense of this journey, including two guide-books and a map, which cost one dollar twelve and a half cents, was twelve dollars seventy-five cents.” The house by the pond had cost him $28.12½.'}]},
    // Two Massachusetts rooms, Amherst and Concord: a back stair down from Emily Dickinson's bedroom (it was upstairs at
    // the Homestead) to a white door standing by the road on the far side of Thoreau's clearing (walden.js, `homestead`).
    // It joins the Long Corridor's rooms to the western ones, and through the Portage to Canada.
    {key:'homestead-stair',name:'The Homestead Stair',kind:'stair',length:14,width:2.2,rise:2.8,walls:0xc9c0aa,
      ends:[{room:'dickinson',label:'EMILY DICKINSON',wall:'west',at:2.3,high:true},{room:'walden',label:'WALDEN POND',spot:'homestead'}],
      look:{style:'painted',color:0xe9e4d6,fanColor:0xfff0cf},
      windows:[{scene:'garden',side:1,at:7}],
      prints:[{motif:'leaf',side:-1,at:3.4,title:'A pressed leaf',text:'A leaf pressed and framed, in the way of a herbarium. As a girl in Amherst, Emily Dickinson pressed more than four hundred plants into one, each with its label.'},
        {motif:'quill',side:-1,at:10.8,title:'A pen and ink',text:'Amherst and Concord are both in Massachusetts, less than a hundred miles apart. Her room is at the top of this stair; Walden Pond is through the door at the bottom.'}]},
    // From the Latin Reading Room in the International Wing to the court of the Library of Celsus at Ephesus: the Romans'
    // own words at one end, a library of the Roman province of Asia at the other. Its door at Ephesus stands in the court's
    // west wall, between the cypresses (celsus-room.js, `stoa`).
    {key:'stoa',name:'The Stoa',kind:'hall',length:20,width:3,walls:0xbfb39a,stone:true,
      ends:[{room:'latin',label:'CONCLAVE LATINVM',wall:'east',at:-4.4},{room:'celsus',label:'THE LIBRARY OF CELSUS',spot:'stoa'}],
      look:{style:'painted',color:0x8c8272,plain:true,fanColor:0xffd59a},
      windows:[{scene:'garden',side:-1,at:6},{scene:'garden',side:-1,at:14}],
      prints:[{motif:'scroll',side:1,at:5,title:'A scroll',text:'A papyrus roll, drawn as the Romans kept their books: wound on a rod, with a tag at its end naming the work. The Library of Celsus is said to have held twelve thousand of them.'},
        {motif:'inscription',side:1,at:10,title:'An inscription',text:'The Library of Celsus was built for Tiberius Julius Celsus Polemaeanus, consul in 92, and its inscriptions were cut in Greek and in Latin, the two languages of the Roman East.'},
        {motif:'column',side:1,at:15,title:'A column',text:'A fluted column with an acanthus capital, of the kind that stands two storeys high on the library’s front at Ephesus.'}]},
    // From the Canadian Room north to the Arctic Room (28 November 2026, at the owner's wish): John Franklin's first
    // expedition went overland through what is now Canada to the Arctic coast in 1819–22, by the Coppermine River that
    // Samuel Hearne had reached in 1771. A trail like the Portage, painted from spruce in the snow past the treeline and
    // over the tundra to the frozen sea (`paint:'north'`); the cards say only what is well attested.
    {key:'coppermine-trail',name:'The Coppermine Trail',kind:'trail',paint:'north',length:24,width:3.4,walls:0x1a2430,lamp:0xc8d6ff,
      ends:[{room:'canada',label:'THE CANADIAN ROOM',wall:'north',at:2.9},{room:'arctic',label:'THE ARCTIC ROOM',wall:'north',at:3.3,look:{width:1.25,height:2.45,fanlight:false,cornice:false}}],
      look:{style:'painted',color:0x2f3d45,planked:true,fanColor:0xc8e0ff},
      posts:[{side:1,at:4.6,head:'FORT ENTERPRISE',sub:'the winter of 1820–21',title:'A milepost',text:'John Franklin’s first Arctic expedition, sent overland by the Admiralty in 1819, built a log house north of Great Slave Lake, wintered in it, and set out from it for the Coppermine River in the summer of 1821.'},
        {side:-1,at:9.2,head:'AKAITCHO',sub:'and the Yellowknives',title:'A milepost',text:'The expedition’s guides and hunters were Yellowknife Dene under their leader Akaitcho, who knew the way and fed the party. On the way back in 1821 more than half of Franklin’s twenty men died of hunger and cold, and it was Akaitcho’s people who brought food to the survivors at Fort Enterprise.'},
        {side:1,at:13.8,head:'COPPERMINE RIVER',sub:'Hearne, July 1771',title:'A milepost',text:'Samuel Hearne of the Hudson’s Bay Company, guided by the Chipewyan leader Matonabbee, walked to the mouth of the Coppermine River in July 1771, the first European to reach the Arctic coast of North America over land. His account is on the west shelf of the Arctic Room.'},
        {side:-1,at:18.3,head:'THE ARCTIC OCEAN',sub:'July 1821',title:'A milepost',text:'Franklin’s party reached the sea at the Coppermine’s mouth in July 1821 and went east along the coast in canoes as far as a headland he named Point Turnagain. His last expedition came by sea, in 1845, with the Erebus and the Terror: the cabin ahead is a ship’s, wintering in the ice.'}]},
    // The quarters (28 November 2026): the library's rooms gathered by where their books come from, each quarter a hall
    // off the Long Corridor with a door into each of its rooms, so no room in it is more than two doors from the corridor.
    // The rooms keep their own ways in as well. A quarter's first end is its door in a corridor bay (long-corridor.js,
    // `quarters`); its others stand along its two side walls (`side`, `along`), and a plan of the quarter hangs at the end.
    // A room with no wall to spare gets no second door: its quarter door (`enter`) takes the reader in as its own door
    // does, and its own door is the way back. Scrooge's chambers and Emily Dickinson's room open off the corridor beside
    // their quarters' doors; in the Burns and Austen Rooms a door would have stood frame to frame with the room's own (the
    // Burns Room's walls are shelved, the Austen Room's are its novels and windows), so the way back from them is through
    // the Irish Room's quarter door and the Grand Hall.
    {key:'quarter-britain',name:'Britain and Ireland',label:'BRITAIN & IRELAND',kind:'quarter',length:18,width:3.6,walls:0x6a5a44,
      blurb:'The quarter of Britain and Ireland: a hall with doors to the Irish Room, the Burns Room and the Austen Room, and at its end the Waterford room.',
      ends:[{room:'corridor',label:'THE LONG CORRIDOR',spot:'britainDoor',reading:['BRITAIN &\nIRELAND','Irish, Burns, Austen, Waterford']},
        {room:'irish',label:'THE IRISH ROOM',wall:'west',at:5.6,side:-1,along:5},
        {room:'burns',label:'THE BURNS ROOM',enter:true,side:1,along:5},
        {room:'austen',label:'THE AUSTEN ROOM',enter:true,side:-1,along:13},
        ...(window.createScroogeRoom?[{room:'scrooge',label:'SCROOGE’S CHAMBERS',enter:true,side:1,along:13}]:[]),// put away, 29 December 2026
        // At the end of the hall, the Waterford room (waterford-room.js, 28 November 2026): its only door, in its south wall.
        {room:'waterford',label:'THE WATERFORD ROOM',wall:'south',at:-4}],
      look:{style:'walnut',glazed:true,fanColor:0xffd59a},
      prints:[{motif:'harp',side:-1,at:9,title:'A harp',text:'The harp, Ireland’s emblem. The Irish Room is through the nearer door on this side.'},
        {motif:'thistle',side:1,at:9,title:'A thistle',text:'A Scottish thistle. The Burns Room is through the door beside it.'}],
      plan:'BRITAIN & IRELAND'},
    {key:'quarter-americas',name:'The Americas',label:'THE AMERICAS',kind:'quarter',length:18,width:3.6,walls:0x4e5a4a,
      blurb:'The quarter of the Americas: a hall with doors to Emily Dickinson’s room, Walden Pond, the Canadian Room and the Poe Room.',
      ends:[{room:'corridor',label:'THE LONG CORRIDOR',spot:'americasDoor',reading:['THE\nAMERICAS','Dickinson, Walden, Canada and Poe']},
        {room:'dickinson',label:'EMILY DICKINSON',enter:true,side:-1,along:5},
        {room:'walden',label:'WALDEN POND',spot:'quarter',side:1,along:5},
        {room:'canada',label:'THE CANADIAN ROOM',wall:'south',at:-4.2,side:-1,along:13},
        {room:'poe',label:'THE POE ROOM',wall:'west',at:-1,side:1,along:13}],
      look:{style:'walnut',glazed:true,fanColor:0xffd59a},
      prints:[{motif:'leaf',side:-1,at:9,title:'A pressed leaf',text:'A leaf pressed in a frame. Emily Dickinson kept a herbarium, and Thoreau a pond; their doors are the first two in this hall.'},
        {motif:'raven',side:1,at:9,title:'A raven',text:'A small print of a raven, between Walden’s door and the Poe Room’s.'}],
      plan:'THE AMERICAS'},
    // Nineteen more (25 December 2026, the owner's wish: the mountain, the Uncatalogued and a good many other rooms had no
    // way on but the way in). Each joins two rooms that have something to do with one another; the doors stand where a wall
    // was measured clear of shelves and pictures. The cards say only what is well attested, and quote nobody.
    //
    // Two paths meet on the polonyna: one from the mountain in the painting, out of the snow to the summer pasture, and one
    // from the wood of the Forest Song. Trails like the Portage, with a painting of their own (`paint:'high'` and `'wood'`).
    {key:'shepherds-path',name:'The Shepherds’ Path',kind:'trail',paint:'high',length:22,width:3.4,walls:0x1a2430,lamp:0xc8d6ff,
      ends:[{room:'mountain',label:'THE MOUNTAIN',spot:'polonyna'},{room:'carpathians',label:'ПОЛОНИНА · THE POLONYNA',spot:'mountainDoor'}],
      look:{style:'painted',color:0x4a3f30,planked:true,fanColor:0xc8d8ff},
      posts:[{side:1,at:4.4,head:'THE PAINTING',sub:'behind you',title:'A milepost',text:'The mountain behind you is in no atlas: somebody painted it. The one this path comes to is real, and has been written about.'},
        {side:-1,at:10,head:'ЧОРНОГОРА',sub:'Chornohora',title:'Чорногора · Chornohora',text:'Чорногора — найвищий хребет Українських Карпат; найвища його вершина, Говерла, має 2061 метр. (Chornohora is the highest range of the Ukrainian Carpathians. Its highest summit, Hoverla, is 2,061 metres.)'},
        {side:1,at:15.6,head:'ПОЛОНИНА',sub:'the summer pasture',title:'Полонина · A polonyna',text:'Полонина — гірський луг понад лісом, куди на літо виганяють отари. (A polonyna is a mountain meadow above the forest, where the flocks are driven for the summer.)'}]},
    {key:'spring-path',name:'The Spring Path',kind:'trail',paint:'wood',length:22,width:3.4,walls:0x18241c,lamp:0xd2dcc8,
      ends:[{room:'forestSong',label:'ЛІСОВА ПІСНЯ · THE FOREST SONG',spot:'pathDoor'},{room:'carpathians',label:'ПОЛОНИНА · THE POLONYNA',spot:'volynDoor'}],
      look:{style:'painted',color:0x40503a,planked:true,fanColor:0xd8e8c0},
      posts:[{side:1,at:4.4,head:'ВОЛИНЬ',sub:'Volyn',title:'Волинь · Volyn',text:'«Лісова пісня» Лесі Українки — про ліс на Волині, де вона виросла. (Lesia Ukrainka’s Forest Song is set in a forest in Volyn, where she grew up.)'},
        {side:-1,at:10,head:'1911',sub:'the same year',title:'1911',text:'«Лісову пісню» і «Тіні забутих предків» написано того самого року, 1911-го. (The Forest Song and Shadows of Forgotten Ancestors were written in the same year, 1911.) One is behind you and the other ahead.'},
        {side:1,at:15.6,head:'КАРПАТИ',sub:'the Carpathians',title:'Карпати · The Carpathians',text:'Михайло Коцюбинський приїздив до гуцульського села Криворівня, і там почув те, з чого виросли «Тіні забутих предків». (Mykhailo Kotsiubynsky stayed in the Hutsul village of Kryvorivnia, and Shadows of Forgotten Ancestors grew out of what he heard there.)'}]},
    {key:'mending-stair',name:'The Mending Stair',kind:'stair',length:14,width:2.2,rise:2.4,runner:0x2e362e,walls:0x6a5a48,
      ends:[{room:'uncatalogued',label:'THE UNCATALOGUED',wall:'south',at:4},{room:'bindery',label:'THE BINDERY',wall:'east',at:2.7}],
      look:{style:'painted',color:0x5a3a2a,planked:true,fanColor:0xffd59a},pigeonholes:false,
      prints:[{motif:'needle',side:1,at:4,title:'A needle and thread',text:'The sections of a book are sewn, one after another, onto cords or tapes across its back. The Bindery, up this stair, will show you how.'},
        {motif:'tag',side:-1,at:9.6,title:'A parcel ticket',text:'Tied to the handrail by whoever last carried a boxful up from the Uncatalogued: books with their boards off, their backs gone, or their last page missing.'}]},
    {key:'road-of-the-books',name:'The Road of the Books',kind:'hall',length:18,width:2.8,runner:0x1b3340,walls:0xb59a72,
      ends:[{room:'wisdom',label:'THE HOUSE OF WISDOM',wall:'north',at:-5},{room:'alchemist',label:'THE ALCHEMIST',wall:'west',at:.7}],
      look:{style:'painted',color:0x2f5a5c,planked:true,fanColor:0xffd08a},
      windows:[{scene:'town',side:1,at:9}],
      prints:[{motif:'scroll',side:-1,at:5,title:'A roll of paper',text:'Books on medicine, mathematics and the stars were put from Greek into Arabic in Baghdad in the ninth century. In the twelfth, many of them were put from Arabic into Latin, at Toledo and elsewhere, and so came north and west.'},
        {motif:'alembic',side:-1,at:13,title:'An alembic',text:'The still-head that sits on a flask. Its name came from Greek into Arabic, and from Arabic, article and all, into Latin and English. Alchemy came by the same road.'}]},
    {key:'strata-stair',name:'The Strata Stair',kind:'stair',length:16,width:2.4,rise:3.2,runner:0x4a4a40,walls:0x8a7c62,
      ends:[{room:'wells',label:'THE TIME LABORATORY',wall:'north',at:3.7,high:true},{room:'dinosaur',label:'THE DINOSAUR GALLERY',wall:'south',at:4.5}],
      look:{style:'painted',color:0x6a5236,plain:true,fanColor:0xffd59a},
      prints:[{motif:'ammonite',side:1,at:4,title:'An ammonite',text:'Ammonites lived in the sea and are found in rocks of the same ages as the dinosaurs. Each kind lasted a fairly short time, so geologists use them to tell one layer from another.'},
        {motif:'strata',side:-1,at:11,title:'Layers',text:'The deeper the layer, the older, unless something has turned it over. Victorian geologists knew the order of the rocks very well, and argued all century over how many years to give them.'}]},
    {key:'clockmakers-stair',name:'The Clockmaker’s Stair',kind:'stair',length:14,width:2.2,rise:2.4,runner:0x26364a,walls:0x4f5a5c,
      ends:[{room:'horologist',label:'THE HOROLOGIST',wall:'south',at:-3.6},{room:'wells',label:'THE TIME LABORATORY',wall:'west',at:.8}],
      look:{style:'painted',color:0x3a4a52,fanColor:0xffe0a8},
      prints:[{motif:'dial',side:1,at:4,title:'A clock face',text:'John Harrison finished his fourth sea-clock in 1759. It was a large watch, and it kept time well enough on a rolling ship to tell the sailors how far east or west they were.'},
        {motif:'wheel',side:-1,at:9.8,title:'A wheel from a clock',text:'The Time Machine came out in 1895. What drives it is never explained; we are told only that there is nickel in it, and ivory, and rock crystal.'}]},
    {key:'spice-road',name:'The Spice Passage',kind:'hall',length:18,width:2.8,runner:0x3c4a34,walls:0x9a6a3e,
      ends:[{room:'food',label:'THE GASTRONOMIC ATHENAEUM',wall:'east',at:7.8},{room:'india',label:'THE INDIAN ROOM',wall:'south',at:-2.12,look:{width:1,height:2.2}}],
      look:{style:'painted',color:0x7a4a20,planked:true,fanColor:0xffc870,cornice:false},
      prints:[{motif:'pepper',side:1,at:5.5,title:'Pepper',text:'Black pepper is the dried berry of a climbing vine from the Malabar Coast, in the south-west of India. The Romans sent ships for it.'},
        {motif:'anchor',side:-1,at:12.5,title:'An anchor',text:'Vasco da Gama reached the coast near Calicut in May 1498, by way of the Cape of Good Hope. He had come for spices, and was not the first there: the trade was already very old.'}]},
    {key:'luggage-passage',name:'The Luggage Passage',kind:'hall',length:18,width:2.8,runner:0x26364a,walls:0x5c5a44,
      ends:[{room:'departures',label:'DEPARTURES',wall:'west',at:6.9},{room:'haggard',label:'THE LOST KINGDOMS',wall:'west',at:1}],
      look:{style:'painted',color:0x33483e,planked:true,fanColor:0xffd59a},
      prints:[{motif:'anchor',side:1,at:5.5,title:'A steamer label',text:'King Solomon’s Mines came out in 1885. Its travellers go by sea from Cape Town to Durban before they turn inland, and it is on the ship that they agree to go at all.'},
        {motif:'compass',side:-1,at:12.5,title:'A compass',text:'Rider Haggard went out to Natal in 1875, at nineteen, on the Lieutenant-Governor’s staff. The kingdoms he wrote about afterwards are his own.'}]},
    {key:'candle-stair',name:'The Candle Stair',kind:'stair',length:14,width:2.2,rise:2.6,runner:0x2a2c40,walls:0x4a4650,lamp:0xffb87a,
      ends:[{room:'gothic',label:'THE GOTHIC PARLOUR',wall:'east',at:-3.15,high:true},{room:'parlour',label:'THE GHOST-STORY PARLOUR',wall:'west',at:1.2}],
      look:{style:'painted',color:0x3a2a30,planked:true,fanColor:0xffb060},candle:{side:-1,at:7},
      prints:[{motif:'raven',side:1,at:4,title:'A raven',text:'Charles Dickens kept ravens, and put one called Grip into Barnaby Rudge. Edgar Allan Poe reviewed the book, and thought more could have been made of the bird.'},
        {motif:'lamp',side:1,at:10,title:'A reading lamp',text:'M. R. James read his ghost stories aloud to his friends at King’s College, Cambridge, at Christmas, before he let anybody print them.'}]},
    {key:'glass-passage',name:'The Glass Passage',kind:'hall',length:16,width:2.8,runner:0x263c30,walls:0x7f8f7c,
      ends:[{room:'garden',label:'THE GARDEN ROOM',wall:'west',at:2.3},{room:'conservatory',label:'THE NIGHT CONSERVATORY',wall:'south',at:-3.3}],
      look:{style:'painted',color:0x4d6a55,glazed:true,fanColor:0xd8e8c8},
      windows:[{scene:'garden',side:1,at:4.5},{scene:'garden',side:1,at:11.5}],
      prints:[{motif:'fern',side:-1,at:5,title:'A fern',text:'In the middle of the nineteenth century so many people in Britain were collecting ferns that the craze was given a name, pteridomania.'},
        {motif:'leaf',side:-1,at:11,title:'A leaf',text:'Nathaniel Ward found, about 1829, that a fern would grow for years in a sealed glass bottle in smoky London. Plants were soon being carried round the world in glass cases on the decks of ships.'}]},
    {key:'nursery-stair',name:'The Nursery Stair',kind:'stair',length:14,width:2.2,rise:3,runner:0x3c5266,walls:0xa8a07a,
      ends:[{room:'drawing',label:'THE DRAWING ROOM',wall:'east',at:-5.4},{room:'attic',label:'THE CHILDREN’S ATTIC',wall:'south',at:3.8,look:{height:2.6}}],
      look:{style:'painted',color:0x8a9a86,fanColor:0xffe0a8,cornice:false},
      prints:[{motif:'top',side:1,at:4,title:'A spinning top',text:'Left on the stair, where somebody will tread on it. In a tall house the nursery was usually at the top, a long way from the drawing room and the visitors.'},
        {motif:'hooks',side:-1,at:9.8,title:'A row of pegs',text:'Pegs at a child’s height. One small coat, and four empty.'}]},
    // Seventeen steps, as in Baker Street: the rise is seventeen times the library's step (floorY's stair, .18 m).
    {key:'seventeen-steps',name:'The Seventeen Steps',kind:'stair',length:14,width:2.2,rise:3.06,runner:0x2a3428,walls:0x6c5a4c,
      ends:[{room:'inquiry',label:'THE INQUIRY ROOM',wall:'east',at:4.7},{room:'doyle',label:'THE CONSULTING ROOM',wall:'north',at:8.3}],
      look:{style:'painted',color:0x3f3a34,fanColor:0xffd59a},
      prints:[{motif:'lens',side:1,at:4,title:'A magnifying glass',text:'In A Scandal in Bohemia, Holmes asks Watson how many steps there are up to their rooms in Baker Street. Watson has climbed them hundreds of times and cannot say. There are seventeen, and there are seventeen here.'},
        {motif:'key',side:-1,at:9.8,title:'A latchkey',text:'On its nail at the top, for whoever comes in last. The door above opens on the Consulting Room.'}]},
    {key:'gangway',name:'The Gangway',kind:'hall',length:18,width:2.6,runner:0x20344a,walls:0x54646a,
      ends:[{room:'chart',label:'THE CHART ROOM',wall:'west',at:6.05},{room:'verne',label:'THE EXTRAORDINARY VOYAGES',wall:'west',at:-9.2}],
      look:{style:'painted',color:0x2d4452,planked:true,fanColor:0xffd59a},
      windows:[{scene:'storm',side:1,at:5},{scene:'storm',side:1,at:13}],
      prints:[{motif:'anchor',side:-1,at:5,title:'An anchor',text:'Jules Verne had three boats, one after another, and called each of them the Saint-Michel. He wrote a good deal of his work aboard the first.'},
        {motif:'compass',side:-1,at:13,title:'A compass card',text:'North is marked, and somebody has pencilled a second arrow, straight down.'}]},
    {key:'open-question',name:'The Open Question',kind:'hall',length:16,width:2.6,runner:0x3a4438,walls:0x6f7466,
      ends:[{room:'study',label:'A ROOM FOR DOUBT',wall:'east',at:4.3},{room:'contested',label:'THE UNWELCOME SPINES',wall:'west',at:-4.7}],
      look:{style:'painted',color:0x4a5248,fanColor:0xffd59a},
      prints:[{motif:'question',side:1,at:4.5,title:'A question mark',text:'Framed, with a card under it that has been left blank.'},
        {motif:'inkedOut',side:-1,at:11,title:'A page, struck out',text:'Montaigne, Descartes and Hume all came to be on Rome’s Index of forbidden books. They are on the shelf at one end of this passage, and books like theirs at the other. The Index was given up in 1966.'}]},
    {key:'dark-passage',name:'The Dark Passage',kind:'hall',length:16,width:2.6,runner:0x262a3c,walls:0x33303a,lamp:0xffc890,
      ends:[{room:'obscura',label:'THE CAMERA OBSCURA',spot:'palaceDoor',look:{width:1.2,height:2.4}},{room:'cinema',label:'THE PICTURE PALACE',wall:'south',at:.6}],
      look:{style:'painted',color:0x2a2630,plain:true,fanColor:0xffd59a,cornice:false},
      prints:[{motif:'lens',side:1,at:5,title:'A lens',text:'Camera obscura is Latin for a dark room. Let light into one through a small hole or a lens, and the world outside appears on the wall, upside down and moving.'},
        {motif:'reel',side:-1,at:11,title:'A reel of film',text:'On 28 December 1895 the Lumière brothers showed their films to a paying audience in a basement room in Paris: people in a dark room again, watching the world move on a wall.'}]},
    {key:'unbuilt-passage',name:'The Passage of Things That Never Were',label:'THINGS THAT NEVER WERE',kind:'hall',length:18,width:2.8,runner:0x4a4f56,walls:0xa79c84,
      ends:[{room:'within',label:'BOOKS WITHIN BOOKS',wall:'south',at:4.4},{room:'boullee',label:'THE LIBRARY NEVER BUILT',spot:'withinDoor'}],
      look:{style:'painted',color:0x6a6252,plain:true,fanColor:0xffe0b0},
      prints:[{motif:'sphere',side:1,at:5.5,title:'A sphere',text:'Boullée also drew a monument to Isaac Newton, in 1784: a hollow globe about 150 metres high, with holes in its shell for stars. Like the library ahead, it was never built.'},
        {motif:'quill',side:-1,at:12.5,title:'A pen and ink',text:'Rabelais gave the Library of Saint-Victor a long catalogue of books, nearly all of which he had made up. People have been adding to that library ever since.'}]},
    // Clio's own way: a cat flap at each end, under the photographs and under the attic's slope.
    {key:'cats-way',name:'The Cat’s Way',kind:'hall',length:12,width:2.2,runner:0x3a4a3a,walls:0xa9a188,
      ends:[{room:'clio',label:'CLIO’S GALLERY',wall:'north',at:2.2,look:{width:.8,height:1}},{room:'attic',label:'THE CHILDREN’S ATTIC',wall:'west',at:2.8,look:{width:.8,height:1}}],
      look:{style:'painted',color:0xd9d0b8,plain:true,fanColor:0xffe0a8,cornice:false},
      prints:[{motif:'paws',side:1,at:4,title:'Paw prints',text:'One set going up to the attic, unhurried. Another, much smaller, coming down in a rush, and going back.'},
        {motif:'yarn',side:-1,at:8,title:'A ball of yarn',text:'It is believed to belong to Marmalade. Clio has not been asked.'}]},
    {key:'armoury-passage',name:'The Armoury Passage',kind:'hall',length:16,width:2.6,runner:0x3a3c42,walls:0x6a665c,
      ends:[{room:'combat',label:'THE FIGHTING SCHOOL',wall:'north',at:7.6,look:{width:1.25,height:2.6}},{room:'gothic',label:'THE GOTHIC PARLOUR',wall:'west',at:2.1}],
      look:{style:'painted',color:0x4a4038,planked:true,fanColor:0xffb870,cornice:false},
      prints:[{motif:'helmet',side:1,at:5,title:'A helmet',text:'Horace Walpole’s Castle of Otranto, of 1764, begins with a bridegroom crushed under an enormous helmet in a castle courtyard, and is usually called the first Gothic novel.'},
        {motif:'key',side:-1,at:11,title:'A key',text:'To the armoury, or to the dungeon. The label has come off, and nobody has cared to try it.'}]},
    {key:'staff-stair',name:'The Staff Stair',kind:'stair',length:14,width:2.2,rise:2.8,runner:0x2c3e4c,walls:0x7a725c,
      ends:[{room:'office',label:'THE LIBRARIAN',wall:'west',at:.6,high:true},{room:'uncatalogued',label:'THE UNCATALOGUED',wall:'south',at:-4}],
      look:{style:'painted',color:0x5a5a48,fanColor:0xffd59a},
      prints:[{motif:'tag',side:1,at:4,title:'A ticket',text:'Pinned at the top of the stair by the librarian, who has been meaning to go down it since the spring.'},
        {motif:'hooks',side:-1,at:9.8,title:'Staff pegs',text:'Five pegs. The cardigan that belongs on the second is on the coat stand in the office, and has been for years.'}]}
  ];
  const BASE={x:1200,z:-600,step:40},KEEP=25,DOOR={width:1.5,height:2.8,fanlight:false,pediment:false};
  // The inside face of each room's walls: most are 0.3 m thick, the Room of Chance's and the Lost Property Office's 0.4 m.
  const INSET={chance:.2,lostProperty:.2,parlour:.24,alchemist:.24,food:.34,gothic:.225,inquiry:.225,chart:.225,drawing:.225,study:.225,garden:.225,verne:.225,wells:.225,haggard:.225,doyle:.225,contested:.225};
  const TITLES={poe:'The Poe Room',irish:'The Irish Room',learners:'The English Reading Room',medicine:'The Medicine Room',austen:'The Austen Room',burns:'The Burns Room',
    within:'The Room of Books Within Books',evening:'The Evening Room',setTexts:'The Set Texts Room',periodicals:'The Periodicals Room',chance:'The Room of Chance',lostProperty:'The Lost Property Office',
    walden:'Walden Pond',canada:'The Canadian Room',dickinson:'Emily Dickinson’s room',latin:'The Latin Reading Room',celsus:'The Library of Celsus',
    scrooge:'Scrooge’s chambers',corridor:'The Long Corridor',arctic:'The Arctic Room',waterford:'The Waterford room',
    mountain:'The mountain in the painting',carpathians:'The polonyna',forestSong:'The Forest Song',uncatalogued:'The Uncatalogued',bindery:'The Bindery',wisdom:'The House of Wisdom',alchemist:'The Alchemist’s Laboratory',
    wells:'The Time Laboratory',dinosaur:'The Dinosaur Gallery',horologist:'The Horologist’s Study',food:'The Gastronomic Athenaeum',india:'The Indian Room',departures:'Departures',haggard:'The Lost Kingdoms',
    gothic:'The Gothic Parlour',parlour:'The Ghost-Story Parlour',garden:'The Garden Room',conservatory:'The Night Conservatory',drawing:'The Drawing Room',attic:'The Children’s Attic',inquiry:'The Inquiry Room',
    doyle:'The Consulting Room',chart:'The Chart Room',verne:'The Extraordinary Voyages',study:'A Room for Doubt',contested:'The Unwelcome Spines',obscura:'The Camera Obscura',cinema:'The Picture Palace',
    boullee:'The library that was never built',clio:'Clio’s gallery',combat:'The Fighting School',office:'The Librarian’s Office'};

  window.createPassages=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,showNotice,playSample,move,analytics,doorKit=null,rooms={},storage=window.localStorage}=options;
    const FOUND_KEY='athenaeum-back-ways';
    const found=new Set((()=>{try{return JSON.parse(storage?.getItem(FOUND_KEY)||'[]')}catch(e){return []}})());
    let time=0,lamp=null;
    const built=new Map();

    // ---------- where things are ----------
    const origin=index=>({x:BASE.x,z:BASE.z-index*BASE.step});
    // A door on a room's wall: its place, the way it faces (into the room) and where a reader steps out of it.
    function roomDoor(end){
      if(end.enter)return null;
      // A door at a place the room keeps for it (Walden's clearing has no walls): its own position and facing.
      const spot=end.spot&&rooms[end.room]?.[end.spot];
      if(spot){const {x,z,yaw,y=0,step=1.6}=spot;return {x,z,yaw,y,out:{x:x+Math.sin(yaw)*step,z:z+Math.cos(yaw)*step,yaw:yaw+Math.PI}}}
      const room=rooms[end.room]?.room;if(!room)return null;const {cx,cz,w,d}=room,inset=INSET[end.room]??.15;
      const at={north:[cx+end.at,cz-d/2+inset,0],south:[cx+end.at,cz+d/2-inset,Math.PI],west:[cx-w/2+inset,cz+end.at,Math.PI/2],east:[cx+w/2-inset,cz+end.at,-Math.PI/2]}[end.wall];
      const [x,z,yaw]=at;return {x,z,yaw,out:{x:x+Math.sin(yaw)*1.6,z:z+Math.cos(yaw)*1.6,yaw:yaw+Math.PI}};
    }
    // The height of the floor a distance along a passage: level landings at either end, a flight of steps between. The
    // Cellar Stair goes down from the Poe Room (its first end is the high one); the others climb from their first room.
    const LANDING=2.4;
    function floorY(p,lz){if(p.kind!=='stair')return 0;const f=Math.min(1,Math.max(0,(lz-LANDING)/(p.length-2*LANDING)));return p.rise*(p.ends[0].high?1-f:f)}
    // The doors inside a passage, in its own frame: the first end at the near wall, the second at the far wall, a third
    // (the Servants' Passage's) halfway along the east side,
    // and a quarter's along either side (`side` is -1 for the west wall, 1 for the east; `along`, how far from the near end).
    function passageDoor(p,i){
      const end=p.ends[i],o=origin(PASSAGES.indexOf(p));
      const [lx,lz,yaw]=end.side?[end.side*(p.width/2-.1),end.along,-end.side*Math.PI/2]:end.middle?[p.width/2-.1,p.length/2,-Math.PI/2]:i===0?[0,.1,0]:[0,p.length-.1,Math.PI];
      const y=floorY(p,end.side?end.along:end.middle?p.length/2:i===0?0:p.length);
      return {lx,lz,yaw,y,x:o.x+lx,z:o.z+lz,out:{x:o.x+lx+Math.sin(yaw)*1.4,z:o.z+lz+Math.cos(yaw)*1.4,yaw:yaw+Math.PI,y}};
    }
    function passageAt(x,z){for(const p of PASSAGES){const o=origin(PASSAGES.indexOf(p)),lx=x-o.x,lz=z-o.z;if(Math.abs(lx)<p.width/2&&lz>0&&lz<p.length)return {p,lx,lz}}return null}
    function contains(x,z){return !!passageAt(x,z)}
    function floorAt(x,z){const at=passageAt(x,z);return at?floorY(at.p,at.lz):null}
    function allowed(x,z){
      const at=passageAt(x,z);if(!at)return false;const r=player.radius||.42,{p,lx,lz}=at;
      if(Math.abs(lx)+r>p.width/2-.12||lz-r<.2||lz+r>p.length-.2)return false;
      return !(built.get(p.key)?.blockers||[]).some(b=>lx+r>b.minX&&lx-r<b.maxX&&lz+r>b.minZ&&lz-r<b.maxZ);
    }

    // ---------- pictures ----------
    // Small framed prints and painted night views, drawn on canvases: one texture per picture, freed with its passage.
    const ink='#2a1d12';
    const MOTIFS={
      raven(c,w,h){c.fillStyle=ink;c.beginPath();c.moveTo(w*.18,h*.62);c.quadraticCurveTo(w*.35,h*.4,w*.55,h*.42);c.quadraticCurveTo(w*.66,h*.28,w*.74,h*.32);c.lineTo(w*.86,h*.36);c.lineTo(w*.75,h*.4);
        c.quadraticCurveTo(w*.72,h*.55,w*.6,h*.62);c.lineTo(w*.66,h*.78);c.lineTo(w*.6,h*.78);c.lineTo(w*.55,h*.64);c.quadraticCurveTo(w*.38,h*.7,w*.18,h*.62);c.fill();
        c.fillRect(w*.2,h*.79,w*.6,h*.025);c.fillStyle='#e9dcc0';c.beginPath();c.arc(w*.72,h*.335,w*.012,0,7);c.fill()},
      harp(c,w,h){c.strokeStyle='#7a5418';c.lineWidth=w*.035;c.beginPath();c.moveTo(w*.3,h*.82);c.lineTo(w*.3,h*.2);c.quadraticCurveTo(w*.55,h*.12,w*.72,h*.3);c.quadraticCurveTo(w*.6,h*.5,w*.32,h*.8);c.stroke();
        c.lineWidth=1.5;c.strokeStyle='#b89a5a';for(let i=1;i<9;i++){const t=i/9,x=w*(.3+t*.36),top=h*(.2+t*.05),bottom=h*(.8-t*.52);c.beginPath();c.moveTo(x,top+(t>.75?h*.06:0));c.lineTo(x,Math.max(top+h*.05,bottom));c.stroke()}},
      quill(c,w,h){c.fillStyle=ink;c.fillRect(w*.3,h*.7,w*.4,h*.12);c.beginPath();c.ellipse(w*.5,h*.7,w*.2,h*.04,0,0,7);c.fill();c.strokeStyle='#5a4a3a';c.fillStyle='#efe6d2';c.lineWidth=2;
        c.beginPath();c.moveTo(w*.52,h*.68);c.quadraticCurveTo(w*.5,h*.4,w*.75,h*.12);c.quadraticCurveTo(w*.66,h*.45,w*.54,h*.68);c.fill();c.stroke()},
      lamp(c,w,h){c.fillStyle='#2f5a3a';c.beginPath();c.moveTo(w*.28,h*.42);c.lineTo(w*.72,h*.42);c.lineTo(w*.62,h*.3);c.lineTo(w*.38,h*.3);c.closePath();c.fill();c.fillStyle='#b88a3a';c.fillRect(w*.48,h*.42,w*.04,h*.32);c.fillRect(w*.36,h*.74,w*.28,h*.05);
        const g=c.createRadialGradient(w*.5,h*.5,2,w*.5,h*.55,w*.3);g.addColorStop(0,'rgba(255,220,140,.6)');g.addColorStop(1,'rgba(255,220,140,0)');c.fillStyle=g;c.fillRect(0,h*.4,w,h*.5)},
      globe(c,w,h){c.strokeStyle=ink;c.lineWidth=2.5;c.beginPath();c.arc(w*.5,h*.42,w*.27,0,7);c.stroke();for(const k of [-.6,-.2,.2,.6]){c.beginPath();c.ellipse(w*.5,h*.42,w*.27*Math.sqrt(1-k*k)*1.0,w*.27,0,0,7);c.stroke()}
        for(const k of [-.5,0,.5]){c.beginPath();c.moveTo(w*.5-w*.27*Math.sqrt(1-k*k),h*.42+w*.27*k);c.lineTo(w*.5+w*.27*Math.sqrt(1-k*k),h*.42+w*.27*k);c.stroke()}
        c.beginPath();c.arc(w*.5,h*.42,w*.31,Math.PI*.15,Math.PI*1.05);c.stroke();c.fillStyle=ink;c.fillRect(w*.48,h*.72,w*.04,h*.1);c.fillRect(w*.36,h*.82,w*.28,h*.03)},
      compass(c,w,h){c.translate(w/2,h*.48);for(let i=0;i<32;i++){const a=i/32*Math.PI*2,len=(i%8===0?.36:i%4===0?.26:i%2===0?.18:.12)*w;c.fillStyle=i%2?'#8a6a3a':ink;c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a-.06)*len*.25,Math.sin(a-.06)*len*.25);c.lineTo(Math.cos(a)*len,Math.sin(a)*len);c.lineTo(Math.cos(a+.06)*len*.25,Math.sin(a+.06)*len*.25);c.fill()}
        c.strokeStyle=ink;c.lineWidth=1.5;c.beginPath();c.arc(0,0,w*.38,0,7);c.stroke();c.setTransform(1,0,0,1,0,0)},
      leaf(c,w,h){c.fillStyle='#5a6a3a';c.beginPath();c.moveTo(w*.5,h*.15);c.quadraticCurveTo(w*.85,h*.4,w*.5,h*.8);c.quadraticCurveTo(w*.15,h*.4,w*.5,h*.15);c.fill();c.strokeStyle='#3a4a26';c.lineWidth=2;c.beginPath();c.moveTo(w*.5,h*.15);c.lineTo(w*.5,h*.88);c.stroke();
        for(let i=1;i<6;i++){const y=h*(.2+i*.1);c.beginPath();c.moveTo(w*.5,y+h*.04);c.lineTo(w*(.5-.06*Math.sin(i)),y-h*.02);c.moveTo(w*.5,y+h*.04);c.lineTo(w*(.5+.06*Math.sin(i)),y-h*.02);c.stroke()}
        c.fillStyle='#d8ccb0';c.fillRect(w*.3,h*.86,w*.4,h*.06)},
      thistle(c,w,h){c.strokeStyle='#4a5a32';c.lineWidth=3;c.beginPath();c.moveTo(w*.5,h*.85);c.lineTo(w*.5,h*.45);c.stroke();c.fillStyle='#4a5a32';c.beginPath();c.ellipse(w*.5,h*.47,w*.12,h*.08,0,0,7);c.fill();
        c.strokeStyle='#7a4a8a';c.lineWidth=2;for(let i=0;i<13;i++){const a=Math.PI*(1.1+i/12*.8);c.beginPath();c.moveTo(w*.5,h*.42);c.lineTo(w*.5+Math.cos(a)*w*.16,h*.42+Math.sin(a)*h*.16);c.stroke()}
        c.fillStyle='#4a5a32';for(const s of [-1,1]){c.beginPath();c.moveTo(w*.5,h*.7);c.quadraticCurveTo(w*(.5+s*.2),h*.62,w*(.5+s*.28),h*.52);c.quadraticCurveTo(w*(.5+s*.16),h*.68,w*.5,h*.74);c.fill()}},
      profile(c,w,h){c.fillStyle='#e8dcc0';c.beginPath();c.ellipse(w*.5,h*.45,w*.32,h*.34,0,0,7);c.fill();c.fillStyle=ink;c.beginPath();c.moveTo(w*.42,h*.78);c.quadraticCurveTo(w*.36,h*.6,w*.44,h*.52);c.lineTo(w*.4,h*.47);c.lineTo(w*.45,h*.44);
        c.quadraticCurveTo(w*.42,h*.36,w*.47,h*.32);c.quadraticCurveTo(w*.48,h*.2,w*.6,h*.2);c.quadraticCurveTo(w*.72,h*.22,w*.7,h*.38);c.quadraticCurveTo(w*.66,h*.5,w*.62,h*.56);c.quadraticCurveTo(w*.66,h*.7,w*.7,h*.78);c.closePath();c.fill();
        c.fillStyle='#f4ecd8';c.beginPath();c.ellipse(w*.6,h*.22,w*.12,h*.05,-.2,0,7);c.fill()},
      key(c,w,h){c.strokeStyle='#2a2a2a';c.lineWidth=w*.04;c.beginPath();c.arc(w*.5,h*.25,w*.1,0,7);c.stroke();c.beginPath();c.moveTo(w*.5,h*.35);c.lineTo(w*.5,h*.82);c.stroke();c.lineWidth=w*.03;c.beginPath();c.moveTo(w*.5,h*.74);c.lineTo(w*.6,h*.74);c.moveTo(w*.5,h*.81);c.lineTo(w*.58,h*.81);c.stroke();
        c.fillStyle='#555';c.beginPath();c.arc(w*.5,h*.1,w*.03,0,7);c.fill()},
      needle(c,w,h){c.strokeStyle='#6a6a6a';c.lineWidth=w*.022;c.beginPath();c.moveTo(w*.28,h*.76);c.lineTo(w*.7,h*.22);c.stroke();c.strokeStyle='#ede2c8';c.lineWidth=w*.008;c.beginPath();c.moveTo(w*.665,h*.265);c.lineTo(w*.69,h*.233);c.stroke();
        c.strokeStyle='#7a3a22';c.lineWidth=2;c.beginPath();c.moveTo(w*.68,h*.25);c.bezierCurveTo(w*.95,h*.3,w*.7,h*.6,w*.5,h*.55);c.bezierCurveTo(w*.3,h*.5,w*.4,h*.8,w*.78,h*.78);c.stroke()},
      alembic(c,w,h){c.strokeStyle=ink;c.lineWidth=3;c.fillStyle='rgba(120,140,130,.35)';c.beginPath();c.arc(w*.38,h*.6,w*.17,-1.2,4.34);c.lineTo(w*.32,h*.38);c.arc(w*.38,h*.33,w*.09,2.6,.4);c.lineTo(w*.44,h*.47);c.fill();c.stroke();
        c.beginPath();c.moveTo(w*.46,h*.31);c.lineTo(w*.76,h*.56);c.lineTo(w*.73,h*.59);c.lineTo(w*.45,h*.37);c.stroke();c.beginPath();c.arc(w*.75,h*.67,w*.08,0,7);c.fill();c.stroke();c.fillStyle=ink;c.fillRect(w*.26,h*.79,w*.25,h*.02);c.fillRect(w*.67,h*.79,w*.17,h*.02)},
      ammonite(c,w,h){c.strokeStyle=ink;c.lineWidth=2.5;const at=(t,k)=>{const r=w*.036*Math.exp(t*.115)*k;return [w*.5+Math.cos(t)*r,h*.48+Math.sin(t)*r]};for(const k of [1,1.42]){c.beginPath();for(let t=0;t<18;t+=.1)c.lineTo(...at(t,k*.95));c.stroke()}
        c.lineWidth=1.3;for(let t=3;t<18;t+=.2){c.beginPath();c.moveTo(...at(t,.95));c.lineTo(...at(t+.12,1.35));c.stroke()}},
      strata(c,w,h){const cols=['#c9b68a','#a8895c','#d6c6a0','#8a7a62','#b89c78','#6f6456'];let y=h*.18;cols.forEach((col,i)=>{const t=h*(.08+(i*7%5)*.012);c.fillStyle=col;c.beginPath();c.moveTo(w*.16,y);for(let x=.16;x<=.84;x+=.04)c.lineTo(w*x,y+Math.sin(x*7+i*.4)*h*.012);c.lineTo(w*.84,y+t+2);c.lineTo(w*.16,y+t+2);c.fill();
          c.strokeStyle='rgba(42,29,18,.45)';c.lineWidth=1;for(let k=0;k<16;k++){const x=w*(.18+(k*37%64)/100),yy=y+t*(.25+(k*13%6)/10);c.beginPath();c.moveTo(x,yy);c.lineTo(x+(i%2?9:4),yy+(i%2?0:3));c.stroke()}y+=t});c.strokeStyle=ink;c.lineWidth=2;c.strokeRect(w*.16,h*.17,w*.68,y-h*.17)},
      dial(c,w,h){c.strokeStyle=ink;c.lineWidth=3;c.beginPath();c.arc(w*.5,h*.48,w*.32,0,7);c.stroke();c.lineWidth=1.2;c.beginPath();c.arc(w*.5,h*.48,w*.22,0,7);c.stroke();c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';c.font=`${Math.round(w*.065)}px Georgia`;
        ['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{const a=i/12*Math.PI*2-Math.PI/2;c.fillText(t,w*.5+Math.cos(a)*w*.27,h*.48+Math.sin(a)*w*.27)});c.lineWidth=4;c.beginPath();c.moveTo(w*.5,h*.48);c.lineTo(w*.4,h*.41);c.stroke();c.lineWidth=2.5;c.beginPath();c.moveTo(w*.5,h*.48);c.lineTo(w*.56,h*.33);c.stroke();c.textBaseline='alphabetic'},
      wheel(c,w,h){c.fillStyle='#a8883e';c.beginPath();for(let i=0;i<64;i++){const a=i/64*Math.PI*2,r=w*(i%4<2?.34:.29);c.lineTo(w*.5+Math.cos(a)*r,h*.48+Math.sin(a)*r)}c.closePath();c.arc(w*.5,h*.48,w*.22,0,Math.PI*2,true);c.fill();
        c.strokeStyle='#8a6c2c';c.lineWidth=w*.03;for(let i=0;i<5;i++){const a=i/5*Math.PI*2;c.beginPath();c.moveTo(w*.5,h*.48);c.lineTo(w*.5+Math.cos(a)*w*.24,h*.48+Math.sin(a)*w*.24);c.stroke()}c.fillStyle='#6a5220';c.beginPath();c.arc(w*.5,h*.48,w*.05,0,7);c.fill()},
      pepper(c,w,h){c.strokeStyle='#4a5a32';c.lineWidth=3;c.beginPath();c.moveTo(w*.3,h*.86);c.bezierCurveTo(w*.6,h*.7,w*.3,h*.4,w*.58,h*.14);c.stroke();c.fillStyle='#5f7040';for(const [x,y,a] of [[.33,.3,-.6],[.66,.34,.7],[.28,.62,-.3]]){c.save();c.translate(w*x,h*y);c.rotate(a);c.beginPath();c.moveTo(0,-h*.12);c.quadraticCurveTo(w*.13,0,0,h*.1);c.quadraticCurveTo(-w*.13,0,0,-h*.12);c.fill();c.restore()}
        for(let i=0;i<26;i++){c.fillStyle=i%5?'#6a2f1c':'#3a2016';c.beginPath();c.arc(w*(.58+(i%2)*.045+Math.sin(i)*.006),h*(.5+i*.0125),w*.022,0,7);c.fill()}},
      anchor(c,w,h){c.strokeStyle=ink;c.lineWidth=w*.03;c.beginPath();c.arc(w*.5,h*.2,w*.055,0,7);c.stroke();c.beginPath();c.moveTo(w*.5,h*.25);c.lineTo(w*.5,h*.78);c.moveTo(w*.34,h*.32);c.lineTo(w*.66,h*.32);c.stroke();c.beginPath();c.arc(w*.5,h*.54,w*.29,.35,Math.PI-.35);c.stroke();
        c.fillStyle=ink;for(const s of [-1,1]){c.beginPath();c.moveTo(w*(.5+s*.32),h*.56);c.lineTo(w*(.5+s*.2),h*.63);c.lineTo(w*(.5+s*.32),h*.68);c.fill()}},
      fern(c,w,h){c.strokeStyle='#40583a';c.lineCap='round';for(let i=0;i<22;i++){const t=i/22,x=w*(.36+t*.24+Math.sin(t*2.4)*.05),y=h*(.86-t*.7),l=w*.27*(1-t)*(.35+Math.min(1,t*5)*.65)+4;c.lineWidth=3.4*(1-t)+1.2;for(const s of [-1,1]){c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+s*l*.6,y-h*.03,x+s*l,y-h*.012);c.stroke()}}
        c.lineWidth=2.4;c.beginPath();for(let t=0;t<=1;t+=.05)c.lineTo(w*(.36+t*.24+Math.sin(t*2.4)*.05),h*(.86-t*.7));c.stroke();c.lineCap='butt'},
      top(c,w,h){c.save();c.translate(w*.5,h*.52);c.rotate(.22);for(const [y,r,col] of [[-.16,.13,'#8a4a34'],[-.1,.24,'#b08a4a'],[-.03,.28,'#4a5a62'],[.05,.22,'#8a4a34'],[.12,.13,'#b08a4a']]){c.fillStyle=col;c.beginPath();c.ellipse(0,h*y,w*r,h*.055,0,0,7);c.fill()}c.strokeStyle=ink;c.lineWidth=5;c.beginPath();c.moveTo(0,-h*.32);c.lineTo(0,-h*.19);c.moveTo(0,h*.16);c.lineTo(0,h*.25);c.stroke();c.restore()},
      lens(c,w,h){c.fillStyle='rgba(150,170,170,.35)';c.beginPath();c.arc(w*.45,h*.38,w*.23,0,7);c.fill();c.strokeStyle='#8a6c2c';c.lineWidth=w*.03;c.stroke();c.strokeStyle='#3a2416';c.lineWidth=w*.055;c.beginPath();c.moveTo(w*.6,h*.53);c.lineTo(w*.8,h*.76);c.stroke();c.strokeStyle='rgba(255,255,255,.6)';c.lineWidth=3;c.beginPath();c.arc(w*.45,h*.38,w*.17,3.5,4.5);c.stroke()},
      question(c,w,h){c.fillStyle=ink;c.textAlign='center';c.font=`${Math.round(h*.6)}px Georgia`;c.fillText('?',w*.5,h*.7)},
      inkedOut(c,w,h){c.fillStyle=ink;for(let i=0;i<13;i++){const y=h*(.17+i*.05);if([2,3,6,7,8,11].includes(i)){c.fillRect(w*.18,y-h*.012,w*(.64-(i%3)*.08),h*.03)}else{c.globalAlpha=.55;for(let x=.18;x<.8;){const l=.03+((i*7+x*100)%5)*.012;c.fillRect(w*x,y,w*l,2);x+=l+.018}c.globalAlpha=1}}},
      reel(c,w,h){c.fillStyle='#4a4a48';c.beginPath();c.arc(w*.47,h*.44,w*.3,0,7);for(let i=0;i<5;i++){const a=i/5*Math.PI*2-Math.PI/2,x=w*.47+Math.cos(a)*w*.17,y=h*.44+Math.sin(a)*w*.17;c.moveTo(x+w*.07,y);c.arc(x,y,w*.07,0,Math.PI*2,true)}c.fill();c.fillStyle='#ede2c8';c.beginPath();c.arc(w*.47,h*.44,w*.025,0,7);c.fill();
        c.strokeStyle='#2a1d12';c.lineWidth=w*.05;c.beginPath();c.moveTo(w*.76,h*.46);c.quadraticCurveTo(w*.8,h*.76,w*.34,h*.8);c.stroke();c.strokeStyle='#ede2c8';c.setLineDash([3,5]);c.lineWidth=2.5;c.stroke();c.setLineDash([])},
      sphere(c,w,h){const g=c.createRadialGradient(w*.42,h*.34,4,w*.5,h*.44,w*.32);g.addColorStop(0,'#f0e6cc');g.addColorStop(1,'#7a6c54');c.fillStyle=g;c.beginPath();c.arc(w*.5,h*.45,w*.29,0,7);c.fill();c.fillStyle='#a89a7e';for(const [y,r] of [[.5,.36],[.58,.41],[.67,.46]]){c.beginPath();c.moveTo(w*(.5-r),h*(y+.09));c.lineTo(w*(.5-r+.02),h*y);c.quadraticCurveTo(w*.5,h*(y+.1),w*(.5+r-.02),h*y);c.lineTo(w*(.5+r),h*(y+.09));c.fill()}
        c.fillStyle='#33402c';for(const r of [.35,.4])for(const s of [-1,1])for(let k=0;k<4;k++){c.beginPath();c.ellipse(w*(.5+s*(r-k*.035)),h*(r===.35?.51:.59),w*.008,h*.022,0,0,7);c.fill()}},
      paws(c,w,h){c.fillStyle=ink;const paw=(x,y,s,a)=>{c.save();c.translate(w*x,h*y);c.rotate(a);c.beginPath();c.ellipse(0,0,w*.05*s,w*.042*s,0,0,7);c.fill();for(const [dx,dy] of [[-.05,-.045],[-.018,-.07],[.018,-.07],[.05,-.045]]){c.beginPath();c.ellipse(w*dx*s,w*dy*s,w*.016*s,w*.022*s,0,0,7);c.fill()}c.restore()};
        for(const [x,y] of [[.34,.8],[.48,.66],[.36,.51],[.5,.37],[.4,.22]])paw(x,y,1.1,.1);for(const [x,y] of [[.7,.25],[.78,.36],[.68,.47],[.76,.58],[.67,.7]])paw(x,y,.6,Math.PI-.1)},
      yarn(c,w,h){c.fillStyle='#8a4a34';c.beginPath();c.arc(w*.48,h*.5,w*.25,0,7);c.fill();c.strokeStyle='#b0705a';c.lineWidth=2;c.save();c.beginPath();c.arc(w*.48,h*.5,w*.25,0,7);c.clip();for(const a of [.3,1.3,2.3])for(let k=-4;k<5;k++){c.save();c.translate(w*.48,h*.5);c.rotate(a);c.beginPath();c.ellipse(0,0,w*.27,Math.abs(k)*w*.055+2,0,k<0?0:Math.PI,k<0?Math.PI:Math.PI*2);c.stroke();c.restore()}c.restore();
        c.strokeStyle='#8a4a34';c.lineWidth=3;c.beginPath();c.moveTo(w*.6,h*.67);c.bezierCurveTo(w*.95,h*.75,w*.5,h*.84,w*.86,h*.84);c.stroke()},
      helmet(c,w,h){c.fillStyle='#7d7f7c';c.beginPath();c.moveTo(w*.24,h*.64);c.quadraticCurveTo(w*.18,h*.2,w*.52,h*.18);c.quadraticCurveTo(w*.84,h*.22,w*.78,h*.5);c.lineTo(w*.7,h*.72);c.lineTo(w*.3,h*.76);c.closePath();c.fill();c.strokeStyle=ink;c.lineWidth=2.5;c.stroke();c.fillStyle='#15120e';c.fillRect(w*.46,h*.41,w*.33,h*.02);
        for(let i=0;i<9;i++){c.beginPath();c.arc(w*(.56+(i%3)*.055),h*(.52+Math.floor(i/3)*.04),w*.009,0,7);c.fill()}c.strokeStyle='rgba(255,255,255,.45)';c.beginPath();c.moveTo(w*.32,h*.34);c.quadraticCurveTo(w*.4,h*.24,w*.54,h*.23);c.stroke();c.strokeStyle='#7a2f22';c.lineWidth=w*.05;c.lineCap='round';c.beginPath();c.moveTo(w*.48,h*.17);c.quadraticCurveTo(w*.2,h*.08,w*.14,h*.42);c.stroke();c.lineCap='butt'},
      hooks(c,w,h){c.fillStyle='#5a3a22';c.fillRect(w*.05,h*.3,w*.9,h*.08);c.fillStyle='#b8943a';for(let i=0;i<5;i++){c.beginPath();c.arc(w*(.15+i*.175),h*.42,w*.025,0,7);c.fill()}
        c.fillStyle='#7a2a2a';c.beginPath();c.moveTo(w*.5,h*.42);c.lineTo(w*.44,h*.9);c.lineTo(w*.5,h*.88);c.lineTo(w*.56,h*.92);c.closePath();c.fill()},
      scroll(c,w,h){c.fillStyle='#d9c79a';c.fillRect(w*.26,h*.3,w*.48,h*.4);c.fillStyle='#8a6a3a';for(const y of [.3,.7]){c.beginPath();c.ellipse(w*.5,h*y,w*.25,h*.035,0,0,7);c.fill()}
        c.fillStyle='#5a3a1e';for(const y of [.3,.7]){c.fillRect(w*.2,h*y-2,w*.06,4);c.fillRect(w*.74,h*y-2,w*.06,4)}c.strokeStyle='rgba(60,40,20,.5)';c.lineWidth=1.5;
        for(let y=.36;y<.66;y+=.04){c.beginPath();c.moveTo(w*.3,h*y);c.lineTo(w*(.7-(y*7%1)*.08),h*y);c.stroke()}c.fillStyle='#b8432a';c.fillRect(w*.72,h*.7,w*.08,h*.09)},
      inscription(c,w,h){c.fillStyle='#cfc4ac';c.fillRect(w*.12,h*.25,w*.76,h*.5);c.strokeStyle='#8a7e66';c.lineWidth=3;c.strokeRect(w*.15,h*.28,w*.7,h*.44);c.fillStyle='#4a3e2c';c.textAlign='center';
        c.font=`bold ${Math.round(h*.05)}px Georgia`;c.fillText('ΒΙΒΛΙΟΘΗΚΗ',w/2,h*.4);c.fillText('ΚΕΛΣΟΥ',w/2,h*.47);c.font=`${Math.round(h*.045)}px Georgia`;c.fillText('TI · IVLIO · CELSO',w/2,h*.58);c.fillText('COS',w/2,h*.65)},
      column(c,w,h){c.fillStyle='#d8cdb6';c.fillRect(w*.38,h*.24,w*.24,h*.6);c.strokeStyle='rgba(90,80,60,.6)';c.lineWidth=2;for(let x=.41;x<.62;x+=.04){c.beginPath();c.moveTo(w*x,h*.25);c.lineTo(w*x,h*.83);c.stroke()}
        c.fillStyle='#c8bc9e';c.fillRect(w*.3,h*.84,w*.4,h*.05);c.fillRect(w*.32,h*.2,w*.36,h*.05);c.fillStyle='#7a8a52';for(const s of [-1,0,1]){c.beginPath();c.ellipse(w*(.5+s*.11),h*.19,w*.07,h*.05,0,0,7);c.fill()}c.fillStyle='#c8bc9e';c.fillRect(w*.28,h*.12,w*.44,h*.04)},
      tag(c,w,h){c.fillStyle='#c8a878';c.beginPath();c.moveTo(w*.2,h*.25);c.lineTo(w*.7,h*.25);c.lineTo(w*.82,h*.4);c.lineTo(w*.82,h*.75);c.lineTo(w*.2,h*.75);c.closePath();c.fill();c.fillStyle='#f4ecd8';c.beginPath();c.arc(w*.72,h*.36,w*.03,0,7);c.fill();
        c.fillStyle=ink;c.font=`italic ${Math.round(h*.07)}px Georgia`;c.fillText('Found between',w*.26,h*.48);c.fillText('two shelves.',w*.26,h*.57);c.fillText('Owner unknown.',w*.26,h*.66)}
    };
    function printTexture(motif){return canvasTexture((c,w,h)=>{c.fillStyle='#ede2c8';c.fillRect(0,0,w,h);c.strokeStyle='#b8a47e';c.lineWidth=3;c.strokeRect(14,14,w-28,h-28);(MOTIFS[motif]||(()=>{}))(c,w,h)},256,320)}
    // A night view through a window: sky, stars and moon, with gardens, the sea in a storm, or roofs and chimneys.
    function viewTexture(kind,seed){return canvasTexture((c,w,h)=>{
      let s=seed*9301+49297;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,kind==='storm'?'#0b0f18':'#0c1530');sky.addColorStop(1,kind==='storm'?'#273040':'#2a3a5a');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#e8eef8';for(let i=0;i<(kind==='storm'?12:60);i++){c.globalAlpha=.4+rnd()*.6;c.fillRect(rnd()*w,rnd()*h*.6,1.5,1.5)}c.globalAlpha=1;
      const mx=w*(.25+rnd()*.5),my=h*(.18+rnd()*.12),glow=c.createRadialGradient(mx,my,4,mx,my,w*.25);glow.addColorStop(0,'rgba(240,240,220,.5)');glow.addColorStop(1,'rgba(240,240,220,0)');c.fillStyle=glow;c.fillRect(0,0,w,h);
      c.fillStyle='#f4f0dc';c.beginPath();c.arc(mx,my,w*.05,0,7);c.fill();
      if(kind==='storm'){c.fillStyle='rgba(30,36,48,.85)';for(let i=0;i<5;i++){c.beginPath();c.ellipse(rnd()*w,h*(.15+rnd()*.35),w*(.25+rnd()*.2),h*.06,0,0,7);c.fill()}
        c.fillStyle='#141a24';c.fillRect(0,h*.72,w,h*.28);c.strokeStyle='rgba(200,210,230,.35)';c.lineWidth=1.5;for(let i=0;i<14;i++){const x=rnd()*w,y=h*(.74+rnd()*.22);c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+12,y-4,x+26,y);c.stroke()}
        c.fillStyle='#0a0d12';c.fillRect(w*.78,h*.5,w*.05,h*.24);c.fillStyle='#f6d88a';c.fillRect(w*.785,h*.5,w*.04,h*.03)}
      else if(kind==='garden'){c.fillStyle='#0d1810';c.beginPath();c.moveTo(0,h);for(let x=0;x<=w;x+=w/12)c.lineTo(x,h*(.66+rnd()*.08));c.lineTo(w,h);c.fill();
        for(let i=0;i<4;i++){const x=rnd()*w,r=w*(.08+rnd()*.08);c.beginPath();c.arc(x,h*.66,r,Math.PI,0);c.fill()}c.fillStyle='#1c2a1c';c.fillRect(w*.45,h*.75,w*.1,h*.25)}
      else{c.fillStyle='#10131c';let x=0;while(x<w){const bw=w*(.12+rnd()*.12),bh=h*(.2+rnd()*.25);c.fillRect(x,h-bh,bw,bh);c.fillRect(x+bw*.6,h-bh-h*.06,bw*.12,h*.06);if(rnd()<.6){c.fillStyle='#f2c66a';c.fillRect(x+bw*.25,h-bh*.6,bw*.18,bh*.12);c.fillStyle='#10131c'}x+=bw}}
    },256,320)}
    function signTexture(title,sub){return canvasTexture((c,w,h)=>{c.fillStyle='#1d140d';c.fillRect(0,0,w,h);c.strokeStyle='#b8925a';c.lineWidth=5;c.strokeRect(6,6,w-12,h-12);c.fillStyle='#ecd8a4';c.textAlign='center';
      let size=30;c.font=`bold ${size}px Georgia`;while(c.measureText(title).width>w-30&&size>14){size-=2;c.font=`bold ${size}px Georgia`}c.fillText(title,w/2,46);c.font='italic 20px Georgia';c.fillStyle='#d7c08a';c.fillText(sub,w/2,80)},512,100)}
    // A row of spines for the stacks, drawn once per visit.
    function spinesTexture(){return canvasTexture((c,w,h)=>{c.fillStyle='#1a120c';c.fillRect(0,0,w,h);const cols=['#5a2a1e','#2a3a4a','#4a3a1a','#2a4a32','#6a5a3a','#3a2a3a','#7a3a22'];let s=7;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let row=0;row<4;row++){const y0=row*h/4;c.fillStyle='#3a2416';c.fillRect(0,y0+h/4-8,w,8);let x=4;while(x<w-6){const bw=8+rnd()*12,bh=h/4-18-rnd()*16;c.fillStyle=cols[Math.floor(rnd()*cols.length)];c.fillRect(x,y0+h/4-8-bh,bw,bh);c.fillStyle='rgba(220,190,120,.5)';c.fillRect(x+2,y0+h/4-8-bh+8,bw-4,2);x+=bw+1}}},512,512)}
    function pigeonTexture(){return canvasTexture((c,w,h)=>{c.fillStyle='#2a1d12';c.fillRect(0,0,w,h);let s=11;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let r=0;r<6;r++)for(let k=0;k<8;k++){const x=k*w/8,y=r*h/6;c.fillStyle='#0f0a06';c.fillRect(x+5,y+5,w/8-10,h/6-10);if(rnd()<.55){c.fillStyle=rnd()<.5?'#d8c8a0':'#c8a878';c.fillRect(x+10+rnd()*10,y+h/6-24-rnd()*14,w/8-26,14+rnd()*10)}if(rnd()<.35){c.fillStyle='#e8dcc0';c.fillRect(x+w/16,y+8,10,7)}}},512,384)}

    // The trail's paintings, one canvas the length of the passage: its first end (Walden) at the left of a wall and the top
    // of the floor and sky, its last (the Canadian Room) at the right and the bottom. Summer pines and fireflies, then
    // maples, butternuts and yellow birches turning, then spruce in the snow under the northern lights.
    const season=u=>u<.36?0:u<.7?1:2;
    function trailWallTexture(flip){return canvasTexture((c,w,h)=>{
      let s=flip?17:5;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const X=u=>flip?(1-u)*w:u*w;
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#070d1c');sky.addColorStop(1,'#1a2638');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#dfe6f2';for(let i=0;i<260;i++){c.globalAlpha=.3+rnd()*.6;c.fillRect(rnd()*w,rnd()*h*.45,1.4,1.4)}c.globalAlpha=1;
      // The northern lights, over the snow.
      for(let i=0;i<w;i+=3){const u=flip?1-i/w:i/w;if(u<.68)continue;const a=Math.min(1,(u-.68)/.15)*.45,y=h*(.12+.05*Math.sin(u*40)),g=c.createLinearGradient(0,y-h*.12,0,y+h*.04);
        g.addColorStop(0,'rgba(80,255,160,0)');g.addColorStop(.8,`rgba(80,255,160,${a})`);g.addColorStop(1,'rgba(80,255,160,0)');c.fillStyle=g;c.fillRect(i,y-h*.12,3,h*.16)}
      // The ground, by season.
      const ground=h*.84;for(let i=0;i<w;i+=2){const u=flip?1-i/w:i/w;c.fillStyle=['#161c12','#2e2414','#c9d2dc'][season(u)];c.fillRect(i,ground,2,h-ground)}
      // The trees, back to front.
      for(let k=0;k<150;k++){const u=rnd(),x=X(u),kind=season(u),tall=h*(.38+rnd()*.38),base=ground+rnd()*h*.06;
        if(kind===0){c.fillStyle=rnd()<.5?'#0c140e':'#101a12';c.fillRect(x-2,base-tall*.3,4,tall*.3);for(let t=0;t<4;t++){const y=base-tall*.25-t*tall*.18,r=tall*(.2-t*.035);c.beginPath();c.ellipse(x,y,r,r*.55,0,0,7);c.fill()}}
        else if(kind===1){const birch=rnd()<.35;c.fillStyle=birch?'#b8b2a0':'#20180f';c.fillRect(x-2.5,base-tall*.55,5,tall*.55);if(birch){c.fillStyle='#2a241c';for(let m=0;m<5;m++)c.fillRect(x-2.5,base-tall*.55+rnd()*tall*.5,5,1.5)}
          c.fillStyle=birch?'#a88a2a':['#7a3a18','#8a5a1a','#6a2a1a','#9a7a26'][Math.floor(rnd()*4)];for(let t=0;t<5;t++){c.beginPath();c.arc(x+(rnd()-.5)*tall*.3,base-tall*(.6+rnd()*.3),tall*(.1+rnd()*.08),0,7);c.fill()}}
        else{c.fillStyle='#0a1210';c.beginPath();c.moveTo(x,base-tall);c.lineTo(x-tall*.13,base);c.lineTo(x+tall*.13,base);c.fill();c.strokeStyle='rgba(225,232,240,.55)';c.lineWidth=1.5;
          for(let t=1;t<6;t++){const y=base-tall+t*tall/6,r=tall*.13*t/6;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.3,y-2);c.moveTo(x+r,y);c.lineTo(x+r*.3,y-2);c.stroke()}}}
      // Fireflies low in the summer grass, and leaves coming down in the autumn.
      for(let k=0;k<70;k++){const u=rnd()*.36;c.fillStyle='rgba(216,240,122,.8)';c.beginPath();c.arc(X(u),ground-rnd()*h*.25,1.6,0,7);c.fill()}
      for(let k=0;k<90;k++){const u=.36+rnd()*.34;c.fillStyle=['#b8661e','#c8a030','#8a2a18'][k%3];c.fillRect(X(u),h*(.3+rnd()*.6),3,2)}
    },1536,256)}
    function trailFloorTexture(){return canvasTexture((c,w,h)=>{
      let s=3;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};
      for(let y=0;y<h;y+=2){c.fillStyle=['#3a3122','#3a2a18','#d4dbe2'][season(y/h)];c.fillRect(0,y,w,2)}
      for(let k=0;k<900;k++){const y=rnd()*h,x=rnd()*w,kind=season(y/h);
        if(kind===0){c.strokeStyle='rgba(20,16,10,.7)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+(rnd()-.5)*8,y+(rnd()-.5)*8);c.stroke()}
        else if(kind===1){c.fillStyle=['#a8561a','#c09028','#7a2416','#5a3a1a'][k%4];c.beginPath();c.ellipse(x,y,3+rnd()*2,2,rnd()*3,0,7);c.fill()}
        else{c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x,y,1.5,1.5)}}
      // Somebody's boot-prints in the snow, coming from the woods.
      c.fillStyle='rgba(120,134,150,.55)';for(let y=h*.72;y<h;y+=22){const x=w/2+((y/22)%2<1?-9:9);c.beginPath();c.ellipse(x,y,4,8,0,0,7);c.fill()}
    },256,1024)}
    // The way north, one canvas the length of the passage: spruce in the snow by the Canadian Room, thinning to the
    // tundra past the treeline, then the frozen sea, pressure ridges and a ship held fast by the Arctic Room; the aurora
    // over all of it.
    const zone=u=>u<.38?0:u<.7?1:2;
    function northWallTexture(flip){return canvasTexture((c,w,h)=>{
      let s=flip?23:29;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const X=u=>flip?(1-u)*w:u*w;
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#050a16');sky.addColorStop(1,'#162434');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#dfe6f2';for(let i=0;i<300;i++){c.globalAlpha=.3+rnd()*.6;c.fillRect(rnd()*w,rnd()*h*.45,1.4,1.4)}c.globalAlpha=1;
      for(let i=0;i<w;i+=3){const u=flip?1-i/w:i/w,a=.25+.25*Math.sin(u*9),y=h*(.12+.06*Math.sin(u*31)),g=c.createLinearGradient(0,y-h*.14,0,y+h*.05);
        g.addColorStop(0,'rgba(80,255,160,0)');g.addColorStop(.8,`rgba(80,255,160,${a})`);g.addColorStop(1,'rgba(80,255,160,0)');c.fillStyle=g;c.fillRect(i,y-h*.14,3,h*.19)}
      const ground=h*.8;for(let i=0;i<w;i+=2){const u=flip?1-i/w:i/w;c.fillStyle=['#c6d0da','#b9c4cc','#a9bccb'][zone(u)];c.fillRect(i,ground,2,h-ground)}
      // The low hills of the tundra on the skyline, and the sea's pressure ridges further on.
      c.fillStyle='#8e9daa';for(let i=0;i<w;i+=2){const u=flip?1-i/w:i/w;if(zone(u)!==1)continue;c.fillRect(i,ground-h*(.04+.03*Math.sin(u*40)),2,h*(.04+.03*Math.sin(u*40)))}
      for(let k=0;k<40;k++){const u=.7+rnd()*.3,x=X(u),y=ground+rnd()*h*.12;c.fillStyle='#d5e0ea';c.beginPath();c.moveTo(x-14,y);c.lineTo(x-2,y-10-rnd()*10);c.lineTo(x+12,y);c.fill()}
      // Spruce in the snow, fewer and smaller towards the treeline.
      for(let k=0;k<170;k++){const u=rnd()*.62,x=X(u),thin=Math.max(0,(u-.3)/.32);if(rnd()<thin)continue;const tall=h*(.3+rnd()*.35)*(1-thin*.7),base=ground+rnd()*h*.05;
        c.fillStyle='#0a1210';c.beginPath();c.moveTo(x,base-tall);c.lineTo(x-tall*.13,base);c.lineTo(x+tall*.13,base);c.fill();c.strokeStyle='rgba(225,232,240,.55)';c.lineWidth=1.5;
        for(let t=1;t<6;t++){const y=base-tall+t*tall/6,r=tall*.13*t/6;c.beginPath();c.moveTo(x-r,y);c.lineTo(x-r*.3,y-2);c.moveTo(x+r,y);c.lineTo(x+r*.3,y-2);c.stroke()}}
      // Far out on the ice, a ship held fast and housed over for the winter, a light at her stern.
      const sx=X(.9),sy=ground+h*.02;c.fillStyle='#121417';c.beginPath();c.moveTo(sx-60,sy);c.lineTo(sx+60,sy);c.lineTo(sx+70,sy-14);c.lineTo(sx-70,sy-16);c.closePath();c.fill();
      c.fillStyle='#d8d2c0';c.beginPath();c.moveTo(sx-60,sy-15);c.lineTo(sx,sy-38);c.lineTo(sx+60,sy-14);c.closePath();c.fill();
      c.strokeStyle='#e8eef2';c.lineWidth=2;for(const mx of [-34,0,30]){c.beginPath();c.moveTo(sx+mx,sy-34);c.lineTo(sx+mx,sy-110);c.stroke()}
      c.fillStyle='rgba(255,210,140,.9)';c.fillRect(sx+(flip?-52:46),sy-10,5,4);
    },1536,256)}
    function northFloorTexture(){return canvasTexture((c,w,h)=>{
      let s=5;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};c.fillStyle='#d4dbe2';c.fillRect(0,0,w,h);
      for(let k=0;k<1200;k++){c.fillStyle=`rgba(${rnd()<.5?'255,255,255':'150,165,180'},.5)`;c.fillRect(rnd()*w,rnd()*h,1.5,1.5)}
      // A sledge's runners and the dogs' trail between them, all the way north.
      c.strokeStyle='rgba(110,125,140,.6)';c.lineWidth=3;for(const x of [w*.38,w*.62]){c.beginPath();c.moveTo(x,0);for(let y=0;y<=h;y+=32)c.lineTo(x+Math.sin(y*.02)*6,y);c.stroke()}
      c.fillStyle='rgba(110,125,140,.5)';for(let y=8;y<h;y+=18){c.beginPath();c.arc(w/2+((y/18)%2<1?-5:5)+Math.sin(y*.02)*6,y,2.5,0,7);c.fill()}
    },256,1024)}
    // The two paths to the polonyna: `high`, from the snow about the painting's mountain down to the summer pasture, bare
    // ridges beyond; `wood`, from the birches and oaks of Volyn in spring up into the spruces. Moonlight, no aurora.
    function pathWallTexture(flip,kind){return canvasTexture((c,w,h)=>{
      let s=flip?31:37;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};const X=u=>flip?(1-u)*w:u*w,high=kind==='high',ground=h*.83;
      const sky=c.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#0a1122');sky.addColorStop(1,'#33415a');c.fillStyle=sky;c.fillRect(0,0,w,h);
      c.fillStyle='#e6ebf4';for(let i=0;i<240;i++){c.globalAlpha=.3+rnd()*.6;c.fillRect(rnd()*w,rnd()*h*.5,1.3,1.3)}c.globalAlpha=1;
      if(flip){const mx=X(.45),my=h*.2,g=c.createRadialGradient(mx,my,3,mx,my,70);g.addColorStop(0,'rgba(240,238,220,.55)');g.addColorStop(1,'rgba(240,238,220,0)');c.fillStyle=g;c.fillRect(mx-70,0,140,h*.6);c.fillStyle='#efead2';c.beginPath();c.arc(mx,my,11,0,7);c.fill()}
      // Ridge behind ridge, mist lying between them, snow on the nearer end of the high path's.
      for(let k=0;k<4;k++){const col=['#2c3a52','#26334a','#1f2b3c','#182230'][k],base=h*(.5+k*.09);for(let i=0;i<w;i+=2){const u=flip?1-i/w:i/w,y=base-h*(.11-k*.02)*(Math.sin(u*(9+k*4)+k*2)+.5*Math.sin(u*(23+k*7)+k)+.25*Math.sin(u*61+k*3)),snow=high&&u<.45&&k<3;
          c.fillStyle=col;c.fillRect(i,y,2,ground-y+2);if(snow){const deep=20+7*Math.sin(u*47+k)+4*Math.sin(u*113+k*2);c.fillStyle='#9fb0c6';for(let q=0;q<deep;q+=2){c.globalAlpha=(1-u/.45)*.42*(1-q/deep);c.fillRect(i,y+q,2,2)}c.globalAlpha=1}}
        const mist=c.createLinearGradient(0,base,0,base+h*.12);mist.addColorStop(0,'rgba(160,178,200,0)');mist.addColorStop(1,'rgba(160,178,200,.16)');c.fillStyle=mist;c.fillRect(0,base,w,h*.12)}
      for(let i=0;i<w;i+=2){const u=flip?1-i/w:i/w,t=high?Math.max(0,1-u/.4):0,m=(a,b)=>Math.round(a+(b-a)*t);c.fillStyle=`rgb(${m(34,176)},${m(44,188)},${m(30,202)})`;c.fillRect(i,ground+Math.sin(u*50)*1.5,2,h-ground+3)}
      const n=high?46:120;for(let k=0;k<n;k++){const u=rnd(),x=X(u),spruce=high||rnd()<u*1.3,tall=h*(high?.16+rnd()*.24:.36+rnd()*.36),base=ground+rnd()*h*.07;
        if(spruce){c.fillStyle=rnd()<.5?'#0c1512':'#101b16';for(let t=0;t<6;t++){const y=base-tall+t*tall/6.6,r=tall*(.05+t*.028);c.beginPath();c.moveTo(x,y-tall*.05);c.lineTo(x-r,y+tall*.17);c.lineTo(x+r,y+tall*.17);c.fill()}
          if(high&&u<.4){c.fillStyle='rgba(200,212,226,.5)';for(let t=1;t<6;t++)c.fillRect(x-tall*(.03+t*.018),base-tall+t*tall/6.6+tall*.12,tall*(.06+t*.036),1.5)}}
        else{const birch=rnd()<.45;c.strokeStyle=birch?'#77766c':'#1d1812';c.lineWidth=birch?3.2:6;c.beginPath();c.moveTo(x,base);c.quadraticCurveTo(x+(rnd()-.5)*10,base-tall*.5,x+(rnd()-.5)*14,base-tall);c.stroke();
          c.strokeStyle=birch?'rgba(58,56,50,.8)':'#1d1812';c.lineWidth=1.1;for(let b=0;b<7;b++){const y=base-tall*(.4+b*.09),d=rnd()<.5?-1:1;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+d*tall*.1,y-tall*.08,x+d*tall*.2,y-tall*(birch?-.02:.12));c.stroke()}
          c.fillStyle='rgba(120,146,84,.55)';for(let b=0;b<40;b++)c.fillRect(x+(rnd()-.5)*tall*.46,base-tall*(.42+rnd()*.62),2.4,2)}}
      // Squills in the wood; tufts and stones on the hill.
      for(let k=0;k<130;k++){const u=rnd(),y=ground+rnd()*(h-ground);c.fillStyle=high?(k%3?'rgba(70,86,56,.8)':'rgba(120,122,120,.6)'):u<.55&&k%2?'#5a6aa8':'rgba(80,104,60,.8)';c.fillRect(X(u),y,high?3:2,high?2:3)}
    },1536,256)}
    function pathFloorTexture(kind){return canvasTexture((c,w,h)=>{
      let s=41;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647},high=kind==='high';
      for(let y=0;y<h;y+=2){const t=high?Math.max(0,1-y/h/.35):0,m=(a,b)=>Math.round(a+(b-a)*t);c.fillStyle=high?`rgb(${m(58,186)},${m(62,196)},${m(44,208)})`:'#3b3424';c.fillRect(0,y,w,2)}
      // A worn track down the middle.
      c.fillStyle=high?'rgba(112,100,82,.55)':'rgba(92,76,52,.6)';for(let y=0;y<h;y+=2){const x=w/2+Math.sin(y*.012)*14,r=w*.2+Math.sin(y*.05)*5;c.fillRect(x-r,y,r*2,2)}
      for(let k=0;k<1100;k++){const x=rnd()*w,y=rnd()*h;c.fillStyle=['rgba(84,96,60,.7)','rgba(40,36,26,.6)','rgba(150,144,130,.45)',high?'rgba(108,116,78,.6)':'rgba(150,120,70,.6)'][k%4];c.beginPath();c.ellipse(x,y,1.5+rnd()*2.4,1.2,rnd()*3,0,7);c.fill()}
    },256,1024)}
    function clearSkyTexture(){return canvasTexture((c,w,h)=>{let s=43;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};c.fillStyle='#090f1e';c.fillRect(0,0,w,h);c.fillStyle='#e6ecf6';for(let i=0;i<560;i++){c.globalAlpha=.25+rnd()*.7;c.fillRect(rnd()*w,rnd()*h,1.3,1.3)}},256,1024)}
    function skyTexture(){return canvasTexture((c,w,h)=>{let s=9;const rnd=()=>{s=(s*16807)%2147483647;return s/2147483647};c.fillStyle='#060b18';c.fillRect(0,0,w,h);
      c.fillStyle='#e6ecf6';for(let i=0;i<500;i++){c.globalAlpha=.25+rnd()*.7;c.fillRect(rnd()*w,rnd()*h,1.3,1.3)}c.globalAlpha=1;
      const g=c.createLinearGradient(0,h*.7,0,h);g.addColorStop(0,'rgba(80,255,160,0)');g.addColorStop(1,'rgba(80,255,160,.35)');c.fillStyle=g;c.fillRect(0,h*.7,w,h*.3)},256,1024)}
    function boardTexture(head,sub){return canvasTexture((c,w,h)=>{c.fillStyle='#5a4228';c.fillRect(0,0,w,h);c.fillStyle='rgba(30,20,10,.35)';for(let y=6;y<h;y+=9)c.fillRect(0,y,w,1);
      c.fillStyle='#ecdcb4';c.textAlign='center';let size=46;c.font=`bold ${size}px Georgia`;while(c.measureText(head).width>w-24&&size>18){size-=2;c.font=`bold ${size}px Georgia`}c.fillText(head,w/2,h*.5);
      c.font='italic 24px Georgia';c.fillStyle='#dcc896';c.fillText(sub,w/2,h*.82)},512,128)}

    // A texture repeated along a wall, so its pattern keeps its size however long the wall.
    function tiled(texture,x,y){texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(x,y);texture.needsUpdate=true;return texture}

    // ---------- building a passage ----------
    function build(p){
      if(built.has(p.key))return built.get(p.key);
      const index=PASSAGES.indexOf(p),o=origin(index),root=new THREE.Group();root.name='passage-'+p.key;root.position.set(o.x,0,o.z);
      const owned=[],ours=[],blockers=[],own=thing=>{owned.push(thing);return thing};
      const add=(geometry,material,x,y,z,parent=root)=>{const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m};
      const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
      const mark=(object,data)=>{object.userData=data;interactables.push(object);ours.push(object);return object};
      const {width:W,length:L}=p,top=Math.max(floorY(p,0),floorY(p,L)),H=4.1,ceiling=top+H;
      const wall=own(new THREE.MeshStandardMaterial({color:p.walls,roughness:.92,map:p.stone?MAT.stone?.map||null:null})),trim=MAT.darkWood,floorMat=p.iron?own(new THREE.MeshStandardMaterial({color:0x2c2f31,roughness:.5,metalness:.6})):MAT.wood;
      const trail=p.kind==='trail';
      // Walls, ceiling and the far ends (the doors stand against them, and their portals paint the way through).
      box(.2,ceiling+.2,L,wall,-W/2-.1,ceiling/2,L/2);box(.2,ceiling+.2,L,wall,W/2+.1,ceiling/2,L/2);
      box(W+.4,ceiling+.2,.2,wall,0,ceiling/2,-.1);box(W+.4,ceiling+.2,.2,wall,0,ceiling/2,L+.1);
      box(W+.4,.2,L+.4,trail?wall:MAT.darkWood,0,ceiling+.1,L/2);
      // The floor: level, or two landings and a flight of steps between them.
      if(p.kind==='stair'){
        const y0=floorY(p,0),y1=floorY(p,L),run=L-2*LANDING,n=Math.max(2,Math.round(Math.abs(y1-y0)/.18)),tread=run/n;
        box(W,.3+y0,LANDING,floorMat,0,(y0-.3)/2,LANDING/2);box(W,.3+y1,LANDING,floorMat,0,(y1-.3)/2,L-LANDING/2);
        const steps=new THREE.InstancedMesh(own(new THREE.BoxGeometry(W,1,tread)),floorMat,n),m=new THREE.Matrix4(),q=new THREE.Quaternion(),v=new THREE.Vector3(),s=new THREE.Vector3();
        for(let i=0;i<n;i++){const h=y0+(y1-y0)*(i+(y1>y0?1:0))/n+.001;v.set(0,(h-.3)/2,LANDING+tread*(i+.5));s.set(1,h+.3,1);m.compose(v,q,s);steps.setMatrixAt(i,m)}
        steps.instanceMatrix.needsUpdate=true;own(steps);root.add(steps);
        // A runner up the middle of the flight and over the landings, on the stairs that have one.
        if(p.runner!=null){const cloth=own(new THREE.MeshStandardMaterial({color:p.runner,roughness:1})),up=y1>y0,pad=new THREE.InstancedMesh(own(new THREE.BoxGeometry(W*.55,.012,tread)),cloth,n),face=new THREE.InstancedMesh(own(new THREE.BoxGeometry(W*.55,Math.abs(y1-y0)/n,.012)),cloth,n);s.set(1,1,1);
          for(let i=0;i<n;i++){const h=y0+(y1-y0)*(i+(up?1:0))/n+.007;v.set(0,h,LANDING+tread*(i+.5));m.compose(v,q,s);pad.setMatrixAt(i,m);v.set(0,h-Math.abs(y1-y0)/n/2,LANDING+tread*(i+(up?0:1))+(up?-.005:.005));m.compose(v,q,s);face.setMatrixAt(i,m)}
          for(const o of [pad,face]){o.instanceMatrix.needsUpdate=true;own(o);root.add(o)}
          for(const [y,z] of [[y0,LANDING/2],[y1,L-LANDING/2]]){const flat=add(own(new THREE.PlaneGeometry(W*.55,LANDING)),cloth,0,y+.012,z);flat.rotation.x=-Math.PI/2}}
        // A handrail on each side, following the flight.
        const slope=Math.atan2(y1-y0,run),rail=Math.hypot(run,y1-y0);
        for(const sx of [-1,1]){const r=box(.07,.07,rail,p.iron?MAT.black||trim:trim,sx*(W/2-.08),(y0+y1)/2+.95,L/2);r.rotation.x=-slope}
        if(p.stacks){// Shelves of books on both walls, climbing with the stair.
          const tall=top+3.4,map=own(tiled(spinesTexture(),(L-1.2)/3,tall/2.6)),spines=own(new THREE.MeshStandardMaterial({map,roughness:.85}));
          for(const sx of [-1,1]){const shelf=add(own(new THREE.PlaneGeometry(L-1.2,tall)),spines,sx*(W/2-.01),tall/2,L/2);shelf.rotation.y=-sx*Math.PI/2}}
      }else if(trail){
        // The trail: the woods painted on both walls, the night sky overhead, and the path underfoot, all faintly lit
        // from within as moonlight would; lanterns on posts down the way, mileposts, and something left on one of them.
        box(W,.3,L,wall,0,-.15,L/2);
        const lit=map=>own(new THREE.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.32,roughness:.95}));
        const north=p.paint==='north',path=p.paint==='high'||p.paint==='wood',floor=add(own(new THREE.PlaneGeometry(W,L)),lit(own(path?pathFloorTexture(p.paint):north?northFloorTexture():trailFloorTexture())),0,.012,L/2);floor.rotation.x=-Math.PI/2;
        const sky=add(own(new THREE.PlaneGeometry(W,L)),lit(own(path?clearSkyTexture():skyTexture())),0,ceiling-.01,L/2);sky.rotation.x=Math.PI/2;
        for(const sx of [-1,1]){const painted=add(own(new THREE.PlaneGeometry(L,ceiling)),lit(own(path?pathWallTexture(sx<0,p.paint):north?northWallTexture(sx<0):trailWallTexture(sx<0))),sx*(W/2-.01),ceiling/2,L/2);painted.rotation.y=-sx*Math.PI/2}
        const post=(x,z,h)=>{box(.1,h,.1,trim,x,h/2,z);blockers.push({minX:x-.12,maxX:x+.12,minZ:z-.12,maxZ:z+.12})};
        const flame=own(new THREE.MeshStandardMaterial({color:0xffe0a8,emissive:0xffb35c,emissiveIntensity:1.8})),flameGeo=own(new THREE.SphereGeometry(.06,8,6)),lantern=own(new THREE.BoxGeometry(.18,.24,.18));
        const glass=own(new THREE.MeshStandardMaterial({color:0x3a2a14,emissive:0xffa040,emissiveIntensity:.5,transparent:true,opacity:.6}));
        for(let z=2.5,i=0;z<L-1.5;z+=4.5,i++){const x=(i%2?1:-1)*(W/2-.3);post(x,z,1.7);add(lantern,glass,x,1.82,z);add(flameGeo,flame,x,1.82,z)}
        const boardGeo=own(new THREE.PlaneGeometry(.92,.24));
        for(const m of p.posts||[]){const x=m.side*(W/2-.32),inward=-m.side*Math.PI/2;post(x,m.at,m.hat?1.55:2.1);
          if(m.hat){// The hat, on top of its post: a shallow crown and a wide brim, pale straw.
            const straw=own(new THREE.MeshStandardMaterial({color:0xd8c48a,roughness:.9})),brim=box(.46,.02,.46,straw,x,1.58,m.at),crown=add(own(new THREE.SphereGeometry(.13,10,6,0,Math.PI*2,0,Math.PI/2)),straw,x,1.58,m.at);crown.scale.y=.8;
            for(const part of [brim,crown])mark(part,{type:'passage-card',title:m.title,author:m.text,action:'LOOK'})}
          else{const board=box(.05,.3,1,trim,x-m.side*.065,1.9,m.at),face=add(boardGeo,own(new THREE.MeshStandardMaterial({map:own(boardTexture(m.head,m.sub)),roughness:.8})),x-m.side*.095,1.9,m.at);face.rotation.y=inward;
            for(const part of [board,face])mark(part,{type:'passage-card',title:m.title,author:m.text,action:'READ'})}}
      }else{
        box(W,.3,L,floorMat,0,-.15,L/2);
        // A runner down the middle, a dado and a rail on both walls.
        const runner=add(own(new THREE.PlaneGeometry(W*.55,L-.6)),own(new THREE.MeshStandardMaterial({color:p.runner??0x5a1f1a,roughness:1})),0,.012,L/2);runner.rotation.x=-Math.PI/2;
        for(const sx of [-1,1]){box(.04,1,L,trim,sx*(W/2-.02),.5,L/2);box(.07,.06,L,trim,sx*(W/2-.04),1.02,L/2);box(.05,.14,L,trim,sx*(W/2-.03),.07,L/2)}
        if(p.pigeonholes){const holes=own(new THREE.MeshStandardMaterial({map:own(tiled(pigeonTexture(),(L-3.4)/3,1)),roughness:.9}));const ph=add(own(new THREE.PlaneGeometry(L-3.4,2)),holes,W/2-.05,2.1,L/2);ph.rotation.y=-Math.PI/2}
        if(p.bells){// A board of servants' bells above the middle door, one to a room.
          const board=box(.05,.5,2.2,MAT.darkWood,W/2-.04,3.55,L/2);const bell=own(new THREE.SphereGeometry(.07,10,8,0,Math.PI*2,0,Math.PI/2));for(let i=0;i<6;i++){const b=add(bell,MAT.brass,W/2-.12,3.42,L/2-.9+i*.36);b.rotation.x=Math.PI}
          mark(board,{type:'passage-card',title:'A bell board',author:'A row of bells on coiled springs, one to each room the passage serves, with the rooms’ names painted out. None of them rings now.',action:'READ'})}
      }
      // Sconces down both walls: a brass plate and a glowing candle, no light of their own.
      const flame=own(new THREE.MeshStandardMaterial({color:0xffe0a8,emissive:0xffb35c,emissiveIntensity:1.8})),flameGeo=own(new THREE.SphereGeometry(.06,8,6)),plateGeo=own(new THREE.BoxGeometry(.04,.32,.18));
      if(!trail)for(let z=2.5,i=0;z<L-1.5;z+=4.5,i++){const sx=i%2?1:-1,y=floorY(p,z)+2.25;add(plateGeo,MAT.brass,sx*(W/2-.02),y,z);add(flameGeo,flame,sx*(W/2-.16),y+.18,z)}
      // The pictures: prints in dark frames, and windows onto the night.
      const frameGeo=own(new THREE.BoxGeometry(.05,1.02,.84)),printGeo=own(new THREE.PlaneGeometry(.68,.86));
      for(const pr of p.prints||[]){const y=floorY(p,pr.at)+1.85,x=pr.side*(W/2-.03);add(frameGeo,MAT.darkWood,x,y,pr.at);
        const pic=add(printGeo,own(new THREE.MeshStandardMaterial({map:own(printTexture(pr.motif)),roughness:.85})),x-pr.side*.03,y,pr.at);pic.rotation.y=-pr.side*Math.PI/2;
        mark(pic,{type:'passage-card',title:pr.title,author:pr.text,action:'LOOK'})}
      (p.windows||[]).forEach((win,i)=>{const y=floorY(p,win.at)+2.05,x=win.side*(W/2-.02);box(.08,1.75,1.2,MAT.darkWood,x,y,win.at);
        const glass=add(own(new THREE.PlaneGeometry(1.0,1.55)),own(new THREE.MeshStandardMaterial({map:own(viewTexture(win.scene,index*7+i+1)),emissive:0xffffff,emissiveMap:null,emissiveIntensity:0,roughness:.3})),x-win.side*.05,y,win.at);
        glass.material.emissiveMap=glass.material.map;glass.material.emissiveIntensity=.55;glass.rotation.y=-win.side*Math.PI/2;
        box(.1,1.6,.05,MAT.darkWood,x-win.side*.02,y,win.at);box(.1,.05,1.05,MAT.darkWood,x-win.side*.02,y,win.at);box(.3,.06,1.3,MAT.darkWood,x-win.side*.12,y-.88,win.at);
        mark(glass,{type:'passage-card',title:'A window',author:{storm:'Rain on the glass, a sea running high under the moon, and a light far out on the point.',garden:'A walled garden under the moon, its paths pale between the dark beds.',town:'Roofs and chimneys under the stars, and here and there a lit window where someone else is still up reading.'}[win.scene],action:'LOOK'})});
      if(p.candle){const y=floorY(p,p.candle.at)+1.2,x=p.candle.side*(W/2-.12);box(.24,.06,.4,MAT.stone||wall,x,y,p.candle.at);box(.05,.16,.05,own(new THREE.MeshStandardMaterial({color:0xeee4cc,roughness:.8})),x,y+.11,p.candle.at);add(flameGeo,flame,x,y+.24,p.candle.at)}
      // A quarter's plan, framed on its far wall: the quarter's name and its rooms, with the side each door is on (a reader
      // walking in faces along the hall, so the side-1 wall is on their left).
      if(p.plan){const rooms=p.ends.slice(1).filter(e=>e.side),ahead=p.ends.slice(1).find(e=>!e.side&&!e.middle),tex=own(canvasTexture((c,w,h)=>{c.fillStyle='#efe4cc';c.fillRect(0,0,w,h);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,w-16,h-16);
          c.fillStyle='#2b1d0e';c.textAlign='center';c.font='bold 34px Georgia';c.fillText(p.plan,w/2,58);c.font='italic 20px Georgia';c.fillText('a quarter of the library',w/2,88);
          c.font='22px Georgia';[...rooms].sort((a,b)=>a.along-b.along||b.side-a.side).forEach((e,k)=>{const left=e.side>0;c.textAlign=left?'left':'right';c.fillText(`${left?'← ':''}${TITLES[e.room]}${left?'':' →'}`,left?34:w-34,140+Math.floor(k/2)*40)});
          c.textAlign='center';if(ahead){c.font='bold 22px Georgia';c.fillText(`Ahead, at the end of the hall: ${TITLES[ahead.room]}`,w/2,h-62)}c.font='italic 18px Georgia';c.fillText('Behind you, the Long Corridor and the Grand Hall',w/2,h-30)},512,300));
        // On the far wall; or, where a door stands there, on the wall to the left just inside the hall (the side-1 wall).
        const y=1.75,planMat=own(new THREE.MeshStandardMaterial({map:tex,roughness:.85}));let plan;
        if(ahead){box(.05,.8,1.32,MAT.darkWood,W/2-.03,y,2.6);plan=add(own(new THREE.PlaneGeometry(1.2,.7)),planMat,W/2-.06,y,2.6);plan.rotation.y=-Math.PI/2}
        else{box(1.32,.8,.05,MAT.darkWood,0,y,L-.03);plan=add(own(new THREE.PlaneGeometry(1.2,.7)),planMat,0,y,L-.06);plan.rotation.y=Math.PI}
        mark(plan,{type:'passage-card',title:p.name,author:p.blurb,action:'READ'})}
      // The name, by each door.
      const signMat=own(new THREE.MeshStandardMaterial({map:own(signTexture(p.name.toUpperCase(),'')),roughness:.6,emissive:0x2a1a0c,emissiveIntensity:.4})),signGeo=own(new THREE.PlaneGeometry(1.5,.3));
      for(const [z,yaw] of [[.13,0],[L-.13,Math.PI]]){const s=add(signGeo,signMat,0,floorY(p,z)+3.62,z);s.rotation.y=yaw}
      // The doors out, each named for the room beyond.
      const doors=p.ends.map((end,i)=>{const d=passageDoor(p,i),data={type:'passage-exit',passage:p.key,end:i,title:TITLES[end.room],author:`Through to ${TITLES[end.room]}.`,action:'ENTER'};
        if(!doorKit?.hang(root,{data,mark,x:d.lx,y:d.y,z:d.lz,yaw:d.yaw,label:end.label,...DOOR,...p.look,...(p.key==='cats-way'?end.look:null)}))mark(box(DOOR.width,DOOR.height,.12,trim,d.lx,d.y+DOOR.height/2,d.lz),data);return data});
      scene.add(root);
      const state={root,owned,ours,blockers,doors,last:time};built.set(p.key,state);return state;
    }
    // The module's one lamp goes to the passage the reader is in: hung in the middle, near the ceiling.
    function hangLamp(p,state){if(!lamp)lamp=new THREE.PointLight(0xffd2a0,9,26,2);lamp.color?.setHex?.(p.lamp||0xffd2a0);delete lamp.userData.freed;lamp.position.set(0,floorY(p,p.length/2)+3.2,p.length/2);state.root.add(lamp)}
    function free(p){
      const state=built.get(p.key);if(!state)return;built.delete(p.key);
      if(lamp?.parent===state.root)state.root.remove(lamp);
      state.root.removeFromParent();for(let i=interactables.length-1;i>=0;i--)if(state.ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of state.owned)thing.dispose?.();
    }

    // ---------- the doors in the rooms ----------
    // Built only while the room is, and taken down with it: a room that is not built costs nothing.
    const roomDoors=[];for(const p of PASSAGES)p.ends.forEach((end,i)=>roomDoors.push({p,end,i,group:null,hits:[]}));
    function hangRoomDoor(rd){
      const at=roomDoor(rd.end);if(!at)return;const g=new THREE.Group();g.name='passage-door-'+rd.p.key;g.position.set(at.x,at.y||0,at.z);g.rotation.y=at.yaw;scene.add(g);rd.group=g;rd.hits=[];
      const others=rd.p.ends.filter((e,k)=>k!==rd.i).map(e=>TITLES[e.room]),quarter=rd.p.kind==='quarter';
      const author=quarter?(rd.i===0?rd.p.blurb:`Into the ${rd.p.name} quarter: a hall with doors to ${others.join(', ').replace(/, ([^,]*)$/,' and $1')}.`):`A back way to ${others.join(' and ')}.`;
      const data={type:'passage-door',passage:rd.p.key,end:rd.i,title:quarter?`${rd.p.name} (a quarter)`:rd.p.name,author,action:'ENTER'};
      const mark=(object,d)=>{object.userData=d;interactables.push(object);rd.hits.push(object);return object};
      // A quarter's door in the Long Corridor is the library's walnut with the quarter's name gilded on the glass.
      // An end may have a door of its own size (`look`: the Arctic Room's cabin is low).
      const look=rd.end.reading&&doorKit?.readingRoom?{...DOOR,...rd.p.look,...doorKit.readingRoom(...rd.end.reading)}:{...DOOR,...rd.p.look,...rd.end.look};
      if(!doorKit?.hang(g,{data,mark,label:rd.p.label||rd.p.name.toUpperCase().replace('THE ',''),...look})){const m=new THREE.Mesh(new THREE.BoxGeometry(DOOR.width,DOOR.height,.12),MAT.darkWood);m.position.set(0,DOOR.height/2,.08);g.add(m);mark(m,data)}
    }
    function takeDownRoomDoor(rd){if(!rd.group)return;rd.group.removeFromParent();for(const hit of rd.hits){const k=interactables.indexOf(hit);if(k>=0)interactables.splice(k,1)}rd.group=null;rd.hits=[]}

    // ---------- going through ----------
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    function enterPassage(p,i){
      const state=build(p);state.last=time;hangLamp(p,state);const d=passageDoor(p,i);move(d.out.x,d.out.z,d.out.yaw,d.out.y);playSample?.('doorOpen',.7,1.05);
      const others=p.ends.filter((e,k)=>k!==i).map(e=>TITLES[e.room]);
      if(p.kind==='quarter')showNotice(`${p.name}, a quarter of the library: ${others.join(', ')}.`,7);
      else showNotice(`${p.name}: ${p.kind==='stair'?(floorY(p,i===0?0:p.length)>floorY(p,i===0?p.length:0)?'down':'up'):'through'} to ${others.join(', or ')}.`,6);
      if(!found.has(p.key)){found.add(p.key);try{storage?.setItem(FOUND_KEY,JSON.stringify([...found]))}catch(e){}}
      analytics?.track('Room Explored',{room:p.key});
    }
    function leavePassage(p,i){
      const end=p.ends[i],room=rooms[end.room];if(end.enter&&room?.enter){room.enter();return}const at=roomDoor(end);if(!room||!at)return;room.activate?.();
      move(at.out.x,at.out.z,at.out.yaw,at.y||0);playSample?.('doorOpen',.7,1);showNotice(`${TITLES[end.room]}.`,3);
    }
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('passage-'))return false;
      const p=PASSAGES.find(x=>x.key===data.passage);
      if(data.type==='passage-door'&&p){through(data,()=>enterPassage(p,data.end));return true}
      if(data.type==='passage-exit'&&p){through(data,()=>leavePassage(p,data.end));return true}
      if(data.type==='passage-card'){showNotice(`${data.title}: ${data.author}`,9);return true}
      return false;
    }

    // ---------- every frame ----------
    function update(t){
      time=t;const here=passageAt(player.pos.x,player.pos.z);
      for(const p of PASSAGES){const state=built.get(p.key);if(!state)continue;if(here?.p===p)state.last=t;else if(t-state.last>KEEP)free(p)}
      for(const rd of roomDoors){const up=!!rooms[rd.end.room]?.built;if(up&&!rd.group)hangRoomDoor(rd);else if(!up&&rd.group)takeDownRoomDoor(rd)}
    }
    return {contains,floorAt,allowed,interact,update,passages:PASSAGES,roomDoor,passageDoor,floorY,enterPassage,leavePassage,free,
      get built(){return [...built.keys()]},get found(){return [...found]},get roomDoors(){return roomDoors},zoneAt:(x,z)=>passageAt(x,z)?.p.key||null};
  };
})();
