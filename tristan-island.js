// Tristan da Cunha: a stone cottage in Edinburgh of the Seven Seas on a clearing evening after a gale, reached through
// the third ship in a bottle on the Long Corridor's shelf (ships-in-bottles.js, handed `bottles`). The island is the
// most remote inhabited one in the world: its one village lies on a strip of green plain on the north coast, under the
// cliffs of a volcano more than two thousand metres high, with the sea in front of it and nothing else for some 2,400
// kilometres. The cottage has its shelves, its hearth and a table with the bottle home; its door opens on a walled yard
// with a longboat drawn up, and the view all round is painted inside a ring: the sea to the north under the evening sun,
// the cliffs and the cloud-capped peak behind, the village's houses along the plain, and to the east the dark cone of
// 1961. Walking is the cottage and its yard. Two lights: the low sun, and the fire on the hearth.
//
// The cards keep to what is attested: sighted in 1506 by Tristão da Cunha; garrisoned in 1816 while Napoleon was on St
// Helena; Corporal William Glass, who stayed with his family when the garrison left in 1817; the women who came from St
// Helena in 1827; the two Italians of 1892; the seven surnames; the eruption of 10 October 1961, the whole island taken
// to England, and the return in 1963; Prince Alfred's visit of 1867, which named the village. Gutenberg has one book about
// the island itself (Katherine Barrow's), and the library had a surprising number that call there: Poe's Pym meets
// Glass, Verne's Duncan and Halbrane come in, Bligh looked for it and could not find it, Flinders passed it by, Darwin
// read of its tame birds, a correspondent wrote of its penguins (shelves `tristan-*` in data/new-books.js, after `OWN`).
// Every quotation (`QUOTES`) is checked against the library's own texts by a test.
//
// The secret is the telescope at the window. "Do many ships put in to Tristan d'Acunha?" Verne has a passenger ask Glass
// in An Antarctic Mystery, and Glass answers, "As many as we require." Looked through, it shows a ship from one of the
// library's books standing in, a different one each time: Poe's Jane, Verne's Duncan, Verne's Halbrane. After the third,
// An Antarctic Mystery is left on the window sill, found for good (athenaeum-tristan-ships; ?glass).
(function(){
  'use strict';

  // The library's own books that tell of the island: Earle's (whose introduction tells how he was stranded there), the
  // Curiosities of Food (its penguins' eggs) and the Book of Buried Treasure (Nightingale Island's silver) on the island's
  // shelf; and the novels and voyages that call there, or try to, on the ships' shelf.
  const OWN={island:[11933,71509,33318],ships:[51060,46597,15411,12929,944],atlantic:[32021]};
  const SECRET_BOOK=10339;
  const GROUPS=[
    {key:'ships',name:'SHIPS THAT CALLED',sub:'And some that could not find it',wall:'west',along:0,length:4.6,max:8,ids:OWN.ships},
    {key:'island',name:'THE ISLAND',sub:'Its one book, and the books that tell of it',wall:'south',along:-2.35,length:2.7,max:4,ids:OWN.island},
    {key:'atlantic',name:'THE SOUTH ATLANTIC',sub:'St Helena, and the ocean round',wall:'south',along:2.35,length:2.7,max:4,ids:OWN.atlantic}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    glass:'an Englishman of the name of Glass, formerly a corporal in the British artillery',
    governor:'He claimed to be supreme governor of the islands',
    sealskins:'Captain Guy also purchased of Glass five hundred sealskins and some ivory.',
    duncan:'there was the barren mountain-top of Tristan d’Acunha',
    speck:'the little speck in the ocean known by the name of Tristan d’Acunha',
    ask:'Do many ships put in to Tristan d’Acunha?',
    many:'As many as we require',
    port:'No, Tristan has no port, and Tristan can do without one.',
    boiler:'the big boiler of the African seas',
    bligh:'I therefore determined to give over the search and to resume our course towards the Cape of Good Hope.',
    flinders:'I should not have considered it to be lost time, had the wind made it advisable to put in at Tristan d’Acunha',
    tame:'so tame as to suffer themselves to be caught with a hand-net',
    penguins:'they are the most interesting, curious things in Tristan',
    cover:'Cover up! cover up!',
    earle:'he read the whole service of the Church of England to that little community every Sunday',
    silver:'One chest of pirate’s silver was found here and brought to the United States, but much more is said to remain hidden.',
    tragedies:'St. Helena has been an island of tragedies',
    face:'They all face the sea',
    woodwork:'The woodwork of nearly all the houses is from wrecked ships; boards from the decks form the flooring, masts and yards appear as beams, cabin doors give entrance to the rooms.',
    fires:'There are large open fire-places, but no grates or stoves, the cooking being done on two iron bars supported by fixed stones.',
    staple:'Potatoes are their staple food, and are grown in walled-in patches about three miles off.',
    spin:'The women and girls card and spin their own wool, which they knit into socks and stockings.',
    expectantly:'Every one is looking out expectantly for a ship',
    months:'To get to Tristan da Cunha is no easy matter; it took us nearly five months.',
    canvas:'two of their canvas boats',
    thatched:'the settlement below with its quaint little stone, thatched houses',
    gaveup:'The third day towards evening the skipper gave up the search and headed for the Cape.',
    remain:'Three of the men asked to remain, the chief being William Glass of Kelso'
  };
  // Which book each quotation is checked against.
  const SOURCES={glass:51060,governor:51060,sealskins:51060,duncan:46597,speck:46597,ask:10339,many:10339,port:10339,boiler:10339,bligh:15411,flinders:12929,tame:944,
    penguins:71509,cover:71509,earle:11933,silver:33318,tragedies:6317,face:8213,woodwork:8213,fires:8213,staple:8213,spin:8213,expectantly:8213,months:8213,canvas:8213,thatched:8213,gaveup:8213,remain:8213};
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['Tristan da Cunha','A volcanic island in the South Atlantic, about 2,400 kilometres from St Helena, its nearest inhabited neighbour, and about 2,800 from Cape Town: the most remote inhabited island in the world. Its one village, Edinburgh of the Seven Seas, lies on a strip of plain on the north coast under the cliffs of the volcano, Queen Mary’s Peak, more than 2,000 metres high. Fewer than three hundred people live there. It is a British Overseas Territory, with St Helena and Ascension.'],
    found:['1506 and 1816','The island is named for the Portuguese navigator Tristão da Cunha, who sighted it in 1506. Sealers and whalers came and went for three centuries. In 1816, while Napoleon was held on St Helena, Britain put a garrison on Tristan so that nobody could use it to rescue him, and took the island; the garrison was withdrawn the next year.'],
    glass:['Corporal Glass',`When the garrison was withdrawn in 1817, Katherine Barrow writes, ${q('remain')}, a corporal of artillery, with his wife and their two children. The settlement grew from them, from sailors and whalers who stayed on, some of them by shipwreck, from five women a whaler’s captain brought from St Helena for its bachelors, and in the 1890s from two shipwrecked Italian sailors, Repetto and Lavarello. Seven surnames are the island’s still: Glass, Green, Hagan, Lavarello, Repetto, Rogers and Swain. Poe met him in fiction, in Pym: ${q('glass')}. ${q('governor')}.`],
    village:['Edinburgh of the Seven Seas','The village is named for Prince Alfred, Duke of Edinburgh, Queen Victoria’s son, who came in 1867 as captain of HMS Galatea. The islanders mostly call it the Settlement.'],
    eruption:['10 October 1961','In 1961 the volcano opened a new vent right beside the village. On 10 October the whole island was taken off, first to Nightingale Island and then by ship to Cape Town and England, where the islanders lived at Calshot, near Southampton. In 1963 most of them chose to go home. The cone of 1961 is the dark hill to the east, and its lava runs into the sea there.'],
    longboat:['The longboat',`The islanders’ boats are built of canvas over a wooden frame, light enough to carry up the beach and to launch through the surf; Katherine Barrow, arriving on Palm Sunday 1906 in a high wind and a rough sea, watched them set off in ${q('canvas')} to the steamer. There is no harbour for ships: they lie off, and the boats go out to them.`],
    potatoes:['Potatoes',`${q('staple')} Katherine Barrow wrote that in 1906; the walled patches are still there, along the plain to the west, and still called the Patches. A sack of them stands by the door.`],
    hearth:['The hearth',`${q('fires')} The houses are of the island’s stone, thatched with tussock grass, and ${q('face')}, Katherine Barrow wrote.`],
    wheel:['The spinning wheel',`${q('spin')} (Katherine Barrow, 1906.)`],
    telescope:['The telescope',`A telescope on its stand at the window, turned to the sea, where a ship would come from. ${q('expectantly')}, Katherine Barrow wrote one May, with letters waiting. In Verne’s An Antarctic Mystery a passenger asks Glass, ${q('ask')} ${q('many')}, Glass replies.`],
    window:['The north window','The sea, and nothing else for more than two thousand kilometres. Ships stand off the island and wait for the weather and the boats.'],
    south:['The south window','The cliffs behind the village, and above them the peak, mostly in its cloud.'],
    edge:['The yard wall',`A wall of the island’s stone round the yard, and beyond it the plain, the sea, and the village: ${q('thatched')}, as Katherine Barrow first saw it from the cliff road in 1906.`],
    solitude:['Solitude',`Augustus Earle, a travelling painter, was put ashore on Tristan in 1824 and his ship was driven off in a gale; he stayed for six months, until a passing ship took him off. He painted himself on the rocks with his dog, and called it Solitude, watching the horizon at sun set, in the hopes of seeing a vessel. Later he sailed as draughtsman in the Beagle, with Darwin.`],
    glasshouse:['Corporal Glass at his house','William Glass in his red coat at the gate of his thatched house, his dogs about him: a picture after Augustus Earle, who lived among the settlers for six months in 1824.'],
    birds:['The two land-birds',`The island’s land-birds that Darwin read of, ${q('tame')}, in Joseph Smit’s plates of 1881: the Tristan thrush, and the bunting named for the island, Nesospiza acunhae, now called the Inaccessible Island finch.`],
    space:['From space','The whole island from the International Space Station in February 2013: a round volcano about twelve kilometres across, with cloud gathering on its windward side, and the plain where the village is on its north-west coast.'],
    stamp:['The first stamps','Tristan da Cunha had no stamps of its own until 1952, when stamps of St Helena were overprinted TRISTAN DA CUNHA. This is the five shillings, with a ship under sail.'],
    beams:['The beams',`${q('woodwork')} (Katherine Barrow, 1906.)`],
    ships:['Ships that called',`The library had more books that call at Tristan than anyone would think. Poe’s Pym meets Glass himself. Verne sent the Duncan in search of Captain Grant past ${q('speck')}, and the Halbrane in An Antarctic Mystery to water there. Bligh, in the Bounty in 1788, looked for it and could not find it: ${q('bligh')} The ship that brought its first clergyman in 1851 nearly did the same: ${q('gaveup')} Then the peak came out of the clouds. Flinders passed it by in 1801: ${q('flinders')}, he wrote. Darwin read that its only two land-birds were ${q('tame')}.`],
    island:['The island',`Katherine Barrow’s book is the only one on Gutenberg about Tristan itself: ${q('months')} Around it are the books that tell of it: Earle the painter was stranded there in 1824, and his editor says ${q('earle')}; a correspondent there wrote of its penguins, ${q('penguins')}, all calling ${q('cover')}; and of Nightingale Island, the Book of Buried Treasure says, ${q('silver')}`],
    atlantic:['The South Atlantic',`St Helena, where Napoleon was held and which made Tristan British: ${q('tragedies')}, Slocum wrote, calling there alone in the Spray in 1898. Wallace on the Atlantic’s volcanic islands, and a shipwreck in the same ocean.`],
    secret:['As many as we require',`${q('ask')} ${q('many')} ${q('port')} Verne’s Glass is sixty and vigorous, and proud of his island; Verne calls it ${q('boiler')}. Someone has left An Antarctic Mystery on the window sill, Verne’s sequel to Pym, in which the Halbrane calls at Tristan and its passenger meets Glass.`]
  };
  // The ships the telescope finds, one a look: each from a book in the library.
  const SHIPS=[
    {key:'jane',name:'The Jane',book:'Poe, The Narrative of Arthur Gordon Pym',x:-6,masts:2,text:`A schooner is standing in from the west: the Jane, of New York, Captain Guy, in Poe’s Narrative of Arthur Gordon Pym. Glass is at the landing to meet her. ${q('sealskins')}`},
    {key:'duncan',name:'The Duncan',book:'Verne, In Search of the Castaways',x:2,masts:2,funnel:true,text:`A steam yacht with a funnel between her masts: Lord Glenarvan’s Duncan, in Verne’s In Search of the Castaways, following the thirty-seventh parallel in search of Captain Grant. ${q('duncan')}`},
    {key:'halbrane',name:'The Halbrane',book:'Verne, An Antarctic Mystery',x:7,masts:2,text:`A schooner bound south for the ice, the Halbrane, Captain Len Guy, in Verne’s An Antarctic Mystery, put in for water. Her passenger asks Glass, ${q('ask')}`}
  ];
  const PICTURES={
    solitude:{file:'tristan-solitude',title:'Solitude, 1824',credit:'Augustus Earle, 1824, watercolour. National Library of Australia. Public domain, from Wikimedia Commons.',ratio:.71,card:'solitude'},
    glass:{file:'tristan-glass',title:'Corporal Glass at his house',credit:'After Augustus Earle. Public domain, from Wikimedia Commons.',ratio:.68,card:'glasshouse'},
    thrush:{file:'tristan-thrush',title:'The Tristan thrush',credit:'Joseph Smit, 1881. Public domain, from Wikimedia Commons.',ratio:.97,card:'birds'},
    bunting:{file:'tristan-bunting',title:'Nesospiza acunhae',credit:'Joseph Smit, 1881. Public domain, from Wikimedia Commons.',ratio:1.06,card:'birds'},
    space:{file:'tristan-space',title:'Tristan da Cunha from the International Space Station, 2013',credit:'NASA, Expedition 34, 6 February 2013. Public domain, from Wikimedia Commons.',ratio:.67,card:'space'},
    stamp:{file:'tristan-stamp',title:'The first stamps, 1952',credit:'St Helena five-shilling stamp overprinted TRISTAN DA CUNHA, 1952. Public domain, from Wikimedia Commons.',ratio:.72,card:'stamp'}
  };
  const FOUND_KEY='athenaeum-tristan-ships';

  window.createTristanIsland=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,tone=null,camera=null,ambient=null,openCard=null,figure=null,low=()=>false,isReducedMotion=()=>false,loadLand=null,storage=null,search='',pictures='assets/pictures/'}=options;
    const ROOM={cx:9000,cz:-6000,w:8,d:5.5,h:2.8},YARD=4.5,LIFT=6.5,GATE=.72;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zy=z0-YARD;
    // The front door, in the north wall, and the window west of it where the telescope stands.
    const DOOR={x:ROOM.cx+1.45,w:1.3},WINDOW={x:ROOM.cx-1.2,w:1.3,sill:.95,top:2.05};
    const KEEP=25,R=24,EYE=1.72,HORIZON=.59,PANO=24;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](glass|asmanyasrequire|halbrane)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,sails=[],looks=0,sill=null,sillBook=null,fire=null,fireLight=null,craft=null,pending=[],flames=[],smokes=[],outside=null,landed=false,chartBoard=null;
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'tristan-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{if(craft){const n=chance(text.length*37+5);c.fillStyle='#33434b';c.fillRect(0,0,W,H);for(let i=0;i<150;i++){c.fillStyle=n()>.5?'rgba(14,18,22,.2)':'rgba(150,160,164,.1)';c.fillRect(n()*W-60,n()*H,60+n()*240,1+n()*1.6)}c.strokeStyle='#8c8468';c.lineWidth=2;c.strokeRect(9,9,W-18,H-18);
          c.fillStyle='#b9b097';c.textAlign='center';c.font='bold 29px Georgia';c.fillText(text,W/2,sub?47:H/2+10,W-40);if(sub){c.font='italic 21px Georgia';c.fillText(sub,W/2,81,W-40)}for(let i=0;i<70;i++){c.fillStyle='rgba(51,67,75,.5)';c.fillRect(n()*W,n()*H,3+n()*14,1)}return}
        c.fillStyle='#ece6d6';c.fillRect(0,0,W,H);c.strokeStyle='#2c4a5a';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#1c2630';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      const face=add(own(new THREE.PlaneGeometry(w,h)),std(craft?{map,roughness:.95}:{map,emissive:0x2a3036,emissiveIntensity:.25,roughness:.9}),x,y,z,parent);if(craft)box(w+.04,h+.04,.03,std({color:0x2a2119,roughness:.95}),0,0,-.018,face);return face}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:[findBook(SECRET_BOOK)].filter(Boolean)}}

    // ---------- the bottle on the corridor's shelf: a ship for a high, lonely cone with a cap of cloud ----------
    bottles?.add({key:'tristan',title:'Tristan da Cunha',label:'TRISTAN DA CUNHA',author:'A ship under sail for a single high island alone in a grey sea, a round volcano with a cap of cloud on its peak.',
      island:[[.1,.05,.06]],smoke:[.1,.085],land:0x4a6a44,enter});

    // ---------- the plain round it ----------
    const land=window.createTristanLand?.({THREE,player,camera,canvasTexture,at:{x:ROOM.cx,y:-LIFT,z:ROOM.cz},storage,search,showNotice,openCard,playSample,analytics,figure,low,isReducedMotion,...loadLand?{load:loadLand}:{}})||null;
    // Once its ground has been fetched the plain is laid a piece a frame, and then the painted view is put away.
    function raiseLand(all=false){
      if(!land||landed||!root||pending.length||!craft)return;if(!land.ready){land.load();return}
      if(!land.begun)land.begin(root,craft);else land.next();while(all&&!land.built)land.next();if(!land.built)return;
      landed=true;outside.visible=false;for(const m of land.marks){interactables.push(m);ours.push(m)}closeHouse();hangGate();hangChart();
      sails.forEach((s,i)=>{const a=s.userData.a,d=430;s.position.set(Math.sin(a)*d,-LIFT+15,-Math.cos(a)*d);s.scale.setScalar(21)})}
    // The gate opposite the door, and what is written on it.
    function hangGate(){
      const g=new THREE.Group();g.position.set(DOOR.x,0,zy);root.add(g);const k=craft.kit();for(const s of [-1,1])k.pole([[s*(GATE+.06),-.25,0],[s*(GATE+.06),1.2,0],[s*(GATE+.05),2.52,0]],.075,{sides:7,colour:0x5b4c3a});k.pole([[-GATE-.3,2.42,0],[0,2.47,.01],[GATE+.3,2.43,0]],.06,{sides:7,colour:0x544636});stand(k,g,0x9ba0a8,'gate');for(const s of [-1,1])block(DOOR.x+s*(GATE+.08),zy,.2,.3);
      for(const [t,sub,z,yaw] of [['TO THE SETTLEMENT','the volcano · the Patches · the Base',.09,0],['THE THATCHED COTTAGE','books, a telescope, and the bottle home',-.09,Math.PI]]){const b=sign(g,t,sub,1.5,.36,0,2.14,z);b.rotation.y=yaw;mark(b,{type:'tristan-gate',title:yaw?'The cottage':'The way to the rest of the plain',author:yaw?'The library’s books about the island, the telescope at the window, and the bottle you came through.':'The track runs from this gate to the signpost, and from there the ways part: the volcano and Pigbite to the right, the village, the harbour, the Patches and the path to the Base to the left.',action:'READ'})}}
    // A chart of the plain beside the gate, with the places found filled in.
    function hangChart(){
      const {w:W,h:H,draw:drawn}=land.chart({title:'THE SETTLEMENT PLAIN',tall:190}),g=new THREE.Group();g.position.set(DOOR.x+3.0,0,zy-2.4);g.rotation.y=-.72;root.add(g);let ctx=null;const draw=c=>{ctx=c;drawn(c)};
      const map=own(canvasTexture(draw,W,H)),w=1.9,h2=w*H/W,data={type:'tristan-chart',title:'A chart of the plain',author:'The north-west of Tristan da Cunha, and the places you have found on it.',action:'LOOK'};
      mark(add(own(new THREE.PlaneGeometry(w,h2)),std({map,roughness:.95,color:0xb0b2b6}),0,1.55,.04,g),data);const k=craft.kit();for(const s of [-1,1])k.pole([[s*(w/2+.07),-.3,0],[s*(w/2+.07),2.5,0]],.05,{sides:7,colour:0x4b3c2c});for(const y of [1.55-h2/2-.04,1.55+h2/2+.04])k.plank(0,y,0,w+.2,.08,.06,{colour:0x54442f});k.plank(0,1.55,-.005,w+.06,h2+.04,.03,{colour:0x3b2f22});stand(k,g,0x9ba0a8,'chart-board');block(g.position.x,g.position.z,1.7,1.5);
      chartBoard={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true}}}
    // The cottage's other three sides, which nobody could see until they could walk round it.
    function closeHouse(){
      const {cx,cz,h}=ROOM,r=chance(1817),k=craft.kit(cx,h/2,cz),e=T/2+.05,xw=x0-e,xe=x1+e,zn=z0-T/2,zs=z1+e,yr=h+2.35,ze=zn-.34,zb=zs+.4,ye=h-.12;
      blocks(k,xw,xe,-.3,h+.1,(x,y,o)=>[x,y,zs+.012+o],[[cx-.58,cx+.58,1.14,1.98]],r);for(const [x,s] of [[xw,-1],[xe,1]])blocks(k,zn,zs,-.3,h+.1,(z,y,o)=>[x+s*(.012+o),y,z],[],r);
      const joint=()=>[.075,.07,.062];k.grid(1,1,(u,v)=>[xw+(xe-xw)*u,-.3+(h+.4)*v,zs-.02],joint,{plain:true});for(const [x,s] of [[xw,-1],[xe,1]]){k.grid(1,1,(u,v)=>[x-s*.02,-.3+(h+.4)*v,zn+(zs-zn)*u],joint,{plain:true});
        // the gable, boarded over
        for(let i=0;i<22;i++){const z=zn+(i+.5)*(zs-zn)/22,t=1-Math.abs((z-cz)/((zs-zn)/2+.1)),y1=h+.05+Math.max(.06,(yr-h-.12)*t);k.plank(x-s*.03,(h+.05+y1)/2,z,.045,y1-h-.05,(zs-zn)/22-.008,{colour:[0x5f5446,0x54493c,0x6a5e4e][i%3],wear:.008})}}
      k.plank(cx,1.56,zs-.03,1.16,.84,.03,{colour:0x11171a});for(const s of [-1,1]){k.plank(cx+s*.55,1.56,zs+.02,.07,.9,.08,{colour:0x486a78});k.plank(cx,1.56+s*.42,zs+.02,1.17,.07,.08,{colour:0x486a78})}k.plank(cx,1.56,zs,.04,.8,.05,{colour:0x486a78});k.plank(cx,2.08,zs+.02,1.5,.16,.12,{colour:0x5e5142});stand(k,root,0xb0b4ba,'back');
      // the thatch behind, down to its own eaves
      const xa=x0-.5,xb=x1+.5,t=craft.kit(cx,h+1,cz+1.4),N=craft.noise,at=(x,v)=>[x,ye+.2+(yr-ye-.2)*v+.05*(1-((v*7)%1))+.05*N(x*.8,v*4,7)+.02*N(x*5,v*20,3),zb+(cz-zb)*v];t.grid(60,42,(u,v)=>at(xa+(xb-xa)*u,v),(u,v,p)=>{const m=N(p[0]*.7,3,v*5)*.6+N(p[0]*2.6,6,v*13)*.4,l=(.8+.4*m)*((v*7)%1<.16&&v>.03?.62:1);return [.215*l,.185*l,.118*l]},{plain:true,uv:(u,v)=>[u*7,v*2.6]});
      t.grid(60,4,(u,v)=>{const x=xa+(xb-xa)*u,a=v*Math.PI*.62;return [x,at(x,0)[1]-.24*Math.sin(a),zb+.05*Math.sin(v*Math.PI)-.16*v*v]},(u,v,p)=>{const w=(1-.62*v)*(.75+.5*N(p[0]*22,v*2,1));return [.2*w,.165*w,.1*w]},{plain:true,uv:(u,v)=>[u*22,v*.24]});for(const s of [0,1])for(const [zf,back] of [[ze,0],[zb,1]])t.grid(1,8,(u,v)=>{const x=s?xb:xa,z=zf+(cz-zf)*v,y=ye+.2+(yr-ye-.2)*v;return [x,y-.24*u,z]},(u,v)=>{const w=.7+.3*N(v*30,u*3,s);return [.17*w,.14*w,.085*w]},{plain:true,uv:(u,v)=>[u*.3,v*9]});
      const straw=root.children.find(o=>o.name==='tristan-thatch'),m=t.mesh(root,straw.material);m.name='tristan-thatch-back';m.raycast=()=>{}}

    // ---------- made by hand ----------
    // With island-camp.js's tools (27 December 2026, the owner's wish, after St Helena, the Galápagos and Pitcairn: the cottage was
    // boxes and flat paint). It is furnished as Katherine Barrow found the island's houses in 1906: soft stone cut in blocks, tussock
    // thatch with turf along its ridge, boards and beams from wrecked ships, two iron bars over the fire. Its colours are set well under
    // what they look, for the library's lamplight is strong and yellow, and the evening sun is let in without a shadow.
    const VIEW_DIM=0xa6a6a6,SHADE=[.004,.004,.004],T=.4,dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)};
    const stand=(k,parent,hex,name)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);m.raycast=()=>{};if(name)m.name='tristan-'+name;return m};
    const looked=(m,data)=>{delete m.raycast;return mark(m,data)};
    const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const chance=seed=>{let q=seed;return (a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647)};
    // The ground about the yard, as scripts/tristan-view.py paints what lies beyond it: x east, n north, from the front wall.
    const bankY=(x,n)=>-.1*Math.max(n-5,0)+.09*Math.max(-n-6.2,0)-.02*Math.max(Math.abs(x)-5,0);
    // The openings of the north wall: [from, to, foot, head].
    const HOLES=()=>[[WINDOW.x-WINDOW.w/2,WINDOW.x+WINDOW.w/2,WINDOW.sill,WINDOW.top],[DOOR.x-DOOR.w/2,DOOR.x+DOOR.w/2,-1,2.1]];

    function layGround(){
      const {cx}=ROOM,C=craft,N=C.noise,PX=88,W0=ROOM.w+.6,D0=YARD+.3;
      // The yard: close turf, worn to earth before the door and along the front, with a few flat stones laid in it.
      const map=own(canvasTexture((c,W,H)=>{const n=chance(816),X=x=>(x+W0/2)*PX,Y=z=>(z+D0)*PX;c.fillStyle='#4f5636';c.fillRect(0,0,W,H);
        const blot=(many,cols,A,B,al,where)=>{for(let i=0;i<many;i++){const x=n()*W,y=n()*H;if(where&&!where(x/PX-W0/2,y/PX-D0))continue;const R=A+n()*(B-A),f=c.createRadialGradient(x,y,1,x,y,R);const col=cols[Math.floor(n()*cols.length)];f.addColorStop(0,`rgba(${col},${al})`);f.addColorStop(1,`rgba(${col},0)`);c.fillStyle=f;c.fillRect(x-R,y-R,R*2,R*2)}};
        blot(160,['70,78,44','98,96,56','58,66,38'],20,90,.4);const worn=(x,z)=>Math.min(Math.hypot((x-1.45)/1.1,(z+.5)/1.2),Math.hypot((z+.55)/.5,Math.max(0,Math.abs(x-.4)-2.6)),Math.hypot((x-1.7-.25*z)/.5,Math.max(0,-z-3.4)));
        for(let i=0;i<30000;i++){const x=n()*W,y=n()*H,q=worn(x/PX-W0/2,y/PX-D0);if(q<.75+n()*.5)continue;c.strokeStyle=['rgba(112,116,66,.5)','rgba(50,58,32,.55)','rgba(138,130,80,.4)','rgba(80,92,50,.5)'][i%4];c.lineWidth=.8+n()*.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+n()*7-3.5,y-3-n()*7);c.stroke()}
        blot(900,['96,78,58','80,66,50','110,92,70'],8,34,.34,(x,z)=>worn(x,z)<.6+n()*.45);
        for(const [x,z,w,d] of [[1.5,-.42,1.0,.55],[1.62,-1.12,.72,.5],[1.36,-1.75,.66,.46],[1.6,-2.4,.7,.44],[1.42,-3.0,.6,.42],[.3,-.5,.6,.42],[-.55,-.56,.7,.4],[-1.5,-.48,.62,.42]]){const v=n()*14-7;c.save();c.beginPath();for(let i=0;i<9;i++){const a=i/9*Math.PI*2,q=.9+.16*n();c[i?'lineTo':'moveTo'](X(x+Math.cos(a)*w/2*q),Y(z+Math.sin(a)*d/2*q))}c.closePath();c.shadowColor='rgba(24,18,12,.8)';c.shadowBlur=7;c.fillStyle=`rgb(${112+v},${108+v},${100+v})`;c.fill();c.shadowBlur=0;c.clip();for(let i=0;i<260;i++){c.fillStyle=n()>.5?'rgba(48,42,34,.2)':'rgba(206,200,184,.16)';c.fillRect(X(x-w/2+n()*w),Y(z-d/2+n()*d),1+n()*2.4,1+n()*2)}c.restore()}
        for(let i=0;i<120;i++){const x=n()*W,y=n()*H;if(worn(x/PX-W0/2,y/PX-D0)<1.3)continue;c.fillStyle=n()>.4?'rgba(206,204,190,.75)':'rgba(190,164,82,.75)';c.beginPath();c.arc(x,y,1.1+n(),0,7);c.fill()}},Math.round(W0*PX),Math.round(D0*PX)));
      map.anisotropy=8;const top=add(own(new THREE.PlaneGeometry(W0,D0)),std({map,roughness:1,color:0xa4a8a4}),cx,0,z0-D0/2,root);top.rotation.x=-Math.PI/2;top.name='tristan-yard';top.raycast=()=>{};
      // The common beyond the wall, unlit as the painting is, out to where the painting takes over.
      const k=C.kit(cx,0,z0),col=[0x858a55,0x9a9464,0x687448].map(h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]});k.grid(96,18,(u,v)=>{const a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a),q=Math.min(4.2/Math.max(1e-6,Math.abs(s)),(c>0?4.6:5.9)/Math.max(1e-6,Math.abs(c))),m=q+(R-.04-q)*v,x=s*m,n=c*m;return [cx+x,bankY(x,n)+(v>.02?.09*N(x*.8,1,n*.8)*(1-v):-.02),z0-n]},(u,v,p)=>{const t=.5+.7*N(p[0]*.5,2,p[2]*.5)+.3*N(p[0]*3,5,p[2]*3),w=.9+.3*N(p[0]*1.6,p[1],p[2]*1.6);return [0,1,2].map(i=>(t<.5?col[2][i]+(col[0][i]-col[2][i])*t*2:col[0][i]+(col[1][i]-col[0][i])*(Math.min(1,t)*2-1))*w)},{round:true,plain:true,uv:(u,v)=>{const a=u*Math.PI*2,m=5+19*v;return [Math.sin(a)*m*.5,Math.cos(a)*m*.5]}});
      const bank=k.mesh(outside,own(new THREE.MeshBasicMaterial({map:C.sandy.map,vertexColors:true,fog:false,side:THREE.DoubleSide,color:VIEW_DIM})));bank.name='tristan-bank';bank.raycast=()=>{}}
    // Tussock over the common and at the walls' feet, and New Zealand flax in the yard's corners, which came to the village from Sandy Point.
    function grow(){
      const {cx}=ROOM,C=craft,r=chance(1908),tones=[0x9aa27c,0x808a6c,0xaaa27c,0x707c62],grass=[],far=[];
      for(let i=0;i<210;i++){const a=r(0,6.283),m=r(6,22.5),x=Math.sin(a)*m,n=Math.cos(a)*m;if(Math.abs(x)<4.8&&n<5.1&&n>-7)continue;if(n<0&&Math.abs(x)<8)continue;far.push([cx+x,bankY(x,n)-.05,z0-n,r(0,6.3),0,0,r(.45,1.05)*(.7+m/40),tones[Math.floor(r(0,4))]])}
      for(let i=0;i<120;i++){const s=i%3,x=s<2?(s?1:-1)*r(3.62,3.78):r(-3.7,3.7),z=s<2?-r(.2,4.2):-r(4.1,4.26);if(Math.abs(x-1.5)<.8&&z>-1)continue;grass.push([cx+x,-.02,z0+z,r(0,6.3),0,0,r(.16,.36),tones[Math.floor(r(0,4))]])}
      C.many(C.tuft(),grass.filter(s=>Math.abs(s[0]-DOOR.x)>GATE+.2||s[2]>zy+1),root,'tristan-tussock').raycast=()=>{};C.many(C.tuft(),far,outside,'tristan-tussock-far').raycast=()=>{};
      const flax=C.kit();for(let i=0;i<30;i++){const a=i*2.4,l=1.0+.5*((i*7)%11)/10,o=.15+.5*(i/30);flax.blade([Math.cos(a)*.1*(i/30+.3),-.03,Math.sin(a)*.1*(i/30+.3)],[Math.cos(a)*o,1,Math.sin(a)*o],l,.034,.1+.34*(i/30),0x34482a,i%5?0x64784a:0x7a7a50,4)}
      const beds=[],wild=[];for(const [x,z] of [[x1-.7,zy+.7],[x1-1.15,zy+.55],[x0+.6,zy+.6]])beds.push([x,0,z,r(0,6),0,0,1,0x9aa294],[x+.18,0,z-.16,r(0,6),0,0,.78,0x868e84]);
      for(let i=0;i<20;i++){const a=r(-1.9,1.9),m=r(8,21),x=Math.sin(a)*m,n=Math.cos(a)*m;if(n<5.4&&Math.abs(x)<5)continue;wild.push([cx+x,bankY(x,n)-.05,z0-n,r(0,6),0,0,r(.7,1.1),0x7c8474])}
      const fg=own(flax.geometry());C.many(fg,beds,root,'tristan-flax').raycast=()=>{};C.many(fg,wild,outside,'tristan-flax-far').raycast=()=>{};
      C.shade([[x1-.7,zy+.7,.5,.5,1],[x1-1.15,zy+.55,.5,.5,1],[x0+.6,zy+.6,.5,.5,1],[cx-1.6,zy+.32,2.3,.3,.9],[x0+.22,zy+2.2,.3,2.2,.9],[x1-.22,zy+2.2,.3,2.2,.9],[cx,z0-.3,4,.35,.9]],root,.012,SHADE)}
    // The yard's walls, laid dry: two faces of beach stones and a row of flat ones along the top.
    function layWalls(data){
      const {cx}=ROOM,r=chance(1816),k=craft.kit();k.stone(0,0,0,1,{squash:1,detail:1,jag:.5,colour:0x5a564e});const g=own(k.geometry()),mat=dim(craft.many(g,[[0,0,0]],new THREE.Group(),'').material,0xa6a8ac);
      const run=(L,x,z,yaw)=>{const laid=[];for(let c=0;c<4;c++)for(let t=-L/2+.1+r(0,.2);t<L/2;t+=r(.3,.46))for(const o of [-.1,.11])laid.push([t,.09+c*.185,o+r(-.02,.02),r(.19,.26),r(.11,.13),r(.15,.19)]);for(let t=-L/2+.2;t<L/2;t+=r(.4,.56))laid.push([t,.79+r(-.012,.012),0,r(.25,.31),.07,.25]);
        if(yaw)return lay(L,laid,x,z,yaw,root,true);const gx=DOOR.x-cx,gap=s=>Math.abs(s[0]-gx)<GATE;lay(L,laid.filter(s=>!gap(s)),x,z,yaw,root,true);lay(L,laid.filter(gap),x,z,yaw,outside,false)};
      const lay=(L,laid,x,z,yaw,parent,kept)=>{const m=new THREE.InstancedMesh(g,mat,laid.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
        laid.forEach(([a,y,b,sx,sy,sz],i)=>{e.set(Math.floor(r(0,2))*Math.PI+r(-.1,.1),Math.floor(r(0,2))*Math.PI+r(-.16,.16),r(-.07,.07));M.compose(p.set(a,y-.42,b),q.setFromEuler(e),s.set(sx,sy,sz));m.setMatrixAt(i,M);m.setColorAt(i,c.set([0xffffff,0xd6cfc6,0xb9b6b4,0xe6dccb,0xa8a39a][Math.floor(r(0,5))]))});
        m.position.set(x,.42,z);m.rotation.y=yaw;m.name=kept?'tristan-wall':'tristan-wall-gap';parent.add(m);if(!kept){m.raycast=()=>{};return}mark(m,data);for(const [a,b] of yaw?[[-L/2,L/2]]:[[-L/2,DOOR.x-cx-GATE-.12],[DOOR.x-cx+GATE+.12,L/2]])box(b-a,.7,.16,dark,(a+b)/2,-.07,0,m).raycast=()=>{}},dark=std({color:0x0c0b0a,roughness:1});
      run(ROOM.w+.4,cx,zy,0);run(YARD-.1,x0-.1,zy+YARD/2,Math.PI/2);run(YARD-.1,x1+.1,zy+YARD/2,Math.PI/2)}
    // Soft stone cut in blocks, courses `step` high, over a..b and y0..y1, leaving the openings: `at(a,y,out)` gives the place.
    const BU=[0,.035,.34,.66,.965,1],BV=[0,.07,.5,.93,1];
    function blocks(k,a,b,y0,y1,at,holes,r,{step=.29,colours=[0x7b756b,0x6d675e,0x878073,0x746c60,0x625d55]}={}){
      for(let y=y0,c=0;y<y1-.03;y+=step,c++){const h=Math.min(step,y1-y),bars=holes.filter(q=>q[2]<y+h-.02&&q[3]>y+.02).map(q=>[q[0],q[1]]).sort((p,q)=>p[0]-q[0]);let x=a;const spans=[];for(const [p,q] of bars){if(p>x)spans.push([x,p]);x=Math.max(x,q)}if(x<b)spans.push([x,b]);
        for(const [p,q] of spans){let s=p;while(s<q-.02){let w=r(.4,.78)*(c%2&&s===p?.6:1);if(q-s-w<.26)w=q-s;const o=r(-.012,.014),tone=new THREE.Color(colours[Math.floor(r(0,colours.length))]),seed=r(0,50);
          k.grid(5,4,(U,V)=>{const u=BU[Math.round(U*5)],v=BV[Math.round(V*4)],e=Math.min(U,1-U,V,1-V)>.01,n=craft.noise((s+u*w)*5,(y+v*h)*5,seed);return at(s+.008+u*(w-.016),y+.008+v*(h-.016),e?o+.012*n:-.03)},(U,V)=>{const u=BU[Math.round(U*5)],v=BV[Math.round(V*4)],m=.86+.3*craft.noise((s+u*w)*3.4,(y+v*h)*3.4,seed)+.12*craft.noise(u*12,v*9,seed),l=smooth(.25,.6,craft.noise((s+u*w)*1.8,(y+v*h)*2.2,3)),e=Math.min(u,1-u,v,1-v)<.01?.4:1;return [tone.r*m*(1-.1*l)*e,tone.g*m*(1+.12*l)*e,tone.b*m*(1-.25*l)*e]},{plain:true,uv:(u,v)=>[(s+u*w)*1.3,(y+v*h)*1.3]});s+=w}}}}
    // The cottage without: its front, its thatch with turf along the ridge, a chimney.
    function raiseFront(){
      const {cx,cz,w,h}=ROOM,C=craft,r=chance(1867),k=C.kit(cx,h/2,z0),f=z0-T/2,a=x0-T/2-.05,b=x1+T/2+.05;
      blocks(k,a,b,0,h+.1,(x,y,o)=>[x,y,f-.012-o],HOLES().map(([p,q,s,t])=>[p-.02,q+.02,s-.02,t+.02]),r);
      // the bed of the joints, and the openings' sides and heads
      const holes=HOLES(),joint=()=>[.075,.07,.062],xs=[a,holes[0][0],holes[0][1],holes[1][0],holes[1][1],b],sheet=(p,q,s,t)=>k.grid(1,1,(u,v)=>[p+(q-p)*u,s+(t-s)*v,f+.03],joint,{plain:true});sheet(xs[0],xs[1],0,h+.1);sheet(xs[1],xs[2],0,holes[0][2]);sheet(xs[1],xs[2],holes[0][3],h+.1);sheet(xs[2],xs[3],0,h+.1);sheet(xs[3],xs[4],2.1,h+.1);sheet(xs[4],xs[5],0,h+.1);
      for(const [p,q,s,t] of holes){k.plank((p+q)/2,t+.1,f-.03,q-p+.44,.2,.12,{colour:0x5e5142,wear:.014});if(s>0)k.plank((p+q)/2,s-.04,f-.05,q-p+.2,.08,.16,{colour:0x77736a,wear:.012})}
      k.plank(DOOR.x,.02,z0-.05,DOOR.w-.04,.07,.62,{colour:0x6c675e,wear:.014});
      const front=stand(k,root,0xbcc0c6,'front');
      // The thatch. Its eaves come well out over the wall; courses show where bundle was laid on bundle.
      const ye=h-.12,ze=f-.52,yr=h+2.35,zr=cz,xa=x0-.5,xb=x1+.5,straw=own(canvasTexture((c,W,H)=>{const n=chance(1851);c.fillStyle='#8f8a7c';c.fillRect(0,0,W,H);for(let i=0;i<5200;i++){const x=n()*W,y=n()*H,l=16+n()*50,v=60+n()*150;c.strokeStyle=`rgba(${v},${v*.95},${v*.84},.34)`;c.lineWidth=.7+n()*1.3;for(const dy of [0,-H]){c.beginPath();c.moveTo(x,y+dy);c.lineTo(x+n()*7-3.5,y+dy+l);c.stroke()}}},512,512));straw.wrapS=straw.wrapT=THREE.RepeatWrapping;straw.anisotropy=8;
      const t=C.kit(cx,h+1,cz-1.4),shade=(p,v)=>{const m=C.noise(p[0]*.7,1,v*5)*.6+C.noise(p[0]*2.6,4,v*13)*.4,g=smooth(.05,.6,C.noise(p[0]*.9+7,2,v*3)+.35*v),l=.8+.4*m;return [.215*l*(1-.25*g),.185*l*(1+.02*g),.118*l*(1-.3*g)]};
      const step=v=>.05*(1-((v*7)%1)),slope=(x,v)=>[x,ye+.2+(yr-ye-.2)*v+step(v)+.05*C.noise(x*.8,v*4,2)+.02*C.noise(x*5,v*20,2),ze+(zr-ze)*v];
      t.grid(96,49,(u,v)=>slope(xa+(xb-xa)*u,v),(u,v,p)=>shade(p,v).map(q=>q*((v*7)%1<.16&&v>.03?.62:1)),{plain:true,uv:(u,v)=>[u*7,v*2.6]});
      // the cut edge of the eaves, thick as a bolster, and its underside
      t.grid(96,6,(u,v)=>{const x=xa+(xb-xa)*u,q=v*Math.PI*.62;return [x,slope(x,0)[1]-.24*Math.sin(q)*1.02+.02*v*C.noise(x*11,v*3,5),ze-.05*Math.sin(v*Math.PI)+.16*v*v+.02*v*C.noise(x*16,v*5,9)]},(u,v,p)=>{const w=(1-.62*v)*(.75+.5*C.noise(p[0]*22,v*2,1));return [.2*w,.165*w,.1*w]},{plain:true,uv:(u,v)=>[u*22,v*.24]});
      t.grid(20,2,(u,v)=>[xa+(xb-xa)*u,ye-.02+.3*v,ze+.1+(f-ze+.1)*v],()=>[.035,.029,.02],{plain:true});
      const thatch=t.mesh(root,std({map:straw,vertexColors:true,roughness:1,color:0xb2b4b6,side:THREE.DoubleSide}));thatch.name='tristan-thatch';thatch.raycast=()=>{};
      const strands=[];for(let i=0;i<330;i++){const x=xa+(xb-xa)*(i+r(0,1))/330;strands.push([x,ye+r(-.05,.02),ze+r(.0,.08),0,0,0,1])}const st=C.kit();st.blade([0,.06,0],[.05,-1,-.12],.17,.012,.0,0x6d6248,0x857a5c,1);C.many(own(st.geometry()),strands.map(s=>{s[3]=r(-.7,.7);s[6]=r(.5,1.25);s[7]=[0xffffff,0xcfcabc,0xa8a294][Math.floor(r(0,3))];return s}),root,'tristan-eaves').raycast=()=>{};
      // Turf over the ridge, growing; and the chimney at the hearth's end.
      const g=C.kit(cx,yr,zr);g.grid(70,6,(u,v)=>{const x=xa+(xb-xa)*u,q=(v-.1)*Math.PI;return [x,yr-.16+.3*Math.sin(q)+.05*C.noise(x*2,v*3,6),zr+.42*(-Math.cos(q))*1.05+.05*C.noise(x*3,v*2,1)]},(u,v,p)=>{const m=.75+.6*C.noise(p[0]*3,v*4,2);return [.105*m,.118*m,.05*m]},{plain:true,uv:(u,v)=>[u*9,v]});for(let i=0;i<9;i++)g.pole([[xa+.5+i*.98,yr+.17,zr-.1],[xa+.5+i*.98,yr-.1,zr-.5]],.02,{sides:5,colour:0x5b4c3a});stand(g,root,0xa8acae,'ridge');
      const tur=[];for(let i=0;i<70;i++)tur.push([xa+.1+r(0,1)*(xb-xa-.2),yr+.06,zr-r(-.1,.3),r(0,6.3),0,0,r(.14,.36),[0x9aa27c,0xaaa27c,0x808a6c][i%3]]);C.many(C.tuft(),tur,root,'tristan-turf').raycast=()=>{};
      const chx=x1-.35,chz=cz-.1,ch=C.kit(chx,yr+.4,chz),q=chance(7);for(const [ax,az,L] of [[0,-.42,.9],[-.45,0,.84]])blocks(ch,-L/2,L/2,yr-1.0,yr+1.0,ax?(x,y,o)=>[chx+ax-o,y,chz+x]:(x,y,o)=>[chx+x,y,chz+az-o],[],q,{step:.25});ch.plank(chx,yr,chz,.8,1.98,.76,{wear:0,colour:0x14110f});ch.plank(chx,yr+1.02,chz,1.06,.1,1.0,{colour:0x6c665c,wear:.016});stand(ch,root,0x9298a2,'chimney');
      smokes=C.smoke(root,chx,yr+1.05,chz,1.5,3.4);return front}
    // Within: limewash over the rough stone, a boarded dado painted as a ship's cabin is, boards underfoot from some ship's deck,
    // and overhead her beams, with the bolt-holes in them.
    function lineRoom(){
      const {cx,cz,w,d,h}=ROOM,C=craft,N=C.noise,k=C.kit(cx,0,cz),r=chance(1892),P={wear:.004},DADO=[0x4e646e,0x485d67,0x556b75,0x4b6069],TRIM=0x5d737c,zn=z0+T/2+.012,zs=z1-T/2-.012,xw=x0+T/2+.012,xe=x1-T/2-.012;
      const lime=(p,y)=>{const m=.94+.05*N(p[0]*2,p[1]*2,p[2]*2)+.05*N(p[0]*9,p[1]*9,p[2]*9),damp=smooth(.1,.75,N(p[0]*.8+3,p[1]*.9,p[2]*.8)+.3*(1.6-y))*.12,soot=smooth(1.6,2.8,y)*.1;return [.66*m*(1-damp-soot),.71*m*(1-damp*.8-soot*1.1),.76*m*(1-damp-soot*1.3)]};
      const wash=C.kit(cx,0,cz),face=(p,q,s,t,at)=>wash.grid(Math.max(2,Math.round((q-p)*7)),Math.max(2,Math.round((t-s)*7)),(u,v)=>{const a=p+(q-p)*u,y=s+(t-s)*v;return at(a,y,.022*(N(a*2.3,y*2.3,p>3?3:1)*.7+N(a*6,y*6,2)*.3)*Math.min(1,Math.min(u,1-u,v,1-v)*12))},(u,v,p)=>lime(p,p[1]),{plain:true,uv:(u,v)=>[(p+(q-p)*u)*2.3,(s+(t-s)*v)*2.3]});
      const HO=HOLES(),north=(a,y,o)=>[a,y,zn+o];face(xw,HO[0][0],0,h,north);face(HO[0][0],HO[0][1],0,HO[0][2],north);face(HO[0][0],HO[0][1],HO[0][3],h,north);face(HO[0][1],HO[1][0],0,h,north);face(HO[1][0],HO[1][1],2.1,h,north);face(HO[1][1],xe,0,h,north);
      face(xw,xe,0,h,(a,y,o)=>[a,y,zs-o]);face(zn,zs,0,h,(a,y,o)=>[xw+o,y,a]);face(zn,zs,0,h,(a,y,o)=>[xe-o,y,a]);
      // the openings through the thick wall
      for(const [p,q,s,t] of HO){const lo=Math.max(0,s),zf=z0-T/2;for(const x of [p,q])k.grid(2,8,(u,v)=>[x,lo+(t-lo)*v,zf+(zn-zf)*u],(u,v,b)=>lime(b,b[1]).map(m=>m*(.55+.4*u)),{plain:true});k.grid(6,2,(u,v)=>[p+(q-p)*u,t,zf+(zn-zf)*v],(u,v,b)=>lime(b,2).map(m=>m*.6),{plain:true})}
      // the dado
      const DH=.88,board=(x,z,yaw,wd)=>k.plank(x,DH/2+.02,z,wd-.007,DH,.02,{...P,yaw,colour:DADO[Math.floor(r(0,4))]}),runs=[[xw,HO[1][0]-.08,'n'],[HO[1][1]+.08,xe,'n'],[xw,xe,'s'],[zn,zs,'w'],[zn,cz-1.12,'e'],[cz+1.12,zs,'e']];
      for(const [p,q,side] of runs){const n=Math.round((q-p)/.17),s=(q-p)/n,along=side==='n'||side==='s',o=side==='n'?zn+.03:side==='s'?zs-.03:side==='w'?xw+.03:xe-.03,sg=side==='n'||side==='w'?1:-1,m=(p+q)/2,yaw=along?0:Math.PI/2;for(let i=0;i<n;i++){const t=p+(i+.5)*s;along?board(t,o,0,s):board(o,t,yaw,s)}
        const rail=(y,hh,th,c)=>along?k.plank(m,y,o+sg*th/2,q-p,hh,th,{...P,colour:c}):k.plank(o+sg*th/2,y,m,q-p,hh,th,{...P,yaw,colour:c});rail(DH+.03,.045,.05,TRIM);rail(.07,.14,.03,0x3a4a52);along?k.plank(m,DH/2,o-sg*.012,q-p,DH,.004,{wear:0,colour:0x10161a}):k.plank(o-sg*.012,DH/2,m,.004,DH,q-p,{wear:0,colour:0x10161a})}
      // the floor
      for(let i=0;i<30;i++){const z=z0+.2+(i+.5)*(d-.4)/30,j=cx-3+((i*31)%11)*.6;for(const [a,b] of [[xw,j],[j,xe]])k.plank((a+b)/2,-.02+(i%3)*.0015,z,b-a-.006,.05,(d-.4)/30-.007,{...P,colour:[0x5d4d3c,0x534434,0x665543,0x4d4031][(i*3+(a===j))%4]})}k.plank(cx,-.05,cz,w,.02,d,{wear:0,colour:0x130f0c});
      // the ceiling's boards
      for(let i=0;i<22;i++)k.plank(cx,h-.012,z0+.2+(i+.5)*(d-.4)/22,w-.4,.024,(d-.4)/22+.002,{wear:.003,colour:[0x8a8172,0x7d7566,0x958c7d,0x857b6b][(i*5)%4]});k.plank(cx,h+.012,cz,w,.02,d,{wear:0,colour:0x15110e});
      const coat=wash.mesh(root,std({vertexColors:true,roughness:1,color:0x92969c,side:THREE.DoubleSide}));coat.name='tristan-limewash';coat.raycast=()=>{};
      stand(k,root,0x9ea2a8,'room');
      const m=C.kit(cx,h-.14,cz);for(let i=0;i<5;i++){const x=x0+.8+i*(w-1.6)/4,c=[0x4f4236,0x5a4b3c,0x483c31,0x56483a,0x4d4134][i];if(i%2)m.pole([0,1,2,3,4,5,6].map(j=>[x+.02*N(j,i,1),h-.13+.012*N(j,2,i),z0+.18+j*(d-.36)/6]),.098,{sides:11,wobble:.1,colour:(u,v,p)=>{const q=.8+.35*N(p[0]*9,p[1]*9,p[2]*1.6);return [.105*q,.078*q,.055*q]}});else m.plank(x,h-.125,cz,.19,.21,d-.36,{colour:c,wear:.02});
        for(const z of [-1.9,-.7,.95,2])m.pole([[x+(i%2?.03:.045),h-.24,cz+z],[x+(i%2?.03:.045),h-.2,cz+z]],.017,{sides:7,colour:0x0e0c0b,cut:0x0a0908,wobble:0})}looked(stand(m,root,0xa0a4aa,'beams'),card('beams'))}
    // The window's sash and the door, painted out of the same pot as the boats; and the door's bit of rope.
    function hangFrames(){
      const C=craft,k=C.kit(WINDOW.x,1.5,z0),B=0x486a78,P={wear:.004},wl=WINDOW.x-WINDOW.w/2,wr=WINDOW.x+WINDOW.w/2,z=z0+.06,y0=WINDOW.sill,y1=WINDOW.top;
      for(const x of [wl+.03,wr-.03])k.plank(x,(y0+y1)/2,z,.06,y1-y0,.09,{...P,colour:B});for(const y of [y0+.03,y1-.03])k.plank(WINDOW.x,y,z,WINDOW.w,.06,.09,{...P,colour:B});k.plank(WINDOW.x,(y0+y1)/2,z,.045,y1-y0,.07,{...P,colour:B});for(const s of [-1,1])k.plank(WINDOW.x+s*WINDOW.w/4,(y0+y1)/2,z,.02,y1-y0,.03,{...P,colour:B});for(const y of [y0+.39,y0+.73])k.plank(WINDOW.x,y,z,WINDOW.w,.02,.03,{...P,colour:B});
      k.plank(WINDOW.x,y0-.012,z0+.17,WINDOW.w+.14,.045,.42,{colour:0x6d6150,wear:.008});stand(k,root,0x9ea4ac,'window');
      const j=C.kit(DOOR.x,1,z0),dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2;for(const x of [dl+.03,dr-.03])j.plank(x,1.05,z0+.02,.08,2.12,.36,{...P,colour:0x3f5d6a});j.plank(DOOR.x,2.08,z0+.02,DOOR.w,.09,.36,{...P,colour:0x3f5d6a});stand(j,root,0x9ea4ac,'jambs');
      const leaf=new THREE.Group();leaf.position.set(dr-.04,0,z0+.22);leaf.rotation.y=-1.9;root.add(leaf);const L=C.kit(-.6,1,0),w=DOOR.w-.1;for(let i=0;i<7;i++)L.plank(-(i+.5)*w/7,1.03,0,w/7-.007,2.02,.035,{wear:.006,colour:[0x486a78,0x40616f,0x4d707e][(i*2)%3]});for(const y of [.32,1.05,1.78])for(const s of [-1,1])if(s>0)L.plank(-w/2,y,.034,w-.06,.13,.028,{...P,colour:0x3d5b68});L.plank(-w/2,1.4,.034,.12,.8,.026,{...P,roll:-.95,colour:0x3d5b68});
      L.pole(Array.from({length:11},(_,i)=>[-w+.12+.012*Math.sin(i),1.12-.012*i-.05*Math.sin(i/10*Math.PI),.03+.055*Math.sin(i/10*Math.PI)]),.012,{sides:5,colour:0x8f8058});for(const y of [.32,1.78])L.plank(-.2,y,-.024,.4,.045,.012,{wear:.002,colour:0x24211f});stand(L,leaf,0x9ea4ac,'door')}
    // Shelves of ship's plank, on brackets out of the same wreck.
    function plankShelf(s,group,rows){
      const west=group.wall==='west',L=group.length,k=craft.kit(s.x,1,s.z),put=(a,y,o,la,hh,lo,c)=>west?k.plank(x0+.2+o,y,s.z+a,lo,hh,la,{colour:c,wear:.007}):k.plank(s.x+a,y,z1-.2-o,la,hh,lo,{colour:c,wear:.007});
      for(const y of rows){put(0,y-.462,.17,L,.042,.33,0x5b4a38);put(0,y-.425,.33,L,.045,.02,0x4a3b2c);for(const e of [-1,0,1])if(e||L>3){put(e*(L/2-.25),y-.56,.05,.06,.24,.05,0x4a3b2c);put(e*(L/2-.25),y-.505,.16,.06,.05,.24,0x4a3b2c)}}stand(k,root,0x9da3ad,'shelf')}
    // The hearth, open and wide, with the cooking done on two iron bars.
    function raiseHearth(){
      const {cz,h}=ROOM,C=craft,g=new THREE.Group();g.position.set(x1-.45,0,cz);root.add(g);const data=card('hearth'),k=C.kit(0,1.1,0),r=chance(1885),S={step:.24,colours:[0x6e685f,0x615c54,0x7a7367,0x57524b]},fx=-.26;
      for(const s of [-1,1]){blocks(k,Math.min(s*.62,s*1.06),Math.max(s*.62,s*1.06),0,1.12,(a,y,o)=>[fx-o,y,a],[],r,S);blocks(k,-.26,.26,0,1.12,(a,y,o)=>[a,y,s*(.62-o)],[],r,S);blocks(k,-.26,.26,0,h-.02,(a,y,o)=>[a,y,s*(1.06+o)],[],r,S)}
      blocks(k,-1.06,1.06,1.34,h-.02,(a,y,o)=>[fx-o,y,a],[],r,S);k.grid(1,1,(u,v)=>[fx+.03,1.1+(h-1.1)*v,-1.05+2.1*u],()=>[.02,.018,.016],{plain:true});for(const s of [-1,1])k.grid(1,1,(u,v)=>[fx+.03,1.12*v,s*(.62+.43*u)],()=>[.02,.018,.016],{plain:true});
      // the back, black with a hundred years' smoke
      k.grid(12,8,(u,v)=>[.19,1.3*v,-.64+1.28*u],(u,v)=>{const m=.6+.5*C.noise(u*6,v*5,1);return [.022*m,.019*m,.017*m]},{plain:true});k.grid(6,2,(u,v)=>[-.26+.47*v,1.3,-.64+1.28*u],()=>[.006,.005,.005],{plain:true});
      k.plank(fx-.03,1.23,0,.2,.22,2.16,{colour:0x453628,wear:.02});k.plank(fx-.09,1.365,0,.34,.045,2.24,{colour:0x54432f,wear:.008});
      k.plank(-.12,.02,0,.66,.05,1.9,{colour:0x4e4a45,wear:.014});for(const z of [-.42,.42])for(let c=0;c<2;c++)k.stone(.02,.09+c*.13,z,.12,{squash:.62,detail:2,colour:0x4c4640,sx:1.3});
      const I=0x1c1a19;for(const x of [-.06,.09])k.pole([[x,.31,-.55],[x,.305,0],[x,.31,.55]],.014,{sides:6,colour:I,wobble:.05});
      // the kettle, a three-legged pot, and what is on the chimney-piece
      const pot=(x,y,z,s)=>k.lathe(x,y,z,[[0,0],[.1*s,.01],[.135*s,.06],[.14*s,.12],[.115*s,.18],[.105*s,.2],[.12*s,.21],[.11*s,.215],[.09*s,.2],[.03*s,.235],[.018*s,.25],[.022*s,.265],[0,.27]],(u,v)=>{const m=.8+.5*C.noise(u*8,v*6,s);return [.02*m,.018*m,.018*m]},{sides:18});
      pot(.015,.32,.17,1);k.pole(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [.015,.5+Math.sin(a)*.16,.17+Math.cos(a)*.11]}),.007,{sides:5,colour:I,wobble:0});k.pole([[.015-.1,.4,.17],[-.15,.45,.17],[-.2,.52,.17]],v=>.02-.008*v,{sides:7,colour:I,wobble:0});pot(.02,.32,-.22,.86);
      const cr=(z,s,c)=>k.lathe(fx-.1,1.388,z,[[.02,0],[.045,.006],[.052,.05],[.056,.09],[.05,.09],[.045,.03],[0,.02]].map(p=>[p[0]*s,p[1]*s]),c,{sides:14,plain:true});cr(-.62,1,0x8a94a0);cr(-.42,.8,0x9a968a);cr(.72,1.1,0x7f8894);
      for(const [z,c] of [[.3,[.33,.37,.42]],[-.12,[.4,.41,.42]]])k.grid(20,5,(u,v)=>{const a=u*Math.PI*2,q=v*.115;return [fx+.0-.02*v-.012*(1-v),1.505+Math.sin(a)*q,z+Math.cos(a)*q]},(u,v)=>{const b=v>.55&&v<.95&&Math.sin(u*Math.PI*18)>.1;return b?[.07,.12,.24]:c},{round:true,plain:true});
      const stone=looked(stand(k,g,0x9298a0,'hearth'),data);
      // the newspaper hung along the chimney-piece, its edge cut in points
      const news=own(canvasTexture((c,W,H)=>{const n=chance(1906);c.clearRect(0,0,W,H);c.fillStyle='#a89d82';c.beginPath();c.moveTo(0,0);c.lineTo(W,0);const P=26;for(let i=P;i>=0;i--){c.lineTo((i-.0)*W/P,H*.72);if(i)c.lineTo((i-.5)*W/P,H*.99)}c.closePath();c.fill();c.save();c.clip();for(let x=8;x<W;x+=62){for(let y=8;y<H;y+=6.5){c.fillStyle=`rgba(36,32,28,${.35+n()*.35})`;let a=x;while(a<x+54){const l=3+n()*10;c.fillRect(a,y,Math.min(l,x+54-a),2.2);a+=l+2.4}}if(n()>.6){c.fillStyle='rgba(60,54,48,.75)';c.fillRect(x,10+n()*20,54,26)}}for(let i=0;i<40;i++){const x=n()*W,y=n()*H,q=10+n()*50,f=c.createRadialGradient(x,y,1,x,y,q);f.addColorStop(0,'rgba(96,70,40,.24)');f.addColorStop(1,'rgba(96,70,40,0)');c.fillStyle=f;c.fillRect(x-q,y-q,q*2,q*2)}for(let i=0;i<P;i++){c.globalCompositeOperation='destination-out';c.beginPath();c.arc((i+.5)*W/P,H*.7,5,0,7);c.fill();c.globalCompositeOperation='source-over'}c.restore()},1024,112));
      const hang=add(own(new THREE.PlaneGeometry(2.2,.2)),std({map:news,transparent:true,alphaTest:.4,roughness:1,side:THREE.DoubleSide,color:0xa8a8a8}),fx-.268,1.25,0,g);hang.rotation.y=-Math.PI/2;hang.raycast=()=>{};
      // the fire: driftwood on a bed of embers
      const e=C.kit(0,.1,0),q=chance(3);fire=add(own(new THREE.SphereGeometry(.24,14,7,0,Math.PI*2,0,Math.PI/2)),std({color:0x160804,emissive:0xc83c0c,emissiveIntensity:.9,roughness:1}),0,.05,0,g);fire.scale.set(.8,.4,1.35);looked(fire,data);
      for(let i=0;i<34;i++){const a=q(0,6.3),m=Math.sqrt(q())*.34;e.stone(Math.cos(a)*m*.7,.07+q(0,.07)*(1-m*2),Math.sin(a)*m,q(.025,.05),{detail:1,colour:[0x1c1512,0x3a1c10,0x100d0b,0x5a2410][i%4]})}for(const [a,b] of [[[-.14,.1,-.3],[.1,.2,.22]],[[.12,.1,-.26],[-.1,.22,.2]],[[-.05,.12,.34],[.04,.24,-.12]]])e.pole([a,[(a[0]+b[0])/2,(a[1]+b[1])/2+.02,(a[2]+b[2])/2],b],.034,{sides:7,wobble:.25,colour:(u,v,p)=>{const m=smooth(.2,.8,v+.4*C.noise(p[0]*12,p[1]*12,p[2]*12));return [.09-.07*m,.07-.055*m,.052-.042*m]},cut:0x6a5a46});stand(e,g,0xffffff,'embers');
      flames=[...C.flame(g,0,.1,-.06,.42,.36,3),...C.flame(g,.02,.1,.16,.3,.26,2)];for(const f of flames)f.raycast=()=>{};
      const glow=own(canvasTexture((c,W,H)=>{const f=c.createRadialGradient(W/2,H/2,2,W/2,H/2,W/2);f.addColorStop(0,'rgba(255,132,48,.5)');f.addColorStop(.4,'rgba(220,84,24,.2)');f.addColorStop(1,'rgba(180,50,10,0)');c.fillStyle=f;c.fillRect(0,0,W,H)},128,128));const gl=add(own(new THREE.PlaneGeometry(1.24,1.0)),own(new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending})),.17,.42,0,g);gl.rotation.y=-Math.PI/2;gl.raycast=()=>{};
      block(x1-.45,cz,.7,2.2);C.shade([[-.5,0,.4,1.1,.8]],g,.02,SHADE);
      // driftwood by the hearth, and a basket for it
      const dw=C.kit(x1-.55,0,cz+1.5);C.creel(dw,x1-.5,.01,cz+1.45,1);for(let i=0;i<7;i++)dw.pole([[x1-.62+i*.035,.12+.02*i,cz+1.3+(i%3)*.1],[x1-.5+.02*i,.62+.03*(i%4),cz+1.42+(i%3)*.06]],.026,{sides:6,wobble:.3,colour:[0x857b6b,0x6e6455,0x948a79][i%3],cut:0x9a8b72});stand(dw,root,0x8e939b,'driftwood');block(x1-.5,cz+1.45,.5,.5);return stone}
    function craftTable(g){
      const k=craft.kit(0,.6,0),P={wear:.005},T_=[0x5f4e3c,0x554534,0x6a5846];for(let i=0;i<5;i++)k.plank(0,.768,-.38+i*.19,1.6,.04,.183,{...P,colour:T_[(i*2)%3]});for(const [x,z] of [[-.7,-.38],[.7,-.38],[-.7,.38],[.7,.38]])k.plank(x,.375,z,.07,.75,.07,{...P,colour:0x44362a});for(const s of [-1,1]){k.plank(0,.69,s*.38,1.36,.1,.03,{...P,colour:0x44362a});k.plank(s*.7,.69,0,.03,.1,.72,{...P,colour:0x44362a});k.plank(s*.7,.18,0,.04,.05,.7,{...P,colour:0x44362a})}
      // a cloth of checked stuff, laid cornerwise
      const cl=craft.kit();cl.grid(20,20,(u,v)=>{const a=(u-.5)*.98,b=(v-.5)*.98,q=Math.PI/4,x=(a*Math.cos(q)-b*Math.sin(q))*1.14,z=a*Math.sin(q)+b*Math.cos(q);const over=Math.max(0,Math.abs(z)-.475);return [x-.02,.7935+.0015*Math.sin(u*17+v*9)-over*.94,Math.sign(z)*Math.min(Math.abs(z),.478)]},()=>[1,1,1]);const check=own(canvasTexture((c,W,H)=>{c.fillStyle='#a9aaa4';c.fillRect(0,0,W,H);const q=W/16;for(let i=0;i<16;i+=2){c.fillStyle='rgba(52,78,104,.5)';c.fillRect(i*q,0,q,H);c.fillRect(0,i*q,W,q)}const n=chance(12);for(let i=0;i<5000;i++){c.fillStyle=n()>.5?'rgba(30,34,38,.12)':'rgba(230,230,222,.12)';c.fillRect(n()*W,n()*H,1+n()*4,1)}c.strokeStyle='rgba(52,78,104,.7)';c.lineWidth=5;c.strokeRect(6,6,W-12,H-12)},512,512)),cm=cl.mesh(g,std({map:check,roughness:1,color:0x9c9ea2,side:THREE.DoubleSide}));cm.name='tristan-cloth';cm.raycast=()=>{};
      // stockings, grey and white, with the needles still in the second; a mug; and a lamp that burns fish-liver oil
      const wool=(u,v)=>{const m=.8+.25*Math.sin(u*70)*Math.sin(v*50);return Math.floor(v*9)%4===3?[.36*m,.37*m,.37*m]:[.13*m,.13*m,.135*m]};for(const [z,yaw] of [[.17,.2],[.28,.35]])k.grid(12,16,(u,v)=>{const a=u*Math.PI*2,L=v<.62?v/.62*.26:.26,t=v<.62?0:(v-.62)/.38*.13,w=(.036-.006*v)*(v>.97?.4:1),x=-.58+L*Math.cos(yaw)+t*Math.sin(-yaw)*-1*.6,zz=z+L*Math.sin(yaw)*.6+t*.8;return [x+Math.cos(a)*w*.8,.81+Math.sin(a)*.013,zz+Math.cos(a)*w]},wool,{round:true,plain:true});for(const s of [-1,1])k.pole([[-.62,.83,.22+s*.05],[-.4,.835,.25+s*.02]],.0035,{sides:4,colour:0x8a8d90,wobble:0});
      k.lathe(-.2,.793,-.2,[[.036,0],[.041,.004],[.041,.095],[.036,.095],[.034,.014],[0,.012]],0x8d959c,{sides:18,plain:true});k.pole(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [-.2+.04+.026*Math.sin(a),.842+Math.cos(a)*.028,-.2]}),.006,{sides:6,colour:0x8d959c,wobble:0});
      const lx=-.55,lz=-.17;k.lathe(lx,.793,lz,[[.07,0],[.072,.01],[.03,.022],[.016,.04],[.02,.065],[.056,.09],[.062,.115],[.05,.14],[.02,.15],[.024,.165],[0,.166]],(u,v)=>{const m=.7+.5*Math.pow(Math.abs(Math.sin(u*Math.PI*2+.6)),3);return [.16*m,.112*m,.042*m]},{sides:22,plain:true});
      const m=stand(k,g,0x9da3ad,'table');craft.flame(g,lx,.955,lz,.035,.075,2).forEach(f=>{f.raycast=()=>{}});const chimney=add(own(new THREE.CylinderGeometry(.02,.03,.14,18,1,true)),std({color:0xd9efe6,transparent:true,opacity:.13,roughness:.05,depthWrite:false,side:THREE.DoubleSide}),lx,1.02,lz,g);chimney.raycast=()=>{};
      craft.shade([[0,0,.9,.55,1]],g,.02,SHADE);return m}
    function craftChair(g){const k=craft.kit(0,.46,0),C1=0x55432f,P={wear:.004};k.plank(0,.455,0,.44,.035,.42,{...P,colour:0x614d38});for(const x of [-.18,.18]){k.pole([[x*1.1,0,-.19],[x,.44,-.16]],.019,{sides:8,colour:C1,wobble:.04});k.pole([[x*1.1,0,.21],[x,.45,.17],[x*1.04,.75,.2],[x*1.1,1.04,.26]],.019,{sides:8,colour:C1,wobble:.04,cut:C1});k.pole([[x*1.07,.18,-.18],[x*1.07,.18,.2]],.012,{sides:6,colour:C1,wobble:.04})}k.pole([[-.19,.24,-.18],[.19,.24,-.18]],.012,{sides:6,colour:C1,wobble:.04});
      for(const [y,z] of [[.66,.185],[.82,.208],[.97,.24]])k.grid(8,2,(u,v)=>{const a=u*2-1;return [a*.195,y+(v-.5)*.075+.014*(1-a*a),z+.022*(1-a*a)]},()=>[.105,.074,.046]);const m=stand(k,g,0x9da3ad,'chair');delete m.raycast;return m}
    // The spinning wheel: a turned rim on its table, the maidens and the flyer, a treadle; rolls of wool in a basket.
    function craftWheel(g,data){
      const C=craft,k=C.kit(0,.65,0),D=0x4e3a28,ring=(q,rad,x,n=36)=>k.pole(Array.from({length:n+1},(_,i)=>{const a=i/n*Math.PI*2;return [x,.74+Math.sin(a)*rad,-.12+Math.cos(a)*rad]}),q,{sides:7,colour:D,wobble:.02});ring(.02,.32,0);ring(.013,.3,.022);ring(.013,.3,-.022);
      k.pole([[-.09,.74,-.12],[.09,.74,-.12]],.02,{sides:9,colour:0x3c2c1e,wobble:0});k.pole([[-.034,.74,-.12],[.034,.74,-.12]],.045,{sides:12,colour:D,wobble:0,cut:D});for(let i=0;i<10;i++){const a=i/10*Math.PI*2;k.pole([.05,.12,.17,.21,.3].map(q=>[0,.74+Math.sin(a)*q,-.12+Math.cos(a)*q]),v=>.009+.007*Math.sin(v*Math.PI*2)**2,{sides:6,colour:0x5a4430,wobble:0})}
      k.plank(0,.36,.1,.15,.045,.86,{colour:0x584330,wear:.005,pitch:-.12});for(const s of [-1,1])k.pole([[s*.055,.36,-.1],[s*.07,.6,-.115],[s*.075,.78,-.12]],v=>.018+.004*Math.sin(v*14),{sides:8,colour:D,wobble:0});for(const [x,z] of [[-.13,-.32],[.13,-.32],[0,.52]])k.pole([[x*.4,.35,z*.75],[x*.8,.18,z*.92],[x*1.2,0,z]],v=>.017+.005*Math.sin(v*16),{sides:8,colour:D,wobble:0});
      for(const z of [.32,.5])k.pole([[0,.42,z],[0,.66,z]],v=>.013+.005*Math.sin(v*18),{sides:8,colour:D,wobble:0});k.pole([[0,.63,.24],[0,.63,.56]],.009,{sides:6,colour:0x2c2a28,wobble:0});k.lathe(0,.6,.41,[[0,0],[.03,.005],[.034,.03],[.03,.055],[0,.06]],0xa39c8c,{sides:12,plain:true});for(const s of [-1,1])k.pole([[0,.63,.33],[s*.055,.63,.36],[s*.055,.63,.49]],.007,{sides:5,colour:D,wobble:0});
      for(const s of [-1,1])k.pole([[s*.012,.74+.31,-.12],[s*.012,.66,.36]],.002,{sides:3,colour:0x9a948a,wobble:0});k.plank(0,.06,.02,.16,.02,.3,{colour:D,wear:.003});k.pole([[.06,.07,-.06],[.075,.4,-.09],[.085,.7,-.12]],.005,{sides:4,colour:0x2c2a28,wobble:0});
      // the distaff's end, dressed with wool
      k.pole([[0,.36,.46],[.05,.8,.46],[.05,1.12,.44]],.011,{sides:7,colour:D,wobble:0});k.grid(12,8,(u,v)=>{const a=u*Math.PI*2,q=.052*Math.pow(Math.sin(Math.PI*(.08+.86*v)),.7)*(1+.2*C.noise(Math.cos(a)*3,v*9,Math.sin(a)*3));return [.05+Math.cos(a)*q,.93+.24*v,.45+Math.sin(a)*q]},(u,v)=>{const m=.85+.3*C.noise(u*14,v*9,2);return [.4*m,.4*m,.39*m]},{round:true,plain:true});
      looked(stand(k,g,0xa2a6ae,'wheel'),data);C.shade([[0,.05,.32,.55,1]],g,.02,SHADE)}
    // The potatoes, in a sack; and a seaman's chest under Earle's Solitude.
    function craftStores(data){
      const C=craft,x=DOOR.x+.95,z=z0+.55,k=C.kit(x,.3,z),r=chance(21);k.grid(26,16,(u,v)=>{const a=u*Math.PI*2,n=C.noise(Math.cos(a)*1.6,v*2.4,Math.sin(a)*1.6),q=[.02,.21,.25,.262,.268,.266,.262,.258,.252,.246,.24,.232,.225,.222,.226,.232,.215][Math.round(v*16)]*(1+.12*n+.045*Math.sin(a*7+v*4)*v);return [x+Math.cos(a)*q,[0,.0,.04,.1,.17,.24,.31,.37,.42,.46,.5,.53,.555,.575,.59,.585,.55][Math.round(v*16)],z+Math.sin(a)*q]},(u,v)=>{const w=.8+.16*Math.sin(u*210)*Math.sin(v*90)+.2*C.noise(u*9,v*6,4);return [.21*w,.165*w,.105*w]},{round:true,plain:true,uv:(u,v)=>[u*4,v*2]});
      for(let i=0;i<17;i++){const a=i*2.4,m=.165*Math.sqrt(i/17);k.stone(x+Math.cos(a)*m,.555+.035*(1-i/17)+r(-.01,.01),z+Math.sin(a)*m,r(.04,.055),{squash:.8,sx:1.25,detail:2,jag:.12,colour:[0x7a664a,0x6d5a40,0x856f52][i%3]})}for(const [dx,dz] of [[-.36,.06],[-.3,.2]])k.stone(x+dx,.035,z+dz,.045,{squash:.8,sx:1.2,detail:2,jag:.12,colour:0x75614a});looked(stand(k,root,0xa4a8ac,'potatoes'),data);block(x,z,.6,.6);
      const c=C.kit(x0+1.2,0,z0+.56);C.chest(c,x0+1.2,.01,z0+.54,.92,{});C.coil(c,x0+1.95,.02,z0+.42,.13,6,.016);stand(c,root,0x9297a0,'chest');block(x0+1.2,z0+.54,1.05,.66);C.shade([[x,z,.4,.4,1],[x0+1.2,z0+.56,.66,.46,1]],root,.02,SHADE)}
    function craftTelescope(g,data){
      const C=craft,k=C.kit(0,1.2,0),B=(u,v,p)=>{const m=.55+.75*Math.pow(Math.abs(Math.sin(u*Math.PI*2+.5)),4);return [.085*m,.058*m,.021*m]},y=1.4,at=t=>[0,y-t*.05,-t],tube=(a,b,rad,c)=>k.pole([at(a),at((a+b)/2),at(b)],rad,{sides:18,wobble:0,colour:c,cut:0x0c0b0a});
      tube(-.46,-.18,.03,B);tube(-.2,.08,.037,B);tube(.05,.46,.046,(u,v,p)=>{const m=.8+.3*C.noise(p[0]*30,p[1]*30,p[2]*9);return [.055*m,.026*m,.018*m]});for(const [t,q] of [[-.46,.036],[-.2,.043],[.06,.052],[.44,.053]])tube(t-.016,t+.02,q,B);
      k.lathe(0,1.24,0,[[.03,0],[.034,.02],[.018,.04],[.014,.09],[.022,.1],[.02,.125]],B,{sides:12});for(let i=0;i<3;i++){const a=i*2.094+.5;k.pole([[Math.cos(a)*.04,1.25,Math.sin(a)*.04],[Math.cos(a)*.13,.7,Math.sin(a)*.13],[Math.cos(a)*.27,.0,Math.sin(a)*.27]],v=>.018-.004*v,{sides:7,colour:0x4a3727,wobble:.04});k.pole([[Math.cos(a)*.12,.62,Math.sin(a)*.12],[0,.6,0]],.006,{sides:5,colour:0x6d5426,wobble:0})}
      looked(stand(k,g,0xa8acb2,'telescope'),data);C.shade([[0,0,.36,.36,.8]],g,.02,SHADE)}
    // The longboat: canvas stretched over ribs and stringers, sharp at both ends, painted, upside up on her trestles.
    function craftBoat(g,data){
      const C=craft,k=C.kit(0,.95,0),L=4.2,B=.6,at=(u,t,i=0)=>{const a=u*2-1,s=Math.abs(a),e=Math.pow(Math.sin(Math.PI*Math.min(.9995,Math.max(.0005,t))),.62),b=Math.max(.008,B*e-i),end=Math.pow(Math.abs(t*2-1),3),low=.66+.2*end+i,top=1.12+.2*Math.pow(Math.abs(t*2-1),2.2);return [(t-.5)*(L+.18*s*0),low+(top-low)*Math.pow(s,1.9),Math.sign(a)*b*Math.pow(Math.sin(s*Math.PI/2),.72)]};
      const paint=s=>s>.84?[.075,.13,.165]:s>.76?[.33,.09,.06]:[.4,.41,.4];k.grid(28,52,(u,v)=>at(u,v),(u,v,p)=>{const s=Math.abs(u*2-1),rib=Math.abs((v*17)%1-.5)>.4?.86:1,str=Math.abs((s*5.5)%1-.5)>.42?.9:1,w=(.88+.2*C.noise(p[0]*4,p[1]*7,p[2]*4))*rib*str,d=smooth(.95,.72,p[1])*.3;return paint(s).map((c,i)=>c*w*(1-d*[.8,1,1.2][i]))},{plain:true,uv:(u,v)=>[u*2,v*5]});
      k.grid(24,40,(u,v)=>at(u,.01+.98*v,.012),(u,v,p)=>{const m=.8+.25*C.noise(p[0]*3,p[1]*5,p[2]*3)-.25*(1-Math.abs(u*2-1));return [.21*m,.2*m,.165*m]},{plain:true,uv:(u,v)=>[u*2,v*5]});
      const wood=[0x6d5842,0x5f4d39,0x776149];for(let i=1;i<17;i++){const t=.045+i*.0535;k.pole(Array.from({length:13},(_,j)=>at(j/12,t,.024)),.0095,{sides:5,colour:wood[i%3],wobble:.05})}for(const u of [.12,.24,.38,.62,.76,.88])k.pole(Array.from({length:22},(_,j)=>at(u,.03+.94*j/21,.034)),.009,{sides:5,colour:0x6a553f,wobble:.05});
      for(const s of [0,1]){k.pole(Array.from({length:30},(_,j)=>{const p=at(s,.004+.992*j/29);return [p[0],p[1]+.004,p[2]]}),.022,{sides:7,colour:0x4f6e7a,wobble:.04})}k.pole(Array.from({length:26},(_,j)=>{const p=at(.5,j/25);return [p[0],p[1]-.02,0]}),.024,{sides:6,colour:0x54432f});for(const t of [0,1])k.pole([0,.5,1].map(q=>{const a=at(.5,t),b=at(1,t);return [a[0]+(t?1:-1)*(.02+.05*q),a[1]+(b[1]+.07-a[1])*q,0]}),.028,{sides:7,colour:0x4f6e7a,cut:0x54432f});
      for(const x of [-1.15,-.38,.42,1.2]){const p=at(1,x/L+.5,.02);k.plank(x,1.0,0,.18,.03,p[2]*2-.03,{colour:0x6f5a44,wear:.005})}k.pole([[-1.5,1.075,.12],[-.4,1.05,.1],[.9,1.055,.13]],.021,{sides:7,colour:0x7b664c});k.grid(4,5,(u,v)=>[.86+.68*v,1.058+.006*Math.sin(u*Math.PI),.13+(u-.5)*.14*Math.pow(Math.sin(Math.PI*(.2+.7*v)),.5)],()=>[.17,.135,.09]);k.pole([[-1.4,1.06,-.1],[1.1,1.05,-.14]],.021,{sides:7,colour:0x6f5b43});C.coil(k,1.5,.86,0,.1,6,.012);
      looked(stand(k,g,0x9fa5aa,'longboat'),data);const tr=C.kit(0,.3,0);for(const x of [-1.25,1.25]){tr.plank(x,.63,0,.11,.09,1.0,{colour:0x5f513f,wear:.012});for(const e of [-1,1])for(const f of [-1,1])tr.pole([[x+f*.02,.62,e*.34],[x+f*.17,-.01,e*.46]],.032,{sides:6,colour:0x5a4c3b,cut:0x7a6a54})}stand(tr,g,0x989da4,'trestles');C.shade([[0,0,2.1,.62,1.05]],g,.013,SHADE);
      // creels, a coil and a pair of oars by the wall
      const y=C.kit(ROOM.cx,0,zy+.4);C.creel(y,x0+.38,.01,zy+1.75,1);C.creel(y,x0+.36,.01,zy+2.3,.8);C.coil(y,x0+.4,.02,zy+2.95,.17,7,.02);C.oar(y,[x1-.3,.02,zy+2.0],[x1-.02,1.5,zy+2.5]);C.oar(y,[x1-.3,.02,zy+2.2],[x1-.02,1.45,zy+2.85]);C.cask(y,x1-.42,.0,z0-.62,.72);stand(y,root,0x8e939b,'gear')}
    // The painted view, on a ring about the front of the house, a dome over it, and the same picture in the little south window.
    function paintedView(){
      const {cx}=ROOM,g=new THREE.Group(),far=new THREE.Group();for(const [o,p] of [[g,root],[far,outside]]){o.position.set(cx,0,z0);p.add(o)}
      const dusk=own(canvasTexture((c,W,H)=>{const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#54627b');s.addColorStop(.4,'#8d8e99');s.addColorStop(HORIZON-.005,'#c0a48e');s.addColorStop(HORIZON+.005,'#4d5a66');s.addColorStop(.7,'#4c5636');s.addColorStop(1,'#5a6238');c.fillStyle=s;c.fillRect(0,0,W,H)},16,512)),air=own(new THREE.MeshBasicMaterial({map:dusk,side:THREE.BackSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,far);ring.name='tristan-view';ring.raycast=()=>{};
      const high=own(canvasTexture((c,W,H)=>{const a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,'#43516d');a.addColorStop(1,'#54627b');c.fillStyle=a;c.fillRect(0,0,W,H)},64,64)),dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:high,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,far);dome.raycast=()=>{};
      // The south window: the cliffs, through four small panes set deep in the wall.
      const w=new THREE.Group();w.position.set(cx,1.55,z1-.24);root.add(w);const pane=own(new THREE.MeshBasicMaterial({color:0x57604a,fog:false})),glass=mark(add(own(new THREE.PlaneGeometry(.92,.7)),pane,0,0,-.012,w),card('south'));glass.rotation.y=Math.PI;glass.name='tristan-south';
      const k=craft.kit(),P={wear:.003,colour:0x486a78};for(const s of [-1,1]){k.plank(s*.48,0,-.035,.06,.82,.07,P);k.plank(0,s*.38,-.035,1.02,.06,.07,P)}k.plank(0,0,-.03,.03,.72,.04,P);k.plank(0,.02,-.03,.94,.025,.04,P);k.plank(0,-.43,-.07,1.16,.04,.16,{wear:.005,colour:0x6d6150});stand(k,w,0x9ea4ac,'sash');
      // The picture runs north, east, south, west; the ring is seen from inside, so it is laid on turned about.
      try{new THREE.TextureLoader().load(`${pictures}tristan-view.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.repeat.x=-1;texture.anisotropy=8;own(texture);air.map=texture;air.needsUpdate=true;
        const cut=own(texture.clone());cut.repeat.set(.1,.47);cut.offset.set(.455,.37);cut.needsUpdate=true;pane.map=cut;pane.color.set(0x8c8c8c);pane.needsUpdate=true})}catch(e){}
      sails=SHIPS.map(ship=>{const tex=own(canvasTexture((c,W,H)=>drawShip(c,W,H,ship),320,256)),a=ship.x*.05,sail=add(own(new THREE.PlaneGeometry(2.0,1.6)),own(new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false,opacity:0,color:0x8c8884})),Math.sin(a)*(R-1),EYE+.68,-Math.cos(a)*(R-1),g);sail.rotation.y=-a;sail.raycast=()=>{};sail.visible=false;sail.userData.rise=0;sail.userData.a=a;return sail})}
    // A two-masted schooner under all plain sail with the low sun on her, or a steam yacht with her funnel between the masts.
    function drawShip(c,W,H,ship){
      c.clearRect(0,0,W,H);const X=x=>W*(.5+x/58),Y=y=>H*(.95-y/42),path=p=>{c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](X(q[0]),Y(q[1])));c.closePath();c.fill()},line=(a,b,w)=>{c.lineWidth=w;c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.lineTo(X(b[0]),Y(b[1]));c.stroke()},DK='#2b2624',st=!!ship.funnel;
      c.fillStyle=DK;path([[-20,5.6],[-18,0],[17,0],[20.5,6.6],[8,4.6],[-8,4.4]]);c.fillStyle='#8f8676';path([[-19.6,4.7],[-19.4,4],[19.4,5.2],[19.9,6],[8,4.1],[-8,3.9]]);c.strokeStyle=DK;line([20,6.4],[28,10],3);
      const cloth=(p,q=1)=>{const xs=p.map(a=>a[0]),g=c.createLinearGradient(X(Math.min(...xs)),0,X(Math.max(...xs)),0);g.addColorStop(0,`rgba(232,212,176,${q})`);g.addColorStop(.6,`rgba(206,188,158,${q})`);g.addColorStop(1,`rgba(140,130,116,${q})`);c.fillStyle=g;path(p)},masts=st?[[-9,30],[11,29]]:[[-6,36],[8,34]];
      for(const [m,h] of masts){c.strokeStyle=DK;line([m,4],[m-.5,h],2.6);const top=h*.68,b=st?8:m<0?13:10.5;cloth([[m-.6,6.4],[m-.6,top],[m-b*.62,top+4.4],[m-b,7]],st?.9:1);c.strokeStyle='#4a3f36';line([m-.4,6.2],[m-b-.6,6.7],1.8);line([m-.4,top],[m-b*.64,top+4.6],1.6);if(!st)cloth([[m-.5,top+1.4],[m-.6,h-1],[m-b*.58,top+5]])}
      if(!st){const m=8;for(const [y0,y1,w0,w1] of [[23,28.4,5.6,4.6],[28.8,33,4.4,3.4]]){cloth([[m-w0,y0],[m-w1,y1],[m+w1,y1],[m+w0,y0]]);c.strokeStyle='#4a3f36';line([m-w1,y1],[m+w1,y1],1.4)}}
      cloth([[masts[1][0]+.5,25],[26,9.6],[13,7]]);cloth([[masts[1][0]+1.5,20],[20.5,8],[12,6.6]]);
      if(st){c.fillStyle='#322b28';path([[-1.4,4],[-1.8,17],[2,17],[2.2,4]]);c.fillStyle='#a9947a';c.fillRect(X(-1.8),Y(16),X(2.1)-X(-1.8),4);for(let i=0;i<26;i++){const t=i/26,r=W*(.016+.05*t),x=X(0-24*t),y=Y(18.5+9*Math.pow(t,.6)+Math.sin(i*1.7)*.6),g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,`rgba(74,68,68,${.42*(1-t)})`);g.addColorStop(1,'rgba(74,68,68,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}}
      c.strokeStyle='rgba(43,38,36,.7)';for(const [m,h] of masts)for(const d of [-3,3])line([m+d,5],[m-.4,h*.7],.8)}


    // ---------- the cottage and its yard ----------
    function buildCottage(){
      root=new THREE.Group();root.name='tristan';root.position.y=LIFT;outside=new THREE.Group();outside.name='tristan-outside';root.add(outside);landed=false;const {cx,cz,w,d,h}=ROOM;dims.clear();craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1816})||null;if(craft)return planByHand();
      let k=11;const r=()=>(k=(k*9301+49297)%233280)/233280;
      const stoneTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#34302c';c.fillRect(0,0,W,H);let y=0;while(y<H){const sh=22+r()*18;let x=-r()*40;while(x<W){const sw=30+r()*46,v=92+r()*40,t=r()*12;c.fillStyle=`rgb(${v+t},${v},${v-8-t})`;c.fillRect(x+3,y+3,sw-6,sh-5);c.fillStyle='rgba(255,255,255,.06)';c.fillRect(x+3,y+3,sw-6,3);x+=sw}y+=sh}},256,256));
      stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;stoneTex.repeat?.set?.(3,1.2);
      const floorTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#6a5038';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=32){c.fillStyle=`rgba(${30+((x*5)%30)},20,10,.4)`;c.fillRect(x,0,2,H)}},256,256));
      floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat?.set?.(4,3);
      const grassTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#4e6b38';c.fillRect(0,0,W,H);for(let i=0;i<1400;i++){c.fillStyle=`rgba(${40+r()*50},${80+r()*50},${30+r()*30},.5)`;c.fillRect(r()*W,r()*H,1.5,3+r()*4)}},256,256));
      grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping;grassTex.repeat?.set?.(6,4);
      const stone=std({color:0x8a857c,map:stoneTex,roughness:.95}),lime=std({color:0xe9e4d6,roughness:.95}),floor=std({color:0x8a6a4a,map:floorTex,roughness:.85}),
        thatch=std({color:0x8a7444,roughness:1}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),grass=std({color:0x6a8a50,map:grassTex,roughness:1});
      // Ground: the yard's grass, and the cottage's boards.
      box(w+2,.3,YARD+2,grass,cx,-.15,zy+YARD/2-.5,root);box(w,.3,d,floor,cx,-.149,cz,root);
      // Walls of stone, limewashed inside (thin skins on the inner faces), and the north wall cut for the door and window.
      const T=.4,wallAt=(width,height,x,y,z,inner,axis)=>{box(axis==='x'?width:T,height,axis==='x'?T:width,stone,x,y,z,root);
        if(inner)box(axis==='x'?width:.02,height,axis==='x'?.02:width,lime,x+(axis==='z'?inner*(T/2+.011):0),y,z+(axis==='x'?inner*(T/2+.011):0),root)};
      wallAt(w+T,h,cx,h/2,z1,-1,'x');wallAt(d,h,x0,h/2,cz,1,'z');wallAt(d,h,x1,h/2,cz,-1,'z');
      // The north wall in pieces: west of the window, under and over it, between window and door, over the door, east of the door.
      const wl=WINDOW.x-WINDOW.w/2,wr=WINDOW.x+WINDOW.w/2,dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2;
      const piece=(a,b,y0,y1)=>wallAt(b-a,y1-y0,(a+b)/2,(y0+y1)/2,z0,1,'x');
      piece(x0-T/2,wl,0,h);piece(wl,wr,0,WINDOW.sill);piece(wl,wr,WINDOW.top,h);piece(wr,dl,0,h);piece(dl,dr,2.1,h);piece(dr,x1+T/2,0,h);
      // The window's frame and the sill (where the book is left), and the door standing open into the room.
      const frame=std({color:0x2f5a6a,roughness:.7});
      for(const fx of [wl,wr])box(.06,WINDOW.top-WINDOW.sill,.12,frame,fx,(WINDOW.sill+WINDOW.top)/2,z0+.14,root);box(WINDOW.w,.06,.12,frame,WINDOW.x,WINDOW.top,z0+.14,root);box(.04,WINDOW.top-WINDOW.sill,.04,frame,WINDOW.x,(WINDOW.sill+WINDOW.top)/2,z0+.14,root);
      sill=new THREE.Group();sill.position.set(WINDOW.x+.3,WINDOW.sill+.03,z0+.28);root.add(sill);box(WINDOW.w+.1,.05,.36,lime,-.3,-.025,-.06,sill);
      const leaf=new THREE.Group();leaf.position.set(dr-.04,0,z0+.22);leaf.rotation.y=-1.9;root.add(leaf);box(DOOR.w-.08,2.05,.06,frame,-(DOOR.w-.08)/2,1.03,0,leaf);
      for(const fx of [dl,dr])box(.08,2.12,.44,wood,fx,1.06,z0,root);box(DOOR.w+.16,.1,.44,wood,DOOR.x,2.12,z0,root);
      // The ceiling's beams, and a roof of thatch over the whole, seen from the yard.
      box(w,.06,d,std({color:0x8a7458,roughness:.9}),cx,h-.03,cz,root);for(let i=0;i<5;i++)mark(box(.14,.16,d,wood,x0+.8+i*(w-1.6)/4,h-.12,cz,root),card('beams'));
      for(const side of [-1,1]){const slope=box(w+.8,.25,d/2+.9,thatch,cx,h+.65,cz+side*(d/4+.15),root);slope.rotation.x=side*.5}
      box(w+.8,.3,.3,thatch,cx,h+1.2,cz,root);
      furnish(wood);
      buildSouthWindow();buildHearth(stone,wood);buildTable(cx-.5,cz+.15,wood);buildWheel(wood);buildTelescope();buildYard(stone,wood);buildView();
      // The potatoes, in a sack by the door.
      const sack=add(own(new THREE.CylinderGeometry(.26,.3,.6,10)),std({color:0x9a8460,roughness:1}),DOOR.x+.95,.3,z0+.55,root);mark(sack,card('potatoes'));
      const spud=std({color:0xa8865a,roughness:.9});for(let i=0;i<5;i++)add(own(new THREE.SphereGeometry(.06,8,6)),spud,DOOR.x+.95+(r()-.5)*.25,.62,z0+.55+(r()-.5)*.25,root);block(DOOR.x+.95,z0+.55,.6,.6);
      finish();
    }
    // The same, made by hand, in pieces, so that a reader still at the bottles' shelf does not wait on it.
    function planByHand(){
      const wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      sill=new THREE.Group();sill.position.set(WINDOW.x+.3,WINDOW.sill+.03,z0+.2);root.add(sill);
      pending=[()=>{layGround();layWalls(card('edge'))},()=>raiseFront(),()=>lineRoom(),()=>{hangFrames();raiseHearth()},()=>furnish(wood),()=>{buildTable(ROOM.cx-.5,ROOM.cz+.15,wood);buildWheel(wood);buildTelescope()},()=>{craftStores(card('potatoes'));buildYard()},()=>{grow();paintedView()},()=>finish()]}
    function furnish(wood){
      const {cx,cz}=ROOM;
      // The cottage's front, outside: a name board over the door.
      const board=craft?sign(root,'TRISTAN DA CUNHA','Edinburgh of the Seven Seas',1.24,.24,ROOM.cx+.12,1.86,z0-.26):sign(root,'TRISTAN DA CUNHA','Edinburgh of the Seven Seas',2.2,.37,ROOM.cx-.1,2.42,z0-.22);board.rotation.y=Math.PI;mark(board,card('village'));
      // Blocks for the walls (the door is a gap in the north one: see allowed).
      // Inside: the sign, the shelves, the hearth, the table, the wheel and the potatoes.
      mark(sign(root,'TRISTAN DA CUNHA','The most remote inhabited island in the world',2.6,.42,cx,2.35,z1-.25),card('sign')).rotation.y=Math.PI;
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.05,1.95];
      for(const group of groups){
        const per=group.books.length>4?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(1.0,(group.length-.3)/Math.max(1,per));
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{...shelfSpot(group,offset),y:ROWS[row]},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1),s=shelfSpot(group,0,.36),top=group.wall==='west'?rows.at(-1)+.66:1.92,label=sign(root,group.name,group.sub,2.2,.36,0,top,0);
        if(craft){plankShelf(s,group,rows);if(group.wall==='west'){block(s.x,s.z,.7,group.length+.2);label.position.set(x0+.26,top,s.z);label.rotation.y=Math.PI/2}else{block(s.x,s.z,group.length+.2,.7);label.position.set(s.x,top,z1-.26);label.rotation.y=Math.PI}}
        else if(group.wall==='west'){for(const y of rows)box(.34,.05,group.length,wood,s.x,y-.46,s.z,root);block(s.x,s.z,.7,group.length+.2);label.position.set(x0+.23,top,s.z);label.rotation.y=Math.PI/2}
        else{for(const y of rows)box(group.length,.05,.34,wood,s.x,y-.46,s.z,root);block(s.x,s.z,group.length+.2,.7);label.position.set(s.x,top,z1-.23);label.rotation.y=Math.PI}
        mark(label,card(group.key));
      }
      // The pictures: Earle's Solitude west of the window, Glass's house between window and door, the island from space east
      // of the door; the birds and the stamp on the east wall either side of the hearth.
      hang('solitude',x0+1.05,1.75,z0+.24,0,1.0);hang('glass',ROOM.cx+.12,1.65,z0+.24,0,.8);hang('space',ROOM.cx+3.05,1.85,z0+.24,0,.95);
      hang('thrush',x1-.24,1.85,cz-2.0,-Math.PI/2,.55);hang('bunting',x1-.24,1.9,cz+1.55,-Math.PI/2,.5);hang('stamp',x1-.24,1.95,cz+2.25,-Math.PI/2,.38);
    }
    function finish(){
      const {cx,cz}=ROOM;
      // The evening sun, low in the north-west (the sun is north here), and the fire's glow.
      const sun=new THREE.DirectionalLight(0xffcf9a,1.25);sun.position.set(cx-30,9,cz-26);sun.target.position.set(cx,0,cz);sun.userData.shines=()=>contains(player.pos.x,player.pos.z);root.add(sun);root.add(sun.target);
      fireLight=new THREE.PointLight(0xff9a4a,2.2,9,2);fireLight.position.set(x1-.75,.7,cz);root.add(fireLight);
      if(wasFound())leaveBook();
      placeVisitorsBook?.({parent:root,x:cx-2.65,z:cz+1.5,mark,own,...craft?{wood:std({color:0x3a2c20,roughness:.8})}:{}});
      scene.add(root);
    }
    function shelfSpot(group,offset,inset=.3){
      const {cx,cz}=ROOM;if(group.wall==='south')return {x:cx+group.along+offset,z:z1-inset,yaw:Math.PI};
      return {x:x0+inset,z:cz+group.along+offset,yaw:Math.PI/2}}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,tristan:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    // A framed picture from assets/pictures: a mount until the picture arrives, then the picture at its own shape.
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'tristan-picture',picture:key,title:p.title,author:CARDS[p.card][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.1,height+.1,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.1)/(height+.1)}})}catch(e){}
      return g}
    // The small south window between the shelves, on the cliffs behind the village.
    function buildSouthWindow(){
      const {cx}=ROOM,g=new THREE.Group();g.position.set(cx,1.55,z1-.24);root.add(g);
      const view=own(canvasTexture((c,W,H)=>{const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#7c8aa6');sky.addColorStop(1,'#d8b89a');c.fillStyle=sky;c.fillRect(0,0,W,H);
        c.fillStyle='rgba(240,240,245,.85)';c.beginPath();c.ellipse(W*.5,H*.12,W*.6,H*.14,0,0,7);c.fill();
        c.fillStyle='#3e5a36';c.beginPath();c.moveTo(0,H);c.lineTo(0,H*.32);for(let x=0;x<=W;x+=8)c.lineTo(x,H*(.26+.05*Math.sin(x*.05)+.03*Math.sin(x*.17)));c.lineTo(W,H);c.fill();
        c.fillStyle='rgba(30,40,30,.45)';for(let i=0;i<9;i++){const x=W*(i+.5)/9;c.fillRect(x,H*.3,3,H*.5)}
        c.fillStyle='#5f7d45';c.fillRect(0,H*.82,W,H*.18)},256,192));
      mark(add(own(new THREE.PlaneGeometry(.9,.68)),own(new THREE.MeshBasicMaterial({map:view,fog:false})),0,0,-.01,g),card('south')).rotation.y=Math.PI;
      const frame=std({color:0x2f5a6a,roughness:.7});box(1.02,.06,.08,frame,0,.37,0,g);box(1.02,.06,.08,frame,0,-.37,0,g);box(.06,.8,.08,frame,-.48,0,0,g);box(.06,.8,.08,frame,.48,0,0,g);box(.03,.7,.04,frame,0,0,0,g);
    }
    // The hearth in the east wall: a stone chimney breast, a fire of embers that flickers, a kettle on its hook.
    function buildHearth(stone,wood){
      const {cz}=ROOM,g=new THREE.Group();g.position.set(x1-.45,0,cz);root.add(g);const data=card('hearth');
      for(const part of [box(.5,ROOM.h,.4,stone,0,ROOM.h/2,-.85,g),box(.5,ROOM.h,.4,stone,0,ROOM.h/2,.85,g),box(.5,ROOM.h-1.1,1.3,stone,0,1.1+(ROOM.h-1.1)/2,0,g),box(.7,.08,2.1,wood,-.05,1.15,0,g)])mark(part,data);
      box(.4,.1,1.3,std({color:0x2a2420,roughness:1}),.02,.05,0,g);
      fire=add(own(new THREE.SphereGeometry(.22,10,6,0,Math.PI*2,0,Math.PI/2)),std({color:0x3a1a0a,emissive:0xff6a1a,emissiveIntensity:1.6,roughness:1}),0,.1,0,g);fire.scale.set(1,.5,1.6);mark(fire,data);
      for(let i=0;i<3;i++){const log=add(own(new THREE.CylinderGeometry(.04,.05,.6,6)),std({color:0x3a2a1a,roughness:1}),0,.14,(i-1)*.14,g);log.rotation.x=Math.PI/2;log.rotation.z=(i-1)*.3}
      const iron=std({color:0x2a2622,metalness:.4,roughness:.6}),hob=std({color:0x5a554e,roughness:1});for(const sz of [-.42,.42])box(.3,.26,.16,hob,-.02,.13,sz,g);for(const sx of [-.08,.06])box(.025,.025,1.0,iron,sx,.27,0,g);
      const pot=add(own(new THREE.CylinderGeometry(.14,.12,.2,14)),iron,0,.39,.12,g);mark(pot,data);
      block(x1-.45,cz,.7,2.2);
    }
    // The table with the lamp and the bottle home, and two chairs that are the library's seats.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{box(1.6,.05,.95,wood,0,.76,0,g);for(const [lx,lz] of [[-.72,-.4],[.72,-.4],[-.72,.4],[.72,.4]])box(.06,.75,.06,wood,lx,.375,lz,g);
      box(1.4,.012,.75,std({color:0xcfc6b0,roughness:.95}),0,.79,0,g);
      // A knitted pair of socks and a mug, and the lamp.
      box(.24,.03,.1,std({color:0x6a5a48,roughness:1}),-.45,.81,.2,g);add(own(new THREE.CylinderGeometry(.045,.04,.1,12)),std({color:0xe8e2d2,roughness:.5}),-.2,.85,-.2,g);
      const brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});add(own(new THREE.CylinderGeometry(.06,.08,.06,12)),brass,-.55,.83,-.15,g);
      add(own(new THREE.CylinderGeometry(.06,.05,.18,12,1,true)),std({color:0xfff4d6,emissive:0xffc070,emissiveIntensity:1.3,transparent:true,opacity:.8}),-.55,.95,-.15,g)}
      // The bottle home: the same ship in its cradle, a brass plate, and the sign behind it.
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'tristan-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.38,.88,.12);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plate,roughness:.5,metalness:.3}),0,-.1,.065,b);
      const signTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a057';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 40px Georgia';c.fillText('THE WAY HOME',W/2,66);c.font='italic 32px Georgia';c.fillText('look into the bottle',W/2,112);c.font='bold 28px Georgia';c.fillText('THE LONG CORRIDOR',W/2,150)},420,180));
      const signMat=std({map:signTex,roughness:.45,metalness:.35}),brassMat=std({color:0xb08d3a,metalness:.6,roughness:.4}),signParts=[];
      for(const side of [1,-1]){const face=add(own(new THREE.PlaneGeometry(.36,.155)),signMat,0,.12,-.13+side*.004,b);if(side<0)face.rotation.y=Math.PI;signParts.push(face)}
      signParts.push(box(.37,.165,.006,brassMat,0,.12,-.13,b),box(.012,.14,.012,brassMat,0,-.03,-.13,b),box(.09,.012,.05,brassMat,0,-.1,-.13,b));
      for(const part of [body,neck,hull,label,...signParts])mark(part,exit);
      block(x,z,1.8,1.15);
      for(const side of [-1,1]){const chair=new THREE.Group();chair.position.set(x+side*1.15,0,z);chair.rotation.y=side*Math.PI/2;root.add(chair);
        const parts=craft?[craftChair(chair)]:[box(.44,.04,.42,wood,0,.46,0,chair),box(.44,.55,.035,wood,0,.8,.2,chair)];if(!craft)for(const [lx,lz] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.035,.46,.035,wood,lx,.23,lz,chair);
        block(x+side*1.15,z,.5,.5);registerSeat?.(parts,chair,new THREE.Vector3(0,1.18,-.05),side*Math.PI/2,{title:'A chair at the table',author:'Sit at the cottage table and read one of the island’s books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part)}
    }
    // A spinning wheel by the hearth.
    function buildWheel(wood){
      const g=new THREE.Group();g.position.set(x1-1.25,0,ROOM.cz-1.45);g.rotation.y=.5;root.add(g);const data=card('wheel');if(craft){craftWheel(g,data);block(x1-1.25,ROOM.cz-1.45,.7,.9);return}
      const rim=add(own(new THREE.TorusGeometry(.32,.02,6,28)),wood,0,.72,0,g);rim.rotation.y=Math.PI/2;mark(rim,data);
      for(let i=0;i<6;i++){const spoke=box(.015,.62,.015,wood,0,.72,0,g);spoke.rotation.x=i*Math.PI/6}
      for(const part of [box(.05,.06,.9,wood,0,.32,.15,g),box(.04,.7,.04,wood,0,.36,-.05,g),box(.04,.5,.04,wood,0,.26,.5,g)])mark(part,data);
      add(own(new THREE.SphereGeometry(.07,8,6)),std({color:0xe8e0cc,roughness:1}),0,.82,.5,g);block(x1-1.25,ROOM.cz-1.45,.7,.9);
    }
    // The telescope on its stand at the north window: the secret.
    function buildTelescope(){
      const g=new THREE.Group();g.position.set(WINDOW.x-.15,0,z0+.75);root.add(g);const brass=std({color:0xb08d3a,metalness:.65,roughness:.35}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      const data={type:'tristan-telescope',title:CARDS.telescope[0],author:CARDS.telescope[1],action:'LOOK THROUGH'};if(craft){craftTelescope(g,data);block(WINDOW.x-.15,z0+.75,.5,.5);return}
      const parts=[];for(let i=0;i<3;i++){const leg=box(.03,1.15,.03,wood,Math.cos(i*2.1)*.18,.55,Math.sin(i*2.1)*.18,g);leg.rotation.set(Math.sin(i*2.1)*.16,0,-Math.cos(i*2.1)*.16);parts.push(leg)}
      const tube=add(own(new THREE.CylinderGeometry(.035,.05,.85,14)),brass,0,1.18,0,g);tube.rotation.x=Math.PI/2-.08;parts.push(tube,add(own(new THREE.CylinderGeometry(.055,.055,.08,14)),brass,0,1.21,-.4,g));parts[4].rotation.x=Math.PI/2;
      for(const part of parts)mark(part,data);block(WINDOW.x-.15,z0+.75,.5,.5);
    }
    // The yard: a stone wall round it, a longboat on trestles, flax.
    function buildYard(stone,wood){
      const {cx}=ROOM,data=card('edge'),wh=.85;if(craft){const g=new THREE.Group();g.position.set(cx-1.3,0,zy+2.1);root.add(g);craftBoat(g,card('longboat'));block(cx-1.3,zy+2.1,4.4,1.4);for(const [fx,fz] of [[x1-.7,zy+.7],[x1-1.15,zy+.55],[x0+.6,zy+.6]])block(fx,fz,.5,.5);return}
      for(const part of [box(ROOM.w+.4,wh,.4,stone,cx,wh/2,zy,root),box(.4,wh,YARD,stone,x0-.1,wh/2,zy+YARD/2,root),box(.4,wh,YARD,stone,x1+.1,wh/2,zy+YARD/2,root)])mark(part,data);
      const g=new THREE.Group();g.position.set(cx-1.3,0,zy+2.1);root.add(g);const lb=card('longboat');
      const canvas=std({color:0xe6dfcc,roughness:.9}),blue=std({color:0x2f5a6a,roughness:.8});
      const hullGeo=own(new THREE.SphereGeometry(1,24,10,0,Math.PI*2,Math.PI/2,Math.PI/2));const shell=add(hullGeo,canvas,0,.95,0,g);shell.scale.set(2.1,.45,.62);mark(shell,lb);
      const inner=add(hullGeo,std({color:0x6a4a2e,roughness:.85,side:THREE.BackSide}),0,.95,0,g);inner.scale.set(2.06,.43,.6);mark(inner,lb);
      for(const tx of [-1.1,-.3,.5,1.2])mark(box(.12,.04,1.2*Math.sqrt(1-(tx/2.1)**2),wood,tx,.9,0,g),lb);
      for(const sx of [-1.3,1.3]){for(const sz of [-.35,.35])box(.08,.6,.08,wood,sx,.3,sz,g);box(.08,.08,.9,wood,sx,.6,0,g)}
      add(own(new THREE.CylinderGeometry(.02,.02,.5,6)),blue,1.95,1.12,0,g).rotation.z=.6;
      const oar=box(2.6,.04,.08,wood,.2,1.0,.1,g);oar.rotation.y=.08;block(cx-1.3,zy+2.1,4.4,1.4);
      const flax=std({color:0x4a6a38,roughness:.9,side:THREE.DoubleSide});
      for(const [fx,fz] of [[x1-.7,zy+.7],[x1-1.5,zy+.6],[x0+.6,zy+.6]]){for(let i=0;i<7;i++){const blade=add(own(new THREE.PlaneGeometry(.08,1.1)),flax,fx,.5,fz,root);blade.rotation.set(Math.sin(i)*.35,i*.9,Math.cos(i*1.3)*.3)}block(fx,fz,.5,.5)}
    }
    // The view: the sea from west through north to east under the evening sun in the north-west; the plain running east and
    // west with the village's houses; the cone of 1961 to the east; and behind, to the south, the cliffs and the peak in its
    // cloud. One painted ring all round the yard, a dome of sky, and the ships the telescope finds, out to the north.
    function buildView(){
      const {cx}=ROOM;
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored. North at 0 and W, east at W/4, south at W/2, west at 3W/4.
        let k=31;const r=()=>(k=(k*9301+49297)%233280)/233280,hz=H*HORIZON;
        const sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#3a4a6e');sky.addColorStop(.55,'#8a8aa4');sky.addColorStop(1,'#e6b48a');c.fillStyle=sky;c.fillRect(0,0,W,H);
        // The sun low in the north-west (between 3W/4 and W), and its glow.
        const sx=W*.9;for(const gx of [sx,sx-W]){const glow=c.createRadialGradient(gx,hz-H*.06,4,gx,hz-H*.06,W*.16);glow.addColorStop(0,'rgba(255,226,170,1)');glow.addColorStop(.12,'rgba(255,200,140,.7)');glow.addColorStop(1,'rgba(255,170,120,0)');c.fillStyle=glow;c.fillRect(0,0,W,hz)}
        c.fillStyle='#fff3d6';c.beginPath();c.arc(sx,hz-H*.06,9,0,7);c.fill();
        // Clouds breaking after the gale: long dark bars lit underneath.
        for(let i=0;i<26;i++){const x=r()*W,y=H*(.12+r()*.3),w=60+r()*200;c.fillStyle=`rgba(${70+r()*40},${70+r()*40},${96+r()*40},.55)`;c.beginPath();c.ellipse(x,y,w,7+r()*9,0,0,7);c.fill();c.fillStyle='rgba(255,200,150,.25)';c.beginPath();c.ellipse(x,y+6,w*.8,3,0,0,7);c.fill()}
        // The sea, with the swell, and the sun's path on it.
        const sea=c.createLinearGradient(0,hz,0,H);sea.addColorStop(0,'#4a5e7a');sea.addColorStop(1,'#1c2a3e');c.fillStyle=sea;c.fillRect(0,hz,W,H-hz);
        c.fillStyle='rgba(255,226,170,.45)';for(let i=0;i<80;i++)c.fillRect(sx-W*.03+r()*W*.06,hz+r()*H*.1,6+r()*24,1.2);
        c.fillStyle='rgba(255,255,255,.4)';for(let i=0;i<140;i++)c.fillRect(r()*W,hz+H*.01+r()*H*.08,3+r()*10,1);
        // The south: the cliffs behind the plain, steep and green-black, with the peak's cone above them in its cloud.
        const ridge=(from,to,top,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(W*from,H);for(let t=0;t<=1.0001;t+=.01){const x=from+(to-from)*t,edge=Math.min(1,Math.min(t,1-t)*9);c.lineTo(W*x,hz-H*top*edge+H*.012*Math.sin(t*47)+H*.008*Math.sin(t*13))}c.lineTo(W*to,H);c.fill()};
        // The peak's cone, behind and above the cliffs.
        c.fillStyle='#4a4e52';c.beginPath();c.moveTo(W*.4,hz-H*.3);c.lineTo(W*.485,hz-H*.47);c.lineTo(W*.515,hz-H*.47);c.lineTo(W*.6,hz-H*.3);c.fill();
        c.fillStyle='rgba(235,235,242,.92)';for(let i=0;i<10;i++){c.beginPath();c.ellipse(W*(.44+r()*.12),hz-H*(.42+r()*.06),W*(.02+r()*.03),H*(.025+r()*.02),0,0,7);c.fill()}
        ridge(.3,.7,.34,'#2e3f2a');
        c.fillStyle='rgba(20,30,20,.35)';for(let i=0;i<40;i++){const x=W*(.32+r()*.36);c.fillRect(x,hz-H*(.05+r()*.25),2,H*.2)}
        // The cone of 1961 to the east, dark, and its lava running to the sea.
        c.fillStyle='#3a3430';c.beginPath();c.moveTo(W*.19,hz+H*.04);c.quadraticCurveTo(W*.205,hz-H*.045,W*.215,hz-H*.05);c.quadraticCurveTo(W*.225,hz-H*.045,W*.24,hz+H*.04);c.fill();c.fillStyle='rgba(80,110,60,.5)';c.beginPath();c.moveTo(W*.2,hz+H*.03);c.quadraticCurveTo(W*.215,hz-H*.01,W*.23,hz+H*.03);c.fill();
        c.fillStyle='#1e1c1c';c.beginPath();c.moveTo(W*.19,hz+H*.06);c.lineTo(W*.16,hz+H*.02);c.lineTo(W*.21,hz+H*.03);c.fill();
        // The plain: green, running along the coast both ways, with the village's houses, white with green and red roofs.
        c.fillStyle='#4f6e3a';c.beginPath();c.moveTo(W*.08,H);c.quadraticCurveTo(W*.14,hz+H*.03,W*.24,hz+H*.02);c.lineTo(W*.76,hz+H*.02);c.quadraticCurveTo(W*.86,hz+H*.03,W*.92,H);c.fill();
        for(let i=0;i<34;i++){const side=r()<.5,x=W*(side?.27+r()*.2:.55+r()*.2),y=hz+H*(.035+r()*.05),s=6+r()*8;c.fillStyle='#e6e2d6';c.fillRect(x,y,s*1.6,s*.8);c.fillStyle=r()<.5?'#4a7a4a':'#8a3a2a';c.beginPath();c.moveTo(x-2,y);c.lineTo(x+s*.8,y-s*.6);c.lineTo(x+s*1.6+2,y);c.fill()}
        c.strokeStyle='rgba(60,56,50,.6)';c.lineWidth=1.5;for(let i=0;i<20;i++){const x=W*(.25+r()*.5),y=hz+H*(.04+r()*.1);c.beginPath();c.moveTo(x,y);c.lineTo(x+40+r()*80,y+r()*4);c.stroke()}
        // The near ground under the yard wall, all round.
        c.fillStyle='#41602f';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,H*(.84+.02*Math.sin(x/W*Math.PI*2*9)+.008*Math.sin(x/W*Math.PI*2*23)));c.lineTo(W,H);c.fill()},4096,512));
      const g=new THREE.Group();g.position.set(cx,0,z0);root.add(g);
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false})),0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#2a3858');gr.addColorStop(1,'#3a4a6e');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:0x2c4a24,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
      // The ships, out to the north, hidden until the telescope finds them.
      sails=SHIPS.map(ship=>{
        const tex=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#2a2420';c.beginPath();c.moveTo(W*.1,H*.74);c.lineTo(W*.9,H*.74);c.lineTo(W*.82,H*.86);c.lineTo(W*.18,H*.86);c.fill();
          const masts=ship.funnel?[.32,.72]:[.36,.62];c.strokeStyle='#3a3028';c.lineWidth=2;for(const m of masts){c.fillStyle='#2a2420';c.fillRect(W*m-1,H*.1,2.5,H*.64);c.fillStyle='#c9b08a';c.beginPath();c.moveTo(W*m,H*.14);c.lineTo(W*(m+.17),H*.68);c.lineTo(W*(m-.02),H*.68);c.closePath();c.fill();c.stroke()}
          if(ship.funnel){c.fillStyle='#1c1a18';c.fillRect(W*.5,H*.46,W*.06,H*.28);c.fillStyle='rgba(80,76,72,.6)';c.beginPath();c.ellipse(W*.58,H*.38,W*.08,H*.06,0,0,7);c.fill()}},96,96));
        const a=ship.x*.05,sail=add(own(new THREE.PlaneGeometry(1.3,1.3)),own(new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false,fog:false,opacity:0})),Math.sin(a)*(R-1),EYE+.47,-Math.cos(a)*(R-1),g);sail.rotation.y=-a;
        sail.raycast=()=>{};sail.visible=false;sail.userData.rise=0;return sail});
    }
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||sillBook||!sill)return;
      sillBook=placeBook(book,{x:0,y:.07,z:0,yaw:0,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.62,.86,.12)),'secret',sill)}

    // ---------- walking ----------
    const inHouse=(x,z)=>x>x0-.3&&x<x1+.3&&z>zy&&z<z1,laid=(x,z)=>x>x0-.4&&x<x1+.4&&z>zy-.3&&z<z1+.4;
    function contains(x,z){return landed?land.onLand(x-ROOM.cx,z-ROOM.cz):inHouse(x,z)}
    function floorAt(x,z){return !contains(x,z)?null:landed&&!laid(x,z)?Math.max(.05,land.floorAt(x-ROOM.cx,z-ROOM.cz)):LIFT}
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42;
      if(landed){
        // Through the gate, or on the plain outside the cottage's walls.
        if(Math.abs(x-DOOR.x)<GATE-rad+.06&&z>zy-1&&z<=zy+rad+.3)return true;
        if(!inHouse(x,z)||x-rad<x0-.3||x+rad>x1+.3||z+rad>z1+.3)return (x+rad<x0-.3||x-rad>x1+.3||z+rad<zy-.2||z-rad>z1+.32)&&!blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ)&&land.open(x-ROOM.cx,z-ROOM.cz,rad)}
      // Through the front door only, between the yard and the cottage.
      // The doorway reaches in as far as the room's own floor begins: until 27 December 2026 a strip between them let nobody out.
      if(z>z0-.45&&z<z0+.24+rad)return Math.abs(x-DOOR.x)<.32;
      if(z<z0){if(x-rad<x0+.15||x+rad>x1-.15||z-rad<zy+.25)return false}
      else if(x-rad<x0+.25||x+rad>x1-.25||z+rad>z1-.25||z-rad<z0+.22)return false;
      return !blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();raiseLand(true);move(DOOR.x,ROOM.cz+1.35,0);playSample?.('pageTurn',.35,.6);
      showNotice('Tristan da Cunha, on an evening after a gale: a stone cottage in the Settlement, its door open on a yard, and beyond the gate the whole plain to walk, at a quarter of its size: go straight ahead, and the signpost past the gate shows the ways, to the village, the volcano of 1961, the Potato Patches and the edge of the Base. The bottle you came through is on the table, to take you back.',17);
      analytics?.track('Room Explored',{room:'tristan'})}
    function leave(){const p=bottles?.standBefore?.('tristan')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function look(){
      const i=looks%SHIPS.length,ship=SHIPS[i];looks++;
      for(const [j,sail] of sails.entries()){sail.visible=j===i;if(j===i)sail.userData.rise=0}
      const first=!wasFound()&&looks>=SHIPS.length;
      if(first){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}leaveBook();analytics?.track('Secret Found',{room:'tristan',secret:'as-many-as-we-require'});
        showNotice(`${ship.text} ${q('many')}, Glass replies. ${q('port')} Three ships from three books, and someone has left An Antarctic Mystery on the window sill.`,18);return}
      showNotice(`${ship.name} (${ship.book}). ${ship.text}`,ship.text.length>220?14:10)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('tristan-'))return false;if(land?.interact(object))return true;
      if(data.type==='tristan-exit'){leave();return true}
      if(data.type==='tristan-telescope'){look();return true}
      if(data.type==='tristan-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'TRISTAN DA CUNHA',title:p.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${p.title}: ${data.author}`,12);return true}
      if(data.type==='tristan-gate'){showNotice(`${data.title}: ${data.author}`,11);return true}
      if(data.type==='tristan-chart'){const found=land.found,left=land.names.length-found.length,text=`The north-western corner of Tristan da Cunha, about three miles from end to end, set out here at a quarter of its size and in its true proportions. The mountain behind it is there to be looked at. ${found.length?`You have found ${found.map(k=>land.places[k][0]).join(', ')}.`:'You have not yet found any of the places on it.'} ${left?`There ${left===1?'is one':`are ${left}`} still to find: the signposts name them.`:'You have found them all.'} The village has been thinned, since at this size its houses would stand shoulder to shoulder.`,credit='Heights from the Copernicus DEM: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, tracks, walls, houses and names © OpenStreetMap contributors, under the Open Database License.';
        if(openCard)openCard({kicker:'TRISTAN DA CUNHA',title:'A chart of the plain',text:`${text}\n\n${credit}`,url:'https://www.openstreetmap.org/copyright'});else showNotice(`${text} ${credit}`,18);return true}
      if(data.type==='tristan-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)buildCottage();while(pending.length)pending.shift()();lastNeeded=time}
    // While the reader is only at the bottles' shelf the cottage is made a piece a frame; looking in finishes it at once.
    function byPieces(){land?.load();if(root&&!pending.length)return false;if(window.libraryMayBuild?.()!==false){if(!root)buildCottage();else pending.shift()()}lastNeeded=time;return true}
    function unload(){
      if(!root)return;land?.end();landed=false;outside=null;chartBoard=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;pending.length=0;flames=[];smokes=[];sails=[];sill=null;sillBook=null;fire=null;fireLight=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('tristan')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(!inside&&near&&byPieces())return;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;raiseLand();if(!inside)return;
      if(landed){land.tick(t,dt,{scene,ambient});chartBoard?.again()}
      const flick=1+.12*Math.sin(t*9)+.07*Math.sin(t*23+1);if(fire)fire.material.emissiveIntensity=(craft?.9:1.6)*flick;for(const [i,f] of flames.entries())f.scale.set(1,1+.16*Math.sin(t*8+i*2.1)+.1*Math.sin(t*19+i),1);for(const m of smokes)m.rotation.z=-.16+.05*Math.sin(t*.5+m.rotation.y);if(fireLight)fireLight.intensity=2.2*flick;
      for(const sail of sails)if(sail.visible&&sail.userData.rise<1){sail.userData.rise=Math.min(1,sail.userData.rise+dt/4);sail.material.opacity=sail.userData.rise}}
    // Under the open sky the camera must see to the mountain; the boards and the yard's stones ring, and the grass does not.
    const sight=(x,z)=>landed&&contains(x,z)?2700:0,surfaceAt=(x,z)=>laid(x,z)?(z>z0?'wood':'stone'):'carpet';
    return {contains,floorAt,allowed,sight,surfaceAt,land,raiseLand,lift:LIFT,get landed(){return landed},interact,update,enter,leave,activate,unload,catalogue,room:ROOM,yard:YARD,door:DOOR,window:WINDOW,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,ships:SHIPS,pictures:PICTURES,
      get built(){return !!root&&!pending.length},get books(){return books.slice()},get found(){return wasFound()},get looks(){return looks},zoneAt:(x,z)=>contains(x,z)?'tristan':null};
  };
})();
