// Pitcairn Island: the square at Adamstown at dawn, reached through the second ship in a bottle on the Long Corridor's
// shelf (ships-in-bottles.js, handed `bottles`). The island's one village stands at the top of the Hill of Difficulty,
// above Bounty Bay: an open-fronted public hall on the south side of the square, with the shelves and pictures, the
// church beside it with the Bounty's Bible under glass inside its door, the bell under its little roof, and
// the Bounty's anchor on its plinth. Beyond the low wall on the north edge the land drops to the bay and the Pacific;
// the island rises behind. Since 27 December 2026 (the owner's wish) the whole island is there to be walked, a quarter of its real size
// (pitcairn-land.js): the square opens on it at both sides. Its ground is fetched as the reader comes; until it is here, or if it
// cannot be had, the old painted ring and dome stand round the square, and the square is all there is to walk.
// One light, the sun, low in the east, while the square is built. The square stands `LIFT` above the sea, at y 0.
//
// The cards keep to what is attested: the mutiny of 28 April 1789, the nine mutineers and the Polynesian men and women
// who came with them (some of the women not by choice), the burning of the ship, the killings of the early years, John
// Adams left in 1800, the Topaz in 1808, Thursday October Christian in 1814, the Bible taken away in 1839 and given back
// in 1949, the anchor raised in 1957. The shelves start with the only book here by an islander, Rosalind Amelia Young's
// history (shelves `pitcairn-*` in data/new-books.js). Every quotation (`QUOTES`) is checked against the library's own
// texts by a test. The secret is the bell: rung, it calls the island to the edge, and a sail comes up out of the sea to
// the north, in the words of the islanders who first saw the frigates of 1814; Ballantyne's The Lonely Island is then on
// the bell's ledge, found for good (athenaeum-pitcairn-sail; ?sailho).
(function(){
  'use strict';

  const GROUPS=[
    {key:'island',name:'THE ISLAND’S STORY',sub:'Told first by one of its own',wall:'west',along:0,length:3.2,max:4,ids:[]},
    {key:'bounty',name:'THE BOUNTY',sub:'The voyage, the mutiny and the hunt',wall:'north',along:-2.6,length:3.4,max:4,ids:[]},
    {key:'seas',name:'THE SOUTH SEAS',sub:'Tahiti, and those who wrote about it',wall:'east',along:0,length:3.2,max:4,ids:[]}
  ];
  // Their own words, from the library's texts, checked by a test: Rosalind Amelia Young's history (69363) and Bligh's
  // Narrative (20337). The Bounty is in italics in Young's text; the test reads letters alone.
  const QUOTES={
    cabin:'Just before sun-rising, Mr. Christian, with the master at arms, gunner’s mate, and Thomas Burket, seaman, came into my cabin while I was asleep, and seizing me, tied my hands with a cord behind my back',
    rope:'Won’t you heave us a rope now?',
    paafata:'two paafata',
    posts:'were floating in toward the shore, with their posts turned wrong end up.',
    bible:'A Bible and prayer book saved from the Bounty were the only means at his command in teaching the young people to read.',
    point:'Ship-landing Point, because it stands directly over the place where the Bounty was driven near the rocks and destroyed'
  };
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['Pitcairn Island','A volcanic island in the South Pacific, about two miles long, halfway between New Zealand and Peru. Its one village is Adamstown, and about forty people live there, most of them descended from the mutineers of the Bounty and the Tahitians who came with them. There is no harbour a ship can enter.'],
    mutiny:['28 April 1789',`After five months at Tahiti gathering breadfruit plants, part of the Bounty’s crew, led by Fletcher Christian, seized the ship and set Lieutenant William Bligh and eighteen men adrift in the ship’s launch. ${q('cabin')}, Bligh wrote. He sailed the launch more than three thousand six hundred nautical miles to Timor.`],
    landing:['January 1790','Christian took the Bounty back to Tahiti, then sailed away with eight other mutineers, six Polynesian men and eleven or twelve women, some of whom had not come by choice. They found Pitcairn, which the charts put in the wrong place, landed what they could, and burned the ship in the bay below. Within a few years most of the men, Polynesian and English, had been killed in quarrels over land and over the women, Christian among them. By 1800 one mutineer was left, John Adams, with the women and the children.'],
    found:['Found',`No ship called until 1808, when the American sealer Topaz, under Mayhew Folger, found the colony and its last mutineer. In 1814 two British frigates, the Briton and the Tagus, came, and a canoe came out to them with Thursday October Christian, Fletcher Christian’s son, and George Young, son of the midshipman Edward Young; from it came the call, in plain English: ${q('rope')}`],
    bible:['The Bounty’s Bible',`The ship’s Bible came ashore with the mutineers. When John Adams, the last of them, set himself to teach the island’s children, Rosalind Young writes, ${q('bible')} It was carried off the island in 1839 and ended up in Connecticut, and in 1949 it was given back. It is kept here, in the church, under glass.`],
    anchor:['The Bounty’s anchor','Raised from Bounty Bay in 1957, where the ship was burned, and set up here in the square.'],
    bell:['The bell','The bell in the square calls the island together: for church, for meetings and for work, and when a ship is sighted. It hangs under its own small roof.'],
    edge:['Bounty Bay',`Below the square the Hill of Difficulty goes down to Bounty Bay, the landing and the boat sheds, under the peak the islanders call ${q('point')}. Ships stand off, and the islanders go out to them in longboats.`],
    chart:['Admiralty Chart No. 1113, Pitcairn Island','Surveyed by Captain F. W. Beechey of HMS Blossom, who stayed at the island in December 1825, and published in 1829: the whole island, its landing places and its heights, and its profile from the sea.'],
    adams:['John Adams','The last of the mutineers, drawn by Richard Beechey, a midshipman of the Blossom, in 1825, and lithographed in 1829, the year Adams died. He had led the island for nearly thirty years.'],
    thursday:['Thursday October Christian',`Fletcher Christian’s son, born on the island in 1790, drawn in 1814 by John Shillibeer, a lieutenant of marines on the Briton, when he came out to the frigates in a canoe with George Young, and the call came from it: ${q('rope')}`],
    stamp:['A stamp of 1940','From Pitcairn’s first set of stamps, issued in 1940: a map of the Pacific, with the island halfway between New Zealand and South America.'],
    church:['The church','The island’s church faces the square, across from the public hall. Its door stands open.'],
    island:['The island’s story','Rosalind Amelia Young’s history of her island first: the only book here by an islander. Then Barrow’s history of 1831, from the Admiralty’s papers.'],
    bounty:['The Bounty','The voyage, the mutiny and the hunt: Bligh’s own two accounts, and the Pandora, sent to bring the mutineers home.'],
    seas:['The South Seas','Tahiti, and those who wrote about it: Cook’s journal of the Endeavour’s voyage, when Joseph Banks first saw the breadfruit, and Frederick O’Brien’s Tahiti of 1921.']
  };
  const PICTURES={
    adrift:{file:'pitcairn-adrift',title:'The Mutineers turning Lieut. Bligh adrift',credit:'Robert Dodd, 1790. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:.76,card:'mutiny'},
    chart:{file:'pitcairn-chart',title:'Admiralty Chart No. 1113, Pitcairn Island, 1829',credit:'Surveyed by F. W. Beechey, 1825; published 1829. United Kingdom Hydrographic Office. Public domain, from Wikimedia Commons.',ratio:.76,card:'chart'},
    draught:{file:'pitcairn-draught',title:'The Bounty’s sheer draught, 1787',credit:'Admiralty ship plan, 1787. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:.61,card:'mutiny'},
    thursday:{file:'pitcairn-thursday',title:'Thursday October Christian, 1814',credit:'John Shillibeer, 1814. State Library of New South Wales. Public domain, from Wikimedia Commons.',ratio:1.25,card:'thursday'},
    adams:{file:'pitcairn-adams',title:'John Adams',credit:'Lithograph by J. A. Vinter after Richard Beechey, 1829. British Museum. Public domain, from Wikimedia Commons.',ratio:1.3,card:'adams'},
    stamp:{file:'pitcairn-stamp-3',title:'A Pitcairn stamp of 1940',credit:'Pitcairn Islands threepenny stamp, 1940. Public domain, from Wikimedia Commons.',ratio:.67,card:'stamp'},
    house:{file:'pitcairn-house',title:'John Adams’s house and grave, 12 August 1849',credit:'Edward Gennys Fanshawe, 1849. Public domain, from Wikimedia Commons.',ratio:.85,card:'landing'},
    bay:{file:'pitcairn-bay',title:'Bounty Bay',credit:'From Lady Belcher, The Mutineers of the Bounty, 1870. Public domain, from Wikimedia Commons.',ratio:.63,card:'edge'}
  };
  const FOUND_KEY='athenaeum-pitcairn-sail';

  window.createPitcairnIsland=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,openCard=null,figure=null,camera=null,ambient=null,low=()=>false,isReducedMotion=()=>false,loadLand,tone=null,storage=null,search='',pictures='assets/pictures/'}=options;
    const SQ={cx:9000,cz:-3000,w:16,d:12},LIFT=16.25,GATE=1.5,HALL={depth:5,w:10,h:3.4};
    const x0=SQ.cx-SQ.w/2,x1=SQ.cx+SQ.w/2,z0=SQ.cz-SQ.d/2,z1=SQ.cz+SQ.d/2,hz=z0+HALL.depth,hx0=SQ.cx-HALL.w/2,hx1=SQ.cx+HALL.w/2;
    const KEEP=25,R=24,EYE=1.72,HORIZON=.6,PANO=24;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](sailho|sail-ho)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,sail=null,ringing=null,ledge=null,ledgeBook=null,craft=null,pending=[],outside=null,landed=false,chartBoard=null;
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'pitcairn-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{if(craft){const n=chance(text.length*37+5);c.fillStyle='#2f3b38';c.fillRect(0,0,W,H);for(let i=0;i<150;i++){c.fillStyle=n()>.5?'rgba(14,18,16,.2)':'rgba(140,150,140,.1)';c.fillRect(n()*W-60,n()*H,60+n()*240,1+n()*1.6)}c.strokeStyle='#8c7f5e';c.lineWidth=2;c.strokeRect(9,9,W-18,H-18);
          c.fillStyle='#b9ab8a';c.textAlign='center';c.font='bold 29px Georgia';c.fillText(text,W/2,sub?47:H/2+10,W-40);if(sub){c.font='italic 21px Georgia';c.fillText(sub,W/2,81,W-40)}for(let i=0;i<70;i++){c.fillStyle='rgba(47,59,56,.5)';c.fillRect(n()*W,n()*H,3+n()*14,1)}return}
        c.fillStyle='#f2ead6';c.fillRect(0,0,W,H);c.strokeStyle='#7a4a2a';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#2a1c10';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      const face=add(own(new THREE.PlaneGeometry(w,h)),std(craft?{map,roughness:.95}:{map,emissive:0x3a3024,emissiveIntensity:.2,roughness:.9}),x,y,z,parent);if(craft)box(w+.04,h+.04,.03,std({color:0x2a2119,roughness:.95}),0,0,-.018,face);return face}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),bell:shelfBooks([],'bell',1)}}

    // ---------- the bottle on the corridor's shelf: the Bounty under sail for a steep green island ----------
    bottles?.add({key:'pitcairn',title:'Pitcairn Island',label:'PITCAIRN',author:'A ship under full sail for a small, steep island in a wide sea, with a wisp of cloud on its height.',
      island:[[.1,.035,.055],[.125,.03,.045]],land:0x3f6b3a,enter});

    // ---------- the island round it ----------
    const land=window.createPitcairnLand?.({THREE,player,camera,canvasTexture,at:{x:SQ.cx,y:-LIFT,z:SQ.cz},storage,search,showNotice,openCard,playSample,analytics,figure,low,isReducedMotion,...loadLand?{load:loadLand}:{}})||null;
    // Its pieces are made a frame each once the ground has come; then the painted view is put away and the square is open.
    function raiseLand(all=false){
      if(!land||landed||!root||pending.length||!craft)return;if(!land.ready){land.load();return}
      if(!land.begun)land.begin(root,craft);else land.next();while(all&&!land.built)land.next();if(!land.built)return;
      landed=true;outside.visible=false;for(const m of land.marks){interactables.push(m);ours.push(m)}hangChart();hangGate();
      if(sail){sail.position.set(-70,-LIFT+15,560);sail.scale.setScalar(26)}
      block(x1+2.35,SQ.cz+1.2,4.4,7.5);for(const s of [-1,1])block(SQ.cx+s*(SQ.w/4+GATE/2),z1+.2,SQ.w/2-GATE,.5);block(SQ.cx,z0-.1,HALL.w+.6,.4)}
    // The gate in the wall, opposite the hall: two posts and a board over them, read from both sides. The road runs past it.
    function hangGate(){
      const g=new THREE.Group();g.position.set(SQ.cx,0,z1+.2);root.add(g);const k=craft.kit();for(const s of [-1,1]){k.plank(s*(GATE+.02),1.32,0,.2,2.9,.2,{colour:0x8b8474,wear:.012});k.plank(s*(GATE+.02),2.8,0,.28,.07,.28,{colour:0x6d6656})}k.plank(0,2.5,0,GATE*2+.1,.12,.12,{colour:0x7d7666,wear:.01});stand(k,g,0x9ba0a8,'gate');for(const s of [-1,1])block(SQ.cx+s*(GATE+.02),z1+.2,.22,.24);
      for(const [t,sub,z,yaw] of [['TO THE ISLAND','Follow the tracks and the signposts',-.09,Math.PI],['ADAMSTOWN','The square · the public hall and its books',.09,0]]){const b=sign(g,t,sub,GATE*2-.1,.5,0,2.24,z);b.rotation.y=yaw;mark(b,{type:'pitcairn-gate',title:t==='ADAMSTOWN'?'The square at Adamstown':'The way to the rest of the island',author:t==='ADAMSTOWN'?'The hall, the church, the bell, and the bottle home.':'The road runs past this gate: right for Bounty Bay, left for the summit and the west, and straight down for John Adams’s grave.',action:'READ'})}}
    // The chart of the island by the hall: the way in to all the rest, with the places found filled in on it.
    function hangChart(){
      const I=land.data.info,H=land.data.heights,W=1024,h=Math.round(W*I.nz/I.nx),g=new THREE.Group();g.position.set(x0+1.5,0,SQ.cz-.5);g.rotation.y=1.15;root.add(g);let ctx=null;
      const draw=c=>{ctx=c;c.fillStyle='#b7a67f';c.fillRect(0,0,W,h+96);const u=W/I.nx;
        for(let j=0;j<I.nz-1;j++)for(let i=0;i<I.nx-1;i++){const k=j*I.nx+i,y=H[k]/256;if(y<0)continue;const s=Math.max(-1,Math.min(1,(H[k+1]-H[k]+H[k+I.nx]-H[k])/256*.32)),v=.86+.26*s,t=Math.min(1,y/82);c.fillStyle=`rgb(${(118+42*t)*v|0},${(122+8*t)*v|0},${(78+2*t)*v|0})`;c.fillRect(i*u,j*u,u+.7,u+.7)}
        const X=x=>(x-I.x0)/I.step*u,Z=z=>(z-I.z0)/I.step*u;c.strokeStyle='#5b3a26';c.lineWidth=2.2;c.lineJoin='round';for(const [,,pts] of I.tracks){c.beginPath();pts.forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Z(p[1])));c.stroke()}
        const found=land.found;c.textAlign='center';for(const k of land.names){const p=I.spots[k],on=found.includes(k),x=X(p[0]),y=Z(p[1]);c.fillStyle=on?'#6e1f14':'#e6d9b4';c.strokeStyle='#2c1c10';c.lineWidth=2.5;c.beginPath();c.arc(x,y,7,0,7);c.fill();c.stroke();c.font='bold 24px Georgia';const t=on?land.places[k][0]:'?',w=c.measureText(t).width/2+6;c.lineWidth=5;c.strokeStyle='rgba(205,190,150,.85)';const tx=Math.max(w,Math.min(W-w,x));c.strokeText(t,tx,y-15);c.fillStyle='#23160c';c.fillText(t,tx,y-15)}
        c.fillStyle='#6e1f14';c.beginPath();c.rect(X(0)-7,Z(0)-7,14,14);c.fill();c.fillStyle='#23160c';c.font='bold 24px Georgia';c.fillText('YOU ARE HERE',X(0),Z(0)-14);
        // North, worked out from the way the square faces.
        const a=I.turn,nx=Math.sin(a),nz=Math.cos(a);c.save();c.translate(W-80,h-90);c.strokeStyle=c.fillStyle='#2c1c10';c.lineWidth=3;c.beginPath();c.moveTo(-nx*42,-nz*42);c.lineTo(nx*42,nz*42);c.stroke();c.beginPath();c.moveTo(nx*54,nz*54);c.lineTo(nx*32-nz*10,nz*32+nx*10);c.lineTo(nx*32+nz*10,nz*32-nx*10);c.fill();c.font='bold 26px Georgia';c.fillText('N',nx*74,nz*74+9);c.restore();
        c.fillStyle='#2f3b38';c.fillRect(0,h,W,96);c.fillStyle='#c4b48e';c.font='bold 34px Georgia';c.fillText('PITCAIRN ISLAND',W/2,h+42);c.font='italic 24px Georgia';c.fillText(`${found.length} of ${land.names.length} places found · follow the signposts`,W/2,h+76)};
      const map=own(canvasTexture(draw,W,h+96)),w=2.3,H2=w*(h+96)/W,data={type:'pitcairn-chart',title:'A chart of the island',author:'The whole of Pitcairn, and the places you have found on it.',action:'LOOK'};
      const face=mark(add(own(new THREE.PlaneGeometry(w,H2)),std({map,roughness:.95,color:0xb8b8b8}),0,1.62,.04,g),data),k=craft.kit();for(const s of [-1,1])k.pole([[s*(w/2+.07),-.2,0],[s*(w/2+.07),2.5,0]],.05,{sides:7,colour:0x4b3c2c});for(const y of [1.62-H2/2-.04,1.62+H2/2+.04])k.plank(0,y,0,w+.2,.09,.06,{colour:0x54442f});k.plank(0,1.62,-.005,w+.06,H2+.04,.03,{colour:0x3b2f22});stand(k,g,0x9ba0a8,'chart-board');block(g.position.x,g.position.z,1.3,1.9);
      chartBoard={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true},face}}

    // ---------- made by hand ----------
    // With island-camp.js's tools (26 December 2026, the owner's wish, after St Helena and the Galápagos: the square was boxes, a
    // cone and flat green hills). Its colours are set well under what they look, for the library's lamplight is strong and yellow.
    const VIEW_DIM=0xa6a6a6,SHADE=[.004,.004,.004],dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)};
    const stand=(k,parent,hex,name)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);m.raycast=()=>{};if(name)m.name='pitcairn-'+name;return m};
    const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const chance=seed=>{let q=seed;return (a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647)};
    // The bank about the square, as scripts/pitcairn-view.py paints what lies beyond it: x east, n north, from the middle.
    const bankY=(x,n)=>{const d=-n,m=Math.max(n-7.5,0),e=Math.max(Math.abs(x)-13,0);return -smooth(6.6,7.4,d)*(.345*d-1.72)+.15*m*m/(m+2)-.1*e*e/(e+3)};
    const FLAT={x:13,n:7.6,s:6.75};
    function layGround(){
      const {cx,cz}=SQ,C=craft,N=C.noise,r=chance(1790);
      // The square: slabs laid by the islanders and long walked on, red earth in their joints, and grass coming in from the edges.
      const PX=60,W0=FLAT.x*2,D0=FLAT.n+FLAT.s,map=own(canvasTexture((c,W,H)=>{const n=chance(77),X=x=>(x+FLAT.x)*PX,Y=z=>(z+FLAT.n)*PX;c.fillStyle='#4a3c30';c.fillRect(0,0,W,H);
        const blot=(many,cols,R0,R1,where)=>{for(let i=0;i<many;i++){const x=n()*W,y=n()*H;if(where&&!where(x/PX-FLAT.x,y/PX-FLAT.n))continue;const R=R0+n()*(R1-R0),f=c.createRadialGradient(x,y,1,x,y,R),col=cols[Math.floor(n()*cols.length)];f.addColorStop(0,`rgba(${col},.34)`);f.addColorStop(1,`rgba(${col},0)`);c.fillStyle=f;c.fillRect(x-R,y-R,R*2,R*2)}};
        blot(260,['92,66,50','62,50,40','88,76,62'],20,110);
        const out=(x,z)=>Math.max(Math.abs(x)-7.6,-z-1.2,z-5.4);blot(1500,['74,82,44','90,94,52','62,70,38'],8,46,(x,z)=>out(x,z)>n()*1.6-.5);
        for(let i=0;i<9000;i++){const x=n()*W,y=n()*H;if(out(x/PX-FLAT.x,y/PX-FLAT.n)<n()*1.5-.4)continue;c.strokeStyle=['rgba(98,104,56,.5)','rgba(56,64,34,.55)','rgba(120,118,70,.4)'][i%3];c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+n()*6-3,y-3-n()*6);c.stroke()}
        let z=-1.15;while(z<5.75){const d=.62+n()*.34;let x=-7.7-n()*.6;while(x<7.7){const w=.7+n()*.75,v=n()*22-11,m=n()*8;if(!(Math.max(Math.abs(x+w/2)-6.6,z-4.6)>n()*1.3&&n()>.35)){const j=()=>n()*2.2;c.fillStyle=`rgb(${104+v+m},${103+v},${98+v-m*.4})`;c.beginPath();const sk=n()*7-3.5;c.moveTo(X(x)+1+j()+sk,Y(z)+1+j());c.lineTo(X(x+w)-1-j(),Y(z)+1+j());c.lineTo(X(x+w)-1-j(),Y(z+d)-1-j());c.lineTo(X(x)+1+j(),Y(z+d)-1-j());c.fill();
          c.save();c.clip();for(let i=0;i<w*d*420;i++){c.fillStyle=n()>.5?'rgba(52,44,34,.17)':'rgba(214,204,182,.13)';c.fillRect(X(x)+n()*w*PX,Y(z)+n()*d*PX,.6+n()*1.5,.6+n()*1.2)}if(n()>.72){c.strokeStyle='rgba(46,38,30,.5)';c.lineWidth=1.2;c.beginPath();const a=X(x)+n()*w*PX;c.moveTo(a,Y(z));c.lineTo(a+n()*30-15,Y(z+d*.5));c.lineTo(a+n()*50-25,Y(z+d));c.stroke()}c.restore()}x+=w}z+=d}
        blot(70,['86,74,60','132,122,104'],40,130,(x,z)=>out(x,z)<0);blot(60,['78,82,46'],6,22,(x,z)=>out(x,z)<.2);
        // The way from the hall to the gate, trodden red.
        const trod=(x,z)=>z>-1.1&&Math.abs(x)<.75+.16*Math.max(0,z)+.25*Math.sin(z*2.1)-n()*.55;blot(2600,['104,64,46','118,78,56','88,56,42'],14,44,trod);for(let i=0;i<9000;i++){const x=(n()-.5)*4.4,z=-1.1+n()*7.8;if(trod(x,z)){c.fillStyle=n()>.5?'rgba(70,42,32,.34)':'rgba(160,112,84,.26)';c.fillRect(X(x),Y(z),1+n()*2.4,1+n()*1.6)}}},W0*PX,Math.round(D0*PX)));
      map.anisotropy=8;const top=add(own(new THREE.PlaneGeometry(W0,D0)),std({map,roughness:1,color:0x868d96}),cx,0,cz+(FLAT.s-FLAT.n)/2,root);top.rotation.x=-Math.PI/2;top.name='pitcairn-ground';top.raycast=()=>{};
      // The bank, unlit as the painting is, out to where the painting takes over.
      const k=C.kit(cx,0,cz),col=[0x66704a,0x7c7a54,0x505a3a].map(h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]});k.grid(96,16,(u,v)=>{const a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a),q=Math.min(FLAT.x/Math.max(1e-6,Math.abs(s)),(c>0?FLAT.n:FLAT.s)/Math.max(1e-6,Math.abs(c)))-.06,m=q+(R-.04-q)*v,x=s*m,n=c*m;return [cx+x,bankY(x,n)+(v>.02?.07*N(x*.9,1,n*.9):-.01),cz-n]},(u,v,p)=>{const t=.5+.7*N(p[0]*.5,2,p[2]*.5)+.3*N(p[0]*3,5,p[2]*3),w=.88+.3*N(p[0]*1.6,p[1],p[2]*1.6);return [0,1,2].map(i=>(t<.5?col[2][i]+(col[0][i]-col[2][i])*t*2:col[0][i]+(col[1][i]-col[0][i])*(Math.min(1,t)*2-1))*w)},{round:true,plain:true,uv:(u,v)=>{const a=u*Math.PI*2,m=7+17*v;return [Math.sin(a)*m*.5,Math.cos(a)*m*.5]}});
      const bank=k.mesh(outside,own(new THREE.MeshBasicMaterial({map:C.sandy.map,vertexColors:true,fog:false,side:THREE.DoubleSide,color:VIEW_DIM})));bank.name='pitcairn-bank';bank.raycast=()=>{};}
    // What grows about it: fern and scrub over the bank, grass at the slabs' edges, hibiscus, bananas and coconut palms.
    function grow(r){
      const {cx,cz}=SQ,C=craft,scrub=[],grass=[],tones=[0x76867c,0x5e7068,0x828676,0x54645c],put=(list,x,n,s,y=bankY(x,n))=>list.push([cx+x,y-.05,cz-n,r(0,6.3),0,0,s,tones[Math.floor(r(0,4))]]);
      for(let i=0;i<120;i++){const a=i/120*Math.PI*2+r(-.03,.03),m=r(20.5,23.4);put(scrub,Math.sin(a)*m,Math.cos(a)*m,r(.7,1.5))}
      for(let i=0;i<150;i++){const x=r(-15,15),m=r(7.7,20);put(scrub,x,-m,r(.3,.55)*(1+.05*m)*(Math.abs(x)<7?1:1.5))}
      for(let i=0;i<44;i++){const s=i%2?1:-1;put(scrub,s*(s>0?r(13.2,19):r(9.6,19)),r(-6.4,9),r(.5,1.25))}for(let i=0;i<30;i++)put(scrub,r(-13,13),r(8,16),r(.7,1.4));
      for(let i=0;i<9;i++)put(scrub,(i%2?1:-1)*r(6.3,7.6),r(2.4,5.6),r(.45,.75),0);
      for(let i=0;i<190;i++){const side=i%4,x=side<2?(side?1:-1)*r(side?12.2:7.3,side?12.9:9.4):r(-7.8,7.8),n=side<2?r(-6.4,1.2):-r(5.55,5.85),s=r(.18,.42);if(side<2||Math.abs(x)>GATE+.2)put(grass,x,n,s,0)}
      C.many(C.bush(),scrub.filter(s=>Math.hypot(s[0]-cx,s[2]-cz)>9),outside,'pitcairn-scrub').raycast=()=>{};C.many(C.bush(),scrub.filter(s=>Math.hypot(s[0]-cx,s[2]-cz)<=9),root,'pitcairn-scrub-near').raycast=()=>{};C.many(C.tuft(),grass,root,'pitcairn-grass').raycast=()=>{};
      // Hibiscus against the hall and the wall's ends: a bush and its red flowers.
      const flower=C.kit();for(let i=0;i<5;i++){const a=i*1.257;flower.blade([0,0,0],[Math.cos(a),.55,Math.sin(a)],.085,.034,.2,0x7a1712,0xa83226,2)}flower.pole([[0,0,0],[.012,.09,.01]],.005,{sides:3,colour:0xb8923c,wobble:0});
      const hib=[],fl=[];for(const [x,n,s] of [[-5.75,1.6,1.1],[5.8,1.5,.95],[-7.3,-5.3,.9],[7.35,-5.6,.7]]){hib.push([cx+x,.02,cz-n,r(0,6),0,0,s,0x6c7e70],[cx+x,.32*s,cz-n+.05,r(0,6),0,0,s*.82,0x7a8a78]);for(let i=0;i<13;i++){const a=r(0,6.3),h=r(.25,1),w=.52*Math.sqrt(1.1-h*.7);fl.push([cx+x+Math.cos(a)*w*s,.2+h*.72*s,cz-n+Math.sin(a)*w*s,r(0,6.3),r(-.6,.6),r(-.6,.6),r(.8,1.2),[0xffffff,0xe8c8c0][i%2]])}}
      C.many(C.bush(),hib,root,'pitcairn-hibiscus').raycast=()=>{};C.many(own(flower.geometry()),fl,root,'pitcairn-flowers').raycast=()=>{};
      // Bananas behind the bell: long leaves, torn by the wind.
      const leaf=C.kit();leaf.grid(8,14,(u,v)=>{const w=.2*Math.pow(Math.sin(Math.PI*(.04+.93*v)),.6)*(u*2-1),y=1.35*v-1.05*v*v;return [1.7*v,y+.35*Math.abs(w)-(Math.floor(v*14+u)%4===0?.05*Math.abs(u*2-1):0),w]},(u,v)=>{const m=Math.abs(u*2-1),t=.75+.25*Math.sin(v*58);return m<.1?[.13,.16,.05]:[.045*t,.088*t,.024*t]},{plain:true});const stalks=C.kit(cx-9.6,0,cz-.4),leaves=[];
      for(const [x,n,h] of [[-9.6,.4,1.9],[-10.5,-1.2,2.3],[-9.9,-2.4,1.7]]){stalks.pole([[cx+x,-.1,cz-n],[cx+x+.05,h*.6,cz-n],[cx+x+.02,h,cz-n]],v=>.11*(1-.45*v),{sides:9,colour:(u,v)=>v*9%1<.14?[.05,.035,.02]:[.075,.08,.035]});for(let i=0;i<9;i++)leaves.push([cx+x,h-.06,cz-n,i*2.4+r(-.2,.2),r(-.1,.55),r(-.2,.2),r(.8,1.1),[0xffffff,0xd8dcb8,0xc0b080][i%5>3?2:i%2]])}stand(stalks,root,0xffffff,'stalks');C.many(own(leaf.geometry()),leaves,root,'pitcairn-bananas').raycast=()=>{};
      // Coconut palms, three in the square's corners and others down the bank.
      const trunks=C.kit(cx,0,cz),crowns=[];for(const [x,z,h,lean,dir] of [[x0+.6,z1-.6,6.4,1.5,2.5],[x1-.6,z1-.4,5.9,1.2,.7],[x0+.4,cz-1,6.8,1.3,3.5]])crowns.push(...C.palm(trunks,x,z,{height:h,lean,dir}));stand(trunks,root,0x868a90,'palms');
      const far=C.kit(cx,0,cz),beyond=[];for(const [x,n,h] of [[-14,-10,6.5],[14.5,3.5,7],[-15,9,7.4],[-4,13,7.2],[9,12,6.6]]){const y=bankY(x,n);const list=C.palm(far,cx+x,cz-n,{height:h,lean:1.3,dir:x+n});for(const f of list)f[1]+=y;beyond.push(...list)}
      // (the further trunks stand at the bank's height)
      const t=stand(far,outside,0x868a90,'palms-far'),p=t.geometry.attributes.position;for(let i=0;i<p.count;i++){let best=0,q=1e9;for(const [x,n] of [[-14,-10],[14.5,3.5],[-15,9],[-4,13],[9,12]]){const d=Math.hypot(p.getX(i)-x,p.getZ(i)+n);if(d<q){q=d;best=bankY(x,n)}}p.setY(i,p.getY(i)+best)}t.geometry.computeBoundingSphere();
      for(const [list,where,name] of [[crowns,root,'pitcairn-fronds'],[beyond,outside,'pitcairn-fronds-far']])C.many(C.frond(),list.map(f=>{f[7]=[0x6e7c78,0x5e6e68,0x747868][Math.floor(r(0,3))];return f}),where,name).raycast=()=>{};
      C.shade([[x0+.6,z1-.6,.55,.55,1],[x1-.6,z1-.4,.55,.55,1],[x0+.4,cz-1,.55,.55,1],...[-1,1].map(s=>[cx+s*(SQ.w/4+GATE/2),z1+.1,SQ.w/4-GATE/2,.35,.9]),...hib.filter((h,i)=>i%2===0).map(h=>[h[0],h[2],.75*h[6],.7*h[6],1])],root,.012,SHADE)}
    
    // The wall along the edge, laid dry of the island's black stone.
    function layWall(){
      const {cx,w}=SQ,r=chance(1814),k=craft.kit();k.stone(0,0,0,1,{squash:1,detail:1,jag:.5,colour:0x44464a});const g=own(k.geometry()),laid=[];
      for(let c=0;c<3;c++)for(let t=-w/2+.1+r(0,.2);t<w/2;t+=r(.3,.44))for(const o of [-.09,.1])laid.push([t,.1+c*.2,o+r(-.02,.02),r(.19,.25),r(.115,.14),r(.15,.19)]);for(let t=-w/2+.2;t<w/2;t+=r(.42,.56))laid.push([t,.66+r(-.012,.012),0,r(.25,.31),.075,.24]);
      const mat=dim(craft.many(g,[[0,0,0]],new THREE.Group(),'').material,0xa2a8b2),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
      // The gate opposite the hall; until the island is here to be walked, its stones are still in it.
      const lay=(laid,name,parent)=>{const m=new THREE.InstancedMesh(g,mat,laid.length);laid.forEach(([x,y,z,a,b,d],i)=>{e.set(Math.floor(r(0,2))*Math.PI+r(-.1,.1),Math.floor(r(0,2))*Math.PI+r(-.16,.16),r(-.07,.07));M.compose(p.set(x,y-.35,z),q.setFromEuler(e),s.set(a,b,d));m.setMatrixAt(i,M);m.setColorAt(i,c.set([0xffffff,0xd6cfc6,0xb9b6b4,0xe6dccb,0xa8a39a][Math.floor(r(0,5))]))});
        m.position.set(cx,.35,z1+.2);m.name=name;parent.add(m);return m};
      lay(laid.filter(s=>Math.abs(s[0])<GATE),'pitcairn-wall-gap',outside).raycast=()=>{};return lay(laid.filter(s=>Math.abs(s[0])>=GATE),'pitcairn-wall',root)}
    // Sheets of corrugated iron, painted red once and rusting: over x from a to b, from (y0, z0) at the eaves to (y1, z1).
    function iron(k,a,b,y0,za,y1,zb){const n=Math.round((b-a)/.036);k.grid(n,6,(u,v)=>{const x=a+(b-a)*u,y=y0+(y1-y0)*v+.016*Math.sin(x*Math.PI*2/.145)+(Math.floor(v*2.01)%2?.006:0),z=za+(zb-za)*v;return [x,y,z]},(u,v,p)=>{const x=a+(b-a)*u,t=craft.noise(x*1.7,v*1.6,za)*.6+craft.noise(x*7,v*2.2,za)*.4,sheet=.9+.16*craft.noise(Math.floor(x/.82)*3.3,1,za),w=(.82+.18*Math.sin(x*Math.PI*2/.145))*sheet,q=smooth(-.05,.5,t+.22*(1-v));return [.17,.052,.034].map((c,i)=>(c+([.125,.066,.04][i]-c)*q)*w)},{uv:(u,v)=>[v*2,u*9]})}
    // A boarded gable: across along `o`, its foot at y0, `half` wide there and `rise` high, every board cut to the slope. `hole`: [y, radius].
    function gable(k,at,y0,half,rise,colours,hole=null){const n=Math.ceil(rise/.2),t=i=>half*Math.max(0,1-i*.2/rise);for(let i=0;i<n;i++){const y=y0+i*.2,top=Math.min(y+.2,y0+rise),c=colours[(i*2)%colours.length],col=(u,v)=>{const q=new THREE.Color(c),w=v<.1?.62:.92+.14*craft.noise(u*9+i,v*2,at(0,0,0)[0]);return [q.r*w,q.g*w,q.b*w]},cut=hole&&Math.abs(y+.1-hole[0])<hole[1]?hole[1]*.8:0;
      for(const [a,b,A,B] of cut?[[-t(i),-cut,-t(i+1),-cut],[cut,t(i),cut,t(i+1)]]:[[-t(i),t(i),-t(i+1),t(i+1)]])k.grid(8,4,(u,v)=>at(a+(b-a)*u+((A+(B-A)*u)-(a+(b-a)*u))*v,y+(top-y)*v,.022*(1-v)),col,{uv:(u,v)=>[v*.4+i*.3,u*half]})}}
    // The public hall: weatherboards without, boards within, a boarded ceiling and floor, turned posts and an iron roof.
    function raiseHall(){
      const {cx}=SQ,{h,w,depth:d}=HALL,C=craft,k=C.kit(cx,0,z0+d/2),zm=z0+d/2,P={wear:.004},WALL=[0xb9c0c6,0xb3bac0,0xbfc5ca,0xb6bdc3],DADO=[0x5d7480,0x576e7a,0x637a86],TRIM=0xc4cad0;let n=0;
      for(let i=0;i<16;i++){const y=.11+i*.212,low=y<.86,c=()=>(low?DADO[n++%3]:WALL[(n+++i)%4]);if(y>h)break;k.plank(cx,y,z0+.135,w-.3,.208,.03,{...P,colour:c()});for(const s of [-1,1])k.plank(cx+s*(w/2-.135),y,zm,.03,.208,d-.02,{...P,colour:c()})}
      for(let i=0;i<17;i++){const y=.1+i*.2;if(y>h+.04)break;for(const s of [-1,1])k.plank(cx+s*(w/2+.13),y,zm,.03,.225,d+.02,{wear:.006,roll:s*.07,colour:[0xb4bac0,0xabb1b8,0xbcc1c6][(i*2+(s>0))%3]})}
      k.plank(cx,.9,z0+.165,w-.3,.05,.035,{...P,colour:TRIM});for(const s of [-1,1])k.plank(cx+s*(w/2-.165),.9,zm,.035,.05,d-.05,{...P,colour:TRIM});k.plank(cx,.09,z0+.165,w-.3,.18,.03,{...P,colour:0x45565f});for(const s of [-1,1]){k.plank(cx+s*(w/2-.165),.09,zm,.03,.18,d-.05,{...P,colour:0x45565f});k.plank(cx+s*(w/2),h/2,z0+d+.01,.33,h,.05,{...P,colour:TRIM})}
      for(let i=0;i<24;i++)k.plank(cx,h-.012,z0+.1+(i+.5)*(d-.02)/24,w-.28,.024,(d-.02)/24-.006,{wear:.002,colour:[0xc6ccd4,0xbec5cd,0xcbd1d8][(i*2)%3]});k.plank(cx,h-.06,z0+.17,w-.3,.09,.08,{...P,colour:TRIM});for(const s of [-1,1])k.plank(cx+s*(w/2-.18),h-.06,zm,.08,.09,d-.1,{...P,colour:TRIM});
      for(let i=0;i<27;i++){const j=cx-3+((i*31)%11)*.6,z=z0+.12+(i+.5)*(d-.02)/27;for(const [a,b] of [[cx-w/2+.13,j],[j,cx+w/2-.13]])k.plank((a+b)/2,-.012+(i%3)*.0015,z,b-a-.008,.05,(d-.02)/27-.008,{wear:.004,colour:[0x5b4a38,0x524232,0x64523f,0x4d3e30][(i*3+(a===j))%4]})}k.plank(cx,-.02,z0+d+.12,w+.1,.07,.16,{colour:0x54463a});
      for(const [x,y,z,a,b,c] of [[cx,h/2,z0+.11,w-.1,h,.02],[cx-w/2+.1,h/2,zm,.02,h,d],[cx+w/2-.1,h/2,zm,.02,h,d]])k.plank(x,y,z,a,b,c,{wear:0,colour:0x4a5054});k.plank(cx,h+.012,zm,w,.02,d,{wear:0,colour:0x4a5054});k.plank(cx,-.05,zm,w,.02,d,{wear:0,colour:0x1c1713});
      stand(k,root,0x9ba0a8,'hall')}
    function roofHall(){
      const {cx}=SQ,{h,w,depth:d}=HALL,C=craft,k=C.kit(cx,h,z0+d/2),zm=z0+d/2,P={wear:.004},TRIM=0xc4cad0;let n=0;
      // The posts: square, chamfered to eight sides between a foot and a cap, with sawn brackets under the beam.
      for(const x of [hx0+.15,cx-1.7,cx+1.7,hx1-.15]){k.plank(x,.17,hz,.2,.34,.2,{...P,colour:TRIM});k.lathe(x,0,hz,[[.085,.34],[.095,.36],[.082,.4],[.075,1.4],[.075,h-.62],[.09,h-.58],[.09,h-.54]],TRIM,{sides:8,plain:true});k.plank(x,h-.4,hz,.2,.32,.2,{...P,colour:TRIM});
        for(const s of [-1,1])if(x+s*.5>hx0&&x+s*.5<hx1)k.grid(6,1,(u,v)=>{const a=u*Math.PI/2;return v?[x+s*.1,h-.24-.42*(1-u),hz]:[x+s*(.1+.42*(1-Math.cos(a)))*1,h-.66+.42*Math.sin(a),hz]},()=>[.53,.58,.62])}
      k.plank(cx,h-.13,hz,w+.1,.24,.16,{...P,colour:TRIM});k.plank(cx,h+.11,hz-.02,w+.2,.26,.1,{...P,colour:0xb0b6bc});
      // The roof, its gables boarded, and barge boards.
      const e=.62,ya=h+.07,yr=h+1.42,xa=cx-w/2-.55,xb=cx+w/2+.55;const roof=C.kit(cx,h,zm);iron(roof,xa,xb,ya,z0+d+e,yr,zm);iron(roof,xa,xb,ya,z0-e,yr,zm);roof.pole([[xa,yr+.02,zm],[cx,yr+.03,zm],[xb,yr+.02,zm]],.075,{sides:8,colour:0x4a2018,wobble:.05});
      for(const s of [-1,1]){const x=cx+s*(w/2+.12);gable(k,(o,y,out)=>[x+s*out,y,zm+o],h,d/2+.3,1.44,[0xb4bac0,0xabb1b8,0xbcc1c6]);for(const f of [-1,1]){const L=Math.hypot(d/2+e,yr-ya);k.plank(s<0?xa+.02:xb-.02,(ya+yr)/2-.02,zm+f*(d/2+e)/2,.035,.17,L,{...P,pitch:f*Math.atan2(yr-ya,d/2+e),colour:TRIM})}}
      k.plank(cx,ya-.03,z0+d+e-.05,xb-xa,.13,.03,{...P,colour:TRIM});for(let i=0;i<12;i++)k.plank(xa+.4+i*(xb-xa-.8)/11,ya+.5*e*(yr-ya)/(d/2+e)-.075,z0+d+e/2,.05,.09,e+.04,{colour:0xa2a8ae,pitch:Math.atan2(yr-ya,d/2+e)});
      stand(k,root,0x9ba0a8,'posts');stand(roof,root,0xa8a4a4,'roof');
      C.shade([[cx,z0+.55,w/2-.4,.55,1],[hx0+.4,zm,.45,2.1,.9],[hx1-.4,zm,.45,2.1,.9],[cx-.3,z0+2.95,1.5,.6,1.1],[cx-.3,z0+2.1,1.25,.28,.8],[cx-.3,z0+3.8,1.25,.28,.8]],root,.02,SHADE);C.shade([[cx,hz+.35,w/2+.5,.8,.8]],root,.014,SHADE);
      // On the walls and under the shelves: baskets and a cask, a coil, two steering oars, and a carved fish, which the islanders make to sell.
      const t=C.kit(cx,0,zm);C.creel(t,hx0+.42,.02,z0+1.5,.95);C.creel(t,hx0+.4,.02,z0+2.1,.75);C.cask(t,hx0+.42,.02,z0+3.2,.55);C.coil(t,hx1-.45,.02,z0+1.7,.2,7,.022);C.cask(t,hx1-.42,.02,z0+3.05,.55);C.creel(t,hx1-.42,.02,z0+2.4,.85);C.coil(t,cx-2.6,.02,z0+.45,.19,6,.02);
      C.oar(t,[cx+.45,.05,z0+.42],[cx+.62,2.05,z0+.23]);C.oar(t,[cx+.7,.05,z0+.44],[cx+.72,1.95,z0+.23]);stand(t,root,0x8e929a,'stores');
      const f=C.kit(cx-.55,1.62,z0+.24);f.grid(16,12,(u,v)=>{const a=u*Math.PI*2,b=Math.pow(Math.sin(Math.PI*Math.min(1,v*1.04)),.7);return [cx-.55+(v-.5)*.62,1.62+Math.sin(a)*.085*b,z0+.24+Math.cos(a)*.038*b]},(u,v,p)=>{const s=Math.sin(v*70)*Math.sin(u*44)>.3?.72:1;return [.075*s,.046*s,.03*s]},{round:true});for(const [a,b,c] of [[[.27,0],[.42,.13],[.35,0]],[[.27,0],[.42,-.12],[.35,0]],[[-.05,.07],[.12,.19],[.14,.06]],[[-.08,-.06],[.05,-.16],[.06,-.07]]])f.grid(1,1,(u,v)=>{const q=v?(u?c:b):(u?c:a);return [cx-.55+q[0],1.62+q[1],z0+.24]},()=>[.06,.038,.025]);stand(f,root,0xffffff,'fish')}
    // A shelf against a wall: boards with a lip between two uprights. (x, z) is the wall's face.
    function shelfCase(x,z,yaw,length){
      const k=craft.kit(x,0,z),c=Math.cos(yaw),s=Math.sin(yaw),put=(a,y,o,la,hh,lo,colour,wear=.005)=>k.plank(x+a*c+o*s,y,z-a*s+o*c,la,hh,lo,{yaw,colour,wear});
      for(const e of [-1,1]){put(e*length/2,.64,.2,.05,1.28,.32,0x4a3626,.006);put(e*length/2,1.3,.2,.075,.035,.36,0x5b4430)}put(0,.786,.21,length,.038,.35,0x5f4833);put(0,.822,.385,length,.05,.02,0x4a3626);put(0,.5,.06,length,.09,.03,0x4a3626);put(0,.68,.35,length,.12,.022,0x523d2b);stand(k,root,0x9da3ad,'shelf')}
    function craftTable(g){
      const k=craft.kit(),T=[0x64503a,0x5a4732,0x6d5842];for(let i=0;i<5;i++)k.plank(0,.768,-.36+i*.18,2.6,.044,.174,{colour:T[(i*2)%3],wear:.005});for(const x of [-1.27,1.27])k.plank(x,.767,0,.06,.05,.9,{colour:0x4d3b2a,wear:.005});
      for(const x of [-.98,.98]){k.plank(x,.69,0,.1,.1,.78,{colour:0x4d3b2a});k.plank(x,.05,0,.1,.09,.8,{colour:0x4d3b2a});for(const z of [-.17,.17])k.lathe(x,.09,z,[[.045,0],[.05,.04],[.034,.08],[.045,.2],[.05,.32],[.036,.44],[.046,.5],[.046,.56]],0x54402c,{sides:10,plain:true})}k.plank(0,.3,0,1.96,.1,.045,{colour:0x4d3b2a});stand(k,g,0x9da3ad,'table')}
    function craftBench(g){const k=craft.kit(0,.45,0);for(const z of [-.088,.088])k.plank(0,.45,z,2.4,.045,.17,{colour:z<0?0x5f4b36:0x685340,wear:.006});for(const x of [-.95,.95]){k.plank(x,.215,0,.05,.43,.29,{colour:0x4d3b2a,wear:.006});k.plank(x,.4,0,.09,.05,.32,{colour:0x4d3b2a})}k.plank(0,.36,0,1.9,.08,.035,{colour:0x4d3b2a});const m=stand(k,g,0x9da3ad,'bench');delete m.raycast;return m}
    // The church: a white boarded front with its two doors folded back, a gable with a round window, and an iron roof.
    function raiseChurch(g,data,bibleData){
      const C=craft,k=C.kit(0,1.7,0),P={wear:.005},WH=[0xb9c1c9,0xb0b8c0,0xc2c9d0],T=0xcdd3d9,h=3.4,half=3.72,rise=2.15;
      for(let i=0;i<17;i++){const y=.1+i*.2,c=WH[(i*2)%3];if(y<2.46)for(const s of [-1,1])k.plank(-.16,y,s*(half+1.5)/2,.035,.225,half-1.5,{...P,roll:-.07,colour:c});else k.plank(-.16,y,0,.035,.225,half*2,{...P,roll:-.07,colour:c})}
      gable(k,(o,y,out)=>[-.17-out,y,o],h,half+.12,rise+.06,WH,[4.4,.4]);k.grid(20,1,(u,v)=>{const a=u*Math.PI*2,q=v?.62:.36;return [-.165,4.4+Math.sin(a)*q,Math.cos(a)*q]},()=>[.44,.48,.52],{round:true});
      for(const s of [-1,1]){k.plank(-.2,h/2,s*half,.13,h+.1,.17,{...P,colour:T});k.plank(-.19,1.22,s*1.56,.1,2.44,.15,{...P,colour:T});k.plank(0,1.24,s*1.51,.3,2.5,.03,{...P,colour:0xa9afb6});const L=Math.hypot(half+.35,rise+.2);k.plank(-.42,h+rise/2-.02,s*(half+.35)/2,.04,.2,L,{...P,pitch:s*Math.atan2(rise+.2,half+.35),colour:T})}
      k.plank(-.2,2.53,0,.12,.17,3.3,{...P,colour:T});k.plank(-.24,2.63,0,.2,.04,3.44,{...P,colour:T});k.plank(-.02,.02,0,.5,.07,3.0,{colour:0x55504a});
      // The doors, four panels each, back against the wall.
      for(const s of [-1,1]){const z=s*2.34;k.plank(-.235,1.2,z,.045,2.36,1.36,{...P,colour:0x44564f});for(const [y,hh] of [[.62,.82],[1.72,1.0]])for(const e of [-.33,.33]){k.plank(-.265,y,z+e,.02,hh,.5,{...P,colour:0x3a4a44});k.plank(-.273,y,z+e,.02,hh-.14,.36,{...P,colour:0x4a5d55})}for(const y of [.35,2.05])k.plank(-.27,y,z-s*.6,.015,.05,.2,{colour:0x2a2826});k.stone(-.29,1.15,z+s*.6,.03,{detail:1,colour:0x6b5730})}
      // The round window, with its glazing bars.
      k.pole(Array.from({length:21},(_,i)=>[-.2,4.4+Math.sin(i/20*Math.PI*2)*.37,Math.cos(i/20*Math.PI*2)*.37]),.05,{sides:6,colour:T,wobble:0});k.grid(20,1,(u,v)=>[-.15,4.4+Math.sin(u*Math.PI*2)*.36*v,Math.cos(u*Math.PI*2)*.36*v],(u,v)=>[.02+.02*v,.024+.022*v,.03+.026*v],{round:true});for(const a of [0,Math.PI/2,Math.PI/4,-Math.PI/4])k.pole([[-.175,4.4-Math.sin(a)*.35,-Math.cos(a)*.35],[-.175,4.4+Math.sin(a)*.35,Math.cos(a)*.35]],.014,{sides:4,colour:T,wobble:0});
      // Within: dark boards, a floor, four pews, the far window with the dawn in it.
      for(let i=0;i<9;i++){const y=.19+i*.38;for(const s of [-1,1])k.plank(2,y,s*3.5,4,.37,.03,{...P,colour:[0x37302a,0x322c27][i%2]});k.plank(3.95,y,0,.03,.37,7,{...P,colour:[0x3a332c,0x342e28][i%2]})}for(let i=0;i<18;i++)k.plank(2,3.36,-3.4+i*.4,4,.03,.39,{...P,colour:[0x3d362f,0x38312b][i%2]});for(let i=0;i<20;i++)k.plank(2,-.01,-3.42+i*.36,4.1,.05,.35,{...P,colour:[0x3b3026,0x352b22,0x41352a][i%3]});
      for(const x of [2.05,3.05])for(const s of [-1,1]){const z=s*2.05;k.plank(x,.45,z,.36,.04,2.1,{...P,colour:0x3f2f22});k.plank(x+.2,.78,z,.035,.5,2.1,{...P,roll:-.12,colour:0x45342a});for(const e of [-1,1])k.plank(x+.05,.46,z+e*1.05,.44,.92,.05,{...P,colour:0x38291e})}
      for(const [x,y,z,a,b,c] of [[2,1.7,-3.53,4.1,3.5,.02],[2,1.7,3.53,4.1,3.5,.02],[3.98,1.7,0,.02,3.5,7.1],[2,3.385,0,4.1,.02,7.1],[2,-.045,0,4.1,.02,7.1]])k.plank(x,y,z,a,b,c,{wear:0,colour:0x1c1713});const parts=[stand(k,g,0xa9adb3,'church')];
      const r2=C.kit(1.8,h,0);for(const s of [-1,1])r2.grid(130,6,(u,v)=>[-.48+4.75*u,h-.17+(rise+.24)*v+.016*Math.sin((-.48+4.75*u)*Math.PI*2/.145),s*(half+.42)*(1-v)],(u,v,p)=>{const w=.82+.18*Math.sin(p[0]*Math.PI*2/.145),q=smooth(-.05,.5,C.noise(p[0]*1.9,v*1.6,s*4)*.6+C.noise(p[0]*7,v*2,s)*.4+.2*(1-v));return [.17,.052,.034].map((c,i)=>(c+([.125,.066,.04][i]-c)*q)*w)},{uv:(u,v)=>[v*2,u*9]});r2.pole([[-.52,h+rise+.09,0],[4.3,h+rise+.09,0]],.07,{sides:8,colour:0x4a2018,wobble:.05});parts.push(stand(r2,g,0xa8a4a4,'church-roof'));
      const pane=own(canvasTexture((c,W,H)=>{const a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,'#8d93a4');a.addColorStop(.7,'#d9b58c');a.addColorStop(1,'#c99c74');c.fillStyle=a;c.fillRect(0,0,W,H);c.fillStyle='#2a231d';for(const x of [0,W/3-2,W*2/3-2,W-5])c.fillRect(x,0,6,H);for(let i=0;i<=4;i++)c.fillRect(0,i*H/4-3,W,6)},128,192));for(const z of [-2.05,2.05]){const w=add(own(new THREE.PlaneGeometry(.8,1.2)),own(new THREE.MeshBasicMaterial({map:pane,color:0x9a9a9a,fog:false})),3.92,1.95,z,g);w.rotation.y=-Math.PI/2;w.raycast=()=>{}}
      // The Bible, open on a stand by the door, under glass.
      const t=new THREE.Group();t.position.set(.75,0,0);g.add(t);const b=C.kit();b.plank(0,.79,0,.74,.045,.94,{...P,colour:0x3f2a1d});b.plank(0,.7,0,.62,.13,.82,{...P,colour:0x382419});for(const x of [-.27,.27])for(const z of [-.36,.36])b.lathe(x,0,z,[[.02,0],[.036,.03],[.022,.09],[.034,.3],[.04,.5],[.03,.6],[.04,.64]],0x3f2a1d,{sides:9,plain:true});b.plank(0,.822,0,.4,.018,.56,{...P,colour:0x1e1511});stand(b,t,0xa8abb0,'bible-stand');
      const print=own(canvasTexture((c,W,H)=>{const n=chance(39);c.fillStyle='#b5a684';c.fillRect(0,0,W,H);for(let i=0;i<60;i++){const x=n()*W,y=n()*H,R=10+n()*70,f=c.createRadialGradient(x,y,1,x,y,R);f.addColorStop(0,'rgba(112,80,44,.13)');f.addColorStop(1,'rgba(112,80,44,0)');c.fillStyle=f;c.fillRect(x-R,y-R,R*2,R*2)}const g2=c.createLinearGradient(W*.44,0,W*.56,0);g2.addColorStop(0,'rgba(50,34,18,0)');g2.addColorStop(.5,'rgba(50,34,18,.6)');g2.addColorStop(1,'rgba(50,34,18,0)');c.fillStyle=g2;c.fillRect(0,0,W,H);
        for(let p=0;p<2;p++)for(let q=0;q<2;q++){const x=W*(p*.5+.045+q*.215),w=W*.195;for(let y=44;y<H-24;y+=8.6){let a=x;const end=x+w*(n()>.9?.5:1);while(a<end){const l=Math.min(end-a,4+n()*15);c.fillStyle=`rgba(40,28,18,${.55+n()*.3})`;c.fillRect(a,y,l,2.6);a+=l+3.4}}}c.fillStyle='#33241a';c.font='bold 17px Georgia';c.textAlign='center';c.fillText('THE HOLY BIBLE',W*.25,26);c.fillText('THE HOLY BIBLE',W*.75,26)},768,560));
      const pg=C.kit(0,.86,0);pg.grid(24,2,(u,v)=>{const a=Math.abs(u*2-1),y=.834+.045*Math.sin(Math.PI*Math.min(1,a*1.02)*.94+.1)*(1-a*.35);return [-.18+.36*v,y,(.5-u)*.52*-1]},()=>[1,1,1],{uv:(u,v)=>[u,v]});const bible=pg.mesh(t,std({map:print,vertexColors:true,roughness:.95,color:0xb0aca4,side:THREE.DoubleSide}));bible.name='pitcairn-bible';
      const glass=box(.64,.24,.84,std({color:0xc4d2cc,transparent:true,opacity:.09,roughness:.08,depthWrite:false}),0,.935,0,t),edge=C.kit();for(const x of [-.32,.32])for(const z of [-.42,.42])edge.pole([[x,.815,z],[x,1.055,z]],.007,{sides:4,colour:0x6f5729,wobble:0});for(const s of [-1,1]){edge.pole([[-.32,1.055,s*.42],[.32,1.055,s*.42]],.007,{sides:4,colour:0x6f5729,wobble:0});edge.pole([[s*.32,1.055,-.42],[s*.32,1.055,.42]],.007,{sides:4,colour:0x6f5729,wobble:0})}stand(edge,t,0xffffff);
      for(const part of [bible,glass])mark(part,bibleData);for(const part of parts){delete part.raycast;mark(part,data)}C.shade([[-.5,0,.55,half,.9]],g,.013,SHADE);C.shade([[.75,0,.55,.65,1]],g,.03,SHADE)}
    // The bell, cast and turned, hung from a yoke under a shingled roof on four posts.
    function craftBell(g,swing,data){
      const C=craft,k=C.kit(0,1.4,0),T=0x5a4836;for(const x of [-.6,.6])for(const z of [-.6,.6]){k.plank(x,1.36,z,.13,2.76,.13,{colour:T,wear:.012});k.plank(x,.06,z,.24,.12,.24,{colour:0x55504a,wear:.012})}for(const z of [-.6,.6]){k.plank(0,2.7,z,1.56,.12,.12,{colour:T});for(const s of [-1,1])k.pole([[s*.56,2.1,z],[s*.3,2.42,z],[s*.12,2.66,z]],.04,{sides:5,colour:0x54432f})}for(const x of [-.6,.6])k.plank(x,2.72,0,.11,.11,1.3,{colour:T});k.plank(0,2.52,0,1.3,.13,.13,{colour:0x4c3c2c});for(const x of [-.6,.6])k.plank(x,1.0,0,.06,.08,1.1,{colour:T});
      const shingle=[0x5b5048,0x4f463f,0x675b50,0x584c42];for(const s of [-1,1])for(let c=0;c<6;c++)for(let i=0;i<11;i++){const o=.98-c*.17;k.plank(-.93+i*.186+(c%2)*.05,2.86+(.98-o)*.62,s*(o-.09),.176,.022,.27,{pitch:s*.52,wear:.004,colour:shingle[(i*7+c*3+(s>0))%4]})}k.pole([[-1,3.44,0],[1,3.44,0]],.045,{sides:6,colour:0x4f463f});for(const x of [-.72,.72])gable(k,(o,y,out)=>[x+Math.sign(x)*out,y,o],2.78,.92,.6,[0x9aa0a6,0x92989e]);
      stand(k,g,0x9ea2aa,'bell-frame');const b=C.kit(),bronze=(u,v,p)=>{const t=smooth(.0,.6,C.noise(p[0]*9,p[1]*5,p[2]*9)+.25);return [.062+(.026-.062)*t,.044+(.042-.044)*t,.022+(.034-.022)*t]};
      b.lathe(0,-.44,0,[[.262,0],[.272,.012],[.262,.04],[.225,.09],[.19,.17],[.168,.27],[.158,.33],[.14,.37],[.08,.395],[0,.4]],bronze,{sides:30,plain:true});b.lathe(0,-.44,0,[[.25,.004],[.2,.09],[.165,.2],[.15,.33],[0,.36]],()=>[.014,.012,.01],{sides:24,plain:true});for(const [y,r] of [[-.345,.224],[-.33,.216],[-.15,.166],[-.135,.164]])b.lathe(0,y,0,[[r-.006,0],[r+.007,.005],[r-.006,.011]],bronze,{sides:30,plain:true});
      b.pole([[-.06,-.05,0],[-.05,.03,0],[.05,.03,0],[.06,-.05,0]],.018,{sides:6,colour:0x4a3a20,wobble:0});b.pole([[0,-.1,0],[.01,-.4,.01]],.012,{sides:5,colour:0x2c2a28});b.stone(.01,-.44,.01,.045,{detail:1,squash:1.2,colour:0x2c2a28});const bell=stand(b,swing,0xffffff,'bell');
      const o=C.kit(.08,-.95,0);o.pole([[.02,-.42,0],[.05,-.7,.01],[.08,-1.1,0],[.07,-1.62,0]],.013,{sides:6,colour:0x8f8058,wobble:.2});o.stone(.07,-1.66,0,.035,{detail:1,colour:0x8f8058});o.pole([[.07,-1.68,0],[.075,-1.8,.01]],v=>.02+.02*v,{sides:7,colour:0x9b8b61,wobble:.3});const rope=stand(o,swing,0xa8aab0,'rope');for(const part of [bell,rope]){delete part.raycast;mark(part,data)}
      const l=C.kit();l.plank(0,-.002,0,1.16,.045,.28,{colour:0x64503a,wear:.006});for(const s of [-1,1])l.pole([[s*.45,-.03,.09],[s*.45,-.18,.05]],.022,{sides:5,colour:T});stand(l,ledge,0x9da3ad);C.shade([[0,0,.95,.95,.9]],g,.012,SHADE)}
    // The anchor: a long iron shank with its ring, two arms and their palms, laid across dressed stones; sea-eaten all over.
    function craftAnchor(g,data){
      const C=craft,s=C.kit(0,.25,0),r=chance(57);for(let c=0;c<2;c++)for(let i=0;i<4;i++)for(const z of [-.19,.19])s.plank(-.63+i*.42+(c?.05:0),.13+c*.24,z,.4,.225,.36,{colour:[0x585a5c,0x4e5052,0x626466][Math.floor(r(0,3))],wear:.014});s.plank(0,.505,0,1.76,.05,.82,{colour:0x5a5c5e,wear:.012});const plinth=stand(s,g,0xa4a6aa,'plinth');plinth.material=dim(C.sandy,0x9298a2);plinth.material.side=THREE.DoubleSide;
      const k=C.kit(0,.66,0),I=(u,v,p)=>{const t=.5+.5*C.noise(p[0]*7,p[1]*9,p[2]*7);return [.026+.024*t,.025+.011*t,.026+.006*t]},O={colour:I,wobble:.16};k.pole([[-1.0,.64,0],[-.3,.63,0],[.5,.62,0],[.98,.61,0]],v=>.052+.03*v,{...O,sides:8});
      k.pole(Array.from({length:15},(_,i)=>{const a=-1.15+2.3*i/14;return [.32+Math.cos(a)*.68,.61+.03*Math.cos(a*2),Math.sin(a)*.66]}),v=>.066-.034*Math.abs(v*2-1),{...O,sides:8});for(const e of [-1,1])k.grid(6,4,(u,v)=>{const a=e*1.1,c=[.32+Math.cos(a)*.68,Math.sin(a)*.66],q=(v-.5)*.34,w=.15*(1-Math.abs(v-.42)*1.25)*(u*2-1);return [c[0]-.05+q*-.45,.61+w,c[1]+q*e*.9+.02*Math.abs(u*2-1)]},I);
      k.pole([[-.8,.64,-.62],[-.8,.645,0],[-.8,.64,.62]],v=>.045-.02*Math.abs(v*2-1),{...O,sides:7});for(const z of [-.62,.62])k.stone(-.8,.64,z,.05,{detail:1,colour:0x3a2c24});k.pole(Array.from({length:17},(_,i)=>{const a=i/16*Math.PI*2;return [-1.13+Math.cos(a)*.13,.64+Math.sin(a)*.1,Math.sin(a)*.09]}),.02,{...O,sides:6});const iron_=stand(k,g,0xffffff,'anchor');
      for(const part of [plinth,iron_]){delete part.raycast;mark(part,data)}C.shade([[0,0,1.05,.62,1.1]],g,.012,SHADE);C.shade([[.1,0,.9,.45,.8]],g,.535,SHADE)}
    // The painted view, on a ring round the square, and a dome over it; and the frigate that comes up when the bell is rung.
    function paintedView(){
      const {cx,cz}=SQ,g=new THREE.Group(),far=new THREE.Group();for(const [o,p] of [[g,outside],[far,root]]){o.position.set(cx,0,cz);p.add(o)}
      const dawn=own(canvasTexture((c,W,H)=>{const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#50627e');s.addColorStop(.4,'#9698a0');s.addColorStop(HORIZON-.005,'#c4ac98');s.addColorStop(HORIZON+.005,'#6c7a86');s.addColorStop(.8,'#3c4a40');s.addColorStop(1,'#4a4e30');c.fillStyle=s;c.fillRect(0,0,W,H)},16,512)),air=own(new THREE.MeshBasicMaterial({map:dawn,side:THREE.BackSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,g);ring.name='pitcairn-view';ring.raycast=()=>{};
      // The picture runs north, east, south, west; the ring is seen from inside, so it is laid on turned about.
      try{new THREE.TextureLoader().load(`${pictures}pitcairn-view.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.repeat.x=-1;texture.anisotropy=8;own(texture);air.map=texture;air.needsUpdate=true})}catch(e){}
      const high=own(canvasTexture((c,W,H)=>{const a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,'#40506c');a.addColorStop(1,'#50627e');c.fillStyle=a;c.fillRect(0,0,W,H)},64,64)),dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:high,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const t=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);const X=x=>W*(.5+x/50),Y=y=>H*(.97-y/46),L=(a,b,w,col)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(X(a[0]),Y(a[1]));c.lineTo(X(b[0]),Y(b[1]));c.stroke()},DK='#2f2928';
        c.fillStyle=DK;c.beginPath();[[-17,6],[-16,0],[15,0],[17.5,6.4],[6,5],[-8,5]].forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));c.fill();c.fillStyle='#a89f8c';c.beginPath();[[-16.8,4.4],[-16.6,2.9],[16,2.9],[16.8,4.6],[0,3.9]].forEach((p,i)=>c[i?'lineTo':'moveTo'](X(p[0]),Y(p[1])));c.fill();c.fillStyle=DK;for(let i=0;i<13;i++)c.fillRect(X(-15+i*2.35),Y(3.8),W*.02,H*.013);
        L([16,6],[25,10],3,DK);for(const [m,h] of [[-10.5,33],[1,42],[11,37]]){L([m,4],[m-.4,h],2.6,DK);let y=6;for(const [f,w] of [[.31,8.4],[.29,7],[.2,5.2],[.13,3.6]]){const s=(h-6)*f,a=c.createLinearGradient(X(m-w),0,X(m+w),0);a.addColorStop(0,'#b3a893');a.addColorStop(.45,'#ddd2b8');a.addColorStop(1,'#8f8778');c.fillStyle=a;c.beginPath();c.moveTo(X(m-w*.86),Y(y+s*.96));c.lineTo(X(m+w*.86),Y(y+s*.96));c.quadraticCurveTo(X(m+w*.98),Y(y+s*.5),X(m+w),Y(y+.3));c.quadraticCurveTo(X(m),Y(y+s*.16),X(m-w),Y(y+.3));c.quadraticCurveTo(X(m-w*.98),Y(y+s*.5),X(m-w*.86),Y(y+s*.96));c.fill();L([m-w*.9,y+s*.97],[m+w*.9,y+s*.97],1.6,DK);y+=s}}
        c.fillStyle='rgba(206,194,170,.95)';for(const p of [[[12.4,30],[24.5,10],[14,12]],[[12.2,22],[20.5,8.2],[13.4,9]]]){c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](X(q[0]),Y(q[1])));c.fill()}},256,256));
      sail=add(own(new THREE.PlaneGeometry(1.3,1.3)),own(new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,color:0x86827f})),3.5,EYE+.61,R-.8,far);sail.rotation.y=Math.PI;sail.raycast=()=>{};sail.visible=false;sail.userData.rise=0;sail.userData.map=t}

    // ---------- the square ----------
    function buildSquare(){
      root=new THREE.Group();root.name='pitcairn';root.position.y=LIFT;outside=new THREE.Group();outside.name='pitcairn-outside';root.add(outside);landed=false;const {cx,cz,w,d}=SQ;dims.clear();craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1790})||null;
      // The ground: the square's concrete, red dust at its edges, and the low wall along the south edge.
      const ground=own(canvasTexture((c,W,H)=>{c.fillStyle='#a89c8a';c.fillRect(0,0,W,H);let k=5;const r=()=>(k=(k*9301+49297)%233280)/233280;for(let i=0;i<900;i++){c.fillStyle=`rgba(${120+r()*60},${70+r()*30},${50+r()*20},${r()*.18})`;c.fillRect(r()*W,r()*H,2+r()*8,2+r()*8)}
        c.strokeStyle='rgba(60,50,40,.25)';c.lineWidth=2;for(let x=0;x<W;x+=64){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=64){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}},256,256));
      ground.wrapS=ground.wrapT=THREE.RepeatWrapping;ground.repeat?.set?.(5,4);
      if(craft)layGround();else box(w+6,.3,d+6,std({color:0xb0a28e,map:ground,roughness:.95}),cx,-.15,cz,root);
      const stone=std({color:0x6a5a4a,roughness:.95}),white=std({color:0xeeeae0,roughness:.75}),roof=std({color:0x8a3a2a,roughness:.8}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      const wall=craft?layWall():box(w,.7,.4,stone,cx,.35,z1+.2,root);mark(wall,card('edge'));
      mark(sign(root,'PITCAIRN ISLAND','Adamstown · the square',2.6,.42,cx,HALL.h-(craft?.16:.4),craft?hz+.115:z0+.17),card('sign'));
      pending=[...craft?[()=>raiseHall(),()=>roofHall()]:[],()=>buildHall(white,roof,wood),()=>buildChurch(white,roof),()=>{buildBell(wood,roof);buildAnchor(stone);buildTrees()},...craft?[()=>grow(chance(1791)),()=>paintedView()]:[()=>buildView()],()=>finish(cx,cz)];
    }
    function finish(cx,cz){
      // The sun, low over the sea to the east, while the square is built: its one light.
      const sun=new THREE.DirectionalLight(0xffd2a0,1.3);sun.position.set(cx-(craft?26:30),8,cz+(craft?8:10));sun.target.position.set(cx,0,cz);sun.userData.shines=()=>contains(player.pos.x,player.pos.z);root.add(sun);root.add(sun.target);
      placeVisitorsBook?.({parent:root,x:cx+2.4,z:z0+2.6,mark,own,...craft?{wood:std({color:0x3a2c20,roughness:.8})}:{}});
      scene.add(root);
    }
    // The public hall: open to the square on its south side, with the shelves, the pictures and a table with the bottle home.
    function buildHall(white,roof,wood){
      const {cx}=SQ,h=HALL.h;
      const boards=own(canvasTexture((c,W,H)=>{c.fillStyle='#e6dccb';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=28){c.fillStyle='rgba(90,70,50,.22)';c.fillRect(0,y,W,2)}},256,256));boards.wrapS=boards.wrapT=THREE.RepeatWrapping;boards.repeat?.set?.(4,1.4);
      const wallMat=std({color:0xe6dccb,map:boards,roughness:.9});
      if(!craft){box(HALL.w,h,.3,wallMat,cx,h/2,z0,root);box(.3,h,HALL.depth,wallMat,hx0,h/2,z0+HALL.depth/2,root);box(.3,h,HALL.depth,wallMat,hx1,h/2,z0+HALL.depth/2,root);
      box(HALL.w+.6,.14,HALL.depth+.8,roof,cx,h+.07,z0+HALL.depth/2+.2,root);box(HALL.w,.04,HALL.depth,std({color:0xf0ebe0,roughness:.9}),cx,h-.03,z0+HALL.depth/2,root);for(const px of [hx0+.15,cx-1.7,cx+1.7,hx1-.15])box(.16,h,.16,white,px,h/2,hz,root);box(HALL.w,.2,.2,white,cx,h-.1,hz,root)}
      block(cx,z0+.1,HALL.w,.5);block(hx0,z0+HALL.depth/2,.5,HALL.depth);block(hx1,z0+HALL.depth/2,.5,HALL.depth);
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12));
      for(const group of groups){
        const n=Math.max(1,group.books.length),step=Math.min(1.05,(group.length-.3)/n);
        group.books.forEach((book,i)=>placeBook(book,{...shelfSpot(group,(i-(n-1)/2)*step),y:1.25},geometry,group.key));
        const s=shelfSpot(group,0,.34),label=sign(root,group.name,group.sub,2.3,.38,0,2.03,0);
        if(group.wall==='north'){if(craft)shelfCase(s.x,z0+.05,0,group.length);else box(group.length,.05,.34,wood,s.x,.8,s.z,root);label.position.set(s.x,2.03,z0+.17)}
        else{const side=group.wall==='west'?-1:1;if(craft)shelfCase((side<0?hx0:hx1)-side*.05,s.z,-side*Math.PI/2,group.length);else box(.34,.05,group.length,wood,s.x,.8,s.z,root);label.position.set(side<0?hx0+.17:hx1-.17,2.03,s.z);label.rotation.y=-side*Math.PI/2}
        mark(label,card(group.key));
      }
      // The pictures: Dodd's print and the chart on the north wall, the draught between; the two portraits on the west
      // wall over the island's shelf, the house and the bay on the east wall over the South Seas.
      hang('adrift',cx+.15,2.65,z0+.17,0,.95);hang('chart',cx+1.65,2.65,z0+.17,0,1.05);hang('draught',cx+3.35,2.6,z0+.17,0,1.15);
      hang('thursday',hx0+.17,2.75,z0+1.6,Math.PI/2,.5);hang('adams',hx0+.17,2.75,z0+3.3,Math.PI/2,.5);
      hang('house',hx1-.17,2.72,z0+1.6,-Math.PI/2,.72);hang('stamp',cx-1.9,2.65,z0+.17,0,.42);hang('bay',hx1-.17,2.72,z0+3.4,-Math.PI/2,.9);
      buildTable(cx-.3,z0+2.95,wood);
    }
    function shelfSpot(group,offset,inset=.3){
      const {cx}=SQ;if(group.wall==='north')return {x:cx+group.along+offset,z:z0+inset,yaw:0};
      const side=group.wall==='west'?-1:1;return {x:(side<0?hx0:hx1)-side*inset,z:z0+HALL.depth/2+group.along-side*offset,yaw:-side*Math.PI/2}}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,pitcairn:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'pitcairn-picture',picture:key,title:p.title,author:CARDS[p.card][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.1,height+.1,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.1)/(height+.1)}})}catch(e){}
      return g}
    // A long table with a bench either side (the library's seats), and the bottle home on it.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);if(craft)craftTable(g);else box(2.6,.06,.9,wood,0,.76,0,g);if(!craft)for(const [lx,lz] of [[-1.2,-.38],[1.2,-.38],[-1.2,.38],[1.2,.38]])box(.07,.74,.07,wood,lx,.37,lz,g);
      block(x,z,2.8,1);
      for(const side of [-1,1]){const bench=new THREE.Group();bench.position.set(x,0,z+side*.85);root.add(bench);const parts=[craft?craftBench(bench):box(2.4,.05,.34,wood,0,.45,0,bench)];if(!craft)for(const lx of [-1.05,1.05])box(.06,.44,.3,wood,lx,.22,0,bench);
        block(x,z+side*.85,2.5,.4);registerSeat?.(parts,bench,new THREE.Vector3(.4,1.15,0),side<0?0:Math.PI,{title:'A bench at the hall table',author:'Sit at the long table in the hall and read one of the island’s books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part)}
      // The bottle home: the same ship, lying in its cradle, with a brass plate naming where it goes.
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'pitcairn-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.85,.9,-.2);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle=craft?'#8d713a':'#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plate,roughness:.5,metalness:.3}),0,-.1,.065,b);
      // And standing behind it, a brass sign that can be read from across the room, so the way home is not missed.
      const signTex=own(canvasTexture((c,W,H)=>{c.fillStyle=craft?'#8d713a':'#c9a057';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 40px Georgia';c.fillText('THE WAY HOME',W/2,66);c.font='italic 32px Georgia';c.fillText('look into the bottle',W/2,112);c.font='bold 28px Georgia';c.fillText('THE LONG CORRIDOR',W/2,150)},420,180));
      const signMat=std({map:signTex,roughness:.45,metalness:.35}),brassMat=std({color:0xb08d3a,metalness:.6,roughness:.4}),sign=[];
      for(const side of [1,-1]){const face=add(own(new THREE.PlaneGeometry(.36,.155)),signMat,0,.12,-.13+side*.004,b);if(side<0)face.rotation.y=Math.PI;sign.push(face)}
      sign.push(box(.37,.165,.006,brassMat,0,.12,-.13,b),box(.012,.14,.012,brassMat,0,-.03,-.13,b),box(.09,.012,.05,brassMat,0,-.1,-.13,b));
      for(const part of [body,neck,hull,label,...sign])mark(part,exit);
    }
    // The church on the east side of the square: a white front with a red gable, its doors open, and just inside, the
    // Bounty's Bible open under glass on a small table.
    function buildChurch(white,roof){
      const g=new THREE.Group();g.position.set(x1+.3,0,SQ.cz+1.2);root.add(g);const data=card('church'),bibleData={...card('bible'),action:'LOOK'};block(x1+.3,SQ.cz+1.2,.6,7.2);block(x1+1.05,SQ.cz+1.2,1,1.2);if(craft){raiseChurch(g,data,bibleData);return}
      const front=[box(.3,3.4,2.2,white,0,1.7,-2.6,g),box(.3,3.4,2.2,white,0,1.7,2.6,g),box(.3,.9,3,white,0,2.95,0,g)];for(const part of front)mark(part,data);
      const gable=add(own(new THREE.ConeGeometry(4.6,1.8,4,1)),roof,1.6,4.3,0,g);gable.rotation.y=Math.PI/4;gable.scale.set(.75,1,1.25);mark(gable,data);
      // Its walls, white outside, and inside dim: dark boards, a dark floor, and the case on its table by the door.
      const inside=std({color:0x3a302a,roughness:1});for(const zz of [-3.6,3.6]){box(4,3.4,.2,white,2,1.7,zz,g);box(4,3.4,.04,inside,2,1.7,zz-Math.sign(zz)*.12,g)}
      box(.2,3.4,7.2,inside,4,1.7,0,g);box(4,.1,7.2,inside,2,3.35,0,g);box(4,.02,7,inside,2,.01,0,g);
      const page=own(canvasTexture((c,W,H)=>{c.fillStyle='#d9cba8';c.fillRect(0,0,W,H);c.fillStyle='rgba(90,60,30,.4)';c.fillRect(W/2-3,0,6,H);c.fillStyle='#3a2a1a';for(let col=0;col<2;col++)for(let i=0;i<20;i++)c.fillRect(col*W/2+30,30+i*22,W/2-60-(i%5)*6,4);
        c.fillStyle='#8a2a1a';c.font='bold 22px Georgia';c.textAlign='center';c.fillText('THE HOLY BIBLE',W*.75,24)},512,480));
      const t=new THREE.Group();t.position.set(.75,0,0);g.add(t);box(.7,.8,.9,std({color:0x4a3020,roughness:.6}),0,.4,0,t);
      const bible=add(own(new THREE.PlaneGeometry(.5,.36)),std({map:page,roughness:.9,emissive:0x2a2018,emissiveIntensity:.4}),0,.83,0,t);bible.rotation.x=-Math.PI/2;bible.rotation.z=Math.PI/2;
      const glassCase=box(.64,.22,.8,std({color:0xdfeee8,transparent:true,opacity:.12,roughness:.05}),0,.92,0,t);for(const part of [bible,glassCase])mark(part,bibleData);
    }
    // The bell under its own small roof, on the west side of the square, with a ledge where the book is left.
    function buildBell(wood,roof){
      const g=new THREE.Group();g.position.set(x0+1.6,0,SQ.cz+2.6);root.add(g);
      const swing=new THREE.Group();swing.position.set(0,2.44,0);g.add(swing);ledge=new THREE.Group();ledge.position.set(0,1.05,-.62);g.add(ledge);const data={type:'pitcairn-bell',title:'The bell',author:CARDS.bell[1],action:'RING'};
      if(craft)craftBell(g,swing,data);else{
      for(const [px,pz] of [[-.6,-.6],[.6,-.6],[-.6,.6],[.6,.6]])box(.12,2.8,.12,wood,px,1.4,pz,g);box(1.6,.1,1.6,roof,0,2.85,0,g);box(1.3,.12,.12,wood,0,2.5,0,g);
      const bronze=std({color:0x8a6a32,metalness:.7,roughness:.35});
      const bell=add(own(new THREE.CylinderGeometry(.12,.26,.38,18,1,true)),bronze,0,-.22,0,swing);bell.material.side=THREE.DoubleSide;add(own(new THREE.SphereGeometry(.12,14,8,0,Math.PI*2,0,Math.PI/2)),bronze,0,-.03,0,swing);
      const rope=add(own(new THREE.CylinderGeometry(.012,.012,1.4,6)),std({color:0xc9b48a,roughness:1}),.08,-.95,0,swing);
      for(const part of [bell,rope])mark(part,data);
      box(1.1,.05,.24,wood,0,0,0,ledge)}
      ringing={swing,t:-1};block(x0+1.6,SQ.cz+2.6,1.5,1.5);
      if(wasFound())leaveBook();
    }
    function leaveBook(){
      const book=catalogue().bell[0];if(!book||ledgeBook||!ledge)return;
      ledgeBook=placeBook(book,{x:0,y:.03,z:0,yaw:0,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.62,.86,.12)),'bell',ledge)}
    // The Bounty's anchor on a stone plinth by the bell.
    function buildAnchor(stone){
      const g=new THREE.Group();g.position.set(x0+3.6,0,z1-1.4);g.rotation.y=.4;root.add(g);const iron=std({color:0x3a3430,metalness:.5,roughness:.75}),data=card('anchor');block(x0+3.6,z1-1.4,1.8,1.2);if(craft){craftAnchor(g,data);return}
      const plinth=box(1.6,.5,.7,stone,0,.25,0,g);const shank=add(own(new THREE.CylinderGeometry(.06,.07,1.7,10)),iron,0,.62,0,g);shank.rotation.z=Math.PI/2;
      const arms=add(own(new THREE.TorusGeometry(.42,.06,8,20,Math.PI)),iron,.85,.62,0,g);arms.rotation.z=-Math.PI/2;const stock=add(own(new THREE.CylinderGeometry(.05,.05,1,8)),iron,-.78,.62,0,g);stock.rotation.x=Math.PI/2;
      for(const part of [plinth,shank,arms,stock])mark(part,data);
    }
    // A few coconut palms and a banyan's shade at the square's edges.
    function buildTrees(){
      const trunk=std({color:0x6a5440,roughness:.9}),frond=std({color:0x3f6b30,roughness:.85,side:THREE.DoubleSide});
      for(const [px,pz,lean] of [[x0+.6,z1-.6,.15],[x1-.6,z1-.4,-.12],[x0+.4,SQ.cz-1,.08]]){const g=new THREE.Group();g.position.set(px,0,pz);g.rotation.z=lean;root.add(g);block(px,pz,.5,.5);if(craft)continue;add(own(new THREE.CylinderGeometry(.1,.16,5.4,8)),trunk,0,2.7,0,g);
        for(let i=0;i<8;i++){const leaf=add(own(new THREE.PlaneGeometry(.5,2.4)),frond,0,5.4,0,g);leaf.rotation.order='YXZ';leaf.rotation.set(-1.1,i*.785,0);leaf.translateY?.(1)}}
    }
    // The view: the sea to the south far below and the bay under the hill, the island rising behind, and the dawn in the
    // east. One painted ring all the way round, a dome of sky, and a sail that comes up when the bell has been rung.
    function buildView(){
      const {cx,cz}=SQ;
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored. North at 0 and W, east at W/4, south at W/2, west at 3W/4.
        const sky=c.createLinearGradient(0,0,0,H*HORIZON);sky.addColorStop(0,'#2a3a66');sky.addColorStop(.6,'#7a7aa0');sky.addColorStop(1,'#e8b48c');c.fillStyle=sky;c.fillRect(0,0,W,H);
        const dawn=c.createRadialGradient(W*.25,H*HORIZON,4,W*.25,H*HORIZON,W*.18);dawn.addColorStop(0,'rgba(255,214,150,.95)');dawn.addColorStop(1,'rgba(255,170,120,0)');c.fillStyle=dawn;c.fillRect(0,0,W,H*HORIZON);
        let k=23;const r=()=>(k=(k*9301+49297)%233280)/233280;c.fillStyle='rgba(255,236,210,.55)';for(let i=0;i<14;i++){const cxx=r()*W,cy=H*(.2+r()*.25);c.beginPath();c.ellipse(cxx,cy,40+r()*90,6+r()*6,0,0,7);c.fill()}
        const sea=c.createLinearGradient(0,H*HORIZON,0,H);sea.addColorStop(0,'#5a7aa6');sea.addColorStop(1,'#1d3a5a');c.fillStyle=sea;c.fillRect(0,H*HORIZON,W,H);
        c.fillStyle='rgba(255,220,170,.4)';for(let i=0;i<60;i++)c.fillRect(W*(.2+r()*.1),H*(HORIZON+.005+r()*.08),6+r()*20,1);
        // The island behind (north, at both ends) rising green above the horizon, and falling to the sea at east and west.
        const hill=(from,to,top)=>{c.fillStyle='#2f5a2a';c.beginPath();c.moveTo(W*from,H*.75);for(let t=0;t<=1.0001;t+=.02){const x=from+(to-from)*t,bump=Math.sin(Math.PI*t);c.lineTo(W*x,H*(HORIZON+.05-bump*top-.015*Math.sin(t*31)))}c.lineTo(W*to,H);c.lineTo(W*from,H);c.fill()};
        hill(-.02,.2,.22);hill(.8,1.02,.22);
        // The bay below the square to the south: cliffs either side, the landing and the boat sheds, a longboat.
        c.fillStyle='#3d6a34';c.beginPath();c.moveTo(W*.36,H);c.lineTo(W*.36,H*.72);c.quadraticCurveTo(W*.43,H*.66,W*.46,H*.74);c.lineTo(W*.47,H);c.fill();
        c.beginPath();c.moveTo(W*.64,H);c.lineTo(W*.64,H*.7);c.quadraticCurveTo(W*.57,H*.66,W*.53,H*.75);c.lineTo(W*.52,H);c.fill();
        c.fillStyle='rgba(255,255,255,.6)';for(let i=0;i<30;i++)c.fillRect(W*(.47+r()*.06),H*(.8+r()*.03),4+r()*8,1.5);
        c.fillStyle='#8a5a3a';c.fillRect(W*.52,H*.77,W*.012,H*.02);c.fillRect(W*.534,H*.772,W*.01,H*.018);c.fillStyle='#d8d8d0';c.fillRect(W*.505,H*.8,W*.012,3);
        // The near slopes, under the square's wall.
        c.fillStyle='#2b4f26';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=24)c.lineTo(x,H*(.86+.02*Math.sin(x*.01)));c.lineTo(W,H);c.fill()},4096,512));
      const g=new THREE.Group();g.position.set(cx,0,cz);root.add(g);
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false})),0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1e2c55');gr.addColorStop(1,'#2a3a66');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      // The ring's own foot, far below the square, so that nothing of the library shows under the painted bay.
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:0x22421f,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
      // The sail, far out to the south-south-east (east is +x), hidden until the bell has been rung.
      const sailTex=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#f6efe0';c.beginPath();c.moveTo(W*.5,H*.05);c.lineTo(W*.8,H*.75);c.lineTo(W*.2,H*.75);c.fill();c.fillStyle='#3a2a1e';c.fillRect(W*.15,H*.75,W*.7,H*.12)},64,64));
      sail=add(own(new THREE.PlaneGeometry(.9,.9)),own(new THREE.MeshBasicMaterial({map:sailTex,transparent:true,depthWrite:false,fog:false})),0,EYE+.25,R-.8,g);sail.position.x=3.5;sail.rotation.y=Math.PI;sail.raycast=()=>{};sail.visible=false;sail.userData.rise=0;
    }

    // ---------- walking ----------
    const inSquare=(x,z)=>x>x0&&x<x1&&z>z0&&z<z1,laid=(x,z)=>Math.abs(x-SQ.cx)<FLAT.x-.4&&z>SQ.cz-FLAT.n+.4&&z<SQ.cz+FLAT.s-.4;
    function contains(x,z){return landed?land.onLand(x-SQ.cx,z-SQ.cz):inSquare(x,z)}
    function floorAt(x,z){return !contains(x,z)?null:landed&&!laid(x,z)?Math.max(.05,land.floorAt(x-SQ.cx,z-SQ.cz)):LIFT}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;if(landed)return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)&&(laid(x,z)||land.open(x-SQ.cx,z-SQ.cz,r));
      if(x-r<x0+.4||x+r>x1-.4||z-r<z0+.45||z+r>z1-.1)return false;
      // The hall's back corners are outside it, behind its side walls.
      if(z<hz&&(x<hx0||x>hx1))return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(SQ.cx,SQ.cz-1.3,Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('Pitcairn Island, at dawn: the square at Adamstown, high above Bounty Bay. You are in the public hall, with the island’s books round you and the bottle you came through on the table behind. The whole island is here to be walked, at a quarter of its size: go straight ahead, out through the gate, and the signpost there shows the ways. The chart by the hall keeps count of the places you find.',17);
      analytics?.track('Room Explored',{room:'pitcairn'})}
    function leave(){const p=bottles?.standBefore?.('pitcairn')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function ring(){
      if(!ringing)return;ringing.t=0;for(let i=0;i<5;i++)tone?.(392,i*.9,1.6,.05);
      const first=!wasFound();if(sail){sail.visible=true;sail.userData.rise=0;if(sail.userData.map)sail.userData.map.offset.y=.97}
      if(first){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}analytics?.track('Secret Found',{room:'pitcairn',secret:'sail-ho'})}
      showNotice(first?`The bell rings out over the square, and far out to the north a sail is coming up out of the sea. When the first frigates came in 1814, the young woman who saw them ran to tell the others that ${q('paafata')}, the goats’ feeding platforms on their four posts, ${q('posts')} Someone has left a book on the ledge under the bell.`:'The bell rings out, and far out to the north the sail comes up again.',first?14:6);
      if(first)leaveBook()}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('pitcairn-'))return false;if(land?.interact(object))return true;
      if(data.type==='pitcairn-exit'){leave();return true}
      if(data.type==='pitcairn-bell'){ring();return true}
      if(data.type==='pitcairn-chart'){const found=land.found,left=land.names.length-found.length,text=`Pitcairn, from east to west about two miles, set out here at a quarter of its size and in its true proportions, and turned as the island lies. ${found.length?`You have found ${found.map(k=>land.places[k][0]).join(', ')}.`:'You have not yet found any of the places on it.'} ${left?`There ${left===1?'is one':`are ${left}`} still to find: the signposts name them.`:'You have found them all.'}`,credit='Heights from the Copernicus DEM: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, tracks, houses and names © OpenStreetMap contributors, under the Open Database License.';
        if(openCard)openCard({kicker:'PITCAIRN ISLAND',title:'A chart of the island',text:`${text}\n\n${credit}`,url:'https://www.openstreetmap.org/copyright'});else showNotice(`${text} ${credit}`,18);return true}
      if(data.type==='pitcairn-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'PITCAIRN ISLAND',title:p.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${p.title}: ${data.author}`,12);return true}
      if(data.type==='pitcairn-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)buildSquare();while(pending.length)pending.shift()();lastNeeded=time}
    // While the reader is only at the bottles' shelf the square is made a piece a frame; looking in finishes it at once.
    function byPieces(){land?.load();if(root&&!pending.length)return false;if(window.libraryMayBuild?.()!==false){if(!root)buildSquare();else pending.shift()()}lastNeeded=time;return true}
    function unload(){
      if(!root)return;land?.end();landed=false;outside=null;chartBoard=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;sail=null;ringing=null;ledge=null;ledgeBook=null;pending.length=0;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('pitcairn')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(!inside&&near&&byPieces())return;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;raiseLand();if(!inside)return;
      if(landed){land.tick(t,dt,{scene,ambient});chartBoard?.again()}
      if(ringing&&ringing.t>=0){ringing.t+=dt;ringing.swing.rotation.x=Math.sin(ringing.t*4.2)*.35*Math.max(0,1-ringing.t/4.5);if(ringing.t>4.5)ringing.t=-1}
      if(sail?.visible&&sail.userData.rise<1){sail.userData.rise=Math.min(1,sail.userData.rise+dt/6);if(sail.userData.map)sail.userData.map.offset.y=(1-sail.userData.rise)*.97;else sail.position.y=EYE-.35+.6*sail.userData.rise}}
    // Under the open sky the camera must see to the horizon; on the slabs, boots ring, and elsewhere they do not.
    const sight=(x,z)=>landed&&contains(x,z)?1500:0,surfaceAt=(x,z)=>laid(x,z)?'stone':'carpet';
    return {contains,floorAt,allowed,sight,surfaceAt,land,raiseLand,lift:LIFT,get landed(){return landed},interact,update,enter,leave,activate,unload,catalogue,square:SQ,hall:HALL,groups:GROUPS,quotes:QUOTES,cards:CARDS,pictures:PICTURES,
      get built(){return !!root&&!pending.length},get books(){return books.slice()},get found(){return wasFound()},get sailing(){return !!sail?.visible},zoneAt:(x,z)=>contains(x,z)?'pitcairn':null};
  };
})();
