// The Extraordinary Voyages, furnished (14 December 2026, the owner's wish: the room was mostly empty). The room
// (game.js's theme room `verne`, x 184–256, z 46–94) had its shelves at the west end, the model Nautilus in the
// middle and nothing along the east forty metres of either long wall. Four voyages now stand there, each against a
// wall so the middle stays clear:
//   north wall, Around the World in Eighty Days (103): Fogg's route drawn on a map of the world, the whist table
//     with two chairs (seats) and Passepartout's carpet-bag;
//   north wall, From the Earth to the Moon (83): a section of the Columbiad's well at Stones Hill and the projectile
//     on a cradle;
//   south wall, Twenty Thousand Leagues under the Sea (164): the Nautilus in profile at 232 feet by 26, between two
//     diving dresses on stands;
//   south wall, Journey to the Centre of the Earth (18857): a section of the way down, from Sneffels to Stromboli,
//     the raft of fossil wood, the granite tablet with Saknussemm's initials and the Professor's kit;
// and on the east wall, either side of the engraving, two panels after Hetzel's red and gold bindings. Everything
// is drawn by the library (canvas textures, no files) and adds no light. Each card says only what its book says,
// and opens the book at the place (`PASSAGES`, each checked against the bundled text by verne-voyages.test.cjs).
(function(){
  const BOOKS={eighty:103,moon:83,leagues:164,centre:18857};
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
    kit:[BOOKS.centre,'Two Ruhmkorff coils']
  };
  const TITLES={[BOOKS.eighty]:'Around the World in Eighty Days',[BOOKS.moon]:'From the Earth to the Moon',[BOOKS.leagues]:'Twenty Thousand Leagues under the Sea',[BOOKS.centre]:'Journey to the Centre of the Earth'};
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
    hetzel:{kicker:'Voyages extraordinaires',title:'After Hetzel’s bindings',
      text:'Verne’s books were published in Paris by Pierre-Jules Hetzel, who gathered them as the Voyages extraordinaires and bound them as presents in red cloth stamped in gold and colours. These two panels are the library’s own, after that style; the real covers are not copied.'}
  };

  window.createVerneVoyages=function(options){
    const {THREE,scene,MAT,interactables,collider,canvasTexture,chair,showCard,openBook,room}=options;
    const root=new THREE.Group();root.name='verne-voyages';scene.add(root);
    // the south wall carries the library's wainscot (game.js's publicDado, 2.2 m high), so pictures there stand in front of it
    const N=room.cz-room.d/2+.23,S=room.cz+room.d/2-.23,E=room.cx+room.w/2-.23;
    const std=(color,extra={})=>new THREE.MeshStandardMaterial(Object.assign({color,roughness:.75},extra));
    const brass=MAT?.brass||std(0xb08d4a,{metalness:.6,roughness:.4}),darkWood=MAT?.darkWood||std(0x2c1a10),wood=MAT?.wood||std(0x5a3a22);
    const iron=std(0x34383a,{metalness:.55,roughness:.55}),copper=std(0xb0643a,{metalness:.6,roughness:.38}),canvasCloth=std(0x6d6250,{roughness:.95}),
      rubber=std(0x2a2622,{roughness:.9}),glass=std(0x1b3c45,{emissive:0x0d2a33,emissiveIntensity:.6,metalness:.3,roughness:.2}),
      lens=std(0xfff1c0,{emissive:0xffd98a,emissiveIntensity:.9}),alu=std(0xb9bec2,{metalness:.7,roughness:.32}),
      baize=std(0x1f4a2c,{roughness:.95}),granite=std(0x6e6862,{roughness:.95}),fossil=std(0x4a3a2a,{roughness:.9}),rope=std(0x9a8358,{roughness:.95});
    const picks=[];
    const add=(geo,mat,x,y,z,parent=root)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
    const boxAt=(w,h,d,mat,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
    const cyl=(rt,rb,h,mat,x,y,z,parent,seg=16)=>add(new THREE.CylinderGeometry(rt,rb,h,seg),mat,x,y,z,parent);
    const pick=(meshes,key)=>{const card=CARDS[key];for(const m of [].concat(meshes)){m.userData={type:'verne-voyages',key,title:card.title,author:card.kicker,action:'LOOK'};interactables.push(m);picks.push(m)}};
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
    panel('route',(c,W,H)=>{paper(c,W,H);const top=110,mh=H-top-70,lon=x=>(x+180)/360*W,lat=y=>top+(78-y)/(78+60)*mh;
      c.fillStyle='#c9d6cf';c.fillRect(30,top,W-60,mh);c.strokeStyle='#6c5a3e';c.lineWidth=3;c.strokeRect(30,top,W-60,mh);
      c.strokeStyle='rgba(80,70,50,.25)';c.lineWidth=1;for(let x=-150;x<=150;x+=30){c.beginPath();c.moveTo(lon(x),top);c.lineTo(lon(x),top+mh);c.stroke()}for(let y=-60;y<=75;y+=15){c.beginPath();c.moveTo(30,lat(y));c.lineTo(W-30,lat(y));c.stroke()}
      c.fillStyle='#d9c08b';c.strokeStyle='#7a6440';c.lineWidth=1.5;for(const poly of (window.ATHENAEUM_LAND||[])){if(poly.some(p=>p[1]<-62))continue;c.beginPath();poly.forEach(([x,y],i)=>i?c.lineTo(lon(x),lat(Math.max(-60,y))):c.moveTo(lon(x),lat(Math.max(-60,y))));c.closePath();c.fill();c.stroke()}
      // the route, eastward; the Pacific crossing runs off the right edge and in again at the left
      c.strokeStyle='#9b2a1e';c.lineWidth=5;c.setLineDash([18,10]);for(let i=0;i<ROUTE.length-1;i++){const [,x1,y1]=ROUTE[i],[,x2,y2]=ROUTE[i+1];c.beginPath();if(x2<x1-100){c.moveTo(lon(x1),lat(y1));c.lineTo(W-30,lat((y1+y2)/2));c.moveTo(30,lat((y1+y2)/2));c.lineTo(lon(x2),lat(y2))}else{c.moveTo(lon(x1),lat(y1));c.lineTo(lon(x2),lat(y2))}c.stroke()}c.setLineDash([]);
      c.font='bold 17px Georgia';for(const [name,x,y] of ROUTE.slice(0,-1)){c.fillStyle='#9b2a1e';c.beginPath();c.arc(lon(x),lat(y),7,0,Math.PI*2);c.fill();if(name==='PARIS'||name==='LIVERPOOL')continue;c.fillStyle='#3a2414';c.textAlign=x>100?'right':'left';c.fillText(name,lon(x)+(x>100?-12:12),lat(y)+(name==='LONDON'?-16:name==='SINGAPORE'?18:-14))}
      title(c,'THE ROUTE OF MR PHILEAS FOGG',W/2,48,44);title(c,'From the 2nd of October to the 21st of December 1872',W/2,90,24,'#6a4a2a','italic Georgia');title(c,'Drawn for the library',W-130,H-32,18,'#6a4a2a','italic Georgia')},
      9,4.4,room.cx+9,3.3,N,0,2048);
    // The whist table, a hand laid out on the baize.
    {const x=room.cx+9,z=N+4.4,t=new THREE.Group();t.position.set(x,0,z);root.add(t);
      const top=boxAt(1.5,.08,1.5,darkWood,0,.78,0,t),felt=boxAt(1.3,.012,1.3,baize,0,.826,0,t);for(const dx of [-.62,.62])for(const dz of [-.62,.62])cyl(.05,.04,.76,wood,dx,.38,dz,t,8);
      const cardTex=canvasTexture((c,W,H)=>{c.fillStyle='#f4ecd8';c.fillRect(0,0,W,H);c.strokeStyle='#8a7a5a';c.lineWidth=3;c.strokeRect(3,3,W-6,H-6);c.fillStyle='#a51d1d';c.font='bold 44px Georgia';c.textAlign='center';c.fillText('♥',W/2,H/2+14)},64,96),back=canvasTexture((c,W,H)=>{c.fillStyle='#2a3f6a';c.fillRect(0,0,W,H);c.strokeStyle='#d8c58a';c.lineWidth=3;c.strokeRect(6,6,W-12,H-12);for(let i=10;i<W;i+=10){c.beginPath();c.moveTo(i,6);c.lineTo(W-6,H-i*H/W);c.stroke()}},64,96);
      const face=new THREE.MeshStandardMaterial({map:cardTex,roughness:.6}),rear=new THREE.MeshStandardMaterial({map:back,roughness:.6}),cg=new THREE.PlaneGeometry(.11,.16);
      for(let i=0;i<4;i++){const m=add(cg,face,-.12+i*.08,.834,.05+Math.abs(i-1.5)*.02,t);m.rotation.set(-Math.PI/2,0,(i-1.5)*.25)}
      for(const [dx,dz,r] of [[-.4,0,.3],[.4,0,-.2],[0,-.42,1.4],[0,.42,1.7]])for(let i=0;i<3;i++){const m=add(cg,rear,dx+i*.012,.834+i*.002,dz,t);m.rotation.set(-Math.PI/2,0,r)}
      pick([top,felt],'whist');collider(x,z,1.6,1.6,'whist table');
      if(chair){chair(x-1.75,z,-Math.PI/2,{model:'painted',title:'A chair at Fogg’s whist table',author:'Sit, and read Around the World in Eighty Days',bookIds:[BOOKS.eighty]});chair(x+1.75,z,Math.PI/2,{model:'painted',title:'A chair at Fogg’s whist table',author:'Sit, and read Around the World in Eighty Days',bookIds:[BOOKS.eighty]})}}
    // Passepartout's carpet-bag, against the wall by the map.
    {const x=room.cx+15.4,z=N+.75,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=.25;root.add(g);
      const tex=canvasTexture((c,W,H)=>{c.fillStyle='#6a2420';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=32)for(let x=0;x<W;x+=32){c.fillStyle=(x+y)%64?'#b4853a':'#2f4a3a';c.beginPath();c.arc(x+16,y+16,9,0,Math.PI*2);c.fill();c.strokeStyle='#d8b56a';c.lineWidth=2;c.strokeRect(x+4,y+4,24,24)}},128,128);
      const bag=add(new THREE.CylinderGeometry(.3,.3,.75,14,1,false,0,Math.PI),new THREE.MeshStandardMaterial({map:tex,roughness:.85}),0,.02,0,g);bag.rotation.z=Math.PI/2;bag.scale.set(1,1,.75);
      const base=boxAt(.75,.05,.44,rubber,0,.02,0,g);for(const dx of [-.14,.14]){const h=add(new THREE.TorusGeometry(.12,.018,6,12,Math.PI),rubber,dx,.32,0,g);h.rotation.y=Math.PI/2}
      const clasp=boxAt(.7,.04,.05,brass,0,.32,0,g);pick([bag,base],'bag');collider(x,z,.9,.7,'carpet-bag')}

    // ── From the Earth to the Moon ─────────────────────────────────────────────────────────────────────
    panel('columbiad',(c,W,H)=>{paper(c,W,H,'#e6d8b4');title(c,'THE COLUMBIAD',W/2,46,40);title(c,'Stones Hill, Florida',W/2,84,22,'#6a4a2a','italic Georgia');
      const g0=170;c.fillStyle='#9fc4d6';c.fillRect(30,110,W-60,g0-110);c.fillStyle='#7d6a4c';c.fillRect(30,g0,W-60,H-g0-60);
      for(let y=g0+30;y<H-60;y+=46){c.strokeStyle='rgba(50,35,20,.35)';c.lineWidth=2;c.beginPath();c.moveTo(30,y);for(let x=30;x<W-30;x+=40)c.lineTo(x,y+Math.sin(x*.05+y)*5);c.stroke()}
      const cx=W/2,bore=70,wall=46,bottom=H-120;c.fillStyle='#8f8f8a';c.fillRect(cx-bore/2-wall-26,g0,26,bottom-g0+30);c.fillRect(cx+bore/2+wall,g0,26,bottom-g0+30);
      c.fillStyle='#4b4d50';c.fillRect(cx-bore/2-wall,g0,wall,bottom-g0);c.fillRect(cx+bore/2,g0,wall,bottom-g0);c.fillRect(cx-bore/2-wall,bottom,bore+wall*2,40);
      c.fillStyle='#1d1f22';c.fillRect(cx-bore/2,g0,bore,bottom-g0);c.fillStyle='#c9ccd0';c.beginPath();c.moveTo(cx-28,bottom);c.lineTo(cx-28,bottom-60);c.lineTo(cx,bottom-100);c.lineTo(cx+28,bottom-60);c.lineTo(cx+28,bottom);c.fill();
      c.strokeStyle='#3a2414';c.lineWidth=2;const ax=cx+bore/2+wall+70;c.beginPath();c.moveTo(ax,g0);c.lineTo(ax,bottom);c.moveTo(ax-10,g0);c.lineTo(ax+10,g0);c.moveTo(ax-10,bottom);c.lineTo(ax+10,bottom);c.stroke();
      c.save();c.translate(ax+26,(g0+bottom)/2);c.rotate(-Math.PI/2);title(c,'900 FEET',0,0,26,'#2a180c');c.restore();
      title(c,'bore 9 feet · walls 6 feet',W/2,H-80,22,'#2a180c','italic Georgia');title(c,'Drawn for the library, not to scale',W/2,H-36,18,'#6a4a2a','italic Georgia')},
      2.6,4.8,room.cx+21.5,3.05,N,0,768);
    {const x=room.cx+26.2,z=N+2.3,g=new THREE.Group();g.position.set(x,0,z);root.add(g);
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
      8.4,2.8,room.cx+6.5,3.5,S-.35,Math.PI,2048);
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
    diver(room.cx+.6,S-.9);diver(room.cx+12.4,S-.9);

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
      3.2,4.8,room.cx+30.5,3.1,S-.35,Math.PI,768);
    // The raft: logs side by side, a mast and a sail.
    {const x=room.cx+23,z=S-2.3,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=.12;root.add(g);
      const logs=new THREE.InstancedMesh(new THREE.CylinderGeometry(.13,.14,3.2,9),fossil,9),tmp=new THREE.Object3D();for(let i=0;i<9;i++){tmp.position.set(0,.16+((i*7)%3)*.01,-1+i*.25);tmp.rotation.set(0,(i%3-1)*.03,Math.PI/2);tmp.updateMatrix();logs.setMatrixAt(i,tmp.matrix)}g.add(logs);
      for(const dx of [-1.3,1.3])boxAt(.12,.08,2.4,fossil,dx,.32,0,g);const mast=cyl(.06,.07,2.7,fossil,.2,1.66,0,g,8),yard=cyl(.035,.035,1.5,fossil,.2,2.85,0,g,6);yard.rotation.x=Math.PI/2;
      const sail=add(new THREE.PlaneGeometry(1.4,1.7,4,4),new THREE.MeshStandardMaterial({color:0xc7b48a,roughness:.95,side:THREE.DoubleSide}),.24,1.98,0,g);sail.rotation.y=Math.PI/2;const sp=sail.geometry.attributes.position;for(let i=0;i<sp.count;i++)sp.setZ(i,Math.sin((sp.getX(i)/1.4+.5)*Math.PI)*.12);sp.needsUpdate=true;
      const bundle=boxAt(.5,.3,.4,canvasCloth,-.8,.45,.5,g);pick([sail,mast,bundle],'raft');const deckPick=add(new THREE.BoxGeometry(3.2,.34,2.4),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}),0,.17,0,g);pick(deckPick,'raft');collider(x,z,3.5,2.8,'the raft')}
    // The granite tablet, A. S. in runes on its smoothed face.
    {const x=room.cx+17.3,z=S-1,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI+.1;root.add(g);
      const rock=add(new THREE.DodecahedronGeometry(.75,0),granite,0,.55,.1,g);rock.scale.set(1.15,1,.7);
      const tex=canvasTexture((c,W,H)=>{c.fillStyle='#8a847c';c.fillRect(0,0,W,H);for(let i=0;i<500;i++){c.fillStyle=`rgba(${40+Math.random()*60|0},${40+Math.random()*50|0},${40+Math.random()*40|0},.35)`;c.fillRect(Math.random()*W,Math.random()*H,2,2)}c.strokeStyle='#2c2824';c.lineWidth=9;c.lineCap='round';
        c.beginPath();c.moveTo(70,60);c.lineTo(70,200);c.moveTo(70,60);c.lineTo(115,95);c.moveTo(70,110);c.lineTo(115,145);c.stroke();c.beginPath();c.moveTo(190,60);c.lineTo(160,120);c.lineTo(205,140);c.lineTo(175,200);c.stroke()},256,256);
      const face=add(new THREE.PlaneGeometry(.62,.62),new THREE.MeshStandardMaterial({map:tex,roughness:.9}),0,.68,.62,g);face.rotation.x=-.12;pick([rock,face],'tablet');collider(x,z,1.5,1.2,'a granite tablet')}
    // The Professor's kit: a coil of rope, two picks, a Ruhmkorff lamp, the chronometer and a compass.
    {const x=room.cx+20.2,z=S-.8,g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      const chest=boxAt(.9,.45,.5,wood,0,.23,0,g),lid=boxAt(.94,.05,.54,darkWood,0,.47,0,g);for(const dx of [-.3,.3])boxAt(.05,.46,.52,brass,dx,.23,0,g);
      const coil=add(new THREE.TorusGeometry(.2,.06,8,18),rope,-.62,.07,.05,g);coil.rotation.x=Math.PI/2;const coil2=add(new THREE.TorusGeometry(.17,.055,8,18),rope,-.62,.18,.05,g);coil2.rotation.x=Math.PI/2;
      for(const [dx,r] of [[.55,.25],[.7,.4]]){const haft=cyl(.025,.025,1.05,wood,dx,.5,-.12,g,6);haft.rotation.z=r;const head=boxAt(.36,.05,.05,iron,dx-Math.sin(r)*.5,.5+Math.cos(r)*.5,-.12,g);head.rotation.z=r}
      const lampBody=cyl(.07,.07,.22,brass,-.15,.6,.05,g,10),lampLens=add(new THREE.CircleGeometry(.05,10),lens,-.15,.6,.121,g),bag=boxAt(.22,.16,.1,rubber,.05,.57,.05,g);
      const chrono=cyl(.07,.07,.025,brass,.22,.5,.12,g,16);pick([chest,lid,lampBody,coil],'kit');collider(x,z,1.9,.9,'the Professor’s kit')}

    // ── Hetzel's bindings, either side of the engraving on the east wall ────────────────────────────────
    for(const [dz,label] of [[-9,'VINGT MILLE LIEUES SOUS LES MERS'],[9,'LE TOUR DU MONDE EN QUATRE-VINGTS JOURS']])
      panel('hetzel',(c,W,H)=>{c.fillStyle='#8c1d1a';c.fillRect(0,0,W,H);c.strokeStyle='#d6ae4e';c.lineWidth=10;c.strokeRect(24,24,W-48,H-48);c.lineWidth=3;c.strokeRect(44,44,W-88,H-88);
        const gold=c.createLinearGradient(0,0,W,H);gold.addColorStop(0,'#f2d27a');gold.addColorStop(1,'#a87a2a');c.fillStyle=gold;c.font='bold 40px Georgia';c.textAlign='center';c.textBaseline='middle';c.fillText('VOYAGES',W/2,130);c.fillText('EXTRAORDINAIRES',W/2,180);
        c.beginPath();c.arc(W/2,H/2,118,0,Math.PI*2);c.fill();c.fillStyle='#8c1d1a';c.beginPath();c.arc(W/2,H/2,104,0,Math.PI*2);c.fill();c.strokeStyle=gold;c.lineWidth=3;for(let i=-3;i<=3;i++){c.beginPath();c.ellipse(W/2,H/2,Math.abs(i)*34+2,104,0,0,Math.PI*2);c.stroke()}for(let i=-2;i<=2;i++){c.beginPath();c.moveTo(W/2-Math.sqrt(104*104-(i*40)**2),H/2+i*40);c.lineTo(W/2+Math.sqrt(104*104-(i*40)**2),H/2+i*40);c.stroke()}
        c.fillStyle='#2f5f8a';c.fillRect(70,H-300,W-140,64);c.fillStyle=gold;c.font='bold 22px Georgia';const words=label.split(' ');const mid=Math.ceil(words.length/2);c.fillText(words.slice(0,mid).join(' '),W/2,H-280);c.fillText(words.slice(mid).join(' '),W/2,H-254);
        c.font='bold 46px Georgia';c.fillText('J. VERNE',W/2,H-180);c.font='24px Georgia';c.fillText('BIBLIOTHÈQUE D’ÉDUCATION ET DE RÉCRÉATION',W/2,H-118);c.fillText('J. HETZEL ET Cie',W/2,H-84)},
        2.2,3.5,E,3.05,room.cz+dz,-Math.PI/2,640);

    function interact(focus){const d=focus?.userData;if(d?.type!=='verne-voyages')return false;const card=CARDS[d.key],[id,passage]=PASSAGES[d.key]||[];
      showCard?.({kicker:card.kicker,title:card.title,text:card.text,go:id&&openBook?()=>openBook(id,passage):undefined,label:id?`Read ${TITLES[id]}`:'',note:''});return true}
    return {root,interact,picks};
  };
  window.createVerneVoyages.CARDS=CARDS;window.createVerneVoyages.PASSAGES=PASSAGES;window.createVerneVoyages.BOOKS=BOOKS;
})();
