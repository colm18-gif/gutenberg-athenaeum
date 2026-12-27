// The Faroe Islands: the roykstova, the old smoke-room of a farmhouse at Kirkjubøur on the south of Streymoy, on a light
// night at midsummer, reached through the sixth ship in a bottle on the Long Corridor's shelf (ships-in-bottles.js, handed
// `bottles`). The roykstova was the room of the old Faroese house where the fire burned on an open hearth, the smoke went
// out through a hole in the roof, and the household sat in the evenings carding, spinning and knitting while stories were
// told and ballads sung. This one is built after Johannes Klein's photograph of 1898: the hearth in its plank box, the
// kettle hung from a toothed wooden hanger over the turf fire. Its door stands open on a walled yard with a drying-shed, and beyond
// it, painted inside a ring, the fjord, the islands of Hestur and Koltur, the ruin of the cathedral on the shore, and a sky
// that does not get dark. Two lights: the fire, and the pale night.
// Since 27 December 2026 the south of Streymoy itself is laid round the farm, to be walked (faroe-land.js); the painted ring is what is seen
// until its ground has been fetched.
//
// The cards keep to what is attested: the Irish hermits Dicuil heard of about 825; the Norse settlement; Sigmund Brestisson
// and Thrand of Gata in Heimskringla; Kirkjubøur, the bishop's seat, and its roofless cathedral; Hammershaimb's
// written Faroese of 1846; the Løgting at Tinganes; the flag; the chain dance and the ballads. Every quotation (`QUOTES`)
// is checked against the library's own texts by a test.
//
// The secret is the sea chest with its key left in the lock, as in the story told at Mikladalur on Kalsoy of the seal
// woman: open it and it is empty, and out in the fjord a seal lifts her head, looks at the house, and is gone. Selous's
// Bird Watcher in the Shetlands, with its notes on seals, is then on the chest (shelf `faroe-seal`), found for good
// (athenaeum-faroe-seal; ?sealwoman).
(function(){
  'use strict';

  // The library's own books: Nansen (Dicuil and the Irish hermits), Markham and Verne (who pass the islands on the way
  // north), Heimskringla (Sigmund Brestisson, Thrand of Gata, and the people of the Farey Islands).
  const OWN={islands:[40633,18857,71127],sagas:[598],neighbours:[]};
  const GROUPS=[
    {key:'islands',name:'THE ISLANDS',sub:'And those who came to them',wall:'west',along:0,length:3.6,max:6,ids:OWN.islands},
    {key:'sagas',name:'THE SAGAS',sub:'And the ballads',wall:'east',along:-1.3,length:2.3,max:4,ids:OWN.sagas},
    {key:'neighbours',name:'THE NEIGHBOURS',sub:'Orkney, Shetland and the sea-birds',wall:'east',along:1.3,length:2.3,max:3,ids:OWN.neighbours}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    turf:'The green tint we had observed is grassy turf—but it happens to be growing on the roofs of the wooden houses',
    sickle:'Observed a man on the top of a house cutting grass with a sickle.',
    broth:'a savoury pot of puffin broth, suspended from the ceiling and boiling on a turf fire built open like a smith’s forge, the smoke finding only a very partial egress by the hole overhead',
    lochlong:'The scenery around is not unlike that of Loch Long in Scotland',
    kirkuboe:'On the west coast of Stromoe is the roofless ruin of the church of Kirkuboe.',
    lonely:'What a strange lonely place for a church!',
    heights:'we see Hestoe, Kolter, Vaagoe, and other distant blue island heights',
    puffin:'ending with the puffin, which takes the highest station in this bird congress',
    kinder:'No people could have been kinder.',
    amber:'we leave the Faröe islands astern, relieved against an amber sky',
    dicuil:'But as since the beginning of the world they had always been deserted, so are they now by reason of the Northman pirates emptied of anchorites, but full of innumerable sheep and a great number of different kinds of sea-birds.',
    peopled:'the out-countries of Iceland and the Farey Isles were discovered and peopled',
    wool:'Here are all the houses full of wool, which is neither used nor sold.',
    gales:'unless, indeed, we meet with some northeast gales among the Faroe Islands',
    seal:'a very human—mildly human—and extremely intelligent appearance they had',
    english:'So far as I am aware no version of any of the Faroese ballads has appeared in English.'
  };
  const SOURCES={turf:71936,sickle:71936,broth:71936,lochlong:71936,kirkuboe:71936,lonely:71936,heights:71936,puffin:71936,kinder:71936,amber:71936,dicuil:40633,peopled:598,wool:598,gales:18857,seal:51429,english:33471};
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['The Faroe Islands','Føroyar: eighteen islands in the North Atlantic between Shetland and Iceland, steep and green and treeless, with some fifty-five thousand people and more sheep than people. They govern themselves within the Kingdom of Denmark, with their own parliament, the Løgting, and their own language, Faroese.'],
    roykstova:['The roykstova','The smoke-room: the living room of the old Faroese house, where the fire burned on an open hearth and the smoke found its way out through a hole in the roof. In the evenings the household sat here together, carding, spinning and knitting the wool, while stories were told and the old ballads sung.'],
    hearth:['The hearth','A turf fire on an open hearth, banked in a box of planks, with the kettle hung over it from a toothed wooden hanger that is let down a notch at a time. Bread was baked in the embers. The fire was not let out.'],
    smoke:['The smoke-hole',`There is no chimney. The smoke goes up through a hole in the roof, and the light of the night comes down through it. In a fisherman’s house in Thorshavn in 1859, Andrew Symington saw ${q('broth')}.`],
    roof:['A turf roof',`The house is roofed with birch bark and turf, as Faroese houses were, and the grass grows on it. Coming into Thorshavn in 1859, Symington wrote: ${q('turf')}. ${q('sickle')}`],
    dicuil:['About 825',`The Irish monk Dicuil, writing about 825 at the court of the Franks, was told of islands two days’ sail north of Britain where Irish hermits had lived for about a hundred years, until the Northmen came. They are thought to have been the Faroes. ${q('dicuil')}`],
    settlement:['The Norse',`Norse settlers came to the islands in the ninth century, from Norway and by way of the Scottish islands: in Snorri’s words, when King Harald took the lands of Norway, ${q('peopled')}. Their law-meeting, the thing, met on the rocky point of Tinganes in Tórshavn, and the Løgting, which comes down from it, is counted among the oldest parliaments in the world.`],
    sigmund:['Sigmund and Thrand',`About the year 1000 Sigmund Brestisson came home from the court of Olaf Tryggvason in Norway to bring the islands to Christianity, and his great rival was Thrand of Gata, who held to the old ways. Their story is the Færeyinga saga, and Snorri tells part of it in Heimskringla, where old Thrand, at Gata, taunts his idle nephews: ${q('wool')}`],
    kirkjubour:['Kirkjubøur',`For most of the Middle Ages the bishops of the Faroes had their seat here. The cathedral of St Magnus by the shore was begun about 1300. It was long thought never to have been finished; it seems now that it was roofed, and used, for a time. Its walls still stand. Beside it are the old church of St Olaf and the farmhouse of Kirkjubøargarður, among the oldest wooden houses still lived in. Symington, sailing past in 1859: ${q('kirkuboe')} ${q('lonely')}`],
    language:['Faroese','Faroese comes down from the Norse of the settlers. For centuries the church and the law used Danish, and Faroese was spoken and sung but hardly written, until V. U. Hammershaimb set down its written form in 1846.'],
    ballads:['The chain dance',`The Faroese still dance as the Middle Ages did: in a long linked ring, stepping to the singing of the kvæði, ballads of heroes and kings, some of them hundreds of verses long, with no instrument but the voices and the feet. It is danced at Ólavsøka, the national festival at the end of July. When Nora Kershaw put some of them into English in 1921, she wrote, ${q('english')}`],
    night:['A light night','At midsummer the sun goes down here for only a few hours, and it does not get dark. The sky stays pale over the fjord all night.'],
    yard:['The yard',`A walled yard before the door, with the infield beyond it and the fjord below. Across the water are the islands of Hestur and Koltur; from the deck of his steamer Symington wrote, ${q('heights')}.`],
    hjallur:['The hjallur','A shed of slatted boards that the wind blows through, where mutton and fish hang to dry in the salt air until they are ready to eat. Wind-dried mutton, skerpikjøt, is one of the islands’ old foods.'],
    flag:['Merkið','The Faroese flag, a red cross edged with blue on white, first raised in 1919. During the Second World War, while Denmark was occupied and the islands were held by Britain, it was recognised for Faroese ships, on 25 April 1940, and that day is still kept as Flag Day.'],
    chest:['A sea chest','A painted wooden chest, with its key left in the lock.'],
    bench:['A bench in the yard','Sit and watch the fjord.'],
    roykstova_picture:['A roykstova, 1898','Johannes Klein’s photograph of the smoke-room of a house at Skipanes: the kettle hangs over the turf fire from a toothed wooden hanger, and the woman on the left is baking bread in the embers.'],
    thorshavn:['Tórshavn, 1898','Tórshavn from the harbour, with boats drawn up on the shore, in a photograph of 1898.'],
    milkmaids:['Milkmaids at Haraldsund, 1898','Milkmaids on their way to milk the cows in the outfield at Haraldsund, on Kunoy, photographed by Johannes Klein. The pails are carried on their backs on woollen bands.'],
    fishermen:['Fishermen, 1898','Faroese fishermen in their caps and knitted jumpers, photographed by Johannes Klein in 1898.'],
    dance:['The chain dance','Faroese men in the chain dance, about 1930, photographed by Sophie Petersen.'],
    map:['Debes’s map, 1673','The map of the islands from Lucas Debes’s description of the Faroes, published in Copenhagen in 1673, the first full description of the islands. Debes was the provost of the Faroes, at Tórshavn.'],
    shelf_islands:['The islands',`The travellers who called, and those who passed on their way north: Nansen on the Irish hermits; Symington, who sailed from Leith in 1859 and wrote of Thorshavn, ${q('kinder')}; Bisiker in 1900; Markham; and Verne’s skipper, who promised ten days to Iceland ${q('gales')}. Symington left at evening: ${q('amber')}. At the end, the islands in their own words: Hammershaimb’s Færøsk Anthologi, their ballads and tales in Faroese.`],
    shelf_sagas:['The sagas','Heimskringla, the sagas of Olaf Tryggvason and Harald the Tyrant, and Faroese ballads in English.'],
    shelf_neighbours:['The neighbours',`Orkney and Shetland, settled by the same people in the same centuries, and the sea-birds the islands share. On the cliffs, Symington saw the birds sit in rows, ${q('puffin')}.`],
    secret:['The seal woman',`At Mikladalur on Kalsoy they tell of the seals who came ashore on the thirteenth night after Christmas and danced as people. A young man hid the skin of one of the seal women, and she stayed and was his wife; he kept the skin locked in a chest and the key always on him. One day he went out fishing and forgot the key. The chest is empty. Out in the fjord a seal lifts her head and looks at the house, and is gone; and someone has left a book on the chest: Selous’s notes on the seals of Shetland, of whom he wrote, ${q('seal')}.`]
  };
  const PICTURES={
    roykstova:{file:'faroe-roykstova',title:'The roykstova of a house at Skipanes, 1898',credit:'Johannes Klein, 1898. Nationalmuseet, Copenhagen. Public domain, from Wikimedia Commons.',ratio:.71,card:'roykstova_picture'},
    thorshavn:{file:'faroe-thorshavn',title:'Tórshavn from the harbour, 1898',credit:'1898. Public domain, from Wikimedia Commons.',ratio:.79,card:'thorshavn'},
    milkmaids:{file:'faroe-milkmaids',title:'Milkmaids at Haraldsund, 1898',credit:'Johannes Klein, 1898. Nationalmuseet, Copenhagen. Public domain, from Wikimedia Commons.',ratio:.69,card:'milkmaids'},
    fishermen:{file:'faroe-fishermen',title:'Faroese fishermen, 1898',credit:'Johannes Klein, 1898. Public domain, from Wikimedia Commons.',ratio:.7,card:'fishermen'},
    dance:{file:'faroe-dance',title:'The chain dance, about 1930',credit:'Sophie Petersen, about 1930. Royal Danish Geographical Society, Nationalmuseet. Public domain, from Wikimedia Commons.',ratio:.64,card:'dance'},
    map:{file:'faroe-map',title:'Lucas Debes’s map of the Faroes, 1673',credit:'From Lucas Debes, Færoæ & Færoa reserata, 1673. Public domain, from Wikimedia Commons.',ratio:1.29,card:'map'}
  };
  const FOUND_KEY='athenaeum-faroe-seal';

  window.createFaroeIslands=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,storage=null,search='',pictures='assets/pictures/',camera=null,ambient=null,low=()=>false,isReducedMotion=()=>false,figure=()=>null,openCard=null,loadLand=null}=options;
    // The room (its south wall open on the yard) and the yard south of it, `LIFT` metres above the sea. The gate to the rest of the island is in
    // the middle of the yard's far wall, `GATE` metres to either side.
    const ROOM={cx:9000,cz:-15000,w:8,d:5.5,h:3.0},YARD=3.4,LIFT=2.5,GATE=1.05;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zy=z1+YARD;
    const DOOR={x:ROOM.cx,w:1.8},CHEST={x:ROOM.cx-3.2,z:z0+.45},KEEP=25,R=26,EYE=1.72,HORIZON=.6,PANO=26;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](sealwoman|kopakonan)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,chest=null,lid=null,chestBook=null,fire=null,seal=null,sealShow=0,lidOpen=0,craft=null,pending=[],outside=null,landed=false,chartBoard=null,layDry=null,night=null;
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'faroe-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{if(craft){const n=chance(text.length*31+5);c.fillStyle='#28303a';c.fillRect(0,0,W,H);for(let i=0;i<260;i++){const y=n()*H;c.strokeStyle=n()>.5?'rgba(8,10,12,.28)':'rgba(150,160,170,.09)';c.lineWidth=.6+n()*1.4;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(W*.3,y+n()*5-2.5,W*.6,y+n()*5-2.5,W,y+n()*4-2);c.stroke()}c.strokeStyle='rgba(134,48,44,.95)';c.lineWidth=2.5;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#c2baa4';c.textAlign='center';c.font='bold 30px Georgia';c.fillText(text,W/2,sub?48:H/2+10,W-40);if(sub){c.font='italic 23px Georgia';c.fillText(sub,W/2,80,W-40)}return}
        c.fillStyle='#ece6d6';c.fillRect(0,0,W,H);c.strokeStyle='#1f3d6b';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#c8102e';c.fillRect(7,7,W-14,5);c.fillRect(7,H-12,W-14,5);
        c.fillStyle='#1c2630';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      if(craft){const b=box(w,h,.03,std({map,roughness:.9,color:0xb4b8c0}),x,y,z,parent);b.name='faroe-sign';return b}
      return add(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x2a3036,emissiveIntensity:.25,roughness:.9}),x,y,z,parent)}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:(arrivals.seal||[]).map(id=>findBook(id)).filter(Boolean)}}

    // ---------- the bottle on the corridor's shelf: a ship for a cluster of steep green islands ----------
    bottles?.add({key:'faroe',title:'The Faroe Islands',label:'THE FAROE ISLANDS',author:'A ship under sail for a cluster of steep green islands in a grey sea, their tops in cloud.',
      island:[[.06,.035,.06],[.1,.04,.075],[.14,.03,.05]],land:0x4c7a44,enter});

    // ---------- the island round it ----------
    const land=window.createFaroeLand?.({THREE,player,camera,canvasTexture,at:{x:ROOM.cx,y:-LIFT,z:ROOM.cz},storage,search,showNotice,openCard,playSample,analytics,figure,low,isReducedMotion,...loadLand?{load:loadLand}:{}})||null;
    // Once its ground has been fetched it is laid a piece a frame, and then the painted ring, and the wall across the gate, are put away.
    function raiseLand(all=false){
      if(!land||landed||!root||!craft||pending.length)return;if(!land.ready){land.load();return}
      if(!land.begun)land.begin(root,craft);else land.next();while(all&&!land.built)land.next();if(!land.built)return;
      landed=true;outside.visible=false;for(const m of land.marks){interactables.push(m);ours.push(m)}closeHouse();hangGate();hangChart();
      // the light comes from where the island's own does, low in the north-west; and the seal goes out into the real fjord
      const [sx,sz]=land.data.info.sun;night.position.set(ROOM.cx+sx*20,9,ROOM.cz+sz*20);root.add(seal);const a=SEAL;let d=20;while(d<70&&land.heightAt(Math.sin(a)*d,ROOM.d/2+Math.cos(a)*d)>-.35)d+=1;d+=5;seal.position.set(ROOM.cx+Math.sin(a)*d,-LIFT+.42,z1+Math.cos(a)*d);seal.rotation.y=a+Math.PI;seal.scale.setScalar(1.35);seal.position.y=-LIFT+.62}
    const SEAL=-.09;
    // The gate, and what is written over it on either side.
    function hangGate(){
      const {cx}=ROOM,g=new THREE.Group(),k=craft.kit(),W=0x5c5145;g.position.set(cx,0,zy-.2);root.add(g);
      for(const s of [-1,1]){k.plank(s*(GATE+.1),1.4,0,.18,3.0,.18,{colour:W,wear:.008});k.plank(s*(GATE+.1),2.95,0,.26,.08,.26,{colour:0x4c4338,wear:.006})}k.plank(0,2.78,0,GATE*2+.44,.13,.13,{colour:W,wear:.007});
      // slatted, as the drying-sheds are, and folded back against the wall outside
      for(let i=0;i<9;i++)k.plank(GATE+.32+i*.22,.62,.42,.12,1.05,.024,{colour:[0x4e4a43,0x57524c,0x433f39][i%3],wear:.007});for(const y of [.3,.95])k.plank(GATE+1.2,y,.39,2.0,.09,.03,{colour:0x544c42,wear:.005});stand(k,g,0xa4a8b0,'gate');
      for(const [text,sub,o,yaw] of [['TO THE ISLANDS','the cathedral · over the hill to Tórshavn',-.09,Math.PI],['THE FARMHOUSE','books, a fire, and the bottle home',.09,0]]){const b=sign(g,text,sub,1.95,.34,0,2.5,o);b.rotation.y=yaw;mark(b,{type:'faroe-gate',title:yaw?'The way to the rest of the island':'The farmhouse',author:yaw?'The road runs past this gate. The signpost beyond it names the places and how far they are. The church and the cathedral are a minute away, by the shore; behind the house two old footpaths go up over the hill to Tórshavn. The south of Streymoy is here at a seventh of its size, so the walk that takes two hours takes about ten minutes.':'The roykstova, with the library’s books about the islands, and the bottle you came through.',action:'READ'})}
      for(const s of [-1,1])block(cx+s*(GATE+.1),zy-.2,.2,.4);block(cx+GATE+1.2,zy+.2,2.0,.14)}
    // A chart, just outside the gate, with the places found filled in.
    function hangChart(){
      const {w:W,h:H,draw:drawn}=land.chart({title:'THE SOUTH OF STREYMOY',tall:108}),g=new THREE.Group();g.position.set(ROOM.cx-3.5,0,zy+1.3);g.rotation.y=Math.PI-.55;root.add(g);let ctx=null;const draw=c=>{ctx=c;drawn(c)};
      const map=own(canvasTexture(draw,W,H)),h2=Math.min(1.75,1.6*H/W),w=h2*W/H,data={type:'faroe-chart',title:'A chart of the south of Streymoy',author:'The shore, the footpaths, and the places you have found.',action:'LOOK'},y=1.5;
      mark(add(own(new THREE.PlaneGeometry(w,h2)),std({map,roughness:.95,color:0xb0b2b6}),0,y,.04,g),data);const k=craft.kit();for(const s of [-1,1])k.plank(s*(w/2+.07),1.15,0,.1,2.6,.1,{colour:0x4e463c,wear:.008});for(const e of [-1,1])k.plank(0,y+e*(h2/2+.04),0,w+.2,.08,.06,{colour:0x544c42});for(let i=0;i<6;i++)k.plank((i-2.5)*(w+.06)/6,y,-.012,(w+.06)/6-.006,h2+.04,.035,{colour:[0x7c705e,0x6e6353,0x857966][i%3],wear:.004});stand(k,g,0xa4a8b0,'chart-board');block(g.position.x,g.position.z,w+.2,.9);
      chartBoard={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true}}}
    // The gables and the back of the house, and the other half of its roof, which nobody could see until they could walk round it.
    function closeHouse(){
      const {cx,cz}=ROOM,C=craft,N=C.noise,r=chance(1550),k=C.kit(cx,1.6,cz),a=x0-.32,b=x1+.32,za=z0-.32,zb=z1+T/2,TARS=[0x242120,0x2c2826,0x1e1c1b,0x322c28],D=low()?0:1;
      const foot=(L,at)=>{for(let c=0;c<3;c++)for(let s=0;s<L-.05;){const l=Math.min(r(.34,.62),L-s),p=at(s+l/2);k.stone(p[0],.1+c*.17,p[1],l*.54,{squash:.11/(l*.54),detail:D,jag:.3,colour:[0x5c5a55,0x6a6861,0x4e4d4a][Math.floor(r(0,3))],moss:.3});s+=l}};
      foot(b-a,s=>[a+s,za]);for(const x of [a,b])foot(zb-za,s=>[x,za+s]);
      const board=(m,L,top,back,x,i)=>back?k.plank(m,(.5+top)/2,za-(i%2?.012:0),L-.006,top-.5,.035,{colour:TARS[Math.floor(r(0,4))],wear:.006}):k.plank(x+(x<cx?-1:1)*(i%2?.012:0),(.5+top)/2,m,.035,top-.5,L-.006,{colour:TARS[Math.floor(r(0,4))],wear:.006});
      for(let s=a,i=0;s<b-.02;i++){const L=Math.min(r(.16,.24),b-s);board(s+L/2,L,roofY(za)+.3,true,0,i);s+=L}for(const x of [a,b])for(let s=za,i=0;s<zb-.02;i++){const L=Math.min(r(.16,.24),zb-s);board(s+L/2,L,roofY(s+L/2)+.2,false,x,i);s+=L}
      k.plank(cx,1.7,za+.045,b-a,2.7,.05,{colour:0x141413,wear:0});for(const x of [a,b])k.plank(x-Math.sign(x-cx)*.045,1.6,cz,.05,2.5,zb-za,{colour:0x141413,wear:0});
      // a small window in each gable, painted round, with the evening in it
      for(const x of [a,b]){const s=Math.sign(x-cx);k.plank(x+s*.035,1.62,cz+.2,.03,.84,.72,{colour:0xa8a498,wear:.004});k.plank(x+s*.052,1.62,cz+.2,.012,.7,.58,{colour:0x3c4448,wear:0});for(const y of [1.62])k.plank(x+s*.06,y,cz+.2,.012,.04,.58,{colour:0xa8a498,wear:0});k.plank(x+s*.06,1.62,cz+.2,.012,.7,.04,{colour:0xa8a498,wear:0})}
      stand(k,root,0xa4a8b0,'behind');
      const g=C.kit(cx,2.9,z0-.35),xa=a-.12,xb=b+.12,ze=z0-.62,up=z=>roofY(z)+.26,sod=p=>{const m=.74+.5*N(p[0]*1.1,2,p[2]*1.1)+.32*N(p[0]*7,1,p[2]*7),d=smooth(.1,.6,N(p[0]*.7+5,3,p[2]*.9));return [(.088+.05*d)*m,(.112+.022*d)*m,.043*m]};
      g.grid(low()?46:92,low()?14:28,(u,v)=>{const x=xa+(xb-xa)*u,z=ze+(cz-ze)*v;return [x,up(z)+.15*smooth(.18,.03,v)+.05*N(x*.9,v*5,2)+.025*N(x*4,v*22,3)+(v>.9?.05*Math.sin((v-.9)*15.7):0),z]},(u,v,p)=>sod(p),{plain:true,uv:(u,v)=>[u*9,v*3.2]});
      g.grid(60,3,(u,v)=>{const x=xa+(xb-xa)*u;return [x,up(ze)+.15-.42*v+.05*N(x*.9,0,2)*(1-v),ze]},(u,v,p)=>v<.3?sod(p):[.07,.05,.032],{plain:true,uv:(u,v)=>[u*20,v*.5]});
      // the cut edge of the turf down each gable, over a board
      for(const x of [xa,xb])for(const e of [ze,z1+.62]){g.grid(24,3,(u,v)=>{const z=e+(cz-e)*u;return [x+(x<cx?-.012:.012)*Math.sin(v*3.1),up(z)+.17*smooth(.16,.03,u)+.03-.34*v+.03*N(z*3,v*4,x),z]},(u,v,p)=>v<.45?sod(p):[.066,.047,.03],{plain:true});g.grid(1,1,(u,v)=>{const z=e+(cz-e)*u;return [x+(x<cx?-.02:.02),up(z)-.24-.2*v,z]},()=>[.055,.046,.036],{plain:true})}
      g.pole([0,1,2,3,4,5,6,7,8].map(i=>[xa+(xb-xa)*i/8,up(ze)-.2+.012*N(i,1,1),ze-.045]),.05,{sides:7,colour:0x4c443b,wobble:.12});
      // the smoke-hole, boxed in
      const hx=cx+0,hz=(HOLE.z0+HOLE.z1)/2,hy=up(hz)+.2;for(const s of [-1,1]){g.plank(hx+s*.42,hy,hz,.06,.72,.86,{colour:0x3f372e,wear:.006});g.plank(hx,hy,hz+s*.42,.9,.72,.06,{colour:0x3f372e,wear:.006})}
      looked(stand(g,root,0xa8aeb0,'roof-behind'),card('roof'))}

    // ---------- made by hand ----------
    // With island-camp.js's tools (27 December 2026, the owner's wish, after Pitcairn, Tristan da Cunha and Norfolk Island: the house was
    // boxes and flat paint). The room is Klein's photograph of 1898, which hangs in it: wide pine boards, an earth floor, a hearth of planks on
    // stones with its ash banked up and the bread in it, a toothed wooden hanger for the kettle, a stool sawn from a forked bough. There is
    // no ceiling: the roof is open to its rafters and the smoke goes out at the hole. Its colours are set well under what they look, for the
    // library's lamplight is strong and yellow.
    const VIEW_DIM=0xa6a6a6,SHADE=[.004,.004,.004],T=.3,EAVES=2.86,PITCH=.545,dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)};
    const stand=(k,parent,hex,name)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);m.raycast=()=>{};if(name)m.name='faroe-'+name;return m};
    const looked=(m,data)=>{delete m.raycast;return mark(m,data)};
    const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const chance=seed=>{let q=seed;return (a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647)};
    // The ground about the yard, as scripts/faroe-view.py paints what lies beyond it: x east, n north, from the front wall.
    const bankY=(x,n)=>-.235*Math.max(-n-4.5,0)+.1*Math.max(n-7,0)-.02*Math.max(Math.abs(x)-6,0);
    const roofY=z=>EAVES+PITCH*(ROOM.d/2-Math.abs(z-ROOM.cz)),YW=x0-.62,YE=x1+.62,HOLE={x:.36,z0:z0+.72,z1:z0+1.42};

    function layGround(){
      const {cx}=ROOM,C=craft,N=C.noise,PX=84,W0=YE-YW+.2,D0=YARD+.1;
      // The yard: rough flags with grass and moss in the joints, worn before the door.
      const map=own(canvasTexture((c,W,H)=>{const n=chance(1300);c.fillStyle='#39402a';c.fillRect(0,0,W,H);
        for(let i=0;i<9000;i++){const x=n()*W,y=n()*H;c.strokeStyle=['rgba(96,106,58,.5)','rgba(44,52,28,.6)','rgba(120,122,74,.4)'][i%3];c.lineWidth=.8+n()*.7;c.beginPath();c.moveTo(x,y);c.lineTo(x+n()*6-3,y-2-n()*6);c.stroke()}
        for(let y=-10;y<H;){const h=30+n()*26;for(let x=-n()*50;x<W;){const w=36+n()*56,g=3+n()*5,v=n()*26-13,p=[];for(let i=0;i<12;i++){const a=i/12*Math.PI*2,q=Math.pow(Math.pow(Math.abs(Math.cos(a)),4.5)+Math.pow(Math.abs(Math.sin(a)),4.5),-1/4.5)*(.93+.1*n());p.push([x+w/2+Math.cos(a)*(w/2-g)*q,y+h/2+Math.sin(a)*(h/2-g*.8)*q])}
          if(n()>.05){c.save();c.beginPath();p.forEach((q,i)=>c[i?'lineTo':'moveTo'](q[0],q[1]));c.closePath();c.shadowColor='rgba(10,10,8,.85)';c.shadowBlur=5;c.fillStyle=`rgb(${96+v|0},${95+v|0},${92+v|0})`;c.fill();c.shadowBlur=0;c.clip();for(let i=0;i<w*h/26;i++){c.fillStyle=n()>.5?'rgba(34,32,30,.2)':'rgba(190,190,182,.15)';c.fillRect(x+n()*w,y+n()*h,1+n()*3,1+n()*2)}
            if(n()>.45){const mx=x+n()*w,my=y+n()*h,R=10+n()*24,f=c.createRadialGradient(mx,my,1,mx,my,R);f.addColorStop(0,'rgba(92,104,52,.5)');f.addColorStop(1,'rgba(92,104,52,0)');c.fillStyle=f;c.fillRect(mx-R,my-R,R*2,R*2)}for(let i=0;i<3;i++){c.fillStyle='rgba(196,194,170,.22)';c.beginPath();c.ellipse(x+n()*w,y+n()*h,2+n()*5,2+n()*3,n()*3,0,7);c.fill()}c.restore()}x+=w}y+=h}},Math.round(W0*PX),Math.round(D0*PX)));
      map.anisotropy=8;const top=add(own(new THREE.PlaneGeometry(W0,D0)),std({map,roughness:1,color:0x9aa0a8}),cx,.001,z1+T/2+D0/2-.1,root);top.rotation.x=-Math.PI/2;top.name='faroe-yard';top.raycast=()=>{};
      // The infield beyond the wall, unlit as the painting is, out to where the painting takes over.
      const k=C.kit(cx,0,z1),col=[0x748048,0x8a8c58,0x5c6a3e].map(h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]});k.grid(96,18,(u,v)=>{const a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a),q=Math.min(4.7/Math.max(1e-6,Math.abs(s)),(c>0?5.6:3.5)/Math.max(1e-6,Math.abs(c))),m=q+(R-.04-q)*v,x=s*m,n=c*m;return [cx+x,bankY(x,n)+(v>.02?.09*N(x*.8,1,n*.8)*(1-v):-.02),z1-n]},(u,v,p)=>{const t=.5+.7*N(p[0]*.5,2,p[2]*.5)+.3*N(p[0]*3,5,p[2]*3),w=.9+.3*N(p[0]*1.6,p[1],p[2]*1.6);return [0,1,2].map(i=>(t<.5?col[2][i]+(col[0][i]-col[2][i])*t*2:col[0][i]+(col[1][i]-col[0][i])*(Math.min(1,t)*2-1))*w)},{round:true,plain:true,uv:(u,v)=>{const a=u*Math.PI*2,m=5+21*v;return [Math.sin(a)*m*.5,Math.cos(a)*m*.5]}});
      const bank=k.mesh(outside,own(new THREE.MeshBasicMaterial({map:C.sandy.map,vertexColors:true,fog:false,side:THREE.DoubleSide,color:VIEW_DIM})));bank.name='faroe-bank';bank.raycast=()=>{}}
    // Grass: over the infield, at the walls' feet, on the yard wall's turf and on the roof, where it is cut with a sickle.
    function grow(){
      const {cx,cz}=ROOM,C=craft,r=chance(1859),tones=[0x6c9078,0x5c8068,0x86986e,0x4e705a],list=[],far=[],t=()=>tones[Math.floor(r(0,4))];
      for(let i=0;i<230;i++){const a=r(1.3,4.98),m=r(5,24),x=Math.sin(a)*m,n=Math.cos(a)*m;if(Math.abs(x)<5.1&&n>-4)continue;far.push([cx+x,bankY(x,n)-.05,z1-n,r(0,6.3),0,0,r(.3,.75)*(.7+m/36),t()])}
      for(let i=0;i<150;i++)list.push([YW+r(0,1)*(YE-YW),.88,zy-.2+r(-.16,.16),r(0,6.3),0,0,r(.13,.3),t()]);
      const atGate=list.splice(0).reduce((o,l)=>(o[Math.abs(l[0]-cx)<GATE+.12?0:1].push(l),o),[[],[]]);list.push(...atGate[1]);C.many(C.tuft(),[...far,...atGate[0]],outside,'faroe-wild-grass').raycast=()=>{};
      for(let i=0;i<70;i++){const s=i%2?1:-1;list.push([cx+s*(ROOM.w/2+.62+r(-.12,.12)),.88,z1+.3+r(0,1)*(YARD-.5),r(0,6.3),0,0,r(.13,.28),t()])}
      for(let i=0;i<46;i++){const x=YW+.3+r(0,1)*(YE-YW-.6),l=[x,-.02,zy-.45+r(-.03,.03),r(0,6.3),0,0,r(.1,.22),t()];if(Math.abs(x-cx)>GATE+.1)list.push(l)}
      for(let i=0;i<300;i++){const v=Math.pow(r(),1.4),z=z1+.5-v*(ROOM.d/2+.5);list.push([x0-.4+r(0,1)*(ROOM.w+.8),roofY(z)+.27+.13*smooth(z1+.1,z1+.45,z),z,r(0,6.3),0,0,r(.13,.34),t()])}
      C.many(C.tuft(),list,root,'faroe-grass').raycast=()=>{};
      // marsh marigolds, the islands' flower, in the wet by the wall
      const f=C.kit();for(let i=0;i<6;i++){const a=i*1.05;f.blade([0,0,0],[Math.cos(a),.35,Math.sin(a)],.055,.02,.2,0x8a7424,0xa08a34,1)}f.blade([0,-.2,0],[0,1,0],.2,.006,0,0x5a6a36,0x5a6a36,1);const pots=[];for(let i=0;i<34;i++){const g=i%3,x=[YE-.5,cx-1.75,cx+3.0][g]+r(-.35,.35);pots.push([x,.14+r(0,.1),zy-.46+r(-.05,.03),r(0,6),0,0,r(.7,1.1)])}C.many(own(f.geometry()),pots,root,'faroe-marigolds').raycast=()=>{};
      C.shade([[cx,zy-.5,4.4,.3,.9],[cx,z1+.35,4.4,.35,.9],[x0+.4,z1+1.6,.9,1.0,1],[x1+.35,z1+1.8,.3,1.6,.8]],root,.012,SHADE)}
    // The yard's walls, laid dry, with turf along the top.
    function layWalls(data){
      const {cx}=ROOM,r=chance(1673),k=craft.kit();k.stone(0,0,0,1,{squash:1,detail:1,jag:.5,colour:0x56544f});const g=own(k.geometry()),mat=dim(craft.many(g,[[0,0,0]],new THREE.Group(),'').material,0xa2a6ae),dark=std({color:0x0b0b0a,roughness:1});
      const run=(L,x,z,yaw,into=root)=>{const laid=[];for(let c=0;c<4;c++)for(let t=-L/2+.1+r(0,.2);t<L/2;t+=r(.28,.46))for(const o of [-.12,.12])laid.push([t,.09+c*.19,o+r(-.02,.02),r(.18,.26),r(.11,.13),r(.13,.17)]);
        const m=new THREE.InstancedMesh(g,mat,laid.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
        laid.forEach(([a,y,b,sx,sy,sz],i)=>{e.set(Math.floor(r(0,2))*Math.PI+r(-.1,.1),Math.floor(r(0,2))*Math.PI+r(-.16,.16),r(-.07,.07));M.compose(p.set(a,y-.42,b),q.setFromEuler(e),s.set(sx,sy,sz));m.setMatrixAt(i,M);m.setColorAt(i,c.set([0xffffff,0xd2d0cc,0xb6b8bc,0xdcdac6,0xa2a4a8][Math.floor(r(0,5))]))});
        m.position.set(x,.42,z);m.rotation.y=yaw;m.name='faroe-wall';into.add(m);mark(m,data);box(L,.72,.18,dark,0,-.06,0,m).raycast=()=>{};
        const s2=craft.kit();s2.grid(Math.round(L*9),7,(u,v)=>{const a=(u-.5)*(L+.12),w=(v-.06)*Math.PI*1.05;return [a,.76+.15*Math.sin(w)+.03*craft.noise(a*3,v*4,yaw),-.29*Math.cos(w)+.03*craft.noise(a*5,v*3,2+yaw)]},(u,v,p)=>{const m=.75+.6*craft.noise(p[0]*4,v*4,2),d=smooth(.3,0,Math.min(v,1-v));return [.084*m*(1-.4*d),.118*m*(1-.6*d),.046*m*(1-.5*d)]},{plain:true,uv:(u,v)=>[u*L,v]});const t=stand(s2,new THREE.Group(),0xaab0ae,'turf');t.position.y-=.42;m.add(t)};
      const side=(YE-YW)/2-GATE;for(const s of [-1,1])run(side,cx+s*(GATE+side/2),zy-.2,0);run(GATE*2,cx,zy-.2,0,outside);run(YARD-.5,YW,z1+.2+(YARD-.5)/2,Math.PI/2);run(YARD-.5,YE,z1+.2+(YARD-.5)/2,Math.PI/2)}

    // The house without: tarred boards on a stone foot, two leaves of a door folded back, and the turf roof.
    function raiseFront(){
      const {cx,cz,w}=ROOM,C=craft,N=C.noise,r=chance(1557),f=z1+T/2,a=x0-.32,b=x1+.32,dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2,k=C.kit(cx,1.4,f),RED=0x5c302a;
      for(const [p,q] of [[a,dl-.02],[dr+.02,b]])for(let c=0;c<3;c++)for(let s=p;s<q-.05;){let L=r(.3,.62);if(q-s-L<.2)L=q-s;k.stone(s+L/2,.1+c*.17,f+.0,L*.54,{squash:.11/(L*.54),sz:.14/(L*.54),detail:2,jag:.3,colour:[0x5c5a55,0x6a6861,0x4e4d4a][Math.floor(r(0,3))],moss:.3});s+=L}
      k.plank((a+dl)/2,.24,f-.05,dl-a,.5,.1,{colour:0x141413,wear:0});k.plank((dr+b)/2,.24,f-.05,b-dr,.5,.1,{colour:0x141413,wear:0});
      const TARS=[0x242120,0x2c2826,0x1e1c1b,0x322c28];for(let s=a;s<b-.02;){const L=Math.min(r(.15,.23),b-s),m=s+L/2,over=m>dl-.04&&m<dr+.04,y0=over?2.24:.5;k.plank(m,(y0+3.0)/2,f+(Math.round(s*50)%2?.012:.0),L-.006,3.0-y0,.035,{colour:TARS[Math.floor(r(0,4))],wear:.006});s+=L}
      k.plank(cx,2.58,f-.045,b-a,.7,.06,{colour:0x141413,wear:0});for(const [p,q] of [[a,dl-.02],[dr+.02,b]])k.plank((p+q)/2,1.4,f-.045,q-p,1.9,.06,{colour:0x141413,wear:0});for(const [p,q] of [[a,dl],[dr,b]])k.plank((p+q)/2,.515,f+.04,q-p,.07,.1,{colour:0x221f1e,wear:.008});
      // the frame, painted red as they are here, and a worn stone for a step
      const P={wear:.005,colour:RED};for(const x of [dl+.02,dr-.02])k.plank(x,1.11,f-T/2+.03,.09,2.24,T+.1,P);k.plank(DOOR.x,2.21,f-T/2+.03,DOOR.w+.14,.1,T+.12,P);k.stone(DOOR.x,-.03,f+.3,.72,{squash:.1,sz:.42,detail:3,jag:.1,colour:0x5e5c58});
      stand(k,root,0xa4a8b0,'front');
      // the two leaves, back against the wall
      const L=C.kit(cx,1.1,f+.08);for(const s of [-1,1]){const at=q=>s<0?dl-.05-q:dr+.05+q,LW=.86;for(let i=0;i<5;i++)L.plank(at((i+.5)*LW/5),1.14,f+.075,LW/5-.008,2.06,.035,{wear:.006,colour:[0x522a24,0x5c3029,0x4a2620][(i*2)%3]});for(const y of [.42,1.8]){L.plank(at(LW/2),y,f+.105,LW-.08,.12,.028,{wear:.005,colour:0x55231b});L.plank(at(.2),y+.0,f+.125,.38,.04,.012,{wear:.002,colour:0x1a1817})}L.pole(Array.from({length:9},(_,i)=>[at(LW-.12)+.0,1.02+.14*i/8,f+.105+.045*Math.sin(i/8*Math.PI)]),.012,{sides:6,colour:0x1c1a19,wobble:0})}stand(L,root,0xa4a8b0,'doors');
      // turf: a thick coat of it, its cut edge at the eaves held by a log over birch bark
      const g=C.kit(cx,2.9,z1+.35),xa=a-.12,xb=b+.12,ze=z1+.62,up=z=>roofY(z)+.26;g.grid(92,30,(u,v)=>{const x=xa+(xb-xa)*u,z=ze+(cz-ze)*v;return [x,up(z)+.15*smooth(.18,.03,v)+.05*N(x*.9,v*5,2)+.025*N(x*4,v*22,3)+(v>.9?.05*Math.sin((v-.9)*15.7):0),z]},(u,v,p)=>{const m=.74+.5*N(p[0]*1.1,2,p[2]*1.1)+.32*N(p[0]*7,1,p[2]*7),d=smooth(.1,.6,N(p[0]*.7+5,3,p[2]*.9));return [(.088+.05*d)*m,(.112+.022*d)*m,.043*m]},{plain:true,uv:(u,v)=>[u*9,v*3.2]});
      g.grid(92,5,(u,v)=>{const x=xa+(xb-xa)*u;return [x,up(ze)+.15-.39*v+(.05*N(x*.9,0,2)+.025*N(x*4,0,3))*(1-v),ze+(.03*Math.sin(v*Math.PI)+.03*N(x*8,v*4,1)*v-.03*v)]},(u,v,p)=>{const m=(1-.35*v)*(.8+.5*N(p[0]*13,v*4,7));return v<.25?[.09*m,.11*m,.045*m]:[.075*m,.052*m,.032*m]},{plain:true,uv:(u,v)=>[u*20,v*.5]});
      g.pole([0,1,2,3,4,5,6,7,8].map(i=>[xa+(xb-xa)*i/8,up(ze)-.2+.012*N(i,1,1),ze+.045]),.05,{sides:9,colour:0x4c443b,cut:0x7a6c58,wobble:.12});for(let i=0;i<7;i++)g.pole([[xa+.5+i*1.35,up(ze)-.1,ze+.09],[xa+.5+i*1.35,up(ze)-.34,ze-.02],[xa+.5+i*1.35,up(ze)-.36,ze-.4]],.022,{sides:6,colour:0x3e372f,cut:0x6a5e4e});
      for(let i=0;i<46;i++){const x=xa+(i+.5)*(xb-xa)/46;g.grid(2,2,(u,v)=>[x+(u-.5)*.26,up(ze)-.235-.05*v-.012*N(i,u*3,1),ze+.04-.02*v+.012*N(i*3,v,2)],()=>{const m=.8+.5*N(i,3,1);return [.3*m,.27*m,.22*m]},{plain:true})}g.grid(16,3,(u,v)=>[xa+(xb-xa)*u,up(ze)-.27+.02*v,ze-(ze-f)*v],()=>[.03,.026,.022],{plain:true});
      looked(stand(g,root,0xa8aeb0,'roof'),card('roof'));C.smoke(root,cx,roofY(z0+1.1)+1.9,cz-.2,1.3,3.2)}

    // The room: wide boards, the sooted roof, and a floor of trodden earth with flags about the hearth.
    function lineRoom(){
      const {cx,cz,w,d}=ROOM,C=craft,N=C.noise,r=chance(1898),k=C.kit(cx,1.4,cz),PINE=[0x98866d,0xa28e72,0x8e7b61,0xab977a,0x948067],P={wear:.004},xw=x0+T/2+.014,xe=x1-T/2-.014,zn=z0+T/2+.014,zs=z1-T/2-.014,dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2;
      const wall=(p,q,put)=>{for(let s=p;s<q-.01;){let L=r(.19,.3);if(q-s-L<.12)L=q-s;put(s+L/2,L-.007,PINE[Math.floor(r(0,5))]);s+=L}};
      wall(xw,xe,(m,L,c)=>k.plank(m,1.47,zn,L,2.96,.028,{...P,colour:c}));wall(xw,dl-.03,(m,L,c)=>k.plank(m,1.47,zs,L,2.96,.028,{...P,colour:c}));wall(dr+.03,xe,(m,L,c)=>k.plank(m,1.47,zs,L,2.96,.028,{...P,colour:c}));wall(dl-.03,dr+.03,(m,L,c)=>k.plank(m,2.6,zs,L,.72,.028,{...P,colour:c}));
      for(const x of [xw,xe])wall(z0+.05,z1-.05,(m,L,c)=>{const h=roofY(m)+.06;k.plank(x,h/2,m,L,h,.028,{...P,yaw:Math.PI/2,colour:c})});
      for(const [x,z,W,D] of [[cx,z0+.05,w,.1],[x0+.05,cz,.1,d],[x1-.05,cz,.1,d]])k.plank(x,1.45,z,W,2.9,D,{wear:0,colour:0x0d0b0a});for(const [p,q] of [[x0,dl],[dr,x1]])k.plank((p+q)/2,1.45,z1-.04,q-p,2.9,.1,{wear:0,colour:0x0d0b0a});
      for(const [x,z,L,yaw] of [[cx,zn+.03,w-.3,0],[xw+.03,cz,d-.3,Math.PI/2],[xe-.03,cz,d-.3,Math.PI/2],[(xw+dl)/2,zs-.03,dl-xw,0],[(dr+xe)/2,zs-.03,xe-dr,0]])k.plank(x,.09,z,L,.18,.045,{...P,yaw,colour:0x5a4a39});
      for(const x of [x0+.05,x1-.05])k.grid(8,1,(u,v)=>{const z=z0+d*u;return [x,2.85+(roofY(z)+.04-2.85)*v,z]},()=>[.012,.01,.009],{plain:true});
      stand(k,root,0x9ca4b2,'boards');
      // the roof within: bark on battens, brown with smoke, on rafters; a hole left in it over the fire
      const t=C.kit(cx,3,cz),soot=(p,b=1)=>{const near=smooth(2.6,.4,Math.hypot(p[0]-cx,(p[2]-z0-1.1)*.8)),m=(.8+.5*N(p[0]*3,p[1]*2,p[2]*9)+.25*N(p[0]*11,2,p[2]*3))*b*(1-.5*near);return [.125*m,.095*m,.07*m]},sheet=(xa,xb,za,zb)=>t.grid(Math.max(2,Math.round((xb-xa)*3)),Math.max(2,Math.round((zb-za)*6)),(u,v)=>{const x=xa+(xb-xa)*u,z=za+(zb-za)*v;return [x,roofY(z)+.05,z]},(u,v,p)=>soot(p),{plain:true,uv:(u,v)=>[u*3,v*3]});
      sheet(x0,x1,cz,z1+.1);sheet(x0,cx-HOLE.x,z0-.1,cz);sheet(cx+HOLE.x,x1,z0-.1,cz);sheet(cx-HOLE.x,cx+HOLE.x,z0-.1,HOLE.z0);sheet(cx-HOLE.x,cx+HOLE.x,HOLE.z1,cz);
      for(let i=0;i<9;i++){const s=(i+.5)/9;for(const e of [-1,1]){const z=cz+e*s*d/2;if(e<0&&z>HOLE.z0-.05&&z<HOLE.z1+.05){for(const [p,q] of [[x0,cx-HOLE.x],[cx+HOLE.x,x1]])t.plank((p+q)/2,roofY(z)+.02,z,q-p,.03,.09,{wear:.003,pitch:-e*Math.atan(PITCH),colour:0x33291f})}else t.plank(cx,roofY(z)+.02,z,w,.03,.09,{wear:.003,pitch:-e*Math.atan(PITCH),colour:[0x33291f,0x3a2f24][i%2]})}}
      for(let i=0;i<8;i++){const x=x0+.45+i*(w-.9)/7;for(const e of [-1,1])t.pole([0,.25,.5,.75,1].map(s=>[x+.015*N(i,s*4,e),roofY(cz+e*d/2*s)-.055+.01*N(s*5,i,2),cz+e*d/2*s]),.05,{sides:7,wobble:.12,colour:(u,v,p)=>soot(p,1.5)})}t.pole([0,1,2,3,4].map(i=>[x0+i*w/4,roofY(cz)-.1,cz]),.07,{sides:8,colour:(u,v,p)=>soot(p,1.4)});for(const z of [z0+.2,z1-.2])t.plank(cx,EAVES-.02,z,w-.3,.14,.13,{colour:0x54442f,wear:.01});
      // the hole's own frame, standing up through the turf
      const hy=roofY((HOLE.z0+HOLE.z1)/2),hz=(HOLE.z0+HOLE.z1)/2,HD=HOLE.z1-HOLE.z0;for(const s of [-1,1]){t.plank(cx+s*(HOLE.x+.02),hy+.22,hz,.05,.9,HD+.1,{colour:0x3d3126,wear:.008});t.plank(cx,hy+.22,hz+s*(HD/2+.02),HOLE.x*2+.1,.9,.05,{colour:0x45382b,wear:.008})}t.pole([[cx+.5,hy-.1,HOLE.z1+.1],[cx+.62,2.1,z0+1.0],[cx+.7,1.3,z0+.55]],.014,{sides:6,colour:0x5a4a38});
      stand(t,root,0xb2b6be,'rafters');const sky=add(own(new THREE.PlaneGeometry(HOLE.x*2+.04,HD+.1)),own(new THREE.MeshBasicMaterial({color:0x98a4b8,fog:false})),cx,hy+.5,hz,root);sky.rotation.x=Math.PI/2;sky.name='faroe-sky';mark(sky,card('smoke'));
      // the tie-beams, and what hangs from them: wool in skeins, and the train-oil lamp
      const m=C.kit(cx,2.8,cz);for(const x of [x0+1.25,x0+2.95,x1-2.95,x1-1.25])m.plank(x,EAVES+.02,cz,.15,.17,d-.3,{colour:0x4a3b2c,wear:.016});
      const skein=(x,z,tone,s=1)=>{for(let i=0;i<9;i++){const a=(i-4)*.012,o=.05*Math.sin(i*2.1);m.pole(Array.from({length:15},(_,j)=>{const q=j/14*Math.PI*2;return [x+a*2+.052*s*Math.sin(q)*(1+.3*Math.sin(i)),EAVES-.3*s-.02*(i%3)+.33*s*Math.cos(q),z+o*.4+.03*Math.cos(q*2+i)]}),.012,{sides:4,wobble:.2,colour:tone})}};
      const W=[0xa7a69e,0x6c6660,0x3c3836,0x8a7a64,0xb0aea6];for(const [x,z,c,s] of [[x0+1.25,cz+1.35,0,1],[x0+1.25,cz+1.12,1,.9],[x0+1.25,cz+.9,2,1],[x1-1.25,cz-.3,3,.95],[x1-1.25,cz-.05,4,1],[x1-1.25,cz+.2,1,.9]])skein(x,z,W[c],s);
      const lx=x1-2.95,lz=cz+.55,I=0x1b1918;m.pole([[lx,EAVES-.06,lz],[lx,EAVES-.34,lz]],.005,{sides:5,colour:I,wobble:0});for(const [y,s] of [[EAVES-.44,1],[EAVES-.54,1.15]])m.grid(16,5,(u,v)=>{const a=u*Math.PI*2,q=(.02+.055*v)*s;return [lx+Math.cos(a)*q,y+.035*v*v,lz+Math.sin(a)*q*(Math.sin(a)>0?1+.7*Math.pow(Math.sin(a),6):1)]},()=>[.02,.019,.019],{round:true,plain:true});m.pole([[lx,EAVES-.34,lz],[lx,EAVES-.36,lz-.075],[lx,EAVES-.52,lz-.08]],.006,{sides:5,colour:I,wobble:0});
      stand(m,root,0xa4a8b2,'beams');C.flame(root,lx,EAVES-.375,lz+.12,.03,.06,2).forEach(f=>{f.raycast=()=>{}});
      // the floor
      const PX=100,F=own(canvasTexture((c,W,H)=>{const n=chance(1781);c.fillStyle='#4a4036';c.fillRect(0,0,W,H);for(let i=0;i<420;i++){const x=n()*W,y=n()*H,R=14+n()*70,f=c.createRadialGradient(x,y,1,x,y,R);f.addColorStop(0,n()>.5?'rgba(94,80,64,.24)':'rgba(34,28,23,.26)');f.addColorStop(1,'rgba(60,50,40,0)');c.fillStyle=f;c.fillRect(x-R,y-R,R*2,R*2)}for(let i=0;i<14000;i++){c.fillStyle=n()>.5?'rgba(20,16,12,.24)':'rgba(150,134,112,.16)';c.fillRect(n()*W,n()*H,1+n()*2.4,1+n()*1.6)}
        const flag=(x,y,w,h)=>{const v=n()*18-9;c.save();c.beginPath();for(let i=0;i<14;i++){const a=i/14*Math.PI*2,q=Math.pow(Math.pow(Math.abs(Math.cos(a)),4)+Math.pow(Math.abs(Math.sin(a)),4),-.25)*(.93+.1*n());c[i?'lineTo':'moveTo'](x+Math.cos(a)*w/2*q,y+Math.sin(a)*h/2*q)}c.closePath();c.shadowColor='rgba(8,6,4,.9)';c.shadowBlur=8;c.fillStyle=`rgb(${88+v|0},${84+v|0},${78+v|0})`;c.fill();c.shadowBlur=0;c.clip();for(let i=0;i<w*h/22;i++){c.fillStyle=n()>.5?'rgba(24,20,16,.22)':'rgba(180,172,158,.13)';c.fillRect(x-w/2+n()*w,y-h/2+n()*h,1+n()*3,1+n()*2)}c.restore()};
        const X=x=>(x+w/2)*PX,Y=z=>(z+d/2)*PX;for(const [x,z,a,b] of [[-.62,-1.42,.7,.5],[.05,-1.36,.62,.52],[.7,-1.44,.66,.48],[-1.0,-2.0,.46,.7],[1.02,-2.02,.5,.66],[-.36,-.86,.6,.5],[.32,-.82,.68,.5],[-.45,2.45,.8,.52],[.42,2.42,.86,.56],[-.1,1.9,.7,.44],[.5,1.9,.44,.4]])flag(X(x),Y(z),a*PX,b*PX);
        for(let i=0;i<220;i++){const x=n()*W,y=n()*H,a=n()*3,l=4+n()*13;c.strokeStyle='rgba(166,150,110,.4)';c.lineWidth=1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}const g=c.createRadialGradient(X(0),Y(-2.05),20,X(0),Y(-2.05),170);g.addColorStop(0,'rgba(120,116,110,.5)');g.addColorStop(1,'rgba(120,116,110,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},Math.round(w*PX),Math.round(d*PX)));F.anisotropy=8;
      const fl=add(own(new THREE.PlaneGeometry(w,d+.3)),std({map:F,roughness:1,color:0x9ea4ac}),cx,0,cz+.05,root);fl.rotation.x=-Math.PI/2;fl.name='faroe-floor';fl.raycast=()=>{}}

    // The hearth, after the photograph: two planks high on rough stones, filled with ash; a slab against the wall behind it, black where the
    // smoke goes up, with a niche for a pot; and the kettle on a wooden hanger that is let down a tooth at a time.
    function raiseHearth(){
      const {cx}=ROOM,C=craft,N=C.noise,g=new THREE.Group();g.position.set(cx,0,z0+.7);root.add(g);const data=card('hearth'),k=C.kit(0,.6,0),r=chance(1859),PL=[0x7a6850,0x6c5b46,0x84715a],W=1.32,D=.92;
      for(const [x,z] of [[-.54,-.3],[.54,-.3],[-.55,.32],[.55,.32],[0,.36],[-.2,-.34],[.25,.3]])k.stone(x,.07,z,.13,{squash:.75,detail:2,colour:[0x5b5852,0x4c4a46][(x*10|0)&1],jag:.3});k.plank(0,.12,0,W-.2,.1,D-.2,{wear:0,colour:0x090807});
      for(let c=0;c<2;c++){const y=.23+c*.185;for(const s of [-1,1]){k.plank(0,y,s*(D/2-.025),W,.18,.045,{colour:PL[(c+(s>0?0:1))%3],wear:.009});k.plank(s*(W/2-.024),y,0,.045,.18,D-.09,{colour:PL[(c+1)%3],wear:.009});for(const n of [-.05,.05])for(const e of [-1,1])k.pole([[s*(W/2-.03),y+n,e*(D/2-.004)],[s*(W/2-.03),y+n,e*(D/2+.004)]],.009,{sides:6,colour:0x12100f,cut:0x161413,wobble:0})}}
      // ash, heaped to the back, with the fire in the middle of it
      const ash=(x,z)=>.44+.05*N(x*5,1,z*5)+.02*N(x*17,2,z*17)+.05*smooth(.1,-.4,z)-.03*Math.exp(-((x*x+(z-.02)*(z-.02))/.05));k.grid(30,22,(u,v)=>{const x=(u-.5)*(W-.09),z=(v-.5)*(D-.09);return [x,ash(x,z),z]},(u,v,p)=>{const q=Math.hypot(p[0]*.9,p[2]-.02),m=.75+.35*N(p[0]*13,1,p[2]*13)+.2*N(p[0]*34,1,p[2]*34),b=smooth(.34,.14,q);return [m*(.3-.2*b),m*(.29-.2*b),m*(.275-.2*b)]},{plain:true,uv:(u,v)=>[u*3,v*2]});
      for(const [x,z,L,yaw] of [[-.36,.2,.24,.35],[.3,.27,.34,-.12],[.42,.12,.2,.9]])k.grid(12,9,(u,v)=>{const a=u*Math.PI*2,q=Math.pow(Math.sin(Math.PI*(.04+.92*v)),.45),l=(v-.5)*L;return [x+l*Math.cos(yaw)-Math.cos(a)*.052*q*Math.sin(yaw),ash(x,z)+.025+Math.sin(a)*.042*q,z+l*Math.sin(yaw)+Math.cos(a)*.052*q*Math.cos(yaw)]},(u,v,p)=>{const m=.8+.4*N(p[0]*40,p[1]*40,p[2]*40);return [.27*m,.2*m,.12*m]},{round:true,plain:true});
      // the slab
      const sz=-.7+T/2+.13;k.grid(26,44,(u,v)=>{const x=(u-.5)*1.24,y=.3+2.42*v,nic=smooth(.2,.15,Math.abs(x+.02))*smooth(.86,.9,y)*smooth(1.46-Math.pow(Math.abs(x+.02)/.17,2)*.1,1.4-Math.pow(Math.abs(x+.02)/.17,2)*.1,y),shelf=smooth(.86,.8,y)*.12;return [x,y,sz+.07+.035*N(x*2.4,y*2.2,3)+.014*N(x*9,y*8,1)+shelf-.16*nic]},(u,v,p)=>{const x=p[0],y=p[1],m=.8+.3*N(x*4,y*4,5)+.16*N(x*15,y*13,2),so=smooth(.62,.1,Math.abs(x+.05*N(1,y*2,1)))*smooth(.2,.9,y)*(1-.35*smooth(1.8,2.7,y)),nic=smooth(sz+.02,sz-.06,p[2]),q=m*(1-.8*so)*(1-.7*nic);return [.25*q,.235*q,.21*q]},{plain:true,uv:(u,v)=>[u*1.8,v*3.4]});
      for(const s of [-1,1])k.plank(s*.645,1.42,sz+.06,.07,2.8,.13,{colour:0x5d4d3b,wear:.012});k.plank(0,2.04,sz+.15,1.36,.045,.04,{colour:0x6b5945,wear:.008});k.plank(0,2.74,sz+.07,1.36,.09,.15,{colour:0x54452f,wear:.01});
      // the hanger, its teeth cut in one edge, and the catch that holds it
      const hx=.02,hz=.06,top=roofY(z0+.7+hz)-.06;k.plank(hx,(top+1.98)/2,hz,.05,top-1.98,.03,{colour:0x5c4a37,wear:.005});k.plank(hx+.012,1.9,hz+.035,.045,1.15,.026,{colour:0x6d5944,wear:.004});for(let i=0;i<13;i++)k.plank(hx-.026,1.42+i*.075,hz+.035,.036,.038,.026,{colour:0x6d5944,wear:.003,roll:.35});k.plank(hx-.0,2.06,hz+.02,.13,.045,.085,{colour:0x4e3e2e,wear:.006});k.plank(hx-.0,2.42,hz+.02,.1,.04,.08,{colour:0x4e3e2e,wear:.006});
      const I=0x191716;k.pole([[hx,1.36,hz+.035],[hx,1.3,hz+.03],[hx-.012,1.12,hz],[hx,1.03,hz-.0],[hx+.02,1.0,hz],[hx+.035,1.03,hz]],.006,{sides:5,colour:I,wobble:0});
      const met=(a,b)=>(u,v)=>{const m=.6+.7*Math.pow(Math.abs(Math.sin(u*Math.PI*2+.7)),3)+.2*N(u*9,v*7,1);return [a*m,b*m,b*.94*m]};k.lathe(hx,.72,hz,[[0,0],[.075,.004],[.1,.03],[.105,.08],[.1,.098],[.155,.112],[.158,.12],[.125,.135],[.11,.18],[.085,.215],[.05,.225],[.03,.23],[.014,.245],[.02,.262],[0,.27]],met(.1,.098),{sides:24});k.pole(Array.from({length:11},(_,i)=>{const a=i/10*Math.PI;return [hx+Math.cos(a)*.1,.9+Math.sin(a)*.12,hz]}),.007,{sides:6,colour:I,wobble:0});k.pole([[hx+.09,.79,hz+.03],[hx+.15,.83,hz+.05],[hx+.185,.9,hz+.06]],v=>.02-.009*v,{sides:8,colour:met(.09,.088),wobble:0});
      k.lathe(.34,ash(.34,-.14)+.0,-.14,[[0,0],[.075,.004],[.098,.045],[.092,.1],[.06,.135],[.055,.14],[.02,.152],[.016,.168],[0,.17]],met(.024,.022),{sides:20});k.pole(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [.34+Math.cos(a)*.075,.58+Math.sin(a)*.1,-.14]}),.005,{sides:5,colour:I,wobble:0});k.pole([[.26,.5,-.13],[.2,.55,-.12],[.18,.61,-.115]],v=>.017-.008*v,{sides:7,colour:I,wobble:0});k.lathe(-.02,.88,sz+.0,[[0,0],[.06,.003],[.072,.05],[.066,.12],[.05,.14],[.018,.15],[0,.155]],met(.05,.048),{sides:16});
      // tongs, and a sheepskin bag of meal on a peg
      for(const s of [-1,1])k.pole([[.52,.45,.1],[.56+s*.012,.72,.0],[.6+s*.02,.98,-.1]],.007,{sides:5,colour:I,wobble:0});k.pole([[.645,1.96,sz+.12],[.645,1.98,sz+.26]],.012,{sides:6,colour:0x4a3a2a,cut:0x7a664e});k.pole([[.645,1.985,sz+.23],[.65,1.8,sz+.22],[.645,1.62,sz+.2]],.006,{sides:4,colour:0x7f7050});k.grid(18,12,(u,v)=>{const a=u*Math.PI*2,q=[.022,.02,.03,.075,.105,.12,.128,.13,.126,.115,.095,.06,.004][Math.round(v*12)]*(1+.18*N(Math.cos(a)*2,v*4,Math.sin(a)*2)+.05*Math.sin(a*6)*(1-v));return [.645+Math.cos(a)*q*1.1,1.64-.36*v,sz+.2+Math.sin(a)*q*.8]},(u,v,p)=>{const m=.7+.5*N(p[0]*9,p[1]*9,p[2]*9);return [.13*m,.1*m,.07*m]},{round:true,plain:true});
      looked(stand(k,g,0xa2a8b2,'hearth'),data);
      // the fire: peats on their edges, burning through from beneath
      const e=C.kit(0,.5,0);fire=null;const bed=add(own(new THREE.SphereGeometry(.2,16,7,0,Math.PI*2,0,Math.PI/2)),std({color:0x140703,emissive:0xb8380c,emissiveIntensity:.8,roughness:1}),0,.42,.02,g);bed.scale.set(1.15,.42,.85);looked(bed,data);root.userData.embers=bed;
      for(let i=0;i<40;i++){const a=r(0,6.3),m=Math.sqrt(r())*.24;e.stone(Math.cos(a)*m*1.1,.455+r(0,.05)*(1-m*3),.02+Math.sin(a)*m*.8,r(.018,.036),{detail:1,colour:[0x1a1210,0x46200f,0x0f0c0a,0x5e2610,0x8a8680][i%5]})}for(const [x,y,z,ry,rz] of [[-.13,.54,-.06,.4,.25],[.12,.55,.08,-.5,-.2],[.02,.6,-.03,1.1,.12],[-.03,.53,.15,.05,.1],[.17,.53,-.1,.9,-.15]])e.plank(x,y,z,.24,.06,.1,{yaw:ry,roll:rz,wear:.03,colour:0x2b2019});stand(e,g,0xc8c8c8,'peats');
      for(const f of [...C.flame(g,-.02,.5,.03,.24,.2,3),...C.flame(g,.1,.5,-.02,.16,.14,2)])f.raycast=()=>{};
      const glow=own(canvasTexture((c,W,H)=>{const f=c.createRadialGradient(W/2,H/2,2,W/2,H/2,W/2);f.addColorStop(0,'rgba(255,128,44,.42)');f.addColorStop(.4,'rgba(214,80,22,.16)');f.addColorStop(1,'rgba(180,50,10,0)');c.fillStyle=f;c.fillRect(0,0,W,H)},128,128)),gl=add(own(new THREE.PlaneGeometry(1.1,.9)),own(new THREE.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending})),0,.485,.02,g);gl.rotation.x=-Math.PI/2;gl.raycast=()=>{};
      const sm=C.smoke(g,.0,.75,-.02,.5,2.6);block(cx,z0+.7,1.6,1.2);C.shade([[0,.05,.85,.66,1]],g,.02,SHADE);
      // peats stacked to dry by the fire
      const p=C.kit(cx-1.12,.1,z0+.42);for(let i=0;i<15;i++){const c=Math.floor(i/5);p.plank(cx-1.12+((i%5)-2)*.105+r(-.01,.01),.05+c*.085,z0+.42+(c%2?.03:0),.09,.075,.27,{yaw:r(-.08,.08),wear:.02,colour:[0x33271e,0x2a2019,0x3b2e23][i%3]})}stand(p,root,0xb0b4ba,'stack');block(cx-1.12,z0+.42,.58,.34)}
    // The stool, sawn from a forked bough, with somebody's knitting left on it; and a basket of wool with the cards.
    function craftStool(x,z){
      const C=craft,N=C.noise,k=C.kit(x,.4,z),pt=t=>{const s=t*2-1;return [s*.27,.42+.012*N(s*3,1,2),-.13+.25*Math.abs(s)*Math.abs(s)*(s>0?1:.8)+.02]};
      k.grid(16,18,(u,v)=>{const a=u*Math.PI*2,p=pt(v),b=pt(Math.min(1,v+.02)),c=pt(Math.max(0,v-.02)),dx=b[0]-c[0],dz=b[2]-c[2],l=Math.hypot(dx,dz)||1,e=Math.pow(Math.sin(Math.PI*(.03+.94*v)),.25),w=(.1+.03*Math.exp(-Math.pow((v-.5)*5,2)))*e*(1+.08*N(v*7,Math.cos(a),1)),q=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),.6)*w;return [x+p[0]-dz/l*q,p[1]+Math.sin(a)*.034*e,z+p[2]+dx/l*q]},(u,v,p)=>{const m=.8+.35*N(p[0]*5,p[1]*30,p[2]*22);return [.17*m,.125*m,.082*m]},{round:true,uv:(u,v)=>[u*.6,v*1.4]});
      for(const [a,b] of [[-.22,.05],[.23,.08],[0,-.11]])k.pole([[x+a,.43,z+b],[x+a*1.12,.2,z+b*1.12],[x+a*1.25,0,z+b*1.3+(a?0:-.03)]],v=>.03-.006*v,{sides:8,wobble:.12,colour:0x5e4c39,cut:0x7c6850});
      // a stocking, half made, in grey and brown bands, and its ball of wool
      k.grid(14,14,(u,v)=>{const a=u*Math.PI*2;return [x-.13+.2*v,.468+Math.sin(a)*.014+.01*Math.sin(v*4),z-.075+.03*v+Math.cos(a)*(.045+.008*Math.sin(v*5))]},(u,v)=>{const m=.8+.22*Math.sin(u*90)*Math.sin(v*70),b=Math.floor(v*8)%3;return b===1?[.105*m,.075*m,.055*m]:[.33*m,.33*m,.315*m]},{round:true,plain:true});for(const s of [-1,0,1])k.pole([[x+.0+.02*s,.484,z-.13+.01*s],[x+.14-.02*s,.488,z+.03+.01*s]],.0032,{sides:4,colour:0x8c8e92,wobble:0});
      k.stone(x+.17,.5,z+.05,.052,{squash:.94,detail:2,jag:.05,colour:0x9a988e});for(let i=0;i<5;i++)k.pole(Array.from({length:9},(_,j)=>{const q=j/8*Math.PI*2,A=i*.7;return [x+.17+.054*(Math.cos(q)*Math.cos(A)),.5+.052*Math.sin(q),z+.05+.054*Math.cos(q)*Math.sin(A)]}),.004,{sides:4,colour:0x8d8b80,wobble:0});
      looked(stand(k,root,0xa8adb6,'stool'),card('roykstova'));C.shade([[x,z,.36,.3,1]],root,.02,SHADE);block(x,z,.45,.45);
      const bx=x+1.42,bz=z0+.5,b=C.kit(bx,.2,bz);C.creel(b,bx,.01,bz,.95);const r=chance(6);for(let i=0;i<13;i++)b.stone(bx+r(-.13,.13),.4+r(-.02,.07),bz+r(-.13,.13),r(.05,.085),{squash:.8,detail:2,jag:.22,colour:[0xa09e94,0x8f8d84,0x6a645e,0x4a4542][i%4]});for(const s of [0,1]){b.plank(bx-.36+s*.05,.03+.035*s,bz+.12,.13,.012,.22,{yaw:.3+s*.35,wear:.003,colour:0x6d5842});b.plank(bx-.36+s*.05+.06,.035+.035*s,bz+.28,.03,.02,.13,{yaw:.3+s*.35,wear:.003,colour:0x5d4a37})}stand(b,root,0x9ca2aa,'wool');block(bx,bz,.5,.5)}
    function plankShelf(sx,zc,L,rows,side){
      const k=craft.kit(sx,1,zc),wall=side>0?x0+T/2+.03:x1-T/2-.03,put=(a,y,o,la,hh,lo,c)=>k.plank(wall+side*o,y,zc+a,lo,hh,la,{colour:c,wear:.007});
      for(const y of rows){put(0,y-.462,.17,L,.042,.34,0x5e4d3b);put(0,y-.425,.335,L,.045,.02,0x4c3d2e);for(const e of [-1,0,1])if(e||L>3){put(e*(L/2-.22),y-.57,.05,.06,.26,.05,0x4c3d2e);put(e*(L/2-.22),y-.507,.16,.055,.05,.25,0x4c3d2e)}}stand(k,root,0x9da3ad,'shelf')}
    function craftTable(g){
      const k=craft.kit(0,.6,0),P={wear:.005},T_=[0x6a5844,0x5e4e3c,0x756250];for(let i=0;i<4;i++)k.plank(0,.768,-.33+i*.22,1.56,.042,.213,{...P,colour:T_[(i*2)%3]});for(const s of [-1,1]){k.plank(s*.6,.39,0,.06,.72,.5,{...P,colour:0x4f3f30});k.plank(s*.6,.035,0,.08,.07,.8,{...P,colour:0x46382a});k.plank(s*.6,.73,0,.08,.05,.82,{...P,colour:0x46382a})}k.plank(0,.25,0,1.36,.11,.035,{...P,colour:0x4f3f30});for(const s of [-1,1])k.plank(s*.66,.25,0,.05,.05,.05,{...P,colour:0x6f5b44});
      // a turned bowl of dry fish, and a knife; a wooden drinking bowl
      k.lathe(-.5,.79,-.14,[[.05,0],[.055,.012],[.11,.03],[.155,.07],[.162,.078],[.15,.078],[.1,.042],[0,.034]],(u,v,p)=>{const m=.8+.3*craft.noise(p[0]*7,p[1]*40,p[2]*7);return [.2*m,.145*m,.092*m]},{sides:26});for(let i=0;i<4;i++){const y=.845+i*.012,a=.4+i*.8;k.grid(6,8,(u,v)=>{const l=(v-.5)*.24,w=(u-.5)*.085*Math.pow(Math.sin(Math.PI*(.12+.8*v)),.6);return [-.5+l*Math.cos(a)-w*Math.sin(a),y+.012*Math.sin(u*Math.PI)+.01*Math.sin(v*5+i),-.14+l*Math.sin(a)+w*Math.cos(a)]},(u,v)=>{const m=.8+.3*craft.noise(u*8,v*14,i);return [.33*m,.28*m,.2*m]},{plain:true})}
      k.plank(-.5,.797,.2,.16,.006,.022,{wear:.001,yaw:.25,colour:0x6e7174});k.plank(-.375,.8,.168,.1,.018,.024,{wear:.002,yaw:.25,colour:0x4a3727});k.lathe(-.08,.79,-.24,[[.035,0],[.05,.02],[.058,.06],[.052,.062],[.04,.022],[0,.014]],(u,v)=>v>.25&&v<.6?[.2,.055,.04]:[.24,.18,.11],{sides:20,plain:true});
      const m=stand(k,g,0x9da3ad,'table');craft.shade([[0,0,.9,.5,1]],g,.02,SHADE);return m}
    function craftChair(g){const k=craft.kit(0,.46,0),C1=0x5a4836,P={wear:.004};for(const x of [-.105,.105])k.plank(x,.455,0,.205,.036,.42,{...P,colour:x>0?0x69563f:0x614f3b});for(const x of [-.18,.18]){k.plank(x,.22,-.17,.045,.44,.045,{...P,colour:C1});k.plank(x,.52,.19,.045,1.06,.04,{...P,pitch:.07,colour:C1});k.plank(x,.16,0,.025,.035,.34,{...P,colour:C1})}k.plank(0,.27,-.17,.34,.035,.022,{...P,colour:C1});
      for(const x of [-.08,0,.08])k.plank(x,.74,.206,.05,.46,.014,{...P,pitch:.07,colour:0x66533e});k.grid(12,3,(u,v)=>{const a=u*2-1;return [a*.215,.965+(v-.5)*.09+(v>.5?.035*(1-a*a):0),.216+.01*(v>.5?1:-1)*0]},()=>[.12,.086,.056]);k.plank(0,.96,.224,.42,.09,.018,{...P,colour:C1});const m=stand(k,g,0x9da3ad,'chair');delete m.raycast;return m}
    // The sea chest: boards painted blue, worn at the edges, bound with iron; hollow, as it must be.
    function craftChest(data){
      const C=craft,k=C.kit(0,.3,0),B=[0x31475a,0x2b4052,0x364d61],P={wear:.007};for(let c=0;c<2;c++){const y=.15+c*.21;for(const s of [-1,1]){k.plank(0,y,s*.235,1.0,.205,.03,{...P,colour:B[(c+(s>0?0:1))%3]});k.plank(s*.485,y,0,.03,.205,.44,{...P,colour:B[(c+2)%3]})}}k.plank(0,.05,0,1.0,.03,.48,{wear:0,colour:0x2a211a});k.plank(0,.025,0,1.06,.05,.53,{...P,colour:0x3e3026});
      const I=0x1b1a1a;for(const x of [-.36,.36])k.plank(x,.25,.254,.05,.44,.01,{wear:.002,colour:I});for(const s of [-1,1]){k.plank(s*.5,.25,.24,.014,.42,.05,{wear:.002,colour:I});k.pole(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [s*(.51+.035*Math.sin(a)),.31-.03*Math.sin(a),-.075+.15*i/8]}),.009,{sides:6,colour:I,wobble:0})}k.plank(0,.37,.253,.13,.15,.012,{wear:.003,colour:0x232222});
      k.pole([[0,.36,.255],[0,.36,.315]],.006,{sides:6,colour:0x6a5a30,wobble:0});k.pole(Array.from({length:11},(_,i)=>{const a=i/10*Math.PI*2;return [Math.sin(a)*.024,.36+Math.cos(a)*.0,.335+Math.cos(a)*.022]}),.005,{sides:5,colour:0x6a5a30,wobble:0});looked(stand(k,chest,0xa8aeb8,'chest'),data);
      lid=new THREE.Group();lid.position.set(0,.465,-.25);chest.add(lid);const l=C.kit(0,.05,.25),arc=(u,v,o=0)=>{const a=(v-.5)*1.5;return [(u-.5)*1.05,.0+(.075+o)*Math.cos(a)/1-.0,.25+(.268+o)*Math.sin(a)/Math.sin(.75)]};for(const o of [0,-.018])l.grid(14,10,(u,v)=>arc(u,v,o),(u,v,p)=>{const m=.85+.35*C.noise(p[0]*4,v*9,1),w=smooth(.35,.7,C.noise(p[0]*3+4,v*5,6))*.6;return o?[.05*m,.038*m,.028*m]:[(.032+.05*w)*m,(.062+.02*w)*m,(.098-.03*w)*m]});for(const s of [-1,1])l.grid(10,1,(u,v)=>{const p=arc(s<0?0:1,u);return [p[0]*.995,p[1]*v,p[2]]},()=>[.03,.056,.088]);for(const x of [-.36,.36])l.grid(1,10,(u,v)=>{const p=arc(.5,v,.006);return [x+(u-.5)*.05,p[1],p[2]]},()=>[.011,.0105,.0105],{plain:true});l.plank(0,.02,.262,1.06,.045,.545,{wear:.005,colour:0x293c4d});l.plank(0,.0,.53,.07,.1,.012,{wear:.002,colour:I});
      looked(stand(l,lid,0xa8aeb8,'lid'),data);C.shade([[0,.03,.66,.4,1]],chest,.02,SHADE);block(CHEST.x,CHEST.z,1.1,.6)}
    // The hjallur: slats with the wind between them, turf on its roof, and what hangs inside.
    function craftHjallur(hx,hz){
      const C=craft,k=C.kit(hx,1.1,hz),r=chance(77),W=1.24,D=1.44,S=[0x4e4a43,0x433f39,0x57524c,0x3a3732],P={wear:.007};for(const x of [-1,1])for(const z of [-1,1])k.plank(hx+x*W/2,1.0,hz+z*D/2,.09,2.0,.09,{...P,colour:0x4e463c});for(const y of [.1,1.0,1.95]){for(const z of [-1,1])k.plank(hx,y,hz+z*D/2,W,.08,.05,{...P,colour:0x544c42});for(const x of [-1,1])k.plank(hx+x*W/2,y,hz,.05,.08,D,{...P,colour:0x544c42})}
      const slat=(x,z,yaw)=>k.plank(x,1.02,z,.066,1.86+r(-.03,.03),.02,{...P,yaw,roll:r(-.008,.008),colour:S[Math.floor(r(0,4))]});for(let i=0;i<12;i++){const x=hx-W/2+.06+i*(W-.12)/11;slat(x,hz+D/2+.04,0);slat(x,hz-D/2-.04,0)}for(let i=0;i<14;i++)slat(hx+W/2+.04,hz-D/2+.06+i*(D-.12)/13,Math.PI/2);for(let i=0;i<9;i++)k.plank(hx-W/2-.03,1.0,hz-D/2+.08+i*.16,.02,1.9,.155,{...P,colour:0x3a352f});
      for(const [x,z] of [[-.3,-.35],[-.3,.02],[-.28,.4],[.12,-.42],[.14,-.1],[.1,.3],[.4,-.25],[.4,.12],[.38,.5]]){const L=.42+.1*((x*10+z*7)%1),t=1.86;k.pole([[hx+x,t+.06,hz+z],[hx+x,t-.06,hz+z]],.006,{sides:4,colour:0x8a7c5a});if(z*10%3<.9)k.grid(12,9,(u,v)=>{const a=u*Math.PI*2,q=[.02,.03,.04,.06,.085,.1,.1,.085,.06,.01][Math.round(v*9)];return [hx+x+Math.cos(a)*q*.6,t-.06-L*v,hz+z+Math.sin(a)*q]},(u,v,p)=>{const m=.7+.5*C.noise(p[0]*14,p[1]*9,p[2]*14);return [.17*m,.08*m,.054*m]},{round:true,plain:true});else for(const s of [-1,1])k.grid(4,8,(u,v)=>[hx+x+s*(.012+.05*Math.sin(v*Math.PI)*u),t-.04-.44*v,hz+z+(u-.5)*.1*Math.pow(Math.sin(Math.PI*(.1+.75*v)),.6)],(u,v)=>{const m=.8+.3*C.noise(u*5,v*12,s);return [.27*m,.245*m,.2*m]},{plain:true})}for(const x of [-.3,.12,.4])k.pole([[hx+x,1.9,hz-D/2],[hx+x,1.9,hz+D/2]],.018,{sides:6,colour:0x4e463c});
      k.grid(16,14,(u,v)=>{const x=(u-.5)*(W+.34),z=(v-.5)*(D+.34);return [hx+x,2.14+.09*u+.05*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.02*C.noise(x*5,1,z*5),hz+z]},(u,v,p)=>{const m=.8+.5*C.noise(p[0]*4,2,p[2]*4);return [.09*m,.114*m,.045*m]},{plain:true,uv:(u,v)=>[u*2,v*2]});k.plank(hx,2.05,hz,W+.3,.05,D+.3,{...P,colour:0x3c352c});for(const [x,z,w,d] of [[0,1,W+.36,.05],[0,-1,W+.36,.05],[1,0,.05,D+.36],[-1,0,.05,D+.36]])k.plank(hx+x*(W/2+.16),2.12+x*.045,hz+z*(D/2+.16),w,.12,d,{...P,colour:0x4c4337,wear:.012});
      looked(stand(k,root,0xa2a8b0,'hjallur'),card('hjallur'))}
    // The bench, the flag on its pole, and by the door the creel that was carried on the back by a band across the brow, and a peat-spade.
    function craftYard(){
      const {cx}=ROOM,C=craft,f=z1+T/2,bench=new THREE.Group();bench.position.set(cx+2.15,0,zy-.75);bench.rotation.y=Math.PI;root.add(bench);const b=C.kit(0,.44,0);for(const [z,c] of [[-.1,0x736a5d],[.1,0x7d7466]])b.plank(0,.445,z,1.3,.055,.195,{colour:c,wear:.012});for(const x of [-.48,.48])b.stone(x,.2,0,.2,{squash:1.05,sx:.72,sz:.95,detail:3,jag:.2,colour:0x5c5a55,moss:.4});const seat=stand(b,bench,0xa2a8b0,'bench');delete seat.raycast;C.shade([[0,0,.72,.32,1]],bench,.014,SHADE);block(cx+2.15,zy-.75,1.3,.5);
      registerSeat?.([seat],bench,new THREE.Vector3(0,1.18,-.05),Math.PI,{title:CARDS.bench[0],author:CARDS.bench[1],bookIds:books.map(b=>b.userData.book.id)});ours.push(seat);
      const px=x1+.1,pz=zy-.6,p=C.kit(px,1.5,pz);p.pole([0,1.1,2.2,3.3,4.3].map(y=>[px,y,pz]),v=>.042-.014*v,{sides:12,wobble:.02,colour:(u,v,q)=>{const m=.85+.15*C.noise(q[0]*20,q[1]*3,q[2]*20);return [.42*m,.43*m,.43*m]}});p.lathe(px,4.28,pz,[[0,0],[.05,.015],[.058,.045],[.045,.08],[0,.095]],0x7c6630,{sides:14,plain:true});p.pole([[px-.045,4.2,pz+.01],[px-.06,2.6,pz+.03],[px-.045,1.1,pz+.01]],.004,{sides:4,colour:0x8d8872,wobble:0});p.plank(px-.045,1.1,pz,.02,.16,.03,{colour:0x3a3027,wear:.003});for(let i=0;i<6;i++)p.stone(px+Math.cos(i)*.12,.05,pz+Math.sin(i)*.12,.09,{squash:.7,detail:2,colour:0x5a5853});looked(stand(p,root,0xa8aeb8,'pole'),card('flag'));block(px,pz,.3,.3);
      // white, with a red cross edged with blue: six, one, two, one and twelve parts long, six, one, two, one and six deep
      const t=own(canvasTexture((c,W,H)=>{const u=H/16;c.fillStyle='#b4b6b8';c.fillRect(0,0,W,H);c.fillStyle='#1d4a82';c.fillRect(u*6,0,u*4,H);c.fillRect(0,u*6,W,u*4);c.fillStyle='#9a2a34';c.fillRect(u*7,0,u*2,H);c.fillRect(0,u*7,W,u*2);const n=chance(1919);for(let i=0;i<9000;i++){c.fillStyle=n()>.5?'rgba(0,0,0,.05)':'rgba(255,255,255,.05)';c.fillRect(n()*W,n()*H,1+n()*4,1)}},440,320)),q=C.kit(px-.6,3.66,pz);
      q.grid(36,12,(u,v)=>{const s=u*1.18,w=.055*Math.sin(u*9+v*1.2)*u+.03*Math.sin(u*17+v*2)*u;return [px-.05-s*.95,3.24+.86*v-.12*u*u,pz+w]},(u,v)=>{const l=.86+.26*Math.cos(u*9+v*1.2);return [l,l,l]},{plain:true,uv:(u,v)=>[u,v]});const flag=q.mesh(root,std({map:t,vertexColors:true,side:THREE.DoubleSide,roughness:.95,color:0xb0b4bc}));flag.name='faroe-flag';mark(flag,{...card('flag'),reach:4.6});
      const k=C.kit(cx+2.45,.5,f+.25),lx=cx+2.5,lz=f+.27,SL=0x7b705f;for(let i=0;i<4;i++)for(const s of [-1,1]){k.plank(lx-.18+i*.12,.33,lz+s*.17,.08,.6,.016,{colour:[SL,0x6b6153][i%2],wear:.005})}for(const s of [-1,1])for(const z of [-.09,.09])k.plank(lx+s*.225,.33,lz+z,.016,.6,.11,{colour:0x6f6455,wear:.005});for(const y of [.12,.56])for(const s of [-1,1]){k.plank(lx,y,lz+s*.185,.47,.045,.014,{colour:0x5a5043,wear:.003});k.plank(lx+s*.24,y,lz,.014,.045,.37,{colour:0x5a5043,wear:.003})}k.plank(lx,.06,lz,.44,.02,.33,{colour:0x3e372e});const r=chance(9);for(let i=0;i<14;i++)k.plank(lx+r(-.13,.13),.5+r(0,.16),lz+r(-.08,.08),.2,.07,.09,{yaw:r(-1,1),roll:r(-.4,.4),wear:.025,colour:[0x33271e,0x2a2019,0x3b2e23][i%3]});
      k.pole(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI;return [lx+Math.cos(a)*.24,.55-.2*Math.sin(a),lz+.2+.05*Math.sin(a)]}),.014,{sides:4,colour:0x8c8474});
      const sx=cx+1.98,L=C.line([sx,.12,f+.36],[sx+.05,1.42,f+.1],4);k.pole(L,.018,{sides:7,colour:0x74664f});k.plank(sx+.053,1.45,f+.095,.15,.03,.032,{colour:0x6a5b46,wear:.004});k.plank(sx,.17,f+.355,.09,.34,.022,{pitch:-.2,colour:0x5c4d3c,wear:.004});k.plank(sx,.02,f+.385,.095,.13,.012,{pitch:-.2,colour:0x262424,wear:.002});k.plank(sx+.07,.03,f+.37,.012,.12,.1,{pitch:-.2,colour:0x262424,wear:.002});
      C.oar(k,[x0+.75,.02,f+.5],[x0+1.25,2.35,f+.1]);C.oar(k,[x0+1.0,.02,f+.52],[x0+1.42,2.3,f+.1]);stand(k,root,0x9ca2aa,'gear');block(cx+2.35,f+.25,.95,.5)}
    // The painted view, on a ring about the front of the house, a dome over it, and the seal.
    function paintedView(){
      const {cx}=ROOM,g=new THREE.Group();g.position.set(cx,0,z1);outside.add(g);
      const air=own(new THREE.MeshBasicMaterial({map:own(canvasTexture((c,W,H)=>{const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#56678a');s.addColorStop(.4,'#8a98ac');s.addColorStop(HORIZON-.005,'#b4b0ae');s.addColorStop(HORIZON+.005,'#4a5c6c');s.addColorStop(.72,'#4a5a3a');s.addColorStop(1,'#56663c');c.fillStyle=s;c.fillRect(0,0,W,H)},16,512)),side:THREE.BackSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,g);ring.name='faroe-view';ring.raycast=()=>{};
      const high=own(canvasTexture((c,W,H)=>{const a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,'#46557a');a.addColorStop(1,'#5a6a86');c.fillStyle=a;c.fillRect(0,0,W,H)},64,64)),dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:high,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      // The picture runs north, east, south, west; the ring is seen from inside, so it is laid on turned about.
      try{new THREE.TextureLoader().load(`${pictures}faroe-view.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.wrapS=THREE.RepeatWrapping;texture.repeat.x=-1;texture.anisotropy=8;own(texture);air.map=texture;air.needsUpdate=true})}catch(e){}
      const a=-.2,tex=own(canvasTexture(drawSeal,256,256));seal=add(own(new THREE.PlaneGeometry(2.9,2.9)),own(new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,fog:false,color:VIEW_DIM})),Math.sin(a)*(R-1.5),EYE-3.6,Math.cos(a)*(R-1.5),g);seal.rotation.y=a+Math.PI;seal.name='faroe-seal';seal.raycast=()=>{};seal.visible=false}
    // A grey seal's head and shoulders out of the water, wet, with the pale sky on her, looking this way; rings go out from her.
    function drawSeal(c,W,H){
      c.clearRect(0,0,W,H);const X=W/2,w=H*.66,n=chance(13);for(let i=0;i<5;i++){c.strokeStyle=`rgba(190,204,214,${.5-.09*i})`;c.lineWidth=2.4-.3*i;c.beginPath();c.ellipse(X,w+4+i*3,W*(.17+.075*i),H*(.022+.014*i),0,0,7);c.stroke()}
      const body=c.createLinearGradient(X-46,0,X+46,0);body.addColorStop(0,'#23282c');body.addColorStop(.35,'#4a5054');body.addColorStop(.62,'#6a6e6e');body.addColorStop(1,'#33383c');c.fillStyle=body;c.beginPath();c.moveTo(X-44,w+6);c.bezierCurveTo(X-42,w-22,X-33,w-30,X-31,w-52);c.bezierCurveTo(X-31,w-84,X-17,w-98,X+1,w-98);c.bezierCurveTo(X+20,w-98,X+32,w-83,X+32,w-52);c.bezierCurveTo(X+34,w-30,X+44,w-20,X+46,w+6);c.quadraticCurveTo(X,w+13,X-44,w+6);c.fill();
      c.save();c.clip();for(let i=0;i<150;i++){c.fillStyle=n()>.45?'rgba(20,24,26,.3)':'rgba(176,182,180,.2)';c.beginPath();c.ellipse(X-46+n()*92,w-98+n()*100,1+n()*4,1+n()*2.4,n()*3,0,7);c.fill()}const top=c.createRadialGradient(X+6,w-88,2,X+6,w-84,34);top.addColorStop(0,'rgba(196,208,216,.55)');top.addColorStop(1,'rgba(196,208,216,0)');c.fillStyle=top;c.fillRect(0,0,W,H);c.restore();
      const m=c.createRadialGradient(X,w-46,2,X,w-46,22);m.addColorStop(0,'#878880');m.addColorStop(1,'rgba(120,122,116,0)');c.fillStyle=m;c.beginPath();c.ellipse(X,w-46,21,15,0,0,7);c.fill();for(const s of [-1,1]){c.fillStyle='rgba(18,20,22,.65)';c.beginPath();c.ellipse(X+s*15,w-67,7.5,7,0,0,7);c.fill();c.fillStyle='#08090a';c.beginPath();c.ellipse(X+s*15,w-66.5,5.2,5.4,0,0,7);c.fill();c.fillStyle='rgba(220,230,236,.8)';c.beginPath();c.arc(X+s*15+1.6,w-69,1.3,0,7);c.fill();c.strokeStyle='#0c0d0e';c.lineWidth=2;c.beginPath();c.moveTo(X+s*2.5,w-49);c.quadraticCurveTo(X+s*7,w-55,X+s*4,w-57);c.stroke();c.strokeStyle='rgba(214,214,204,.6)';c.lineWidth=.8;for(let i=0;i<6;i++){c.beginPath();c.moveTo(X+s*10,w-45+i*2);c.quadraticCurveTo(X+s*24,w-46+i*4,X+s*(33+i),w-41+i*6);c.stroke()}}
      c.fillStyle='#1a1b1c';c.beginPath();c.ellipse(X,w-53,5.5,3.4,0,0,7);c.fill();c.strokeStyle='rgba(16,16,16,.75)';c.lineWidth=1.6;c.beginPath();c.moveTo(X,w-49);c.lineTo(X,w-43);c.moveTo(X-12,w-37);c.quadraticCurveTo(X-6,w-41,X,w-43);c.quadraticCurveTo(X+6,w-41,X+12,w-37);c.stroke()}
    // A small board with a name burnt into it: what a card is about, to be read from the hearthrug.
    function plate(key,text,x,y,z,yaw){const map=own(canvasTexture((c,W,H)=>{const n=chance(key.length*97+7);c.fillStyle='#83705a';c.fillRect(0,0,W,H);for(let i=0;i<240;i++){const y=n()*H;c.strokeStyle=n()>.5?'rgba(34,24,16,.22)':'rgba(170,144,108,.14)';c.lineWidth=.6+n()*1.6;c.beginPath();c.moveTo(0,y);c.bezierCurveTo(W*.3,y+n()*6-3,W*.6,y+n()*6-3,W,y+n()*4-2);c.stroke()}c.strokeStyle='rgba(20,13,8,.8)';c.lineWidth=3;c.strokeRect(10,10,W-20,H-20);c.fillStyle='#150e09';c.textAlign='center';const L=text.split('|');L.forEach((s,i)=>{c.font=`${i?'italic ':'bold '}${i?27:33}px Georgia`;c.fillText(s,W/2,H/2+12+(i-(L.length-1)/2)*40,W-40)})},320,180));
      const g=box(.44,.26,.022,std({map,roughness:.9,color:0xa8acb4}),x,y,z,root);g.rotation.y=yaw;g.name='faroe-plate';mark(g,card(key))}
    // The same, made by hand, in pieces, so that a reader still at the bottles' shelf does not wait on it.
    function planByHand(){
      const {cx,cz}=ROOM,wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      pending=[()=>{layGround();layWalls(card('yard'))},()=>raiseFront(),()=>lineRoom(),()=>{raiseHearth();craftStool(cx+1.3,z0+1.35)},()=>furnish(wood),()=>{buildTable(cx,cz+.5,wood);chest=new THREE.Group();chest.position.set(CHEST.x,0,CHEST.z);root.add(chest);craftChest({type:'faroe-chest',title:CARDS.chest[0],author:CARDS.chest[1],action:'OPEN'})},()=>{craftHjallur(x0+.4,z1+1.6);block(x0+.4,z1+1.6,1.3,1.5);craftYard();wallSigns()},()=>{grow();paintedView()},()=>finish()]}

    // ---------- the room and the yard ----------
    function build(){
      root=new THREE.Group();root.name='faroe';root.position.y=LIFT;outside=new THREE.Group();outside.name='faroe-outside';root.add(outside);const {cx,cz,w,d,h}=ROOM;dims.clear();craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1859})||null;if(craft)return planByHand();
      const boardTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#6a4a2e';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=32){const v=90+((x*13)%40);c.fillStyle=`rgb(${v},${v*.72|0},${v*.48|0})`;c.fillRect(x+1,0,30,H);c.fillStyle='rgba(20,10,4,.6)';c.fillRect(x,0,1.5,H)}},256,256));
      boardTex.wrapS=boardTex.wrapT=THREE.RepeatWrapping;boardTex.repeat?.set?.(3,1);
      const floorTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#5a4028';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=26){c.fillStyle=`rgba(${20+((y*7)%30)},12,6,.5)`;c.fillRect(0,y,W,2)}},256,256));
      floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat?.set?.(3,4);
      const panel=std({color:0xb08a60,map:boardTex,roughness:.85}),floor=std({color:0x8a6a4a,map:floorTex,roughness:.9}),tar=std({color:0x1c1814,roughness:.9}),
        wood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),turf=std({color:0x4f6e34,roughness:1}),flag=std({color:0x9a948a,roughness:.95}),stone=std({color:0x4a4640,roughness:1});
      // Floors: the room's boards, the yard's flags, and the infield below the wall.
      box(w,.3,d,floor,cx,-.149,cz,root);box(w+1,.3,YARD,flag,cx,-.15,z1+YARD/2,root);
      box(w+6,.3,5,std({color:0x557a3c,roughness:1}),cx,-.5,zy+2.5,root);
      // Walls: tarred timber outside, panelled inside; the south wall with the doorway onto the yard.
      const T=.3;
      for(const [ww,hh,dd,x,z,ix,iz] of [[w+T,h,T,cx,z0,0,1],[T,h,d,x0,cz,1,0],[T,h,d,x1,cz,-1,0]]){box(ww,hh,dd,tar,x,hh/2,z,root);box(ix?.02:ww-T,hh,iz?.02:dd,panel,x+ix*(T/2+.011),hh/2,z+iz*(T/2+.011),root)}
      const dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2,piece=(a,b,y0,y1)=>{box(b-a,y1-y0,T,tar,(a+b)/2,(y0+y1)/2,z1,root);box(b-a,y1-y0,.02,panel,(a+b)/2,(y0+y1)/2,z1-T/2-.011,root)};
      piece(x0-T/2,dl,0,h);piece(dr,x1+T/2,0,h);piece(dl,dr,2.2,h);
      // The ceiling, with the smoke-hole over the hearth; the turf roof over it, and a little wooden flue.
      const hole=.7,hz=z0+1.1;
      box(w,.08,hz-hole/2-z0,wood,cx,h,(z0+hz-hole/2)/2,root);box(w,.08,z1-(hz+hole/2),wood,cx,h,(hz+hole/2+z1)/2,root);
      box((w-hole)/2,.08,hole,wood,(x0+cx-hole/2)/2,h,hz,root);box((w-hole)/2,.08,hole,wood,(x1+cx+hole/2)/2,h,hz,root);
      for(let bx=x0+1;bx<x1;bx+=1.6)box(.18,.2,d,wood,bx,h-.14,cz,root);
      const sky=add(own(new THREE.PlaneGeometry(hole,hole)),own(new THREE.MeshBasicMaterial({color:0xd8dcec,fog:false})),cx,h+.45,hz,root);sky.rotation.x=Math.PI/2;mark(sky,card('smoke'));
      for(const [sx,sz,ww,dd] of [[cx-hole/2-.03,hz,.06,hole],[cx+hole/2+.03,hz,.06,hole],[cx,hz-hole/2-.03,hole+.12,.06],[cx,hz+hole/2+.03,hole+.12,.06]])box(ww,.5,dd,wood,sx,h+.25,sz,root);
      for(const side of [-1,1]){const slope=box(w+1,.3,d/2+.9,turf,cx,h+1.05,cz+side*(d/4+.2),root);slope.rotation.x=side*.5;mark(slope,card('roof'))}
      furnish(wood);
      buildHearth(cx,z0,wood);buildTable(cx,cz+.5,wood);buildChest(wood);buildYard(wood,stone,turf);buildView();finish();
    }
    // The shelves on the side walls, the signs, the pictures and the plates.
    function furnish(wood){
      const {cx,cz}=ROOM,front=z1-(craft?.21:.18),back=z0+(craft?.21:.18);
      mark(craft?sign(root,'THE FAROE ISLANDS','Kirkjubøur, the roykstova',2.1,.36,cx-2.2,2.42,back):sign(root,'THE FAROE ISLANDS','Kirkjubøur, the roykstova',2.4,.4,cx,2.5,z0+.18),card('sign'));
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.05,1.95];
      for(const group of groups){
        const per=group.books.length>3?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(1.0,(group.length-.3)/Math.max(1,per));
        const side=group.wall==='west'?1:-1,sx=group.wall==='west'?x0+.34:x1-.34,yaw=side*Math.PI/2,zc=cz+group.along;
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{x:sx,y:ROWS[row],z:zc+offset,yaw},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1);if(craft)plankShelf(sx,zc,group.length,rows,side);else for(const y of rows)box(.34,.05,group.length,wood,sx-side*.02,y-.46,zc,root);block(sx,zc,.7,group.length+.2);
        const label=sign(root,group.name,group.sub,Math.min(2.2,group.length-.1),.34,group.wall==='west'?x0+.22:x1-.22,rows.at(-1)+.64,zc);label.rotation.y=yaw;mark(label,card(`shelf_${group.key}`));
      }
      hang('roykstova',cx-2.85,1.75,back,0,.95);hang('milkmaids',cx-1.55,1.75,back,0,.8);hang('fishermen',cx+1.55,1.75,back,0,.8);hang('thorshavn',cx+2.85,1.75,back,0,.95);
      hang('map',cx-2.6,1.65,front,Math.PI,.62);hang('dance',cx+2.75,1.65,front,Math.PI,.95);
      const plain=(key,text,x,y,z,yaw)=>{const p=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x,y,z,root);p.rotation.y=yaw;mark(p,card(key))};
      for(const a of [['dicuil','Dicuil|the hermits, about 825',cx-1.55,1.45,front,Math.PI],['settlement','The Norse|and Tinganes',cx-.55,2.6,front,Math.PI],['sigmund','Sigmund|and Thrand',cx+.55,2.6,front,Math.PI],['language','Føroyskt|the language',cx-1.55,1.08,back,0],['ballads','The ballads|and the dance',cx+1.55,1.08,back,0]])(craft?plate:plain)(...a);
    }
    function finish(){
      const {cx,cz}=ROOM;
      // The fire, and the light night through the door and the smoke-hole.
      night=new THREE.DirectionalLight(0xc8d0ec,.55);night.userData.shines=()=>contains(player.pos.x,player.pos.z);night.position.set(cx+6,10,cz+20);night.target.position.set(cx,0,cz);root.add(night);root.add(night.target);
      fire=new THREE.PointLight(0xffa860,.9,8,2);fire.position.set(cx,1.0,z0+.9);root.add(fire);
      if(wasFound())leaveBook();
      if(placeVisitorsBook){placeVisitorsBook({parent:root,x:cx+3.3,z:z1+1.1,mark,own,...craft?{wood:std({color:0x3a2c20,roughness:.8})}:{}});block(cx+3.3,z1+1.1,1.0,.7)}
      scene.add(root);
    }
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,faroe:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'faroe-picture',picture:key,title:p.title,author:CARDS[p.card][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.1,height+.1,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.1)/(height+.1)}})}catch(e){}
      return g}
    // The hearth against the north wall, as in Klein's photograph: a box of planks filled with stones and ash, the turf
    // fire on it, and the kettle hung from a wooden arm.
    function buildHearth(x,wallZ,wood){
      const g=new THREE.Group();g.position.set(x,0,wallZ+.7);root.add(g);const fireCard=card('hearth');
      for(const part of [box(1.3,.45,.9,wood,0,.225,0,g),box(1.2,.04,.8,std({color:0x5a5650,roughness:1}),0,.47,0,g)])mark(part,fireCard);
      const embers=mark(box(.6,.06,.45,std({color:0x2a0e06,emissive:0xc8360c,emissiveIntensity:.8,roughness:.9}),0,.52,.05,g),fireCard);
      // Peats laid on the embers, dark, glowing only at their edges.
      const peat=std({color:0x2a1c12,emissive:0x6a1e08,emissiveIntensity:.35,roughness:1});
      for(const [tx,tz,ry] of [[-.16,-.08,.3],[.14,.1,-.5],[0,-.14,1.2],[-.04,.14,.9]]){const p=mark(box(.2,.07,.1,peat,tx,.58,tz,g),fireCard);p.rotation.y=ry}
      const post=box(.12,2.3,.12,wood,.75,1.15,-.35,g),arm=box(1.0,.1,.1,wood,.3,2.0,-.35,g);
      const chain=box(.02,1.0,.02,std({color:0x1a1714,metalness:.4,roughness:.6}),-.05,1.5,-.35,g);
      const kettle=add(own(new THREE.SphereGeometry(.18,12,8)),std({color:0x1a1714,roughness:.5,metalness:.4}),-.05,.92,-.3,g);kettle.scale.set(1,.85,1);
      for(const part of [post,arm,chain,kettle])mark(part,fireCard);
      root.userData.embers=embers;block(x,wallZ+.7,1.6,1.2);
      // A stool by the fire, and the knitting left on it.
      const stool=new THREE.Group();stool.position.set(x+1.3,0,wallZ+1.3);root.add(stool);box(.4,.05,.4,wood,0,.42,0,stool);for(const [lx,lz] of [[-.15,-.15],[.15,-.15],[0,.15]])box(.04,.42,.04,wood,lx,.21,lz,stool);
      mark(add(own(new THREE.SphereGeometry(.08,8,6)),std({color:0xd8d0bc,roughness:1}),.05,.5,0,stool),card('roykstova'));block(x+1.3,wallZ+1.3,.45,.45);
    }
    // The table with the bottle home, and two chairs that are the library's seats.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{box(1.5,.05,.85,wood,0,.76,0,g);for(const [lx,lz] of [[-.66,-.36],[.66,-.36],[-.66,.36],[.66,.36]])box(.06,.75,.06,wood,lx,.375,lz,g);
      add(own(new THREE.CylinderGeometry(.06,.05,.12,12)),std({color:0xd8d0bc,roughness:1}),-.5,.84,-.1,g)}
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'faroe-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.3,.88,0);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plateTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plateTex,roughness:.5,metalness:.3}),0,-.1,.065,b);
      const signTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a057';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 40px Georgia';c.fillText('THE WAY HOME',W/2,66);c.font='italic 32px Georgia';c.fillText('look into the bottle',W/2,112);c.font='bold 28px Georgia';c.fillText('THE LONG CORRIDOR',W/2,150)},420,180));
      const signMat=std({map:signTex,roughness:.45,metalness:.35}),brassMat=std({color:0xb08d3a,metalness:.6,roughness:.4}),signParts=[];
      for(const side of [1,-1]){const face=add(own(new THREE.PlaneGeometry(.36,.155)),signMat,0,.12,-.13+side*.004,b);if(side<0)face.rotation.y=Math.PI;signParts.push(face)}
      signParts.push(box(.37,.165,.006,brassMat,0,.12,-.13,b),box(.012,.14,.012,brassMat,0,-.03,-.13,b),box(.09,.012,.05,brassMat,0,-.1,-.13,b));
      for(const part of [body,neck,hull,label,...signParts])mark(part,exit);
      block(x,z,1.7,1.05);
      for(const side of [-1,1]){const chair=new THREE.Group();chair.position.set(x+side*1.1,0,z);chair.rotation.y=side*Math.PI/2;root.add(chair);
        const parts=craft?[craftChair(chair)]:[box(.44,.04,.42,wood,0,.46,0,chair),box(.44,.55,.035,wood,0,.8,.2,chair)];if(!craft)for(const [lx,lz] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.035,.46,.035,wood,lx,.23,lz,chair);
        block(x+side*1.1,z,.5,.5);registerSeat?.(parts,chair,new THREE.Vector3(0,1.18,-.05),side*Math.PI/2,{title:'A chair at the table',author:'Sit in the roykstova and read one of the islands’ books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part)}
    }
    // The sea chest in the north-west corner, painted, with its key in the lock. Its lid is a group of its own, hinged at
    // the back, so that it can be opened.
    function buildChest(wood){
      chest=new THREE.Group();chest.position.set(CHEST.x,0,CHEST.z);root.add(chest);const paint=std({color:0x3c5a78,roughness:.8}),data={type:'faroe-chest',title:CARDS.chest[0],author:CARDS.chest[1],action:'OPEN'};
      mark(box(1.0,.48,.5,paint,0,.24,0,chest),data);for(const bx of [-.42,.42])box(.05,.5,.52,wood,bx,.25,0,chest);
      lid=new THREE.Group();lid.position.set(0,.48,-.25);chest.add(lid);mark(box(1.02,.06,.52,paint,0,.03,.26,lid),data);
      const iron=std({color:0x1a1714,metalness:.5,roughness:.5});mark(box(.1,.12,.02,iron,0,.38,.26,chest),data);mark(box(.02,.06,.04,MAT.brass||iron,0,.36,.29,chest),data);
      block(CHEST.x,CHEST.z,1.1,.6)}
    // The yard: flagstones, a drystone wall along its south edge with turf on top, the hjallur at its west end, a bench
    // facing the fjord, and the flag at the east end.
    function buildYard(wood,stone,turf){
      const {cx}=ROOM,wallData=card('yard');
      for(const part of [box(ROOM.w+1,.85,.4,stone,cx,.425,zy-.2,root),box(ROOM.w+1,.12,.44,turf,cx,.91,zy-.2,root)])mark(part,wallData);
      const hj=new THREE.Group();hj.position.set(x0+.4,0,z1+1.6);root.add(hj);const slat=std({color:0x6a5a48,roughness:.95}),hData=card('hjallur');
      for(let i=0;i<7;i++){mark(box(.06,2.0,1.4,slat,-.55+i*.18,1.0,0,hj),hData)}box(1.3,.08,1.6,std({color:0x2a2420,roughness:.9}),0,2.05,0,hj);block(x0+.4,z1+1.6,1.3,1.5);
      const bench=new THREE.Group();bench.position.set(cx+1.6,0,zy-.75);bench.rotation.y=Math.PI;root.add(bench);
      const parts=[box(1.2,.06,.4,wood,0,.44,0,bench)];for(const lx of [-.5,.5])box(.08,.44,.36,wood,lx,.22,0,bench);
      block(cx+1.6,zy-.75,1.3,.5);registerSeat?.(parts,bench,new THREE.Vector3(0,1.18,-.05),Math.PI,{title:CARDS.bench[0],author:CARDS.bench[1],bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part);
      const pole=box(.07,4.2,.07,std({color:0xeeeae0,roughness:.7}),x1+.1,2.1,zy-.6,root);mark(pole,card('flag'));block(x1+.1,zy-.6,.3,.3);
      const flagTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#ffffff';c.fillRect(0,0,W,H);const u=H/16;c.fillStyle='#0065bd';c.fillRect(W*7/22-u*3,0,u*6,H);c.fillRect(0,H/2-u*3,W,u*6);c.fillStyle='#ef303e';c.fillRect(W*7/22-u*2,0,u*4,H);c.fillRect(0,H/2-u*2,W,u*4)},220,160));
      const f=add(own(new THREE.PlaneGeometry(1.1,.8)),std({map:flagTex,side:THREE.DoubleSide,roughness:.9}),x1+.1-.58,3.75,zy-.6,root);mark(f,card('flag'));
      wallSigns();
    }
    // Two signs on the inside face of the yard wall, facing the house.
    function wallSigns(){
      const {cx}=ROOM;
      for(const [text,sub,x,key] of [['KIRKJUBØUR','A light night at midsummer',craft?cx-2.05:cx-1.6,'night'],['ST MAGNUS','The cathedral without a roof',craft?cx+2.15:cx,'kirkjubour']]){const s=sign(root,text,sub,1.5,.26,x,craft?.56:.6,zy-(craft?.52:.41));s.rotation.y=Math.PI;mark(s,card(key))}
    }
    // The view: south over the infield to the fjord, with Hestur and Koltur across it to the west and Sandoy far off to
    // the south; the roofless walls of the cathedral on the shore to the east, St Olaf's church beside them; the steep
    // green hillside behind. The sky is pale all round, palest in the north where the sun is just below the hills. The seal
    // waits in the fjord, hidden until she is seen.
    function buildView(){
      const {cx}=ROOM;
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored. North at 0 and W, east at W/4, south at W/2, west at 3W/4.
        let k=61;const r=()=>(k=(k*9301+49297)%233280)/233280,hz=H*HORIZON;
        const sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#2c3660');sky.addColorStop(.55,'#6c7598');sky.addColorStop(1,'#c9b2a6');c.fillStyle=sky;c.fillRect(0,0,W,H);
        for(const nx of [0,W]){const glow=c.createRadialGradient(nx,hz,4,nx,hz,W*.16);glow.addColorStop(0,'rgba(240,190,150,.8)');glow.addColorStop(1,'rgba(255,200,160,0)');c.fillStyle=glow;c.fillRect(0,0,W,hz)}
        // Low cloud lying along the tops.
        c.fillStyle='rgba(230,232,240,.35)';for(let i=0;i<18;i++){c.beginPath();c.ellipse(W*r(),hz-H*(.08+r()*.1),W*(.03+r()*.05),H*.02,0,0,7);c.fill()}
        // The fjord, from east round through south to west.
        const sea=c.createLinearGradient(0,hz,0,H);sea.addColorStop(0,'#7a849c');sea.addColorStop(1,'#2a3446');c.fillStyle=sea;c.fillRect(W*.2,hz,W*.65,H-hz);
        // Sandoy, long and low, far to the south; Hestur, steep, across the fjord to the south-west; Koltur, a green hump
        // with a high head, to the west.
        const isle=(a,b,top,color,sharp=.3)=>{c.fillStyle=color;c.beginPath();c.moveTo(W*a,hz+2);for(let t=0;t<=1.0001;t+=.02){const x=a+(b-a)*t,rise=Math.min(1,Math.min(t,1-t)/sharp)**.7;c.lineTo(W*x,hz-H*top*rise*(.9+.08*Math.sin(t*19)+.05*Math.sin(t*7)))}c.lineTo(W*b,hz+2);c.fill()};
        isle(.4,.5,.05,'#4c5670',.4);isle(.53,.64,.16,'#34483c',.2);isle(.67,.73,.13,'#3a4e40',.3);
        // Their cliffs, dark bands at the foot of each.
        c.fillStyle='rgba(20,22,24,.55)';c.fillRect(W*.53,hz-H*.03,W*.11,H*.03);c.fillRect(W*.67,hz-H*.025,W*.06,H*.025);
        // The hillside behind the house, north round to east and west: steep green slopes with bands of rock.
        const land=(from,to,top,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(W*from,H);for(let t=0;t<=1.0001;t+=.01){const x=from+(to-from)*t;c.lineTo(W*x,hz-H*top*Math.min(1,Math.min(t,1-t)*5)+H*.012*Math.sin(t*23))}c.lineTo(W*to,H);c.fill()};
        land(-.22,.24,.3,'#34502c');land(.84,1.22,.3,'#34502c');
        c.strokeStyle='rgba(60,56,50,.55)';c.lineWidth=3;for(const [a,b] of [[-.2,.22],[.86,1.2]])for(let j=1;j<4;j++){c.beginPath();for(let t=0;t<=1;t+=.02){const x=a+(b-a)*t,y=hz-H*.3*Math.min(1,Math.min(t,1-t)*5)*(1-j*.22);t?c.lineTo(W*x,y):c.moveTo(W*x,y)}c.stroke()}
        // The infield, near, with sheep, and the shore below it.
        c.fillStyle='#4a6e38';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,H*(.78+.02*Math.sin(x/W*Math.PI*2*4)));c.lineTo(W,H);c.fill();
        for(let i=0;i<30;i++){const x=W*r(),y=H*(.8+r()*.15);c.fillStyle='#e8e2d4';c.beginPath();c.ellipse(x,y,7,4.5,0,0,7);c.fill();c.fillStyle='#2a2420';c.fillRect(x+5,y-3,3,3)}
        // The cathedral's roofless walls on the shore to the south-east, with their pointed windows; St Olaf's church, white
        // with a black roof, beside them.
        const mx=W*.33,my=hz+H*.07;c.fillStyle='#6a665e';c.fillRect(mx-W*.014,my-H*.07,W*.028,H*.07);c.beginPath();c.moveTo(mx-W*.014,my-H*.07);c.lineTo(mx-W*.014,my-H*.1);c.lineTo(mx-W*.009,my-H*.07);c.fill();
        c.fillStyle='#3a3832';for(let i=0;i<4;i++){const wx=mx-W*.011+i*W*.0062;c.beginPath();c.moveTo(wx,my-H*.015);c.lineTo(wx,my-H*.045);c.lineTo(wx+W*.0018,my-H*.055);c.lineTo(wx+W*.0036,my-H*.045);c.lineTo(wx+W*.0036,my-H*.015);c.fill()}
        const ox=W*.3,oy=hz+H*.08;c.fillStyle='#e6e2d8';c.fillRect(ox-W*.01,oy-H*.04,W*.02,H*.04);c.fillStyle='#1e1e20';c.beginPath();c.moveTo(ox-W*.011,oy-H*.04);c.lineTo(ox,oy-H*.062);c.lineTo(ox+W*.011,oy-H*.04);c.fill();
        // The farmhouse's neighbours: tarred houses with grass roofs, along the shore.
        for(let i=0;i<5;i++){const x=W*(.24+r()*.1),y=hz+H*(.1+r()*.04),s=10+r()*8;c.fillStyle='#2a2622';c.fillRect(x,y,s*2,s);c.fillStyle='#4f6e34';c.fillRect(x-3,y-5,s*2+6,6)}},4096,512));
      const g=new THREE.Group();g.position.set(cx,0,z1);root.add(g);
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false})),0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#222a4c');gr.addColorStop(1,'#2c3660');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:0x4a6a3a,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
      // The seal, her head above the water in the fjord, facing the house.
      const a=-.25,sealTex=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(220,226,236,.5)';c.beginPath();c.ellipse(W*.5,H*.82,W*.4,H*.08,0,0,7);c.fill();
        c.fillStyle='#3a3a3c';c.beginPath();c.ellipse(W*.5,H*.7,W*.16,H*.12,0,0,7);c.fill();c.beginPath();c.ellipse(W*.5,H*.45,W*.13,H*.2,0,0,7);c.fill();
        c.fillStyle='#111';c.beginPath();c.arc(W*.45,H*.4,W*.022,0,7);c.arc(W*.55,H*.4,W*.022,0,7);c.fill();c.fillStyle='#1a1a1a';c.beginPath();c.ellipse(W*.5,H*.52,W*.03,H*.02,0,0,7);c.fill()},128,128));
      seal=add(own(new THREE.PlaneGeometry(1.6,1.6)),own(new THREE.MeshBasicMaterial({map:sealTex,transparent:true,opacity:0,depthWrite:false,fog:false})),Math.sin(a)*(R-3),EYE-1.3,Math.cos(a)*(R-3),g);
      seal.rotation.y=a+Math.PI;seal.raycast=()=>{};seal.visible=false;
    }
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||chestBook||!chest)return;
      if(!craft){chestBook=placeBook(book,{x:.15,y:.6,z:0,yaw:.3,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.62,.86,.12)),'secret',chest);return}
      // On the lid, which then opens only a little while the book lies on it; not seen until the lid is down again.
      chestBook=placeBook(book,{x:.1,y:.15,z:.25,yaw:.3,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.42,.58,.08)),'secret',lid);chestBook.visible=lidOpen<=0}

    // ---------- walking ----------
    const atHome=(x,z)=>x>x0-.6&&x<x1+.6&&z>z0&&z<zy+.2;
    function contains(x,z){return landed?land.onLand(x-ROOM.cx,z-ROOM.cz):atHome(x,z)}
    // (the house and yard are level, and the ground is laid a hand's breadth under them)
    const onLevel=(x,z)=>x>x0-.7&&x<x1+.7&&z>z0-.4&&z<zy+.2;
    function floorAt(x,z){return !contains(x,z)?null:!landed||onLevel(x,z)?LIFT:Math.max(.05,land.floorAt(x-ROOM.cx,z-ROOM.cz))}
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42,clear=()=>!blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ);
      if(landed){
        if(z>zy-.95&&z<zy+.7&&Math.abs(x-ROOM.cx)<GATE-rad+.1)return true;
        // Outside the wall and the house: anywhere on the island that can be walked.
        if(!(x+rad>x0-.85&&x-rad<x1+.85&&z+rad>z0-.4&&z-rad<zy+.1))return clear()&&land.open(x-ROOM.cx,z-ROOM.cz,rad);
        if(z<z0||z>zy)return false}
      if(z>z1-.35&&z<z1+.35)return Math.abs(x-DOOR.x)<DOOR.w/2-.3;
      if(z>z1){if(x-rad<x0-.4||x+rad>x1+.4||z+rad>zy-.4)return false}
      else if(x-rad<x0+.2||x+rad>x1-.2||z-rad<z0+.2)return false;
      return clear()}

    // ---------- doing things ----------
    function enter(){
      activate();raiseLand(true);move(ROOM.cx,ROOM.cz+1.6,Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('The Faroe Islands, on a light night at midsummer: the roykstova of an old farmhouse at Kirkjubøur, its turf fire low, its door open on the yard. Beyond the gate straight ahead is the island itself, to walk at a seventh of its size: the cathedral by the shore, and two old footpaths over the hill to Tórshavn. The signpost shows the ways. The bottle you came through is on the table behind you, to take you back.',17);
      analytics?.track('Room Explored',{room:'faroe'})}
    function leave(){const p=bottles?.standBefore?.('faroe')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function openChest(){
      lidOpen=2.5;if(seal){seal.visible=true;sealShow=landed?40:9}playSample?.('pageTurn',.3,.5);
      if(!wasFound()){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}leaveBook();analytics?.track('Secret Found',{room:'faroe',secret:'seal-woman'});showNotice(`${CARDS.secret[0]}. ${CARDS.secret[1]}`,20);return}
      showNotice('The chest is empty. Out in the fjord, for a moment, a seal looks back at the house.',8)}
    function interact(object){
      const data=object?.userData;if(land?.interact(object))return true;if(!data||typeof data.type!=='string'||!data.type.startsWith('faroe-'))return false;
      if(data.type==='faroe-gate'){showNotice(`${data.title}: ${data.author}`,14);return true}
      if(data.type==='faroe-chart'){const found=land.found,left=land.names.length-found.length,text=`Streymoy is the largest of the eighteen Faroe Islands. This is its southern end, about ten kilometres by six, set out at a seventh of its size. ${found.length?`You have found ${found.map(k=>land.places[k][0]).join(', ')}.`:'You have not yet found any of the places on it.'} ${left?`There ${left===1?'is one':`are ${left}`} still to find: the signposts name them.`:'You have found them all.'} The coast, the hills, the roads and the footpaths are where they are. Kirkjubøur and the old town of Tórshavn are drawn larger than the rest, and there are far fewer houses than there should be.`,credit='Heights from the Copernicus DEM: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, roads, walls, houses and names © OpenStreetMap contributors, under the Open Database License.';
        if(openCard)openCard({kicker:'THE FAROE ISLANDS',title:'A chart of the south of Streymoy',text:`${text}\n\n${credit}`,url:'https://www.openstreetmap.org/copyright'});else showNotice(`${text} ${credit}`,18);return true}
      if(data.type==='faroe-exit'){leave();return true}
      if(data.type==='faroe-chest'){openChest();return true}
      if(data.type==='faroe-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'THE FAROE ISLANDS',title:p.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${p.title}: ${data.author}`,12);return true}
      if(data.type==='faroe-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)build();while(pending.length)pending.shift()();lastNeeded=time}
    // While the reader is only at the bottles' shelf the house is made a piece a frame; looking in finishes it at once.
    function byPieces(){if(root&&!pending.length)return false;if(window.libraryMayBuild?.()!==false){if(!root)build();else pending.shift()()}lastNeeded=time;return true}
    function unload(){
      if(!root)return;land?.end();landed=false;outside=null;chartBoard=null;night=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;pending=[];craft=null;chest=null;lid=null;chestBook=null;fire=null;seal=null;sealShow=0;lidOpen=0;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('faroe')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(!inside&&near&&window.createIslandCamp&&byPieces())return;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(root)raiseLand();if(!inside||!root)return;if(landed){land.tick(t,dt,{scene,ambient});chartBoard?.again()}
      // The turf fire breathes.
      if(fire)fire.intensity=.85+.15*Math.sin(t*5.3)*Math.sin(t*2.1);const embers=root.userData.embers;if(embers)embers.material.emissiveIntensity=.7+.2*Math.sin(t*4.7)*Math.sin(t*1.9);
      // The lid: up while the chest is open, down again after.
      if(lid){lidOpen=Math.max(0,lidOpen-dt);const target=lidOpen>0?(craft&&chestBook?.visible&&chestBook.parent===lid?-.3:-1.2):0;if(craft&&chestBook&&!chestBook.visible&&lidOpen<=0&&lid.rotation.x>-.03)chestBook.visible=true;lid.rotation.x+=(target-lid.rotation.x)*Math.min(1,dt*4)}
      if(seal&&sealShow>0){sealShow-=dt;seal.material.opacity=Math.min(1,sealShow>(landed?38:7)?((landed?40:9)-sealShow)/2:sealShow/2.5);if(sealShow<=0)seal.visible=false}}
    // Under the open sky the camera must see to the far side of the island.
    const sight=(x,z)=>landed&&contains(x,z)?2900:0,surfaceAt=(x,z)=>x>x0-.6&&x<x1+.6&&z>z1&&z<zy?'stone':'carpet';
    return {contains,floorAt,allowed,sight,surfaceAt,land,raiseLand,lift:LIFT,gate:GATE,get landed(){return landed},interact,update,enter,leave,activate,unload,catalogue,room:ROOM,yard:YARD,door:DOOR,chestAt:CHEST,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,pictures:PICTURES,
      get built(){return !!root&&!pending.length},get books(){return books.slice()},get found(){return wasFound()},get sealShowing(){return !!seal?.visible},zoneAt:(x,z)=>contains(x,z)?'faroe':null};
  };
})();
