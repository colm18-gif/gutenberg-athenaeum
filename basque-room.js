// The Basque Room: the sukalde, the great kitchen and living room, of a Basque farmhouse (a baserri) on a winter night,
// which the library keeps for its books in Basque and about the Basques. Its door is in the Long Corridor's north branch,
// the fifth bay of its north wall (long-corridor.js hands over `basqueDoor`): a green planked door under a carved lintel
// with a lauburu. The room itself stands far out (x 4200, z −300), is built when the reader comes near the door or goes
// in, and is freed 25 s after they leave. `?room=basque` (`euskara`, `euskal-herria`, `baserri`, `axular`, `gero`,
// `txalaparta`).
//
// Inside: whitewash between oak posts and beams, a flagged floor, a wide open hearth with a low fire (its glow flickers;
// the room's one light is the oil lamp over the table), a long table with two benches (seats), a txalaparta on its
// trestles (four sticks; struck, it plays a few bars of two players' answering beats on game.js's `sound`), a window on
// the village square with its frontón, the church tower and the hills under the moon (painted; no light), a framed title
// page of Etxepare's book of 1545 (drawn by the library, and saying so), a makila and a txapela on pegs by the door.
// Shelves: in Basque left of the hearth
// (`basque-euskara`, from Wikiteka, the Basque Wikisource), the Basque Country in English on the west wall
// (`basque-country`), in Spanish right of the hearth (`basque-erdaraz`) and in French on the south wall
// (`basque-frantsesez`). Gutenberg has no book in Basque; the room's cards say so.
//
// The secret is the carved chest (kutxa) by the hearth. Someone has chalked GERO on its lid: later, the title of Axular's
// book of 1643 against putting things off. Twice the lid will not lift; the third time it does, and in the chest is the
// first book ever printed in Basque, Etxepare's Linguae vasconum primitiae (Bordeaux, 1545; `basque-etxepare`), found
// once, found for good (athenaeum-basque-etxepare; ?etxepare shows it). Every quotation (`QUOTES`) is checked against
// the bundled text by a test. Cards keep to what is well attested.
//
// Pelota (5 December 2026, the owner's wish): five photographs and postcards of about 1900 to 1906, public domain, fetched
// by scripts/fetch-maps.mjs into assets/pictures (basque-*) and looked at: Chiquito de Cambo fitting his chistera and his
// match with Héguy at the Fronton du Brun, Arruty at Neuilly in 1904, the fronton at Neuilly in the Games of 1900, and the
// fronton at Saint-Jean-de-Luz. LOOK CLOSELY opens each large in the picture card (game.js's `showRoomPicture`).
// Beside them, on the east wall north of the window, a drawn panel, ÉIRE · EUSKADI: Irish handball and Basque pelota from
// 1932 to 2012, and Tom O'Connor of Dungarvan, International Officer of Irish handball on the delegation of 2002, to whom the librarian
// dedicates the corner. Its card (`IRELAND`) says only what HoganStand (20 June 2006), the Irish Examiner (29 September
// 2004), the Basque Pelota Federation (EEPF, which checked the panel and added 2012, 7 December 2026), the Eirball
// archive and his own history of handball (kept by US Handball, which its button opens, game.js's
// `openLinkCard`) say, each read through the Catalogue lookup's `page` line.
(function(){
  'use strict';

  const GROUPS=[
    {key:'basque-euskara',name:'EUSKARAZ',sub:'In Basque · from Wikiteka',wall:'north',along:-3.85,length:2.3},
    {key:'basque-country',name:'EUSKAL HERRIA',sub:'The Basque Country, in English',wall:'west',along:0,length:6.4,max:14},
    {key:'basque-erdaraz',name:'GAZTELANIAZ',sub:'In Spanish',wall:'north',along:3.65,length:2.7},
    {key:'basque-frantsesez',name:'FRANTSESEZ',sub:'In French',wall:'south',along:3.2,length:2.6}
  ];
  // Words from the books themselves, as Wikiteka gives them.
  const QUOTES={
    // The title page of Gero (1643): what its first part shows.
    gero:'cenbat calte eguiten duen, luçamendutan ibiltceac, egitecoen gueroco utzteac',
    // Etxepare's Kontrapas and Sautrela (1545), to the language itself, in the book's own spelling.
    out:'Heuſcara ialgui adi cãpora',
    square:'Ialgui adi plaçara',
    dance:'Heuſcara da campora, eta goacen oro dançara',
    // The book's last line, under the Sautrela.
    motto:'DEBILE PRINCIPIVM MELIOR FORTVNA SEQVATVR'
  };
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['The Basque Room','The kitchen of a Basque farmhouse on a winter night, the fire banked and the lamp lit over the table. The library keeps its books in Basque here, and its books about the Basques in English, Spanish and French. Basque, euskara, is spoken on both sides of the western Pyrenees, in Spain and in France, and is related to no other language known.'],
    euskara:['Books in Basque','Project Gutenberg has no book in Basque. These come from Wikiteka, the Basque Wikisource, where volunteers have transcribed the old books page by page: Axular’s Gero of 1643 and Txomin Agirre’s Garoa of 1912.'],
    hearth:['The hearth','A wide open hearth with the fire banked for the night. In the old farmhouses the kitchen was the one warm room, and the family sat round its fire in the evenings.'],
    kutxa:['The chest',`A chest of oak, carved with a lauburu, the Basque cross of four curling heads. Someone has chalked GERO on the lid: later. Gero is the title of the book Pedro Agerre, called Axular, the priest of Sare, printed at Bordeaux in 1643, and its first part shows, as its title page says, ${q('gero')}: how much harm is done by delay, by leaving for later what is to be done.`],
    table:['The table','A long table scrubbed white, with a loaf, a cheese, a jug of cider and two bowls.'],
    txalaparta:['The txalaparta','Planks laid across two trestles on beds of maize husks, and four sticks. Two players stand on either side and strike the planks upright, in turn, one answering the other. It was played at farmhouse gatherings, the cider-making among them, and it nearly died out before players took it up again in the second half of the twentieth century.'],
    window:['The window','The square of the village at night: the frontón, the high wall the pelota is played against, the church tower behind it and the hills under the moon. Drawn for the library.'],
    etxepare:['Linguae vasconum primitiae, 1545',`The first book printed in Basque, Bernart Etxepare’s poems, printed at Bordeaux in 1545: its title, and under it the line it ends with, ${q('motto')}, a weak beginning; may better fortune follow. Drawn for the library. Etxepare was a priest in Lower Navarre.`],
    makila:['A makila and a txapela','A walking stick of medlar wood with a brass grip, and a black beret, on their pegs by the door.'],
    lamp:['The lamp','An oil lamp hung on a chain over the table.'],
    found:['Linguae vasconum primitiae',`The first book ever printed in Basque, at Bordeaux in 1545: the poems of Bernart Etxepare, a priest of Lower Navarre, of love and of faith, and at the end, of the Basque language itself, now that it is printed: ${q('out')}, Basque, go out; ${q('square')}, go out into the square; ${q('dance')}, Basque is out in the world, and let us all go to the dance. Its Latin title means the first fruits of the Basque tongue.`]
  };
  // The pelota pictures: where each hangs (wall, distance along it from the room's centre, width) and its card.
  const PICTURES={
    chistera:{file:'basque-chistera',aspect:1.59,wall:'south',along:-4.5,width:.66,credit:'Biarritz: Chiquito de Cambo ajustant sa chistera, a postcard of the early twentieth century (Édition du Magasin Au Souvenir, Biarritz). Bibliothèque nationale de France. Public domain, from Wikimedia Commons.'},
    arruty:{file:'basque-arruty',aspect:.73,wall:'south',along:-3.1,width:1.1,credit:'Arruty, joueur de pelote basque, a press photograph by Agence Rol, 1904. Bibliothèque nationale de France. Public domain, from Wikimedia Commons.'},
    partie:{file:'basque-partie',aspect:.65,wall:'west',along:3.15,width:1.3,credit:'Environs de Biarritz: Fronton du Brun, partie de pelote, Chiquito et Héguy, a postcard of the early twentieth century (Édition du Magasin Au Souvenir, Biarritz). Bibliothèque nationale de France. Public domain, from Wikimedia Commons.'},
    saintjean:{file:'basque-saint-jean',aspect:.62,wall:'west',along:-3.15,width:1.3,credit:'Saint-Jean-de-Luz: le Fronton, a postcard by Marcel Delboy, about 1900 to 1905. Public domain, from Wikimedia Commons.'},
    neuilly:{file:'basque-neuilly',aspect:.59,wall:'east',along:3.4,width:1,credit:'Le Fronton de Neuilly during the Paris Games of 1900, from Le Sport universel illustré. Public domain, from Wikimedia Commons.'},
    // The owner's own photograph (6 December 2026), not from Commons: on the east wall south of the window, over the txalaparta.
    tyrone:{file:'basque-tyrone-2005',aspect:.75,wall:'east',along:1.15,width:1.05,family:true,credit:'A photograph of the Basque players’ visit to Tyrone in 2005.'}
  };
  const PICTURE_CARDS={
    plate:['Pilota','Pelota, in Basque pilota: a ball struck against a wall, by hand or with a bat or a basket. Basque villages have their frontón, and the first were usually the wall of the church. These photographs and postcards are of about 1900, when the great players, Chiquito de Cambo among them, were the best-paid sportsmen of their time.'],
    chistera:['Chiquito de Cambo fits his chistera','Joseph Apesteguy of Cambo-les-Bains, born in 1881 and called Chiquito de Cambo, the most famous player of his day, at Biarritz. The chistera is the long basket of wicker strapped to the hand, to catch the ball and throw it at the wall; it came into the game about the middle of the nineteenth century. A postcard of the early twentieth century.'],
    arruty:['Arruty','A pelotari with his chistera, before the stand at Neuilly-sur-Seine, outside Paris, in 1904: a press photograph by Agence Rol. The advertisements behind him are for bicycles, tyres and sports goods.'],
    partie:['A match at the Fronton du Brun','Near Biarritz: Chiquito de Cambo and Héguy play, in white with sashes, before a full stand. A postcard of the early twentieth century.'],
    saintjean:['The fronton at Saint-Jean-de-Luz','A single wall to play against, with a curved top: the fronton of the French Basque Country, with the crowd along its sides. A postcard of about 1900 to 1905.'],
    neuilly:['The fronton at Neuilly, 1900','The court at Neuilly-sur-Seine where pelota was played at the Paris Games of 1900, the only Olympic Games at which it has been an official sport. Chiquito de Cambo played at Neuilly that June. From Le Sport universel illustré.'],
    tyrone:['The Basque players in Tyrone, 2005','Basque handball players on their visit to Tyrone in 2005, the year Ireland played them in Roscommon, received in a council chamber. At the back, in grey and black, is Tom O’Connor of Dungarvan, International Officer of Irish handball, to whom the panel on this wall, past the window, is dedicated.']
  };
  const IRELAND={title:'Éire · Euskadi: handball and pelota',url:'https://www.ushandball.org/about/history-of-handball/',
    text:'Irish handball and Basque pelota are cousins, both played with the hand against a wall. In June 1932 two Basque players, José Aramendi and Manuel Urcelay, came to Dublin and played Irish handballers in the Garda depot court in the Phoenix Park; Paddy Perry beat Aramendi. Seventy years later, in 2002, an Irish delegation went to the Basque Country to take up the link again: four players, Eoin Kennedy, Tom Sheridan, Walter O’Connor and Kenneth Kane, with Tony Hayes, a former president of Irish handball, and the International Officer, Tom O’Connor of Dungarvan. Ireland and Euskadi played each other at Azkoitia in 2004, in Roscommon in 2005, when Ireland won by 313 to 82 over all the games, and at Segura in 2006, ninety minutes from Bilbao, on 23 and 24 June: one-wall games on the first day and, on the second, games under compromise rules that joined Irish hardball and mano pelota, on a court with no right-hand wall and a tell board along the foot of the front wall. Ireland’s team at Segura was Eoin Kennedy, the captain, Dessie Keegan, James Doyle, Damien Martin, Ger Coonan and Darragh Daly of Tyrone. In 2012 the Basque Pelota Federation came to Ireland to take part in the World Handball Council’s World Championships. Tom O’Connor’s history of handball finds the earliest mention of wall play in Ireland in the statutes of Galway of 1527, notes that Galway traded with the Basque regions where pelota mano was played, and leaves open which taught the other. The librarian dedicates this corner of pelota to him.'};
  const FOUND_KEY='athenaeum-basque-etxepare';
  // Two players answering each other: each beat a pair of strokes, the second player's falling between the first's.
  const RHYTHM=[[0,0],[.21,1],[.42,0],[.52,0],[.63,1],[.84,0],[1.05,1],[1.15,1],[1.26,0],[1.47,1],[1.68,0],[1.78,0],[1.89,1],[2.1,0],[2.31,1],[2.41,1],[2.52,0],[2.73,1]];

  window.createBasqueRoom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,sound=null,move,analytics,isHolding=()=>false,
      registerSeat=null,doorKit=null,corridor=null,storage=null,search='',isReduced=()=>false,showPicture=null,pictures='assets/pictures/',openLink=null}=options;
    const DOOR=corridor?.basqueDoor||{x:1706,z:-16.83,yaw:0};
    const ROOM={cx:4200,cz:-300,w:11,d:9,h:3.6};
    const PRELOAD=6,KEEP=25;
    const DOOR_LOOK={style:'painted',color:0x2f5a3a,planked:true,fanlight:false,cornice:false,pediment:false,width:1.4,height:2.6};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](etxepare)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,fire=null,chest=null,tries=0;
    const owned=[],ours=[],books=[],blockers=[],seatIds=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>add(own(new THREE.CylinderGeometry(r1,r2,h,seg)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'basque-card',title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    // The lauburu: four comma-shaped heads round a centre, drawn on a canvas.
    function lauburu(c,x,y,r,fill){c.save();c.translate(x,y);c.fillStyle=fill;for(let i=0;i<4;i++){c.save();c.rotate(i*Math.PI/2);c.beginPath();c.arc(0,-r/2,r/2,Math.PI/2,Math.PI*1.5,true);c.arc(0,-r/4,r/4,-Math.PI/2,Math.PI/2,false);c.arc(0,-3*r/4,r/4,Math.PI/2,-Math.PI/2,true);c.fill();c.restore()}c.restore()}
    function label(text,sub,w,h){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#e9e2cf';c.fillRect(0,0,W,H);c.strokeStyle='#8a2a1e';c.lineWidth=4;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#1f3a26';c.textAlign='center';c.font='bold 28px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 18px Georgia';c.fillStyle='#5a2a1a';c.fillText(sub,W/2,82)}},640,sub?104:70));
      return new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x2a2418,emissiveIntensity:.3,roughness:.9}))}
    const shelfBooks=(room,max)=>[...new Set(arrivals[room]||[])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.key,group.max||12)})),found:shelfBooks('basque-etxepare',1)}}

    // ---------- the door, in the Long Corridor's north branch ----------
    // Hung in the scene at startup and kept, as the corridor's other doors are.
    function buildDoor(){
      const g=new THREE.Group();g.name='basque-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const data={type:'basque-door',title:'The Basque Room',author:'A door under a carved oak lintel, 1545 and EUSKARA either side of a lauburu: the kitchen of a Basque farmhouse on a winter night, with the library’s books in Basque and about the Basques.',action:'ENTER'};
      const markDoor=(object,d)=>{object.userData=d;interactables.push(object);return object};
      if(!doorKit?.hang(g,{data,mark:markDoor,...DOOR_LOOK,...doorKit.readingRoom?.('THE BASQUE ROOM','Euskal gela · Axular · Etxepare')}))
        markDoor(add(new THREE.BoxGeometry(1.4,2.6,.12),new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.7}),0,1.3,.06,g),data);
      // A carved oak lintel over it, with a lauburu in the middle and the year the first Basque book was printed.
      const lintel=canvasTexture((c,W,H)=>{c.fillStyle='#5a3a20';c.fillRect(0,0,W,H);c.strokeStyle='#3a2410';c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);
        lauburu(c,W/2,H/2,H*.62,'#2a180a');c.fillStyle='#2a180a';c.font=`bold ${Math.round(H*.36)}px Georgia`;c.textAlign='center';c.textBaseline='middle';c.fillText('1545',W*.2,H/2+2);c.fillText('EUSKARA',W*.78,H/2+2)},512,96);
      const beam=new THREE.Mesh(new THREE.BoxGeometry(2.2,.36,.18),new THREE.MeshStandardMaterial({color:0x5a3a20,roughness:.8}));
      const face=new THREE.Mesh(new THREE.PlaneGeometry(2.1,.3),new THREE.MeshStandardMaterial({map:lintel,roughness:.8}));face.position.set(0,0,.091);beam.add(face);
      beam.position.set(0,3.5,.36);g.add(beam);markDoor(beam,data);// above the walnut door's cornice (3.1 m high) on the corridor side
    }

    // ---------- the room ----------
    function buildRoom(){
      root=new THREE.Group();root.name='basque-room';const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      let k=11;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      const lime=own(canvasTexture((c,W,H)=>{c.fillStyle='#ece6d6';c.fillRect(0,0,W,H);for(let i=0;i<500;i++){c.fillStyle=`rgba(${120+rnd()*40},${110+rnd()*30},90,${rnd()*.07})`;c.fillRect(rnd()*W,rnd()*H,4+rnd()*14,3+rnd()*9)}},256,256));
      lime.wrapS=lime.wrapT=THREE.RepeatWrapping;lime.repeat.set(3,1);
      const flags=own(canvasTexture((c,W,H)=>{c.fillStyle='#6a6258';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=64)for(let x=-(y/64%2)*40;x<W;x+=80){const t=90+rnd()*30|0;c.fillStyle=`rgb(${t+8},${t+2},${t-6})`;c.fillRect(x+3,y+3,74,58)}},256,256));
      flags.wrapS=flags.wrapT=THREE.RepeatWrapping;flags.repeat.set(4,3);
      const wall=std({color:0xd8cdb6,map:lime,roughness:.95}),oak=std({color:0x3e2614,roughness:.75}),dark=std({color:0x22150a,roughness:.8}),stone=std({color:0x8a8170,roughness:.95}),
        iron=std({color:0x1d1d1b,roughness:.55,metalness:.5}),brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4}),red=std({color:0x8a2a1e,roughness:.8}),
        green=std({color:0x2f5a3a,roughness:.7}),pale=std({color:0xd9cfb4,roughness:.9});
      add(own(new THREE.BoxGeometry(w,.3,d)),std({map:flags,roughness:.9}),cx,-.15,cz,root);box(w,.2,d,wall,cx,h+.1,cz,root);
      for(const [bx,bz,bw,bd] of [[cx,z0,w,.3],[cx,z1,w,.3],[x0,cz,.3,d],[x1,cz,.3,d]])box(bw,h,bd,wall,bx,h/2,bz,root);
      // Oak beams across the ceiling and posts in the corners; a dark skirting all round.
      for(let i=0;i<5;i++)box(.24,.26,d,oak,x0+1.1+i*(w-2.2)/4,h-.13,cz,root);box(w,.22,.24,oak,cx,h-.4,z0+.27,root);
      for(const [px,pz] of [[x0+.27,z0+.27],[x1-.27,z0+.27],[x0+.27,z1-.27],[x1-.27,z1-.27]])box(.26,h,.26,oak,px,h/2,pz,root);
      for(const [bx,bz,bw,bd] of [[cx,z0+.16,w,.03],[cx,z1-.16,w,.03],[x0+.16,cz,.03,d],[x1-.16,cz,.03,d]])box(bw,.18,bd,dark,bx,.09,bz,root);
      const sign=label('THE BASQUE ROOM','Euskal gela · the kitchen of a farmhouse on a winter night',2.6,.42);sign.position.set(cx-1.7,h-.75,z1-.17);sign.rotation.y=Math.PI;root.add(sign);mark(sign,card('sign'));
      buildHearth(cx,z0,stone,dark,iron);
      buildChest(cx-1.9,z0+.55,oak,iron);
      buildTable(cx,cz+.5,oak,pale,red);
      buildTxalaparta(x1-1.15,cz+1.9,oak,dark);
      buildWindow(x1,cz-1.7,oak);
      buildLamp(cx,h,cz+.5,iron,brass);
      buildTitlePage(cx-1.7,1.75,z1-.17);
      // The pelota pictures, and a plate naming them over the two on the south wall.
      for(const key of Object.keys(PICTURES))hang(key);
      buildIreland(x1,cz-3.65);
      {const plate=label('PILOTA','Pelota, about 1900',1.3,.28);plate.position.set(cx-3.85,2.45,z1-.17);plate.rotation.y=Math.PI;root.add(plate);mark(plate,{type:'basque-card',title:PICTURE_CARDS.plate[0],author:PICTURE_CARDS.plate[1],action:'READ'})}
      // The makila and the txapela on their pegs, by the door.
      {const px=cx+1.05,pz=z1-.2;for(const dx of [0,.35])cyl(.02,.02,.14,oak,px+dx,1.75,pz-.07,root,6).rotation.x=Math.PI/2;
        const stick=cyl(.016,.02,.95,std({color:0x6a4a2a,roughness:.6}),px,1.3,pz-.1,root,8);stick.rotation.z=.08;cyl(.022,.022,.1,brass,px+.03,1.72,pz-.1,root,8);
        const beret=add(own(new THREE.SphereGeometry(.13,16,8,0,Math.PI*2,0,Math.PI/2)),std({color:0x101010,roughness:.9}),px+.35,1.72,pz-.12,root);beret.scale.set(1,.28,1);beret.rotation.x=-Math.PI/2+.2;
        for(const m of [stick,beret])mark(m,card('makila'))}
      // The shelves: oak, two rows, each under its label.
      const {groups,found}=catalogue(),geometry=own(new THREE.BoxGeometry(.5,.7,.1)),ROWS=[1.1,1.96];
      for(let group of groups){
        if(!group.books.length)continue;
        const per=group.books.length>6?Math.ceil(group.books.length/2):group.books.length;
        // A shelf as long as its books need, up to the room it is given.
        group={...group,length:Math.min(group.length,Math.max(1.8,per*.72+.6))};const step=Math.min(.72,(group.length-.3)/Math.max(1,per));
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{...shelfSpot(group,offset),y:ROWS[row]},geometry,group.key)});
        const s=shelfSpot(group,0,.3),rows=group.books.length>per?ROWS:ROWS.slice(0,1),top=rows.at(-1)+.55,sign=label(group.name,group.sub,Math.min(2.4,group.length-.1),.34);root.add(sign);
        if(group.wall==='north'||group.wall==='south'){for(const y of rows)box(group.length,.04,.3,oak,s.x,y-.37,s.z,root);block(s.x,s.z,group.length+.2,.6);
          sign.position.set(s.x,top,group.wall==='north'?z0+.17:z1-.17);sign.rotation.y=group.wall==='north'?0:Math.PI}
        else{for(const y of rows)box(.3,.04,group.length,oak,s.x,y-.37,s.z,root);block(s.x,s.z,.6,group.length+.2);sign.position.set(x0+.17,top,s.z);sign.rotation.y=Math.PI/2}
        mark(sign,group.key==='basque-euskara'?card('euskara'):{type:'basque-card',title:group.name.charAt(0)+group.name.slice(1).toLowerCase(),author:group.sub+'.',action:'READ'});
      }
      seatIds.splice(0,seatIds.length,...books.map(b=>b.userData.book.id));
      if(chest)chest.book=found[0]||null;
      if(wasFound())openChest(false);
      // The way back to the corridor.
      const exit={type:'basque-exit',title:'Back to the Long Corridor',author:'Out into the corridor’s north branch, a few steps from the carved screen.',action:'RETURN'};
      if(!doorKit?.hang(root,{data:exit,mark,x:cx,z:z1-.2,yaw:Math.PI,label:'THE LONG CORRIDOR',onward:'towards the Grand Hall',own,...DOOR_LOOK}))mark(box(1.4,2.6,.14,green,cx,1.3,z1-.2,root),exit);
      scene.add(root);
    }
    // A photograph in a dark oak frame, opening large in the picture card; its texture is the 768-pixel copy.
    function hang(key){
      const p=PICTURES[key],{cx,cz,w,d}=ROOM,g=new THREE.Group(),y=key==='arruty'||key==='chistera'?1.65:1.7;
      if(p.wall==='south'){g.position.set(cx+p.along,y,cz+d/2-.17);g.rotation.y=Math.PI}
      else if(p.wall==='west'){g.position.set(cx-w/2+.17,y,cz+p.along);g.rotation.y=Math.PI/2}
      else{g.position.set(cx+w/2-.17,y,cz+p.along);g.rotation.y=-Math.PI/2}
      root.add(g);const width=p.width,height=width*p.aspect;
      const data={type:'basque-picture',picture:key,title:PICTURE_CARDS[key][0],author:PICTURE_CARDS[key][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.12,height+.12,.04,std({color:0x2a180a,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x7a7468,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d2c4);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=(image.height/image.width)/(height/width);sheet.scale.y=k;frame.scale.y=(height*k+.12)/(height+.12)}})}catch(e){}
    }
    // Éire · Euskadi: a drawn panel, the two games' years down it, its card opening Tom O'Connor's history of handball.
    function buildIreland(x,z){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe6cc';c.fillRect(0,0,W,H);c.strokeStyle='#1f5a32';c.lineWidth=10;c.strokeRect(10,10,W-20,H-20);c.strokeStyle='#8a2a1e';c.lineWidth=3;c.strokeRect(26,26,W-52,H-52);
        c.textAlign='center';c.fillStyle='#1f3a26';c.font='bold 44px Georgia';c.fillText('ÉIRE · EUSKADI',W/2,92);c.font='italic 24px Georgia';c.fillStyle='#5a2a1a';c.fillText('handball and pelota',W/2,128);
        lauburu(c,W/2,184,46,'#8a2a1e');
        const years=[['1527','the statutes of Galway'],['1932','Aramendi and Urcelay in Dublin'],['2002','the link taken up again'],['2004','Azkoitia'],['2005','Roscommon'],['2006','Segura'],['2012','World Championships, Ireland']];
        years.forEach(([y,t],i)=>{const ty=258+i*52;c.fillStyle='#1f3a26';c.font='bold 30px Georgia';c.textAlign='right';c.fillText(y,W*.36,ty);c.textAlign='left';c.font='22px Georgia';c.fillStyle='#2a1a0a';c.fillText(t,W*.41,ty)});
        c.textAlign='center';c.font='italic 21px Georgia';c.fillStyle='#5a2a1a';c.fillText('For Tom O’Connor of Dungarvan,',W/2,H-86);c.fillText('International Officer of Irish handball',W/2,H-56)},512,700));
      const data={type:'basque-link',title:IRELAND.title,author:'Irish handball and Basque pelota, 1932 to 2012, and Tom O’Connor of Dungarvan, who went to the Basque Country in 2002.',text:IRELAND.text,url:IRELAND.url,action:'READ'};
      const g=new THREE.Group();g.position.set(x-.17,1.68,z);g.rotation.y=-Math.PI/2;root.add(g);
      mark(box(.8,1.07,.04,std({color:0x2a180a,roughness:.6}),0,0,0,g),data);mark(add(own(new THREE.PlaneGeometry(.7,.96)),std({map,roughness:.85,emissive:0x2a2418,emissiveIntensity:.25}),0,0,.025,g),data)}
    function shelfSpot(group,offset,inset=.28){
      const {cx,cz,w,d}=ROOM;
      if(group.wall==='south')return {x:cx+group.along-offset,z:cz+d/2-inset,yaw:Math.PI};
      if(group.wall==='north')return {x:cx+group.along+offset,z:cz-d/2+inset,yaw:0};
      return {x:cx-w/2+inset,z:cz+group.along+offset,yaw:Math.PI/2}}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.06;
      mesh.userData={type:'book',book,loaded:false,basque:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function buildHearth(cx,z0,stone,dark,iron){
      const g=new THREE.Group();g.position.set(cx,0,z0);root.add(g);const data=card('hearth');
      // A wide stone hearth under a hood, a raised fire bed, a pot on its chain.
      box(2.6,.25,1.1,stone,0,.12,.7,g);for(const sx of [-1,1])mark(box(.3,1.9,.6,stone,sx*1.15,.95,.45,g),data);
      const hood=box(2.7,1.1,.9,std({color:0xe2dccb,roughness:.95}),0,2.45,.45,g);mark(hood,data);box(2.8,.12,1,std({color:0x3e2614,roughness:.75}),0,1.92,.5,g);
      box(2,1.6,.05,std({color:0x141110,roughness:1}),0,1.05,.17,g);
      const glowMat=std({color:0x2a0c04,emissive:0xff5a14,emissiveIntensity:1.3,roughness:.9}),embers=box(.9,.12,.4,glowMat,0,.31,.55,g);mark(embers,data);
      for(const [x,r] of [[-.25,.2],[.25,-.25],[0,.05]]){const log=cyl(.07,.07,.8,std({color:0x2a1a0e,roughness:.9}),x*.6,.42,.55,g,8);log.rotation.z=Math.PI/2;log.rotation.y=r}
      cyl(.008,.008,1.2,iron,0,1.3,.55,g,4);const pot=cyl(.2,.16,.28,iron,0,.72,.55,g,14);mark(pot,data);
      block(cx,z0+.6,2.9,1.25);fire={glowMat}}
    function buildChest(x,z,oak,iron){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      const front=own(canvasTexture((c,W,H)=>{c.fillStyle='#4a2e18';c.fillRect(0,0,W,H);c.strokeStyle='#2a1808';c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);
        for(const fx of [.2,.8])lauburu(c,W*fx,H/2,H*.5,'#2a1808');c.beginPath();c.arc(W/2,H/2,H*.3,0,7);c.stroke();for(let i=0;i<12;i++){const a=i/12*Math.PI*2;c.beginPath();c.moveTo(W/2,H/2);c.lineTo(W/2+Math.cos(a)*H*.3,H/2+Math.sin(a)*H*.3);c.stroke()}},512,192));
      const lidTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#4a2e18';c.fillRect(0,0,W,H);c.strokeStyle='#2a1808';c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);
        c.fillStyle='rgba(240,236,226,.88)';c.font=`bold ${Math.round(H*.42)}px Georgia`;c.textAlign='center';c.textBaseline='middle';c.save();c.translate(W/2,H/2);c.rotate(-.06);c.fillText('GERO',0,4);c.restore()},512,192));
      const wood=new THREE.MeshStandardMaterial({color:0x4a2e18,roughness:.75});owned.push(wood);
      const body=add(own(new THREE.BoxGeometry(1.05,.55,.5)),[wood,wood,wood,wood,std({map:front,roughness:.75}),wood],0,.3,0,g);
      const hinge=new THREE.Group();hinge.position.set(0,.58,-.25);g.add(hinge);
      const lid=add(own(new THREE.BoxGeometry(1.08,.07,.52)),[wood,wood,std({map:lidTex,roughness:.75}),wood,wood,wood],0,.035,.26,hinge);
      for(const dx of [-.4,.4])box(.06,.57,.52,iron,dx,.3,0,g);
      const inside=box(.95,.02,.4,std({color:0x1a0f06,roughness:1}),0,.5,0,g);
      const data={...card('kutxa'),key:'kutxa'};for(const m of [body,lid])mark(m,data);
      block(x,z,1.2,.65);chest={g,hinge,data,open:0,target:0,book:null,copy:null,found:false};
    }
    function openChest(announce=true){
      if(!chest||chest.found)return;chest.found=true;chest.target=1;if(!announce){chest.open=1;chest.hinge.rotation.x=-1.25}
      if(chest.book&&!chest.copy){const geometry=own(new THREE.BoxGeometry(.5,.7,.1));chest.copy=placeBook(chest.book,{x:0,y:.56,z:.02,yaw:0,tilt:-Math.PI/2},geometry,'basque-etxepare',chest.g);chest.copy.scale.set(.6,.6,.6)}
      chest.data.title=CARDS.found[0];chest.data.author=CARDS.found[1];
      if(announce)playSample?.('pageTurn',.6,.8)}
    function buildTable(x,z,oak,pale,red){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('table');
      mark(box(2.8,.08,.95,pale,0,.76,0,g),data);for(const sx of [-1.25,1.25])for(const sz of [-.35,.35])box(.09,.72,.09,oak,sx,.36,sz,g);
      // A loaf, a round of cheese, a jug of cider, two bowls.
      const loaf=add(own(new THREE.SphereGeometry(.14,14,8)),std({color:0xa8743a,roughness:.8}),-.6,.86,.05,g);loaf.scale.set(1.4,.6,1);
      cyl(.13,.13,.09,std({color:0xe6d6a0,roughness:.7}),-.15,.845,-.1,g,18);cyl(.07,.09,.24,std({color:0x8a5a2a,roughness:.5}),.45,.92,.05,g,12);
      for(const bx of [.85,-1]){const b=cyl(.09,.06,.06,std({color:0xd8cbb0,roughness:.6}),bx,.83,bx>0?-.2:.22,g,14);mark(b,data)}
      block(x,z,3,1.1);
      for(const sz of [-.85,.85])bench(x,z+sz,sz<0?Math.PI:0,oak)}
    function bench(x,z,yaw,oak){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);const parts=[];
      parts.push(box(2.6,.06,.34,oak,0,.45,0,g));for(const sx of [-1.1,1.1])parts.push(box(.07,.44,.3,oak,sx,.22,0,g));
      block(x,z,2.7,.45);for(const part of parts)ours.push(part);
      registerSeat?.(parts,g,new THREE.Vector3(0,1.15,-.05),yaw,{title:'A bench at the table',author:'Sit at the farmhouse table and read one of the Basque Room’s books.',bookIds:seatIds})}
    function buildTxalaparta(x,z,oak,dark){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data={...card('txalaparta'),key:'txalaparta'};
      // Two trestles, beds of husks, two long planks across, four sticks leaning by them.
      for(const dz of [-.8,.8]){for(const s of [-1,1]){const leg=box(.06,.75,.06,oak,s*.22,.37,dz,g);leg.rotation.z=s*.18}box(.55,.05,.08,oak,0,.72,dz,g);
        box(.35,.06,.18,std({color:0xc9b070,roughness:1}),0,.78,dz,g)}
      for(const dx of [-.1,.1])mark(box(.12,.07,2.1,std({color:0x6a4426,roughness:.7}),dx,.84,0,g),data);
      for(let i=0;i<4;i++){const s=cyl(.025,.03,.55,std({color:0x8a6a42,roughness:.7}),.32,.3,-.45+i*.08,g,6);s.rotation.z=.25;mark(s,data)}
      block(x,z,.8,2.3)}
    function buildWindow(x1,z,oak){
      const g=new THREE.Group();g.position.set(x1-.16,1.75,z);g.rotation.y=-Math.PI/2;root.add(g);const PW=1.8,PH=1.4;
      const view=own(canvasTexture((c,W,H)=>{
        const sky=c.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,'#0a1222');sky.addColorStop(1,'#26324a');c.fillStyle=sky;c.fillRect(0,0,W,H);
        let s=5;const r=()=>(s=(s*9301+49297)%233280)/233280;c.fillStyle='#fff';for(let i=0;i<70;i++){c.globalAlpha=.3+r()*.6;c.fillRect(r()*W,r()*H*.4,1.5,1.5)}c.globalAlpha=1;
        c.fillStyle='#efe9d2';c.beginPath();c.arc(W*.78,H*.14,H*.045,0,7);c.fill();
        // The hills, then the church tower, then the frontón's high wall facing the square.
        c.fillStyle='#141c22';c.beginPath();c.moveTo(0,H*.5);for(let x=0;x<=W;x+=12)c.lineTo(x,H*.42+Math.sin(x*.012)*H*.05+Math.sin(x*.031)*H*.02);c.lineTo(W,H);c.lineTo(0,H);c.fill();
        c.fillStyle='#2a2a2c';c.fillRect(W*.14,H*.22,W*.09,H*.42);c.beginPath();c.moveTo(W*.13,H*.22);c.lineTo(W*.185,H*.12);c.lineTo(W*.24,H*.22);c.fill();
        c.fillStyle='rgba(255,210,140,.5)';c.fillRect(W*.17,H*.3,W*.025,H*.05);
        c.fillStyle='#b8b2a0';c.fillRect(W*.34,H*.3,W*.5,H*.34);c.fillStyle='#a6a08e';c.beginPath();c.moveTo(W*.34,H*.3);c.quadraticCurveTo(W*.59,H*.2,W*.84,H*.3);c.fill();
        c.strokeStyle='#8a2a1e';c.lineWidth=3;c.beginPath();c.moveTo(W*.34,H*.56);c.lineTo(W*.84,H*.56);c.stroke();
        c.fillStyle='#4a4a44';c.fillRect(0,H*.64,W,H*.36);c.fillStyle='#57574f';for(let x=0;x<W;x+=40)c.fillRect(x,H*.64,2,H*.36);
        c.fillStyle='rgba(255,220,160,.18)';c.beginPath();c.ellipse(W*.6,H*.82,W*.3,H*.08,0,0,7);c.fill();
        c.fillStyle='rgba(220,220,210,.35)';c.font=`italic ${Math.round(H*.035)}px Georgia`;c.textAlign='right';c.fillText('painted for the library',W*.98,H*.97)},768,600));
      mark(add(own(new THREE.PlaneGeometry(PW,PH)),own(new THREE.MeshBasicMaterial({map:view})),0,0,0,g),card('window'));
      for(const xx of [-PW/2,0,PW/2])box(.07,PH+.1,.08,oak,xx,0,.03,g);for(const y of [-PH/2,0,PH/2])box(PW+.1,.07,.08,oak,0,y,.03,g);
      // Green shutters folded back either side.
      for(const s of [-1,1]){const sh=box(.45,PH+.05,.04,std({color:0x2f5a3a,roughness:.7}),s*(PW/2+.26),0,.05,g);mark(sh,card('window'))}}
    function buildLamp(x,h,z,iron,brass){
      const g=new THREE.Group();g.position.set(x,h-.9,z);root.add(g);cyl(.006,.006,.8,iron,0,.5,0,g,4);
      const glass=add(own(new THREE.SphereGeometry(.11,14,10)),std({color:0xfff3d8,emissive:0xffcf8a,emissiveIntensity:1.5,roughness:.3}),0,0,0,g);mark(glass,card('lamp'));
      cyl(.09,.12,.1,brass,0,-.12,0,g,12);cyl(.16,.16,.02,brass,0,.12,0,g,16);
      const light=new THREE.PointLight(0xffd2a0,5,15,1.6);light.position.set(x,h-1.1,z);root.add(light)}
    function buildTitlePage(x,y,z){
      const page=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe6cc';c.fillRect(0,0,W,H);c.strokeStyle='#2a1a0a';c.lineWidth=3;c.strokeRect(20,20,W-40,H-40);
        c.fillStyle='#1a1008';c.textAlign='center';c.font='bold 34px Georgia';c.fillText('LINGVAE',W/2,110);c.fillText('VASCONVM',W/2,152);c.fillText('PRIMITIAE',W/2,194);
        c.font='italic 22px Georgia';c.fillText('per Dominum Bernardum',W/2,250);c.fillText('Dechepare',W/2,280);c.fillText('1545',W/2,330);
        c.strokeStyle='#5a2a1a';c.lineWidth=2;c.beginPath();c.moveTo(W*.3,380);c.lineTo(W*.7,380);c.stroke();c.font='bold 19px Georgia';c.fillText('DEBILE PRINCIPIVM',W/2,440);c.fillText('MELIOR FORTVNA',W/2,470);c.fillText('SEQVATVR',W/2,500);c.font='italic 15px Georgia';c.fillStyle='#6a5a40';c.fillText('drawn for the library',W/2,H-34)},400,560));
      const f=add(own(new THREE.PlaneGeometry(.6,.84)),std({map:page,roughness:.8}),x,y,z-.02,root);f.rotation.y=Math.PI;mark(f,card('etxepare'));
      const frame=box(.7,.94,.03,std({color:0x2a180a,roughness:.6}),x,y,z+.005,root);mark(frame,card('etxepare'))}

    // ---------- the txalaparta ----------
    let playing=0;
    function play(){
      if(time<playing)return;playing=time+3.2;
      for(const [at,who] of RHYTHM)setTimeout(()=>sound?.(who?330:262,.12,'triangle',.18),at*1000);
      showNotice('The sticks come down on the planks, one pair answering the other: ttakun, ttakun. A txalaparta is played by two, and the second player has gone home.',7)}
    // ---------- the chest ----------
    function tryChest(){
      if(!chest)return;
      if(chest.found){showNotice(`${chest.data.title}: ${chest.data.author}`,12);return}
      tries++;
      if(tries===1){playSample?.('doorOpen',.25,1.6);showNotice('The lid will not lift. Someone has chalked GERO across it: later.',6);return}
      if(tries===2){playSample?.('doorOpen',.25,1.5);showNotice('Gero. Later. Axular, the priest of Sare, wrote a whole book against that word.',7);return}
      openChest(true);try{storage?.setItem(FOUND_KEY,'1')}catch(e){}analytics?.track('Secret Found',{secret:'basque-etxepare'});
      showNotice(chest.book?`Not later: now. The lid lifts, and in the chest lies ${chest.book.title}, printed at Bordeaux in 1545: the first book ever printed in Basque, which tells the language ${q('square')}, go out into the square.`:'Not later: now. The lid lifts on an empty chest.',12)}

    // ---------- walking ----------
    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(x-r<ROOM.cx-ROOM.w/2+.4||x+r>ROOM.cx+ROOM.w/2-.4||z-r<ROOM.cz-ROOM.d/2+.4||z+r>ROOM.cz+ROOM.d/2-.4)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.1,0);playSample?.('doorOpen',.7,.8);
      showNotice('The Basque Room: the kitchen of a farmhouse on a winter night, the fire banked and the lamp lit. Books in Basque left of the hearth, in Spanish to its right, the Basque Country in English on your left, and a carved chest by the fire.',10);
      analytics?.track('Room Explored',{room:'basque-room'})}
    function leave(){const at=corridor?.standBefore?.(DOOR)||{x:DOOR.x,z:DOOR.z+2.2,yaw:Math.PI};move(at.x,at.z,at.yaw);playSample?.('doorOpen',.7,.85);showNotice('The Long Corridor’s north branch again; the arch back to the corridor is to your left.',5)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('basque-'))return false;
      if(data.type==='basque-door'){through(data,enter);return true}
      if(data.type==='basque-exit'){through(data,leave);return true}
      if(data.key==='kutxa'){tryChest();return true}
      if(data.key==='txalaparta'){play();return true}
      if(data.type==='basque-link'){if(openLink)openLink({kicker:'THE BASQUE ROOM',title:data.title,text:data.text,url:data.url,label:'Read his history of handball',note:'Opens US Handball’s page in a new tab.'});else showNotice(`${data.title}: ${data.text}`,20);return true}
      if(data.type==='basque-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'THE BASQUE ROOM',title:data.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${data.title}: ${data.author}`,12);return true}
      if(data.type==='basque-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>300?17:data.author.length>140?12:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;fire=null;chest=null;tries=0;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const x=player.pos.x,z=player.pos.z,inside=contains(x,z);
      const near=Math.hypot(x-DOOR.x,z-DOOR.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!inside||!root)return;
      if(chest&&chest.open!==chest.target){chest.open=isReduced()?chest.target:Math.min(chest.target,chest.open+dt*1.2);chest.hinge.rotation.x=-chest.open*1.25}
      if(fire)fire.glowMat.emissiveIntensity=1.15+Math.sin(t*4.1)*.18+Math.sin(t*11.3)*.08}
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,door:DOOR,room:ROOM,groups:GROUPS,quotes:QUOTES,cards:CARDS,pictures:PICTURES,pictureCards:PICTURE_CARDS,ireland:IRELAND,seatBooks:seatIds,
      get built(){return !!root},get books(){return books.slice()},get found(){return !!chest?.found||wasFound()},get tries(){return tries},
      zoneAt:(x,z)=>contains(x,z)?'basque-room':null};
  };
})();
