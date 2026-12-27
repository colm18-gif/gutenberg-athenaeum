// The Galápagos: Post Office Bay on Floreana, which Darwin knew as Charles Island, at dusk, reached through the seventh
// ship in a bottle on the Long Corridor's shelf (ships-in-bottles.js, handed `bottles`; the first on its lower tier).
// A shelter of driftwood and whale-ship timber at the head of the beach holds the books: the Beagle's on the west wall,
// the whalers' on the east, and on the north, between FitzRoy's chart and Gould's finches, the argument the islands
// started. The bay faces north: +z is north here, and +x west. Since 27 December 2026 the north and west of the island itself are laid round it, to be
// walked (galapagos-land.js); the painted ring is what is seen until its ground has been fetched. Outside, on the sand among the lava, are the post-office barrel on its post, a giant tortoise, prickly
// pears, a sea lion asleep and marine iguanas on the rocks; all round, painted inside a ring, the bay at sunset, the other
// islands, and a whale-ship at anchor. Two lights: the low sun, and the lantern in the shelter.
//
// The cards keep to what is attested: the Beagle among the islands from 15 September to 20 October 1835, Darwin ashore on
// Chatham, Charles, Albemarle and James; Gould's finches; the whalers and their tortoises; Ecuador's since 1832, a World
// Heritage site since 1978; the barrel's tradition, told without quotation. Every quotation (`QUOTES`) is checked against
// the library's own texts by a test: Darwin's Voyage, Melville's Encantadas, Chase's Essex.
//
// The secret is the barrel. Look in it: letters for all over the world, for whoever is going their way to carry by hand,
// and among them, with no address at all, Melville's Piazza Tales (shelf `galapagos-encantadas`), left on the barrel's lid,
// found for good (athenaeum-galapagos-barrel; ?barrel). Melville had been among the islands on the whaler Acushnet in 1841.
(function(){
  'use strict';

  // The library's own books: Darwin's Voyage and his Journal of Researches; Moby-Dick; the Origin and Wallace's Island Life.
  const OWN={beagle:[944,3704],whalers:[2701],taught:[1228,32021]};
  const GROUPS=[
    {key:'beagle',name:'THE BEAGLE, 1835',sub:'Darwin, his captain, and what they brought home',wall:'west',max:6,ids:OWN.beagle},
    {key:'whalers',name:'THE WHALERS',sub:'The ships that called for tortoises',wall:'east',max:4,ids:OWN.whalers},
    {key:'taught',name:'WHAT THE ISLANDS TAUGHT',sub:'The argument they started',wall:'north',max:3,ids:OWN.taught}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    curious:'The natural history of these islands is eminently curious, and well deserves attention.',
    mystery:'that great fact--that mystery of mysteries--the first appearance of new beings on this earth',
    different:'the different islands to a considerable extent are inhabited by a different set of beings',
    lawson:'he could with certainty tell from which island any one was brought',
    raps:'I frequently got on their backs, and then giving a few raps on the hinder part of their shells, they would rise up and walk away',
    balance:'but I found it very difficult to keep my balance',
    antediluvian:'These huge reptiles, surrounded by the black lava, the leafless shrubs, and large cacti, seemed to my fancy like some antediluvian animals.',
    hideous:'It is a hideous-looking creature, of a dirty black colour, stupid, and sluggish in its movements.',
    whalers:'This archipelago has long been frequented, first by the bucaniers, and latterly by whalers',
    birds:'The few dull-coloured birds cared no more for me than they did for the great tortoises.',
    cinders:'Take five-and-twenty heaps of cinders dumped here and there in an outside city lot',
    enchanted:'the Encantadas, or Enchanted Isles',
    turtle:'obtained three hundred turtle',
    charles:'We then visited Charles Island, where we procured sixty more.'
  };
  const SOURCES={curious:944,mystery:944,different:944,lawson:944,raps:944,balance:944,antediluvian:944,hideous:944,whalers:944,birds:944,cinders:15859,enchanted:15859,turtle:61931,charles:61931};
  const q=key=>`“${QUOTES[key].replace(/--/g,'—')}”`;
  const CARDS={
    sign:['The Galápagos','Volcanic islands on the equator in the Pacific, about a thousand kilometres west of the coast of South America. They have belonged to Ecuador since 1832, most of their land is a national park, and they have been a World Heritage site since 1978.'],
    bay:['Post Office Bay','On Floreana, which Darwin knew as Charles Island. By tradition the whalers left letters in a barrel here for ships going home to carry, from about the end of the eighteenth century, and visitors still leave postcards in it, and take away any they can deliver by hand.'],
    barrel:['The post office','A barrel on a post, with letters in it, waiting for someone going their way.'],
    beagle:['September 1835',`The Beagle reached the islands on 15 September 1835 and sailed on 20 October, while her officers surveyed them. Darwin went ashore on Chatham, Charles, Albemarle and James Islands. ${q('curious')}`],
    different:['Island by island',`On Charles Island the vice-governor, Mr Lawson, told Darwin that ${q('lawson')}. Darwin had mixed his collections together before he saw what that meant: ${q('different')}. And so, he wrote, ${q('mystery')}.`],
    finches:['Darwin’s finches','Darwin collected the finches but did not label most of them by island. It was John Gould, in London in 1837, who saw that they were a group of distinct species. They are named for Darwin now, though the Origin does not mention them.'],
    tortoise:['A giant tortoise',`${q('raps')}, Darwin wrote, ${q('balance')}. The whale-ships took them away by the thousand, alive, for meat on the voyage, and some of the islands’ kinds are gone.`],
    iguanas:['Marine iguanas',`Lizards that feed on seaweed in the sea, and nowhere else in the world. Darwin was not taken with them: ${q('hideous')}`],
    sealion:['A sea lion','Asleep on the sand, and not about to move for anyone.'],
    cactus:['Prickly pear',`The tree-high prickly pears of the islands, which the tortoises eat. ${q('antediluvian')}`],
    whalers:['The whalers',`${q('whalers')}, Darwin wrote. The whale-ships of Nantucket and New Bedford called for water, wood and tortoises. The Essex called in October 1820, the month before a whale sank her. Off Hood’s Island she ${q('turtle')}, her mate wrote; ${q('charles')} That is this island.`],
    melville:['The Encantadas',`Melville came among the islands as a young sailor on the whaler Acushnet in 1841, and wrote of them in ten sketches: ${q('cinders')}, he begins, and imagine it all magnified, and you have ${q('enchanted')}.`],
    shelf_beagle:['The Beagle, 1835','Darwin’s own account of the voyage, in its two forms; his captain’s narrative; and the birds and reptiles he brought home, as Gould and Bell described them.'],
    shelf_whalers:['The whalers','The ships that came for tortoises: Melville’s book of the whale, and the Essex, sunk by a whale the month after she called here, whose story he read.'],
    shelf_taught:['What the islands taught',`What Darwin made of it twenty years on, and Wallace’s book on why islands have the animals they have. ${q('mystery')}.`],
    chart:['The chart','The Admiralty’s chart of the Galápagos, published in 1841 from the survey that FitzRoy and the Beagle’s officers made in 1835.'],
    map1794:['The Enchanted Isles','A map of 1794 with their old name. The Spanish called them las Islas Encantadas, the enchanted isles, for the currents and mists that made them hard to find.'],
    finches_picture:['Gould’s finches','The heads of four of the Galápagos finches, after John Gould, as Darwin printed them in the second edition of his Journal of Researches, in 1845.'],
    tortoise_picture:['The tortoises','Giant tortoises of the Galápagos, from Cassell’s Natural History, 1878.'],
    bench:['A bench','Driftwood on two blocks of lava, looking out over the bay.'],
    secret:['A letter with no address','You look into the barrel. Letters for Boston and Bristol, Valparaíso and New Bedford, waiting for someone going their way; and at the bottom, with no address at all, a book. Melville’s Piazza Tales, with his ten sketches of these islands, now on the barrel’s lid.']
  };
  const PICTURES={
    chart:{file:'galapagos-chart',title:'Galapagos Islands, surveyed by Captn. Robt. Fitz Roy R.N. and the officers of H.M.S. Beagle, 1836',credit:'Admiralty Chart No. 1375, published 1841. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:1.35,card:'chart'},
    finches:{file:'galapagos-finches',title:'Darwin’s finches',credit:'After John Gould, from Darwin’s Journal of Researches, 1845. Public domain, from Wikimedia Commons.',ratio:.75,card:'finches_picture'},
    tortoise:{file:'galapagos-tortoise',title:'Gigantic land tortoises from the Galapagos Islands',credit:'Cassell’s Natural History, 1878. Public domain, from Wikimedia Commons.',ratio:.77,card:'tortoise_picture'},
    map1794:{file:'galapagos-1794',title:'Galapagos or Inchanted Islands',credit:'1794. Public domain, from Wikimedia Commons.',ratio:.82,card:'map1794'}
  };
  const FOUND_KEY='athenaeum-galapagos-barrel';

  window.createGalapagosIsland=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,figure=null,showPicture=null,storage=null,search='',pictures='assets/pictures/',camera=null,ambient=null,low=()=>false,isReducedMotion=()=>false,openCard=null,loadLand=null}=options;
    // The shelter (open to the north) and the beach before it, down to the lava and the sea, `LIFT` metres above it. The way to the rest of the
    // island goes off along the beach to the right, under the board at `GATE`.
    const ROOM={cx:9000,cz:-18000,w:8,d:4,h:2.8},SHORE=10,BEACH=8.5,LIFT=.25,GATE={x:-6.6,z:7.3,yaw:-1.19,half:1.35};
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zs=z1+SHORE;
    const KEEP=25,R=26,EYE=1.72,HORIZON=.6,PANO=26;
    const BARREL={x:ROOM.cx+4.6,z:z1+3},TORTOISE={x:ROOM.cx-3.1,z:z1+7.0},BENCH={x:ROOM.cx-.8,z:z1+5.4};
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](barrel|postoffice|post-office|encantadas)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,barrelTop=null,barrelBook=null,lantern=null,tortoise=null,craft=null,flames=[],outside=null,landed=false,chartBoard=null,homely=[],away=null;
    // ---------- the island round it ----------
    const land=window.createGalapagosLand?.({THREE,player,camera,canvasTexture,at:{x:ROOM.cx,y:-LIFT,z:ROOM.cz},storage,search,showNotice,openCard,playSample,analytics,figure,low,isReducedMotion,...loadLand?{load:loadLand}:{}})||null;
    // Once its ground has been fetched it is laid a piece a frame, and then the painted ring is put away.
    function raiseLand(all=false){
      if(!land||landed||!root||!craft)return;if(!land.ready){land.load();return}
      if(!land.begun)land.begin(root,craft);else land.next();while(all&&!land.built)land.next();if(!land.built)return;
      landed=true;outside.visible=false;homely=root.children.filter(o=>o!==outside&&o!==land.root&&!o.isLight);for(const m of land.marks){interactables.push(m);ours.push(m)}hangGate();hangChart()}
    // The shelter and all that is in it is a speck from the hills, and dear to draw: beyond `FAR` it is not drawn, and comes back as it was.
    const FAR=135;
    function minding(){const off=landed&&Math.hypot(player.pos.x-ROOM.cx,player.pos.z-ROOM.cz)>FAR;if(off===!!away)return;if(off){away=homely.filter(o=>o.visible);for(const o of away)o.visible=false}else{for(const o of away)o.visible=true;away=null}}
    // Two of the ship's timbers and a beam across the way out, with what is written on it from either side.
    function hangGate(){
      const g=new THREE.Group(),k=craft.kit(),W={colour:0x4a3a2c,wear:.02},b=GATE.half+.1;g.position.set(ROOM.cx+GATE.x,0,ROOM.cz+GATE.z);g.rotation.y=GATE.yaw;root.add(g);
      for(const s of [-1,1]){k.plank(s*b,1.35,0,.2,3.1,.2,W);k.stone(s*b,.03,.02,.3,{squash:.55,detail:2,jag:.4,colour:0x2a2a2d});k.pole([[s*(b-.08),2.2,0],[s*(b-.42),2.68,0]],.05,{sides:6,colour:0x4f3e2f})}k.plank(0,2.82,0,b*2+.6,.18,.18,{...W,roll:.012});for(const s of [-1,1])k.pole([[s*.7,2.78,0],[s*.7,2.62,0]],.014,{sides:4,colour:0x7d6a45,wobble:0});stand(k,g,0x9da3ad).name='galapagos-gate';
      for(const [text,sub,o,yaw] of [['TO THE ISLAND','the old trail inland · the flamingos',-.04,Math.PI],['THE POST OFFICE','books, the barrel, and the bottle home',.04,0]]){const f=sign(g,text,sub,2.0,.34,0,2.44,o);f.rotation.y=yaw;mark(f,{type:'galapagos-gate',title:yaw?'The way to the rest of the island':'The post office',author:!yaw?'The shelter, with the library’s books about the islands, the whalers’ barrel, and the bottle you came through.':'The signpost beyond this board names the places and how far they are. To the right the old trail goes inland, up through the dry wood to the green hills and the spring; straight on, the way goes along the shore to Punta Cormorant and its lagoon. Floreana is here at a ninth of its size, so a day’s walk takes about ten minutes.',action:'READ'})}
      const c=Math.cos(GATE.yaw),q=Math.sin(GATE.yaw);for(const s of [-1,1])block(g.position.x+s*b*c,g.position.z-s*b*q,.3,.3)}
    // A chart beside it, with the places found filled in.
    function hangChart(){
      const {w:W,h:H,draw:drawn}=land.chart({title:'FLOREANA, THE NORTH AND WEST',tall:62}),g=new THREE.Group();g.position.set(ROOM.cx-7.4,0,ROOM.cz+4.5);g.rotation.y=1.15;root.add(g);let ctx=null;const draw=c=>{ctx=c;drawn(c)};
      const map=own(canvasTexture(draw,W,H)),h2=Math.min(1.8,1.6*H/W),w=h2*W/H,data={type:'galapagos-chart',title:'A chart of Floreana',author:'The shore, the trail, and the places you have found.',action:'LOOK'},y=1.5;
      mark(add(own(new THREE.PlaneGeometry(w,h2)),std({map,roughness:.95,color:0xb0b2b6}),0,y,.04,g),data);const k=craft.kit();for(const s of [-1,1])k.plank(s*(w/2+.07),1.15,0,.1,2.6,.1,{colour:0x4e463c,wear:.012});for(const e of [-1,1])k.plank(0,y+e*(h2/2+.04),0,w+.2,.08,.06,{colour:0x544c42});for(let i=0;i<6;i++)k.plank((i-2.5)*(w+.06)/6,y,-.012,(w+.06)/6-.006,h2+.04,.035,{colour:[0x7c705e,0x6e6353,0x857966][i%3],wear:.004});stand(k,g,0x9da3ad).name='galapagos-chart-board';block(g.position.x,g.position.z,.8,w+.1);
      chartBoard={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true}}}
    const alive=[],foam=[],VIEW_DIM=0xa6a6a6;// the library's exposure is set for lamplight: a painted sky is let down to suit
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'galapagos-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{if(craft){let g=text.length*37+5;const n=()=>(g=g*16807%2147483647)/2147483647;c.fillStyle='#4a3d30';c.fillRect(0,0,W,H);for(let i=0;i<150;i++){c.fillStyle=n()>.5?'rgba(24,18,12,.22)':'rgba(150,130,104,.16)';c.fillRect(n()*W-60,n()*H,60+n()*240,1+n()*1.6)}
          c.fillStyle='#b9ab8a';c.textAlign='center';c.font='bold 29px Georgia';c.fillText(text,W/2,sub?48:H/2+10,W-40);if(sub){c.font='italic 21px Georgia';c.fillText(sub,W/2,82,W-40)}for(let i=0;i<90;i++){c.fillStyle='rgba(74,61,48,.55)';c.fillRect(n()*W,n()*H,3+n()*16,1)}return}
        c.fillStyle='#e8dcc0';c.fillRect(0,0,W,H);c.strokeStyle='#5a3e22';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#2a1c10';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      const face=add(own(new THREE.PlaneGeometry(w,h)),std(craft?{map,roughness:.95}:{map,emissive:0x2a2218,emissiveIntensity:.25,roughness:.9}),x,y,z,parent);if(craft)box(w+.03,h+.03,.03,std({color:0x3b3025,roughness:.95}),0,0,-.017,face);return face}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:(arrivals.encantadas||[]).map(id=>findBook(id)).filter(Boolean)}}

    // ---------- the bottle on the corridor's shelf: the Beagle under sail for low black volcanic islands ----------
    bottles?.add({key:'galapagos',title:'The Galápagos',label:'THE GALÁPAGOS',author:'A brig under sail for a scatter of low black islands on the equator, each with its crater, as the Beagle sailed among them in 1835.',
      island:[[.06,.035,.03],[.1,.045,.04],[.14,.03,.025]],land:0x3e3a34,enter});

    // ---------- made by hand ----------
    // With island-camp.js's tools (26 December 2026, the owner's wish, after St Helena: beside Jonathan this beach was still boxes,
    // balls and cylinders). The animals are sculpted (residents.js; scripts/figures: tortoise, sealion, iguana); the simple shapes in
    // `buildShore`, unseen, say where the first two stand, answer the reader's look, and are shown only if a figure cannot be fetched.
    // Everything here is lit by the hall's lamplight, which is strong and yellow: wood, rock and leaf are let down to suit.
    const dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)},stand=(k,parent,hex)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);return m};
    const roofY=z=>ROOM.h+.1+.17*(z-z0),smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const ground=(x,z)=>-.012+.012*Math.sin(x*1.7+Math.sin(z*1.1))*Math.sin(z*1.9)-.75*Math.pow(Math.max(0,z-z1-8)/3,2);
    const SPOTS=[[-6.1,.75,1.9,.92],[-5.0,.45,1.25,1],[-3.1,.7,-1.35,.86],[-1.3,.5,2.6,.95],[-.5,.95,1.7,.78],[1.2,.6,-1.7,1],[3.5,.55,1.4,.9],[4.6,.85,-2.5,.84],[5.7,.6,-1.2,.96]];// dx, dz from the lava's edge, yaw, size
    // The lava: a low flow along the water with a wrinkled skin, sunk under the sand in places, and level where an iguana lies.
    function lavaAt(x,z){const {cx}=ROOM,N=craft.noise;let by=0;for(const [dx] of SPOTS)by=Math.max(by,smooth(1.25,.6,Math.abs(x-cx-dx)));const o=z-z1-BEACH-.05-(1-by*.75)*(.42+.5*N(x*.9,7,2))-.1*Math.abs(N(x*3.1,8,2)),e=Math.min(1,Math.max(0,o/.42)),l=smooth(2.15,1.35,z-z1-BEACH);let here=Math.max(by,.25+.75*smooth(-.35,.15,N(x*.42,3,1)));here*=smooth(9.3,7.6,Math.abs(x-cx));
      let y=.27+.24*N(x*.8,1,z*.9)+.05*Math.abs(N(x*2.6+z,2,z*2.2))+.022*Math.sin(z*17+4*N(x*1.2,5,z*1.4))+.03*N(x*6,4,z*6);for(const [dx,dz,,s] of SPOTS){const d=Math.hypot(x-cx-dx,(z-z1-BEACH-.05-dz)*1.1)/s;y+=(.3-y)*smooth(1.05,.5,d)}
      y=-.42+(y+.42)*Math.sqrt(e)*l*here;for(const [dx,dz,,s] of SPOTS)y+=(.3-y)*smooth(.62,.3,Math.hypot(x-cx-dx,(z-z1-BEACH-.05-dz)*1.1)/s);return y}
    function layGround(){
      const {cx}=ROOM,C=craft,N=C.noise,X=16,za=z0-5.5,zb=z1+12,lin=hex=>{const c=new THREE.Color(hex);return [c.r,c.g,c.b]},DRY=lin(0x3b332b),WET=lin(0x1d1915),PALE=lin(0x574b3f),mixed=(a,b,t,s=1)=>[0,1,2].map(m=>(a[m]+(b[m]-a[m])*t)*s);
      // Dark sand, drifted, with a wrack line, and dark where the sea has been; its edges are lost in the painted ground.
      const k=C.kit(cx,0,z1+3),fade=[];k.grid(64,56,(u,v)=>{const x=cx-X+u*X*2,z=zb-v*(zb-za);return [x,ground(x,z),z]},(u,v,p)=>{const o=p[2]-z1,wet=smooth(7.4,9.2,o+.35*N(p[0]*.6,1,2)),drift=.5+.5*N(p[0]*.5+p[2]*.3,2,p[2]*.9);fade.push(smooth(0,3.4,X-Math.abs(p[0]-cx)+1.1*N(p[0]*.6,6,p[2]*.6))*smooth(0,2.6,p[2]-za));return mixed(mixed(DRY,PALE,.55*drift*drift),WET,wet,1+.14*N(p[0]*2.2,3,p[2]*2.2))},{plain:true,uv:(u,v)=>[u*X*2*.42,v*(zb-za)*.42]});
      const g=k.geometry(),c=g.attributes.color,rgba=[];for(let i=0;i<c.count;i++)rgba.push(c.getX(i),c.getY(i),c.getZ(i),fade[i]);g.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));own(g);
      const sand=add(g,std({map:C.sandy.map,vertexColors:true,roughness:1,transparent:true}),cx,0,z1+3,root);sand.name='galapagos-sand';sand.raycast=()=>{};
      const flow=C.kit(cx,0,z1+BEACH+1);flow.grid(150,22,(u,v)=>{const x=cx-9.4+u*18.8,z=z1+BEACH+2.35-v*2.3;return [x,lavaAt(x,z),z]},(u,v,p)=>{const w=N(p[0]*3,p[1]*9,p[2]*3),b=smooth(.0,-.22,p[1]);return mixed(mixed(lin(0x191b20),lin(0x2b2d33),.35+.5*w),lin(0x0b0d10),b,.8+.3*N(p[0]*9,1,p[2]*9))},{plain:true,uv:(u,v)=>[u*13,v*1.7]});const lava=flow.mesh(root);lava.name='galapagos-lava';lava.raycast=()=>{};
      // Broken lava along the flow, at the sides and behind; pebbles; and red crabs on it.
      let q=31;const r=(a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647),stone=(d,s)=>{const t=C.kit();t.stone(0,0,0,1,{squash:s,detail:d,jag:.55,colour:0x202328});return own(t.geometry())},tones=[0xffffff,0xd8d0cc,0xb4b0b4,0xe8d6c6],big=[],small=[],set=(list,x,z,s,y=ground(x,z))=>list.push([x,y,z,r(0,6.3),r(-.2,.2),r(-.2,.2),s,tones[Math.floor(r(0,4))]]);
      for(let i=0;i<15;i++){const x=cx-9.2+i*1.32+r(-.3,.3),z=z1+BEACH+r(1.1,1.9);if(!SPOTS.some(([dx,dz])=>Math.hypot(x-cx-dx,z-z1-BEACH-.05-dz)<1.15))set(big,x,z,r(.22,.5),r(-.05,.1))}
      for(let i=0;i<22;i++){const s=i%2?1:-1;{const x=cx+s*r(12.7,15.6),z=r(z0-2,z1+9.6),e=r(.2,.62);if(s>0||z<ROOM.cz-9)set(big,x,z,e)}}for(let i=0;i<9;i++)set(big,cx+r(-11,11),z0-r(1.2,4.4),r(.2,.5));for(let i=0;i<7;i++){const s=i%2?1:-1;set(big,cx+s*r(4.9,11.8),z1-r(.7,3.6),r(.18,.42))}
      for(let i=0;i<150;i++)set(small,cx+r(-12.4,12.4),z1+(i%3?r(6.2,9.4):r(.6,9)),r(.018,.06));
      for(const m of [C.many(stone(2,.72),big,root,'galapagos-rocks'),C.many(stone(0,.6),small,root,'galapagos-pebbles')])m.raycast=()=>{};
      const crab=C.kit();crab.stone(0,.035,0,.045,{squash:.5,detail:1,sx:1.25,jag:.1,colour:0x3a120c});for(const s of [-1,1]){for(let i=0;i<4;i++){const a=(i-1.5)*.42;crab.pole([[s*.045,.036,-.012*i+.02],[s*(.085+.012*Math.cos(a)),.062,Math.sin(-a)*.07],[s*(.125+.012*Math.cos(a)),.002,Math.sin(-a)*.115]],v=>.0075-.005*v,{sides:3,colour:i%2?0x471a10:0x3b130c,wobble:0})}crab.pole([[s*.035,.034,.035],[s*.06,.03,.07],[s*.03,.026,.095]],v=>.008+.007*Math.sin(v*3),{sides:4,colour:0x55281a,wobble:0})}
      const crabs=[];for(let i=0;i<9;i++){const x=cx-7.6+i*1.85+r(-.3,.3),z=z1+BEACH+r(.25,1.35);crabs.push([x,Math.max(lavaAt(x,z),ground(x,z))+.004,z,r(0,6.3),0,0,r(.62,.95),[0xffffff,0xb8a8a0][i%2]])}C.many(own(crab.geometry()),crabs,root,'galapagos-crabs').raycast=()=>{};
      // The wash: a lace of foam that runs up the sand and back.
      const lace=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);let g=19;const n=()=>(g=g*16807%2147483647)/2147483647;for(let i=0;i<620;i++){const t=n(),x=n()*W,y=H*(.05+.9*t*t),R=2+n()*13*(1-t*.5),a=(.62-.5*t)*(.4+n()*.6);for(const dx of [-W,0,W]){c.strokeStyle=`rgba(255,252,240,${a})`;c.lineWidth=.8+n()*2.4*(1-t);c.beginPath();c.ellipse(x+dx,y,R*1.9,R*.8,n()*.5-.25,n()*6,3+n()*4);c.stroke()}}const e=c.createLinearGradient(0,0,0,H*.12);e.addColorStop(0,'rgba(255,252,240,0)');e.addColorStop(.5,'rgba(255,252,240,.75)');e.addColorStop(1,'rgba(255,252,240,0)');c.fillStyle=e;for(let x=0;x<W;x+=6){c.globalAlpha=.35+.65*n();c.fillRect(x,3*Math.sin(x*.05),6,H*.12)}c.globalAlpha=1;c.globalCompositeOperation='destination-in';const edge=c.createLinearGradient(0,0,0,H);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(.14,'rgba(0,0,0,1)');edge.addColorStop(.7,'rgba(0,0,0,1)');edge.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=edge;c.fillRect(0,0,W,H)},512,128));if(THREE.RepeatWrapping)lace.wrapS=THREE.RepeatWrapping;
      const foamy=own(new THREE.MeshBasicMaterial({map:lace,transparent:true,depthWrite:false,fog:false,color:0x86837c}));
      for(const [o,s,seed] of [[9.15,1,0],[10.2,.8,5]]){const f=C.kit(cx,0,z1+o);f.grid(60,8,(u,v)=>{const x=cx-15+u*30,z=z1+o+.35*Math.sin(x*.5+seed)+.2*Math.sin(x*1.3+seed)+(1-v)*1.7;return [x,Math.max(-.232,ground(x,z-.5)+.02),z]},()=>[1,1,1],{uv:(u,v)=>[u*7+seed*.13,v]});const m=f.mesh(outside,foamy);m.raycast=()=>{};m.renderOrder=2;m.name='galapagos-foam';foam.push({m,z:m.position.z,s,seed})}
      grow(lin,r,tones)}
    // What grows on the dry side of the beach: palo santo, leafless and grey for most of the year, and low scrub.
    function grow(lin,r,tones){
      const {cx}=ROOM,C=craft,bushes=[];for(const [x,z,ht] of [[cx-7.2,z1-1.6,3.6],[cx+7.6,z1-2.4,4.1],[cx-12.6,z1+13,0],[cx+13.6,z1+1.6,3.4],[cx+1.6,z0-3,4.2]]){if(!ht)continue;const k=C.kit(x,0,z);
        const fork=(p,d,l,w,n)=>{const e=[p[0]+d[0]*l,p[1]+d[1]*l,p[2]+d[2]*l],m=[0,1,2].map(i=>(p[i]+e[i])/2+(i===1?0:r(-.07,.07)*l));k.pole([p,m,e],v=>w*(1-.38*v),{sides:n>2?6:n?4:3,colour:n>2?0x4a4a4c:0x565457,wobble:.16});if(n)for(let i=0,c=n>2?3:2;i<c;i++){const a=r(0,6.3),s=r(.45,.85),q=[d[0]+Math.cos(a)*s,d[1]*.9+r(-.05,.25),d[2]+Math.sin(a)*s],L=Math.hypot(...q);fork(e,q.map(v=>v/L),l*r(.66,.84),w*.6,n-1)}};
        for(let i=0;i<2;i++){const a=r(0,6.3);fork([x+Math.cos(a)*.08,-.1,z+Math.sin(a)*.08],[Math.cos(a)*.22,.97,Math.sin(a)*.22],ht*.27,.075,4)}stand(k,root,0xb0b4bc).raycast=()=>{}}
      for(let i=0;i<26;i++){const s=i%2?1:-1,back=i%3===0,x=cx+(back?r(-11,11):s*r(12.8,15.4)),z=back?z0-r(1,4.6):r(z0-1,z1+7);if(!back&&s<0)continue;bushes.push([x,-.06,z,r(0,6.3),0,0,r(.4,.95),[0x6b6a62,0x5c5e58,0x78735f,0x565b58][i%4]])}C.many(C.bush(),bushes,root,'galapagos-scrub').raycast=()=>{};
      C.shade(bushes.map(b=>[b[0],b[2],.7*b[6],.7*b[6],.8]),root,.012,SHADE)}
    // The shelter: weathered planks on whale-ship timbers, open to the sea; rafters, battens and a thatch of dry palm.
    const WOODS=[0x5e5344,0x6b5f4e,0x54493c,0x74685a,0x625645];
    function raiseShelter(){
      const {cx,cz,w,d,h}=ROOM,C=craft,k=C.kit(cx,0,cz),front=roofY(z1),L=C.line;let n=0;const tone=()=>WOODS[(n++*7)%5];
      for(let i=0;i<Math.ceil(front/.262);i++){const y=.13+i*.262,a=Math.max(z0,z0+(y+.1-h-.1)/.17);if(y<roofY(z0)-.06){const j=cx-1.6+((i*37)%7)*.55;k.plank((x0+j)/2,y,z0,j-x0-.01,.275,.05,{colour:tone(),pitch:.05,wear:.01});k.plank((x1+j)/2,y,z0,x1-j-.01,.275,.05,{colour:tone(),pitch:.05,wear:.01})}
        if(a<z1-.3)for(const [x,s] of [[x0,1],[x1,-1]])k.plank(x,y,(a+z1)/2,.05,.275,z1-a+.08,{colour:tone(),roll:s*.05,wear:.01})}
      // Her timbers: squared with an adze, bolt-holes and all; and grown knees under the beam.
      const T={colour:0x4a3a2c,wear:.02};for(const x of [x0,cx-1.4,cx+1.4,x1]){k.plank(x,front/2-.05,z1,.2,front,.2,T);for(const y of [.6,1.15,2.5])k.pole([[x+.02,y,z1+.095],[x+.02,y,z1+.112]],.017,{sides:6,colour:0x3a2c22,cut:0x2a1f18,wobble:0})}for(const x of [x0+.06,x1-.06])k.plank(x,h/2,z0+.06,.16,h,.16,T);for(const x of [cx-1.4,cx+1.4])k.plank(x,h/2,z0+.05,.12,h,.1,T);
      k.plank(cx,front-.11,z1,w+.5,.22,.2,T);k.plank(cx,h,z0+.04,w+.3,.16,.16,T);for(const [x,s] of [[x0,1],[cx-1.4,-1],[cx-1.4,1],[cx+1.4,-1],[cx+1.4,1],[x1,-1]])k.pole([[x+s*.07,front-1.02,z1],[x+s*.13,front-.6,z1],[x+s*.36,front-.3,z1],[x+s*.8,front-.2,z1]],v=>.055+.03*Math.sin(v*3.1),{sides:6,colour:0x4f3e2f,wobble:.16});
      // Rafters and battens, with the dry leaf seen between them from below.
      const za=z0-.45,zb=z1+.85;for(let i=0;i<9;i++){const x=x0-.3+i*(w+.6)/8;k.pole(L([x,roofY(za)+.03,za],[x+.03,roofY(zb)+.03,zb],4,[.03,0,0]),.05,{sides:7,colour:0x6a5a45,cut:0x8a7556})}for(let i=0;i<9;i++){const z=za+.15+i*(zb-za-.3)/8;k.pole(L([x0-.42,roofY(z)+.095,z],[x1+.42,roofY(z)+.095,z],5,[0,.02,0]),.022,{sides:5,colour:0x75644a})}
      k.grid(70,10,(u,v)=>{const z=za+(zb-za)*v;return [x0-.42+u*(w+.84),roofY(z)+.125+.02*C.noise(u*60,v*4,1),z]},(u,v,p)=>{const t=.55+.6*C.noise(p[0]*9,p[2]*1.4,2);return [.15*(1+.5*t),.1*(1+.5*t),.045*(1+.5*t)]},{uv:(u,v)=>[u*9,v*3]});
      // The floor, from the same ship, with sand blown in over the front boards.
      for(let i=0;i<14;i++){const z=z0+.15+i*(d-.05)/14,j=cx-2.4+((i*29)%9)*.6;for(const [a,b] of [[x0,j],[j,x1]])k.plank((a+b)/2,-.015+(i%3)*.002,z,b-a-.012,.06,.27,{colour:[0x574c3e,0x4e4437,0x625646][(i+(a===j))%3],wear:.006})}
      // Two oars and a harpoon laid up on ropes under the rafters.
      const y=2.98;C.oar(k,[cx-2.9,y,cz+1.1],[cx+.7,y+.02,cz+1.2]);C.oar(k,[cx+3,y,cz+1.35],[cx-.6,y+.03,cz+1.32]);for(const x of [cx-2.2,cx+2.1])k.pole([[x,roofY(cz+1)+.1,cz+1.02],[x,y-.03,cz+1.02],[x,y-.06,cz+1.24],[x,y-.03,cz+1.46],[x,roofY(cz+1.4)+.1,cz+1.46]],.012,{sides:4,colour:0x7d6a45});k.pole(L([cx-1.6,y+.03,cz+1.42],[cx+1.3,y+.05,cz+1.42],3),.02,{sides:6,colour:0x6f5a40});k.pole(L([cx+1.3,y+.05,cz+1.42],[cx+2.05,y+.05,cz+1.42],2),.009,{sides:5,colour:0x4a4640,wobble:0});k.grid(1,1,(u,v)=>[cx+2.02+v*.2,y+.05+(u-.5)*.15*(1-v),cz+1.42],()=>[.07,.065,.06]);
      // Boards for the brass plates, on the posts and at the walls' ends.
      for(const x of [cx-1.4,cx+1.4])k.plank(x,1.45,z1+.115,.54,.27,.03,{colour:0x5a4a3a,wear:.004});for(const [x,s] of [[x0,1],[x1,-1]])k.plank(x+s*.045,1.45,z1-.45,.03,.27,.54,{colour:0x5a4a3a,wear:.004});
      // Under the shelves: casks for water, a coil of rope, a crate.
      C.cask(k,x0+.36,.02,cz-1.05,.46);C.cask(k,x0+.33,.02,cz-.6,.38);C.coil(k,x0+.38,.02,cz+.35,.2,6,.02);C.cask(k,x1-.36,.02,cz-1.3,.46);C.creel(k,x1-.36,.02,cz-.55,.75);const crate=(x,z,s)=>{for(const o of [-1,0,1])for(const e of [-1,1])k.plank(x,.1+.13*(o+1)*s,z+e*.17*s,.56*s,.115*s,.02,{colour:0x74644c,wear:.004});for(const e of [-1,1])k.plank(x+e*.27*s,.2*s+.03,z,.02,.4*s,.34*s,{colour:0x6a5b45,wear:.004});k.plank(x,.42*s+.03,z,.6*s,.02,.4*s,{colour:0x7c6b52,wear:.005})};crate(cx+1.75,z0+.32,.95);C.coil(k,cx+2.9,.02,z0+.36,.17,5,.018);
      const m=stand(k,root,0x9da3ad);m.name='galapagos-shelter';m.raycast=()=>{};
      // The thatch itself: dry fans of palm laid in courses down the slope, each over the one below, and a fringe at the eaves.
      const leaf=C.kit();leaf.pole([[0,0,0],[0,.02,-.7],[0,-.01,-1.4]],v=>.012*(1-v*.7),{sides:3,colour:0x7c6640,wobble:0});for(let i=0;i<22;i++){const t=.04+.92*i/22;for(const s of [-1,1])leaf.blade([0,.02,-1.4*t],[s*(.75-.45*t),.1*((i%3)-1),-1],.42*(1.05-.35*t),.028,.12+.05*(i%3),i%4?0x80693f:0x6b5733,i%5?0xa08a5c:0x8a7549)}
      const laid=[];let g=23;const r=(a,b)=>a+(b-a)*((g=g*16807%2147483647)/2147483647);for(let c=0;c<6;c++){const z=za+.95+c*(zb-za-1.0)/5;for(let i=0;i<13;i++)laid.push([x0-.35+(i+.5*(c%2))*(w+.5)/12.5,roofY(z)+.17+.012*c+r(-.01,.02),z,r(-.12,.12),0,-.15+r(-.03,.03),r(.92,1.1),[0x8c8c8c,0x7b7a78,0x6c6c6e,0x86806f][Math.floor(r(0,4))]])}
      C.many(own(leaf.geometry()),laid,root,'galapagos-thatch').raycast=()=>{};
      const fringe=C.kit(cx,front+.3,zb);for(let i=0;i<230;i++){const u=(i+r(-.4,.4))/230,x=x0-.45+u*(w+.9);fringe.blade([x,roofY(zb)+.17+r(0,.04),zb-.05],[r(-.35,.35),-.75,r(.2,.8)],r(.2,.42),.017,.1,0x7d673e,i%4?0xa28c5e:0x6b5936,1)}for(const [x,s] of [[x0-.42,-1],[x1+.42,1]])for(let i=0;i<80;i++){const z=za+(zb-za)*i/80;fringe.blade([x,roofY(z)+.17,z],[s*r(.3,.8),-.7,r(-.6,.1)],r(.18,.36),.017,.1,0x7d673e,0x9c8658,1)}stand(fringe,root,0x808284).raycast=()=>{};
      C.shade([[x0+.4,cz-.1,.5,1.7,1],[x1-.4,cz-.8,.5,1.2,1],[cx+2.4,z0+.35,1.4,.45,1],[cx-1.6,cz+.6,.8,.5,1.1],[cx-1.6,cz+1.42,.62,.4,1]],root,.024,SHADE);
      C.shade([[cx,cz+.3,w/2+1.1,d/2+1.4,.9],[BARREL.x,BARREL.z,.42,.42,1.1],[BENCH.x,BENCH.z,1.15,.42,1.1]],root,.012,SHADE)}
    const SHADE=[.003,.003,.004];
    // A seaman's shelf against a wall: boards with a lip, so that nothing slides, between two uprights. (x, z) is the wall's face.
    function shelfCase(x,z,yaw,length,rows){
      const k=craft.kit(x,0,z),c=Math.cos(yaw),s=Math.sin(yaw),put=(a,y,o,la,hh,lo,colour,wear=.005)=>k.plank(x+a*c+o*s,y,z-a*s+o*c,la,hh,lo,{yaw,colour,wear}),top=rows.at(-1)+.06;
      for(const e of [-1,1])put(e*length/2,top/2,.2,.045,top,.3,0x57483a,.008);for(const y of rows){put(0,y-.462,.21,length,.036,.33,0x6d5c48);put(0,y-.425,.375,length,.05,.018,0x5c4c3b)}put(0,.5,.06,length,.08,.03,0x57483a);if(rows.length>1)put(0,rows[1]-.52,.06,length,.08,.03,0x57483a);
      const m=stand(k,root,0x9da3ad);m.name='galapagos-shelf';m.raycast=()=>{}}
    // A prickly pear grown to a tree, as they do here where the tortoises browse: a trunk in flaking bark, pads on pads, spines.
    let padShape=null;
    function padGeometry(){if(padShape)return padShape;const k=craft.kit();k.grid(12,7,(u,v)=>{const a=u*Math.PI*2,p=Math.pow(Math.sin(Math.PI*(.03+.95*v)),.62);return [.155*p*(.72+.5*v)*Math.cos(a),.42*v,.03*p*Math.sin(a)]},(u,v,p)=>{const t=.5+.5*craft.noise(p[0]*14,p[1]*14,p[2]*9);return [.022+.02*t,.042+.026*t,.019+.012*t].map(c=>c*(.62+.5*v))},{round:true,plain:true});
      for(let i=0;i<34;i++){const v=.12+.8*((i*.618)%1),x=.13*Math.sin(Math.PI*v)**.6*(.72+.5*v)*(((i*.382)%1)*2-1),s=i%2?1:-1;for(let j=0;j<2;j++)k.blade([x,.42*v,s*.02],[(j-.5)*1.1+x*2,.3+.4*((i+j)%3-1),s],.055,.0022,0,0x5e5540,0x7c745c,1)}return padShape=own(k.geometry())}
    function pearTree(x,z,s,seed){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=seed;root.add(g);let q=seed*977+13;const r=(a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647),k=craft.kit(0,1.2,0),H=1.9*s,bark=(u,v,p)=>{const f=Math.floor(p[1]*9+craft.noise(u*6,p[1]*3,seed)*2)%3;return [[.04,.026,.021],[.062,.043,.034],[.026,.02,.018]][Math.abs(f)].map(c=>c*(.8+.5*craft.noise(u*9,p[1]*11,2)*.6))};
      k.pole(craft.line([0,-.1,0],[.1,H,.04],8,[.07,0,.05]),v=>.15*s*(1-.28*v)*(1+.04*Math.sin(v*23)),{sides:11,colour:bark,wobble:.2});for(let i=0;i<110;i++){const v=(i+.5)/110,a=i*2.4,w=.148*s*(1-.28*v),y=v*H*.98;k.blade([Math.cos(a)*w+.07*4*v*(1-v)+.1*v,y,Math.sin(a)*w+.05*4*v*(1-v)+.04*v],[Math.cos(a)*.3-Math.sin(a)*.2,i%2?1:-1,Math.sin(a)*.3+Math.cos(a)*.2],.1+.05*(i%3),.03,0,0x2c211c,i%3?0x4a3429:0x5c483a,1)}const list=[],e=new THREE.Euler(),v=new THREE.Vector3();
      const grow=(p,yaw,lean,size,n)=>{const roll=r(-.35,.35);list.push([...p,yaw,lean,roll,size,[0xffffff,0xd8dccc,0xb8c4b4,0xe8dcb4][Math.floor(r(0,4))]]);if(!n)return;for(let i=0,c=n>1?2+(r()>.55):r()>.35?2:1;i<c;i++){v.set((i-(c-1)/2)*.12*size,.385*size,0).applyEuler(e.set(roll,yaw,lean,'YZX'));grow([p[0]+v.x,p[1]+v.y,p[2]+v.z],yaw+r(-.9,.9),lean*.5+(i-(c-1)/2)*r(.7,1.15)+r(-.2,.2),size*r(.84,1),n-1)}};
      for(let i=0;i<4;i++){const a=i*1.57+r(-.3,.3),b=[.1+Math.cos(a)*.42*s,H+r(.12,.45),.04+Math.sin(a)*.42*s];k.pole([[.09,H-.25-.1*i,.03],[.1+Math.cos(a)*.24*s,H-.02,.04+Math.sin(a)*.24*s],b],u=>.085*s*(1-.35*u),{sides:7,colour:bark,wobble:.14});grow([b[0],b[1]-.05,b[2]],-a+r(-.3,.3),r(-.35,.1),1.15*s,2)}grow([.1,H-.02,.04],r(0,3),0,1.25*s,3);
      const trunk=k.mesh(g);trunk.name='galapagos-pear';mark(trunk,card('cactus'));const pads=craft.many(padGeometry(),list,g,'galapagos-pads');mark(pads,card('cactus'));craft.shade([[0,0,.95*s,.95*s,.95]],g,.012,SHADE)}
    // A plate of brass, engraved.
    function brass(key,line,sub,wd,ht,x,y,z,yaw,parent=root){const map=own(canvasTexture((c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#775e2b');g.addColorStop(.5,'#8d713a');g.addColorStop(1,'#685022');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle='#523c18';c.lineWidth=3;c.strokeRect(9,9,W-18,H-18);c.fillStyle='#160d02';c.textAlign='center';c.font='bold 36px Georgia';c.fillText(line,W/2,H*.47,W-40);c.font='italic 31px Georgia';c.fillText(sub,W/2,H*.73,W-40)},384,176));
      const p=add(own(new THREE.PlaneGeometry(wd,ht)),std({map,metalness:.25,roughness:.5}),x,y,z,parent);p.rotation.y=yaw;mark(p,card(key));return p}
    function sculpted(kind,group,about){const f=figure?.(kind,group,about);if(f)alive.push(own(f))}

    // ---------- the shelter and the beach ----------
    function build(){
      root=new THREE.Group();root.name='galapagos';root.position.y=LIFT;outside=new THREE.Group();outside.name='galapagos-outside';root.add(outside);const {cx,cz,w,d,h}=ROOM;
      let k=31;const r=()=>(k=(k*9301+49297)%233280)/233280;
      const plankTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#8a7a66';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=32){const v=110+r()*40;c.fillStyle=`rgb(${v},${v-12},${v-30})`;c.fillRect(0,y+2,W,28);c.fillStyle='rgba(40,30,20,.35)';for(let i=0;i<6;i++)c.fillRect(r()*W,y+4+r()*22,20+r()*60,1)}},256,256));
      plankTex.wrapS=plankTex.wrapT=THREE.RepeatWrapping;plankTex.repeat?.set?.(2,1);
      const sandTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#4a4440';c.fillRect(0,0,W,H);for(let i=0;i<2600;i++){const v=50+r()*60;c.fillStyle=`rgb(${v},${v-4},${v-8})`;c.fillRect(r()*W,r()*H,2,2)}},256,256));
      sandTex.wrapS=sandTex.wrapT=THREE.RepeatWrapping;sandTex.repeat?.set?.(6,6);
      const planks=std({color:0xb8a890,map:plankTex,roughness:.95}),timber=std({color:0x5a4634,roughness:.85}),sand=std({color:0x8a8078,map:sandTex,roughness:1}),
        lava=std({color:0x2a2624,roughness:.95,flatShading:true}),thatch=std({color:0x8a7a52,roughness:1}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1835})||null;
      if(craft){layGround();raiseShelter()}else{
      // The ground: black sand from the shelter to the lava, and the sea beyond.
      box(w+16,.3,d+SHORE+2,sand,cx,-.15,cz+SHORE/2-1,root);
      const sea=add(own(new THREE.PlaneGeometry(60,30)),std({color:0x24506a,roughness:.3,metalness:.1,emissive:0x0a1a28,emissiveIntensity:.3}),cx,-.25,zs+15,root);sea.rotation.x=-Math.PI/2;
      // The shelter: three walls of weathered planks on whale-ship timbers, open to the sea, under a thatch of palm.
      const T=.12;
      box(w+T,h,T,planks,cx,h/2,z0,root);box(T,h,d,planks,x0,h/2,cz,root);box(T,h,d,planks,x1,h/2,cz,root);
      for(const px of [x0,cx-1.4,cx+1.4,x1])box(.2,h+.15,.2,timber,px,(h+.15)/2,z1,root);for(const px of [x0,x1])box(.2,h+.15,.2,timber,px,(h+.15)/2,z0,root);
      box(w+.4,.16,.2,timber,cx,h+.08,z1,root);box(w+.4,.16,.2,timber,cx,h+.08,z0,root);
      const roof=box(w+1,.14,d+1.4,thatch,cx,h+.42,cz+.2,root);roof.rotation.x=-.12;
      box(w,.04,d,std({color:0x6a5a44,roughness:.95}),cx,.02,cz,root)}
      mark(sign(root,'POST OFFICE BAY','Floreana, the Galápagos',2.6,.42,cx,2.4,z0+.08),card('sign'));
      // The shelves: the Beagle on the west wall, the whalers on the east, what the islands taught on the north.
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.0,1.9];
      for(const group of groups){
        if(group.wall==='north'){
          const sx=cx+2.4,sz=z0+.3,step=.85;group.books.forEach((book,i)=>placeBook(book,{x:sx+(i-(group.books.length-1)/2)*step,y:ROWS[0],z:sz,yaw:0},geometry,group.key));
          if(craft)shelfCase(sx,z0+.03,0,2.4,ROWS.slice(0,1));else box(2.4,.05,.34,wood,sx,ROWS[0]-.46,sz-.02,root);block(sx,sz,2.5,.7);
          mark(sign(root,group.name,group.sub,2.2,.36,sx,ROWS[0]+.68,z0+.08),card(`shelf_${group.key}`));continue}
        const length=group.wall==='west'?3.2:2.2,c=group.wall==='west'?cz:cz-.7;
        const per=group.books.length>3?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(1.0,(length-.3)/Math.max(1,per));
        const side=group.wall==='west'?1:-1,sx=group.wall==='west'?x0+.3:x1-.3,yaw=side*Math.PI/2;
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{x:sx,y:ROWS[row],z:c+side*offset,yaw},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1);if(craft)shelfCase(side>0?x0+.03:x1-.03,c,yaw,length,rows);else for(const y of rows)box(.34,.05,length,wood,sx-side*.02,y-.46,c,root);block(sx,c,.7,length+.2);
        const label=sign(root,group.name,group.sub,2.2,.36,group.wall==='west'?x0+.08:x1-.08,rows.at(-1)+.66,c);label.rotation.y=yaw;mark(label,card(`shelf_${group.key}`));
      }
      hang('chart',cx-2.3,1.55,z0+.08,0,1.0);hang('finches',cx-.55,1.6,z0+.08,0,.8);hang('tortoise',cx+.65,1.6,z0+.08,0,.8);hang('map1794',cx+2.4,2.28,z0+.08,0,.5);
      buildTable(cx-1.6,cz+.6,wood);buildShore(lava,timber,wood);buildView();
      // The low sun in the west, and the lantern in the shelter.
      const sun=new THREE.DirectionalLight(0xffc08a,1.35);sun.userData.shines=()=>contains(player.pos.x,player.pos.z);sun.position.set(cx+30,7,cz+6);sun.target.position.set(cx,0,cz+4);root.add(sun);root.add(sun.target);
      lantern=new THREE.PointLight(0xffd090,.9,10,2);lantern.position.set(cx-1.6,1.4,cz+.6);root.add(lantern);
      if(wasFound())leaveBook();
      placeVisitorsBook?.({parent:root,x:cx+.4,z:cz-1.1,mark,own,...craft?{wood:std({color:0x3a2c20,roughness:.8})}:{}});
      scene.add(root);
    }
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,galapagos:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'galapagos-picture',picture:key,title:p.title,author:CARDS[p.card][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.08,height+.08,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.08)/(height+.08)}})}catch(e){}
      return g}
    // The table with the lantern and the bottle home, and a sea chest to sit on.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{box(1.3,.05,.75,wood,0,.74,0,g);for(const [lx,lz] of [[-.58,-.3],[.58,-.3],[-.58,.3],[.58,.3]])box(.06,.73,.06,wood,lx,.365,lz,g);
      // A ship's lantern.
      add(own(new THREE.CylinderGeometry(.07,.07,.2,10,1,true)),std({color:0xfff0c8,emissive:0xffb050,emissiveIntensity:1.4,transparent:true,opacity:.8}),-.4,.88,-.05,g);
      box(.16,.02,.16,std({color:0x2a2a2a,metalness:.5,roughness:.5}),-.4,.77,-.05,g);box(.12,.02,.12,std({color:0x2a2a2a,metalness:.5,roughness:.5}),-.4,.99,-.05,g)}
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'galapagos-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.3,.86,0);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plateTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#8d713a';c.fillRect(0,0,W,H);c.strokeStyle='#523c18';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plateTex,roughness:.5,metalness:.3}),0,-.1,.065,b);
      for(const part of [body,neck,hull,label])mark(part,exit);
      block(x,z,1.4,.9);
      // A sea chest by the table, a seat.
      const chest=new THREE.Group();chest.position.set(x,0,z+.85);chest.rotation.y=Math.PI;root.add(chest);
      const parts=craft?[craftChest(chest)]:[box(.9,.46,.5,std({color:0x4a3424,roughness:.8}),0,.23,0,chest),box(.92,.05,.52,std({color:0x2a2a2a,metalness:.4,roughness:.6}),0,.47,0,chest)];
      block(x,z+.85,.95,.55);registerSeat?.(parts,chest,new THREE.Vector3(0,1.15,-.05),Math.PI,{title:'A sea chest',author:'Sit by the lantern and read one of the islands’ books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part);
    }
    function craftTable(g){
      const k=craft.kit(),W=0x6e5c46;for(let i=0;i<4;i++)k.plank(0,.742,-.282+i*.188,1.32,.04,.184,{colour:[W,0x65543f,0x776449,0x6a5842][i],wear:.005});for(const z of [-.385,.385])k.plank(0,.765,z,1.36,.055,.022,{colour:0x57472f,wear:.004});for(const x of [-.67,.67])k.plank(x,.765,0,.022,.055,.78,{colour:0x57472f,wear:.004});
      for(const x of [-.5,.5]){for(const e of [-1,1])k.plank(x,.36,0,.075,.86,.07,{pitch:e*.62,colour:0x574836,wear:.008});k.plank(x,.69,0,.08,.06,.66,{colour:0x574836})}k.plank(0,.36,0,1.06,.07,.05,{colour:0x574836});
      const glass=craft.kit();craft.lantern(k,glass,-.42,.965,-.08,0);const m=stand(k,g,0x9da3ad);m.name='galapagos-table';m.raycast=()=>{};glass.mesh(g,own(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.12,side:THREE.DoubleSide,depthWrite:false}))).raycast=()=>{};flames=craft.flame(g,-.42,.87,-.08,.07,.13,2)}
    function craftChest(g){const k=craft.kit(0,.25,0);craft.chest(k,0,0,0,.84);const m=stand(k,g,0x8a8e96);m.name='galapagos-chest';return m}
    // The post office: a coopered barrel on a ship's timber, its lid slid aside from the letters, and a painted board.
    function craftBarrel(g,data){
      const k=craft.kit(0,1.25,0);k.plank(0,.48,0,.19,1.1,.19,{colour:0x4a3a2c,wear:.02});k.plank(0,.99,0,.5,.045,.5,{colour:0x5c4c3a,wear:.012});for(const e of [-1,1]){k.pole([[e*.09,.68,0],[e*.2,.95,0]],.028,{sides:5,colour:0x54432f})}craft.cask(k,0,1.01,0,.78);
      for(const [x,z,yaw,t,c] of [[-.13,.07,.4,.2,0x8d8468],[-.09,-.1,-.5,-.12,0x9a9076],[-.16,-.02,1.2,.1,0x7e7458],[-.05,.15,-.2,.28,0x948a70],[-.02,-.17,.9,-.25,0x857b5f]])k.plank(x,1.8+Math.abs(t)*.05,z,.13,.004,.085,{yaw,roll:t,colour:c,wear:.001});k.plank(0,.86,.105,.66,.2,.028,{colour:0x3b3025,wear:.006});
      const barrel=stand(k,g,0x5f646c);barrel.name='galapagos-post-office';mark(barrel,data);const l=craft.kit();l.lathe(0,0,0,[[0,-.012],[.2,-.012],[.205,0],[.2,.014],[0,.014]],(u,v,p)=>[.17,.115,.07].map(c=>c*(Math.abs((p[0]*11+40)%1-.5)>.45?.45:.85+.3*craft.noise(p[0]*30,1,p[2]*4))),{sides:22});const lid=stand(l,g,0x6c7078);lid.position.set(.055,1.812,0);lid.rotation.z=-.03;mark(lid,data);
      const text=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#a59c86';c.textAlign='center';c.font='bold 74px Georgia';c.fillText('POST OFFICE',W/2,H*.68,W-30);let g=9;const n=()=>(g=g*16807%2147483647)/2147483647;c.globalCompositeOperation='destination-out';for(let i=0;i<240;i++)c.fillRect(n()*W,n()*H,4+n()*26,1+n())},512,128));mark(add(own(new THREE.PlaneGeometry(.62,.155)),std({map:text,transparent:true,roughness:.95}),0,.86,.126,g),data)}
    function craftBench(g){const k=craft.kit(0,.4,0);k.pole([[-.95,.36,.03],[-.8,.34,0],[-.3,.31,-.02],[.3,.32,.01],[.82,.34,0],[1.0,.4,-.05]],v=>.155+.05*Math.pow(Math.abs(v*2-1),3),{sides:14,colour:(u,v,p)=>{const c=.8+.35*craft.noise(p[0]*2,u*26,1);return [.078*c,.077*c,.076*c]},wobble:.16,cut:0x3d3a35});k.pole([[.62,.42,.08],[.8,.62,.16],[.84,.76,.2]],v=>.05*(1-v*.6),{sides:6,colour:0x38383a,cut:0x3d3a35});for(const x of [-.6,.55])k.stone(x,.06,0,.2,{squash:.75,sz:1.15,detail:2,jag:.4,colour:0x202328});const m=k.mesh(g);m.name='galapagos-bench';return m}
    // The beach: the barrel on its post, a tortoise, prickly pears, a sea lion asleep, the lava along the water with its
    // iguanas, and a driftwood bench.
    function buildShore(lava,timber,wood){
      const {cx,w:w0}=ROOM;
      // The post office: a barrel on a post, its lid ajar, with a board nailed to the post.
      const g=new THREE.Group();g.position.set(BARREL.x,0,BARREL.z);root.add(g);barrelTop=g;
      const staves=std({color:0x6a4a2e,roughness:.85}),hoop=std({color:0x3a3a36,metalness:.4,roughness:.6}),data={type:'galapagos-barrel',title:CARDS.barrel[0],author:CARDS.barrel[1],action:'LOOK IN'};
      if(craft){g.rotation.y=-2.5;craftBarrel(g,data)}else{
      const post=box(.18,1.0,.18,timber,0,.5,0,g),barrel=add(own(new THREE.CylinderGeometry(.3,.27,.7,16)),staves,0,1.35,0,g);
      for(const y of [1.08,1.62])add(own(new THREE.TorusGeometry(.295,.015,4,20)),hoop,0,y,0,g).rotation.x=Math.PI/2;
      const lid=add(own(new THREE.CylinderGeometry(.31,.31,.04,16)),staves,.08,1.72,0,g);lid.rotation.z=.18;
      const board=box(.5,.18,.03,std({color:0xd8ccb0,roughness:.9}),0,.78,.1,g);
      for(const part of [post,barrel,lid,board])mark(part,data);
      // A few letters showing over the rim.
      for(const [lx,lz,rz] of [[-.1,.05,.3],[.05,-.08,-.4],[.12,.08,.1]]){const l=box(.12,.002,.08,std({color:0xf0e8d4,roughness:.9}),lx,1.71,lz,g);l.rotation.z=rz}}
      block(BARREL.x,BARREL.z,.75,.75);
      // A giant tortoise, cropping at a fallen cactus pad: a domed shell, four legs, a long neck.
      const t=new THREE.Group();t.position.set(TORTOISE.x,0,TORTOISE.z);t.rotation.y=craft?2.35:.6;root.add(t);tortoise=t;
      const shellMat=std({color:0x3a3428,roughness:.8}),skin=std({color:0x5a5244,roughness:.95}),tdata=card('tortoise');
      const shell=add(own(new THREE.SphereGeometry(.62,20,12,0,Math.PI*2,0,Math.PI/2)),shellMat,0,.32,0,t);shell.scale.set(1,.85,1.25);mark(shell,tdata);
      for(const [lx,lz] of [[-.45,-.5],[.45,-.5],[-.45,.5],[.45,.5]])box(.2,.34,.2,skin,lx,.17,lz,t);
      const neckG=add(own(new THREE.CylinderGeometry(.08,.11,.55,8)),skin,0,.48,.9,t);neckG.rotation.x=1.1;const head=add(own(new THREE.SphereGeometry(.12,10,8)),skin,0,.36,1.15,t);head.scale.set(.9,.8,1.3);mark(head,tdata);
      if(craft){sculpted('tortoise',t,{saddle:true,since:20,tint:[.36,.35,.36],now:()=>Math.hypot(player.pos.x-TORTOISE.x,player.pos.z-TORTOISE.z)<3?'arrived':'grazing'});craft.many(padGeometry(),[[-.06,.035,1.02,.3,0,Math.PI/2,1,0xf2d8a0],[.24,.04,1.28,2.2,0,Math.PI/2-.12,.9,0xd0d8b4]],t,'galapagos-fallen-pads').raycast=()=>{};craft.shade([[0,0,.66,.86,1.2]],t,.014,SHADE)}
      block(TORTOISE.x,TORTOISE.z,1.6,1.9);
      // Prickly pears: a trunk of plates and pads, tree-high.
      const pad=std({color:0x5a7a3a,roughness:.85}),trunk=std({color:0x7a6a50,roughness:.9}),cdata=card('cactus');
      if(craft)for(const [px,pz,s,seed] of [[cx-6.4,z1+1.4,1.05,1],[cx+6.6,z1+6.4,1.25,2],[cx+7.4,z1+.9,.85,4]]){pearTree(px,pz,s,seed);block(px,pz,.7*s,.7*s)}
      else for(const [px,pz,s] of [[cx-6.4,z1+1.4,1],[cx+6.6,z1+6.4,1.2],[cx+7.4,z1+.9,.8]]){const c=new THREE.Group();c.position.set(px,0,pz);c.scale.set(s,s,s);root.add(c);
        mark(box(.22,1.6,.22,trunk,0,.8,0,c),cdata);
        for(const [ox,oy,oz,ry,rz] of [[0,1.85,0,0,0],[.35,2.15,.1,.6,.5],[-.35,2.1,-.1,-.5,-.5],[.15,2.5,0,.2,.2],[-.1,2.55,.15,1.2,-.2]]){const p=add(own(new THREE.SphereGeometry(.28,10,8)),pad,ox,oy,oz,c);p.scale.set(1,1.3,.25);p.rotation.set(0,ry,rz);mark(p,cdata)}
        block(px,pz,.7*s,.7*s)}
      // A sea lion asleep on the sand.
      const sl=new THREE.Group();sl.position.set(cx+1.8,0,z1+7.4);sl.rotation.y=-.4;root.add(sl);const slMat=std({color:0x3e3630,roughness:.45});
      const body=add(own(new THREE.SphereGeometry(.4,16,10)),slMat,0,.22,0,sl);body.scale.set(.75,.55,2.0);mark(body,card('sealion'));
      const slHead=add(own(new THREE.SphereGeometry(.16,10,8)),slMat,0,.22,.86,sl);slHead.scale.set(1,.9,1.3);mark(slHead,card('sealion'));for(const side of [-1,1]){const fl=box(.32,.03,.16,slMat,side*.34,.06,.45,sl);fl.rotation.y=side*.5}const tail=box(.4,.03,.18,slMat,0,.05,-.9,sl);tail.rotation.y=.2;
      if(craft){sculpted('sealion',sl,{tint:[.52,.5,.5]});craft.shade([[0,-.05,.36,.95,1.2],[.02,.75,.18,.3,.9]],sl,.012,SHADE)}
      block(cx+1.8,z1+7.4,1.0,1.8);
      // The lava along the water, with marine iguanas basking on it: two InstancedMeshes.
      if(craft){const ig=new THREE.Group();ig.position.set(cx,0,z1+BEACH+.05);root.add(ig);sculpted('iguanas',ig,{list:SPOTS.filter((_,i)=>!low()||i%2===0).map(([dx,dz,yaw,s],i)=>[dx,lavaAt(cx+dx,z1+BEACH+.05+dz)-.004,dz,yaw,s,[0xffffff,0xd8d0c8,0xf0dcc8,0xc4c4c4][i%4]])});craft.shade(SPOTS.map(([dx,dz,yaw,s])=>[dx-Math.sin(yaw)*.05,dz-Math.cos(yaw)*.05,.24*s,.24*s,.9]),ig,.312,SHADE)}else{
      const rocks=new THREE.InstancedMesh(own(new THREE.DodecahedronGeometry(.5,0)),lava,26),m=new THREE.Matrix4(),q4=new THREE.Quaternion(),e=new THREE.Euler(),s3=new THREE.Vector3(),p3=new THREE.Vector3();
      let n=0;for(let i=0;i<26;i++){const rx=cx-8+i*.62+(i%3)*.15,rz=z1+BEACH+.4+((i*37)%7)/7*1.2,sc=.5+((i*53)%10)/10*.7;e.set(i,i*1.7,i*.3);q4.setFromEuler(e);p3.set(rx,.1*sc,rz);s3.set(sc,sc*.6,sc);m.compose(p3,q4,s3);rocks.setMatrixAt(n++,m)}
      rocks.instanceMatrix.needsUpdate=true;root.add(rocks);ours.push(rocks);
      const iguanaMat=std({color:0x1e1c1c,roughness:.9}),iguanas=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.5,10,6)),iguanaMat,6);
      const spots=[[-5.2,.2],[-3.1,.6],[-1.2,.25],[1.1,.7],[3.6,.35],[5.4,.6]];
      spots.forEach(([dx,dz],i)=>{e.set(0,i*1.3,0);q4.setFromEuler(e);p3.set(cx+dx,.36,z1+BEACH+.5+dz);s3.set(.2,.12,.85);m.compose(p3,q4,s3);iguanas.setMatrixAt(i,m)});
      iguanas.instanceMatrix.needsUpdate=true;iguanas.position.set(0,0,0);root.add(iguanas)}
      // The iguanas are picked by a clear box over the middle of the rocks (an InstancedMesh answers for its own place).
      const pick=add(own(new THREE.BoxGeometry(12,.8,1.6)),own(new THREE.MeshBasicMaterial({visible:false})),cx,.4,z1+BEACH+.8,root);mark(pick,card('iguanas'));
      // The bench, facing the bay.
      const bench=new THREE.Group();bench.position.set(BENCH.x,0,BENCH.z);bench.rotation.y=Math.PI;root.add(bench);
      const bparts=craft?[craftBench(bench)]:[box(1.6,.1,.36,std({color:0xa89a84,roughness:.95}),0,.46,0,bench)];if(!craft)for(const bx of [-.6,.6])bparts.push(box(.34,.42,.34,lava,bx,.21,0,bench));
      block(BENCH.x,BENCH.z,1.7,.45);registerSeat?.(bparts,bench,new THREE.Vector3(0,1.15,0),Math.PI,{title:CARDS.bench[0],author:CARDS.bench[1],bookIds:books.map(b=>b.userData.book.id)});for(const part of bparts)ours.push(part);
      // Brass plates at the front posts: the bay, the Beagle, the islands one by one, the whalers, Melville.
      if(craft){brass('bay','POST OFFICE BAY','Floreana',.48,.22,x0+.065,1.45,z1-.45,Math.PI/2);brass('beagle','THE BEAGLE','1835',.48,.22,cx-1.4,1.45,z1+.135,0);brass('different','ISLAND BY ISLAND','what the governor told Darwin',.48,.22,cx+1.4,1.45,z1+.135,0);brass('whalers','THE WHALERS','and the Essex, 1820',.48,.22,x1-.065,1.45,z1-.45,-Math.PI/2);brass('melville','THE ENCANTADAS','Herman Melville',.3,.138,0,.62,.112,0,g);return}
      const plate=(key,x,z,yaw)=>{const p=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x,1.45,z,root);p.rotation.y=yaw;mark(p,card(key))};
      plate('bay',x0+.13,z1-.25,Math.PI/2);plate('beagle',cx-1.4,z1+.12,0);plate('different',cx+1.4,z1+.12,0);plate('whalers',x1-.13,z1-.25,-Math.PI/2);
      const mp=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),0,.58,.12,g);mark(mp,card('melville'));
    }
    // The view, until the island is here: north over the bay at sunset, Champion and the other islets, a whale-ship at anchor; the dry hills and craters
    // of Floreana behind.
    function buildView(){
      if(!craft)return;const {cx}=ROOM,g=new THREE.Group();g.position.set(cx,0,z1+4);outside.add(g);
      const dusk=own(canvasTexture((c,W,H)=>{const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#5c6676');sky.addColorStop(.42,'#a69c94');sky.addColorStop(HORIZON-.005,'#d6ba92');sky.addColorStop(HORIZON+.01,'#7f837e');sky.addColorStop(1,'#343c3e');c.fillStyle=sky;c.fillRect(0,0,W,H)},16,512));
      const air=own(new THREE.MeshBasicMaterial({map:dusk,side:THREE.BackSide,fog:false,color:VIEW_DIM})),floor=own(new THREE.MeshBasicMaterial({map:dusk,side:THREE.DoubleSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      // The picture was painted looking south, with the sun going down on the right: seen from inside the ring it is its own mirror, which is how a bay
      // that faces north has it, with the sun on the left.
      try{new THREE.TextureLoader().load(`${pictures}galapagos-view.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.anisotropy=8;own(texture);for(const m of [air,floor]){m.map=texture;m.needsUpdate=true}})}catch(e){}
      // The sea and the ground out to the ring carry the same picture, laid down flat as it is seen from the middle of the beach, so
      // that there is no edge where the one meets the other.
      const SEA=-.25,near=4.95,f=craft.kit(cx,SEA,z1+4);f.grid(64,18,(u,v)=>{const b=u*Math.PI*2,q=1/(1/near+(1/(R-.01)-1/near)*v);return [cx+Math.sin(b)*q,SEA,z1+4-Math.cos(b)*q]},()=>[1,1,1],{round:true,uv:(u,v)=>[-u,1-HORIZON-(EYE-SEA)*(1/near+(1/(R-.01)-1/near)*v)]});
      const sea=f.mesh(outside,floor);sea.name='galapagos-sea';sea.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#4c5668');gr.addColorStop(1,'#5f6977');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{}}
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||barrelBook||!barrelTop)return;
      barrelBook=placeBook(book,{x:.06,y:1.868,z:0,yaw:.5,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.28,.38,.07)),'secret',barrelTop)}

    // ---------- walking ----------
    // The shelter's floor and the beach in front of it, down to the lava; the shelter's three walls keep the reader in.
    const atHome=(x,z)=>x>x0-8.5&&x<x1+8.5&&z>z0&&z<zs;
    function contains(x,z){return landed?land.onLand(x-ROOM.cx,z-ROOM.cz):atHome(x,z)}
    // (the beach before the shelter was laid by hand, and the ground lies a hand's breadth under it)
    const onLevel=(x,z)=>Math.abs(x-ROOM.cx)<14.5&&z>z0-3&&z<z1+BEACH;
    function floorAt(x,z){return !contains(x,z)?null:!landed||onLevel(x,z)?LIFT:Math.max(.05,land.floorAt(x-ROOM.cx,z-ROOM.cz))}
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42,behind=landed&&(x+rad<x0-.05||x-rad>x1+.05||z+rad<z0-.05);
      if(z<z1+.15&&!behind){// in the shelter, or under its front beam: within its walls.
        if(x-rad<x0+.1||x+rad>x1-.1||z-rad<z0+.1)return false}
      else if(!landed&&(x-rad<x0-8||x+rad>x1+8||z+rad>z1+BEACH)||landed&&Math.abs(x-ROOM.cx)<9.6&&z+rad>z1+BEACH)return false;
      // Its back corners are walled: no stepping round the side walls into them from the beach.
      if(!landed&&z<z1&&(x<x0||x>x1))return false;
      // The front posts.
      for(const px of [x0,ROOM.cx-1.4,ROOM.cx+1.4,x1])if(Math.abs(x-px)<.1+rad&&Math.abs(z-z1)<.1+rad)return false;
      if(blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ))return false;
      return !landed||z<z1+.15&&!behind||land.open(x-ROOM.cx,z-ROOM.cz,rad)}

    // ---------- doing things ----------
    function enter(){
      activate();raiseLand(true);move(ROOM.cx+1,ROOM.cz+1.2,landed?2.3:Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('The Galápagos, at dusk: Post Office Bay on Floreana, a shelter of driftwood at the head of a beach, and beyond it the lava, the sea and a whale-ship at anchor. Along the sand to the right, under the board, is the way to the island itself, to walk at a ninth of its size: a trail up to the green hills and the spring, and another to the flamingos. The signpost shows the ways. The bottle you came through is on the table behind you, to take you back.',18);
      analytics?.track('Room Explored',{room:'galapagos'})}
    function leave(){const p=bottles?.standBefore?.('galapagos')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function lookInBarrel(){
      playSample?.('pageTurn',.45,.8);
      if(!wasFound()){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}leaveBook();analytics?.track('Secret Found',{room:'galapagos',secret:'barrel'});showNotice(`${CARDS.secret[0]}. ${CARDS.secret[1]}`,16);return}
      showNotice(`${CARDS.bay[0]}: ${CARDS.bay[1]}`,12)}
    function interact(object){
      const data=object?.userData;if(land?.interact(object))return true;if(!data||typeof data.type!=='string'||!data.type.startsWith('galapagos-'))return false;
      if(data.type==='galapagos-exit'){leave();return true}
      if(data.type==='galapagos-gate'){showNotice(`${data.title}: ${data.author}`,14);return true}
      if(data.type==='galapagos-chart'){const found=land.found,left=land.names.length-found.length,text=`Floreana is one of the smaller of the Galápagos, about fifteen kilometres across. This is its northern and western side, set out at a ninth of its size. ${found.length?`You have found ${found.map(k=>land.places[k][0]).join(', ')}.`:'You have not yet found any of the places on it.'} ${left?`There ${left===1?'is one':`are ${left}`} still to find: the signposts name them.`:'You have found them all.'} The coast, the hills, the road and the trails are where they are, but for the path along the shore to Punta Cormorant, which is the library’s own. The post office, the village and the spring are drawn larger than the rest, and there are fewer houses than there should be.`,credit='Heights from the Copernicus DEM: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, roads, trails, houses and names © OpenStreetMap contributors, under the Open Database License.';
        if(openCard)openCard({kicker:'THE GALÁPAGOS',title:'A chart of Floreana',text:`${text}\n\n${credit}`,url:'https://www.openstreetmap.org/copyright'});else showNotice(`${text} ${credit}`,18);return true}
      if(data.type==='galapagos-barrel'){lookInBarrel();return true}
      if(data.type==='galapagos-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'THE GALÁPAGOS',title:p.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${p.title}: ${data.author}`,12);return true}
      if(data.type==='galapagos-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)build();lastNeeded=time}
    function unload(){
      if(!root)return;land?.end();landed=false;outside=null;chartBoard=null;homely=[];away=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;barrelTop=null;barrelBook=null;lantern=null;tortoise=null;craft=null;padShape=null;dims.clear();flames=[];alive.length=0;foam.length=0;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('galapagos')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(root)raiseLand();if(!inside||!root)return;if(landed){minding();land.tick(t,dt,{scene,ambient});chartBoard?.again()}
      // The lantern's flame, and the tortoise, which turns its head now and then.
      if(lantern)lantern.intensity=.85+.08*Math.sin(t*7.3)+.05*Math.sin(t*13.1);
      for(const f of flames)f.scale?.set?.(1+.06*Math.sin(t*9),1+.1*Math.sin(t*7.3),1);
      for(const {m,z,s,seed} of foam)m.position.z=z-.42*s*Math.sin(t*.42+seed);
      if(!landed||Math.hypot(player.pos.x-ROOM.cx,player.pos.z-ROOM.cz)<60)for(const f of alive)f.tick(t,dt)}
    // Under the open sky the camera must see to the far side of the island.
    const sight=(x,z)=>landed&&contains(x,z)?2900:0,surfaceAt=(x,z)=>x>x0&&x<x1&&z>z0&&z<z1?'wood':'carpet';
    return {contains,floorAt,allowed,sight,surfaceAt,land,raiseLand,lift:LIFT,gate:GATE,get landed(){return landed},interact,update,enter,leave,activate,unload,catalogue,room:ROOM,shore:SHORE,beach:BEACH,barrel:BARREL,tortoise:TORTOISE,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,pictures:PICTURES,
      get built(){return !!root},get books(){return books.slice()},get found(){return wasFound()},zoneAt:(x,z)=>contains(x,z)?'galapagos':null};
  };
})();
