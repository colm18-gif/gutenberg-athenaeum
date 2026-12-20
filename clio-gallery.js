// Clio's gallery (12 December 2026, the owner's wish): Clio, the library cat, is drawn from a real cat, and this room
// hangs her photographs, lent by the family she lives with. The way in is a cat flap low in the Grand Hall's west wall,
// between her basket and the fireside armchair (`FLAP`), much too small for a reader, who goes through it anyway; it is
// hung at startup and kept. The room stands far out (x 3900, z 300), is built when the reader comes near the flap or goes
// in, and is freed 25 s after they leave. `?room=clio-gallery` (`clio-room`, `cat-gallery`, `cats`).
//
// Inside, a small gallery papered in green with paw prints: twenty-four photographs hung salon fashion (`PHOTOS`, files
// assets/pictures/clio-<key>.jpg and -wall.jpg, cropped of the phone's overlays; LOOK CLOSELY opens each large in the
// picture card), the princess's portrait in the middle of the north wall over a velvet cushion with a crown, an armchair
// with her blanket of coloured squares over it (a seat), an empty cardboard box, a climbing tower, a wicker basket, the
// HELLO / GOODBYE mat inside the door, a case of the presents she has brought people, her house rules worked as a sampler,
// a panel on Pangur Bán, and a shelf of books about cats on the west wall (`OWN`, the library's own Just So Stories, the
// two Alices, Tom Kitten and Perrault, then the shelf `clio-cats` in data/new-books.js). One lamp.
//
// The secret: one frame on the east wall hangs with its face to the wall and a label on its back. Turned round, it is the
// one photograph she did not approve (washing on the garden table, one leg in the air), and Alice is offered at Dinah
// licking her paws by the fire (`ALICE`, checked against texts/pg11.txt by a test): found for good (athenaeum-clio-yawn,
// a name kept from when the yawn hung there; ?yawn or ?washing). The yawn hangs on the south wall, as a smile.
// Captions keep to what the photographs show and to Clio as the library knows her; the person in one photograph that
// shows a face was left out, at the library's choice.
(function(){
  'use strict';

  const OWN=[2781,11,12,14837,29021];
  // Each photograph: its file key, its height for a width of one, where it hangs and its caption.
  const PHOTOS=[
    {key:'princess',r:.936,wall:'north',at:0,y:2.05,w:1.05,title:'The princess',text:'Sitting for her portrait, all four white socks together. She is quite sure she is a princess, and nobody in the house has ever argued.'},
    {key:'stairs',r:.946,wall:'north',at:-3.2,y:2.55,w:.66,title:'On watch',text:'Keeping watch through the banisters. Nothing comes up the stairs without her knowing about it.'},
    {key:'wall',r:.876,wall:'north',at:-3.2,y:1.55,w:.66,title:'Up on the wall',text:'Up on the garden wall by the drainpipe. She likes to be higher than everybody else, and usually is.'},
    {key:'blanket',r:.876,wall:'north',at:-1.75,y:2.55,w:.7,title:'Her blanket',text:'Kneading her blanket, the one of bright coloured squares. It is hers; other people may borrow it, if they ask.'},
    {key:'shoulder',r:.957,wall:'north',at:-1.75,y:1.55,w:.66,title:'The best view',text:'On a shoulder, the best view in the house, with her white paws over the edge and an expression that says she will get down when she is ready.'},
    {key:'socks',r:.998,wall:'north',at:1.75,y:2.55,w:.64,title:'Four white socks',text:'Asleep upside down on a pink blanket, showing all four white socks, which is a great compliment to whoever is in the room.'},
    {key:'hunting',r:.964,wall:'north',at:1.75,y:1.55,w:.66,title:'The hunt',text:'Up on her climbing tower, catching the feather on its string. She is sixteen, and she still catches it.'},
    {key:'tower',r:.926,wall:'north',at:3.2,y:2.55,w:.66,title:'Halfway up',text:'Halfway up the tower with the ribbon she was given, which she accepts as no more than her due.'},
    {key:'covers',r:.932,wall:'north',at:3.2,y:1.55,w:.66,title:'Invisible',text:'Tucked into the bedclothes with only her face showing, perfectly certain that nobody can see her.'},
    {key:'basket',r:.874,wall:'west',at:-2.3,y:2.72,w:.7,title:'A basket',text:'In a basket that was meant for something else. Most baskets are, until she gets into them.'},
    {key:'box',r:.92,wall:'west',at:-.78,y:2.72,w:.66,title:'The present',text:'A box arrived with something in it. The something was taken out and put aside; the box was the present.'},
    {key:'bigbox',r:.86,wall:'west',at:.78,y:2.72,w:.7,title:'A bigger box',text:'A bigger box, by the fire. Bigger is better, up to a point, and she decides where the point is.'},
    {key:'wicker',r:.93,wall:'west',at:2.3,y:2.72,w:.66,title:'The wicker basket',text:'In her wicker basket on the blue tiles, giving the camera the look she gives the camera.'},
    {key:'christmas',r:.812,wall:'east',at:-3.5,y:2.1,w:.74,title:'The tree',text:'Inspecting the Christmas tree, which she regards as having been put up for her, as indeed it may have been.'},
    {key:'slipper',r:.866,wall:'east',at:-2.35,y:2.1,w:.7,title:'A slipper',text:'By the tree at night, with a slipper coming rather too close. She will allow it to stay, for now.'},
    {key:'garden',r:.927,wall:'east',at:.95,y:2.1,w:.66,title:'In the garden',text:'Out on the grass, with a little stone figure behind her that knows to keep out of her way.'},
    {key:'stair',r:.942,wall:'east',at:2.1,y:2.1,w:.66,title:'Stroked',text:'Stretched across a stair and being stroked, which is permitted, for exactly as long as she says.'},
    {key:'yawn',r:.877,wall:'south',at:1.15,y:1.75,w:.66,title:'A smile',text:'Stretched out in the sun on the landing, mouth wide open. Anyone else would call it a yawn; she maintains it is a smile, and it is her gallery.'},
    // A row along the top of the south wall (20 December 2026, the owner's photographs).
    {key:'fireplace',r:1.202,wall:'south',at:-3.1,y:2.7,w:.54,title:'Under the stockings',text:'On the rug before the fireplace at Christmas, under two red stockings and a row of old books on the mantel, looking the other way as if the camera were beneath her notice.'},
    {key:'bookbox',r:1.147,wall:'south',at:-1.65,y:2.7,w:.56,title:'Volume I',text:'In a box made to look like a row of old leather-bound books, VOL. I among them, with the lid up and one paw over the side. Every library should keep one; this one is hers.'},
    {key:'diary',r:.95,wall:'south',at:0,y:2.72,w:.6,title:'The diary',text:'On the bed beside an open diary and its pen, eyes half shut, with the look of someone who has read every page and thinks little of it.'},
    {key:'crossword',r:1.057,wall:'south',at:1.15,y:2.7,w:.58,title:'The crossword',text:'Bent over the crossword on the bed, nose to the newspaper. Whether she is helping with it is not recorded.'},
    {key:'shelf',r:.942,wall:'south',at:2.4,y:2.72,w:.6,title:'On the shelf',text:'Behind a row of well-thumbed paperbacks on a shelf at home, the one volume there that nobody is allowed to take down.'},
    {key:'mat',r:.914,wall:'south',at:-1.65,y:1.75,w:.66,title:'Hello, goodbye',text:'On the mat by the door, which says HELLO to people coming in and GOODBYE to people going out. She says whichever she likes, and mostly nothing.'}
  ];
  // Clio's private door, low in the east wall south of the case (`at` along the wall, as for the photographs).
  const PRIVATE={at:-2.95,w:.62,h:1.02};
  const KNOCKS=['No answer. A good deal of scratching about, very busily, and then silence. It is private.','A small, offended silence from inside. It is private.','Nothing. Then, rather pointedly, more scratching. Try somewhere else.'];
  const HIDDEN={key:'washing',r:.96,wall:'east',at:3.35,y:2.1,w:.66,title:'Washing',text:'On the garden table in the sun, under the parasol, one leg straight up in the air and her face in her fur, with the clothes pegs beside her. The one photograph she did not approve: a princess washes in private.'};
  const ALICE='she sits purring so nicely by the fire, licking her paws and washing her face';
  const RULES=['All boxes are mine.','All laps are mine, when I want them.','The blanket is mine.','A door is to be opened. Then I will decide.','Breakfast is at dawn, whatever the clock says.','I am a princess.'];
  const CARDS={
    sign:['Clio’s gallery','A small gallery of photographs of Clio, the library’s cat, with her cushion, her blanket, her box and a shelf of books about cats. She looks in now and then, to see that it is all still about her.'],
    about:['Clio, the library cat','The cat who keeps the Grand Hall is drawn from a real one, and these are her photographs, lent by the family she lives with. She is sixteen, long-haired and black, with four white socks, a white bib and chin and pale green eyes; fussy, very brave, fond of climbing and of her blanket, and quite sure she is a princess.'],
    throne:['The cushion','A velvet cushion on a gilt stool, under her portrait, with a small crown on it. Nobody else sits here, and nobody has ever been told that they may not; it has simply never come up.'],
    chair:['The armchair','An armchair with her blanket of bright coloured squares over its back. She lets readers use the chair, and the blanket, if they put it back.'],
    box:['An empty box','An empty cardboard box: to a cat, the most valuable thing in any room. It has been left exactly where it is, on instructions.'],
    tower:['The climbing tower','A tower of carpeted platforms and posts wound with sisal rope, with a bed on top. She climbs it as she climbs everything in the library: to see, and to be seen to be higher.'],
    basket:['A wicker basket','Her basket for when she visits her gallery, with a cushion in it. There are black hairs on the cushion, so she has.'],
    mat:['The mat','HELLO one way and GOODBYE the other, like the one at the door at home. Coming in, it says hello.'],
    case:['Her presents','The presents she has brought people, kept under glass as any gift should be: a felt mouse, a bookmark ribbon, a folded slip from the despatch tube, a hair tie, a bottle top and one sock (the other has never been found). Each was laid at somebody’s feet with great ceremony.'],
    rules:['House rules','Worked in cross-stitch and signed C.: '+RULES.map((r,i)=>`${i+1}. ${r}`).join(' ')],
    pangur:['Pangur Bán','In the ninth century an Irish scholar wrote a poem in the margin of his book about his white cat, Pangur: the cat hunts mice and the scholar hunts meanings, and each is content at his own work. The book, called the Reichenau Primer, is kept at the Benedictine abbey of St Paul in Carinthia, in Austria. Across the library, in the Irish Room, the Book of Kells has cats too, at the foot of its Chi Rho page, with mice who have got hold of a wafer. Drawn for the library.'],
    back:['A frame turned to the wall','A frame hung with its face to the wall. A label on the back, in a firm hand: NOT FOR DISPLAY. — C.'],
    treats:['Her favourite treats','A box of creamy treats with salmon, in long navy and pink sachets: Coshida’s, and her favourites of all. One sachet is enough to bring her from anywhere in the house; two, and she will consider you a friend. The box is open, and nobody here would dream of eating one.'],
    shelf:['Books about cats','Books about cats, and books with cats in them: Kipling’s Cat That Walked by Himself, the Cheshire Cat and Dinah, Tom Kitten and Puss in Boots, then the shows and breeds, the essays and the stories. Clio has opinions about all of them.']
  };
  const FOUND_KEY='athenaeum-clio-yawn';

  window.createClioGallery=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,showPicture=null,showCard=null,openBook=null,purr=null,move,analytics,
      isHolding=()=>false,registerSeat=null,doorKit=null,storage=null,search='',isReduced=()=>false,pictures='assets/pictures/'}=options;
    // The flap is low in the hall's west wall (its face at x −18.72), between Clio's basket (z −21.25) and the fireside
    // armchair (z −23.93).
    const FLAP={x:-18.7,z:-22.45,yaw:Math.PI/2};
    const ROOM={cx:3900,cz:300,w:10,d:9,h:3.4};
    const PRELOAD=6,KEEP=25;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](yawn|washing)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,flap=null,flapSwing=0,innerHinge=null,turned=null,lampMat=null;
    const owned=[],ours=[],books=[],blockers=[],seatIds=[];let privateLeaf=null,knocks=0;
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>add(own(new THREE.CylinderGeometry(r1,r2,h,seg)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'cliogallery-card',title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    const shelfBooks=()=>[...new Set([...OWN,...(arrivals['clio-cats']||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,24);

    // ---------- the cat flap, in the Grand Hall ----------
    // Hung in the scene at startup and kept; its parts are not the room's, so they answer when the room is freed.
    function hangFlap(){
      const g=new THREE.Group();g.name='clio-flap';g.position.set(FLAP.x,0,FLAP.z);g.rotation.y=FLAP.yaw;g.userData.performanceDynamic=true;scene.add(g);
      const data={type:'cliogallery-flap',title:'Clio’s cat flap',author:'Low in the wall, with CLIO on a brass plate over it and lamplight through it. Much too small for a reader, who goes through anyway. Through it, her own gallery: her photographs, her cushion, her box, and a shelf of books about cats.',action:'GO THROUGH',performanceDynamic:true};
      const made=buildFlap(g,data,'gallery',x=>x);
      // Her paw prints come out of it across the boards, to catch the eye.
      const pawTex=canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(236,214,160,.85)';c.beginPath();c.ellipse(W/2,H*.64,W*.22,H*.18,0,0,7);c.fill();
        for(const [dx,dy] of [[-.22,-.06],[-.08,-.2],[.08,-.2],[.22,-.06]]){c.beginPath();c.ellipse(W/2+dx*W,H/2+dy*H,W*.07,H*.085,0,0,7);c.fill()}},64,64);
      const pawMat=new THREE.MeshBasicMaterial({map:pawTex,transparent:true,depthWrite:false,opacity:.75});
      [[.45,.1],[.75,-.12],[1.05,.1],[1.35,-.12],[1.65,.1]].forEach(([out,side],i)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(.13,.13),pawMat);m.position.set(side,.012,out);m.rotation.set(-Math.PI/2,0,Math.PI);m.renderOrder=1;m.material.opacity=.75-i*.1;g.add(m)});
      g.traverse(o=>{if(o.geometry&&!o.userData.type)o.userData.performanceDynamic=true});
      flap={g,hinge:made.hinge,data}}
    // A cat flap big enough to notice: a cream surround with paw prints, a brass plate, a swinging smoked leaf, and the
    // lamplit room beyond painted in the opening (no light). `view` is what shows through: 'gallery' or 'hall'.
    function buildFlap(g,data,view,keep){
      const W=.92,H=1.02,OW=.66,OH=.74,B=.1;
      const cream=keep(new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.7,emissive:0x2a2418,emissiveIntensity:.35}));
      const brass=keep(new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:.6,roughness:.3,emissive:0x3a2a08,emissiveIntensity:.35}));
      const surroundTex=keep(canvasTexture((c,Wc,Hc)=>{c.fillStyle='#ebdfc3';c.fillRect(0,0,Wc,Hc);c.strokeStyle='#b08d3a';c.lineWidth=6;c.strokeRect(10,10,Wc-20,Hc-20);
        const paw=(x,y,s,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='#2f4a3f';c.beginPath();c.ellipse(0,s*.35,s*.42,s*.34,0,0,7);c.fill();
          for(const [dx,dy] of [[-.42,-.18],[-.15,-.42],[.15,-.42],[.42,-.18]]){c.beginPath();c.ellipse(dx*s,dy*s,s*.13,s*.16,0,0,7);c.fill()}c.restore()};
        paw(Wc*.12,Hc*.2,16,-.3);paw(Wc*.88,Hc*.2,16,.3);paw(Wc*.12,Hc*.62,16,-.2);paw(Wc*.88,Hc*.62,16,.2)},256,284));
      const surround=new THREE.Mesh(keep(new THREE.BoxGeometry(W,H,.05)),[cream,cream,cream,cream,keep(new THREE.MeshStandardMaterial({map:surroundTex,roughness:.7,emissive:0xffffff,emissiveMap:surroundTex,emissiveIntensity:.12})),cream]);
      surround.position.set(0,H/2,.025);g.add(surround);
      const glimpse=keep(canvasTexture((c,Wc,Hc)=>{
        if(view==='gallery'){c.fillStyle='#3b5a4c';c.fillRect(0,0,Wc,Hc);const glow=c.createRadialGradient(Wc/2,Hc*.25,4,Wc/2,Hc*.3,Wc*.8);glow.addColorStop(0,'rgba(255,220,150,.75)');glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.fillRect(0,0,Wc,Hc);
          c.fillStyle='#c9a24a';c.fillRect(Wc*.3,Hc*.12,Wc*.4,Hc*.3);c.fillStyle='#efe6d0';c.fillRect(Wc*.33,Hc*.15,Wc*.34,Hc*.24);c.fillStyle='#1a1410';c.beginPath();c.ellipse(Wc/2,Hc*.3,Wc*.09,Hc*.07,0,0,7);c.fill();
          c.fillStyle='#7a1626';c.fillRect(Wc*.36,Hc*.62,Wc*.28,Hc*.08);c.fillStyle='#c9a24a';c.fillRect(Wc*.46,Hc*.57,Wc*.08,Hc*.05);c.fillStyle='#5a3216';c.fillRect(0,Hc*.78,Wc,Hc*.22)}
        else{c.fillStyle='#3a2414';c.fillRect(0,0,Wc,Hc);const glow=c.createRadialGradient(Wc*.3,Hc*.6,4,Wc*.3,Hc*.6,Wc*.9);glow.addColorStop(0,'rgba(255,170,80,.85)');glow.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=glow;c.fillRect(0,0,Wc,Hc);
          c.fillStyle='#6a3e1c';c.fillRect(Wc*.55,Hc*.2,Wc*.35,Hc*.58);c.fillStyle='#2a1a0e';c.fillRect(Wc*.6,Hc*.24,Wc*.25,Hc*.5);c.fillStyle='#7a2a1a';c.fillRect(0,Hc*.78,Wc,Hc*.22)}
        c.fillStyle='rgba(0,0,0,.35)';c.fillRect(0,0,Wc,Hc*.06)},128,144));
      const opening=new THREE.Mesh(keep(new THREE.PlaneGeometry(OW,OH)),keep(new THREE.MeshBasicMaterial({map:glimpse})));opening.position.set(0,B+OH/2,.052);g.add(opening);
      const hinge=new THREE.Group();hinge.position.set(0,B+OH,.066);g.add(hinge);
      const leaf=new THREE.Mesh(keep(new THREE.BoxGeometry(OW,OH,.012)),keep(new THREE.MeshStandardMaterial({color:0x3a3028,roughness:.15,metalness:.1,transparent:true,opacity:.45})));leaf.position.set(0,-OH/2,0);hinge.add(leaf);
      const rim=new THREE.Mesh(keep(new THREE.BoxGeometry(OW+.04,.03,.025)),brass);hinge.add(rim);
      const sill=new THREE.Mesh(keep(new THREE.BoxGeometry(OW+.06,.03,.05)),brass);sill.position.set(0,B,.06);g.add(sill);
      const plateTex=keep(canvasTexture((c,Wc,Hc)=>{c.fillStyle='#d4ad52';c.fillRect(0,0,Wc,Hc);c.strokeStyle='#5a3d16';c.lineWidth=5;c.strokeRect(6,6,Wc-12,Hc-12);c.fillStyle='#2a1a08';c.textAlign='center';c.textBaseline='middle';c.font='bold 52px Georgia';c.fillText('CLIO',Wc/2,Hc/2+3)},320,96));
      const plate=new THREE.Mesh(keep(new THREE.PlaneGeometry(.46,.14)),keep(new THREE.MeshStandardMaterial({map:plateTex,metalness:.4,roughness:.3,emissive:0xffffff,emissiveMap:plateTex,emissiveIntensity:.3})));plate.position.set(0,H+.14,.03);g.add(plate);
      for(const part of [surround,leaf,plate,opening]){part.userData=data;interactables.push(part)}
      return {hinge,parts:[surround,leaf,plate,opening]}}

    // ---------- the room ----------
    function wallpaper(){
      const t=own(canvasTexture((c,W,H)=>{c.fillStyle='#2f4a3f';c.fillRect(0,0,W,H);
        // A faint stripe, and paw prints in a half-drop.
        for(let x=0;x<W;x+=32){c.fillStyle='rgba(255,255,255,.035)';c.fillRect(x,0,10,H)}
        const paw=(x,y,s,a)=>{c.save();c.translate(x,y);c.rotate(a);c.fillStyle='rgba(214,190,130,.22)';c.beginPath();c.ellipse(0,s*.35,s*.42,s*.34,0,0,7);c.fill();
          for(const [dx,dy] of [[-.42,-.18],[-.15,-.42],[.15,-.42],[.42,-.18]]){c.beginPath();c.ellipse(dx*s,dy*s,s*.13,s*.16,0,0,7);c.fill()}c.restore()};
        for(let y=0;y<4;y++)for(let x=0;x<4;x++)paw(x*W/4+(y%2?W/8:0)+W/16,y*H/4+H/8,13,(x+y)%2?.3:-.25)},256,256));
      t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(5,2);return t}
    function label(text,sub,w,h){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#1c2a24';c.fillRect(0,0,W,H);c.strokeStyle='#c9a24a';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#efe2bf';c.textAlign='center';c.font='bold 30px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillStyle='#d9c48e';c.fillText(sub,W/2,84)}},640,sub?106:70));
      return new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x1a2a20,emissiveIntensity:.4,roughness:.8}))}
    // A spot on a wall, `at` metres along it from the middle (left to right as the reader faces it), `out` metres off it.
    function onWall(wall,at,out=0){
      const {cx,cz,w,d}=ROOM;
      if(wall==='north')return {x:cx+at,z:cz-d/2+.15+out,yaw:0};
      if(wall==='south')return {x:cx-at,z:cz+d/2-.15-out,yaw:Math.PI};
      if(wall==='west')return {x:cx-w/2+.15+out,z:cz+at,yaw:Math.PI/2};
      return {x:cx+w/2-.15-out,z:cz-at,yaw:-Math.PI/2}}
    function buildRoom(){
      root=new THREE.Group();root.name='clio-gallery';const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      const paper=std({color:0xffffff,map:wallpaper(),roughness:.92}),dado=std({color:0x1f3329,roughness:.7}),rail=MAT.darkWood||std({color:0x3a2616,roughness:.6}),
        floor=MAT.wood||std({color:0x6a4a2c,roughness:.8}),gilt=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.35});
      box(w,.3,d,floor,cx,-.15,cz,root);box(w,.2,d,std({color:0xe8dfca,roughness:1}),cx,h+.1,cz,root);
      // A rug in the middle of the boards.
      const rug=own(canvasTexture((c,W,H)=>{c.fillStyle='#6a2a2a';c.fillRect(0,0,W,H);c.strokeStyle='#d9b870';c.lineWidth=10;c.strokeRect(18,18,W-36,H-36);c.strokeStyle='#2f4a3f';c.lineWidth=6;c.strokeRect(40,40,W-80,H-80);
        c.fillStyle='rgba(217,184,112,.35)';for(let i=0;i<5;i++){c.beginPath();c.arc(W/2,H/2,30+i*26,0,7);c.lineWidth=4;c.strokeStyle='rgba(217,184,112,.35)';c.stroke()}},256,256));
      const r=add(own(new THREE.PlaneGeometry(4.4,3.4)),std({map:rug,roughness:1}),cx+.4,.012,cz-.2,root);r.rotation.x=-Math.PI/2;
      for(const [bx,bz,bw,bd] of [[cx,z0,w,.3],[cx,z1,w,.3],[x0,cz,.3,d],[x1,cz,.3,d]]){box(bw,h,bd,paper,bx,h/2,bz,root);
        const along=bw>bd,dx=along?0:(bx<cx?.16:-.16),dz=along?(bz<cz?.16:-.16):0,L=along?bw:bd;
        const piece=(height,depth,y,material)=>box(along?L:depth,height,along?depth:L,material,bx+dx,y,bz+dz,root);
        piece(.95,.02,.475,dado);piece(.05,.05,.97,rail);piece(.12,.04,.06,rail);piece(.03,.03,h-.32,gilt);piece(.14,.06,h-.07,rail)}
      const sign=label('CLIO','Her gallery, and her books about cats',2.4,.36);sign.position.set(cx,h-.56,z0+.17);root.add(sign);mark(sign,card('sign'));
      for(const p of PHOTOS)hangPhoto(p,gilt);
      buildTurned(gilt);
      buildThrone(cx,z0+.75,gilt);
      buildChair(cx-2.4,cz+2.2,rail);
      buildTreats(cx-1.4,cz+2.5,rail);
      buildBox(cx+1.25,cz-1.1);
      buildTower(x1-.65,z0+.65);
      buildBasket(x0+.7,z1-.75);
      buildMat(cx,z1-.75);
      buildCase(x1,cz+.75,rail,gilt);
      buildRules(cx-2.4,z1);
      buildPangur(x1,cz+.75,gilt);
      buildPrivate(gilt);
      buildAbout(cx+3,z1,gilt);
      buildLamp(cx,h,cz,gilt);
      buildShelf(x0,rail);
      seatIds.splice(0,seatIds.length,...books.map(b=>b.userData.book.id));
      // The way back to the Grand Hall.
      const exit={type:'cliogallery-exit',title:'The cat flap: back to the Grand Hall',author:'Her own way out, firelight through it. It comes out low in the Grand Hall’s west wall, beside her basket by the fire.',action:'GO THROUGH'};
      const fg=new THREE.Group();fg.position.set(cx,0,z1-.17);fg.rotation.y=Math.PI;root.add(fg);
      const inner=buildFlap(fg,exit,'hall',own);ours.push(...inner.parts);innerHinge=inner.hinge;
      scene.add(root);
    }
    // A photograph in a gilt frame on a cream mount, with the wall copy loaded once the room stands.
    function photoMaterial(p){
      const mat=std({color:0x8a8478,roughness:.6,emissive:0xffffff,emissiveIntensity:0});
      try{new THREE.TextureLoader().load(`${pictures}clio-${p.key}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);
        mat.map=texture;mat.emissiveMap=texture;mat.emissiveIntensity=.32;mat.color?.set?.(0xffffff);mat.needsUpdate=true})}catch(e){}
      return mat}
    function frameParts(p,g,gilt){
      const W=p.w,H=p.w*p.r;
      box(W+.14,H+.14,.04,gilt,0,0,.02,g);box(W+.06,H+.06,.01,std({color:0xefe6d0,roughness:.9}),0,0,.045,g);
      return {W,H}}
    function hangPhoto(p,gilt){
      const s=onWall(p.wall,p.at),g=new THREE.Group();g.position.set(s.x,p.y,s.z);g.rotation.y=s.yaw;root.add(g);const {W,H}=frameParts(p,g,gilt);
      const data={type:'cliogallery-photo',key:p.key,title:p.title,author:p.text,action:'LOOK CLOSELY'};
      mark(add(own(new THREE.PlaneGeometry(W,H)),photoMaterial(p),0,0,.052,g),data);
      return g}
    // The frame turned to the wall: its back shows (brown board, a wire, the label), and turning it shows her washing.
    function buildTurned(gilt){
      const p=HIDDEN,s=onWall(p.wall,p.at),g=new THREE.Group();g.position.set(s.x,p.y,s.z);g.rotation.y=s.yaw;root.add(g);
      const spin=new THREE.Group();spin.position.z=.05;g.add(spin);const inner=new THREE.Group();inner.position.z=-.05;spin.add(inner);
      const {W,H}=frameParts(p,inner,gilt);
      const photo=add(own(new THREE.PlaneGeometry(W,H)),photoMaterial(p),0,0,.052,inner);
      const backTex=own(canvasTexture((c,Wc,Hc)=>{c.fillStyle='#6a4a2c';c.fillRect(0,0,Wc,Hc);c.strokeStyle='rgba(0,0,0,.25)';for(let y=0;y<Hc;y+=9){c.beginPath();c.moveTo(0,y);c.lineTo(Wc,y+3);c.stroke()}
        c.fillStyle='#efe6d0';c.fillRect(Wc*.2,Hc*.36,Wc*.6,Hc*.26);c.fillStyle='#2a1a10';c.textAlign='center';c.font=`bold ${Math.round(Hc*.07)}px Georgia`;c.fillText('NOT FOR',Wc/2,Hc*.46);c.fillText('DISPLAY',Wc/2,Hc*.54);
        c.font=`italic ${Math.round(Hc*.06)}px Georgia`;c.fillText('— C.',Wc*.66,Hc*.6);c.strokeStyle='#9a9a9a';c.lineWidth=3;c.beginPath();c.moveTo(Wc*.1,Hc*.18);c.lineTo(Wc/2,Hc*.06);c.lineTo(Wc*.9,Hc*.18);c.stroke()},256,256));
      const back=add(own(new THREE.PlaneGeometry(W+.12,H+.12)),std({map:backTex,roughness:.9}),0,0,-.002,inner);back.rotation.y=Math.PI;
      const data={type:'cliogallery-turned',title:CARDS.back[0],author:CARDS.back[1],action:'TURN IT ROUND'};
      for(const m of [photo,back])mark(m,data);
      turned={spin,data,want:0,at:0};
      if(wasFound())turnRound(false);else spin.rotation.y=Math.PI}
    function turnRound(announce=true){
      if(!turned)return;const first=!wasFound();turned.want=1;if(!announce){turned.at=1;turned.spin.rotation.y=0}
      Object.assign(turned.data,{type:'cliogallery-photo',key:HIDDEN.key,title:HIDDEN.title,author:HIDDEN.text,action:'LOOK CLOSELY'});
      if(!announce)return;
      try{storage?.setItem(FOUND_KEY,'1')}catch(e){}
      if(first)analytics?.track('Secret Found',{secret:'clio-yawn'});playSample?.('pageTurn',.6,.9);
      const text=`${first?'The frame turns round on its wire. ':''}It is the one photograph she did not approve: Clio washing on the garden table in the sun, one leg straight up in the air like a mast and her face in her fur, which a princess does in private. Alice said much the same of her own cat, Dinah, swimming in the pool of tears: “${ALICE}”`;
      if(showCard&&openBook)setTimeout(()=>showCard({kicker:first?'Found':'Found again',title:'Licking her paws',text,go:()=>openBook(11,'licking her paws and washing her face'),label:'Read the chapter',note:'Opens Alice’s Adventures in Wonderland at the pool of tears.'}),700);
      else showNotice(text,14)}
    function buildThrone(x,z,gilt){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('throne');
      for(const sx of [-1,1])for(const sz of [-1,1])cyl(.025,.02,.42,gilt,sx*.28,.21,sz*.2,g,8);
      box(.66,.05,.5,gilt,0,.43,0,g);
      const velvet=std({color:0x7a1626,roughness:.85}),cushion=box(.62,.13,.46,velvet,0,.52,0,g);mark(cushion,data);
      for(const sx of [-1,1])for(const sz of [-1,1])add(own(new THREE.SphereGeometry(.035,8,6)),gilt,sx*.3,.5,sz*.22,g);
      // The crown: a gilt band with five points and a red stone.
      const crown=new THREE.Group();crown.position.set(0,.6,0);g.add(crown);const band=add(own(new THREE.CylinderGeometry(.075,.08,.06,16,1,true)),gilt,0,.03,0,crown);band.material.side=THREE.DoubleSide;mark(band,data);
      for(let i=0;i<5;i++){const a=i/5*Math.PI*2;add(own(new THREE.ConeGeometry(.018,.06,6)),gilt,Math.cos(a)*.075,.09,Math.sin(a)*.075,crown);add(own(new THREE.SphereGeometry(.009,6,4)),gilt,Math.cos(a)*.075,.125,Math.sin(a)*.075,crown)}
      add(own(new THREE.SphereGeometry(.014,8,6)),std({color:0xb01020,roughness:.2,emissive:0x400008}),0,.035,.08,crown);
      block(x,z,.8,.7)}
    function buildChair(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const parts=[];const velvet=std({color:0x5a3a4a,roughness:.85});
      parts.push(box(.9,.42,.85,velvet,0,.28,0,g),box(.9,.75,.18,velvet,0,.85,.36,g));for(const sx of [-1,1])parts.push(box(.14,.3,.8,velvet,sx*.45,.62,0,g));
      for(const sx of [-1,1])for(const sz of [-1,1])parts.push(box(.06,.08,.06,wood,sx*.38,.04,sz*.36,g));
      // Her blanket of bright coloured squares, over the back and down the seat.
      const blanket=own(canvasTexture((c,W,H)=>{const C=['#e8457a','#2fb3a6','#f08a2a','#9ad13a','#7a4ad0','#f2c230','#e85a3a','#3a8ad8'];
        for(let y=0;y<8;y++)for(let x=0;x<6;x++){c.fillStyle=C[(x*3+y*5)%C.length];c.fillRect(x*W/6,y*H/8,W/6,H/8)}c.strokeStyle='rgba(255,255,255,.25)';c.lineWidth=2;for(let x=0;x<=6;x++){c.beginPath();c.moveTo(x*W/6,0);c.lineTo(x*W/6,H);c.stroke()}},192,256));
      const bm=std({map:blanket,roughness:.95});parts.push(box(.62,.9,.03,bm,-.05,.92,.26,g),box(.62,.03,.5,bm,-.05,.5,.05,g));
      const fringe=box(.62,.1,.02,bm,-.05,.43,-.21,g);parts.push(fringe);
      block(x,z,1.15,1.05);for(const part of parts)ours.push(part);
      if(registerSeat)registerSeat(parts,g,new THREE.Vector3(0,1.15,-.05),0,{title:'Clio’s armchair',author:'Sit under her blanket with one of the books about cats.',bookIds:seatIds});
      else for(const part of parts)mark(part,card('chair'))}
    // Her favourite treats on a little table by the armchair: an open box and a fan of sachets, drawn by the library.
    function buildTreats(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('treats');
      cyl(.24,.24,.03,wood,0,.6,0,g,18);cyl(.03,.04,.58,wood,0,.3,0,g,8);cyl(.16,.18,.03,wood,0,.015,0,g,14);block(x,z,.55,.55);
      const sachet=own(canvasTexture((c,W,H)=>{c.fillStyle='#16234a';c.fillRect(0,0,W,H);c.fillStyle='#e8a0b8';c.fillRect(0,0,W*.12,H);c.fillRect(W*.62,H*.15,W*.32,H*.7);
        c.fillStyle='#f4eef0';c.font=`bold ${Math.round(H*.36)}px sans-serif`;c.textBaseline='middle';c.fillText('CREAMY TREATS',W*.15,H*.4);c.font=`${Math.round(H*.24)}px sans-serif`;c.fillText('salmon',W*.3,H*.75);
        c.fillStyle='#16234a';c.font=`italic bold ${Math.round(H*.3)}px Georgia`;c.fillText('for Clio',W*.65,H*.5)},256,40));
      const sm=std({map:sachet,roughness:.4,metalness:.2});
      for(let i=0;i<5;i++){const m=box(.28,.006,.045,sm,-.02+i*.012,.62+i*.004,-.1+i*.05,g);m.rotation.y=.25-i*.08;mark(m,data)}
      const boxTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#16234a';c.fillRect(0,0,W,H);c.fillStyle='#e8a0b8';c.beginPath();c.ellipse(W*.3,H*.5,W*.2,H*.36,0,0,7);c.fill();
        c.fillStyle='#f4eef0';c.font=`bold ${Math.round(H*.22)}px sans-serif`;c.textBaseline='middle';c.fillText('CREAMY',W*.55,H*.38);c.fillText('TREATS',W*.55,H*.66)},256,96));
      const open=std({map:boxTex,roughness:.6});
      for(const [w,hh,d,px,pz] of [[.3,.07,.008,0,.04],[.3,.07,.008,0,-.04],[.008,.07,.08,.15,0],[.008,.07,.08,-.15,0]]){const b=box(w,hh,d,open,px+.02,.65,pz+.12,g);mark(b,data)}
      for(let i=0;i<3;i++){const m=box(.27,.006,.04,sm,.02,.66+i*.008,.12+(i-1)*.022,g);mark(m,data)}}
    function buildBox(x,z){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=.35;root.add(g);const data=card('box');
      const tex=own(canvasTexture((c,W,H)=>{c.fillStyle='#b08a5a';c.fillRect(0,0,W,H);c.strokeStyle='#7a5a32';c.lineWidth=3;c.strokeRect(2,2,W-4,H-4);c.fillStyle='#4a2a1a';c.font='bold 22px sans-serif';c.fillText('⇧ THIS WAY UP',12,H/2+8)},256,96));
      const card_=std({map:tex,roughness:1}),plain=std({color:0xa07a4a,roughness:1});
      for(const [w,hh,d,px,pz,m] of [[.62,.34,.02,0,.22,card_],[.62,.34,.02,0,-.22,card_],[.02,.34,.44,.31,0,plain],[.02,.34,.44,-.31,0,plain]])mark(box(w,hh,d,m,px,.17,pz,g),data);
      mark(box(.6,.01,.42,plain,0,.01,0,g),data);
      for(const s of [-1,1]){const lid=box(.62,.01,.2,plain,0,.34,s*.32,g);lid.rotation.x=s*.5;mark(lid,data)}
      block(x,z,.8,.7)}
    function buildTower(x,z){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('tower');const grey=std({color:0x9a9a96,roughness:1}),sisal=std({color:0xc8b07a,roughness:1});
      mark(box(.7,.06,.7,grey,0,.03,0,g),data);for(const [px,pz,hh] of [[-.22,-.22,1.5],[.22,.2,.9],[-.2,.22,1.15]])mark(cyl(.05,.05,hh,sisal,px,hh/2,pz,g,10),data);
      mark(box(.55,.05,.5,grey,.1,.92,.12,g),data);mark(box(.5,.05,.5,grey,-.1,1.17,.05,g),data);mark(box(.6,.06,.6,grey,0,1.52,0,g),data);
      const bed=add(own(new THREE.TorusGeometry(.2,.06,8,16)),grey,0,1.6,0,g);bed.rotation.x=Math.PI/2;mark(bed,data);
      const toy=new THREE.Group();toy.position.set(.18,.9,.24);g.add(toy);box(.005,.3,.005,std({color:0xeeeeee}),0,-.15,0,toy);add(own(new THREE.SphereGeometry(.03,8,6)),std({color:0xd04a8a,roughness:.9}),0,-.31,0,toy);
      block(x,z,.8,.8)}
    function buildBasket(x,z){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('basket');
      const weave=own(canvasTexture((c,W,H)=>{c.fillStyle='#6a4a26';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=8)for(let x=0;x<W;x+=16){c.fillStyle=(x/16+y/8)%2?'#8a6236':'#5a3c1c';c.fillRect(x,y,14,6)}},128,64));
      weave.wrapS=THREE.RepeatWrapping;weave.repeat.set(4,1);
      const side=add(own(new THREE.CylinderGeometry(.34,.3,.22,24,1,true)),std({map:weave,roughness:.95,side:THREE.DoubleSide}),0,.11,0,g);mark(side,data);
      mark(cyl(.3,.3,.02,std({color:0x5a3c1c,roughness:1}),0,.01,0,g,20),data);mark(cyl(.28,.28,.07,std({color:0x8a7a9a,roughness:1}),0,.06,0,g,20),data);
      const hairs=std({color:0x0a0a0a,roughness:1});for(let i=0;i<6;i++){const hh=box(.05,.002,.004,hairs,Math.cos(i*1.7)*.15,.097,Math.sin(i*2.3)*.15,g);hh.rotation.y=i}
      block(x,z,.75,.75)}
    function buildMat(x,z){
      const tex=own(canvasTexture((c,W,H)=>{c.fillStyle='#a8743c';c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.08)';for(let i=0;i<1600;i++)c.fillRect((i*37)%W,(i*91)%H,2,2);
        c.fillStyle='#1c1410';c.fillRect(0,0,W,H*.46);c.fillStyle='#a8743c';c.textAlign='center';c.textBaseline='middle';c.font=`bold ${Math.round(H*.26)}px Georgia`;c.fillText('HELLO',W/2,H*.24);
        c.save();c.translate(W/2,H*.74);c.rotate(Math.PI);c.fillStyle='#1c1410';c.fillText('GOODBYE',0,0);c.restore()},512,256));
      // Laid so that HELLO reads to a reader coming in from the door, and GOODBYE to one going out.
      const m=add(own(new THREE.PlaneGeometry(1.1,.55)),std({map:tex,roughness:1}),x,.015,z,root);m.rotation.x=-Math.PI/2;mark(m,card('mat'))}
    function buildCase(x1,z,wood,gilt){
      const g=new THREE.Group();g.position.set(x1-.42,0,z);g.rotation.y=-Math.PI/2;root.add(g);const data=card('case');
      mark(box(1.5,.85,.5,wood,0,.425,0,g),data);box(1.52,.03,.52,wood,0,.86,0,g);
      const glass=std({color:0xdfeee8,transparent:true,opacity:.1,roughness:.05,depthWrite:false});mark(box(1.44,.3,.46,glass,0,1.03,0,g),data);
      for(const sx of [-1,1])for(const sz of [-1,1])box(.02,.3,.02,gilt,sx*.72,1.03,sz*.23,g);box(1.46,.02,.48,gilt,0,1.19,0,g);
      const felt=std({color:0x2a3a5a,roughness:1});box(1.4,.01,.42,felt,0,.885,0,g);
      // The presents: a felt mouse, a ribbon, a folded slip, a hair tie, a bottle top and one sock.
      const mouse=add(own(new THREE.SphereGeometry(.05,10,8)),std({color:0x8a8a8a,roughness:1}),-.55,.92,0,g);mouse.scale.set(1.4,.7,.8);
      add(own(new THREE.SphereGeometry(.014,6,4)),std({color:0xd08aa0}),-.48,.93,.025,g);box(.12,.004,.004,std({color:0x6a5a5a}),-.67,.892,0,g);
      const ribbon=box(.26,.002,.025,std({color:0x9a1a2a,roughness:.6}),-.25,.892,.06,g);ribbon.rotation.y=.4;
      const slip=box(.12,.008,.08,std({color:0xefe6d0,roughness:.9}),.02,.894,-.05,g);slip.rotation.y=-.2;
      const tie=add(own(new THREE.TorusGeometry(.03,.008,6,16)),std({color:0x2a8a5a,roughness:.7}),.25,.896,.07,g);tie.rotation.x=Math.PI/2;
      cyl(.02,.02,.008,std({color:0xc0c0c0,metalness:.6,roughness:.3}),.42,.894,-.06,g,12);
      const sock=box(.08,.02,.2,std({color:0xd8c050,roughness:1}),.58,.9,.04,g);sock.rotation.y=.3;
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a24a';c.fillRect(0,0,W,H);c.fillStyle='#2a1a08';c.textAlign='center';c.font='bold 22px Georgia';c.fillText('PRESENTS RECEIVED',W/2,H/2+8)},320,48));
      mark(add(own(new THREE.PlaneGeometry(.4,.06)),std({map:plate,metalness:.3,roughness:.4}),0,.7,.252,g),data);
      block(x1-.42,z,.6,1.6)}
    function buildRules(x,z1){
      const tex=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe6d0';c.fillRect(0,0,W,H);c.fillStyle='rgba(0,0,0,.05)';for(let x=0;x<W;x+=4)c.fillRect(x,0,1,H);for(let y=0;y<H;y+=4)c.fillRect(0,y,W,1);
        c.strokeStyle='#8a2a3a';c.lineWidth=6;c.setLineDash([6,4]);c.strokeRect(14,14,W-28,H-28);c.setLineDash([]);
        c.fillStyle='#2a4a3a';c.textAlign='center';c.font='bold 34px Georgia';c.fillText('HOUSE RULES',W/2,62);
        c.font='21px Georgia';c.fillStyle='#3a2a2a';RULES.forEach((r,i)=>c.fillText(`${i+1}. ${r}`,W/2,108+i*36));
        c.fillStyle='#8a2a3a';c.font='italic 26px Georgia';c.fillText('C.',W*.8,H-36);
        for(const [px,py] of [[60,H-44],[110,H-44]]){c.fillStyle='#2a2a2a';c.beginPath();c.ellipse(px,py+6,9,7,0,0,7);c.fill();for(const [dx,dy] of [[-8,-5],[-3,-10],[3,-10],[8,-5]]){c.beginPath();c.arc(px+dx,py+dy,3,0,7);c.fill()}}},480,400));
      const g=new THREE.Group();g.position.set(x,1.65,z1-.16);g.rotation.y=Math.PI;root.add(g);
      box(.86,.74,.04,MAT.darkWood||std({color:0x3a2616}),0,0,0,g);mark(add(own(new THREE.PlaneGeometry(.76,.64)),std({map:tex,roughness:.95,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.12}),0,0,.022,g),card('rules'))}
    function buildPangur(x1,z,gilt){
      const tex=own(canvasTexture((c,W,H)=>{c.fillStyle='#e9dcb8';c.fillRect(0,0,W,H);
        c.strokeStyle='#8a2a1a';c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.strokeStyle='#2a5a3a';c.lineWidth=3;c.strokeRect(26,26,W-52,H-52);
        // Knotwork in the corners, simply: interlaced rings.
        for(const [cx,cy] of [[50,50],[W-50,50],[50,H-50],[W-50,H-50]])for(let i=0;i<3;i++){c.strokeStyle=['#8a2a1a','#2a5a3a','#c9a24a'][i];c.lineWidth=4;c.beginPath();c.arc(cx+Math.cos(i*2.1)*8,cy+Math.sin(i*2.1)*8,12,0,7);c.stroke()}
        c.fillStyle='#2a1a10';c.textAlign='center';c.font='bold 46px Georgia';c.fillText('PANGUR BÁN',W/2,96);
        // A scholar at his desk on the left, a white cat by a mousehole on the right.
        c.fillStyle='#5a3a6a';c.beginPath();c.moveTo(150,420);c.lineTo(190,250);c.lineTo(250,250);c.lineTo(280,420);c.fill();c.fillStyle='#e8c8a0';c.beginPath();c.arc(220,225,30,0,7);c.fill();
        c.fillStyle='#6a4a2a';c.fillRect(270,300,120,14);c.fillRect(380,314,10,106);c.fillStyle='#f4ead0';c.fillRect(290,286,80,14);c.strokeStyle='#2a1a10';c.lineWidth=3;c.beginPath();c.moveTo(250,290);c.lineTo(300,276);c.stroke();
        c.fillStyle='#fbf8f0';c.strokeStyle='#5a4a3a';c.lineWidth=2;c.beginPath();c.ellipse(560,388,58,30,0,0,7);c.fill();c.stroke();c.beginPath();c.arc(608,352,24,0,7);c.fill();c.stroke();
        c.beginPath();c.moveTo(592,334);c.lineTo(596,316);c.lineTo(606,330);c.moveTo(612,330);c.lineTo(622,316);c.lineTo(626,336);c.fill();c.stroke();
        c.beginPath();c.moveTo(504,392);c.quadraticCurveTo(470,380,476,350);c.lineWidth=8;c.strokeStyle='#fbf8f0';c.stroke();c.fillStyle='#3a8a4a';c.beginPath();c.arc(604,350,3,0,7);c.arc(616,350,3,0,7);c.fill();
        c.fillStyle='#1a1410';c.beginPath();c.moveTo(690,420);c.lineTo(690,384);c.arc(712,384,22,Math.PI,0);c.lineTo(734,420);c.fill();
        c.font='italic 24px Georgia';c.fillStyle='#3a2a1a';c.fillText('An Irish scholar and his white cat, ninth century',W/2,H-62);c.font='italic 17px Georgia';c.fillText('drawn for the library',W/2,H-36)},880,560));
      const g=new THREE.Group();g.position.set(x1-.16,2.35,z);g.rotation.y=-Math.PI/2;root.add(g);
      box(1.42,.94,.04,gilt,0,0,0,g);mark(add(own(new THREE.PlaneGeometry(1.32,.84)),std({map:tex,roughness:.9,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.14}),0,0,.022,g),card('pangur'))}
    // Her own little room, where her tray is kept (18 December 2026, the owner's wish): a small cream door low in the east
    // wall, under the photographs and south of the case, with a pussycat on a round brass plate and PRIVATE hung on the
    // knob. Nobody goes in. KNOCK gets an answer of a kind, never an invitation.
    function buildPrivate(gilt){
      const s=onWall('east',PRIVATE.at),g=new THREE.Group();g.position.set(s.x,0,s.z);g.rotation.y=s.yaw;g.name='clio-private';root.add(g);
      const data={type:'cliogallery-private',title:'Private',author:'Clio’s own little room, where her tray is kept. It is private: nobody goes in, not even the librarian. The pussycat on the door says so, and so would she.',action:'KNOCK'};
      const {w,h}=PRIVATE,paint=std({color:0x76664a,roughness:.85}),trim=MAT.darkWood||std({color:0x3a2616,roughness:.6});
      for(const sx of [-1,1])box(.06,h+.06,.05,trim,sx*(w/2+.03),(h+.06)/2,.025,g);box(w+.18,.07,.06,trim,0,h+.06,.03,g);
      const leaf=mark(box(w,h,.04,paint,0,h/2,.03,g),data);
      for(const [py,ph] of [[.27,.3],[.74,.42]])box(w-.16,ph,.012,std({color:0x6a5a40,roughness:.9}),0,py,.056,g);
      const knob=add(own(new THREE.SphereGeometry(.035,12,8)),gilt,w/2-.1,.5,.08,g);mark(knob,data);
      // The pussycat: a sitting cat in black on a round brass plate, like the sign on any door that is nobody else's business.
      const cat=own(canvasTexture((c,W,H)=>{const r=W/2;c.fillStyle='#c9a24a';c.beginPath();c.arc(r,r,r-2,0,7);c.fill();c.strokeStyle='#7a5a1e';c.lineWidth=6;c.beginPath();c.arc(r,r,r-6,0,7);c.stroke();
        c.fillStyle='#1a1410';c.beginPath();c.ellipse(r,r+22,30,38,0,0,7);c.fill();c.beginPath();c.arc(r,r-28,21,0,7);c.fill();
        for(const sx of [-1,1]){c.beginPath();c.moveTo(r+sx*20,r-36);c.lineTo(r+sx*16,r-60);c.lineTo(r+sx*4,r-46);c.closePath();c.fill()}
        c.lineWidth=9;c.lineCap='round';c.strokeStyle='#1a1410';c.beginPath();c.moveTo(r+24,r+50);c.quadraticCurveTo(r+58,r+46,r+50,r+10);c.stroke();
        c.fillStyle='#f1ede4';for(const sx of [-1,1]){c.beginPath();c.ellipse(r+sx*11,r+58,8,5,0,0,7);c.fill()}},128,128));
      const plate=add(own(new THREE.CircleGeometry(.11,28)),std({map:cat,metalness:.25,roughness:.5,emissive:0xffffff,emissiveMap:cat,emissiveIntensity:.35}),0,h-.2,.068,g);mark(plate,data);
      // PRIVATE on a card hung from the knob by a string.
      const sign=own(canvasTexture((c,W,H)=>{c.fillStyle='#fbf6ea';c.fillRect(0,0,W,H);c.strokeStyle='#5e1408';c.lineWidth=6;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#5e1408';c.textAlign='center';c.textBaseline='middle';c.font='bold 66px Arial, Helvetica, sans-serif';c.fillText('PRIVATE',W/2,H/2+3)},320,96));
      const card=add(own(new THREE.PlaneGeometry(.34,.102)),std({map:sign,roughness:.95,emissive:0xffffff,emissiveMap:sign,emissiveIntensity:.08}),w/2-.2,.37,.07,g);card.rotation.z=.04;mark(card,data);
      const string=new THREE.LineSegments(own(new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([w/2-.1,.5,.075,w/2-.28,.42,.07,w/2-.1,.5,.075,w/2-.12,.42,.07],3))),own(new THREE.LineBasicMaterial({color:0x8a2a1a})));g.add(string);
      // A little light under it: somebody may be in.
      const glow=add(own(new THREE.PlaneGeometry(w-.06,.12)),own(new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:.05,depthWrite:false,blending:THREE.AdditiveBlending})),0,.006,.1,g);glow.rotation.x=-Math.PI/2;
      privateLeaf=leaf}
    function buildAbout(x,z1,gilt){
      const tex=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a24a';c.fillRect(0,0,W,H);c.strokeStyle='#5a3d16';c.lineWidth=5;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#2a1a08';c.textAlign='center';
        c.font='bold 34px Georgia';c.fillText('CLIO',W/2,56);c.font='italic 20px Georgia';c.fillText('the library cat',W/2,88);c.font='18px Georgia';c.fillText('Photographs lent by her family',W/2,128)},360,160));
      const m=add(own(new THREE.PlaneGeometry(.54,.24)),std({map:tex,metalness:.35,roughness:.4,emissive:0x2a1a08,emissiveIntensity:.2}),x,1.5,z1-.17,root);m.rotation.y=Math.PI;mark(m,card('about'))}
    function buildLamp(x,h,z,brass){
      const g=new THREE.Group();g.position.set(x,h-.8,z);root.add(g);cyl(.01,.01,.7,brass,0,.45,0,g,4);
      lampMat=std({color:0xfff3d8,emissive:0xffd9a0,emissiveIntensity:1.3,roughness:.3});add(own(new THREE.SphereGeometry(.2,16,10)),lampMat,0,0,0,g);
      for(let i=0;i<4;i++){const a=i/4*Math.PI*2;const arm=box(.5,.015,.015,brass,Math.cos(a)*.25,.08,Math.sin(a)*.25,g);arm.rotation.y=-a}
      const light=new THREE.PointLight(0xffdcb0,6,16,1.5);light.position.set(x,h-1,z);root.add(light);g.userData.light=light}
    function buildShelf(x0,wood){
      const {cz}=ROOM,L=5.6,ROWS=[.6,1.4],geometry=own(new THREE.BoxGeometry(.5,.7,.1)),list=shelfBooks();
      // An open case: a back against the wall, two ends, a top and a plinth, and two shelves with the books face-out on them.
      box(.04,1.9,L+.1,wood,x0+.17,.95,cz,root);for(const s of [-1,1])box(.36,1.9,.05,wood,x0+.33,.95,cz+s*(L/2+.05),root);
      box(.38,.05,L+.2,wood,x0+.34,1.925,cz,root);box(.36,.12,L+.1,wood,x0+.33,.06,cz,root);
      for(const y of ROWS)box(.32,.04,L,wood,x0+.35,y-.35,cz,root);block(x0+.33,cz,.7,L+.2);
      const per=Math.ceil(list.length/2),step=Math.min(.42,(L-.3)/Math.max(1,per));
      list.forEach((book,i)=>{const row=i<per?0:1,n=row?list.length-per:per,col=row?i-per:i;placeBook(book,{x:x0+.25,y:ROWS[row],z:cz+(col-(n-1)/2)*step,yaw:Math.PI/2})});
      const sign=label('BOOKS ABOUT CATS','Kipling, Carroll, Potter, Saki, and the cat shows',2.4,.38);sign.position.set(x0+.52,2.12,cz);sign.rotation.y=Math.PI/2;root.add(sign);mark(sign,card('shelf'))}
    function placeBook(book,spot){
      const mesh=add(own(new THREE.BoxGeometry(.32,.46,.07)),own(bookMaterial(book)),spot.x,spot.y-.1,spot.z,root);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw;mesh.rotation.x=-.06;
      mesh.userData={type:'book',book,loaded:false,clioGallery:true,shelf:'clio-cats',home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent:root}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}

    // ---------- walking ----------
    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(x-r<ROOM.cx-ROOM.w/2+.35||x+r>ROOM.cx+ROOM.w/2-.35||z-r<ROOM.cz-ROOM.d/2+.35||z+r>ROOM.cz+ROOM.d/2-.35)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}
    // ---------- doing things ----------
    function enter(){
      activate();flapSwing=1;move(ROOM.cx,ROOM.cz+ROOM.d/2-1.15,0);playSample?.('doorOpen',.5,1.4);
      showNotice('You could never fit through a cat flap, and yet here you are: Clio’s gallery. Her photographs on every wall, her portrait over her cushion, her blanket, her box, and a shelf of books about cats on your left. Her cat flap behind you goes back to the hall.',10);
      analytics?.track('Room Explored',{room:'clio-gallery'})}
    function leave(){flapSwing=1;move(FLAP.x+1.45,FLAP.z,-Math.PI/2);playSample?.('doorOpen',.5,1.4);showNotice('Back through the cat flap, by Clio’s basket and the fire.',5)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('cliogallery-'))return false;
      if(data.type==='cliogallery-flap'){if(isHolding()){showNotice('Not with a book in your hands: there is barely room for you.',4);return true}flapSwing=1;enter();return true}
      if(data.type==='cliogallery-exit'){if(isHolding()){showNotice('Not with a book in your hands: there is barely room for you.',4);return true}leave();return true}
      if(data.type==='cliogallery-turned'){turnRound(true);return true}
      if(data.type==='cliogallery-private'){showNotice(KNOCKS[knocks++%KNOCKS.length],6);return true}
      if(data.type==='cliogallery-photo'){
        const p=[...PHOTOS,HIDDEN].find(p=>p.key===data.key);if(!p)return false;
        if(showPicture)showPicture({kicker:'CLIO’S GALLERY',title:p.title,src:`${pictures}clio-${p.key}.jpg`,caption:p.text,credit:'Clio, photographed at home, and lent to the library by her family.'});
        else showNotice(`${p.title}: ${p.text}`,9);return true}
      if(data.type==='cliogallery-card'){if(data.title===CARDS.basket[0]||data.title===CARDS.treats[0])purr?.(2.2,.18);showNotice(`${data.title}: ${data.author}`,data.author.length>300?17:data.author.length>140?12:9);return true}
      return false}
    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;root.removeFromParent();innerHinge=null;root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;turned=null;lampMat=null;privateLeaf=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const x=player.pos.x,z=player.pos.z,inside=contains(x,z);
      if(flap){flapSwing=Math.max(0,flapSwing-dt*.7);const swing=isReduced()?0:-Math.sin(flapSwing*Math.PI*3)*flapSwing*.9;flap.hinge.rotation.x=swing;if(innerHinge)innerHinge.rotation.x=swing}
      const near=Math.hypot(x-FLAP.x,z-FLAP.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;
      if(turned&&turned.want){turned.at=Math.min(1,turned.at+dt*1.2);turned.spin.rotation.y=Math.PI*(1-(1-Math.pow(1-turned.at,3)))}
    }
    hangFlap();
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,flap:FLAP,room:ROOM,photos:PHOTOS,hidden:HIDDEN,private:PRIVATE,knocks:KNOCKS,alice:ALICE,rules:RULES,cards:CARDS,own:OWN,seatBooks:seatIds,
      turnRound:()=>turnRound(true),
      get built(){return !!root},get books(){return books.slice()},get found(){return wasFound()},get flapData(){return flap?.data||null},
      zoneAt:(x,z)=>contains(x,z)?'clio-gallery':null};
  };
})();
