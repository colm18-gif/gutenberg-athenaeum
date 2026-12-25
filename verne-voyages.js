// The Extraordinary Voyages, furnished (14 December 2026) and made a room's size (25 December 2026, the owner's wish: it was
// a hall 72 m by 48, mostly empty). The theme room `verne` is now x 206–234, z 58–82, with Verne's books in two cases on
// the south wall, the model Nautilus in the middle, and round it the voyages, four of which can be set going:
//   Around the World in Eighty Days (103): a pin goes round Fogg's map while a board counts the days, and is one out;
//   From the Earth to the Moon (83): the Columbiad is fired, from thirty-five to forty;
//   Five Weeks in a Balloon (3526): the Victoria goes up when a sandbag goes over the side, and comes down again;
//   The Secret of the Island (21489): a telegraph says two things, and a new wire runs across the floor to the Nautilus,
//     where a drawer in her plinth has the book. Found for good (`athenaeum-verne-wire`; `?wire`).
// Everything moves by the time since it was set going (`update`). All drawn, no light. Each card says only what its book
// says and opens it at the place (`PASSAGES`, checked against the bundled text by verne-voyages.test.cjs).
(function(){
  const BOOKS={eighty:103,moon:83,leagues:164,centre:18857,balloon:3526,secret:21489};
  // [book, words the reader opens at]: game.js's openBookAt matches on letters alone.
  const PASSAGES={
    route:[BOOKS.eighty,'From London to Suez'],
    whist:[BOOKS.eighty,'usual partners at whist: Andrew Stuart, an engineer'],
    bag:[BOOKS.eighty,'Take good care of it, for there are twenty thousand pounds in it'],
    columbiad:[BOOKS.moon,'a cylinder 900 feet high, and nine feet in diameter'],
    projectile:[BOOKS.moon,'Light and view were given by means of four thick lenticular glass'],
    nautilus:[BOOKS.leagues,'exactly 232 feet, and its maximum breadth is twenty-six feet'],
    diving:[BOOKS.leagues,'It is to use the Rouquayrol apparatus'],
    waydown:[BOOKS.centre,'replied the rickety little shepherd'],
    raft:[BOOKS.centre,'what you see is called fossil wood'],
    tablet:[BOOKS.centre,'the two initials of the bold and extraordinary traveler'],
    kit:[BOOKS.centre,'Two Ruhmkorff coils'],
    balloon:[BOOKS.balloon,'were distributed in fifty bags placed at the'],
    wire:[BOOKS.secret,'Follow the new wire']
  };
  const TITLES={[BOOKS.eighty]:'Around the World in Eighty Days',[BOOKS.moon]:'From the Earth to the Moon',[BOOKS.leagues]:'Twenty Thousand Leagues under the Sea',[BOOKS.centre]:'Journey to the Centre of the Earth',[BOOKS.balloon]:'Five Weeks in a Balloon',[BOOKS.secret]:'The Secret of the Island'};
  const CARDS={
    route:{kicker:'Around the World in Eighty Days',title:'The route of Mr Phileas Fogg',
      text:'Fogg’s way round, as his itinerary sets it out: London to Suez by Mont Cenis and Brindisi, by steamer to Bombay, by rail across India to Calcutta, by steamer to Hong Kong and Yokohama, across the Pacific to San Francisco, by rail to New York, and home by steamer and rail. He set out on Wednesday the 2nd of October 1872 and had to be back in the Reform Club by a quarter before nine on Saturday the 21st of December. The map is the library’s own drawing.'},
    whist:{kicker:'Around the World in Eighty Days',title:'A whist table from the Reform Club',
      text:'Fogg’s usual partners at whist were Andrew Stuart, an engineer; John Sullivan and Samuel Fallentin, bankers; Thomas Flanagan, a brewer; and Gauthier Ralph, a Director of the Bank of England. The wager was laid over a game: twenty thousand pounds that he could go round the world in eighty days. The two chairs are for sitting in.'},
    bag:{kicker:'Around the World in Eighty Days',title:'Passepartout’s carpet-bag',
      text:'Fogg packed a roll of Bank of England notes into it and handed it to Passepartout at the door in Saville Row: the other twenty thousand pounds, half of his fortune, to be spent on the journey. Passepartout nearly dropped it.'},
    columbiad:{kicker:'From the Earth to the Moon',title:'The Columbiad, in section',
      text:'The Gun Club did not build its cannon: it cast it in the ground. A well nine hundred feet deep was dug at Stones Hill in Florida, a mould nine feet across was set up in its centre for the bore, and molten iron was run in round it to make walls six feet thick. The section is the library’s drawing, not to scale.'},
    projectile:{kicker:'From the Earth to the Moon',title:'The projectile-vehicle',
      text:'Cast by Breadwill and Co. of Albany and sent by rail to Stones Hill for Barbicane, Captain Nicholl and Michel Ardan. Inside, leather padding on steel springs and a raft on a bed of water were to break the shock of departure. Light came through four thick lenticular glass scuttles: two in its wall, one in the bottom and one in the top.'},
    nautilus:{kicker:'Twenty Thousand Leagues under the Sea',title:'The Nautilus, in profile',
      text:'Captain Nemo gives Professor Aronnax the measurements himself: an elongated cylinder with conical ends, very like a cigar, exactly 232 feet from stem to stern and twenty-six feet at its broadest. The library has drawn her to those figures.'},
    diving:{kicker:'Twenty Thousand Leagues under the Sea',title:'A diving dress from the Nautilus',
      text:'To walk on the sea floor Nemo uses the Rouquayrol apparatus, invented, he tells Aronnax, by two Frenchmen and brought to perfection for his own use: a reservoir of thick iron plates worn on the back like a soldier’s knapsack, holding air at fifty atmospheres, and a ball of copper for the head. A Ruhmkorff lamp gives the light.'},
    waydown:{kicker:'Journey to the Centre of the Earth',title:'The way down, in section',
      text:'The Professor (Von Hardwigg in this English translation, Lidenbrock in Verne’s French), his nephew and their guide Hans go down the crater of Sneffels in Iceland, cross a sea under the ground, and are thrown out at last by the volcano of Stromboli. Drawn by the library, and not to scale.'},
    raft:{kicker:'Journey to the Centre of the Earth',title:'A raft of fossil wood',
      text:'Hans built the raft for the central sea out of fossil wood: pine, fir and northern palms, mineralized by the sea, which the Professor proved would float by throwing a piece in. The very next evening it was ready.'},
    tablet:{kicker:'Journey to the Centre of the Earth',title:'Two much-worn letters',
      text:'On a granite tablet by the mouth of a tunnel, the initials of the traveller who went before them: A. S., Arne Saknussemm, a learned Icelandic professor of the sixteenth century and an alchemist, whose message in runes set the Professor on his way. Here they are cut in runes.'},
    kit:{kicker:'Journey to the Centre of the Earth',title:'The Professor’s instruments',
      text:'As his nephew lists them: thermometers, a manometer, a first-class chronometer by Boissonnas of Geneva set to the meridian of Hamburg, two compasses, a night glass and two Ruhmkorff coils for light, with a voltaic battery. The rope and the picks are for the way down.'},
    balloon:{kicker:'Five Weeks in a Balloon',title:'The Victoria',
      text:'Dr Ferguson’s balloon, which carried him, Dick Kennedy and Joe across Africa from Zanzibar. Two hundred pounds of ballast were put aboard in fifty bags, at the bottom of the car and within arm’s-reach. This one has fewer, and only the ceiling to discover.'},
    wire:{kicker:'The Secret of the Island',title:'The new wire',
      text:'The telegraph of Lincoln Island had one wire, which its colonists put up themselves, and nobody at the other end but one another. Then it asked them to come at once. A second wire had been joined to the first; it lay along the ground, through a storm and down a cliff, and they followed it to the sea. So did you.'},
    hetzel:{kicker:'Voyages extraordinaires',title:'After Hetzel’s bindings',
      text:'Verne’s books were published in Paris by Pierre-Jules Hetzel, who gathered them as the Voyages extraordinaires and bound them as presents in red cloth stamped in gold and colours. These two panels are the library’s own, after that style; the real covers are not copied.'}
  };

  // Mr Fogg's itinerary, with its own days (they come to eighty): [where he is, from, to, days, places on the way]
  const LEGS=[['By Mont Cenis and Brindisi, for Suez',[-.1,51.5],[32.5,30],7,[[2.3,48.9],[17.9,40.6]]],['By steamer, for Bombay',[32.5,30],[72.8,19],13,[[44,12]]],['By rail, for Calcutta',[72.8,19],[88.4,22.6],3],['By steamer, for Hong Kong',[88.4,22.6],[114.2,22.3],13,[[103.8,1.3]]],
    ['By steamer, for Yokohama',[114.2,22.3],[139.6,35.4],6],['By steamer, for San Francisco',[139.6,35.4],[-122.4,37.8],22],['By rail, for New York',[-122.4,37.8],[-74,40.7],7],['By steamer and rail, for London',[-74,40.7],[-.1,51.5],9,[[-3,53.4]]]];

  window.createVerneVoyages=function(options){
    const {THREE,scene,MAT,interactables,collider,canvasTexture,chair,showCard,openBook,room,showNotice,sound,calm,storage,shown}=options;
    const noise=(...a)=>{try{sound?.(...a)}catch{}},still=()=>!!calm?.(),uses={},live={};let now=0;
    const root=new THREE.Group();root.name='verne-voyages';scene.add(root);
    // the south wall carries the library's wainscot (game.js's publicDado, 2.2 m high), so pictures there stand in front of it
    const N=room.cz-room.d/2+.23,S=room.cz+room.d/2-.23,E=room.cx+room.w/2-.23,W0=room.cx-room.w/2+.23;
    const std=(color,extra={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.75},extra));
    const brass=MAT?.brass||std(0xb08d4a,{metalness:.6,roughness:.4}),darkWood=MAT?.darkWood||std(0x2c1a10),wood=MAT?.wood||std(0x5a3a22);
    const iron=std(0x34383a,{metalness:.55,roughness:.55}),copper=std(0xb0643a,{metalness:.6,roughness:.38}),canvasCloth=std(0x6d6250,{roughness:.95}),
      rubber=std(0x2a2622,{roughness:.9}),glass=std(0x1b3c45,{emissive:0x0d2a33,emissiveIntensity:.6,metalness:.3,roughness:.2}),
      lens=std(0xfff1c0,{emissive:0xffd98a,emissiveIntensity:.9}),alu=std(0x8f9698,{metalness:.55,roughness:.5}),
      baize=std(0x1f4a2c,{roughness:.95}),granite=std(0x6e6862,{roughness:.95}),fossil=std(0x4a3a2a,{roughness:.9}),rope=std(0x9a8358,{roughness:.95});
    const picks=[];
    const add=(geo,mat,x,y,z,parent=root)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
    const boxAt=(w,h,d,mat,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
    const cyl=(rt,rb,h,mat,x,y,z,parent,seg=16)=>add(new THREE.CylinderGeometry(rt,rb,h,seg),mat,x,y,z,parent);
    const pick=(meshes,key)=>{const card=CARDS[key];for(const m of [].concat(meshes)){m.userData={type:'verne-voyages',key,title:card.title,author:card.kicker,action:VERBS[key]||'LOOK'};interactables.push(m);picks.push(m)}};
    // A thing that does something: pressed once it does it, and for 25 s after that pressing it opens its card.
    const VERBS={route:'SET OUT',columbiad:'FIRE',balloon:'THROW OUT BALLAST',wire:'LISTEN'};
    // A framed panel on a wall: `face` is the direction it looks into the room.
    function panel(key,draw,w,h,x,y,z,yaw,px=1024){const tex=canvasTexture(draw,px,Math.round(px*h/w));const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);
      const pic=add(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.85}),0,0,.05,g);
      boxAt(w+.24,.12,.1,darkWood,0,h/2+.06,.02,g);boxAt(w+.24,.12,.1,darkWood,0,-h/2-.06,.02,g);boxAt(.12,h,.1,darkWood,-w/2-.06,0,.02,g);boxAt(.12,h,.1,darkWood,w/2+.06,0,.02,g);
      boxAt(w+.36,.06,.06,brass,0,h/2+.15,.04,g);pick(pic,key);return g}
    const paper=(c,W,H,tone='#e4d3a8')=>{c.fillStyle=tone;c.fillRect(0,0,W,H);const g=c.createRadialGradient(W/2,H/2,Math.min(W,H)*.2,W/2,H/2,Math.max(W,H)*.7);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(90,60,20,.35)');c.fillStyle=g;c.fillRect(0,0,W,H)};
    const title=(c,text,x,y,size,color='#4a2e18',font='Georgia')=>{c.fillStyle=color;c.font=`${size}px ${font}`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,x,y)};

    // ── Around the World in Eighty Days ────────────────────────────────────────────────────────────────
    const ROUTE=[['LONDON',-0.1,51.5],['PARIS',2.3,48.9],['BRINDISI',17.9,40.6],['SUEZ',32.5,30],['BOMBAY',72.8,19],['CALCUTTA',88.4,22.6],
      ['SINGAPORE',103.8,1.3],['HONG KONG',114.2,22.3],['YOKOHAMA',139.6,35.4],['SAN FRANCISCO',-122.4,37.8],['NEW YORK',-74,40.7],['LIVERPOOL',-3,53.4],['LONDON',-0.1,51.5]];
    const MAP={w:7.2,h:3.5,x:room.cx-6.4,y:2.95};
    panel('route',(c,W,H)=>{paper(c,W,H);const top=110,mh=H-top-70,lon=x=>(x+180)/360*W,lat=y=>top+(78-y)/(78+60)*mh;
      c.fillStyle='#c9d6cf';c.fillRect(30,top,W-60,mh);c.strokeStyle='#6c5a3e';c.lineWidth=3;c.strokeRect(30,top,W-60,mh);
      c.strokeStyle='rgba(80,70,50,.25)';c.lineWidth=1;for(let x=-150;x<=150;x+=30){c.beginPath();c.moveTo(lon(x),top);c.lineTo(lon(x),top+mh);c.stroke()}for(let y=-60;y<=75;y+=15){c.beginPath();c.moveTo(30,lat(y));c.lineTo(W-30,lat(y));c.stroke()}
      c.fillStyle='#d9c08b';c.strokeStyle='#7a6440';c.lineWidth=1.5;for(const poly of (window.ATHENAEUM_LAND||[])){if(poly.some(p=>p[1]<-62))continue;c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(lon(x),lat(Math.max(-60,y))):c.moveTo(lon(x),lat(Math.max(-60,y))));c.closePath();c.fill();c.stroke()}
      // the route, eastward; the Pacific crossing runs off the right edge and in again at the left
      c.strokeStyle='#9b2a1e';c.lineWidth=5;c.setLineDash([18,10]);for(let i=0;i<ROUTE.length-1;i++){const [,x1,y1]=ROUTE[i],[,x2,y2]=ROUTE[i+1];c.beginPath();if(x2<x1-100){c.moveTo(lon(x1),lat(y1));c.lineTo(W-30,lat((y1+y2)/2));c.moveTo(30,lat((y1+y2)/2));c.lineTo(lon(x2),lat(y2))}else{c.moveTo(lon(x1),lat(y1));c.lineTo(lon(x2),lat(y2))}c.stroke()}c.setLineDash([]);
      c.font='bold 17px Georgia';for(const [name,x,y] of ROUTE.slice(0,-1)){c.fillStyle='#9b2a1e';c.beginPath();c.arc(lon(x),lat(y),7,0,Math.PI*2);c.fill();if(name==='PARIS'||name==='LIVERPOOL')continue;c.fillStyle='#3a2414';c.textAlign=x>100?'right':'left';c.fillText(name,lon(x)+(x>100?-12:12),lat(y)+(name==='LONDON'?-16:name==='SINGAPORE'?18:-14))}
      title(c,'THE ROUTE OF MR PHILEAS FOGG',W/2,48,44);title(c,'From the 2nd of October to the 21st of December 1872',W/2,90,24,'#6a4a2a','italic Georgia');title(c,'Drawn for the library',W-130,H-32,18,'#6a4a2a','italic Georgia')},
      MAP.w,MAP.h,MAP.x,MAP.y,N,0,2048);
    // The whist table, a hand laid out on the baize.
    {const x=room.cx-6.4,z=N+3.5,t=new THREE.Group();t.position.set(x,0,z);root.add(t);
      const top=boxAt(1.5,.08,1.5,darkWood,0,.78,0,t),felt=boxAt(1.3,.012,1.3,baize,0,.826,0,t);for(const dx of [-.62,.62])for(const dz of [-.62,.62])cyl(.05,.04,.76,wood,dx,.38,dz,t,8);
      const cardTex=canvasTexture((c,W,H)=>{c.fillStyle='#f4ecd8';c.fillRect(0,0,W,H);c.strokeStyle='#8a7a5a';c.lineWidth=3;c.strokeRect(3,3,W-6,H-6);c.fillStyle='#a51d1d';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('♥',W/2,H/2+14)},64,96),back=canvasTexture((c,W,H)=>{c.fillStyle='#2a3f6a';c.fillRect(0,0,W,H);c.strokeStyle='#d8c58a';c.lineWidth=3;c.strokeRect(6,6,W-12,H-12);for(let i=10;i<W;i+=10){c.beginPath();c.moveTo(i,6);c.lineTo(W-6,H-i*H/W);c.stroke()}},64,96);
      const face=new THREE.MeshStandardMaterial({map:cardTex,roughness:.6}),rear=new THREE.MeshStandardMaterial({map:back,roughness:.6}),cg=new THREE.PlaneGeometry(.11,.16);
      for(let i=0;i<4;i++){const m=add(cg,face,-.12+i*.08,.834,.05+Math.abs(i-1.5)*.02,t);m.rotation.set(-Math.PI/2,0,(i-1.5)*.25)}
      for(const [dx,dz,r] of [[-.4,0,.3],[.4,0,-.2],[0,-.42,1.4],[0,.42,1.7]])for(let i=0;i<3;i++){const m=add(cg,rear,dx+i*.012,.834+i*.002,dz,t);m.rotation.set(-Math.PI/2,0,r)}
      pick([top,felt],'whist');collider(x,z,1.6,1.6,'whist table');
      if(chair){chair(x-1.35,z,-Math.PI/2,{model:'painted',title:'A chair at Fogg’s whist table',author:'Sit, and read Around the World in Eighty Days',bookIds:[BOOKS.eighty]});chair(x+1.35,z,Math.PI/2,{model:'painted',title:'A chair at Fogg’s whist table',author:'Sit, and read Around the World in Eighty Days',bookIds:[BOOKS.eighty]})}}
    // Passepartout's carpet-bag, against the wall by the map.
    {const x=room.cx-11.3,z=N+.75,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=.25;root.add(g);
      const tex=canvasTexture((c,W,H)=>{c.fillStyle='#6a2420';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=32){c.fillStyle=(x+y)%64?'#b4853a':'#2f4a3a';c.beginPath();c.arc(x+16,y+16,9,0,Math.PI*2);c.fill();c.strokeStyle='#d8b56a';c.lineWidth=2;c.strokeRect(x+4,y+4,24,24)}},128,128);
      const bag=add(new THREE.CylinderGeometry(.3,.3,.75,14,1,false,0,Math.PI),new THREE.MeshStandardMaterial({map:tex,roughness:.85}),0,.02,0,g);bag.rotation.z=Math.PI/2;bag.scale.set(1,1,.75);
      const base=boxAt(.75,.05,.44,rubber,0,.02,0,g);for(const dx of [-.14,.14]){const h=add(new THREE.TorusGeometry(.12,.018,6,12,Math.PI),rubber,dx,.32,0,g);h.rotation.y=Math.PI/2}
      const clasp=boxAt(.7,.04,.05,brass,0,.32,0,g);pick([bag,base],'bag');collider(x,z,.9,.7,'carpet-bag')}

    // ── From the Earth to the Moon ─────────────────────────────────────────────────────────────────────
    const GUN={w:2.6,h:4.8,x:room.cx+4.9,y:3.05};
    panel('columbiad',(c,W,H)=>{paper(c,W,H,'#e6d8b4');title(c,'THE COLUMBIAD',W/2,46,40);title(c,'Stones Hill, Florida',W/2,84,22,'#6a4a2a','italic Georgia');
      const g0=170;c.fillStyle='#9fc4d6';c.fillRect(30,110,W-60,g0-110);c.fillStyle='#7d6a4c';c.fillRect(30,g0,W-60,H-g0-60);
      for(let y=g0+30;y<H-60;y+=46){c.strokeStyle='rgba(50,35,20,.35)';c.lineWidth=2;c.beginPath();c.moveTo(30,y);for(let x=30;x<W-30;x+=40)c.lineTo(x,y+Math.sin(x*.05+y)*5);c.stroke()}
      const cx=W/2,bore=70,wall=46,bottom=H-120;c.fillStyle='#8f8f8a';c.fillRect(cx-bore/2-wall-26,g0,26,bottom-g0+30);c.fillRect(cx+bore/2+wall,g0,26,bottom-g0+30);
      c.fillStyle='#4b4d50';c.fillRect(cx-bore/2-wall,g0,wall,bottom-g0);c.fillRect(cx+bore/2,g0,wall,bottom-g0);c.fillRect(cx-bore/2-wall,bottom,bore+wall*2,40);
      c.fillStyle='#1d1f22';c.fillRect(cx-bore/2,g0,bore,bottom-g0);c.fillStyle='#c9ccd0';c.beginPath();c.moveTo(cx-28,bottom);c.lineTo(cx-28,bottom-60);c.lineTo(cx,bottom-100);c.lineTo(cx+28,bottom-60);c.lineTo(cx+28,bottom);c.fill();
      c.strokeStyle='#3a2414';c.lineWidth=2;const ax=cx+bore/2+wall+70;c.beginPath();c.moveTo(ax,g0);c.lineTo(ax,bottom);c.moveTo(ax-10,g0);c.lineTo(ax+10,g0);c.moveTo(ax-10,bottom);c.lineTo(ax+10,bottom);c.stroke();
      c.save();c.translate(ax+26,(g0+bottom)/2);c.rotate(-Math.PI/2);title(c,'900 FEET',0,0,26,'#2a180c');c.restore();
      title(c,'bore 9 feet · walls 6 feet',W/2,H-80,22,'#2a180c','italic Georgia');title(c,'Drawn for the library, not to scale',W/2,H-36,18,'#6a4a2a','italic Georgia')},
      GUN.w,GUN.h,GUN.x,GUN.y,N,0,768);
    {const x=room.cx+7.9,z=N+1.7,g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      boxAt(1.7,.3,1.7,darkWood,0,.15,0,g);for(const dx of [-.62,.62]){const arm=boxAt(.16,.5,1.2,wood,dx,.5,0,g);arm.rotation.z=dx<0?-.18:.18}
      const body=cyl(.56,.56,1.55,alu,0,1.08,0,g,24),cone=cyl(.02,.56,.95,alu,0,2.33,0,g,24),bottomRing=cyl(.58,.58,.08,brass,0,.32,0,g,24),seam=cyl(.575,.575,.05,brass,0,1.86,0,g,24);
      for(const a of [0,Math.PI]){const s=new THREE.Group();s.position.set(Math.sin(a)*.56,1.3,Math.cos(a)*.56);s.rotation.y=a;g.add(s);const pane=add(new THREE.CircleGeometry(.16,18),glass,0,0,.012,s);const rim=add(new THREE.TorusGeometry(.17,.03,6,18),brass,0,0,.01,s);}
      const top=add(new THREE.CircleGeometry(.07,12),glass,0,2.79,0,g);top.rotation.x=-Math.PI/2;
      const hatch=add(new THREE.PlaneGeometry(.32,.42),new THREE.MeshStandardMaterial({color:0x9aa0a4,metalness:.75,roughness:.3,side:THREE.DoubleSide}),0,2.05,.43,g);hatch.rotation.x=-.53;
      pick([body,cone],'projectile');collider(x,z,1.8,1.8,'the projectile')}

    // ── Twenty Thousand Leagues under the Sea ─────────────────────────────────────────────────────────
    panel('nautilus',(c,W,H)=>{c.fillStyle='#0f2630';c.fillRect(0,0,W,H);const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(80,150,170,.35)');g.addColorStop(1,'rgba(0,0,0,.4)');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.strokeStyle='rgba(160,210,220,.12)';c.lineWidth=1;for(let x=0;x<W;x+=40){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<H;y+=40){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
      const L=W*.78,x0=(W-L)/2,cy=H*.55,r=H*.14;c.fillStyle='#2b3b40';c.strokeStyle='#d9c48c';c.lineWidth=3;c.beginPath();c.moveTo(x0,cy);c.quadraticCurveTo(x0+L*.12,cy-r,x0+L*.22,cy-r);c.lineTo(x0+L*.8,cy-r);c.quadraticCurveTo(x0+L*.92,cy-r,x0+L,cy);c.quadraticCurveTo(x0+L*.92,cy+r,x0+L*.8,cy+r);c.lineTo(x0+L*.22,cy+r);c.quadraticCurveTo(x0+L*.12,cy+r,x0,cy);c.fill();c.stroke();
      c.fillStyle='#2b3b40';c.fillRect(x0+L*.3,cy-r-22,L*.06,22);c.strokeRect(x0+L*.3,cy-r-22,L*.06,22);c.fillRect(x0+L*.64,cy-r-16,L*.04,16);c.strokeRect(x0+L*.64,cy-r-16,L*.04,16);
      c.fillStyle='#ffe1a0';for(const f of [.42,.47,.52,.57])c.beginPath(),c.arc(x0+L*f,cy,r*.22,0,Math.PI*2),c.fill();c.beginPath();c.moveTo(x0+L,cy);c.lineTo(x0+L+30,cy-16);c.lineTo(x0+L+30,cy+16);c.fill();
      c.strokeStyle='#d9c48c';c.lineWidth=2;const by=cy+r+46;c.beginPath();c.moveTo(x0,by);c.lineTo(x0+L,by);c.moveTo(x0,by-10);c.lineTo(x0,by+10);c.moveTo(x0+L,by-10);c.lineTo(x0+L,by+10);c.stroke();title(c,'232 FEET FROM STEM TO STERN',W/2,by+28,26,'#d9c48c');
      const bx=x0-60;c.beginPath();c.moveTo(bx,cy-r);c.lineTo(bx,cy+r);c.moveTo(bx-10,cy-r);c.lineTo(bx+10,cy-r);c.moveTo(bx-10,cy+r);c.lineTo(bx+10,cy+r);c.stroke();c.save();c.translate(bx-24,cy);c.rotate(-Math.PI/2);title(c,'26 FEET',0,0,20,'#d9c48c');c.restore();
      title(c,'THE NAUTILUS',W/2,52,52,'#e8d6a0');title(c,'an elongated cylinder with conical ends · drawn for the library',W/2,98,24,'#b9a874','italic Georgia')},
      8.4,2.8,room.cx,3.5,S-.35,Math.PI,2048);
    function diver(x,z){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI;root.add(g);
      cyl(.42,.48,.12,darkWood,0,.06,0,g,20);cyl(.035,.035,1.5,brass,0,.85,.2,g,8);
      const boots=[];for(const dx of [-.12,.12]){boots.push(boxAt(.17,.14,.3,iron,dx,.19,-.03,g));cyl(.075,.085,.7,canvasCloth,dx,.6,0,g,10)}
      const torso=cyl(.21,.19,.68,canvasCloth,0,1.25,0,g,14);boxAt(.4,.1,.26,rubber,0,.95,0,g);
      for(const dx of [-.26,.26]){const arm=cyl(.065,.06,.62,canvasCloth,dx,1.25,0,g,10);arm.rotation.z=dx<0?-.12:.12;add(new THREE.SphereGeometry(.07,8,6),rubber,dx*1.08,.92,0,g)}
      const collar=cyl(.24,.24,.07,copper,0,1.6,0,g,18),helmet=add(new THREE.SphereGeometry(.25,18,14),copper,0,1.84,0,g);
      for(const a of [0,Math.PI/2,-Math.PI/2]){const p=add(new THREE.CircleGeometry(.075,14),glass,Math.sin(a)*.252,1.84,Math.cos(a)*.252,g);p.rotation.y=a;const rim=add(new THREE.TorusGeometry(.082,.016,6,14),brass,Math.sin(a)*.25,1.84,Math.cos(a)*.25,g);rim.rotation.y=a}
      const tank=boxAt(.36,.5,.18,iron,0,1.3,-.27,g);for(const dx of [-.1,.1]){const pipe=add(new THREE.TorusGeometry(.13,.015,5,10,Math.PI),rubber,dx,1.62,-.18,g);pipe.rotation.y=Math.PI/2}
      const lamp=cyl(.06,.06,.16,brass,.17,1.0,.16,g,10),glow=add(new THREE.CircleGeometry(.045,10),lens,.17,1.0,.241,g);
      pick([torso,helmet,tank],'diving');collider(x,z,1,1,'a diving dress');return g}
    diver(room.cx-5.4,S-.9);diver(room.cx+5.4,S-.9);

    // ── Journey to the Centre of the Earth ───────────────────────────────────────────────────────────────
    panel('waydown',(c,W,H)=>{paper(c,W,H,'#e3d2aa');title(c,'THE WAY DOWN',W/2,46,38);title(c,'from Sneffels to Stromboli',W/2,84,22,'#6a4a2a','italic Georgia');
      const g0=170;c.fillStyle='#9fbfd2';c.fillRect(30,110,W-60,g0-110);
      const bands=['#8a6f4a','#7a5c3a','#6b4c30','#5e4434','#4d3a30','#3f3430'];bands.forEach((col,i)=>{c.fillStyle=col;c.fillRect(30,g0+i*(H-g0-60)/bands.length,W-60,(H-g0-60)/bands.length+1)});
      c.fillStyle='#e8ecef';c.beginPath();c.moveTo(60,g0);c.lineTo(150,g0-48);c.lineTo(175,g0-40);c.lineTo(200,g0-50);c.lineTo(290,g0);c.fill();title(c,'SNEFFELS',175,g0-62,18,'#2a180c');
      c.fillStyle='#8a5a3a';c.beginPath();c.moveTo(W-260,g0);c.lineTo(W-180,g0-44);c.lineTo(W-160,g0-44);c.lineTo(W-80,g0);c.fill();c.fillStyle='rgba(230,120,40,.8)';c.beginPath();c.arc(W-170,g0-52,10,0,Math.PI*2);c.fill();title(c,'STROMBOLI',W-170,g0-74,18,'#2a180c');
      const sy=H*.68;c.fillStyle='#22313a';c.beginPath();c.ellipse(W/2,sy,W*.33,70,0,0,Math.PI*2);c.fill();c.fillStyle='#3d6a78';c.fillRect(W/2-W*.3,sy+8,W*.6,40);title(c,'THE CENTRAL SEA',W/2,sy-24,20,'#d8c8a0');
      c.strokeStyle='#f0e0b0';c.lineWidth=7;c.lineJoin='round';c.beginPath();c.moveTo(175,g0-38);c.lineTo(190,g0+60);c.lineTo(150,g0+170);c.lineTo(230,g0+260);c.lineTo(200,sy-40);c.lineTo(W/2-W*.3,sy);c.stroke();
      c.setLineDash([12,10]);c.beginPath();c.moveTo(W/2-W*.3,sy+20);c.lineTo(W/2+W*.3,sy+20);c.stroke();c.setLineDash([]);c.strokeStyle='#e87a2a';c.beginPath();c.moveTo(W/2+W*.3,sy);c.lineTo(W-200,sy-120);c.lineTo(W-150,g0+120);c.lineTo(W-170,g0-40);c.stroke();
      title(c,'Drawn for the library, not to scale',W/2,H-34,18,'#6a4a2a','italic Georgia')},
      3.2,4.8,room.cx+11.5,3.05,N,0,768);
    // The raft: logs side by side, a mast and a sail.
    {const x=E-1.75,z=room.cz-6.1,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2+.06;root.add(g);
      const logs=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.14,3.2,9),fossil,9),tmp=new THREE.Object3D();for(let i=0;i<9;i++){tmp.position.set(0,.16+((i*7)%3)*.01,-1+i*.25);tmp.rotation.set(0,(i%3-1)*.03,Math.PI/2);tmp.updateMatrix();logs.setMatrixAt(i,tmp.matrix)}g.add(logs);
      for(const dx of [-1.3,1.3])boxAt(.12,.08,2.4,fossil,dx,.32,0,g);const mast=cyl(.06,.07,2.7,fossil,.2,1.66,0,g,8),yard=cyl(.035,.035,1.5,fossil,.2,2.85,0,g,6);yard.rotation.x=Math.PI/2;
      const sail=add(new THREE.PlaneGeometry(1.4,1.7,4,4),new THREE.MeshStandardMaterial({color:0xc7b48a,roughness:.95,side:THREE.DoubleSide}),.24,1.98,0,g);sail.rotation.y=Math.PI/2;const sp=sail.geometry.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,Math.sin((sp.getX(i)/1.4+.5)*Math.PI)*.12);sp.needsUpdate=true;
      const bundle=boxAt(.5,.3,.4,canvasCloth,-.8,.45,.5,g);pick([sail,mast,bundle],'raft');const deckPick=add(new THREE.BoxGeometry(3.2,.34,2.4),new THREE.MeshBasicMaterial({transparent:true,visible:false}),0,.17,0,g);pick(deckPick,'raft');collider(x,z,2.8,3.4,'the raft')}
    // The granite tablet, A. S. in runes on its smoothed face.
    {const x=E-.85,z=room.cz+5.6,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-Math.PI/2+.1;root.add(g);
      const rock=add(new THREE.DodecahedronGeometry(.75,0),granite,0,.55,.1,g);rock.scale.set(1.15,1,.7);
      const tex=canvasTexture((c,W,H)=>{c.fillStyle='#8a847c';c.fillRect(0,0,W,H);for(let i=0;i<500;i++){c.fillStyle=`rgba(${40+Math.random()*60|0},${40+Math.random()*50|0},${40+Math.random()*40|0},.35)`;c.fillRect(Math.random()*W,Math.random()*H,2,2)}c.strokeStyle='#2c2824';c.lineWidth=9;c.lineCap='round';
        c.beginPath();c.moveTo(70,60);c.lineTo(70,200);c.moveTo(70,60);c.lineTo(115,95);c.moveTo(70,110);c.lineTo(115,145);c.stroke();c.beginPath();c.moveTo(190,60);c.lineTo(160,120);c.lineTo(205,140);c.lineTo(175,200);c.stroke()},256,256);
      const face=add(new THREE.PlaneGeometry(.62,.62),new THREE.MeshStandardMaterial({map:tex,roughness:.9}),0,.68,.62,g);face.rotation.x=-.12;pick([rock,face],'tablet');collider(x,z,1.2,1.5,'a granite tablet')}
    // The Professor's kit: a coil of rope, two picks, a Ruhmkorff lamp, the chronometer and a compass.
    {const x=E-.7,z=room.cz+7.9,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-Math.PI/2;root.add(g);
      const chest=boxAt(.9,.45,.5,wood,0,.23,0,g),lid=boxAt(.94,.05,.54,darkWood,0,.47,0,g);for(const dx of [-.3,.3])boxAt(.05,.46,.52,brass,dx,.23,0,g);
      const coil=add(new THREE.TorusGeometry(.2,.06,8,18),rope,-.62,.07,.05,g);coil.rotation.x=Math.PI/2;const coil2=add(new THREE.TorusGeometry(.17,.055,8,18),rope,-.62,.18,.05,g);coil2.rotation.x=Math.PI/2;
      for(const [dx,r] of [[.55,.25],[.7,.4]]){const haft=cyl(.025,.025,1.05,wood,dx,.5,-.12,g,6);haft.rotation.z=r;const head=boxAt(.36,.05,.05,iron,dx-Math.sin(r)*.5,.5+Math.cos(r)*.5,-.12,g);head.rotation.z=r}
      const lampBody=cyl(.07,.07,.22,brass,-.15,.6,.05,g,10),lampLens=add(new THREE.CircleGeometry(.05,10),lens,-.15,.6,.121,g),bag=boxAt(.22,.16,.1,rubber,.05,.57,.05,g);
      const chrono=cyl(.07,.07,.025,brass,.22,.5,.12,g,16);pick([chest,lid,lampBody,coil],'kit');collider(x,z,.9,1.9,'the Professor’s kit')}

    // ── Hetzel's bindings, either side of the engraving on the east wall ────────────────────────────────
    for(const [dz,label] of [[-9.6,'VINGT MILLE LIEUES SOUS LES MERS'],[9.6,'LE TOUR DU MONDE EN QUATRE-VINGTS JOURS']])
      panel('hetzel',(c,W,H)=>{c.fillStyle='#5e2420';c.fillRect(0,0,W,H);c.strokeStyle='#b8964a';c.lineWidth=10;c.strokeRect(24,24,W-48,H-48);c.lineWidth=3;c.strokeRect(44,44,W-88,H-88);
        const gold=c.createLinearGradient(0,0,W,H);gold.addColorStop(0,'#d2b36a');gold.addColorStop(1,'#8f6c30');c.fillStyle=gold;c.font='bold 40px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('VOYAGES',W/2,130);c.fillText('EXTRAORDINAIRES',W/2,180);
        c.beginPath();c.arc(W/2,H/2,118,0,Math.PI*2);c.fill();c.fillStyle='#5e2420';c.beginPath();c.arc(W/2,H/2,104,0,Math.PI*2);c.fill();c.strokeStyle=gold;c.lineWidth=3;for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(W/2,H/2,Math.abs(i)*34+2,104,0,0,Math.PI*2);c.stroke()}for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(W/2-Math.sqrt(104*104-(i*40)**2),H/2+i*40);c.lineTo(W/2+Math.sqrt(104*104-(i*40)**2),H/2+i*40);c.stroke()}
        c.fillStyle='#2c4450';c.fillRect(70,H-300,W-140,64);c.fillStyle=gold;c.font='bold 22px Georgia';const words=label.split(' ');const mid=Math.ceil(words.length/2);c.fillText(words.slice(0,mid).join(' '),W/2,H-280);c.fillText(words.slice(mid).join(' '),W/2,H-254);
        c.font='bold 46px Georgia';c.fillText('J. VERNE',W/2,H-180);c.font='24px Georgia';c.fillText('BIBLIOTHÈQUE D’ÉDUCATION ET DE RÉCRÉATION',W/2,H-118);c.fillText('J. HETZEL ET Cie',W/2,H-84)},
        2.2,3.5,E,3.05,room.cz+dz,-Math.PI/2,640);

    // ── What can be set going ───────────────────────────────────────────────────────────────────────────
    const noRay=m=>{m.raycast=()=>{};return m},ease=q=>q*q*(3-2*q),clamp=q=>Math.max(0,Math.min(1,q));
    // a small board that is written on as things happen
    function board(w,h,x,y,z,px,parent=root){const cv=document.createElement('canvas');cv.width=px;cv.height=Math.round(px*h/w);const tex=new THREE.CanvasTexture(cv);tex.colorSpace=THREE.SRGBColorSpace;
      boxAt(w+.1,h+.1,.06,brass,x,y,z,parent);const face=noRay(add(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map:tex,roughness:.8}),x,y,z+.035,parent));let last='';
      return {face,write(a,b=''){if(last===a+'|'+b)return;last=a+'|'+b;const c=cv.getContext('2d'),W=cv.width,H=cv.height;c.fillStyle='#1b2523';c.fillRect(0,0,W,H);c.strokeStyle='#8a7444';c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);
        c.fillStyle='#e2cf9c';c.textAlign='center';c.textBaseline='middle';let n=H*(b?.42:.5);do{c.font=`bold ${n}px Georgia`;n*=.93}while(c.measureText(a).width>W-40&&n>8);c.fillText(a,W/2,H*(b?.36:.52));if(b){n=H*.24;do{c.font=`italic ${n}px Georgia`;n*=.93}while(c.measureText(b).width>W-40&&n>8);c.fillText(b,W/2,H*.75)}tex.needsUpdate=true}}}

    // Mr Fogg's pin, and the days.
    {const W=2048,H=Math.round(2048*MAP.h/MAP.w),mh=H-180,at=(lo,la)=>[MAP.x+(((lo+180)/360)-.5)*MAP.w,MAP.y+(.5-(110+(78-la)/138*mh)/H)*MAP.h];
      const days=board(2.6,.44,MAP.x,.92,N+.04,512),pin=new THREE.Group();root.add(pin);noRay(cyl(.012,.004,.2,brass,0,0,.1,pin,6)).rotation.x=Math.PI/2;noRay(add(new THREE.SphereGeometry(.055,12,9),std(0x7d2119,{roughness:.45}),0,0,.2,pin));
      const put=(lo,la)=>{const [x,y]=at(lo,la);pin.position.set(x,y,N+.05)};put(-.1,51.5);days.write('DAY 0','The Reform Club, a quarter before nine');
      const say=LEGS.reduce((o,l)=>(o.push(o.at(-1)+l[3]),o),[0]);
      const step=q=>{const d=q*80;let i=0;while(i<LEGS.length-1&&d>=say[i+1])i++;const [name,from,to]=LEGS[i];let f=clamp((d-say[i])/LEGS[i][3]);if(still())f=f>.96?1:0;
        const pts=[from,...(LEGS[i][4]||[]),to];let a=0;const n=pts.length-1;a=Math.min(n-1,Math.floor(f*n));const g=f*n-a,p=pts[a],r=pts[a+1];
        if(r[0]<p[0]-180)g<.5?put(p[0]+(180-p[0])*g*2,p[1]+(r[1]-p[1])*g):put(-180+(r[0]+180)*(g*2-1),p[1]+(r[1]-p[1])*g);else put(p[0]+(r[0]-p[0])*g,p[1]+(r[1]-p[1])*g);
        days.write(`DAY ${Math.floor(d)}`,name)};
      let day=-1;uses.route={time:20,start(){day=-1;showNotice?.('London, the 2nd of October 1872, by the evening train. The pin has a wager on it.',4)},step(t){const q=clamp(t/16);step(q);const d=Math.floor(q*80);if(d!==day){day=d;if(d%4===0)noise(900,.03,'square',.012)}
        if(q===1)days.write('80 DAYS BY HIS COUNT','79 in London: he went to meet the sun')},end(){showNotice?.('Eighty days by Mr Fogg’s count, and seventy-nine by the club’s. He went eastward, and mislaid one.',6)}}}

    // The Moon it is aimed at.
    panel('columbiad',(c,W,H)=>{c.fillStyle='#1a2229';c.fillRect(0,0,W,H);for(let i=0;i<150;i++){c.fillStyle=`rgba(226,214,180,${.2+(i*37%60)/100})`;c.fillRect((i*197)%W,(i*331)%H,1+i%3,1+i%3)}
      const R=W*.31,cx=W/2,cy=H/2,g=c.createRadialGradient(cx-R*.35,cy-R*.35,R*.1,cx,cy,R);g.addColorStop(0,'#ded3b2');g.addColorStop(.7,'#b3a683');g.addColorStop(1,'#6e654f');c.fillStyle=g;c.beginPath();c.arc(cx,cy,R,0,Math.PI*2);c.fill();c.save();c.clip();
      c.fillStyle='rgba(72,66,54,.42)';for(const [x,y,a,b] of [[-.35,-.38,.3,.22],[.12,-.36,.2,.17],[.34,-.1,.2,.16],[-.55,0,.24,.42],[.62,-.3,.1,.13],[-.2,.3,.24,.14],[.5,.12,.12,.18]]){c.beginPath();c.ellipse(cx+x*R,cy+y*R,a*R,b*R,x,0,Math.PI*2);c.fill()}
      for(let i=0;i<70;i++){const a=i*2.4,q=Math.sqrt(i/70)*.96,x=cx+Math.cos(a)*q*R,y=cy+Math.sin(a)*q*R,k=R*(.012+(i*7%9)*.005);c.strokeStyle='rgba(60,52,38,.55)';c.lineWidth=2;c.beginPath();c.arc(x,y,k,0,Math.PI*2);c.stroke();c.strokeStyle='rgba(244,236,208,.5)';c.beginPath();c.arc(x+1.5,y+1.5,k,.3,2.2);c.stroke()}
      c.strokeStyle='rgba(240,230,200,.35)';for(let i=0;i<14;i++){const a=i/14*Math.PI*2;c.beginPath();c.moveTo(cx-R*.08,cy+R*.68);c.lineTo(cx-R*.08+Math.cos(a)*R*.4,cy+R*.68+Math.sin(a)*R*.4);c.stroke()}c.restore();
      c.setLineDash([10,9]);c.strokeStyle='rgba(216,190,120,.6)';c.lineWidth=2;c.beginPath();c.ellipse(cx,cy,W*1/2.7,H*.86/2.7,0,0,Math.PI*2);c.stroke();c.setLineDash([]);title(c,'THE MOON',W/2,H*.055,H*.04,'#d8c48c');title(c,'238,000 miles from this wall, more or less',W/2,H*.95,H*.028,'#b9a874','italic Georgia')},2.7,2.7,room.cx+.75,3.05,N,0,768);

    // The Columbiad: “Thirty-five!—thirty-six!…” and Murchison's finger on the key.
    {const count=board(1.5,.34,GUN.x,.42,N+.04,384);count.write('READY');const H=Math.round(768*GUN.h/GUN.w),y=py=>GUN.y+(.5-py/H)*GUN.h,rest=y(H-160),mouth=y(170);
      const cover=noRay(add(new THREE.PlaneGeometry(.225,.36),new THREE.MeshBasicMaterial({color:0x0c0c0e}),GUN.x,rest,N+.056));cover.visible=false;
      const shell=new THREE.Group();shell.position.set(GUN.x,rest,N+.12);root.add(shell);noRay(cyl(.09,.09,.2,alu,0,-.06,0,shell,14));noRay(cyl(.01,.09,.15,alu,0,.115,0,shell,14));shell.visible=false;
      const soft=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');c.clearRect(0,0,W,H);c.fillStyle=g;c.fillRect(0,0,W,H)},128,128);
      const puff=(color,x,py,z)=>noRay(add(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:soft,color,transparent:true,opacity:0,depthWrite:false}),x,py,z));
      const flash=puff(0xffc070,GUN.x,mouth,N+.16),smoke=[...Array(9)].map((_,i)=>puff(0xb9b2a4,GUN.x+Math.sin(i*2.4)*.2,mouth,N+.2+i*.025));
      const moonAt=[room.cx+.75,3.05],bead=noRay(add(new THREE.SphereGeometry(.035,9,7),std(0xd9c48c,{metalness:.5,roughness:.4,emissive:0x6a5220,emissiveIntensity:.8}),0,0,N+.1));bead.visible=false;
      const WORDS=['THIRTY-FIVE!','THIRTY-SIX!','THIRTY-SEVEN!','THIRTY-EIGHT!','THIRTY-NINE!','FORTY! FIRE!!!'];let said=-1;
      uses.columbiad={time:15,start(){said=-1;cover.visible=shell.visible=true},step(t){const n=Math.min(5,Math.floor(t));if(n!==said){said=n;count.write(WORDS[n]);noise(n<5?520:60,n<5?.05:1.6,n<5?'square':'sawtooth',n<5?.03:.2);if(n===5)noise(38,2.2,'sine',.35)}
        const f=t-5.25;if(f<0){shell.position.set(GUN.x+(still()?0:Math.sin(t*60)*.003*t),rest,N+.12);return}
        const up=f*f*(still()?3:14);shell.position.y=rest+up;shell.visible=rest+up<5.8;flash.scale.setScalar(.4+f*(still()?1:5));flash.material.opacity=(still()?.35:.9)*Math.max(0,1-f*1.6);
        smoke.forEach((m,i)=>{const a=clamp((f-.1-i*.05)/5);m.material.opacity=a>0?.6*Math.sin(Math.min(1,a*5)*Math.PI/2)*(1-a):0;m.scale.setScalar(.4+a*(1.5+i*.14));m.position.set(GUN.x+Math.sin(i*2.4)*(.2+a*1.1),mouth+a*(1.2+(i%3)*.4),N+.2+i*.025)});
        if(f>1.2)count.write('GONE','over there, by the Moon');const o=(f-1.6)/7.6;bead.visible=o>0&&o<1;if(bead.visible){const a=-.9-o*Math.PI*4,far=o<.12?1+(.12-o)*5:o>.88?1+(o-.88)*5:1;bead.position.set(moonAt[0]+Math.cos(a)*1.0*far,moonAt[1]+Math.sin(a)*.86*far,N+.1)}},end(){count.write('READY');cover.visible=shell.visible=bead.visible=false;flash.material.opacity=0;for(const m of smoke)m.material.opacity=0;showNotice?.('It missed. It went round the Moon instead, twice, and home by way of the Pacific. The Gun Club has cast another.',6)}}}

    // The Victoria, moored over the south-east of the floor.
    let balloon;{const x=room.cx+6.6,z=room.cz+4.4,LOW=3.15;balloon=new THREE.Group();balloon.position.set(x,LOW,z);root.add(balloon);
      const silk=new THREE.MeshStandardMaterial({roughness:.8,map:canvasTexture((c,W,H)=>{c.fillStyle='#b7a883';c.fillRect(0,0,W,H);for(let i=0;i<12;i++){c.fillStyle=i%2?'rgba(92,64,38,.30)':'rgba(238,226,190,.22)';c.fillRect(i*W/12,0,W/12,H)}c.strokeStyle='rgba(52,38,22,.7)';c.lineWidth=2;for(let i=-24;i<48;i++){c.beginPath();c.moveTo(i*W/24,0);c.lineTo((i+12)*W/24,H);c.moveTo(i*W/24,0);c.lineTo((i-12)*W/24,H);c.stroke()}c.fillStyle='#6b2a20';c.fillRect(0,H*.47,W,H*.09);c.fillStyle='#e0c98c';c.font=`bold ${H*.07}px Georgia`;c.textAlign='center';c.textBaseline='middle';for(const q of [.25,.75])c.fillText('VICTORIA',W*q,H*.517)},1024,512)});
      const pts=[];for(let i=0;i<=18;i++){const a=i/18;pts.push(new THREE.Vector2(a===0?.13:a===1?.001:.88*Math.pow(Math.sin(Math.PI*(.14+.86*a)),.72)*(a<.35?.62+a*1.086:1),-.95+a*2.1))}
      const bag=add(new THREE.LatheGeometry(pts,28),silk,0,.55,0,balloon),wicker=new THREE.MeshStandardMaterial({roughness:.95,map:canvasTexture((c,W,H)=>{c.fillStyle='#7d5f36';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=8)for(let k=0;k<W;k+=16){c.fillStyle=(k/16+y/8)%2?'#9c7a48':'#5d4526';c.fillRect(k,y+1,15,6)}},128,128)});
      const car=cyl(.3,.25,.36,wicker,0,-1.35,0,balloon,12),rim=noRay(add(new THREE.TorusGeometry(.3,.028,6,18),rope,0,-1.17,0,balloon));rim.rotation.x=Math.PI/2;
      const ropes=new THREE.InstancedMesh(new THREE.CylinderGeometry(.007,.007,1,4),rope,8),o=new THREE.Object3D(),up=new THREE.Vector3(0,1,0);for(let i=0;i<8;i++){const a=i/8*Math.PI*2,p=new THREE.Vector3(Math.cos(a)*.29,-1.17,Math.sin(a)*.29),q=new THREE.Vector3(Math.cos(a)*.5,.02,Math.sin(a)*.5),d=q.clone().sub(p);o.position.copy(p).addScaledVector(d,.5);o.scale.set(1,d.length(),1);o.quaternion.setFromUnitVectors(up,d.normalize());o.updateMatrix();ropes.setMatrixAt(i,o.matrix)}noRay(ropes);balloon.add(ropes);
      const sack=a=>{const m=noRay(add(new THREE.SphereGeometry(.075,9,7),canvasCloth,Math.cos(a)*.34,-1.36,Math.sin(a)*.34,balloon));m.scale.y=1.45;return m};for(let i=0;i<5;i++)sack(i*1.05+.5);
      const loose=noRay(add(new THREE.SphereGeometry(.075,9,7),canvasCloth,x+.34,0,z));loose.scale.y=1.45;const home=()=>loose.position.set(x+.34,balloon.position.y-1.36,z);home();
      pick([bag,car],'balloon');bag.userData.reach=car.userData.reach=8;
      let bumped=false,down=false;uses.balloon={time:17,start(){bumped=down=false},step(t){const fall=LOW-1.36-4.9*t*t;loose.visible=true;if(t<16){if(fall>.1)loose.position.y=fall;else{loose.position.y=.1;if(!down){down=true;noise(70,.18,'sine',.2)}}}
        const rise=ease(clamp((t-.4)/4.5)),sink=ease(clamp((t-10)/6)),y=LOW+1.15*(rise-sink);balloon.position.y=y+(still()?0:Math.sin(t*2)*.02);balloon.rotation.z=still()?0:Math.sin(t*1.7)*.05*Math.max(0,1-t/16);if(t>4.8&&!bumped){bumped=true;noise(140,.12,'triangle',.08);showNotice?.('One bag over the side, and the Victoria is up among the coffers. Africa was higher.',5)}},end(){balloon.position.y=LOW;balloon.rotation.z=0;home()}};
      balloon.userData.drift=t=>{if(!live.balloon&&!still()){balloon.rotation.y=Math.sin(t*.13)*.35;balloon.position.y=LOW+Math.sin(t*.6)*.025;home()}}}

    // The Nautilus, given what a cylinder lacks: a cradle, a keel, plates, the two cages, a rudder and a screw. And a drawer.
    const plinthZ=room.cz-.9;let drawer,nautilusBook,screw;{const g=new THREE.Group();g.position.set(room.cx,1.3,room.cz);root.add(g);const steel=std(0x3a474a,{metalness:.6,roughness:.45});
      for(const dx of [-1,1]){boxAt(.1,.3,.62,darkWood,dx,-.42,0,g);const c=noRay(add(new THREE.TorusGeometry(.4,.035,6,18,Math.PI),brass,dx,0,0,g));c.rotation.set(0,Math.PI/2,Math.PI)}
      noRay(boxAt(3.1,.05,.06,steel,0,-.4,0,g));for(let i=-3;i<=3;i++){const h=noRay(add(new THREE.TorusGeometry(.383,.008,4,22),steel,i*.48,0,0,g));h.rotation.y=Math.PI/2}
      noRay(cyl(.13,.17,.16,steel,-.85,.42,0,g,14));const lamp=noRay(cyl(.1,.12,.14,steel,.85,.41,0,g,14));noRay(add(new THREE.SphereGeometry(.05,9,7),lens,.93,.45,0,g));for(const z of [-.12,.12])noRay(add(new THREE.SphereGeometry(.035,8,6),lens,-.76,.44,z,g));
      const ram=noRay(cyl(.004,.05,.34,steel,-2.12,0,0,g,8));ram.rotation.z=Math.PI/2;screw=new THREE.Group();screw.position.set(2.02,0,0);g.add(screw);for(let i=0;i<4;i++){const b=noRay(boxAt(.02,.24,.1,brass,0,0,0,screw));b.rotation.x=i*Math.PI/2;b.position.set(0,Math.cos(i*Math.PI/2)*.15,Math.sin(i*Math.PI/2)*.15);b.rotation.y=.5}
      const plate=canvasTexture((c,W,H)=>{c.fillStyle='#a98a45';c.fillRect(0,0,W,H);c.strokeStyle='#5a4318';c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2c1f0a';c.textAlign='center';c.textBaseline='middle';c.font=`bold ${H*.4}px Georgia`;c.fillText('NAUTILUS',W/2,H*.38);c.font=`italic ${H*.2}px Georgia`;c.fillText('Mobilis in mobili',W/2,H*.75)},512,128);
      for(const [px,pz,ry] of [[-2.012,0,-Math.PI/2],[0,.912,0]]){const m=noRay(add(new THREE.PlaneGeometry(.9,.225),new THREE.MeshStandardMaterial({map:plate,metalness:.35,roughness:.5}),room.cx+px,.45,room.cz+pz));m.rotation.y=ry}
      drawer=new THREE.Group();drawer.position.set(room.cx,.42,plinthZ);root.add(drawer);const front=boxAt(1.1,.34,.03,wood,0,0,-.016,drawer);noRay(add(new THREE.SphereGeometry(.035,9,7),brass,0,.02,-.05,drawer));
      const inside=new THREE.Group();inside.visible=false;drawer.add(inside);drawer.userData.inside=inside;for(const dx of [-.5,.5])boxAt(.03,.26,.6,wood,dx,0,.3,inside);boxAt(1,.03,.6,baize,0,-.12,.3,inside);
      const cover=canvasTexture((c,W,H)=>{c.fillStyle='#23424a';c.fillRect(0,0,W,H);c.strokeStyle='#c9a24e';c.lineWidth=7;c.strokeRect(16,16,W-32,H-32);c.fillStyle='#d8b566';c.textAlign='center';c.font='bold 27px Georgia';c.fillText('THE SECRET',W/2,80);c.fillText('OF THE ISLAND',W/2,114);c.font='22px Georgia';c.fillText('Jules Verne',W/2,H-40);c.beginPath();c.moveTo(50,H*.66);c.lineTo(96,H*.5);c.lineTo(122,H*.54);c.lineTo(150,H*.44);c.lineTo(206,H*.66);c.fill()},256,352);
      nautilusBook=add(new THREE.BoxGeometry(.4,.09,.54),[darkWood,darkWood,new THREE.MeshStandardMaterial({map:cover,roughness:.8}),darkWood,darkWood,darkWood],0,-.03,.3,inside);nautilusBook.rotation.y=Math.PI;
      nautilusBook.userData={type:'verne-voyages',key:'found',title:'The Secret of the Island',author:'Jules Verne. Left in a drawer of the Nautilus, at the end of a wire.',action:'READ'};front.userData={type:'verne-voyages',key:'drawer',title:'A drawer in the plinth',author:'No handle to speak of, and no lock. It does not open from this side.',action:'TRY IT'};interactables.push(front);picks.push(front)}

    // The telegraph of Lincoln Island, by the door, and its second wire.
    {const x=W0+.62,z=room.cz-6.2,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2;root.add(g);
      const top=boxAt(1.4,.07,.8,darkWood,0,.86,0,g);for(const dx of [-.6,.6])for(const dz of [-.3,.3])cyl(.04,.03,.84,wood,dx,.42,dz,g,8);const base=boxAt(.62,.06,.36,wood,-.2,.93,.05,g);
      for(const dx of [-.32,-.2])cyl(.05,.05,.13,copper,dx,1.02,0,g,14);const arm=boxAt(.3,.02,.05,brass,-.16,1.1,0,g),key=boxAt(.03,.025,.26,brass,.02,.99,.1,g);noRay(add(new THREE.SphereGeometry(.028,8,6),rubber,.02,1.01,.24,g));
      const reel=noRay(cyl(.11,.11,.02,brass,-.5,1.06,.02,g,20));reel.rotation.x=Math.PI/2;for(const dx of [.42,.58])cyl(.07,.07,.2,glass,dx,.99,-.12,g,12);
      const slip=board(1.25,.5,0,1.62,-.42,512,g);slip.write('LINCOLN ISLAND','the corral wire');slip.face.raycast=THREE.Mesh.prototype.raycast;
      const post=cyl(.035,.045,3,wood,.62,1.5,-.42,g,8),knob=noRay(add(new THREE.SphereGeometry(.06,10,8),std(0xd9d2c0,{roughness:.4}),.62,2.7,-.36,g));
      pick([top,base,key,arm,slip.face],'wire');collider(x,z,.9,1.5,'the telegraph');
      // the second wire: from the insulator down to the boards, and over them to the drawer
      const pts=[[x+.06,2.7,z-.62],[x+.3,1.2,z-.66],[x+.62,.03,z-.5],[x+2.2,.02,z+.5],[x+4.2,.02,z-.1],[x+6.4,.02,z+1.5],[x+8.6,.02,z+1.1],[room.cx-1.6,.02,plinthZ-1.5],[room.cx-.2,.02,plinthZ-.8],[room.cx,.03,plinthZ-.14],[room.cx,.3,plinthZ-.05]].map(p=>new THREE.Vector3(...p));
      const curve=new THREE.CatmullRomCurve3(pts,false,'centripetal'),wire=noRay(new THREE.Mesh(new THREE.TubeGeometry(curve,220,.016,5),std(0x5d3a22,{roughness:.7})));wire.name='new-wire';root.add(wire);const total=wire.geometry.index.count;wire.geometry.setDrawRange(0,0);wire.visible=false;
      const spark=noRay(add(new THREE.SphereGeometry(.035,8,6),new THREE.MeshBasicMaterial({color:0xffe2a0}),0,0,0));spark.visible=false;
      let stage=0;const lay=q=>{wire.visible=q>0;wire.geometry.setDrawRange(0,Math.floor(total*q/3)*3)};
      const slide=q=>{drawer.userData.inside.visible=q>0;drawer.position.z=plinthZ-.5*q};
      const settle=()=>{stage=3;lay(1);slide(1);slip.write('FOLLOW THE NEW WIRE','received');if(!interactables.includes(nautilusBook)){interactables.push(nautilusBook);picks.push(nautilusBook)}};
      const MORSE=[1,0,1,1,0,0,1,0,1,0,0,1];let beat=-1;const tap=t=>{const b=Math.floor(t*7);if(b!==beat){beat=b;if(MORSE[b%12]){noise(1250,.03,'square',.03);arm.rotation.z=-.06}else arm.rotation.z=0}};
      uses.wire={time:()=>stage===1?3.4:8,start(){beat=-1;stage=stage===0?1:stage===1?2:3},step(t){if(t<2.6){tap(t);if(!still())reel.rotation.y=t*4;return}arm.rotation.z=0;
          if(stage===1)slip.write('COME TO THE CORRAL','IMMEDIATELY');else if(stage===2){slip.write('FOLLOW THE NEW WIRE');const q=clamp((t-2.8)/4);lay(ease(q));if(q>0&&q<1){spark.visible=true;curve.getPointAt(ease(q),spark.position)}else spark.visible=false;slide(ease(clamp((t-6.9)/1)))}},
        end(){spark.visible=false;if(stage===1)showNotice?.('“Come to the corral immediately.” There is nobody at the other end of this wire. There never has been.',6);else if(stage===2){settle();noise(180,.2,'triangle',.1);try{storage?.setItem('athenaeum-verne-wire','1')}catch{}showNotice?.('“Follow the new wire.” It was not on the floor a moment ago. It goes to the Nautilus.',7)}},
        again:()=>stage===1};
      let kept=false;try{kept=storage?.getItem('athenaeum-verne-wire')==='1'}catch{}if(shown||kept)settle();live.stage=()=>stage}

    function press(key){const u=uses[key];if(!u||live[key])return false;live[key]={from:null};u.start?.();for(const m of picks)if(m.userData.key===key)m.userData.action='WAIT';return true}
    const verb=(key,text)=>{for(const m of picks)if(m.userData.key===key)m.userData.action=text};
    function interact(focus){const d=focus?.userData;if(d?.type!=='verne-voyages')return false;const key=d.key;
      if(key==='found'){openBook?.(...PASSAGES.wire);return true}
      if(key==='drawer'){if(live.stage()<3)showNotice?.('It is shut from the inside. Somebody aboard would have to be told that you are here.',5);else showNotice?.('The drawer is open. The book in it is for whoever follows the wire.',4);return true}
      if(live[key]&&key in uses)return true;const u=uses[key];
      if(u&&!(u.until>now)&&!(key==='wire'&&live.stage()===3)){press(key);return true}
      const card=CARDS[key],[id,passage]=PASSAGES[key]||[];
      showCard?.({kicker:card.kicker,title:card.title,text:card.text,go:id&&openBook?()=>openBook(id,passage):undefined,label:id?`Read ${TITLES[id]}`:'',note:''});return true}
    function update(t,dt){now=t;if(!still())screw.rotation.x+=Math.min(.1,dt||0)*.9;balloon.userData.drift(t);
      for(const key in uses){const u=uses[key],run=live[key];if(run){run.from??=now;const at=now-run.from,long=typeof u.time==='function'?u.time():u.time;u.step(Math.min(at,long));if(at>=long){live[key]=null;u.end?.();if(u.again?.())verb(key,VERBS[key]);else{u.until=now+25;verb(key,'LOOK')}}}
        else if(u.until&&now>u.until){u.until=0;if(!(key==='wire'&&live.stage()===3))verb(key,VERBS[key])}}}
    if(live.stage()===3)verb('wire','LOOK');
    return {root,interact,picks,update,press,stage:()=>live.stage(),busy:()=>Object.keys(uses).filter(k=>live[k])};
  };
  window.createVerneVoyages.CARDS=CARDS;window.createVerneVoyages.PASSAGES=PASSAGES;window.createVerneVoyages.BOOKS=BOOKS;window.createVerneVoyages.LEGS=LEGS;
})();
