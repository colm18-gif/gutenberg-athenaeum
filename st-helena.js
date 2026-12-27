// St Helena: the lawn of Plantation House on a misty afternoon, reached through the fourth ship in a bottle on the Long
// Corridor's shelf (ships-in-bottles.js, handed `bottles`). Plantation House, built for the East India Company's governors
// in 1792, stands in the green hills in the middle of the island, where Darwin found the vegetation "decidedly British";
// its lawn is where Jonathan lives, the giant tortoise who came from the Seychelles in 1882, already full grown, and is
// thought to be the oldest living land animal. The library has put a small stone garden room at the lawn's edge, open to
// the grass, with the island's books, its pictures and the bottle home; the lawn runs out before it, with Jonathan and two
// other tortoises on it and a bench; all round, painted inside a ring, are the house among its trees, the Norfolk pines,
// the hills going up into cloud towards Diana's Peak, and to the west, far below, the sea (scripts/st-helena-view.py). Two lights: the hazy sun, and
// the lamp in the garden room. Since 27 December 2026 the middle of the island itself is laid round the lawn, to be walked (st-helena-land.js);
// the painted ring is what is seen until its ground has been fetched.
//
// The cards keep to what is attested: found uninhabited by the Portuguese in 1502; the East India Company from 1659;
// Napoleon's exile from October 1815 to his death at Longwood on 5 May 1821, and his body taken to France in 1840; the
// Liberated Africans landed at Rupert's Valley from 1840; the Boer prisoners of 1900 to 1902; Jacob's Ladder; the
// wirebird; the islanders, who call themselves Saints. Every quotation (`QUOTES`) is checked against the library's own
// texts by a test: Darwin, who called in 1836; Cook in 1771; Slocum in 1898, who slept in Plantation House's haunted
// west room.
//
// The secret is Jonathan. He is not to be hurried: stand still on the lawn near him, and he comes over, at a tortoise's
// pace, to see who it is. The first time he arrives, D. H. Lawrence's Tortoises is on the bench (shelf
// `st-helena-jonathan`), found for good (athenaeum-sthelena-jonathan; ?jonathan).
(function(){
  'use strict';

  // The library's own books that call at the island: Napoleon's exile on the captive's shelf (the Tragedy of St Helena),
  // and the voyages that called there on the other (Cook in 1771, Darwin in 1836, Slocum in 1898).
  const OWN={captive:[15246],callers:[944,8106,6317]};
  const SECRET='st-helena-jonathan';
  const GROUPS=[
    {key:'captive',name:'THE CAPTIVE',sub:'Napoleon on St Helena, 1815 to 1821',wall:'west',max:6,ids:OWN.captive},
    {key:'callers',name:'SHIPS THAT CALLED',sub:'Cook, Darwin and Slocum',wall:'east',max:6,ids:OWN.callers}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    castle:'rises abruptly like a huge black castle from the ocean',
    tomb:'I obtained lodgings within a stone’s throw of Napoleon’s tomb',
    british:'it is surprising to behold a vegetation possessing a character decidedly British',
    clouds:'every now and then the whole scene was veiled in thick clouds',
    freedom:'Now that the people are blessed with freedom, a right which I believe they value fully',
    sixty:'One large tortoise, which I watched, walked at the rate of sixty yards in ten minutes',
    backs:'I frequently got on their backs',
    speck:'Oh, what a speck in the sea!',
    face:'thinking that maybe I should meet the great Napoleon face to face',
    beacon:'I watched the beacon-light at Plantation House, the governor’s parting signal',
    tragedies:'St. Helena has been an island of tragedies',
    crime:'not one criminal case had come to court within the year',
    cook:'At Noon Anchor’d in the Road, before James’s Fort',
    themistocles:'I come, like Themistocles, to throw myself upon the hospitality of the British people',
    questions:'whom they overwhelmed with the most whimsical and ridiculous questions',
    ball:'We have been to a masked ball',
    ageless:'you make slow, ageless progress'
  };
  const SOURCES={castle:944,tomb:944,british:944,clouds:944,freedom:944,sixty:944,backs:944,speck:6317,face:6317,beacon:6317,tragedies:6317,crime:6317,cook:8106,themistocles:28934,questions:53967,ball:53967,ageless:22475};
  const q=key=>`“${QUOTES[key]}”`;
  // The Sentinel's page of letters, cropped to the librarian's own letter (from the paper's PDF), framed and opened in the picture card.
  const SENTINEL={file:'sthelena-sentinel',title:'The Sentinel, 3 December 2026',credit:'The Sentinel, Vol. 15, Issue 36, page 2 (South Atlantic Media Services, Jamestown, St Helena): the librarian’s letter, as printed.'};
  const CARDS={
    sign:['St Helena','A volcanic island in the South Atlantic, about seventeen kilometres long, nearly two thousand kilometres off the coast of south-west Africa. Its town, Jamestown, lies in a narrow valley running down to the sea, and about four and a half thousand people live on the island. They call themselves Saints. It is a British Overseas Territory, with Ascension and Tristan da Cunha.'],
    sentinel:['The Sentinel, 3 December 2026','The Sentinel, St Helena’s weekly newspaper, published by South Atlantic Media Services in Jamestown, printed the librarian’s letter about this room among its readers’ letters on page 2 of its issue of Thursday 3 December 2026 (Vol. 15, Issue 36), with a picture of the library’s opening screen. It is framed here, in the room it describes.'],
    found:['1502 and 1659','Portuguese sailors found the island uninhabited in 1502 and named it for Saint Helena. The English East India Company settled it in 1659 as a place for its ships to take on water and food on the long way home from India, and named the town for James, Duke of York.'],
    plantation:['Plantation House',`The governors’ house, built for the East India Company in 1792 in the green hills in the middle of the island, where Darwin found ${q('british')}. Joshua Slocum, sailing round the world alone, stayed there in 1898 and was put in the haunted west room, ${q('face')}. When he sailed, ${q('beacon')}.`],
    jonathan:['Jonathan',`A giant tortoise from the Seychelles, brought to St Helena in 1882 already full grown, so hatched in about 1832 or before. He was photographed at Plantation House a few years after he came, and he is still here, with the governor’s other tortoises: thought to be the oldest living land animal. Darwin watched a tortoise on another island: ${q('sixty')}. Jonathan is not to be hurried. Stand still on the lawn, and he may come over.`],
    tortoises:['The other tortoises','Jonathan is not the lawn’s only giant tortoise: the governor’s house has others, much younger, grazing near him.'],
    bench:['A bench on the lawn','A bench at the edge of the grass, for watching the tortoises, which takes some patience.'],
    napoleon:['Napoleon',`After Waterloo, Napoleon surrendered to the Royal Navy and was sent to St Helena, an island small and far enough to be guarded. He landed in October 1815, lived his first weeks in a pavilion at The Briars, and then at Longwood, on a windy plateau, under guard. He died there on 5 May 1821 and was buried in a valley below the house; in 1840 his body was taken home to Paris. Darwin, calling in 1836, ${q('tomb')}.`],
    longwood:['Longwood','Longwood, where Napoleon lived from December 1815 until his death in 1821, painted by Louis-Joseph Marchand, his valet, who was with him to the end. Longwood and the valley of the tomb have belonged to France since 1858.'],
    dwelling:['Napoleon’s dwelling','The buildings at Longwood where Napoleon was held, drawn in ink by a Swedish visitor, Johan Gustaf Thun, in the 1830s, and numbered beneath: the billiard room, the dining room, his study and bedroom, and the lodging of Las Cases, who took down his talk.'],
    ladder:['Jacob’s Ladder','Six hundred and ninety-nine steps straight up the side of Ladder Hill from Jamestown, built in 1829 as an inclined plane, to haul goods up the hill and the town’s manure out of it. The rails are long gone; the steps are still climbed, for the view.'],
    governor:['The Governor’s House, 1794','Plantation House two years after it was built, by Thomas Daniell, 1794. It is the house across the lawn.'],
    space:['From space','The whole island from the International Space Station in May 2009: about seventeen kilometres long, its ridges green at the top and bare and red-brown down to the sea, as Darwin found them.'],
    africans:['Rupert’s Valley',`From 1840 the Royal Navy brought the ships it took from slave traders off West Africa into St Helena, and until 1872 many thousands of the Africans freed from them were landed in Rupert’s Valley, next to Jamestown. Many died there; many went on to the West Indies or the Cape; some stayed, and their descendants are Saints. Slavery itself had ended on the island in the 1830s; Darwin met people who remembered it: ${q('freedom')}.`],
    boers:['The Boer prisoners','From 1900 to 1902, during the war in South Africa, thousands of Boer prisoners of war were held on St Helena, most of them in camps on Deadwood Plain next to Longwood. Some stayed on after the peace.'],
    wirebird:['The wirebird','The St Helena plover, a small brown wader on long thin legs, found nowhere else. It lives on the open plains, Deadwood and Prosperous Bay, and is the island’s bird.'],
    darwin:['Darwin',`Darwin came in the Beagle in July 1836, on the way home, and spent four days walking over the island. From the sea it ${q('castle')}; on top it was green, and ${q('clouds')}.`],
    captive:['The captive',`Napoleon’s exile, from the letter he gave Captain Maitland of the Bellerophon for the Prince Regent in July 1815, ${q('themistocles')}, to his last years at Longwood. Las Cases took down his talk for a year, and saw the Balcombe girls at The Briars meet him in their garden, ${q('questions')}: ${q('ball')}, he said. Montholon signed the appeal against his treatment; Betsy Balcombe’s story is told for young readers; and Slocum, calling in 1898, wrote ${q('tragedies')}.`],
    callers:['Ships that called',`The island was a port of call for anyone on the long way home round the Cape. Cook in the Endeavour in May 1771: ${q('cook')}. Darwin in the Beagle in 1836. Slocum alone in the Spray in 1898: ${q('speck')}, he called out when he saw it; and while he was there ${q('crime')}.`],
    secret:['Jonathan comes over',`He came over the lawn at his own pace, and looked, and stayed. Darwin, on another island, ${q('backs')}; nobody does that to Jonathan. On the bench someone has left D. H. Lawrence’s Tortoises, six poems of 1921; of a baby tortoise he wrote, ${q('ageless')}.`]
  };
  const PICTURES={
    jonathan:{file:'sthelena-jonathan',title:'Jonathan and another tortoise, about 1886',credit:'Photograph, about 1886. Public domain, from Wikimedia Commons.',ratio:.75,card:'jonathan'},
    governor:{file:'sthelena-governor',title:'View of the Governor’s House in St Helena, 1794',credit:'Thomas Daniell, 1794. National Gallery of Art, Washington. CC0, from Wikimedia Commons.',ratio:.69,card:'governor'},
    longwood:{file:'sthelena-longwood',title:'Longwood',credit:'Louis-Joseph Marchand, watercolour. Public domain, from Wikimedia Commons.',ratio:.73,card:'longwood'},
    dwelling:{file:'sthelena-dwelling',title:'Napoleon’s dwelling, Longwood',credit:'Johan Gustaf Thun, ink and wash, 1830s. Skara Diocesan and County Library. Public domain, from Wikimedia Commons.',ratio:.61,card:'dwelling'},
    ladder:{file:'sthelena-ladder',title:'Jacob’s Ladder, Jamestown',credit:'Public domain, from Wikimedia Commons.',ratio:1.14,card:'ladder'},
    space:{file:'sthelena-space',title:'St Helena from the International Space Station, 2009',credit:'NASA, Expedition 19, 7 May 2009. Public domain, from Wikimedia Commons.',ratio:.66,card:'space'}
  };
  const FOUND_KEY='athenaeum-sthelena-jonathan';
  // Jonathan's pace: Darwin's tortoise walked sixty yards in ten minutes; a tortoise in a hurry, on a lawn, and a reader
  // with a little less time, are allowed a quarter of a metre a second.
  // The colour at the foot of the painted view, where the pasture meets it, and the sky's at its top.
  const MAHOGANY=0x46291b,VIEW_FOOT=0x727949,VIEW_SKY='#98a4b0',VIEW_DIM=0xa6a6a6;// the library's exposure is set for lamplight: a painted sky is let down to suit
  const PACE=.25,WAIT=2.5,REACH=10,STOP=1.5;

  window.createStHelena=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,storage=null,search='',figure=()=>null,pictures='assets/pictures/',camera=null,ambient=null,low=()=>false,isReducedMotion=()=>false,openCard=null,loadLand=null}=options;
    // The garden room (open to the north, onto the lawn) and the lawn before it, `LIFT` metres above the sea. The gate to the rest of the
    // island is in the middle of the lawn's far wall, `GATE` metres to either side.
    const ROOM={cx:9000,cz:-12000,w:7,d:4.4,h:3},LAWN={w:18,d:12},LIFT=91.25,GATE=1.05;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,lx0=ROOM.cx-LAWN.w/2,lx1=ROOM.cx+LAWN.w/2,lz=z0-LAWN.d;
    const PILLARS=[ROOM.cx-ROOM.w/2+.25,ROOM.cx-1.3,ROOM.cx+1.3,ROOM.cx+ROOM.w/2-.25],BENCH={x:ROOM.cx-5,z:z0-3.2};
    const KEEP=25,R=26,EYE=1.72,HORIZON=.6,PANO=26;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](jonathan|tortoise)\b/.test(search)}catch(e){return false}};
    let fieldWall=null,root=null,craft=null,frameWood=null,gilt=null,flameMat=null,painted=null,time=0,lastNeeded=-1e9,bench=null,benchBook=null,lamp=null,jonathan=null,outside=null,landed=false,chartBoard=null;
    const owned=[],ours=[],books=[],blockers=[],alive=[];
    // Jonathan's place on the lawn, which way he faces, what he is doing, and how long the reader has stood still.
    const jon={x:ROOM.cx+5,z:z0-8.5,yaw:-2.4,mode:'grazing',still:0,last:null,arrived:false};
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'sthelena-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#22382d';c.fillRect(0,0,W,H);c.strokeStyle='#a98b4c';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#e2cf9c';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      return add(own(new THREE.PlaneGeometry(w,h)),std({map,roughness:.9}),x,y,z,parent)}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:(arrivals.jonathan||[]).map(id=>findBook(id)).filter(Boolean)}}

    // ---------- the bottle on the corridor's shelf: a ship for a dark, steep island ----------
    bottles?.add({key:'st-helena',title:'St Helena',label:'ST HELENA',author:'A ship under sail for a steep dark island rising straight out of the sea, green on its tops, with cloud on them.',
      island:[[.09,.055,.05],[.12,.035,.035]],land:0x3e5a36,enter});

    // ---------- the island round it ----------
    const land=window.createStHelenaLand?.({THREE,player,camera,canvasTexture,at:{x:ROOM.cx,y:-LIFT,z:ROOM.cz},storage,search,showNotice,openCard,playSample,analytics,figure,low,isReducedMotion,...loadLand?{load:loadLand}:{}})||null;
    // Once its ground has been fetched it is laid a piece a frame, and then the painted ring is put away.
    function raiseLand(all=false){
      if(!land||landed||!root||!craft)return;if(!land.ready){land.load();return}
      if(!land.begun)land.begin(root,craft);else land.next();while(all&&!land.built)land.next();if(!land.built)return;
      landed=true;outside.visible=false;for(const m of land.marks){interactables.push(m);ours.push(m)}closeRoom();hangGate();hangChart()}
    const laid=(k,parent,name,stone)=>{const m=k.mesh(parent);m.name='st-helena-'+name;m.raycast=()=>{};if(stone)m.material=[0,1].map(()=>stone);return m};
    let paleStone=null;const pale=()=>paleStone||=own(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,side:THREE.DoubleSide,map:craft.sandy.map,color:0x67737f}));
    // The gate in the lawn's far wall, and what is written on it.
    function hangGate(){
      const {cx}=ROOM,g=new THREE.Group();g.position.set(cx,0,lz);root.add(g);const k=craft.kit(),W=0x7d7867;
      for(const s of [-1,1]){k.plank(s*(GATE+.12),1.5,0,.2,3.1,.2,{colour:W,wear:.005});k.plank(s*(GATE+.12),3.08,0,.28,.07,.28,{colour:0x8a8573,wear:.004})}k.plank(0,2.92,0,GATE*2+.5,.12,.12,{colour:W,wear:.004});
      // the gate itself, five bars and a brace, folded back against the wall outside
      for(let i=0;i<5;i++)k.plank(GATE+1.12,.22+i*.21,-.32,1.95,.075,.035,{colour:i%2?0x7d7867:0x878271,wear:.004});for(const e of [.18,2.06])k.plank(GATE+e,.64,-.32,.08,1.15,.045,{colour:W,wear:.004});laid(k,g,'gate');
      for(const [t,sub,o,yaw] of [['TO THE ISLAND','Jamestown · High Knoll · Longwood',.09,0],['THE GARDEN ROOM','books, and the bottle home',-.09,Math.PI]]){const b=sign(g,t,sub,1.9,.34,0,2.64,o);b.rotation.y=yaw;mark(b,{type:'sthelena-gate',title:yaw?'The garden room':'The way to the rest of the island',author:yaw?'The library’s books about the island, the tortoises’ lawn, and the bottle you came through.':'The road runs past this gate. The signpost across it names the places and how far they are: Jacob’s Ladder goes down to Jamestown, and the other way are Napoleon’s tomb and Longwood. The middle of the island is here at a sixth of its size, so Longwood is a kilometre’s walk.',action:'READ'})}
      for(const s of [-1,1])block(cx+s*(GATE+.12),lz,.24,.3);block(cx+GATE+1.12,lz-.32,2,.12)}
    // A chart inside the wall by the gate, with the places found filled in.
    function hangChart(){
      const {w:W,h:H,draw:drawn}=land.chart({title:'THE MIDDLE OF ST HELENA',tall:108}),g=new THREE.Group();g.position.set(ROOM.cx+3.6,0,lz+1.25);g.rotation.y=-.42;root.add(g);let ctx=null;const draw=c=>{ctx=c;drawn(c)};
      const map=own(canvasTexture(draw,W,H)),w=2.3,h2=w*H/W,data={type:'sthelena-chart',title:'A chart of the middle of St Helena',author:'The valleys, the roads, and the places you have found.',action:'LOOK'};
      mark(add(own(new THREE.PlaneGeometry(w,h2)),std({map,roughness:.95,color:0xb0b2b6}),0,1.5,.04,g),data);const k=craft.kit();for(const s of [-1,1])k.pole([[s*(w/2+.07),-.1,0],[s*(w/2+.07),2.5,0]],.05,{sides:7,colour:0x4b3c2c});for(const y of [1.5-h2/2-.04,1.5+h2/2+.04])k.plank(0,y,0,w+.2,.08,.06,{colour:0x54442f});k.plank(0,1.5,-.005,w+.06,h2+.04,.03,{colour:0x7a6a54});laid(k,g,'chart-board');block(g.position.x,g.position.z,2.1,.9);
      chartBoard={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true}}}
    // The room's outside, which nobody could see until they could walk round it: cut stone in courses, a hipped roof of shingles, and the
    // lawn's own wall carried on to meet it on either side.
    function closeRoom(){
      const {cx,cz,h}=ROOM,r=(k=>(a=0,b=1)=>a+(b-a)*((k=k*16807%2147483647)/2147483647))(1792),k=craft.kit(cx,h/2,cz),T=.35/2,tones=[0x8f9298,0x7d8088,0x9d9fa3,0x70737b],course=.3;
      const face=(a,b,put)=>{for(let y=-.4,c=0;y<h-.02;y+=course,c++)for(let t=a,i=0;t<b-.02;i++){const l=Math.min(b-t,r(.42,.72)*(i||c%2?1:.6));put(t+l/2,y+course/2,l-.016);t+=l}},stone=()=>({colour:tones[Math.floor(r(0,4))],wear:.009});
      face(x0-T,x1+T,(x,y,l)=>k.plank(x,y,z1+T+.03,l,course-.016,.08,stone()));for(const [x,s] of [[x0-T,-1],[x1+T,1]])face(z0-T,z1+T,(z,y,l)=>k.plank(x+s*.03,y,z,.08,course-.016,l,stone()));
      laid(k,root,'outside-walls',pale());
      const t=craft.kit(cx,h+1,cz),N=craft.noise,o=.5,X0=x0-o,X1=x1+o,Z0=z0-o,Z1=z1+o,y0=h+.36,y1=h+1.95,zm=(Z0+Z1)/2,rx=(X1-X0)/2-(Z1-Z0)/2+.35,rows=15,edge=v=>.045*(1-((v*rows)%1)),slate=(u,v,p,s)=>{const row=Math.floor(v*rows),c=Math.floor(u*40+(row%2)*.5),m=(.74+.42*Math.abs(Math.sin(c*91.7+row*47.3+s)))*((v*rows)%1<.13?.6:1)*(.9+.3*N(p[0]*.7,s,p[2]*.7));return [.15*m,.14*m,.122*m]};
      for(const [z,s] of [[Z1,1],[Z0,-1]])t.grid(40,rows*2,(u,v)=>[cx+(u*2-1)*((X1-X0)/2+(rx-(X1-X0)/2)*v),y0+(y1-y0)*v+edge(v),z+(zm-z)*v],(u,v,p)=>slate(u,v,p,s),{plain:true});
      for(const s of [-1,1])t.grid(26,rows*2,(u,v)=>{const x=s>0?X1:X0,z=Z0+(Z1-Z0)*u;return [x+(cx+s*rx-x)*v,y0+(y1-y0)*v+edge(v),z+(zm-z)*v]},(u,v,p)=>slate(u*.65,v,p,s+5),{plain:true});
      t.pole([[cx-rx,y1+.02,zm],[cx+rx,y1+.02,zm]],.07,{sides:6,colour:0x5d574b,wobble:.02});for(const sx of [-1,1])for(const z of [Z0,Z1])t.pole([[sx>0?X1:X0,y0+.02,z],[cx+sx*rx,y1+.02,zm]],.06,{sides:5,colour:0x5d574b,wobble:.02});laid(t,root,'roof',pale());
      for(const s of [-1,1]){const a=s<0?lx0:x1+T,b=s<0?x0-T:lx1;root.add(fieldWall((a+b)/2,z0,b-a,true))}}

    // ---------- the garden room and the lawn ----------
    function build(){
      root=new THREE.Group();root.name='st-helena';root.position.y=LIFT;outside=new THREE.Group();outside.name='st-helena-outside';root.add(outside);const {cx,cz,w,d,h}=ROOM;
      const craft0=!!window.createIslandCamp;let k=17;const r=()=>(k=(k*9301+49297)%233280)/233280;
      const grassTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#4f7a3a';c.fillRect(0,0,W,H);for(let i=0;i<1600;i++){c.fillStyle=`rgba(${40+r()*50},${90+r()*60},${30+r()*30},.5)`;c.fillRect(r()*W,r()*H,1.5,3+r()*4)}},256,256));
      grassTex.wrapS=grassTex.wrapT=THREE.RepeatWrapping;grassTex.repeat?.set?.(8,6);
      const stoneTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#b9b3a4';c.fillRect(0,0,W,H);let y=0;while(y<H){const sh=26+r()*14;let x=-r()*40;while(x<W){const sw=44+r()*40,v=176+r()*30;c.fillStyle=`rgb(${v},${v-4},${v-14})`;c.fillRect(x+2,y+2,sw-4,sh-4);x+=sw}y+=sh}},256,256));
      stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;stoneTex.repeat?.set?.(3,1.2);
      const grass=std({color:0x7a9a60,map:grassTex,roughness:1}),stone=std({color:0xd8d2c2,map:stoneTex,roughness:.95}),plaster=std({color:craft0?0x87977f:0xcfc6b0,roughness:.95}),
        flags=std({color:0x8a8478,roughness:.9}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),white=std({color:craft0?0x8f8a7b:0xf0ece0,roughness:.8});
      // Ground: the lawn, a little wider than the walking (the grass itself is grown in `growLawn`), and the garden room's flagstones.
      craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1882})||null;if(!craft)box(LAWN.w+6,.3,LAWN.d+6,grass,cx,-.15,z0-LAWN.d/2,root);box(w,.3,d,flags,cx,-.149,cz,root);
      // Walls: west, east and south, stone outside and plaster within; the north side open, on four pillars.
      const T=.35;
      for(const [ww,hh,dd,x,z,ix,iz] of [[w+T,h,T,cx,z1,0,-1],[T,h,d,x0,cz,1,0],[T,h,d,x1,cz,-1,0]]){box(ww,hh,dd,stone,x,hh/2,z,root);box(ix?.02:ww-T,hh,iz?.02:dd,plaster,x+ix*(T/2+.011),hh/2,z+iz*(T/2+.011),root)}
      for(const px of PILLARS){if(craft)column(px,z0,h,white);else box(.32,h,.32,white,px,h/2,z0,root);block(px,z0,.42,.42)}
      box(w+.6,.35,d+.6,white,cx,h+.17,cz,root);box(w+.8,.08,d+.8,stone,cx,h+.38,cz,root);
      // Inside: the sign, the shelves on the side walls, the pictures, the table with the bottle home.
      mark(sign(root,'ST HELENA','Plantation House, in the middle of the island',2.6,.42,cx,2.55,z1-.2),card('sign')).rotation.y=Math.PI;
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.05,1.95],length=2.7,sz=cz+.6;
      for(const group of groups){
        const per=group.books.length>3?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(1.0,(length-.3)/Math.max(1,per));
        const side=group.wall==='west'?1:-1,sx=group.wall==='west'?x0+.32:x1-.32,yaw=side*Math.PI/2;
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{x:sx,y:ROWS[row],z:sz+offset,yaw},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1);if(craft)bookcase(side>0?x0+.19:x1-.19,sz,side,length,rows.length);else for(const y of rows)box(.34,.05,length,wood,sx-side*.02,y-.46,sz,root);block(sx,sz,.7,length+.2);
        const label=sign(root,group.name,group.sub,1.75,.29,group.wall==='west'?x0+.56:x1-.56,rows.at(-1)+.615,sz);label.rotation.y=yaw;mark(label,card(group.key));
      }
      hang('governor',cx-2.45,1.98,z1-.2,Math.PI,1.05);hang('jonathan',cx+2.45,2.06,z1-.2,Math.PI,.9);
      hang('longwood',x0+.21,1.72,cz-1.4,Math.PI/2,.82);hang('dwelling',x1-.21,1.72,cz-1.4,-Math.PI/2,.82);
      hang('ladder',cx-1.15,1.3,z1-.2,Math.PI,.42);hang('space',cx+1.15,1.3,z1-.2,Math.PI,.62);
      // The Sentinel's page of letters of 3 December 2026, framed over the table between Jacob's Ladder and the island from space.
      {const paper=own(canvasTexture((c,W,H)=>{c.fillStyle='#f2eee3';c.fillRect(0,0,W,H);c.fillStyle='#1b1b1b';c.textAlign='center';
          c.font=`bold ${Math.round(W*.115)}px Georgia`;c.fillText('THE SENTINEL',W/2,H*.1);c.fillRect(W*.06,H*.125,W*.88,4);
          c.font=`italic ${Math.round(W*.04)}px Georgia`;c.fillText('Thursday 03 December 2026 · page 2',W/2,H*.165);
          c.textAlign='left';c.font=`bold ${Math.round(W*.06)}px Georgia`;c.fillText('YOUR LETTERS',W*.08,H*.235);
          c.font=`italic ${Math.round(W*.05)}px Georgia`;c.fillText('Dear Editor,',W*.08,H*.29);
          c.fillStyle='#8f8a7e';for(let y=H*.33;y<H*.94;y+=H*.022)c.fillRect(W*.08,y,W*.84*(Math.round(y)%7<5?1:.55),3);
          c.fillStyle='#1b1b1b';c.font=`${Math.round(W*.04)}px Georgia`;c.fillText('Colm O’Connor, Librarian',W*.08,H*.965)},512,720));
        const g=new THREE.Group();g.position.set(cx,1.7,z1-.2);g.rotation.y=Math.PI;root.add(g);const data={...card('sentinel'),type:'sthelena-sentinel',action:'READ THE LETTER'};
        // The drawn page stands in until the cutting itself (the letter as printed) has loaded.
        const sheet=std({map:paper,roughness:.9});mark(box(.62,.9,.04,framing(),0,0,0,g),data);if(craft)box(.565,.845,.047,gilding(),0,0,0,g);mark(add(own(new THREE.PlaneGeometry(.54,.82)),sheet,0,0,.025,g),data);
        try{new THREE.TextureLoader().load(`${pictures}${SENTINEL.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);sheet.map=texture;sheet.needsUpdate=true})}catch(e){}}
      // Cards on the walls by the pillars: the island's history, small brass plates.
      const plate=(key,x,y,line,years)=>{const map=own(canvasTexture((c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#80662f');g.addColorStop(.5,'#957840');g.addColorStop(1,'#705626');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle='#5b431c';c.lineWidth=3;c.strokeRect(9,9,W-18,H-18);
          c.fillStyle='#160d02';for(const [px,py] of [[20,20],[W-20,20],[20,H-20],[W-20,H-20]]){c.beginPath();c.arc(px,py,4,0,7);c.fill()}c.textAlign='center';c.font='bold 36px Georgia';c.fillText(line,W/2,H*.47);c.font='italic 32px Georgia';c.fillText(years,W/2,H*.72)},384,176));
        const p=add(own(new THREE.PlaneGeometry(.48,.22)),std({map,metalness:.25,roughness:.5}),x,y,z1-.205,root);p.rotation.y=Math.PI;mark(p,card(key))};
      plate('found',cx-2.75,1.2,'FOUND','1502 and 1659');plate('napoleon',cx-2.12,1.2,'NAPOLEON','1815 to 1840');plate('africans',cx-1.15,1.95,'RUPERT’S VALLEY','from 1840');plate('boers',cx+1.15,1.95,'BOER PRISONERS','1900 to 1902');
      if(craft)furnishRoom();
      buildTable(cx,cz+.55,wood);buildLawn(wood,white,r);buildView();
      // The hazy sun, low in the west, and the lamp in the garden room.
      const sun=new THREE.DirectionalLight(0xfff0d8,1.05);sun.position.set(cx-30,14,cz-10);sun.target.position.set(cx,0,cz-4);sun.userData.shines=()=>contains(player.pos.x,player.pos.z);root.add(sun);root.add(sun.target);
      lamp=new THREE.PointLight(0xffd9a0,.7,9,2);lamp.position.set(cx,craft?2.2:2.4,craft?cz-.85:cz+.4);root.add(lamp);
      if(wasFound())leaveBook();
      placeVisitorsBook?.({parent:root,x:cx+2.2,z:cz+1.4,mark,own,rotation:Math.PI,...craft?{wood:std({color:MAHOGANY,roughness:.7})}:{}});
      scene.add(root);
    }
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,sthelena:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    const paint=()=>painted||=own(new THREE.MeshStandardMaterial({vertexColors:true,roughness:.88,side:THREE.DoubleSide}));
    const framing=()=>craft?frameWood||=std({color:MAHOGANY,roughness:.6}):MAT.darkWood||std({color:0x2c1c12,roughness:.6}),gilding=()=>gilt||=std({color:0x8a7040,metalness:.25,roughness:.5});
    // A framed picture from assets/pictures: a mount until the picture arrives, then the picture at its own shape.
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'sthelena-picture',picture:key,title:p.title,author:CARDS[p.card][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.1,height+.1,.04,framing(),0,0,0,g),data);if(craft)box(width+.035,height+.035,.047,gilding(),0,0,0,frame);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.1)/(height+.1)}})}catch(e){}
      return g}
    // The table with a lamp and the bottle home, and two chairs that are the library's seats.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{box(1.5,.05,.85,wood,0,.76,0,g);for(const [lx,lz] of [[-.66,-.36],[.66,-.36],[-.66,.36],[.66,.36]])box(.06,.75,.06,wood,lx,.375,lz,g);
      add(own(new THREE.CylinderGeometry(.06,.05,.18,12,1,true)),std({color:0xfff4d6,emissive:0xffc070,emissiveIntensity:1.3,transparent:true,opacity:.8}),-.5,.88,-.1,g)}
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'sthelena-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.3,.88,0);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,craft?framing():wood,0,-.1,0,b);
      const plateTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plateTex,roughness:.5,metalness:.3}),0,-.1,-.065,b);label.rotation.y=Math.PI;
      const signTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a057';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 40px Georgia';c.fillText('THE WAY HOME',W/2,66);c.font='italic 32px Georgia';c.fillText('look into the bottle',W/2,112);c.font='bold 28px Georgia';c.fillText('THE LONG CORRIDOR',W/2,150)},420,180));
      const signMat=std({map:signTex,roughness:.45,metalness:.35}),brassMat=std({color:0xb08d3a,metalness:.6,roughness:.4}),signParts=[];
      for(const side of [1,-1]){const face=add(own(new THREE.PlaneGeometry(.36,.155)),signMat,0,.12,.13+side*.004,b);if(side>0)face.rotation.y=Math.PI;signParts.push(face)}
      signParts.push(box(.37,.165,.006,brassMat,0,.12,.13,b),box(.012,.14,.012,brassMat,0,-.03,.13,b),box(.09,.012,.05,brassMat,0,-.1,.13,b));
      for(const part of [body,neck,hull,label,...signParts])mark(part,exit);
      block(x,z,1.7,1.05);
      for(const side of [-1,1]){const chair=new THREE.Group();chair.position.set(x+side*1.1,0,z);chair.rotation.y=side*Math.PI/2;root.add(chair);
        const parts=craft?[craftChair(chair)]:[box(.44,.04,.42,wood,0,.46,0,chair),box(.44,.55,.035,wood,0,.8,.2,chair)];if(!craft)for(const [lx,lz] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.035,.46,.035,wood,lx,.23,lz,chair);
        block(x+side*1.1,z,.5,.5);registerSeat?.(parts,chair,new THREE.Vector3(0,1.18,-.05),side*Math.PI/2,{title:'A chair at the table',author:'Sit in the garden room and read one of the island’s books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part)}
    }
    // The garden room furnished by hand (26 December 2026, the owner's wish: it was bare white boxes and black sticks): a painted
    // dado and cornice on green walls, a boarded ceiling, worn flags and a rush mat, pots of fern between the pillars, blinds rolled
    // up over them, and the lantern that is the room's one lamp.
    function furnishRoom(){
      const {cx,cz,w,d,h}=ROOM,CREAM=0x9f9a86,LIGHT=0xaaa591,TRIM=0x8b8774,wx=w/2-.186,wz=z1-.186,k=craft.kit(cx,0,cz),P={wear:.0015};
      // The dado stops at the bookcases; the cornice goes all round.
      const run=(y,hh,out,colour)=>{const l=y<1?1.32:d-.2;for(const s of [-1,1])k.plank(cx+s*(wx-out/2),y,y<1?z0+.1+l/2:cz-.02,out,hh,l,{...P,colour});k.plank(cx,y,wz-out/2,w-.36,hh,out,{...P,colour})};
      run(.09,.18,.05,TRIM);run(.47,.62,.018,CREAM);run(.8,.05,.055,LIGHT);run(.845,.035,.035,TRIM);run(h-.05,.1,.13,LIGHT);run(h-.13,.07,.07,TRIM);
      // Raised panels along the dado of the south wall, and dentils under the cornice.
      for(let i=0;i<8;i++){const x=cx-2.94+i*.84;k.plank(x,.47,wz-.022,.68,.44,.012,{...P,colour:TRIM});k.plank(x,.47,wz-.028,.6,.36,.016,{...P,colour:LIGHT})}
      for(let i=0;i<46;i++)k.plank(cx-3.24+i*.144,h-.118,wz-.085,.06,.05,.05,{...P,colour:LIGHT});
      // The beam over the pillars, and the blinds of split cane rolled up under it.
      k.plank(cx,h-.06,z0,w-.3,.12,.34,{...P,colour:LIGHT});
      for(const [a,b] of [[0,1],[1,2],[2,3]]){const m=(PILLARS[a]+PILLARS[b])/2,l=PILLARS[b]-PILLARS[a]-.44;k.pole([[m-l/2,h-.2,z0+.02],[m,h-.21,z0+.02],[m+l/2,h-.2,z0+.02]],.062,{sides:9,colour:(u,v)=>{const t=.8+.2*Math.sin(u*70);return [.36*t,.27*t,.14*t]},wobble:.05,cut:0x7d6a45});for(const e of [-.32,.32])k.pole([[m+e*l,h-.12,z0-.05],[m+e*l,h-.29,z0+.02],[m+e*l,h-.12,z0+.09]],.008,{sides:4,colour:0x5c4a30,wobble:0})}
      // The lantern: brass and glass, on a chain.
      const lx=cx,ly=2.3,lzz=cz-.85,BRASS=0x6f5729;k.pole([[lx,h-.02,lzz],[lx,ly+.24,lzz]],.008,{sides:5,colour:BRASS,wobble:0});k.lathe(lx,ly,lzz,[[0,.26],[.03,.24],[.035,.2],[.11,.15],[.115,.13],[.1,.13]],BRASS,{sides:6,plain:true});k.lathe(lx,ly,lzz,[[.09,-.13],[.095,-.15],[.05,-.17],[.02,-.2],[0,-.21]],BRASS,{sides:6,plain:true});
      for(let i=0;i<6;i++){const a=i*Math.PI/3;k.pole([[lx+Math.cos(a)*.088,ly-.14,lzz+Math.sin(a)*.088],[lx+Math.cos(a)*.105,ly+.14,lzz+Math.sin(a)*.105]],.006,{sides:4,colour:BRASS,wobble:0})}
      const glow=add(own(new THREE.CylinderGeometry(.098,.082,.27,6,1,true)),own(new THREE.MeshBasicMaterial({color:0xffd795,transparent:true,opacity:.17,side:THREE.DoubleSide,depthWrite:false})),lx,ly,lzz,root);glow.raycast=()=>{};flame(root,lx,ly-.06,lzz,1.2);
      // Fern in pots of red clay, out on the lawn against the end pillars.
      for(const px of [PILLARS[0],PILLARS[3]]){const z=z0-.52;k.lathe(px,0,z,[[.13,0],[.15,.02],[.2,.3],[.235,.31],[.235,.37],[.2,.37],[.19,.33],[0,.33]],0x5c3828,{sides:20,plain:true});
        for(let i=0;i<20;i++){const a=i*2.4,l=.56+.22*((i*5)%7)/6,o=.45+.5*(i/20),D=[Math.cos(a)*o,1,Math.sin(a)*o],n=Math.hypot(...D),at=t=>[px+D[0]/n*l*t+Math.cos(a)*.16*t*t,.33+D[1]/n*l*t-.34*t*t*o,z+D[2]/n*l*t+Math.sin(a)*.16*t*t];
          for(let j=1;j<15;j++){const t=j/15,p=at(t),len=.17*Math.sin(Math.PI*(.12+.8*t));for(const s of [-1,1])k.blade(p,[-Math.sin(a)*s+Math.cos(a)*.5,.1,Math.cos(a)*s+Math.sin(a)*.5],len,.017,.25,0x2c4424,0x587238,1)}k.pole([at(0),at(.5),at(1)],.004,{sides:3,colour:0x5d5a34,wobble:0})}block(px,z,.44,.44)}
      const built=k.mesh(root,[paint(),paint()]);built.name='st-helena-panelling';built.raycast=()=>{};
      // Ceiling boards; flags, worn and laid by hand; and the mat.
      let g=41;const n=()=>(g=g*16807%2147483647)/2147483647;
      const flat=(map,ww,dd,x,y,z,down)=>{const m=add(own(new THREE.PlaneGeometry(ww,dd)),std({map,color:0xb4b2ac,roughness:.95}),x,y,z,root);m.rotation.x=down?Math.PI/2:-Math.PI/2;m.raycast=()=>{};return m};
      const wash=(c,W,H,many,a)=>{for(let i=0;i<many;i++){const x=n()*W,y=n()*H,R=20+n()*90,f=c.createRadialGradient(x,y,1,x,y,R);f.addColorStop(0,n()>.5?`rgba(40,34,24,${a})`:`rgba(230,222,196,${a})`);f.addColorStop(1,'rgba(130,120,100,0)');c.fillStyle=f;c.fillRect(x-R,y-R,R*2,R*2)}};
      flat(own(canvasTexture((c,W,H)=>{const rows=22;for(let i=0;i<rows;i++){const y=i*H/rows,v=n()*10;c.fillStyle=`rgb(${128+v},${124+v},${108+v})`;c.fillRect(0,y,W,H/rows);c.fillStyle='rgba(38,34,26,.55)';c.fillRect(0,y,W,1.6);c.fillStyle='rgba(235,230,210,.25)';c.fillRect(0,y+2,W,1);for(let j=0;j<16;j++){c.fillStyle='rgba(60,52,38,.09)';c.fillRect(n()*W,y+n()*H/rows,40+n()*160,1)}}wash(c,W,H,30,.07)},1024,640)),w-.3,d-.1,cx,h-.012,cz,true).material.color?.setRGB?.(1.02,1.25,1.7);
      const slabs=flat(own(canvasTexture((c,W,H)=>{c.fillStyle='#3f3a31';c.fillRect(0,0,W,H);let y=0,row=0;while(y<H){const sh=H/6;let x=-(row%2)*90-n()*40;while(x<W){const sw=120+n()*90,v=n()*26-13,m=n()*8;c.fillStyle=`rgb(${116+v+m},${109+v},${96+v-m})`;c.beginPath();c.moveTo(x+3+n()*3,y+2+n()*2);c.lineTo(x+sw-3-n()*3,y+2+n()*2);c.lineTo(x+sw-2-n()*2,y+sh-3-n()*2);c.lineTo(x+2+n()*3,y+sh-3-n()*2);c.fill();
          for(let i=0;i<70;i++){c.fillStyle=n()>.5?'rgba(50,42,30,.16)':'rgba(226,216,190,.14)';c.fillRect(x+4+n()*(sw-10),y+4+n()*(sh-9),1+n()*3,1+n()*2)}x+=sw}y+=sh;row++}wash(c,W,H,40,.1);
          const worn=c.createRadialGradient(W/2,H*.12,10,W/2,H*.12,W*.4);worn.addColorStop(0,'rgba(222,212,186,.16)');worn.addColorStop(1,'rgba(222,212,186,0)');c.fillStyle=worn;c.fillRect(0,0,W,H)},1024,640)),w,d+.08,cx,.006,cz-.04);slabs.name='st-helena-flags';
      flat(own(canvasTexture((c,W,H)=>{c.fillStyle='#75643f';c.fillRect(0,0,W,H);const q=9;for(let y=0;y<H;y+=q)for(let x=0;x<W;x+=q*2){const o=(y/q)%2*q,v=n()*26;c.fillStyle=`rgb(${132+v},${113+v},${72+v*.7})`;c.beginPath();c.ellipse(x+o+q,y+q/2,q*.98,q*.4,.14*((y/q)%2?1:-1),0,7);c.fill()}c.strokeStyle='rgba(38,62,48,.75)';for(const [i,l] of [[26,12],[46,3]]){c.lineWidth=l;c.strokeRect(i,i,W-i*2,H-i*2)}wash(c,W,H,24,.08)},768,448)),3.1,1.75,cx,.012,cz+.5).name='st-helena-mat';
      craft.shade([[cx,cz+.55,.95,.6,.9],[cx-1.1,cz+.55,.34,.34,.7],[cx+1.1,cz+.55,.34,.34,.7],[cx+2.2,cz+1.4,.6,.45,.8]],root,.02,[.004,.003,.002]);
      craft.shade([[PILLARS[0],z0-.52,.4,.4,.8],[PILLARS[3],z0-.52,.4,.4,.8]],root,.014,[.003,.006,.002])}
    // A drawn flame; it gives no light of its own.
    function flame(parent,x,y,z,s=1){const f=add(own(new THREE.SphereGeometry(.012*s,8,8)),flameMat||=own(new THREE.MeshBasicMaterial({color:0xffe2a4})),x,y,z,parent);f.scale.set(1,2.6,1);f.raycast=()=>{}}
    // A bookcase of mahogany against a side wall: cupboards below, the books face out, a frieze for its name and a cornice.
    function bookcase(wall,z,side,length,rows){
      const k=craft.kit(wall,0,z),P={wear:.0015},M=MAHOGANY,D=0x38201a,top=rows>1?2.41:1.51,X=o=>wall+side*o,L=length+.06,put=(o,y,zz,dd,hh,ll,colour=M)=>k.plank(X(o),y,z+zz,dd,hh,ll,{...P,colour});
      put(.012,top/2+.15,0,.018,top+.3,L,0x2e1c14);put(.2,.05,0,.4,.1,L+.04,D);put(.19,.33,0,.36,.46,L);put(.2,.578,0,.42,.036,L+.05);if(rows>1)put(.18,1.478,0,.32,.036,L);
      for(const e of [-1,1]){put(.18,top/2+.28,e*(L/2-.02),.34,top-.55,.04);put(.35,top/2+.28,e*(L/2-.045),.02,top-.55,.09,D)}
      put(.18,top+.02,0,.34,.04,L);put(.18,top+.19,0,.34,.32,L);put(.2,top+.36,0,.42,.035,L+.08);put(.21,top+.39,0,.47,.035,L+.13,D);
      for(let i=0;i<4;i++){const zz=(i-1.5)*(L-.14)/4;put(.374,.33,zz,.012,.38,.6,D);put(.38,.33,zz,.016,.29,.51);k.lathe(X(.395),.33,z+zz+(i%2?-.23:.23),[[0,-.014],[.012,-.01],[.014,0],[.012,.01],[0,.014]],0xa98a4a,{sides:8,plain:true})}
      if(rows<2){ // On the lower case: a brass telescope on its stand, and a jar.
        const y=top+.408,b=0x7a5f30;k.lathe(X(.2),y,z+.75,[[.07,0],[.075,.02],[.13,.1],[.145,.18],[.12,.27],[.07,.31],[.065,.34],[.075,.35],[.08,.37],[.05,.4],[.015,.415],[.02,.44],[0,.45]],(u,v)=>{const a=Math.sin(u*Math.PI*8)*Math.sin(v*19),t=a>.35?1:0;return t?[.05,.08,.2]:[.42,.45,.45]},{sides:32,plain:true});
        const pt=(t,o=0)=>[X(.2),y+.3+t*.16,z-.45+t*.42+o];k.pole([pt(-1),pt(-.3)],.036,{sides:14,colour:b,wobble:0,cut:0x2a2a2a});k.pole([pt(-.32),pt(.35)],.03,{sides:14,colour:0x54301f,wobble:0});k.pole([pt(.33),pt(.7)],.024,{sides:14,colour:b,wobble:0});k.pole([pt(.7),pt(1)],.019,{sides:12,colour:b,wobble:0,cut:0x2a2a2a});
        k.pole([[X(.2),y+.3,z-.45],[X(.2),y+.17,z-.45]],.014,{sides:8,colour:b,wobble:0});for(let i=0;i<3;i++){const a=i*2.094+.5;k.pole([[X(.2),y+.18,z-.45],[X(.2)+Math.cos(a)*.08,y+.12,z-.45+Math.sin(a)*.08],[X(.2)+Math.cos(a)*.15,y+.006,z-.45+Math.sin(a)*.15]],.009,{sides:6,colour:b,wobble:0})}}
      const m=k.mesh(root);m.name='st-helena-bookcase';m.raycast=()=>{};return m}
    // The table's legs, and the chairs', turned; on the table a candle under a glass against the wind.
    function craftTable(g){
      const k=craft.kit(),M=MAHOGANY,P={wear:.0015};k.plank(0,.768,0,1.5,.034,.85,{...P,colour:0x4c2d1e});k.plank(0,.744,0,1.45,.016,.8,{...P,colour:0x3a2217});
      for(const s of [-1,1]){k.plank(0,.68,s*.35,1.3,.11,.022,{...P,colour:M});k.plank(s*.66,.68,0,.022,.11,.68,{...P,colour:M})}
      for(const x of [-.66,.66])for(const z of [-.35,.35]){k.plank(x,.68,z,.062,.13,.062,{...P,colour:M});k.lathe(x,0,z,[[.012,0],[.02,.02],[.018,.05],[.024,.08],[.017,.1],[.022,.3],[.03,.5],[.024,.53],[.034,.56],[.026,.59],[.032,.62]],M,{sides:12,plain:true})}
      const y=.785,x=-.5,z=-.1;k.lathe(x,y,z,[[.065,0],[.068,.008],[.05,.018],[.016,.03],[.013,.06],[.02,.07],[.014,.08],[.03,.092],[.015,.1],[.012,.098]],0xa98a4a,{sides:16,plain:true});k.pole([[x,y+.09,z],[x,y+.17,z]],.011,{sides:9,colour:0xb5aa8c,wobble:.04,cut:0xb5aa8c});
      const m=k.mesh(g);m.name='st-helena-table';m.raycast=()=>{};flame(g,x,y+.195,z);
      const shade=add(own(new THREE.CylinderGeometry(.045,.058,.24,18,1,true)),std({color:0xd9efe6,transparent:true,opacity:.16,roughness:.05,depthWrite:false,side:THREE.DoubleSide}),x,y+.135,z,g);shade.raycast=()=>{}}
    function craftChair(g){
      const k=craft.kit(0,.46,0),M=0x4a2c1e,P={wear:.0015};
      for(const x of [-.19,.19]){k.lathe(x,0,-.17,[[.011,0],[.018,.02],[.014,.05],[.019,.25],[.023,.36],[.018,.38],[.024,.41],[.022,.44]],M,{sides:10,plain:true});k.pole([[x,0,.29],[x,.2,.21],[x,.45,.185],[x*1.02,.7,.21],[x*1.05,.98,.3]],v=>.017+.004*Math.sin(v*3.1),{sides:8,colour:M,wobble:0,cut:M});k.plank(x,.43,0,.028,.055,.36,{...P,colour:M})}
      for(const z of [-.17,.185])k.plank(0,.43,z,.38,.055,.028,{...P,colour:M});
      // The rails of the back, curved to the sitter, and a cushion of faded green stuff.
      const rail=(y,hh,z,t)=>k.grid(10,6,(u,v)=>{const a=(u-.5)*2,q=v*6,c=[[0,0],[1,0],[1,1],[0,1],[0,1],[0,0],[0,0]][Math.round(q)];return [a*.225,y+(c[1]-.5)*hh+(c[1]?.012*(1-a*a):0),z+.035*(1-a*a)+c[0]*t]},()=>[.155,.07,.035],{uv:(u,v)=>[v*.2,u*.4]});rail(.93,.105,.27,.022);rail(.7,.035,.195,.018);
      k.grid(14,14,(u,v)=>{const a=(u-.5)*2,b=(v-.5)*2,e=Math.max(0,(1-a**6)*(1-b**6));return [a*.205,.455+.05*Math.sqrt(e)+.006*e*(1-a*a)*(1-b*b),-b*.185]},(u,v)=>{const t=(Math.floor(u*14)%2?.82:1);return [.1*t,.15*t,.11*t]},{plain:true});
      const m=k.mesh(g);m.name='st-helena-chair';return m}
    // The lawn: a low stone edge, flax and agapanthus along it, a bench, the two younger tortoises, and Jonathan.
    function buildLawn(wood,white,r){
      const {cx}=ROOM,edge=std({color:0x8a8478,roughness:1}),data=card('plantation');
      for(const part of craft?growLawn():[box(LAWN.w,.35,.3,edge,cx,.17,lz,root),box(.3,.35,LAWN.d,edge,lx0,.17,z0-LAWN.d/2,root),box(.3,.35,LAWN.d,edge,lx1,.17,z0-LAWN.d/2,root)])mark(part,data);
      const leaf=std({color:0x3e6a34,roughness:.9,side:THREE.DoubleSide}),flower=std({color:0x6a7ad8,roughness:.8});
      if(!craft)for(let i=0;i<14;i++){const side=i%2?1:-1,fx=side>0?lx1-.6:lx0+.6,fz=z0-1-i*.8;for(let j=0;j<5;j++){const blade=add(own(new THREE.PlaneGeometry(.06,.8)),leaf,fx+(r()-.5)*.4,.38,fz+(r()-.5)*.4,root);blade.rotation.set((r()-.5)*.5,r()*3,(r()-.5)*.5)}
        if(i%3===0)add(own(new THREE.SphereGeometry(.12,8,6)),flower,fx,.85,fz,root)}
      // The bench, a seat, where the book is left.
      bench=new THREE.Group();bench.position.set(BENCH.x,0,BENCH.z);bench.rotation.y=Math.PI;root.add(bench);
      const parts=craft?[craftBench(bench)]:[box(1.6,.06,.45,white,0,.45,0,bench),box(1.6,.5,.05,white,0,.78,.22,bench)];if(!craft)for(const lx of [-.7,.7])for(const lz of [-.18,.18])box(.06,.45,.06,white,lx,.22,lz,bench);
      for(const part of parts)mark(part,card('bench'));block(BENCH.x,BENCH.z,1.7,.6);
      registerSeat?.(parts,bench,new THREE.Vector3(0,1.18,-.05),Math.PI,{title:'The bench on the lawn',author:'Sit and watch the tortoises.',bookIds:books.map(b=>b.userData.book.id)});
      // The two younger tortoises, grazing, smaller and paler.
      for(const [tx,tz,yaw,s,since,tint] of [[cx-6,z0-9,.6,.75,40,[.72,.7,.68]],[cx-2.5,z0-10.3,-.4,.68,95,[1.02,.94,.84]]]){const t=tortoise(s,0x6a5a44);sculpted(t,{tint,since});t.position.set(tx,0,tz);t.rotation.y=yaw;root.add(t);mark(t.userData.shell,card('tortoises'));block(tx,tz,1.1*s,1.4*s)}
      jonathan=tortoise(1,0x4a3e30);jonathan.position.set(jon.x,0,jon.z);jonathan.rotation.y=jon.yaw;root.add(jonathan);sculpted(jonathan,{old:true,now:()=>jon.mode});
      const jd={type:'sthelena-jonathan',title:CARDS.jonathan[0],author:CARDS.jonathan[1],action:'LOOK'};for(const part of jonathan.userData.parts)mark(part,jd);
    }
    // The lawn made by hand with island-camp.js's tools (26 December 2026, the owner's wish: beside the sculpted Jonathan it was a
    // green box): mown grass, tufts of it, the pasture beyond, a dry-stone wall, New Zealand flax, agapanthus, two Norfolk pines.
    // Gives back the three sides of the wall, which carry the card on the house.
    function growLawn(){
      const {cx}=ROOM,zc=z0-LAWN.d/2,C=craft;let k=1886;const r=(a=0,b=1)=>a+(b-a)*((k=k*16807%2147483647)/2147483647);
      const turf=own(canvasTexture((c,W,H)=>{let g=7;const n=()=>(g=g*16807%2147483647)/2147483647;c.fillStyle='#d2d2c6';c.fillRect(0,0,W,H);
        for(let i=0;i<70;i++){const x=n()*W,y=n()*H,R=20+n()*60,dark=n()>.5;for(const dx of [-W,0,W])for(const dy of [-H,0,H]){const f=c.createRadialGradient(x+dx,y+dy,1,x+dx,y+dy,R);f.addColorStop(0,dark?'rgba(120,122,96,.16)':'rgba(255,250,214,.16)');f.addColorStop(1,'rgba(200,200,180,0)');c.fillStyle=f;c.fillRect(x+dx-R,y+dy-R,R*2,R*2)}}
        for(let i=0;i<9000;i++){const x=n()*W,y=n()*H,l=5+n()*11,a=n()*6.3;c.strokeStyle=['rgba(92,96,70,.34)','rgba(255,252,220,.34)','rgba(150,146,104,.3)','rgba(214,206,160,.3)'][i%4];c.lineWidth=.7+n()*.9;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}},512,512));
      if(THREE.RepeatWrapping)turf.wrapS=turf.wrapT=THREE.RepeatWrapping;
      const mown=own(new THREE.MeshStandardMaterial({map:turf,vertexColors:true,roughness:1})),pasture=own(new THREE.MeshBasicMaterial({map:turf,vertexColors:true,fog:false,color:VIEW_DIM}));
      const lin=hex=>{const c=new THREE.Color(hex);return [c.r,c.g,c.b]},GREEN=lin(0x3b5a33),DRY=lin(0x5f6a3e),FOOT=lin(VIEW_FOOT),near=lin(0x6c7a3e),mixed=(a,b,t,s=1)=>[0,1,2].map(m=>(a[m]+(b[m]-a[m])*t)*s),wave=(x,z)=>.5+.25*Math.sin(x*.7+Math.sin(z*.9)*1.3)+.25*Math.sin(z*1.1+x*.33);
      const lawn=C.kit(cx,0,zc);lawn.grid(28,20,(u,v)=>{const x=lx0+.1+u*(LAWN.w-.2),z=z0-v*(LAWN.d-.1);return [x,-.012+.01*wave(x*2,z*2),z]},(u,v,p)=>mixed(GREEN,DRY,.32*wave(p[0],p[2])+.25*Math.max(0,1-Math.hypot(p[0]-cx,p[2]-z0)/2.6),1+.12*Math.sin(p[2]*2.6)),{uv:(u,v)=>[u*LAWN.w/2.4,v*LAWN.d/2.4]});
      const grass=lawn.mesh(root,mown);grass.name='st-helena-lawn';grass.raycast=()=>{};
      // The pasture beyond the wall, out to the foot of the painted view, whose colour it takes.
      const zv=z0-4,field=C.kit(cx,0,zv);field.grid(72,12,(u,v)=>{const a=u*Math.PI*2,q=.01+v*(R-.21);return [cx+Math.cos(a)*q,-.05-.03*Math.sin(v*9),zv+Math.sin(a)*q]},(u,v,p)=>{const t=Math.min(1,Math.max(0,(v-.35)/.6));return mixed(mixed(near,FOOT,.5*wave(p[0],p[2])),FOOT,t,1.85)},{round:true,uv:(u,v)=>[Math.cos(u*Math.PI*2)*v*9,Math.sin(u*Math.PI*2)*v*9]});field.mesh(outside,pasture).raycast=()=>{};
      // Tufts: short over the lawn, long against the wall and out in the pasture.
      const tuft=(n,h,spread,low,high)=>{const t=C.kit();for(let i=0;i<n;i++){const a=i*2.4;t.blade([Math.cos(a)*spread*.5,-.01,Math.sin(a)*spread*.5],[Math.cos(a)*(.35+.3*(i%3)),1,Math.sin(a)*(.35+.3*(i%3))],h*(.6+.4*((i*7)%5)/4),h*.055,.22,low,high,1+(h>.2))}return own(t.geometry())};
      const short=[],long=[],wild=[],tones=[0xffffff,0xe6e2c0,0xcfd8b4,0xf2e6b8];
      for(let i=0;i<1500;i++)short.push([r(lx0+.35,lx1-.35),0,r(lz+.35,z0-.35),r(0,6.3),0,0,r(.6,1.25),tones[i%4]]);
      for(let i=0;i<150;i++){const t=r(0,LAWN.w+LAWN.d*2),out=r(.18,.42)*(i%3?1:-1),[x,z]=t<LAWN.w?[lx0+t,lz+out]:t<LAWN.w+LAWN.d?[lx0+out,lz+t-LAWN.w]:[lx1-out,lz+t-LAWN.w-LAWN.d];long.push([x,0,z,r(0,6.3),0,0,r(.6,1.15),tones[i%4]])}
      for(let i=0;i<260;i++){const a=r(0,Math.PI*2),q=r(9,24),x=cx+Math.cos(a)*q,z=zv+Math.sin(a)*q;if(x>lx0-.5&&x<lx1+.5&&z>lz-.5&&z<z1+1)continue;wild.push([x,-.06,z,r(0,6.3),0,0,r(.8,1.7),tones[i%4]])}
      const high=tuft(13,.34,.14,0x465c2c,0x7c8a50);for(const m of [C.many(tuft(7,.085,.07,0x2a4424,0x55703a),short,root,'st-helena-grass'),C.many(high,long.filter(l=>Math.abs(l[0]-cx)>GATE||l[2]>lz+1),root,'st-helena-long-grass'),C.many(high,wild,outside,'st-helena-wild-grass')])m.raycast=()=>{};
      // A dry-stone wall, two courses and a cope. Each side is laid from one stone of its own, turned and tipped about, since
      // to shape every stone took half a second.
      const wall=fieldWall=(x,z,length,along)=>{const w=C.kit();w.stone(0,0,0,1,{squash:1,detail:low()?0:1,jag:.42,moss:.4,colour:0xb4b6b0});const one=w.mesh(root);root.remove(one);const laid=[],q=new THREE.Quaternion(),e=new THREE.Euler(),m=new THREE.Matrix4(),p=new THREE.Vector3(),sc=new THREE.Vector3(),c=new THREE.Color();
        const put=(t,y,o,s,squash,long)=>laid.push([t,y,o,s*long,s*squash,s,Math.floor(r(0,4))]);
        for(let c=0;c<2;c++)for(let t=-length/2+.1;t<length/2;t+=r(.27,.37))for(const o of c?[r(-.04,.04)]:[-.09,.1])put(t,.07+c*.15,o+r(-.02,.02),r(.13,.17),.72,1.25);
        for(let t=-length/2+.16;t<length/2;t+=r(.36,.47))put(t,.36+r(-.012,.012),0,r(.19,.225),.32,1.1);
        const mesh=new THREE.InstancedMesh(one.geometry,one.material,laid.length),tint=[0xb8bab4,0x9da1a0,0xc6c5bc,0x8f9494,0xaeaba0],turn=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),along?0:Math.PI/2);
        // Turned by whole half-turns, so that a stone keeps its long side to the wall, and a little out of true.
        laid.forEach(([t,y,o,a,b_,d,k],i)=>{e.set((k&1)*Math.PI+r(-.12,.12),(k>>1)*Math.PI+r(-.16,.16),r(-.08,.08));q.setFromEuler(e).premultiply(turn);p.set(along?t:o,y-.2,along?o:t);sc.set(a,b_,d);mesh.setMatrixAt(i,m.compose(p,q,sc));mesh.setColorAt(i,c.set(tint[Math.floor(r(0,5))]))});
        mesh.position.set(x,.2,z);mesh.name='st-helena-wall';root.add(mesh);return mesh};
      // (the middle of the far wall stands only until there is a way out through it)
      const half=LAWN.w/2-GATE-.2;outside.add(wall(cx,lz,GATE*2+.4,true));const walls=[wall(cx-GATE-.2-half/2,lz,half,true),wall(cx+GATE+.2+half/2,lz,half,true),wall(lx0,zc,LAWN.d,false),wall(lx1,zc,LAWN.d,false)];
      // Flax, grown on the island for its fibre for the best part of a century, and agapanthus in flower, outside the way.
      const flax=C.kit();for(let i=0;i<30;i++){const a=i*2.4,l=1.0+.55*((i*7)%11)/10,o=.15+.5*(i/30);flax.blade([Math.cos(a)*.1*(i/30+.3),-.03,Math.sin(a)*.1*(i/30+.3)],[Math.cos(a)*o,1,Math.sin(a)*o],l,.034,.1+.34*(i/30),0x34482a,i%5?0x64784a:0x7a7a50,4)}
      const lily=C.kit();for(let i=0;i<22;i++){const a=i*2.4;lily.blade([Math.cos(a)*.05,-.02,Math.sin(a)*.05],[Math.cos(a)*(.5+.5*(i%3)),1,Math.sin(a)*(.5+.5*(i%3))],.42+.12*(i%4)/3,.017,.42,0x3c4f27,0x6f8446,3)}
      const heads=C.kit();for(const [dx,dz,h] of [[.03,.02,.82],[-.12,.07,.7],[.1,-.11,.74]]){heads.pole([[dx*.3,0,dz*.3],[dx*.7,h*.55,dz*.7],[dx,h,dz]],.007,{sides:5,colour:0x5c7038,wobble:0});for(let i=0;i<34;i++){const y=1-(i+.5)/34*1.55,s=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,d=[Math.cos(a)*s,y,Math.sin(a)*s],e=[dx+d[0]*.055,h+.02+d[1]*.05,dz+d[2]*.055];heads.blade([dx,h,dz],d,.06,.0022,0,0x6a7a4a,0x6a7a4a,1);for(let j=0;j<3;j++){const b=j*2.1+i;heads.blade(e,[d[0]+Math.cos(b)*.45,d[1]+Math.sin(b*1.7)*.4,d[2]+Math.sin(b)*.45],.036,.0065,-.1,0x5560a8,0x9aa0d8,2)}}}
      const beds=[],blooms=[];for(const [x,z,s] of [[lx0+.55,lz+.55,1],[lx0+.45,lz+4.6,.8],[lx1-.55,lz+.6,1.1],[lx1-.45,lz+5.2,.85],[lx1+.7,lz+2.8,1.05],[lx0-.8,lz+7.5,1.1],[cx-3.4,lz-.7,.9],[cx+2.2,lz-.8,1.05],[lx1+.8,lz+8.6,1],[lx0-.7,lz+2.4,.95]])beds.push([x,0,z,r(0,6.3),0,0,s,tones[beds.length%4]]);
      for(const side of [lx0+.42,lx1-.42])for(let i=0;i<8;i++)blooms.push([side+r(-.08,.08),0,z0-1-i*1.25-r(0,.4),r(0,6.3),0,0,r(.8,1.15),0xffffff]);for(let i=0;i<5;i++)if(i!==2)blooms.push([cx-6+i*2.9+r(-.4,.4),0,lz+.42,r(0,6.3),0,0,r(.8,1.1),0xffffff]);
      for(const m of [C.many(own(flax.geometry()),beds,root,'st-helena-flax'),C.many(own(lily.geometry()),blooms,root,'st-helena-agapanthus'),C.many(own(heads.geometry()),blooms,root,'st-helena-flowers')])m.raycast=()=>{};
      C.shade([...beds.map(b=>[b[0],b[2],.5*b[6],.5*b[6],.8]),...blooms.map(b=>[b[0],b[2],.24,.24,.6]),[cx,lz+.22,LAWN.w/2,.3,.8],[lx0+.22,zc,.3,LAWN.d/2,.8],[lx1-.22,zc,.3,LAWN.d/2,.8],[BENCH.x,BENCH.z,1,.42,.8]],root,.012,[.003,.006,.002]);
      // Two Norfolk pines near by, in front of the painted ones: a mast, and tiers of boughs that turn up at their ends.
      const mast=C.kit(cx-11.5,0,lz-4),bough=C.kit();bough.pole([[0,0,0],[.35,-.05,0],[.7,-.03,0],[1,.09,0]],v=>.018*(1-v*.7),{sides:3,colour:0x3c4a30});
      for(let i=0;i<40;i++){const t=.12+.88*i/40,y=t<.7?-.05+.03*(t-.35):-.03+(t-.7)*.4,s=i%2?1:-1;for(const lift of [.5,1.1])bough.blade([t,y,0],[.7,lift,s*(1.15-lift*.45)],.25*(1.15-t*.45),.042,.05,0x2c4228,i%3?0x546e42:0x456038,1)}
      const boughs=[];for(const [x,z,ht] of [[cx-11.5,lz-4,11.5],[cx+12.6,lz-1.5,9.6]]){mast.pole(Array.from({length:9},(_,i)=>[x,-.1+ht*i/8,z]),v=>.17*(1-v)+.02,{sides:8,colour:0x4b4e4c,wobble:.12});const n=Math.round(ht*1.75);for(let i=0;i<n;i++){const t=(i+.4)/n,y=ht*(.13+.86*t),l=ht*.215*Math.pow(1-t,.78)+.2,turn=r(0,6.3);for(let j=0;j<6;j++)boughs.push([x,y+r(-.05,.05),z,turn+j*Math.PI/3+r(-.12,.12),0,0,l*r(.88,1.08),[0xffffff,0xdde2c8,0xc8d0b8][j%3]])}}
      mast.mesh(outside).raycast=()=>{};C.many(own(bough.geometry()),boughs,outside,'st-helena-pines').raycast=()=>{};
      return walls}
    // A bench of weathered teak, slatted, and the garden room's pillars, turned.
    function craftBench(parent){const b=craft.kit(0,.45,0),W=0x8d8270;for(let i=0;i<4;i++)b.plank(0,.45,-.18+i*.12,1.62,.03,.1,{colour:[W,0x857a68,0x968b78,W][i],wear:.004});for(const x of [-.74,.74]){b.plank(x,.22,-.19,.06,.45,.06,{colour:0x7c725f,wear:.004});b.plank(x,.52,.235,.06,1.04,.055,{colour:0x7c725f,wear:.004,pitch:.05});b.plank(x,.66,.02,.075,.03,.5,{colour:W,wear:.004});b.plank(x,.55,-.19,.05,.22,.05,{colour:0x7c725f,wear:.004})}
      b.plank(0,1.02,.262,1.62,.09,.035,{colour:0x968b78,wear:.005});b.plank(0,.56,.24,1.5,.05,.03,{colour:W,wear:.004});for(let i=0;i<13;i++)b.plank(-.66+i*.11,.79,.25,.045,.42,.018,{colour:i%2?W:0x857a68,wear:.003});b.plank(0,.38,-.19,1.46,.07,.03,{colour:0x7c725f,wear:.004});const m=b.mesh(parent);m.name='st-helena-bench';return m}
    function column(x,z,h,white){const p=craft.kit(x,h/2,z);p.lathe(x,0,z,[[.2,0],[.2,.1],[.185,.12],[.19,.17],[.155,.21],[.15,.5],[.152,h*.4],[.142,h*.7],[.128,h-.32],[.128,h-.27],[.15,h-.25],[.15,h-.22],[.13,h-.2],[.165,h-.12],[.2,h-.1],[.2,h]],0x958f80,{sides:20,plain:true});p.plank(x,.045,z,.42,.09,.42,{colour:0x89836f,wear:.003});return p.mesh(root,[paint(),paint()])}
    // The tortoises themselves are sculpted (residents.js, scripts/figures/tortoise.mjs): these simple shapes, unseen, say where each
    // stands, answer the reader's look, and are shown only if the figure cannot be fetched. Each faces +z.
    function sculpted(group,about){const f=figure('tortoise',group,about);if(f)alive.push(own(f));craft?.shade([[0,0,.6,.78,1.2]],group,.014,[.003,.006,.002])}
    function tortoise(scale,color){
      const g=new THREE.Group();g.scale.set(scale,scale,scale);
      const shellMat=std({color,roughness:.85}),skin=std({color:0x6a6050,roughness:.95}),plate=std({color:0x2e2620,roughness:.9});
      const shell=add(own(new THREE.SphereGeometry(.5,18,10,0,Math.PI*2,0,Math.PI/2)),shellMat,0,.32,0,g);shell.scale.set(1,.95,1.25);
      add(own(new THREE.CylinderGeometry(.52,.5,.1,18)),plate,0,.32,0,g).scale.set(1,1,1.25);
      for(let i=0;i<9;i++){const a=i/9*Math.PI*2,p=add(own(new THREE.CircleGeometry(.12,6)),plate,Math.sin(a)*.3,.62,Math.cos(a)*.37,g);p.rotation.x=-Math.PI/2+.5*Math.cos(a);p.rotation.z=.5*Math.sin(a)}
      for(const [lx,lz] of [[-.33,.42],[.33,.42],[-.32,-.37],[.32,-.37]])add(own(new THREE.CylinderGeometry(.11,.13,.34,8)),skin,lx,.17,lz,g);
      const neck=new THREE.Group();neck.position.set(0,.3,.52);g.add(neck);const n=add(own(new THREE.CylinderGeometry(.08,.1,.42,8)),skin,0,.06,.16,neck);n.rotation.x=Math.PI/2-.5;
      const head=add(own(new THREE.SphereGeometry(.12,10,8)),skin,0,.18,.38,neck);head.scale.set(.9,.8,1.25);
      g.userData.shell=shell;g.userData.neck=neck;g.userData.parts=[shell,n,head];return g}
    // The view (scripts/st-helena-view.py, after Daniell's drawing in the garden room): Plantation House north-east across the lawn
    // among its trees, Norfolk pines, the hills up into cloud to the south towards Diana's Peak, and to the west, below the
    // falling ground, the sea under a hazy sun. Until the picture comes, only the sky's mist and the green of the pasture.
    function buildView(){
      const {cx}=ROOM;
      const mist=own(canvasTexture((c,W,H)=>{const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,VIEW_SKY);sky.addColorStop(HORIZON-.01,'#dcd8cc');sky.addColorStop(HORIZON+.02,'#727949');sky.addColorStop(1,'#727949');c.fillStyle=sky;c.fillRect(0,0,W,H)},16,512));
      const g=new THREE.Group();g.position.set(cx,0,z0-4);outside.add(g);
      const air=own(new THREE.MeshBasicMaterial({map:mist,side:THREE.BackSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      // The picture runs north, east, south, west; the ring is seen from inside, so it is laid on turned about.
      try{new THREE.TextureLoader().load(`${pictures}sthelena-view.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.repeat.x=-1;texture.anisotropy=4;own(texture);air.map=texture;air.needsUpdate=true})}catch(e){}
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#8e9aa8');gr.addColorStop(1,VIEW_SKY);c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:VIEW_FOOT,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
    }
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||benchBook||!bench)return;
      benchBook=placeBook(book,{x:.3,y:.51,z:-.01,yaw:0,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.33,.44,.075)),'secret',bench)}

    // ---------- walking ----------
    function onLawn(x,z){return x>lx0&&x<lx1&&z>lz&&z<z0}
    function inRoom(x,z){return x>x0&&x<x1&&z>=z0&&z<z1}
    const garden=(x,z)=>x>lx0-.5&&x<lx1+.5&&z>lz-.5&&z<z1+.3,atGate=(x,rad)=>Math.abs(x-ROOM.cx)<GATE-rad+.1;
    function contains(x,z){return landed?land.onLand(x-ROOM.cx,z-ROOM.cz):garden(x,z)}
    // (the lawn is level, and the ground is laid a hand's breadth under it)
    const onLevel=(x,z)=>x>lx0-.3&&x<lx1+.3&&z>lz-.2&&(z<z0+.2||x>x0-.3&&x<x1+.3&&z<z1+.3);
    function floorAt(x,z){return !contains(x,z)?null:!landed||onLevel(x,z)?LIFT:Math.max(.05,land.floorAt(x-ROOM.cx,z-ROOM.cz))}
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42;
      if(landed){
        const clear=()=>!blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ);
        if(z>lz-1&&z<lz+1&&atGate(x,rad))return true;
        // Outside the wall, and outside the room: anywhere on the island that can be walked.
        const hits=(a,b,c,d)=>x+rad>a&&x-rad<b&&z+rad>c&&z-rad<d;if(!hits(lx0-.2,lx1+.2,lz-.2,z0+.2)&&!hits(x0-.3,x1+.3,z0,z1+.3))return clear()&&land.open(x-ROOM.cx,z-ROOM.cz,rad);
        if(z<lz||x<lx0||x>lx1||z>z0&&(x<x0||x>x1))return false}
      if(z<z0){if(x-rad<lx0+.2||x+rad>lx1-.2||z-rad<lz+.2)return false;if(Math.hypot(x-jon.x,z-jon.z)<.85+rad*.6)return false}
      else if(x-rad<x0+.2||x+rad>x1-.2||z+rad>z1-.2)return false;
      return !blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ)}

    // ---------- Jonathan ----------
    // He grazes until a reader on the lawn within reach has stood still a little while; then he comes, and stops short of
    // them. If they walk off, he stops and grazes where he is. The first time he arrives, the book is on the bench.
    function tend(dt){
      const p=player.pos,dist=Math.hypot(p.x-jon.x,p.z-jon.z),here=onLawn(p.x,p.z);
      const moved=jon.last?Math.hypot(p.x-jon.last.x,p.z-jon.last.z):0;jon.last={x:p.x,z:p.z};
      jon.still=here&&dist<REACH&&moved<.02*Math.max(1,dt*60)?jon.still+dt:0;
      if(jon.mode==='grazing'&&jon.still>WAIT&&dist>STOP+.1)jon.mode='coming';
      if(jon.mode==='coming'){
        if(!here||jon.still===0&&moved>.05){jon.mode='grazing';return}
        const want=Math.atan2(p.x-jon.x,p.z-jon.z);let turn=want-jon.yaw;while(turn>Math.PI)turn-=Math.PI*2;while(turn<-Math.PI)turn+=Math.PI*2;
        jon.yaw+=Math.sign(turn)*Math.min(Math.abs(turn),dt*.8);
        if(dist>STOP){const step=Math.min(PACE*dt,dist-STOP)*Math.max(0,Math.cos(turn));jon.x+=Math.sin(jon.yaw)*step;jon.z=Math.min(z0-1.1,jon.z+Math.cos(jon.yaw)*step)}
        if(Math.hypot(p.x-jon.x,p.z-jon.z)<=STOP+.05&&Math.abs(turn)<.4)arrive()}
      else if(jon.mode==='arrived'&&dist>STOP+1.5)jon.mode='grazing'}
    function arrive(){
      jon.mode='arrived';const first=!wasFound();
      if(first){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}jon.arrived=true;leaveBook();analytics?.track('Secret Found',{room:'st-helena',secret:'jonathan'});showNotice(`${CARDS.secret[0]}. ${CARDS.secret[1]}`,16);return}
      jon.arrived=true;showNotice('Jonathan has come over to see who it is. He looks, and stays a while.',6)}

    // ---------- doing things ----------
    function enter(){
      activate();raiseLand(true);move(ROOM.cx,ROOM.cz-.7,0);playSample?.('pageTurn',.35,.6);
      showNotice('St Helena, on a misty afternoon: a garden room at the edge of the lawn of Plantation House, the governor’s house, in the green hills in the middle of the island. Out on the grass, the tortoises; and beyond the gate straight ahead the island itself, from Jamestown to Longwood, to walk at a sixth of its size. The signpost across the road shows the ways. The bottle you came through is on the table behind you, to take you back.',17);
      analytics?.track('Room Explored',{room:'st-helena'})}
    function leave(){const p=bottles?.standBefore?.('st-helena')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function interact(object){
      const data=object?.userData;if(land?.interact(object))return true;if(!data||typeof data.type!=='string'||!data.type.startsWith('sthelena-'))return false;
      if(data.type==='sthelena-gate'){showNotice(`${data.title}: ${data.author}`,12);return true}
      if(data.type==='sthelena-chart'){const found=land.found,left=land.names.length-found.length,text=`St Helena is about seventeen kilometres long. This is the middle of it, about seven kilometres by five and a half, set out at a sixth of its size and in its true proportions; the rest is there to be looked at. ${found.length?`You have found ${found.map(k=>land.places[k][0]).join(', ')}.`:'You have not yet found any of the places on it.'} ${left?`There ${left===1?'is one':`are ${left}`} still to find: the signposts name them.`:'You have found them all.'} The coast, the valleys, the roads and the great buildings are where they are. There are far fewer houses than there should be, each larger than it should be, and Jamestown’s streets were lined with houses by the library.`,credit='Heights from the Copernicus DEM: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, roads, walls, houses and names © OpenStreetMap contributors, under the Open Database License.';
        if(openCard)openCard({kicker:'ST HELENA',title:'A chart of the middle of the island',text:`${text}\n\n${credit}`,url:'https://www.openstreetmap.org/copyright'});else showNotice(`${text} ${credit}`,18);return true}
      if(data.type==='sthelena-exit'){leave();return true}
      if(data.type==='sthelena-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'ST HELENA',title:p.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${p.title}: ${data.author}`,12);return true}
      if(data.type==='sthelena-jonathan'){showNotice(`${data.title}: ${data.author}`,16);return true}
      if(data.type==='sthelena-sentinel'){if(showPicture)showPicture({kicker:'ST HELENA',title:SENTINEL.title,src:`${pictures}${SENTINEL.file}.jpg`,caption:data.author,credit:SENTINEL.credit});else showNotice(`${data.title}: ${data.author}`,13);return true}
      if(data.type==='sthelena-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)build();lastNeeded=time}
    function unload(){
      if(!root)return;land?.end();landed=false;outside=null;chartBoard=null;fieldWall=null;paleStone=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;bench=null;benchBook=null;lamp=null;jonathan=null;craft=null;frameWood=null;gilt=null;flameMat=null;painted=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;alive.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('st-helena')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;raiseLand();if(!inside)return;if(landed){land.tick(t,dt,{scene,ambient});chartBoard?.again()}
      tend(dt);
      if(jonathan){jonathan.position.set(jon.x,0,jon.z);jonathan.rotation.y=jon.yaw;const neck=jonathan.userData.neck;if(neck)neck.rotation.x=jon.mode==='grazing'?.35+.12*Math.sin(t*.8):jon.mode==='arrived'?-.25:0}
      if(!landed||Math.hypot(player.pos.x-ROOM.cx,player.pos.z-ROOM.cz)<45)for(const f of alive)f.tick(t,dt)}
    // Under the open sky the camera must see to the far side of the island; the room's flags ring, and the grass does not.
    const sight=(x,z)=>landed&&contains(x,z)?2900:0,surfaceAt=(x,z)=>inRoom(x,z)?'stone':'carpet';
    return {contains,floorAt,allowed,sight,surfaceAt,land,raiseLand,lift:LIFT,gate:GATE,get landed(){return landed},interact,update,enter,leave,activate,unload,catalogue,room:ROOM,lawn:LAWN,bench:BENCH,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,pictures:PICTURES,sentinel:SENTINEL,jonathan:jon,
      get built(){return !!root},get books(){return books.slice()},get found(){return wasFound()},zoneAt:(x,z)=>contains(x,z)?'st-helena':null,inRoom,onLawn};
  };
})();
