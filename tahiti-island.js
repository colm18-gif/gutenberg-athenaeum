// Tahiti: Matavai Bay at sunset, on the north coast of the island, reached through the eighth ship in a bottle on the Long
// Corridor's shelf (ships-in-bottles.js, handed `bottles`; the second on its lower tier). A fare, a house in the island's
// way, posts and plaited walls under a roof of thatch, stands at the head of the black sand and holds the books: the
// island's own traditions on the west wall, the ships that anchored in the bay and the French books on the north, and the
// writers and painters who came after on the east. Outside are a breadfruit tree, palms, an outrigger canoe drawn up on the
// sand, tiare bushes by the door, a driftwood bench, and on the west of the beach, where Cook's people built Fort Venus, a
// telescope on its stand, pointed at the low sun. All round, painted inside a ring, the bay and its reef, Moorea on the
// horizon with the sun going down behind it, a ship at anchor, and the mountains of the island behind. Two lights: the sun,
// and the lamp on the table.
//
// The cards keep to what is attested: the Dolphin in June 1767, Bougainville in April 1768, Cook from 13 April 1769 and
// the transit of Venus on 3 June, Tupaia, the Bounty from 26 October 1788 and her breadfruit, the Duff in March 1797, the
// French protectorate of 1842 and the colony of 1880. Every quotation (`QUOTES`) is checked against the library's own texts
// by a test: Cook's journal of the first voyage, and Bligh's Voyage to the South Sea.
//
// The secret is the telescope. Look through it: the sun, and Venus crossing it, a small black disc, as Cook, Green and
// Solander watched her from this beach. Then Bougainville's Voyage, in English (shelf `tahiti-venus`), is on the little
// table beside it, found for good (athenaeum-tahiti-venus; ?venus): he had called the island New Cythera, after the island
// of Venus, the year before.
(function(){
  'use strict';

  // The library's own books: Cook's journal of the first voyage, Bligh's Voyage to the South Sea and his Narrative of the
  // Mutiny; O'Brien's Mystic Isles.
  const OWN={ancient:[],ships:[8106,15411,20337],writers:[11400],francais:[]};
  const GROUPS=[
    {key:'ancient',name:'TAHITI OF OLD',sub:'The island’s traditions, as they were written down',wall:'west',max:4,ids:OWN.ancient},
    {key:'ships',name:'THE SHIPS IN THE BAY',sub:'The voyages that anchored here',wall:'north',side:-1,max:5,ids:OWN.ships},
    {key:'writers',name:'THE WRITERS AND PAINTERS',sub:'Who came after, and what they made of it',wall:'east',max:10,ids:OWN.writers},
    {key:'francais',name:'EN FRANÇAIS',sub:'Bougainville, Loti, Gauguin, Segalen',wall:'north',side:1,max:4,ids:OWN.francais}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    royal:'Royal Bay, called by the Natives Matavie',
    mountain:'a Prodigious high Mountain in the middle of the Island',
    venus:'Point Venus, so called from the Observation being made there, is the Northern extremity of the Island',
    favourable:'This day proved as favourable to our purpose as we could wish.',
    clear:'Not a Cloud was to be seen the whole day, and the Air was perfectly Clear',
    dusky:'We very distinctly saw an Atmosphere or Dusky shade round the body of the planet',
    differ:'we differ’d from one another in Observing the times of the Contact much more than could be expected',
    tupia:'We found him to be a very intelligent person, and to know more of the Geography of the Islands situated in these Seas',
    canoes:'As we drew near a great number of canoes came off to us.',
    tyos:'Their first enquiries were if we were tyos, which signifies friends',
    plants:'Today all the plants were on board, being in 774 pots, 39 tubs, and 24 boxes.',
    breadfruit:'The number of breadfruit plants were 1015'
  };
  const SOURCES={royal:8106,mountain:8106,venus:8106,favourable:8106,clear:8106,dusky:8106,differ:8106,tupia:8106,canoes:15411,tyos:15411,plants:15411,breadfruit:15411};
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['Matavai Bay','On the north coast of Tahiti, the largest of the Society Islands, in the South Pacific. Tahiti has been French since the nineteenth century, a protectorate from 1842 and a colony from 1880, and is now part of French Polynesia.'],
    fare:['The fare','A house in the island’s way: posts of wood, walls of plaited leaves and a roof of thatch, open to the evening. The library has put its shelves in it.'],
    bay:['Matavai Bay',`The bay where the Dolphin anchored in June 1767, and after her the Endeavour, the Bounty and the Duff. Cook called it ${q('royal')}; it may be known, he wrote, by ${q('mountain')}.`],
    dolphin:['The Dolphin, 1767','Samuel Wallis’s Dolphin was the first European ship to anchor at Tahiti, here in Matavai Bay, in June 1767, and there was fighting before there was trade. The next spring the French under Bougainville anchored on the east coast of the island for nine days.'],
    cook:['The Endeavour, 1769',`James Cook anchored here on 13 April 1769 and stayed three months, sent by the Royal Society to watch Venus cross the face of the sun. ${q('venus')}.`],
    bounty:['The Bounty, 1788',`William Bligh came for breadfruit, to carry to the West Indies, and anchored here on 26 October 1788. ${q('canoes')} ${q('tyos')}. The Bounty sailed early in April 1789 with more than a thousand breadfruit plants, and the mutiny came a little over three weeks later.`],
    duff:['The Duff, 1797','The London Missionary Society’s ship Duff put her missionaries ashore here in March 1797, the first to stay on the island. It was years before they made a convert.'],
    tupaia:['Tupaia',`A priest and navigator from Raiatea who sailed from here with Cook in 1769. ${q('tupia')}, Cook wrote. He drew a chart of the islands he knew for the Endeavour’s people, and died at Batavia in 1770.`],
    transit:['3 June 1769',`${q('favourable')} ${q('clear')}, Cook wrote. ${q('dusky')}, and so ${q('differ')}. Observers all over the world watched the same transit, to find the distance of the sun.`],
    telescope:['A telescope on its stand','On the beach where Cook’s people built their fort and observatory in 1769, which is why the point is called Point Venus. It is pointed at the low sun.'],
    breadfruit:['A breadfruit tree',`The tree the Bounty came for, to feed the enslaved people of the West Indies. ${q('plants')} ${q('breadfruit')}.`],
    canoe:['An outrigger canoe','A va’a, a canoe with an outrigger, drawn up on the black sand. The people of these islands sailed between them, and far beyond them, by the stars, the swells and the birds, long before any European ship came.'],
    tiare:['Tiare','Tiare Tahiti, the island’s white gardenia, worn behind the ear. Rupert Brooke, who stayed on the island in 1914, wrote a poem of that name; it is in his Collected Poems on the east wall.'],
    palm:['Coconut palms','The palms along the shore of the bay, as every ship’s journal drew them.'],
    bench:['A bench','A log of driftwood on the black sand, facing the bay.'],
    stool:['A wooden stool','In the shade of the fare, by the lamp. Sit and read one of the island’s books.'],
    shelf_ancient:['Tahiti of old','The island’s own traditions, its gods, chants and genealogies, as they were written down: by Teuira Henry, born on the island, from her grandfather’s papers, and by William Ellis of the mission, who wanted them changed.'],
    shelf_ships:['The ships in the bay','The journals of the voyages that anchored in Matavai Bay: Cook’s and Banks’s of the Endeavour, Bligh’s of the Bounty, and the Duff’s, which brought the mission.'],
    shelf_writers:['The writers and painters','Who came after, and what they made of the island: Melville, Loti, La Farge, Jack London, Rupert Brooke, and others who came to see for themselves.'],
    shelf_francais:['En français','The French books: Bougainville’s voyage, Loti’s novel, Gauguin’s Noa Noa and Segalen’s Les Immémoriaux, in their own language.'],
    secret:['Venus on the sun','Through the glass, the low sun, and on it a small black disc going slowly across: Venus, as Cook, Green and Solander watched her from this beach. When you look up, a book is on the little table by the telescope: the Voyage of Bougainville, who came the year before and called the island New Cythera, after the island of Venus.']
  };
  const PICTURES={
    hodges:{file:'tahiti-hodges',title:'A View of Point Venus and Matavai Bay, looking east',credit:'William Hodges, 1773. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:.66,card:'hodges',text:'William Hodges painted this view in August 1773, when he came to Tahiti with Cook on his second voyage: the point where the fort and observatory had stood, and the bay where the ships anchored.'},
    fleet:{file:'tahiti-fleet',title:'Review of the War Galleys at Tahiti',credit:'William Hodges, 1776. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:.51,card:'fleet',text:'The war canoes of Tahiti gathered at Pare, as Cook and his people saw them in April 1774, on the second voyage. Hodges painted it in London in 1776.'},
    tupaia:{file:'tahiti-tupaia',title:'Tupaia’s chart of the islands',credit:'Drawn for Cook’s people with Tupaia, 1769. British Library. Public domain, from Wikimedia Commons.',ratio:.67,card:'tupaia',text:'The islands Tupaia knew, set down with him for Cook’s people in 1769, with Tahiti near the middle and dozens of islands round it, some of them many days’ sailing away. This copy is among Cook’s papers in the British Library.'},
    pandanus:{file:'tahiti-pandanus',title:'I raro te oviri (Under the Pandanus)',credit:'Paul Gauguin, 1891. Public domain, from Wikimedia Commons (where the file is wrongly named).',ratio:.77,card:'gauguin',text:'Paul Gauguin came to Tahiti in June 1891 and painted this in his first year there: two women under a pandanus by the shore, its title written in Tahitian at the foot.'},
    iaorana:{file:'tahiti-ia-orana',title:'Ia Orana Maria (Hail Mary)',credit:'Paul Gauguin, 1891. The Metropolitan Museum of Art. Public domain, from Wikimedia Commons.',ratio:1.27,card:'gauguin',text:'Gauguin’s Annunciation, set on Tahiti in his first year there: a Tahitian Mary with the child on her shoulder, an angel half hidden in the flowers, and the greeting in Tahitian. His own account of those years, Noa Noa, is on the shelf of French books.'}
  };
  const FOUND_KEY='athenaeum-tahiti-venus',TRANSIT=10;

  window.createTahitiIsland=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,storage=null,search='',pictures='assets/pictures/'}=options;
    // The fare (open to the south) and the beach south of it, down to the water.
    const ROOM={cx:2600,cz:2700,w:9,d:4.5,h:3.0},SHORE=11,BEACH=9;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zs=z1+SHORE;
    const KEEP=25,R=26,EYE=1.72,HORIZON=.6,PANO=26;
    const TABLE={x:ROOM.cx,z:ROOM.cz+.5},TELESCOPE={x:ROOM.cx-5.2,z:z1+3.4},BREADFRUIT={x:ROOM.cx+6.2,z:z1+2.8},BENCH={x:ROOM.cx-1.2,z:z1+5.8},CANOE={x:ROOM.cx+3.4,z:z1+7.2};
    // Where the sun stands: low in the west-south-west over Moorea, as seen from the beach (an azimuth from the south
    // towards the west, and a height above the horizon), on the painted ring.
    const SUN={az:1.12,up:1.6,r:24};
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](venus|transit|point-venus)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,lamp=null,sunDisc=null,venus=null,transitAt=-1e9,campTable=null,venusBook=null,craft=null,pending=[],foam=[],lens=null;
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'tahiti-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{if(craft){// barkcloth, stained and lettered
          const n=chance(text.length*31+5);c.fillStyle='#98835f';c.fillRect(0,0,W,H);for(let i=0;i<420;i++){c.strokeStyle=n()>.5?'rgba(40,26,14,.13)':'rgba(190,166,126,.12)';c.lineWidth=.6+n()*1.2;const x=n()*W,y=n()*H;c.beginPath();c.moveTo(x,y);c.lineTo(x+(n()-.5)*60,y+(n()-.5)*9);c.stroke()}c.fillStyle='#3a1f14';for(let x=6;x<W-6;x+=14)for(const [y,e] of [[5,1],[H-5,-1]]){c.beginPath();c.moveTo(x,y);c.lineTo(x+13,y);c.lineTo(x+6.5,y+9*e);c.fill()}
          c.fillStyle='#150a05';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?47:H/2+10,W-40);if(sub){c.font='italic 20px Georgia';c.fillText(sub,W/2,78,W-40)}return}
        c.fillStyle='#ecdfc2';c.fillRect(0,0,W,H);c.strokeStyle='#6a4a26';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#2a1c10';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      if(craft){const m=add(own(new THREE.PlaneGeometry(w,h)),std({map,roughness:1,color:0xb8bac0}),x,y,z,parent);m.name='tahiti-sign';return m}
      return add(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x2a2218,emissiveIntensity:.25,roughness:.9}),x,y,z,parent)}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:(arrivals.venus||[]).map(id=>findBook(id)).filter(Boolean)}}

    // ---------- the bottle on the corridor's shelf: a ship under sail for a high green island inside its reef ----------
    bottles?.add({key:'tahiti',title:'Tahiti',label:'TAHITI',author:'A ship under sail for a high green island inside its reef, its peaks in cloud, as the Dolphin, the Endeavour and the Bounty sailed for Matavai Bay.',
      island:[[.07,.045,.06],[.1,.05,.085],[.135,.035,.045]],land:0x2f6a34,enter});

    // ---------- made by hand ----------
    // With island-camp.js's tools (27 December 2026, the owner's wish, after the Galápagos and the Faroe Islands: the beach was boxes, balls
    // and cones). The house is as the voyages describe one: round posts, walls of plaited leaf, a high roof of pandanus on canes, and mats on
    // the floor. The evening is Hodges's of 1773, which hangs in it. The library's lamplight is strong and yellow, so wood and leaf are let down.
    const VIEW_DIM=0xa8a4a6,SHADE=[.003,.003,.004],SEA=-.25,dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)};
    const stand=(k,parent,hex,name)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);m.raycast=()=>{};if(name)m.name='tahiti-'+name;return m};
    const looked=(m,data)=>{delete m.raycast;return mark(m,data)};
    const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const chance=seed=>{let q=seed;return (a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647)};
    const lin=hex=>{const c=new THREE.Color(hex);return [c.r,c.g,c.b]},mixed=(a,b,t,s=1)=>[0,1,2].map(m=>(a[m]+(b[m]-a[m])*t)*s);
    const RISE=1.45,OUT=.75,roofY=z=>ROOM.h+.12+RISE*(1-Math.abs(z-ROOM.cz)/(ROOM.d/2+OUT));
    const ground=(x,z)=>-.012+.014*Math.sin(x*1.3+Math.sin(z*1.1))*Math.sin(z*1.7)-.75*Math.pow(Math.max(0,z-z1-8)/3,2);
    const PALMS=[[ROOM.cx-7.6,z1+1.2,2.5,1.5,7.4],[ROOM.cx+8.2,z1+6.0,.5,1.7,7.0],[ROOM.cx-7.0,z1+7.8,2.0,2.1,6.6],[ROOM.cx+6.6,z1+8.4,1.2,2.0,7.6],[ROOM.cx-3.0,z1+8.6,1.75,1.5,6.2]];// x, z, which way it leans, how far, how high

    function layGround(){
      const {cx}=ROOM,C=craft,N=C.noise,X=16,za=z0-5.5,zb=z1+12,DRY=lin(0x201f21),WET=lin(0x0d0e11),PALE=lin(0x35312f),LEAF=lin(0x3a4324);
      // Black sand, drifted, dark where the sea has been, and grass coming down to it behind; its edges are lost in the painted ground.
      const k=C.kit(cx,0,z1+3),fade=[];k.grid(64,56,(u,v)=>{const x=cx-X+u*X*2,z=zb-v*(zb-za);return [x,ground(x,z),z]},(u,v,p)=>{const o=p[2]-z1,wet=smooth(7.5,9.1,o+.5*N(p[0]*.6,1,2)),drift=.5+.5*N(p[0]*.5+p[2]*.3,2,p[2]*.9),turf=smooth(.6,-1.6,o+1.6*N(p[0]*.5,4,p[2]*.5)-.35*Math.max(0,Math.abs(p[0]-cx)-6));fade.push(smooth(0,3.4,X-Math.abs(p[0]-cx)+1.1*N(p[0]*.6,6,p[2]*.6))*smooth(0,2.6,p[2]-za));return mixed(mixed(mixed(DRY,PALE,.6*drift*drift),LEAF,turf*(.75+.4*N(p[0]*2,1,p[2]*2))),WET,wet,1+.15*N(p[0]*2.2,3,p[2]*2.2))},{plain:true,uv:(u,v)=>[u*X*2*.42,v*(zb-za)*.42]});
      const g=k.geometry(),c=g.attributes.color,rgba=[];for(let i=0;i<c.count;i++)rgba.push(c.getX(i),c.getY(i),c.getZ(i),fade[i]);g.setAttribute('color',new THREE.Float32BufferAttribute(rgba,4));own(g);
      const sand=add(g,std({map:C.sandy.map,vertexColors:true,roughness:1,transparent:true}),cx,0,z1+3,root);sand.name='tahiti-sand';sand.raycast=()=>{};
      // What the sea has left: pebbles, bits of white coral, husks and fallen leaves along the wrack line.
      const r=chance(1769),bit=C.kit();bit.stone(0,0,0,1,{squash:.6,detail:0,jag:.5,colour:0x8c8c8c});const bits=[];for(let i=0;i<150;i++){const coral=i%4===0;bits.push([cx+r(-12.6,12.6),r(-.01,.01),z1+(i%3?r(6.4,9.2):r(.8,8)),r(0,6),r(-.2,.2),r(-.3,.3),r(.014,coral?.04:.055),coral?0xc8beb0:[0x3a3a40,0x55504e,0x2c2c32][i%3]])}
      C.many(own(bit.geometry()),bits,root,'tahiti-pebbles').raycast=()=>{};
      const leaf=C.kit();leaf.blade([-.5,.02,0],[1,.12,0],1,.17,.16,0x9a7a44,0x6a5230,3);const leaves=[];for(let i=0;i<120;i++){const near=i%2,x=near?BREADFRUIT.x+r(-2.6,2.2):cx+r(-12,12),z=near?BREADFRUIT.z+r(-2,2.6):z1+r(.9,7.4);leaves.push([x,ground(x,z)+.006,z,r(0,6.3),r(-.05,.05),r(-.12,.12),r(.1,.3)*(near?1.3:.8),[0xffffff,0xc8b49a,0xa88a6a,0xd8c890][i%4]])}C.many(own(leaf.geometry()),leaves,root,'tahiti-leaves').raycast=()=>{};
      const nut=C.kit(cx,.1,z1+7);for(const [x,z,s] of [[-6.4,6.9,.13],[-6.2,7.2,.12],[7.3,5.2,.13],[-2.5,7.8,.12],[5.9,7.7,.13],[-8.3,2.1,.13]]){nut.stone(cx+x,.09,z1+z,s,{squash:.86,detail:2,jag:.1,sx:1.12,colour:0x5e4c36})}stand(nut,root,0xa0a0a0,'nuts');
      // The wash: a lace of foam that runs up the sand and back.
      const lace=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);const n=chance(19);for(let i=0;i<620;i++){const t=n(),x=n()*W,y=H*(.05+.9*t*t),q=2+n()*13*(1-t*.5),a=(.62-.5*t)*(.4+n()*.6);for(const dx of [-W,0,W]){c.strokeStyle=`rgba(255,248,236,${a})`;c.lineWidth=.8+n()*2.4*(1-t);c.beginPath();c.ellipse(x+dx,y,q*1.9,q*.8,n()*.5-.25,n()*6,3+n()*4);c.stroke()}}const e=c.createLinearGradient(0,0,0,H*.12);e.addColorStop(0,'rgba(255,248,236,0)');e.addColorStop(.5,'rgba(255,248,236,.75)');e.addColorStop(1,'rgba(255,248,236,0)');c.fillStyle=e;for(let x=0;x<W;x+=6){c.globalAlpha=.35+.65*n();c.fillRect(x,3*Math.sin(x*.05),6,H*.12)}c.globalAlpha=1;c.globalCompositeOperation='destination-in';const edge=c.createLinearGradient(0,0,0,H);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(.14,'rgba(0,0,0,1)');edge.addColorStop(.7,'rgba(0,0,0,1)');edge.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=edge;c.fillRect(0,0,W,H)},512,128));lace.wrapS=THREE.RepeatWrapping;
      const foamy=own(new THREE.MeshBasicMaterial({map:lace,transparent:true,depthWrite:false,fog:false,color:0x9a8c84}));
      for(const [o,s,seed] of [[9.0,1,0],[10.1,.8,5]]){const f=C.kit(cx,0,z1+o);f.grid(60,8,(u,v)=>{const x=cx-15+u*30,z=z1+o+.35*Math.sin(x*.5+seed)+.2*Math.sin(x*1.3+seed)+(1-v)*1.7;return [x,Math.max(SEA+.018,ground(x,z-.5)+.02),z]},()=>[1,1,1],{uv:(u,v)=>[u*7+seed*.13,v]});const m=f.mesh(root,foamy);m.raycast=()=>{};m.renderOrder=2;m.name='tahiti-foam';foam.push({m,z:m.position.z,s,seed})}
      C.shade([[cx,ROOM.cz+.3,ROOM.w/2+1.0,ROOM.d/2+1.3,.9],[BREADFRUIT.x,BREADFRUIT.z+.2,2.9,2.7,.55],[BREADFRUIT.x,BREADFRUIT.z,.7,.7,.9],[BENCH.x,BENCH.z,1.2,.42,1],[CANOE.x,CANOE.z,2.5,.55,1],[TELESCOPE.x,TELESCOPE.z,.55,.55,.6],[TELESCOPE.x+.95,TELESCOPE.z+.15,.5,.4,.7],...PALMS.map(p=>[p[0],p[1],.5,.5,.9])],root,.012,SHADE)}
    // What grows about the house: grass and fern at the wood's edge, bananas behind, and low green stuff at either side.
    function grow(){
      const {cx}=ROOM,C=craft,r=chance(1788),bushes=[],tufts=[];for(let i=0;i<34;i++){const s=i%2?1:-1,back=i%3===0,x=cx+(back?r(-11,11):s*r(13.9,15.6)),z=back?z0-r(1.2,4.6):r(z0-1,z1+6);bushes.push([x,-.06,z,r(0,6.3),0,0,r(.5,1.2),[0x6c8a62,0x5a7a58,0x7e9462,0x4e6c4e][i%4]])}for(const s of [-1,1])for(let i=0;i<4;i++)bushes.push([cx+s*(ROOM.w/2+1.4+i*1.1),-.05,z0+r(-.6,.2),r(0,6),0,0,r(.5,.9),[0x6c8a62,0x5a7a58][i%2]]);
      C.many(C.bush(),bushes,root,'tahiti-bushes').raycast=()=>{};for(let i=0;i<190;i++){const s=i%2?1:-1,back=i%4===0,x=cx+(back?r(-12,12):s*r(ROOM.w/2+.6,15)),z=back?z0-r(.4,4.5):z0+r(-1,2.6);if(z>z1-.4&&Math.abs(x-cx)<13.6)continue;tufts.push([x,-.03,z,r(0,6.3),0,0,r(.2,.55),[0x7e9868,0x6a8858,0x90a068][i%3]])}C.many(C.tuft(),tufts,root,'tahiti-grass').raycast=()=>{};
      // bananas: wide leaves, torn by the wind
      const leaf=C.kit();for(const s of [-1,1])leaf.grid(1,16,(u,v)=>{const w=u*.23*Math.pow(Math.sin(Math.PI*(.06+.9*v)),.6)*(1+.08*Math.sin(v*40));return [1.9*v-.25*v*v,.95*v-1.25*v*v-w*.35,s*w]},(u,v)=>{const m=.8+.3*C.noise(u*2,v*26,s);return [.07*m,.125*m,.035*m]},{skip:(i,j)=>j===5||j===9||j===12,plain:true});leaf.pole([[0,0,0],[.5,.2,0],[1,.02,0],[1.6,-.28,0]],v=>.018*(1-.8*v),{sides:4,colour:0x7c8a4a,wobble:0});const stems=C.kit(cx,1,z0-1.8),crown=[];for(const [x,z,h] of [[-6.4,-1.0,1.8],[-7.3,-1.7,2.3],[6.6,-1.3,2.0],[7.7,-.9,1.6],[5.6,-2.2,2.4],[-5.4,-2.4,2.2],[-10.6,-.4,1.9],[10.8,-.2,2.0]]){stems.pole([[cx+x,-.1,z0+z],[cx+x+.05,h*.5,z0+z],[cx+x+.1,h,z0+z]],v=>.11-.045*v,{sides:8,colour:0x545a34,wobble:.1});for(let i=0;i<8;i++)crown.push([cx+x+.1,h-.05,z0+z,i*2.4+r(-.2,.2),r(.1,.8),r(-.2,.2),r(.75,1.05),[0xffffff,0xd8e0c0,0xc0d0b0][i%3]])}stand(stems,root,0x9aa49a,'stems');C.many(own(leaf.geometry()),crown,root,'tahiti-bananas').raycast=()=>{}}

    // Leaf plaited in bands, each leaning against the last, as a coconut frond is woven for a wall.
    function plaitTexture(seed,tones,W0=512,H0=512,bands=8,strip=9){const t=own(canvasTexture((c,W,H)=>{const n=chance(seed),h=H/bands;c.fillStyle='#1c150e';c.fillRect(0,0,W,H);
        for(let b=0;b<bands;b++){const d=b%2?1:-1;for(let x=-h-strip;x<W+h+strip;x+=strip*.92){const v=n()*26-13,[R,G,B]=tones[Math.floor(n()*tones.length)];c.strokeStyle=`rgb(${R+v|0},${G+v|0},${B+v*.8|0})`;c.lineWidth=strip*.84;c.beginPath();c.moveTo(x,b*h+1);c.lineTo(x+d*h*.8,b*h+h-1);c.stroke();c.strokeStyle='rgba(255,236,190,.13)';c.lineWidth=1.2;c.beginPath();c.moveTo(x-1.5,b*h+1);c.lineTo(x-1.5+d*h*.8,b*h+h-1);c.stroke()}
          const g=c.createLinearGradient(0,b*h,0,b*h+h);g.addColorStop(0,'rgba(10,6,3,.62)');g.addColorStop(.2,'rgba(10,6,3,0)');g.addColorStop(.8,'rgba(10,6,3,0)');g.addColorStop(1,'rgba(10,6,3,.62)');c.fillStyle=g;c.fillRect(0,b*h,W,h)}
        for(let i=0;i<40;i++){const x=n()*W,y=n()*H,q=20+n()*70,f=c.createRadialGradient(x,y,1,x,y,q);f.addColorStop(0,n()>.5?'rgba(24,15,8,.22)':'rgba(190,160,110,.1)');f.addColorStop(1,'rgba(60,40,20,0)');c.fillStyle=f;c.fillRect(x-q,y-q,q*2,q*2)}},W0,H0));t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return t}
    function raiseFare(){
      const {cx,cz,w,d,h}=ROOM,C=craft,N=C.noise,L=C.line,r=chance(1767),leafy=std({map:plaitTexture(41,[[112,90,58],[98,78,50],[124,102,68],[86,68,44]]),vertexColors:true,roughness:.95,side:THREE.DoubleSide,color:0xa6a8b0}),k=C.kit(cx,h/2,cz);
      // The walls: plaited panels, a little slack between their canes, up into the gables.
      const panel=(at,len,top,name)=>{const p=C.kit(cx,1.5,cz);p.grid(Math.round(len*3),12,(u,v)=>{const a=u*len,y=v*top(u),s=.022*N(a*1.1,y*1.3,len)*Math.sin(Math.PI*Math.min(1,v*4));return at(a,y,s)},(u,v,q)=>{const m=.86+.22*N(q[0]*1.5+q[2],q[1]*1.7,2)-.2*smooth(.12,0,v);return [m,m,m]},{uv:(u,v)=>[u*len*.72,v*top(u)*.72]});const m=p.mesh(root,leafy);m.raycast=()=>{};m.name='tahiti-'+name;return m};
      panel((a,y,s)=>[x0+a,y,z0-.03+s],w,()=>roofY(z0)-.02,'wall');for(const [x,e] of [[x0,-1],[x1,1]])panel((a,y,s)=>[x+e*.03+s,y,z0+a],d,u=>roofY(z0+u*d)-.02,'wall');
      const CANE=0x7a6748,cane=(a,b,q=.02)=>k.pole(L(a,b,4,[r(-.01,.01),r(-.012,.012),r(-.01,.01)]),v=>q*(1+.12*Math.max(0,Math.sin(v*60)-.7)),{sides:5,colour:CANE,wobble:.05});
      for(const y of [.12,.86,3.12]){cane([x0,y,z0+.0],[x1,y,z0+.0]);for(const [x,e] of [[x0,1],[x1,-1]])cane([x-e*.0,y,z0],[x,y,z1-.1])}for(let i=0;i<=9;i++){const x=x0+.25+i*(w-.5)/9;cane([x,0,z0-.075],[x,3.3,z0-.075],.024)}
      // The posts, dressed round with an adze, bound to the beams with sennit; and one tall post at each gable.
      const POST={sides:12,wobble:.05,colour:(u,v,p)=>{const m=.8+.3*N(p[0]*9,p[1]*1.1,p[2]*9)+.12*N(p[0]*30,p[1]*3,p[2]*30);return [.12*m,.082*m,.052*m]}},post=(x,z,top,q=.1)=>k.pole([0,1,2,3,4,5].map(i=>[x+.012*N(i,x,1),-.12+(top+.12)*i/5,z+.012*N(i,z,3)]),v=>q*(1.06-.1*v),POST),bind=(x,y,z,q,turns=7)=>k.pole(Array.from({length:turns*9+1},(_,i)=>{const a=i/9*Math.PI*2;return [x+Math.cos(a)*q,y+i/9*.021,z+Math.sin(a)*q]}),.012,{sides:4,colour:0x8c7448,wobble:0});
      const beam=roofY(z1)-.14;for(const x of [x0,cx-1.6,cx+1.6,x1]){post(x,z1,beam+.04);bind(x,beam-.2,z1,.108)}for(const x of [x0,x1]){post(x,z0,beam+.04);post(x+(x<cx?-.13:.13),cz,roofY(cz)-.1,.085)}
      const LOG={sides:9,colour:0x5a4430,cut:0x7a6248,wobble:.07};for(const z of [z0+.02,z1])k.pole(L([x0-.6,beam+.06,z],[x1+.6,beam+.06,z],8,[0,.02,0]),.075,LOG);k.pole(L([x0-.6,roofY(cz)-.1,cz],[x1+.6,roofY(cz)-.1,cz],8,[0,.02,0]),.075,LOG);for(const x of [cx-1.6,cx+1.6]){k.pole(L([x,beam+.14,z0-.1],[x,beam+.14,z1+.1],6,[0,.03,0]),.06,LOG);k.pole([[x,beam+.16,cz],[x,roofY(cz)-.12,cz]],.05,LOG)}
      // Rafters, close together, and the thatch between them: pandanus leaves folded over canes, row on row.
      const za=z0-OUT,zb=z1+OUT;for(let i=0;i<19;i++){const x=x0-.5+i*(w+1)/18;for(const e of [-1,1])k.pole(L([x,roofY(cz)-.02,cz],[x+.02,roofY(cz+e*(d/2+OUT))-.03,cz+e*(d/2+OUT)],4,[0,.015,0]),.032,{sides:6,colour:0x64503a,cut:0x86704f})}
      stand(k,root,0x9da2ac,'fare');
      const rows=own(canvasTexture((c,W,H)=>{const n=chance(77),R=6,h=H/R;c.fillStyle='#1a110b';c.fillRect(0,0,W,H);for(let b=0;b<R;b++){for(let x=0;x<W;x+=5+n()*6){const v=n()*30-15,q=4+n()*6;c.fillStyle=`rgb(${112+v|0},${80+v|0},${50+v*.8|0})`;c.fillRect(x,b*h+2,q,h);c.fillStyle='rgba(20,10,4,.5)';c.fillRect(x+q-1,b*h+2,1.2,h)}const g=c.createLinearGradient(0,b*h,0,b*h+h);g.addColorStop(0,'rgba(8,4,2,.8)');g.addColorStop(.25,'rgba(8,4,2,.1)');g.addColorStop(1,'rgba(8,4,2,.35)');c.fillStyle=g;c.fillRect(0,b*h,W,h);c.fillStyle='#8a7048';c.fillRect(0,b*h,W,3)}},512,512));rows.wrapS=rows.wrapT=THREE.RepeatWrapping;rows.anisotropy=8;
      const under=C.kit(cx,4,cz);for(const e of [-1,1])under.grid(24,8,(u,v)=>{const z=cz+e*v*(d/2+OUT);return [x0-.6+u*(w+1.2),roofY(z)+.035,z]},(u,v,p)=>{const m=.85+.3*N(p[0]*.8,2,p[2]*1.2);return [m,m*.97,m*.93]},{uv:(u,v)=>[u*7.5,v*2.6]});const un=under.mesh(root,std({map:rows,vertexColors:true,roughness:1,side:THREE.DoubleSide,color:0x9a9ca4}));un.raycast=()=>{};un.name='tahiti-rafters';
      const over=C.kit(cx,4,cz);for(const e of [-1,1])over.grid(60,14,(u,v)=>{const z=cz+e*v*(d/2+OUT+.02);return [x0-.62+u*(w+1.24),roofY(z)+.075+.02*N(u*50,v*9,e),z]},(u,v,p)=>{const m=.7+.5*N(p[0]*14,2,p[2]*2)+.25*N(p[0]*2,1,p[2]*2);return [.1*m,.076*m,.05*m]},{uv:(u,v)=>[u*9,v*3]});stand(over,root,0xa0a2a8,'roof');
      const leaf=C.kit();for(let i=0;i<20;i++)leaf.blade([(i-9.5)*.055,0,0],[r(-.12,.12),r(-.05,.02),1],r(.8,1.1),.03,.05,0x7d6746,i%4?0x94805a:0x5e4a32,2);const laid=[],a=Math.atan(RISE/(d/2+OUT));for(let c=0;c<4;c++)for(let i=0;i<11;i++)laid.push([x0-.1+(i+.5*(c%2))*(w+.2)/10.5,roofY(z1+OUT-.95-c*.62)+.13,z1+OUT-.95-c*.62,r(-.06,.06),0,a+r(-.02,.02),1,[0x9c9a98,0x8a8684,0x7a7674][Math.floor(r(0,3))]]);C.many(own(leaf.geometry()),laid,root,'tahiti-thatch').raycast=()=>{};
      const f=C.kit(cx,roofY(zb)+.1,zb);for(let i=0;i<330;i++){const x=x0-.6+(i+r(-.4,.4))/330*(w+1.2),b=i%2;f.blade([x,roofY(zb)+.09-b*.05+r(0,.03),zb-.04-b*.05],[r(-.18,.18),-1,r(.02,.35)],r(.16,.34),.018,.04,0x6f5a3c,i%4?0x8c7650:0x54422e,1)}for(const [x,s] of [[x0-.6,-1],[x1+.6,1]])for(let i=0;i<120;i++){const z=za+(zb-za)*i/120;f.blade([x,roofY(z)+.08,z],[s*r(.1,.4),-1,r(-.2,.2)],r(.14,.3),.018,.04,0x6f5a3c,i%4?0x8c7650:0x54422e,1)}
      f.pole(L([x0-.65,roofY(cz)+.1,cz],[x1+.65,roofY(cz)+.1,cz],12,[0,.02,0]),.13,{sides:9,colour:0x5e4c34,wobble:.2,cut:0x4a3a28});stand(f,root,0x8c8e94,'eaves');
      // The mats: fine pandanus, several, one over another, with dark borders.
      const PX=110,F=own(canvasTexture((c,W,H)=>{const n=chance(8106);c.fillStyle='#4e4130';c.fillRect(0,0,W,H);const mat=(x,y,a,b,yaw,t)=>{c.save();c.translate(x*PX,y*PX);c.rotate(yaw);const A=a*PX,B=b*PX;c.shadowColor='rgba(8,5,2,.8)';c.shadowBlur=7;c.fillStyle=`rgb(${t[0]},${t[1]},${t[2]})`;c.fillRect(-A/2,-B/2,A,B);c.shadowBlur=0;c.beginPath();c.rect(-A/2,-B/2,A,B);c.clip();const s=5;for(let j=0;j<B/s;j++)for(let i=0;i<A/s;i++){const v=n(),o=(i+j)%2;c.fillStyle=o?`rgba(30,18,8,${.12+.16*v})`:`rgba(226,200,150,${.03+.1*v})`;c.fillRect(-A/2+i*s,-B/2+j*s,s-.7,s-.7)}
          for(const e of [9,17])for(let i=0;i<2;i++){c.strokeStyle='rgba(44,24,14,.62)';c.lineWidth=i?2:5;c.strokeRect(-A/2+e+i*6,-B/2+e+i*6,A-2*e-12*i,B-2*e-12*i)}for(let i=0;i<26;i++){const X=(n()-.5)*A,Y=(n()-.5)*B,q=14+n()*50,f=c.createRadialGradient(X,Y,1,X,Y,q);f.addColorStop(0,'rgba(34,22,12,.2)');f.addColorStop(1,'rgba(34,22,12,0)');c.fillStyle=f;c.fillRect(X-q,Y-q,q*2,q*2)}c.restore()};
        for(const [x,y,a,b,yaw,t] of [[1.2,1.0,2.5,2.1,.02,[112,96,68]],[3.6,1.0,2.5,2.0,-.02,[104,86,58]],[6.0,1.0,2.4,2.1,.01,[116,100,72]],[8.1,1.1,2.0,2.2,-.02,[106,90,62]],[1.0,3.4,2.2,2.5,-.02,[106,90,60]],[8.1,3.4,2.0,2.4,.03,[112,94,66]],[3.2,3.3,2.6,2.3,.03,[118,102,74]],[5.9,3.35,2.7,2.2,-.03,[108,92,64]]])mat(x,y,a,b,yaw,t)},Math.round(w*PX),Math.round((d-.05)*PX)));F.anisotropy=8;const fl=add(own(new THREE.PlaneGeometry(w,d-.05)),std({map:F,roughness:.95,color:0xa2a4ac}),cx,.026,cz,root);fl.rotation.x=-Math.PI/2;fl.name='tahiti-mats';fl.raycast=()=>{};
      // Stored overhead and in the corners: paddles laid on the tie-beams, a net, baskets, gourds for water.
      const m=C.kit(cx,2,cz);for(const [x,z,yaw] of [[cx-.2,cz+.35,.04],[cx+.3,cz-.5,-.05]])paddle(m,[x-1.6,beam+.23,z],[x+1.5,beam+.24,z+yaw*20*.12]);const gourd=(x,z,s)=>{m.lathe(x,.03,z,[[0,0],[.1,.005],[.165,.06],[.185,.14],[.16,.23],[.095,.3],[.055,.34],[.05,.4],[.062,.42],[.04,.42],[0,.4]].map(p=>[p[0]*s,p[1]*s]),(u,v,p)=>{const q=.8+.35*N(p[0]*6,p[1]*5,p[2]*6);return [.2*q,.105*q,.045*q]},{sides:20,plain:true});m.pole(Array.from({length:12},(_,i)=>{const a=i/11*Math.PI*2;return [x+Math.cos(a)*.07*s,.03+.34*s,z+Math.sin(a)*.07*s]}),.009,{sides:4,colour:0x8c7448,wobble:0})};gourd(x0+.42,z0+.5,1);gourd(x0+.8,z0+.36,.8);gourd(x1-.4,z0+.42,.95);
      for(const [x,z,s] of [[cx+.55,z0+.34,.8],[x1-.42,cz+.2,.78],[x0+.42,cz+.2,.74]]){C.creel(m,x,.03,z,s)}
      stand(m,root,0x9da2ac,'stores')}
    // A paddle with a long leaf of a blade, from a to b.
    function paddle(k,a,b){const at=t=>[0,1,2].map(i=>a[i]+(b[i]-a[i])*t),d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d),flat=Math.hypot(d[0],d[2])||1,s=[-d[2]/flat,0,d[0]/flat],n=[d[1]*s[2]/l,(d[2]*s[0]-d[0]*s[2])/l,-d[1]*s[0]/l],WOOD=(u,v,p)=>{const m=.8+.35*craft.noise(p[0]*7,p[1]*7,p[2]*7);return [.17*m,.1*m,.055*m]};k.pole([0,.2,.4,.62].map(at),.018,{sides:7,colour:WOOD,wobble:0});k.pole([[a[0]-s[0]*.07,a[1],a[2]-s[2]*.07],[a[0]+s[0]*.07,a[1],a[2]+s[2]*.07]],.02,{sides:6,colour:WOOD,wobble:0});for(const e of [-1,1])k.grid(4,9,(u,v)=>{const p=at(.6+.4*v),w=.11*Math.pow(Math.sin(Math.PI*(.05+.93*v)),.65),o=(u-.5)*2;return [0,1,2].map(i=>p[i]+s[i]*o*w+n[i]*e*.014*(1-o*o))},WOOD)}
    // A shelf: two boards on poles, bound with sennit. (x, z) is the wall's face.
    function lashedShelf(x,z,yaw,length,rows){
      const k=craft.kit(x,1,z),c=Math.cos(yaw),s=Math.sin(yaw),pt=(a,y,o)=>[x+a*c+o*s,y,z-a*s+o*c],top=rows.at(-1)+.02,P={sides:8,colour:0x5f4a34,cut:0x7c6549,wobble:.08};
      for(const e of [-1,1])for(const o of [.06,.36])k.pole([pt(e*(length/2-.05),0,o),pt(e*(length/2-.05),(o<.2?top:rows.at(-1)-.44)/2,o),pt(e*(length/2-.05),o<.2?top:rows.at(-1)-.4,o)],.028,P);
      for(const y of rows){k.plank(...pt(0,y-.452,.2),length,.032,.36,{yaw,colour:0x6d573e,wear:.012});k.pole([pt(-length/2-.08,y-.49,.36),pt(0,y-.488,.36),pt(length/2+.08,y-.49,.36)],.022,P);k.pole([pt(-length/2,y-.49,.07),pt(length/2,y-.49,.07)],.022,P);for(const e of [-1,1])k.pole(Array.from({length:25},(_,i)=>{const a=i/6*Math.PI*2;return pt(e*(length/2-.05)+Math.cos(a)*.036,y-.52+i*.0028,.36+Math.sin(a)*.036)}),.008,{sides:4,colour:0x8c7448,wobble:0})}
      stand(k,root,0x9da2ac,'shelf')}
    function craftTable(g){
      const C=craft,k=C.kit(0,.5,0),P={wear:.007};for(let i=0;i<3;i++)k.plank(0,.742,-.235+i*.235,1.62,.04,.23,{...P,colour:[0x6e563c,0x624c35,0x775e42][i]});for(const s of [-1,1]){for(const z of [-.24,.24])k.pole([[s*.68,0,z*1.1],[s*.66,.4,z],[s*.64,.73,z*.92]],v=>.042-.006*v,{sides:9,colour:0x54402c,wobble:.06});k.pole([[s*.66,.24,-.27],[s*.66,.24,.27]],.024,{sides:7,colour:0x5c4732,wobble:.06});k.pole([[s*.645,.7,-.3],[s*.645,.7,.3]],.03,{sides:7,colour:0x54402c,cut:0x7c6549,wobble:.06})}k.pole([[-.7,.26,0],[0,.255,0],[.7,.26,0]],.024,{sides:7,colour:0x5c4732,wobble:.06});
      // a ship's lamp, brass, with a glass chimney; and a wooden bowl of fruit
      const B=(u,v,p)=>{const m=.55+.75*Math.pow(Math.abs(Math.sin(u*Math.PI*2+.8)),3);return [.22*m,.145*m,.045*m]};k.lathe(.6,.762,-.2,[[0,0],[.085,0],[.088,.012],[.05,.024],[.026,.04],[.03,.06],[.07,.078],[.082,.105],[.07,.13],[.036,.14],[.036,.158],[.048,.162],[.048,.172],[0,.172]],B,{sides:22,plain:true});
      k.lathe(-.56,.765,-.12,[[0,0],[.07,0],[.13,.025],[.18,.075],[.19,.1],[.178,.1],[.12,.045],[0,.03]],(u,v,p)=>{const m=.8+.3*C.noise(p[0]*8,p[1]*30,p[2]*8);return [.13*m,.075*m,.045*m]},{sides:26});for(const [x,z,y,s,c] of [[-.6,-.15,.86,.06,0x6a7c34],[-.51,-.1,.86,.062,0x7a6a2c],[-.58,-.05,.86,.056,0x5e7434],[-.55,-.12,.94,.055,0x86602a]])k.stone(x,y,z,s,{squash:.98,detail:2,jag:.06,colour:c});
      const glass=C.kit();glass.lathe(.6,.932,-.2,[[.036,0],[.05,.05],[.046,.1],[.03,.17],[.028,.24]],()=>[.9,.78,.55],{sides:14});glass.mesh(g,own(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.14,side:THREE.DoubleSide,depthWrite:false}))).raycast=()=>{};
      for(const f of C.flame(g,.6,.93,-.2,.04,.1,2))f.raycast=()=>{};C.shade([[0,.05,.95,.5,1]],g,.034,SHADE);stand(k,g,0x9da2ac,'table')}
    // The stool, cut from one block, its seat dished: kept for a chief, or a reader.
    function craftStool(g){const k=craft.kit(0,.3,0),W=(u,v,p)=>{const m=.8+.32*craft.noise(p[0]*4,p[1]*14,p[2]*14);return [.13*m,.07*m,.04*m]};for(const o of [0,1])k.grid(18,8,(u,v)=>{const a=u*2-1,b=v*2-1,q=Math.sqrt(Math.max(0,1-.3*a*a));return [a*.34,.36+.085*a*a+(o?-.045-.02*(1-b*b):-.012*(1-b*b)),b*.18*q]},W);for(const e of [0,1])k.grid(18,1,(u,v)=>{const a=u*2-1,q=Math.sqrt(1-.3*a*a);return [a*.34,.36+.085*a*a-.045*v,(e?1:-1)*.18*q]},W);for(const e of [-1,1])k.grid(1,8,(u,v)=>{const b=v*2-1;return [e*.34,.445-.045*u,b*.18*Math.sqrt(.7)]},W);
      for(const e of [-1,1])for(const z of [-1,1])k.pole([[e*.17,.35,z*.09],[e*.19,.2,z*.1],[e*.24,.05,z*.12],[e*.25,0,z*.125]],v=>.038+.014*Math.pow(Math.abs(v-.4)*1.6,2),{sides:9,colour:W,wobble:.05});const m=stand(k,g,0x9da2ac,'stool');delete m.raycast;craft.shade([[0,0,.34,.22,1]],g,.034,SHADE);return m}

    // ---------- the beach ----------
    // A brass telescope of the time on a mahogany stand, and a folding table beside it for the notes.
    function craftTelescope(){
      const C=craft,t=new THREE.Group();t.position.set(TELESCOPE.x,0,TELESCOPE.z);root.add(t);const tdata={type:'tahiti-telescope',title:CARDS.telescope[0],author:CARDS.telescope[1],action:'LOOK THROUGH'},MAH=0x5a3324,BR=(u,v,p)=>{const m=.5+.85*Math.pow(Math.abs(Math.sin(u*Math.PI*2+.9)),3)+.1*C.noise(u*9,p[2]*5,1);return [.23*m,.15*m,.046*m]};
      const k=C.kit(0,.7,0);for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.5,s=Math.sin(a),c=Math.cos(a);for(const e of [-.028,.028])k.plank(s*.27+c*e,.62,c*.27-s*e,.022,1.36,.036,{yaw:a,pitch:-.33,colour:MAH,wear:.002});k.plank(s*.36,.36,c*.36,.075,.035,.03,{yaw:a,colour:0x4a2a1e,wear:.002});k.pole([[s*.49,.06,c*.49],[s*.52,-.03,c*.52]],v=>.014-.008*v,{sides:6,colour:0x6a5a30,wobble:0});k.pole([[0,.47,0],[s*.3,.47,c*.3]],.009,{sides:5,colour:0x6a5228,wobble:0})}
      k.lathe(0,1.2,0,[[0,0],[.075,0],[.08,.012],[.08,.03],[.045,.04],[.03,.06],[.028,.1],[0,.1]],BR,{sides:18,plain:true});looked(stand(k,t,0xb0b0b0,'stand'),tdata);
      const head=new THREE.Group();head.position.set(0,1.34,0);t.add(head);const dir=sunDirection(),yaw=Math.atan2(dir.x,dir.z),tilt=Math.atan2(SUN.up+EYE-1.34,SUN.r);head.rotation.order='YXZ';head.rotation.y=yaw;head.rotation.x=-tilt;
      const h=C.kit(0,0,.15),tube=(a,b,q,colour=BR)=>h.pole([[0,0,a],[0,0,(a+b)/2],[0,0,b]],q,{sides:20,wobble:0,colour,cut:0x14100c});tube(-.34,.92,.056,(u,v,p)=>{const m=.8+.3*C.noise(u*8,p[2]*9,1);return [.075*m,.03*m,.018*m]});tube(-.6,-.34,.034);tube(-.68,-.6,.026);for(const [a,q] of [[-.36,.063],[-.02,.061],[.3,.061],[.9,.066]])tube(a-.02,a+.03,q);tube(-.71,-.68,.034);for(const z of [-.02,.3])h.pole([[0,-.02,z],[0,-.09,.14]],.012,{sides:6,colour:BR,wobble:0});h.pole([[.06,.02,-.28],[.1,.02,-.28]],.016,{sides:8,colour:BR,wobble:0});h.pole([[.0,.075,-.2],[.0,.075,.2]],.012,{sides:8,colour:BR,wobble:0});for(const z of [-.17,.17])h.pole([[0,.04,z],[0,.08,z]],.008,{sides:6,colour:BR,wobble:0});looked(stand(h,head,0xb4b4b4,'telescope'),tdata);block(TELESCOPE.x,TELESCOPE.z,.7,.7);
      campTable=new THREE.Group();campTable.position.set(TELESCOPE.x+.95,0,TELESCOPE.z+.15);root.add(campTable);const c=C.kit(0,.5,0);for(let i=0;i<3;i++)c.plank(0,.72,-.155+i*.155,.66,.026,.152,{colour:[0x62402c,0x563826,0x6a4732][i],wear:.003});for(const x of [-.27,.27])for(const e of [-1,1])c.plank(x+e*.014,.36,0,.024,.86,.034,{pitch:e*.52,colour:MAH,wear:.003});c.pole([[-.29,.37,0],[.29,.37,0]],.012,{sides:7,colour:0x6a5228,wobble:0});c.plank(0,.585,.222,.42,.25,.016,{colour:0x4e3020,wear:.002});stand(c,campTable,0xa4a4a8,'camp-table');
      brass('transit','The transit of Venus','3 June 1769',.37,.2,0,.585,.234,0,campTable);block(TELESCOPE.x+.95,TELESCOPE.z+.15,.68,.52)}
    // The breadfruit: a grey trunk, spreading boughs, great leaves cut nearly to the rib, and the fruit among them.
    function craftBreadfruit(){
      const C=craft,N=C.noise,r=chance(1015),g=new THREE.Group();g.position.set(BREADFRUIT.x,0,BREADFRUIT.z);root.add(g);const data=card('breadfruit'),k=C.kit(0,1.5,0),ends=[],BARK=(u,v,p)=>{const m=.75+.3*N(p[0]*4,p[1]*3,p[2]*4)+.14*N(p[0]*13,p[1]*16,p[2]*13);return [.098*m,.092*m,.084*m]};
      k.grid(20,18,(u,v)=>{const a=u*Math.PI*2,y=-.1+2.45*v,q=(.215+.2*Math.pow(1-v,7))*(1-.5*smooth(.72,1,v))*(1+.7*Math.cos(a*5+1))+.018*N(Math.cos(a)*2,y*2,Math.sin(a)*2);return [Math.cos(a)*q+.06*Math.sin(v*2.4),y,Math.sin(a)*q]},BARK,{round:true,uv:(u,v)=>[u*1.6,v*2]});
      for(let i=0;i<6;i++){const a=i*1.05+.3,out=r(1.15,1.75),top=r(3.3,4.0),p=[.04+Math.cos(a)*.06,1.62+.04*i,Math.sin(a)*.06],m=[Math.cos(a)*out*.5,2.75+r(0,.3),Math.sin(a)*out*.5],e=[Math.cos(a)*out,top,Math.sin(a)*out];k.pole([p,[.04+Math.cos(a)*.17,2.25,Math.sin(a)*.17],m,e],v=>.15-.11*v,{sides:9,colour:BARK,wobble:.12});ends.push(e);for(let j=0;j<4;j++){const b=a+r(-1.1,1.1),l=r(.55,.95),s=j<2?m:e,q=[s[0]+Math.cos(b)*l,s[1]+r(.25,.75),s[2]+Math.sin(b)*l];k.pole([s,[(s[0]+q[0])/2,(s[1]+q[1])/2-.05,(s[2]+q[2])/2],q],v=>.042-.022*v,{sides:5,colour:BARK,wobble:.1});ends.push(q)}}
      for(let j=0;j<7;j++){const a=j*.9,q=[Math.cos(a)*r(.2,.8),r(4.2,4.9),Math.sin(a)*r(.2,.8)];k.pole([[.04,2.4,0],[q[0]*.4,3.4,q[2]*.4],q],v=>.07-.05*v,{sides:6,colour:BARK,wobble:.1});ends.push(q)}
      looked(stand(k,g,0xa4a8ac,'breadfruit'),data);
      const leaf=C.kit();leaf.blade([0,0,0],[1,.1,0],1,.085,.2,0x3c5430,0x506a38,4);for(let i=0;i<5;i++){const t=.16+i*.15;for(const s of [-1,1])leaf.blade([t,.1*t-.2*t*t,0],[.85,.05,s*(1.15-.12*i)],.44-.028*Math.abs(i-1)*2,.062,.18,0x35502c,0x4c6636,2)}const leaves=[];for(const [x,y,z] of ends)for(let i=0;i<10;i++)leaves.push([x+r(-.08,.08),y+r(-.12,.1),z+r(-.08,.08),i*2.4+r(-.3,.3),i<3?r(.5,.95):r(-.35,.3),r(-.4,.4),r(.42,.7),[0xffffff,0xd6dcc0,0xb6c4a8,0xe6d890,0xc4ceb0][Math.floor(r(0,4.98))]]);C.many(own(leaf.geometry()),leaves,g,'tahiti-breadfruit-leaves').raycast=()=>{};
      const f=C.kit();f.grid(14,10,(u,v)=>{const a=u*Math.PI*2,b=v*Math.PI,q=Math.sin(b)*(1+.035*(Math.round(u*14)%2?1:-1)*(Math.round(v*10)%2?1:-1));return [Math.cos(a)*q,-Math.cos(b)*1.12-1.12,Math.sin(a)*q]},(u,v,p)=>{const m=.8+.35*N(p[0]*3,p[1]*3,p[2]*3);return [.105*m,.135*m,.045*m]},{round:true,plain:true});f.pole([[0,0,0],[0,.7,0]],.09,{sides:5,colour:0x6a7440,wobble:0});C.many(own(f.geometry()),ends.filter((_,i)=>i%2===0).map(e=>[e[0]+r(-.12,.12),e[1]-.06,e[2]+r(-.12,.12),r(0,6),0,0,r(.085,.115)]),g,'tahiti-breadfruits').raycast=()=>{};block(BREADFRUIT.x,BREADFRUIT.z,.75,.75)}
    function craftPalms(){const C=craft,crown=[];for(const [x,z,dir,lean,height] of PALMS){const k=C.kit(x,1.5,z);crown.push(...C.palm(k,x,z,{height,lean,dir}));looked(stand(k,root,0x9ca0a6,'palm'),card('palm'));block(x,z,.45,.45)}for(const c of crown)c[7]=c[7]===0xd8c08c||c[7]===0xd2a468?0x9a7c54:[0x86a088,0x7a967e,0x92a684][Math.floor(Math.abs(c[3]*10))%3];C.many(C.frond(),crown,root,'tahiti-fronds').raycast=()=>{}}
    // The canoe: a deep narrow hull with a high carved stern, her outrigger held off by two booms, all bound with sennit.
    function craftCanoe(){
      const C=craft,N=C.noise,c=new THREE.Group();c.position.set(CANOE.x,0,CANOE.z);c.rotation.y=Math.PI/2-.12;root.add(c);const data=card('canoe'),k=C.kit(0,.35,0),L=4.7,HULL=(u,v,p)=>{const m=.75+.32*N(p[0]*5,p[1]*12,p[2]*1.4)+.1*N(p[0]*20,p[1]*30,p[2]*5);return [.125*m,.074*m,.043*m]};
      const at=(u,v,inset=0)=>{const t=v*2-1,e=Math.pow(Math.max(0,1-Math.pow(Math.abs(t),3.2)),.62),b=.235*e+.012,s=u*2-1,sheer=.44+.09*t*t+(t<0?.34*Math.pow(-t,5):.1*Math.pow(t,4)),keel=.03+.36*Math.pow(Math.abs(t),6),q=Math.sign(s)*Math.pow(Math.abs(s),.72)*(b-inset),y=keel+inset+(sheer-keel-inset)*Math.pow(Math.abs(s),2.1);return [q,y,t*L/2]};
      k.grid(16,34,(u,v)=>at(u,v),HULL,{uv:(u,v)=>[u*.8,v*4]});k.grid(16,34,(u,v)=>at(u,.02+.96*v,.026),(u,v,p)=>HULL(u,v,p).map(m=>m*.72),{uv:(u,v)=>[u*.8,v*4]});for(const s of [0,1])k.pole(Array.from({length:18},(_,i)=>{const p=at(s,i/17);return [p[0],p[1]+.012,p[2]]}),.02,{sides:6,colour:0x6a4c32,wobble:0});
      k.pole([[0,.86,-2.33],[0,1.02,-2.42],[0,1.16,-2.44],[0,1.24,-2.36],[0,1.2,-2.29],[0,1.14,-2.32]],v=>.04-.018*v,{sides:7,colour:HULL,wobble:.05});for(const z of [-1.3,-.35,.75,1.5]){k.plank(0,.44+.02*z*z,z,.4,.028,.2,{colour:0x684c33,wear:.006})}
      const FL={sides:9,colour:0x6a543a,cut:0x86704f,wobble:.06};k.pole([[1.28,.2,-1.5],[1.25,.09,-1.1],[1.25,.08,0],[1.25,.09,1.0],[1.28,.24,1.55]],v=>.075-.05*Math.pow(Math.abs(v*2-1),4),FL);for(const z of [-.8,.8]){k.pole([[-.34,.535,z],[.3,.56,z],[.85,.54,z+.02],[1.24,.36,z+.02]],v=>.032-.008*v,FL);for(const e of [-.05,.05])k.pole([[1.25,.36,z+e],[1.25,.13,z-e]],.011,{sides:5,colour:0x7a6240,wobble:0});for(const x of [-.225,.225])k.pole(Array.from({length:28},(_,i)=>{const a=i/7*Math.PI*2;return [x+(i/28-.5)*.07,.545+Math.sin(a)*.045,z+Math.cos(a)*.045]}),.008,{sides:4,colour:0x8c7448,wobble:0})}
      paddle(k,[-.12,.52,-.55],[.02,.5,1.25]);k.pole(Array.from({length:70},(_,i)=>{const a=i/12*Math.PI*2,q=.1+.012*Math.sin(i*.9);return [.02+Math.cos(a)*q,.1+i*.0016,-1.75+Math.sin(a)*q]}),.011,{sides:4,colour:0x8c7448,wobble:0});looked(stand(k,c,0xa0a4ac,'canoe'),data);C.shade([[1.25,0,.16,1.6,.9]],c,.014,SHADE);block(CANOE.x+.2,CANOE.z,4.6,2.0)}
    // Tiare by the door, glossy leaves and white flowers with six or seven petals; and the log to sit on.
    function craftTiare(){
      const C=craft,r=chance(1914),leaf=C.kit();leaf.blade([0,0,0],[1,.15,0],1,.24,.2,0x2e4a2a,0x40603a,3);const leaves=[],flowers=[],pet=C.kit();for(let i=0;i<7;i++){const a=i/7*Math.PI*2;pet.blade([Math.cos(a)*.12,0,Math.sin(a)*.12],[Math.cos(a),.12,Math.sin(a)],.9,.21,.22,0xe4dcc4,0xf0ead8,2)}pet.stone(0,.03,0,.13,{detail:0,colour:0xb09a40});for(const bx of [x0-.6,x1+.6]){const k=C.kit(bx,.45,z1+.55);for(let i=0;i<9;i++){const a=i*2.4,q=r(.22,.42);k.pole([[bx,-.05,z1+.55],[bx+Math.cos(a)*q*.5,.4,z1+.55+Math.sin(a)*q*.5],[bx+Math.cos(a)*q,r(.6,.95),z1+.55+Math.sin(a)*q]],v=>.018-.01*v,{sides:4,colour:0x5a4c38})}
        // seen by the reader's look as a whole, not leaf by leaf
        const pick=k.mesh(root,own(new THREE.MeshStandardMaterial({vertexColors:true,roughness:1,color:0x9a9ca0})));pick.name='tahiti-tiare';const shell=add(own(new THREE.SphereGeometry(.52,8,6)),own(new THREE.MeshBasicMaterial({visible:false})),bx,.55,z1+.55,root);mark(shell,card('tiare'));pick.raycast=()=>{};
        for(let i=0;i<190;i++){const a=i*2.4,h=(i+.5)/190,y=1-1.75*h,q=Math.sqrt(Math.max(0,1-y*y))*r(.7,1.02);leaves.push([bx+Math.cos(a)*q*.44,.56+y*.46,z1+.55+Math.sin(a)*q*.44,-a+r(-.6,.6),r(-.3,.9),r(-.6,.6),r(.12,.19),[0xffffff,0xd0dcc4,0xb4c6ac,0xe0e4c0][i%4]])}for(let i=0;i<11;i++){const a=i*2.4+.7,y=.95-i*.13,q=Math.sqrt(Math.max(.1,1-y*y))*.5;flowers.push([bx+Math.cos(a)*q,.58+y*.5,z1+.55+Math.sin(a)*q,-a,-.9+y*.9,0,r(.045,.06)])}block(bx,z1+.55,.9,.9)}
      C.many(own(leaf.geometry()),leaves,root,'tahiti-tiare-leaves').raycast=()=>{};C.many(own(pet.geometry()),flowers,root,'tahiti-flowers').raycast=()=>{};C.shade([[x0-.6,z1+.55,.55,.5,1],[x1+.6,z1+.55,.55,.5,1]],root,.014,SHADE);
      const bench=new THREE.Group();bench.position.set(BENCH.x,0,BENCH.z);bench.rotation.y=Math.PI;root.add(bench);const k=C.kit(0,.3,0);k.pole([[-1.08,.3,.05],[-.85,.25,.01],[-.3,.23,-.02],[.3,.235,.01],[.8,.25,0],[1.06,.32,-.06]],v=>.215+.04*Math.pow(Math.abs(v*2-1),3),{sides:16,colour:(u,v,p)=>{const m=.78+.36*C.noise(p[0]*2,u*26,1);return [.105*m,.1*m,.095*m]},wobble:.14,cut:0x4a463f});k.pole([[.6,.38,.08],[.78,.58,.17],[.82,.74,.2]],v=>.055*(1-v*.6),{sides:7,colour:0x4a4844,cut:0x4a463f});const m=stand(k,bench,0xa4a8b0,'bench');delete m.raycast;ours.push(m);block(BENCH.x,BENCH.z,2.1,.5);
      registerSeat?.([m],bench,new THREE.Vector3(0,1.05,0),Math.PI,{title:CARDS.bench[0],author:CARDS.bench[1],bookIds:books.map(b=>b.userData.book.id)})}
    function brass(key,line,sub,wd,ht,x,y,z,yaw,parent=root){const map=own(canvasTexture((c,W,H)=>{const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#775e2b');g.addColorStop(.5,'#8d713a');g.addColorStop(1,'#685022');c.fillStyle=g;c.fillRect(0,0,W,H);c.strokeStyle='#523c18';c.lineWidth=3;c.strokeRect(9,9,W-18,H-18);c.fillStyle='#160d02';c.textAlign='center';c.font='bold 36px Georgia';c.fillText(line,W/2,H*.47,W-40);c.font='italic 31px Georgia';c.fillText(sub,W/2,H*.73,W-40)},384,176));
      const p=box(wd,ht,.012,std({map,metalness:.25,roughness:.5}),x,y,z,parent);p.rotation.y=yaw;p.name='tahiti-plate';mark(p,card(key));return p}
    function plates(){const {cx}=ROOM,k=craft.kit(cx,1.45,z1);for(const x of [cx-1.6,cx+1.6])k.plank(x,1.45,z1+.115,.5,.68,.026,{colour:0x54402c,wear:.004});for(const [x,s] of [[x0,1],[x1,-1]])k.plank(x+s*.125,1.5,z1-.1,.026,.3,.5,{colour:0x54402c,wear:.004});k.plank(x0-.1,1.5,z1-1.2,.026,.28,.54,{colour:0x54402c,wear:.004});stand(k,root,0x9da2ac,'boards');
      brass('bay','Matavai Bay','as Cook had it',.42,.22,x0+.147,1.5,z1-.1,Math.PI/2);brass('dolphin','The Dolphin','June 1767',.42,.22,cx-1.6,1.62,z1+.136,0);brass('cook','The Endeavour','13 April 1769',.42,.22,cx-1.6,1.28,z1+.136,0);brass('tupaia','Tupaia','of Raiatea',.42,.22,cx+1.6,1.62,z1+.136,0);brass('bounty','The Bounty','26 October 1788',.42,.22,cx+1.6,1.28,z1+.136,0);brass('duff','The Duff','March 1797',.42,.22,x1-.147,1.5,z1-.1,-Math.PI/2);brass('fare','The fare','a house on the bay',.46,.2,x0-.122,1.5,z1-1.2,-Math.PI/2)}

    // ---------- the view, and the sun through the glass ----------
    function paintedView(){
      const {cx}=ROOM,g=new THREE.Group();g.position.set(cx,0,z1+4);root.add(g);
      const dusk=own(canvasTexture((c,W,H)=>{const sky=c.createLinearGradient(0,0,0,H);sky.addColorStop(0,'#5c647a');sky.addColorStop(.42,'#b09c94');sky.addColorStop(HORIZON-.005,'#dcb48c');sky.addColorStop(HORIZON+.01,'#7a7f82');sky.addColorStop(1,'#33424a');c.fillStyle=sky;c.fillRect(0,0,W,H)},16,512));
      const air=own(new THREE.MeshBasicMaterial({map:dusk,side:THREE.BackSide,fog:false,color:VIEW_DIM})),floor=own(new THREE.MeshBasicMaterial({map:dusk,side:THREE.DoubleSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};ring.name='tahiti-view';
      // The picture runs north, east, south, west; the ring is seen from inside, so it is laid on turned about.
      try{new THREE.TextureLoader().load(`${pictures}tahiti-view.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.repeat.x=-1;texture.anisotropy=8;own(texture);for(const m of [air,floor]){m.map=texture;m.needsUpdate=true}})}catch(e){}
      // The sea and the ground out to the ring carry the same picture, laid down flat as it is seen from the middle of the beach.
      const near=4.95,f=craft.kit(cx,SEA,z1+4);f.grid(64,18,(u,v)=>{const b=u*Math.PI*2,q=1/(1/near+(1/(R-.01)-1/near)*v);return [cx+Math.sin(b)*q,SEA,z1+4-Math.cos(b)*q]},()=>[1,1,1],{round:true,uv:(u,v)=>[-u,1-HORIZON-(EYE-SEA)*(1/near+(1/(R-.01)-1/near)*v)]});const sea=f.mesh(root,floor);sea.name='tahiti-sea';sea.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#49526a');gr.addColorStop(1,'#5f667c');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64)),dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      eyepiece()}
    // What the reader sees at the glass: the low sun, filling it, and Venus with the dusky edge that spoiled the timing. It hangs before
    // whatever is looking (each eye of a headset too), and is drawn over everything.
    function eyepiece(){
      lens=new THREE.Group();lens.name='tahiti-lens';lens.visible=false;root.add(lens);const place=new THREE.Matrix4(),piece=(geometry,material,x,y,order)=>{Object.assign(material,{depthTest:false,depthWrite:false,fog:false,transparent:true});const m=add(own(geometry),own(material),x,y,-1,lens);m.renderOrder=order;m.frustumCulled=false;m.raycast=()=>{};m.onBeforeRender=(_,__,eye)=>{place.makeTranslation(m.position.x,m.position.y,-1);m.matrixWorld.multiplyMatrices(eye.matrixWorld,place)};return m};
      const sun=own(canvasTexture((c,W,H)=>{const X=W/2,q=W*.36;c.fillStyle='#2a160c';c.fillRect(0,0,W,H);const sky=c.createRadialGradient(X,X,q*.9,X,X,W*.5);sky.addColorStop(0,'#8a4824');sky.addColorStop(.3,'#5c301a');sky.addColorStop(1,'#1c100a');c.fillStyle=sky;c.fillRect(0,0,W,H);const disc=c.createRadialGradient(X-q*.05,X-q*.05,q*.1,X,X,q);disc.addColorStop(0,'#dcb878');disc.addColorStop(.6,'#d2a05a');disc.addColorStop(.88,'#c08440');disc.addColorStop(1,'#a4662c');c.fillStyle=disc;c.beginPath();c.arc(X,X,q,0,7);c.fill();const n=chance(1769);
        for(let i=0;i<900;i++){c.fillStyle=n()>.5?'rgba(255,240,200,.035)':'rgba(120,60,20,.04)';c.fillRect(n()*W,n()*H,8+n()*70,1+n()*2)}for(const [y,a] of [[.63,.12],[.71,.17],[.76,.1]]){c.fillStyle=`rgba(96,48,28,${a})`;c.beginPath();c.ellipse(X,W*y,W*.5,W*.012,.03,0,7);c.fill()}},768,768));
      piece(new THREE.RingGeometry(.5,6,64,1),new THREE.MeshBasicMaterial({color:0x050403,opacity:.94}),0,0,990);piece(new THREE.CircleGeometry(.505,64),new THREE.MeshBasicMaterial({map:sun}),0,0,991);
      const spot=own(canvasTexture((c,W,H)=>{const f=c.createRadialGradient(W/2,H/2,W*.2,W/2,H/2,W*.48);f.addColorStop(0,'rgba(14,8,5,1)');f.addColorStop(.42,'rgba(16,9,6,1)');f.addColorStop(.55,'rgba(40,20,10,.55)');f.addColorStop(1,'rgba(90,48,22,0)');c.fillStyle=f;c.fillRect(0,0,W,H)},128,128));venus=piece(new THREE.PlaneGeometry(.062,.062),new THREE.MeshBasicMaterial({map:spot}),0,.1,992);
      const rim=own(canvasTexture((c,W,H)=>{const f=c.createRadialGradient(W/2,H/2,W*.42,W/2,H/2,W*.5);f.addColorStop(0,'#1a1008');f.addColorStop(.3,'#6a4e20');f.addColorStop(.55,'#a07c3a');f.addColorStop(.8,'#5c4218');f.addColorStop(1,'#140c06');c.fillStyle=f;c.fillRect(0,0,W,H)},256,256));piece(new THREE.RingGeometry(.485,.545,72,1),new THREE.MeshBasicMaterial({map:rim}),0,0,993)}
    // The same place made by hand, in pieces, so that a reader still at the bottles' shelf does not wait on it.
    function planByHand(){
      const wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      pending=[()=>layGround(),()=>raiseFare(),()=>{furnish(wood);plates()},()=>buildTable(wood),()=>{craftTelescope();craftTiare()},()=>craftBreadfruit(),()=>{craftPalms();craftCanoe()},()=>{grow();paintedView()},()=>finish()]}

    // ---------- the fare and the beach ----------
    function build(){
      root=new THREE.Group();root.name='tahiti';const {cx,cz,w,d,h}=ROOM;dims.clear();craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1769})||null;if(craft)return planByHand();
      let k=17;const r=()=>(k=(k*9301+49297)%233280)/233280;
      // Plaited leaves for the walls, and a finer plait for the mats on the floor.
      const plait=(base,dark,scale)=>{const t=own(canvasTexture((c,W,H)=>{c.fillStyle=base;c.fillRect(0,0,W,H);const s=W/scale;
        for(let y=0;y<scale;y++)for(let x=0;x<scale;x++){c.fillStyle=(x+y)%2?dark:base;c.fillRect(x*s+1,y*s+1,s-2,s-2);c.fillStyle='rgba(255,240,200,.12)';c.fillRect(x*s+1,y*s+1,s-2,2)}},256,256));t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
      const wallTex=plait('#a08a5c','#8a744a',16);wallTex.repeat?.set?.(3,1);
      const matTex=plait('#c8b07a','#b49a64',24);matTex.repeat?.set?.(3,2);
      const sandTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#3a3634';c.fillRect(0,0,W,H);for(let i=0;i<2600;i++){const v=40+r()*55;c.fillStyle=`rgb(${v},${v-3},${v-6})`;c.fillRect(r()*W,r()*H,2,2)}},256,256));
      sandTex.wrapS=sandTex.wrapT=THREE.RepeatWrapping;sandTex.repeat?.set?.(6,6);
      const walls=std({color:0xd8c8a0,map:wallTex,roughness:.95}),timber=std({color:0x6a4e34,roughness:.85}),sand=std({color:0x8a8480,map:sandTex,roughness:1}),
        thatch=std({color:0x9a8656,roughness:1}),mat=std({color:0xe0d0a8,map:matTex,roughness:.95}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      // The ground: black sand from the fare to the water, and the bay beyond.
      box(w+18,.3,d+SHORE+2,sand,cx,-.15,cz+SHORE/2-1,root);
      const sea=add(own(new THREE.PlaneGeometry(64,30)),std({color:0x1e4a60,roughness:.25,metalness:.1,emissive:0x2a1a18,emissiveIntensity:.35}),cx,-.25,zs+15,root);sea.rotation.x=-Math.PI/2;
      // A line of foam where the water meets the sand.
      const foam=add(own(new THREE.PlaneGeometry(w+18,.5)),std({color:0xe8e4da,roughness:.6,transparent:true,opacity:.55}),cx,.005,z1+BEACH+.7,root);foam.rotation.x=-Math.PI/2;
      // The fare: three plaited walls on posts, open to the south, under a thatched roof with its ridge east and west.
      const T=.1;
      box(w+T,h,T,walls,cx,h/2,z0,root);box(T,h,d,walls,x0,h/2,cz,root);box(T,h,d,walls,x1,h/2,cz,root);
      for(const px of [x0,cx-1.6,cx+1.6,x1])box(.2,h+.1,.2,timber,px,(h+.1)/2,z1,root);for(const px of [x0,x1])box(.2,h+.1,.2,timber,px,(h+.1)/2,z0,root);
      box(w+.3,.16,.2,timber,cx,h+.05,z1,root);box(w+.3,.16,.2,timber,cx,h+.05,z0,root);
      const half=d/2+.7,rise=1.3,slope=Math.hypot(half,rise),pitch=Math.atan2(rise,half);
      for(const side of [-1,1]){const s=box(w+1.4,.22,slope,thatch,cx,h+.15+rise/2,cz+side*half/2,root);s.rotation.x=side*pitch}
      box(w+1.5,.2,.3,std({color:0x7a6640,roughness:1}),cx,h+.2+rise,cz,root);
      // Gable ends, plaited, closing the triangles under the roof.
      const gable=own(new THREE.BufferGeometry());const gv=new Float32Array([-d/2,0,0, d/2,0,0, 0,rise,0]);gable.setAttribute?.('position',new THREE.BufferAttribute(gv,3));gable.computeVertexNormals?.();
      for(const gx of [x0,x1]){const gm=add(gable,std({color:0x8a744a,roughness:1,side:THREE.DoubleSide}),gx,h,cz,root);gm.rotation.y=Math.PI/2}
      box(w-.1,.03,d-.1,mat,cx,.015,cz,root);
      furnish(wood);buildTable(wood);buildShore(timber,wood);buildView();finish();
    }
    // The signs, the shelves and the pictures.
    function furnish(wood){
      const {cx,cz,d}=ROOM;mark(sign(root,'MATAVAI BAY','Tahiti, at Point Venus',2.6,.42,cx,craft?2.89:2.72,z0+.07),card('sign'));
      // The shelves: the island's traditions on the west wall, the ships and the French books on the north either side of
      // Hodges's view, the writers and painters on the east.
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.0,1.9];
      for(const group of groups){
        if(group.wall==='north'){
          const length=group.side<0?3.2:2.9,sx=group.side<0?x0+.2+length/2:x1-.2-length/2,sz=z0+.25,n=Math.max(1,group.books.length),step=Math.min(.78,(length-.2)/n);
          group.books.forEach((book,i)=>placeBook(book,{x:sx+(i-(n-1)/2)*step,y:ROWS[0],z:sz,yaw:0},geometry,group.key));
          if(craft)lashedShelf(sx,z0+.03,0,length,ROWS.slice(0,1));else box(length,.05,.34,wood,sx,ROWS[0]-.46,sz-.02,root);block(sx,sz,length+.1,.7);
          mark(sign(root,group.name,group.sub,2.2,.36,sx,ROWS[0]+.68,z0+.07),card(`shelf_${group.key}`));continue}
        const length=d-.6,c=cz;
        const per=group.books.length>5?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(.82,(length-.3)/Math.max(1,per));
        const side=group.wall==='west'?1:-1,sx=group.wall==='west'?x0+.25:x1-.25,yaw=side*Math.PI/2;
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{x:sx,y:ROWS[row],z:c+side*offset,yaw},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1);if(craft)lashedShelf(side>0?x0+.03:x1-.03,c,yaw,length,rows);else for(const y of rows)box(.34,.05,length,wood,sx-side*.02,y-.46,c,root);block(sx,c,.7,length+.2);
        const label=sign(root,group.name,group.sub,2.2,.36,group.wall==='west'?x0+.07:x1-.07,rows.at(-1)+.66,c);label.rotation.y=yaw;mark(label,card(`shelf_${group.key}`));
      }
      hang('hodges',cx,1.95,z0+.07,0,1.9);hang('fleet',x1-1.65,2.48,z0+.07,0,1.1);hang('tupaia',x0+.07,2.42,cz-.95,Math.PI/2,.9);hang('iaorana',x0+.07,2.42,cz+.85,Math.PI/2,.66);hang('pandanus',x0+1.65,2.48,z0+.07,0,.8);
    }
    function finish(){
      const {cx,cz}=ROOM;
      // The low sun in the west, and the lamp in the fare.
      const sun=new THREE.DirectionalLight(0xffb880,1.15);sun.position.set(cx-28,6,cz+16);sun.target.position.set(cx,0,cz+4);root.add(sun);root.add(sun.target);
      lamp=new THREE.PointLight(0xffd090,.9,10,2);lamp.position.set(TABLE.x+.6,1.3,TABLE.z-.2);root.add(lamp);
      if(wasFound())leaveBook();
      placeVisitorsBook?.({parent:root,x:x0+1.2,z:z1-.6,mark,own,...craft?{wood:std({color:0x3e2c1e,roughness:.8})}:{}});
      scene.add(root);
    }
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,tahiti:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'tahiti-picture',picture:key,title:p.title,author:p.text,action:'LOOK CLOSELY'};
      const frame=mark(box(width+.08,height+.08,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.08)/(height+.08)}})}catch(e){}
      return g}
    // The table with the lamp and the bottle home, and a stool beside it.
    function buildTable(wood){
      const {x,z}=TABLE,g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{box(1.6,.05,.7,wood,0,.74,0,g);for(const [lx,lz] of [[-.72,-.28],[.72,-.28],[-.72,.28],[.72,.28]])box(.06,.73,.06,wood,lx,.365,lz,g);
      // A lamp of the kind the ships brought, with a glass chimney.
      add(own(new THREE.CylinderGeometry(.08,.1,.1,12)),std({color:0x8a6a3a,metalness:.5,roughness:.4}),.6,.82,-.2,g);
      add(own(new THREE.CylinderGeometry(.045,.06,.2,10,1,true)),std({color:0xfff0c8,emissive:0xffb050,emissiveIntensity:1.4,transparent:true,opacity:.8}),.6,.97,-.2,g)}
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'tahiti-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.32,.86,.12);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plateTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plateTex,roughness:.5,metalness:.3}),0,-.1,.065,b);
      for(const part of [body,neck,hull,label])mark(part,exit);
      block(x,z,1.7,.72);
      // A stool carved from one piece of wood, a seat.
      const stool=new THREE.Group();stool.position.set(x-1.55,0,z+.2);stool.rotation.y=-Math.PI/2;root.add(stool);
      const parts=craft?[craftStool(stool)]:[box(.62,.08,.36,std({color:0x5a3a22,roughness:.6}),0,.4,0,stool)];if(!craft)for(const lx of [-.24,.24])parts.push(box(.08,.36,.3,std({color:0x5a3a22,roughness:.6}),lx,.18,0,stool));
      block(x-1.55,z+.2,.42,.66);registerSeat?.(parts,stool,new THREE.Vector3(0,1.1,0),-Math.PI/2,{title:CARDS.stool[0],author:CARDS.stool[1],bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part);
    }
    // The beach: the telescope and its little table, a breadfruit tree, palms, the canoe, tiare by the door, the bench.
    function buildShore(timber,wood){
      const {cx}=ROOM;
      // The telescope on a three-legged stand, its tube to the sun; a camp table beside it.
      const t=new THREE.Group();t.position.set(TELESCOPE.x,0,TELESCOPE.z);root.add(t);
      const brass=std({color:0xb08d3a,metalness:.7,roughness:.35}),tdata={type:'tahiti-telescope',title:CARDS.telescope[0],author:CARDS.telescope[1],action:'LOOK THROUGH'};
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3,leg=box(.04,1.3,.04,timber,Math.sin(a)*.25,.62,Math.cos(a)*.25,t);leg.rotation.set(Math.cos(a)*.2,0,-Math.sin(a)*.2);mark(leg,tdata)}
      const head=new THREE.Group();head.position.set(0,1.3,0);t.add(head);
      const dir=sunDirection(),yaw=Math.atan2(dir.x,dir.z),tilt=Math.atan2(SUN.up+EYE-1.3,SUN.r);head.rotation.order='YXZ';head.rotation.y=yaw;head.rotation.x=-tilt;
      const tube=add(own(new THREE.CylinderGeometry(.05,.065,1.2,14)),brass,0,0,.2,head);tube.rotation.x=Math.PI/2;mark(tube,tdata);
      const eyepiece=add(own(new THREE.CylinderGeometry(.025,.025,.14,10)),brass,0,0,-.45,head);eyepiece.rotation.x=Math.PI/2;mark(eyepiece,tdata);
      block(TELESCOPE.x,TELESCOPE.z,.7,.7);
      campTable=new THREE.Group();campTable.position.set(TELESCOPE.x+.95,0,TELESCOPE.z+.15);root.add(campTable);
      box(.62,.04,.46,wood,0,.72,0,campTable);for(const [lx,lz] of [[-.26,-.18],[.26,-.18],[-.26,.18],[.26,.18]])box(.035,.71,.035,wood,lx,.355,lz,campTable);
      const plate=add(own(new THREE.PlaneGeometry(.36,.22)),std({color:0xb08d3a,metalness:.6,roughness:.4}),0,.6,.235,campTable);mark(plate,card('transit'));
      block(TELESCOPE.x+.95,TELESCOPE.z+.15,.68,.52);
      // The breadfruit tree: a stout trunk, a broad crown of deep-cut leaves (clumps), and its round green fruit.
      const bf=new THREE.Group();bf.position.set(BREADFRUIT.x,0,BREADFRUIT.z);root.add(bf);const bdata=card('breadfruit');
      mark(add(own(new THREE.CylinderGeometry(.22,.32,3.2,10)),std({color:0x6a5a48,roughness:.9}),0,1.6,0,bf),bdata);
      const leaf=std({color:0x2a5a2c,roughness:.8});
      for(const [ox,oy,oz,s] of [[0,3.9,0,1.5],[1.0,3.4,.4,1.0],[-1.0,3.5,-.3,1.05],[.3,3.3,-1.0,.95],[-.3,3.2,1.0,.95],[0,4.5,.2,.9]]){const cl=add(own(new THREE.IcosahedronGeometry(1,1)),leaf,ox,oy,oz,bf);cl.scale.set(s,s*.7,s);mark(cl,bdata)}
      const fruit=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.13,8,6)),std({color:0x8aa84a,roughness:.7}),9),m=new THREE.Matrix4();
      [[.6,2.9,.5],[-.7,3.0,.3],[.2,2.8,-.8],[-.3,2.75,.9],[1.1,3.0,-.2],[-1.1,3.1,-.6],[.8,3.1,.9],[-.6,3.3,-1.0],[.1,3.05,1.1]].forEach(([fx,fy,fz],i)=>{m.makeTranslation(fx,fy,fz);fruit.setMatrixAt(i,m)});
      fruit.instanceMatrix.needsUpdate=true;bf.add(fruit);ours.push(fruit);
      block(BREADFRUIT.x,BREADFRUIT.z,.75,.75);
      // Coconut palms along the shore: their trunks and fronds as two InstancedMeshes, and a clear pane to pick them by.
      const PALMS=[[cx-7.6,z1+1.2,0],[cx+8.2,z1+6.0,1.4],[cx-7.0,z1+7.8,2.3],[cx+6.6,z1+8.4,.7],[cx-3.0,z1+8.6,3.6]];
      const SEG=7,trunks=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.14,.17,.75,8)),std({color:0x7a6a56,roughness:.95}),PALMS.length*SEG),
        fronds=new THREE.InstancedMesh(own(new THREE.BoxGeometry(.32,.03,2.4)),std({color:0x3a6a2c,roughness:.85,side:THREE.DoubleSide}),PALMS.length*8);
      const qn=new THREE.Quaternion(),e=new THREE.Euler(),s3=new THREE.Vector3(),p3=new THREE.Vector3();let nt=0,nf=0;
      for(const [px,pz,lean] of PALMS){const lx=Math.sin(lean)*.12,lz=Math.cos(lean)*.12;
        for(let i=0;i<SEG;i++){const bend=i*i*.012;p3.set(px+lx*i+Math.sin(lean)*bend,.38+i*.72,pz+lz*i+Math.cos(lean)*bend);e.set(lz*.6,0,-lx*.6);qn.setFromEuler(e);s3.set(1-i*.04,1,1-i*.04);m.compose(p3,qn,s3);trunks.setMatrixAt(nt++,m)}
        const topX=px+lx*SEG+Math.sin(lean)*SEG*SEG*.012,topZ=pz+lz*SEG+Math.cos(lean)*SEG*SEG*.012,topY=.38+SEG*.72;
        for(let f=0;f<8;f++){const a=f*Math.PI/4+lean;e.set(.55,a,0,'YXZ');qn.setFromEuler(e);p3.set(topX+Math.sin(a)*1.0,topY-.25,topZ+Math.cos(a)*1.0);s3.set(1,1,1);m.compose(p3,qn,s3);fronds.setMatrixAt(nf++,m)}
        block(px,pz,.45,.45);
        const pick=add(own(new THREE.BoxGeometry(.5,3,.5)),own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})),px,1.5,pz,root);mark(pick,card('palm'))}
      trunks.instanceMatrix.needsUpdate=true;fronds.instanceMatrix.needsUpdate=true;root.add(trunks);root.add(fronds);ours.push(trunks,fronds);
      // The canoe, drawn up along the shore: hull, outrigger float and its two booms, and a paddle across them.
      const c=new THREE.Group();c.position.set(CANOE.x,0,CANOE.z);c.rotation.y=Math.PI/2-.12;root.add(c);const cdata=card('canoe'),hullMat=std({color:0x5a3e26,roughness:.7});
      const hull=add(own(new THREE.CylinderGeometry(.3,.3,4.2,12,1,false,0,Math.PI)),hullMat,0,.3,0,c);hull.rotation.set(Math.PI/2,0,Math.PI/2);hull.scale.set(1,1,.9);mark(hull,cdata);
      for(const end of [-1,1]){const tip=add(own(new THREE.ConeGeometry(.22,.5,8)),hullMat,0,.32,end*2.3,c);tip.rotation.x=end*Math.PI/2;mark(tip,cdata)}
      const float=box(.14,.14,2.6,hullMat,1.25,.12,0,c);mark(float,cdata);for(const bz of [-.8,.8])mark(box(1.4,.06,.08,timber,.65,.42,bz,c),cdata);
      const paddle=box(.08,.03,1.5,wood,-.05,.46,.2,c);paddle.rotation.y=.3;
      block(CANOE.x+.2,CANOE.z,4.6,2.0);
      // Tiare bushes either side of the fare's front, with their white flowers (one InstancedMesh).
      const bush=std({color:0x2e5a30,roughness:.9}),flowers=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.05,6,4)),std({color:0xfaf6ea,emissive:0x302c24,emissiveIntensity:.4,roughness:.6}),24);let nfl=0;
      for(const bx of [x0-.6,x1+.6]){const g=new THREE.Group();g.position.set(bx,0,z1+.55);root.add(g);const bb=add(own(new THREE.IcosahedronGeometry(.5,1)),bush,0,.45,0,g);bb.scale.set(1,.85,1);mark(bb,card('tiare'));
        for(let i=0;i<12;i++){const a=i*2.4,hgt=.35+(i%4)*.14;m.makeTranslation(bx+Math.sin(a)*.46,hgt,z1+.55+Math.cos(a)*.46);flowers.setMatrixAt(nfl++,m)}block(bx,z1+.55,.9,.9)}
      flowers.instanceMatrix.needsUpdate=true;root.add(flowers);ours.push(flowers);
      // The bench, a driftwood log facing the bay.
      const bench=new THREE.Group();bench.position.set(BENCH.x,0,BENCH.z);bench.rotation.y=Math.PI;root.add(bench);
      const log=add(own(new THREE.CylinderGeometry(.22,.24,2.0,10)),std({color:0x9a8c78,roughness:.95}),0,.24,0,bench);log.rotation.z=Math.PI/2;const bparts=[log];
      block(BENCH.x,BENCH.z,2.1,.5);registerSeat?.(bparts,bench,new THREE.Vector3(0,1.05,0),Math.PI,{title:CARDS.bench[0],author:CARDS.bench[1],bookIds:books.map(b=>b.userData.book.id)});for(const part of bparts)ours.push(part);
      // Brass plates on the front posts: the bay, the Dolphin, the Endeavour, Tupaia, the Bounty, the Duff.
      const brassPlate=(key,x,y,z,yaw)=>{const p=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x,y,z,root);p.rotation.y=yaw;mark(p,card(key))};
      brassPlate('bay',x0+.11,1.5,z1-.25,Math.PI/2);brassPlate('dolphin',cx-1.6,1.62,z1+.11,0);brassPlate('cook',cx-1.6,1.28,z1+.11,0);
      brassPlate('tupaia',cx+1.6,1.62,z1+.11,0);brassPlate('bounty',cx+1.6,1.28,z1+.11,0);brassPlate('duff',x1-.11,1.5,z1-.25,-Math.PI/2);
      const fp=add(own(new THREE.PlaneGeometry(.5,.2)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x0-.11,1.5,z1-1.2,root);fp.rotation.y=-Math.PI/2;mark(fp,card('fare'));
    }
    // The direction of the sun from the middle of the beach, as a unit vector (west is −x, the sea is +z).
    function sunDirection(){return {x:-Math.sin(SUN.az),z:Math.cos(SUN.az)}}
    // The view: the bay and its reef, Moorea on the horizon in the west with the sun going down behind it, a ship at
    // anchor, canoes; the mountains of the island behind, north.
    function buildView(){
      const {cx}=ROOM,center={x:cx,z:z1+4};
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored. North at 0 and W, east at W/4, south at W/2, west at 3W/4.
        let k=43;const r=()=>(k=(k*9301+49297)%233280)/233280,hz=H*HORIZON,sx=W*(.5+SUN.az/(Math.PI*2));
        const sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#2e3a6e');sky.addColorStop(.5,'#b87a86');sky.addColorStop(1,'#f6a86a');c.fillStyle=sky;c.fillRect(0,0,W,H);
        const glow=c.createRadialGradient(sx,hz-H*.04,4,sx,hz-H*.04,W*.16);glow.addColorStop(0,'rgba(255,214,150,.95)');glow.addColorStop(1,'rgba(255,160,110,0)');c.fillStyle=glow;c.fillRect(0,0,W,hz);
        // Clouds, lit from below.
        for(let i=0;i<14;i++){const x=W*(.3+r()*.6),y=hz-H*(.12+r()*.25);c.fillStyle=`rgba(${230+r()*25|0},${150+r()*40|0},${130+r()*30|0},.35)`;c.beginPath();c.ellipse(x,y,W*(.02+r()*.04),H*.008,0,0,Math.PI*2);c.fill()}
        // The sea from east through south to west, with the sun's path on it.
        const sea=c.createLinearGradient(0,hz,0,H);sea.addColorStop(0,'#6a6a8a');sea.addColorStop(1,'#1e3e56');c.fillStyle=sea;c.fillRect(W*.14,hz,W*.72,H-hz);
        c.fillStyle='rgba(255,190,120,.5)';for(let i=0;i<34;i++)c.fillRect(sx-W*.02+r()*W*.04,hz+i*H*.011,W*.008+r()*W*.02,2);
        // The reef: a line of surf across the bay.
        c.fillStyle='rgba(240,236,226,.7)';for(let x=W*.3;x<W*.64;x+=6+r()*10)c.fillRect(x,hz+H*.035+Math.sin(x/40)*H*.003,4+r()*12,2);
        // Moorea, a jagged blue-grey island on the western horizon, under the sun.
        c.fillStyle='#4a3e5a';c.beginPath();c.moveTo(sx-W*.07,hz);const peaks=[[-.06,.02],[-.045,.05],[-.035,.035],[-.02,.075],[-.01,.05],[.005,.085],[.015,.06],[.03,.07],[.045,.035],[.06,.015]];
        for(const [dx,hy] of peaks)c.lineTo(sx+W*dx,hz-H*hy);c.lineTo(sx+W*.075,hz);c.fill();
        // A ship at anchor in the bay, sails furled, and canoes with sails on the water.
        const wx=W*.47,wy=hz+H*.05;c.fillStyle='#1e1812';c.beginPath();c.moveTo(wx-36,wy);c.lineTo(wx+36,wy);c.lineTo(wx+30,wy+10);c.lineTo(wx-30,wy+10);c.fill();
        for(const mx of [-18,2,20]){c.fillRect(wx+mx,wy-50,2,50);c.fillRect(wx+mx-10,wy-36,22,2);c.fillRect(wx+mx-8,wy-24,18,2)}
        for(const [x,y] of [[.38,.07],[.56,.09],[.42,.12],[.6,.05]]){const px=W*x,py=hz+H*y;c.fillStyle='#24180e';c.fillRect(px-14,py,28,3);c.fillRect(px-10,py+6,20,2);c.beginPath();c.moveTo(px,py);c.lineTo(px+2,py-18);c.lineTo(px+12,py-2);c.fill()}
        // The island behind, north round to east and west: steep green mountains, ridges, a waterfall, palms on the shore.
        const land=(from,to,top,color,wave)=>{c.fillStyle=color;c.beginPath();c.moveTo(W*from,H);for(let t=0;t<=1.0001;t+=.005){const x=from+(to-from)*t;c.lineTo(W*x,hz-H*top*Math.min(1,Math.min(t,1-t)*4)*(.8+.2*Math.sin(t*wave))+H*.01)}c.lineTo(W*to,H);c.fill()};
        land(-.26,.26,.46,'#2a4232',31);land(.74,1.26,.46,'#2a4232',31);land(-.26,.26,.3,'#24382a',53);land(.74,1.26,.3,'#24382a',53);
        c.strokeStyle='rgba(20,34,24,.6)';c.lineWidth=3;for(let i=0;i<16;i++){const x=W*(r()<.5?r()*.22:.78+r()*.22);c.beginPath();c.moveTo(x,hz-H*(.25+r()*.15));c.lineTo(x+(r()-.5)*W*.03,hz);c.stroke()}
        c.strokeStyle='rgba(230,236,240,.7)';c.lineWidth=2;c.beginPath();c.moveTo(W*.05,hz-H*.3);c.lineTo(W*.051,hz-H*.12);c.stroke();
        const palm=(x,y,s)=>{c.strokeStyle='#14100c';c.lineWidth=3*s;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6*s,y-24*s,x+3*s,y-44*s);c.stroke();c.lineWidth=2*s;for(let f=0;f<6;f++){const a=f/6*Math.PI*2;c.beginPath();c.moveTo(x+3*s,y-44*s);c.quadraticCurveTo(x+3*s+Math.cos(a)*16*s,y-50*s,x+3*s+Math.cos(a)*24*s,y-36*s+Math.abs(Math.sin(a))*6*s);c.stroke()}};
        for(let i=0;i<26;i++)palm(W*(r()<.5?.14+r()*.12:.74+r()*.12),hz+H*.012,.8+r()*.7);
        // The near beach: black sand.
        c.fillStyle='#262220';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,H*(.83+.03*Math.sin(x/W*Math.PI*2*7)));c.lineTo(W,H);c.fill()},4096,512));
      const g=new THREE.Group();g.position.set(center.x,0,center.z);root.add(g);
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false})),0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1e2a5a');gr.addColorStop(1,'#2e3a6e');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:0x1e3e56,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
      // The sun itself, a disc just above Moorea, and Venus, hidden until the telescope is looked through.
      const dir=sunDirection();sunDisc=new THREE.Group();sunDisc.position.set(dir.x*SUN.r,EYE+SUN.up,dir.z*SUN.r);g.add(sunDisc);sunDisc.lookAt?.(center.x,EYE,center.z);
      const disc=add(own(new THREE.CircleGeometry(.85,32)),own(new THREE.MeshBasicMaterial({color:0xffe2a8,fog:false})),0,0,0,sunDisc);disc.raycast=()=>{};
      venus=add(own(new THREE.CircleGeometry(.08,16)),own(new THREE.MeshBasicMaterial({color:0x140c08,fog:false,transparent:true,opacity:.92})),0,0,.02,sunDisc);venus.raycast=()=>{};venus.visible=false;
    }
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||venusBook||!campTable)return;
      venusBook=placeBook(book,{x:0,y:.8,z:0,yaw:craft?.3+Math.PI:.3,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.62,.86,.12)),'secret',campTable)}

    // ---------- walking ----------
    // The fare's floor and the beach in front of it, down to the water; the fare's three walls keep the reader in.
    function contains(x,z){return x>x0-9.5&&x<x1+9.5&&z>z0&&z<zs}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42;
      if(z<z1+.15){// in the fare, or under its front beam: within its walls.
        if(x-rad<x0+.1||x+rad>x1-.1||z-rad<z0+.1)return false}
      else if(x-rad<x0-9||x+rad>x1+9||z+rad>z1+BEACH)return false;
      // Its back corners are walled: no stepping round the side walls into them from the beach.
      if(z<z1&&(x<x0||x>x1))return false;
      // The front posts.
      for(const px of [x0,ROOM.cx-1.6,ROOM.cx+1.6,x1])if(Math.abs(x-px)<.1+rad&&Math.abs(z-z1)<.1+rad)return false;
      return !blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx-.9,ROOM.cz+1.45,Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('Tahiti, at sunset: Matavai Bay on the north coast, a fare at the head of a black beach, and beyond it the reef, a ship at anchor and Moorea on the horizon with the sun going down behind it. The bottle you came through is on the table, to take you back.',14);
      analytics?.track('Room Explored',{room:'tahiti'})}
    function leave(){const p=bottles?.standBefore?.('tahiti')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function lookThrough(){
      playSample?.('pageTurn',.4,.7);transitAt=time;if(lens){lens.visible=true;venus.position.set(-.36,.1,-1)}if(venus)venus.visible=true;
      showNotice(`Through the glass: the low sun, and on its face a small black disc, going slowly across. ${q('dusky')}, Cook wrote on 3 June 1769.`,TRANSIT)}
    function transitEnded(){
      if(venus)venus.visible=false;if(lens)lens.visible=false;
      if(!wasFound()){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}leaveBook();analytics?.track('Secret Found',{room:'tahiti',secret:'venus'});showNotice(`${CARDS.secret[0]}. ${CARDS.secret[1]}`,16)}}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('tahiti-'))return false;
      if(data.type==='tahiti-exit'){leave();return true}
      if(data.type==='tahiti-telescope'){lookThrough();return true}
      if(data.type==='tahiti-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'TAHITI',title:p.title,src:`${pictures}${p.file}.jpg`,caption:p.text,credit:p.credit});else showNotice(`${p.title}: ${p.text}`,12);return true}
      if(data.type==='tahiti-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)build();while(pending.length)pending.shift()();lastNeeded=time}
    // While the reader is only at the bottles' shelf the place is made a piece a frame; looking in finishes it at once.
    function byPieces(){if(root&&!pending.length)return false;if(window.libraryMayBuild?.()!==false){if(!root)build();else pending.shift()()}lastNeeded=time;return true}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;pending=[];foam=[];lens=null;craft=null;lamp=null;sunDisc=null;venus=null;campTable=null;venusBook=null;transitAt=-1e9;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('tahiti')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(!inside&&near&&window.createIslandCamp&&byPieces())return;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;
      // Venus crosses the sun's face while the reader looks; when she has gone, the book is there.
      if(transitAt>-1e9){const f=(t-transitAt)/TRANSIT;if(f>=1){transitAt=-1e9;transitEnded()}else if(lens)venus.position.set(-.37+.74*f,.13-.07*f,-1);else if(venus)venus.position.set(-.7+1.4*f,.25-.12*f,.02)}
      if(!inside)return;
      for(const f of foam){const s=Math.sin(t*.42*f.s+f.seed);f.m.position.z=f.z-.42*s}
      if(lamp)lamp.intensity=.85+.06*Math.sin(t*5.3)+.04*Math.sin(t*11.7)}
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,room:ROOM,shore:SHORE,beach:BEACH,telescope:TELESCOPE,table:TABLE,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,pictures:PICTURES,
      get built(){return !!root&&!pending.length},get books(){return books.slice()},get found(){return wasFound()},get transiting(){return transitAt>-1e9},zoneAt:(x,z)=>contains(x,z)?'tahiti':null};
  };
})();
