// The House of Wisdom (بيت الحكمة, Bayt al-Ḥikma): Baghdad about the year 830, at night, in the reign of al-Maʾmūn, when
// the books of the Greeks were being put into Arabic. The library keeps its books in Arabic here (from Arabic Wikisource,
// ويكي مصدر), and its books from Arabic and about the Arabic sciences in English.
//
// The way in is not a door. In the court of the Library of Celsus at Ephesus (celsus-room.js), west of the way in, a
// brass astrolabe hangs from its stand, and one star is bright over the front in the north-west. Turning the rete brings
// its star pointers round one at a time, each named in Arabic: al-dabarān (Aldebaran), al-nasr al-ṭāʾir (Altair), and
// al-nasr al-wāqiʿ (Vega), which is the bright one; set on it, the astrolabe sights the star and the reader stands in
// Baghdad. Greek books went into Arabic there, so the library goes from the Greek library to the Arabic one. The astrolabe
// and the star are built with the court and freed with it (`porch`). The way back is the astrolabe by the arcade inside.
//
// The room (x 4600, z −300, 16 m by 12 m) is built on arrival and freed 25 s after the reader leaves: a hall under a
// painted wooden ceiling with brass lanterns (one InstancedMesh; two lights), a floor of eight-pointed stars, a band of
// writing round the walls (بيت الحكمة · بغداد), book cupboards on the north wall with the books in Arabic, the west wall's
// books translated from Arabic and the east wall's of history and numbers, and on the south side an arcade of pointed arches over
// the Tigris by night (painted: the far bank, palms, a bridge of boats, boats with lanterns; no light). Down the middle,
// four translators' places, each a rug, a cushion (a seat) and a low desk with the Greek on a stand and the Arabic beside
// it: Galen, Ptolemy, Aristotle, and Euclid. Paper hangs drying on cords at the east end (one InstancedMesh); an armillary
// sphere turns by the arcade.
//
// The secret is the fourth desk. Its translator has left it in the middle of a word: Euclid's Elements on the stand, the
// Arabic stopped halfway along its first line, the pen still in the ink. Taking up the pen finishes the first three
// definitions, and Cornelius Van Dyck's Arabic Euclid of the nineteenth century (`wisdom-euclid`, from Arabic Wikisource),
// made for schools that had no geometry books, is left on the desk, found for good (athenaeum-wisdom-euclid; ?euclid shows it). The Greek is Euclid's as Heiberg edited it; the Arabic is the
// library's own rendering, and its card says so. Cards keep to what is well attested: the House of Wisdom is known from
// later writers, and historians differ over how much more than a palace library it was; the cards say so too.
(function(){
  'use strict';

  const GROUPS=[
    {key:'wisdom-arabic',name:'بالعربية · IN ARABIC',sub:'From Arabic Wikisource, ويكي مصدر',wall:'north',along:0,length:10,max:16,rtl:true},
    {key:'wisdom-translated',name:'FROM THE ARABIC',sub:'Translated into English',wall:'west',along:-1,length:6.6,max:12},
    {key:'wisdom-history',name:'HISTORY & NUMBERS',sub:'The Arabs in history, Euclid, and the numerals we write with',wall:'east',along:-1.6,length:5.2,max:10},
    {key:'wisdom-mahjar',name:'AL-MAHJAR',sub:'Arab writers in English, from New York',wall:'east',along:3.6,length:2.6,max:4}
  ];
  // The Greek is from Euclid's Elements, book I, definitions 1 to 3, as Heiberg edited it. The Arabic is the library's
  // own rendering (no Arabic Euclid is among the library's texts), and the English is its plain translation of both.
  const EUCLID={
    greek:['Σημεῖόν ἐστιν, οὗ μέρος οὐθέν.','Γραμμὴ δὲ μῆκος ἀπλατές.','Γραμμῆς δὲ πέρατα σημεῖα.'],
    arabic:['النقطة هي ما لا جزء له.','والخط طول بلا عرض.','ونهايتا الخط نقطتان.'],
    english:['A point is that which has no part.','A line is breadthless length.','The ends of a line are points.'],
    // Where the translator stopped: the first words of the first line.
    stopped:'النقطة هي ما'
  };
  // The four desks, west to east: what is on the stand in Greek, and the title written at the head of the Arabic.
  const DESKS=[
    {key:'galen',greek:'ΓΑΛΗΝΟΥ',greek2:'ΠΕΡΙ ΦΥΣΙΚΩΝ ΔΥΝΑΜΕΩΝ',arabic:'كتاب جالينوس في القوى الطبيعية'},
    {key:'ptolemy',greek:'ΠΤΟΛΕΜΑΙΟΥ',greek2:'ΜΑΘΗΜΑΤΙΚΗ ΣΥΝΤΑΞΙΣ',arabic:'كتاب المجسطي'},
    {key:'aristotle',greek:'ΑΡΙΣΤΟΤΕΛΟΥΣ',greek2:'ΠΕΡΙ ΨΥΧΗΣ',arabic:'كتاب النفس'},
    {key:'euclid',greek:'ΕΥΚΛΕΙΔΟΥ',greek2:'ΣΤΟΙΧΕΙΑ',arabic:'كتاب أقليدس في الأصول'}
  ];
  // The astrolabe's star pointers, in the order the rete brings them round. The last is the star over the court.
  const STARS=[
    {arabic:'الدبران',name:'al-dabarān',english:'Aldebaran',meaning:'the follower, for it follows the Pleiades'},
    {arabic:'النسر الطائر',name:'al-nasr al-ṭāʾir',english:'Altair',meaning:'the flying eagle'},
    {arabic:'النسر الواقع',name:'al-nasr al-wāqiʿ',english:'Vega',meaning:'the swooping eagle'}
  ];
  const CARDS={
    sign:['The House of Wisdom','Bayt al-Ḥikma, in Baghdad, about the year 830, at night. Under the Abbasid caliphs, from the late eighth century to the tenth, the books of the Greeks were put into Arabic in Baghdad: medicine, astronomy, mathematics and philosophy, often by way of Syriac. The House of Wisdom is known from later writers, and historians differ over how much more than the caliphs’ library it was. The library keeps its books in Arabic here, and its books from the Arabic in English.'],
    arabic:['Books in Arabic','Project Gutenberg has almost nothing in Arabic. These come from Arabic Wikisource, ويكي مصدر, where volunteers have transcribed the old books. Arabic is read from right to left, and so are these: the reader turns their pages the Arabic way.'],
    galen:['Galen, On the Natural Faculties','A translator’s place: the Greek on the stand, the Arabic on the desk, its title written and the rest still to come. Ḥunayn ibn Isḥāq, a Christian physician of al-Ḥīra who died in 873, translated most of Galen’s works, into Syriac or Arabic or both, and wrote an account of which he had done and for whom.'],
    ptolemy:['Ptolemy’s Almagest','Ptolemy called his book the Mathematical Syntaxis; the Arabic called it al-Majisṭī, the greatest, and the Latin West took the Arabic name with the book: the Almagest. It was put into Arabic more than once in Baghdad, by al-Ḥajjāj ibn Maṭar among others, and revised by Thābit ibn Qurra.'],
    aristotle:['Aristotle, On the Soul','Aristotle came into Arabic almost whole, and the Arabic philosophers who read him, al-Kindī in Baghdad first among them, were later read in Latin by the scholars of Paris and Oxford.'],
    euclid:['A desk left in the middle of a word','Euclid’s Elements, on the stand in Greek, and the Arabic stopped halfway along its first line, the pen still in the ink. The Elements was put into Arabic twice by al-Ḥajjāj ibn Maṭar, under Hārūn al-Rashīd and again under al-Maʾmūn, and again later by Isḥāq ibn Ḥunayn.'],
    euclidDone:['Euclid’s first definitions','The Greek, as Heiberg edited it, and the Arabic, in the library’s own rendering: a point is that which has no part; a line is breadthless length; the ends of a line are points. On the desk lies Euclid in Arabic again, a thousand years on: Cornelius Van Dyck’s geometry, made in the nineteenth century for schools that had no books of geometry.'],
    cushion:['A cushion','Translators sat on the floor to write, with the page on a low desk or on the knee. It is one of the library’s seats.'],
    paper:['Paper','Paper came west from China by way of Samarkand, and by the end of the eighth century it was being made in Baghdad. It was cheaper than papyrus or parchment, and the books of Baghdad were written on it: one reason there could be so many.'],
    armillary:['An armillary sphere','Rings for the heavens’ great circles round the Earth at their middle. Al-Maʾmūn’s astronomers observed the sun and stars at Baghdad and at Damascus, and measured the length of a degree on the plain of Sinjār.'],
    arcade:['The Tigris','Baghdad was founded in 762 by the caliph al-Manṣūr as a round city on the west bank of the Tigris, and it soon spread to both banks. Its bridges were boats moored side by side. Painted for the library.'],
    lantern:['A lantern','Brass, pierced, and an oil lamp inside.'],
    band:['The band of writing','بيت الحكمة · بغداد: the House of Wisdom, Baghdad. Written for the library.'],
    exit:['Back to Ephesus','The astrolabe by the arcade, set to the same star, al-nasr al-wāqiʿ: sight it and you stand again in the court of the Library of Celsus, at dusk, and from there the Long Corridor leads back to the Grand Hall.'],
    porch:['An astrolabe on its stand','Brass, hung from its ring so that it hangs true. Its pierced rete is a map of the stars, with a pointer for each named one, and the names are Arabic: the astrolabe came to the Arabic world from the Greeks and was made there with great skill for centuries. Many stars still carry the Arabic names: Aldebaran, Altair, Vega, Betelgeuse, Rigel, Deneb.'],
    star:['A star in the north-west','One star bright over the front of the library, before the others are out: Vega, which the Arabic astronomers called al-nasr al-wāqiʿ, the swooping eagle.']
  };
  const FOUND_KEY='athenaeum-wisdom-euclid';

  window.createHouseOfWisdom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,
      registerSeat=null,celsus=null,storage=null,search='',isReduced=()=>false,ambient=null,moon:moonlight=null}=options;
    const ROOM={cx:4600,cz:-300,w:16,d:12,h:5.4};
    // In the court at Ephesus (celsus-room.js's COURT: cx 2500, cz 12, 22 m square), west of the way in.
    const COURT=celsus?.court||{cx:2500,cz:12,w:22,d:22};
    const PORCH={x:COURT.cx-4.2,z:COURT.cz+5.5},STAR_AT={x:COURT.cx-14,y:17,z:COURT.cz-18};
    const ARRIVE={x:ROOM.cx-ROOM.w/2+2.4,z:ROOM.cz+3.4,yaw:-Math.PI/2};
    const BACK={x:ROOM.cx-ROOM.w/2+1.2,z:ROOM.cz+3.4};
    const KEEP=25;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&]euclid\b/.test(search)}catch(e){return false}};
    let root=null,porch=null,time=0,lastNeeded=-1e9,rete=0,porchStar=null,porchRete=null,sphere=null,writing=null,euclid=null,going=false;
    const owned=[],ours=[],books=[],blockers=[],seatIds=[];
    const porchOwned=[],porchOurs=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>add(own(new THREE.CylinderGeometry(r1,r2,h,seg)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'wisdom-card',title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    const shelfBooks=(room,max)=>[...new Set(arrivals[room]||[])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.key,group.max||12)})),found:shelfBooks('wisdom-euclid',1)}}
    // Arabic on a canvas: right to left, the browser joining the letters.
    function arabicText(c,text,x,y){c.save();c.direction='rtl';c.textAlign='right';c.fillText(text,x,y);c.restore()}
    // The astrolabe's face, drawn: the limb with its degrees, the rete's curves and star pointers, the alidade.
    function astrolabeFace(c,W,H,withRete=true){
      const r=W*.46;c.clearRect(0,0,W,H);c.translate(W/2,H/2);
      c.fillStyle='#a8822e';c.beginPath();c.arc(0,0,r,0,7);c.fill();c.fillStyle='#7a5a1c';c.beginPath();c.arc(0,0,r*.86,0,7);c.fill();
      c.strokeStyle='#e6c66a';c.lineWidth=2;for(let i=0;i<72;i++){const a=i/72*Math.PI*2,k=i%6?.94:.9;c.beginPath();c.moveTo(Math.cos(a)*r*k,Math.sin(a)*r*k);c.lineTo(Math.cos(a)*r*.98,Math.sin(a)*r*.98);c.stroke()}
      c.strokeStyle='rgba(230,198,106,.55)';c.lineWidth=1.5;for(let i=1;i<6;i++){c.beginPath();c.arc(0,r*.18*i-r*.55,r*.3*i,0,7);c.stroke()}
      if(withRete){c.strokeStyle='#f0d27a';c.lineWidth=5;c.beginPath();c.arc(0,-r*.12,r*.56,0,7);c.stroke();c.beginPath();c.arc(0,0,r*.8,0,7);c.stroke();
        for(let i=0;i<7;i++){const a=i/7*Math.PI*2+.3;c.beginPath();c.moveTo(Math.cos(a)*r*.5,Math.sin(a)*r*.5);c.quadraticCurveTo(Math.cos(a+.3)*r*.7,Math.sin(a+.3)*r*.7,Math.cos(a+.15)*r*.78,Math.sin(a+.15)*r*.78);c.stroke();
          c.fillStyle='#f6dc8a';c.beginPath();c.arc(Math.cos(a+.15)*r*.78,Math.sin(a+.15)*r*.78,5,0,7);c.fill()}}
      c.fillStyle='#3a2a0c';c.beginPath();c.arc(0,0,8,0,7);c.fill()}

    // ---------- the porch: the astrolabe and the star, in the court at Ephesus ----------
    const powns=thing=>{porchOwned.push(thing);return thing};
    function buildPorch(){
      porch=new THREE.Group();porch.name='wisdom-porch';
      const bronze=powns(new THREE.MeshStandardMaterial({color:0x6a4a22,roughness:.45,metalness:.6}));
      const pmark=(o,d)=>{o.userData=d;interactables.push(o);porchOurs.push(o);return o};
      const data={type:'wisdom-porch',title:CARDS.porch[0],author:CARDS.porch[1],action:'TURN THE RETE'};
      const g=new THREE.Group();g.position.set(PORCH.x,0,PORCH.z);porch.add(g);
      // A tripod stand and an arm, the astrolabe hanging from its ring and shackle, its face to the court's way in.
      for(let i=0;i<3;i++){const a=i/3*Math.PI*2,leg=new THREE.Mesh(powns(new THREE.CylinderGeometry(.025,.035,1.3,6)),bronze);leg.position.set(Math.cos(a)*.18,.62,Math.sin(a)*.18);leg.rotation.set(Math.sin(a)*.14,0,-Math.cos(a)*.14);g.add(leg)}
      const post=new THREE.Mesh(powns(new THREE.CylinderGeometry(.03,.03,1.1,8)),bronze);post.position.set(0,1.75,0);g.add(post);
      const arm=new THREE.Mesh(powns(new THREE.BoxGeometry(.04,.04,.36)),bronze);arm.position.set(0,2.28,.16);g.add(arm);
      const ring=new THREE.Mesh(powns(new THREE.TorusGeometry(.05,.01,6,16)),bronze);ring.position.set(0,2.2,.32);g.add(ring);
      const face=powns(canvasTexture((c,W,H)=>astrolabeFace(c,W,H,false),256,256)),reteTex=powns(canvasTexture((c,W,H)=>astrolabeFace(c,W,H,true),256,256));
      const plate=new THREE.Mesh(powns(new THREE.CircleGeometry(.26,32)),powns(new THREE.MeshStandardMaterial({map:face,metalness:.5,roughness:.4,transparent:true})));plate.position.set(0,1.86,.33);g.add(plate);
      porchRete=new THREE.Mesh(powns(new THREE.CircleGeometry(.25,32)),powns(new THREE.MeshStandardMaterial({map:reteTex,metalness:.5,roughness:.35,transparent:true,alphaTest:.5})));porchRete.position.set(0,1.86,.336);g.add(porchRete);
      for(const m of [plate,porchRete,post,ring])pmark(m,data);
      // The star: a soft point of light painted on the sky over the front, brighter when the rete is set to it.
      const starTex=powns(canvasTexture((c,W,H)=>{const gr=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.12,'rgba(220,232,255,.9)');gr.addColorStop(.4,'rgba(170,200,255,.18)');gr.addColorStop(1,'rgba(150,180,255,0)');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const starMat=powns(new THREE.MeshBasicMaterial({map:starTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:.75}));
      porchStar=new THREE.Mesh(powns(new THREE.PlaneGeometry(1.6,1.6)),starMat);porchStar.position.set(STAR_AT.x,STAR_AT.y,STAR_AT.z);porch.add(porchStar);
      pmark(porchStar,{type:'wisdom-card',title:CARDS.star[0],author:CARDS.star[1],action:'LOOK'});porchStar.userData.reach=60;
      scene.add(porch);rete=0}
    function freePorch(){
      if(!porch)return;porch.removeFromParent();porch=null;porchStar=null;porchRete=null;
      for(let i=interactables.length-1;i>=0;i--)if(porchOurs.includes(interactables[i]))interactables.splice(i,1);
      porchOurs.length=0;for(const t of porchOwned.splice(0))t.dispose?.()}
    const inPorch=(x,z)=>!!porch&&Math.abs(x-PORCH.x)<.35&&Math.abs(z-PORCH.z)<.35;

    // ---------- the room ----------
    function buildRoom(){
      root=new THREE.Group();root.name='house-of-wisdom';const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      let k=17;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      // The floor: tiles of eight-pointed stars, terracotta and blue.
      const tiles=own(canvasTexture((c,W,H)=>{c.fillStyle='#8e6440';c.fillRect(0,0,W,H);const s=W/2;
        for(let i=0;i<2;i++)for(let j=0;j<2;j++){const ox=i*s+s/2,oy=j*s+s/2;c.fillStyle='#22394e';c.beginPath();for(let p=0;p<16;p++){const a=p/16*Math.PI*2,rr=p%2?s*.24:s*.42;c.lineTo(ox+Math.cos(a)*rr,oy+Math.sin(a)*rr)}c.closePath();c.fill();
          c.fillStyle='#c8b48a';c.beginPath();c.arc(ox,oy,s*.1,0,7);c.fill()}
        c.strokeStyle='rgba(60,40,20,.35)';c.lineWidth=2;for(let x=0;x<=W;x+=s/2){c.beginPath();c.moveTo(x,0);c.lineTo(x,H);c.stroke()}for(let y=0;y<=H;y+=s/2){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}},256,256));
      tiles.wrapS=tiles.wrapT=THREE.RepeatWrapping;tiles.repeat.set(w/1.6,d/1.6);
      const plaster=own(canvasTexture((c,W,H)=>{c.fillStyle='#e4d6b8';c.fillRect(0,0,W,H);for(let i=0;i<400;i++){c.fillStyle=`rgba(${150+rnd()*40},${120+rnd()*30},80,${rnd()*.06})`;c.fillRect(rnd()*W,rnd()*H,4+rnd()*12,3+rnd()*8)}},256,256));
      plaster.wrapS=plaster.wrapT=THREE.RepeatWrapping;plaster.repeat.set(4,1.4);
      const wall=std({color:0x8a6e4e,map:plaster,roughness:.95}),wood=std({color:0x4a2c16,roughness:.7}),dark=std({color:0x24150a,roughness:.8}),
        brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4}),paperMat=std({color:0xeee2c4,roughness:.95,side:THREE.DoubleSide}),blue=std({color:0x2f4f6a,roughness:.8});
      add(own(new THREE.BoxGeometry(w,.3,d)),std({map:tiles,roughness:.85}),cx,-.15,cz,root);
      // A painted wooden ceiling under beams.
      const ceiling=own(canvasTexture((c,W,H)=>{c.fillStyle='#2a180a';c.fillRect(0,0,W,H);c.strokeStyle='#7a5a28';c.lineWidth=2;
        for(let y=0;y<H;y+=64)for(let x=0;x<W;x+=64){c.beginPath();for(let p=0;p<8;p++){const a=p/8*Math.PI*2+Math.PI/8;c.lineTo(x+32+Math.cos(a)*22,y+32+Math.sin(a)*22)}c.closePath();c.stroke();c.fillStyle='#5a2012';c.beginPath();c.arc(x+32,y+32,5,0,7);c.fill()}},256,256));
      ceiling.wrapS=ceiling.wrapT=THREE.RepeatWrapping;ceiling.repeat.set(w/2,d/2);
      box(w,.2,d,std({map:ceiling,roughness:.8}),cx,h+.1,cz,root);for(let i=0;i<7;i++)box(.22,.24,d,wood,x0+1+i*(w-2)/6,h-.12,cz,root);
      // North, east and west walls; the south wall is the arcade.
      for(const [bx,bz,bw,bd] of [[cx,z0,w,.3],[x0,cz,.3,d],[x1,cz,.3,d]])box(bw,h,bd,wall,bx,h/2,bz,root);
      // A dado of blue tiles and a band of writing round the three walls.
      for(const [bx,bz,bw,bd] of [[cx,z0+.16,w,.02],[x0+.16,cz,.02,d],[x1+-.16,cz,.02,d]])box(bw,.9,bd,blue,bx,.45,bz,root);
      const band=own(canvasTexture((c,W,H)=>{c.fillStyle='#1f3550';c.fillRect(0,0,W,H);c.strokeStyle='#c9a24a';c.lineWidth=4;c.strokeRect(3,6,W-6,H-12);
        c.fillStyle='#e8c870';c.font=`bold ${Math.round(H*.52)}px "Amiri","Noto Naskh Arabic","Geeza Pro","Traditional Arabic",serif`;c.textBaseline='middle';arabicText(c,'بيت الحكمة · بغداد',W*.9,H/2+2);
        for(const fx of [.06]){c.fillStyle='#c9a24a';c.beginPath();for(let p=0;p<16;p++){const a=p/16*Math.PI*2,rr=p%2?H*.16:H*.3;c.lineTo(W*fx+Math.cos(a)*rr,H/2+Math.sin(a)*rr)}c.closePath();c.fill()}},512,64));
      band.wrapS=THREE.RepeatWrapping;
      for(const [bx,bz,bw,ry,len] of [[cx,z0+.17,w,0,w],[x0+.17,cz,d,Math.PI/2,d],[x1-.17,cz,d,-Math.PI/2,d]]){const t=own(band.clone());t.needsUpdate=true;t.wrapS=THREE.RepeatWrapping;t.repeat.set(Math.round(len/3),1);
        const m=add(own(new THREE.PlaneGeometry(len,.42)),std({map:t,roughness:.8,emissive:0x1a1408,emissiveIntensity:.25}),bx,h-.62,bz,root);m.rotation.y=ry;mark(m,card('band'))}
      const sign=label('THE HOUSE OF WISDOM','بيت الحكمة · Baghdad, about the year 830',3,.5);sign.position.set(x0+.18,2.75,cz+3.4);sign.rotation.y=Math.PI/2;root.add(sign);mark(sign,card('sign'));
      buildArcade(cx,z1,w,h,wall);
      DESKS.forEach((desk,i)=>buildDesk(desk,cx-4.8+i*3.2,cz+.4,i));
      buildPaper(x1-1.6,z0+1.4,paperMat);
      buildSphere(cx+.2,z1-1.4,brass,wood);
      buildLanterns(cx,h,cz,brass);
      buildBack(BACK.x,BACK.z,brass);
      // The shelves: wooden cupboards, two rows, each under its label.
      const {groups,found}=catalogue(),geometry=own(new THREE.BoxGeometry(.5,.7,.1)),ROWS=[1.25,2.12];
      for(let group of groups){
        if(!group.books.length)continue;
        const per=group.books.length>6?Math.ceil(group.books.length/2):group.books.length;
        group={...group,length:Math.min(group.length,Math.max(1.8,per*.72+.6))};const step=Math.min(.72,(group.length-.3)/Math.max(1,per));
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per;let col=row?i-per:i;if(group.rtl)col=n-1-col;const offset=(col-(n-1)/2)*step;placeBook(book,{...shelfSpot(group,offset),y:ROWS[row]},geometry,group.key)});
        const s=shelfSpot(group,0,.3),rows=group.books.length>per?ROWS:ROWS.slice(0,1),top=rows.at(-1)+.6,sign=label(group.name,group.sub,Math.min(2.8,group.length-.1),.36);root.add(sign);
        if(group.wall==='north'){for(const y of [...rows,rows.at(-1)+.5])box(group.length,.05,.34,wood,s.x,y-.38,s.z,root);for(const sx of [-1,1])box(.06,rows.length*.87+.2,.34,wood,s.x+sx*group.length/2,(rows[0]-.4+rows.at(-1)+.5)/2,s.z,root);block(s.x,s.z,group.length+.2,.6);
          sign.position.set(s.x,top,z0+.18)}
        else{const east=group.wall==='east';for(const y of [...rows,rows.at(-1)+.5])box(.34,.05,group.length,wood,s.x,y-.38,s.z,root);block(s.x,s.z,.6,group.length+.2);sign.position.set(east?x1-.18:x0+.18,top,s.z);sign.rotation.y=east?-Math.PI/2:Math.PI/2}
        mark(sign,group.key==='wisdom-arabic'?card('arabic'):{type:'wisdom-card',title:group.name,author:group.sub+'.',action:'READ'});
      }
      seatIds.splice(0,seatIds.length,...books.map(b=>b.userData.book.id));
      if(euclid)euclid.book=found[0]||null;
      if(wasFound())finishEuclid(false);
      scene.add(root);
    }
    function label(text,sub,w,h){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#ecdcb8';c.fillRect(0,0,W,H);c.strokeStyle='#8a5a1e';c.lineWidth=4;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#1f3550';c.textAlign='center';c.font='bold 28px Georgia, "Noto Naskh Arabic", serif';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia, "Noto Naskh Arabic", serif';c.fillStyle='#5a3a1a';c.fillText(sub,W/2,84)}},640,sub?108:70));
      return new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x2a2418,emissiveIntensity:.3,roughness:.9}))}
    function shelfSpot(group,offset,inset=.3){
      const {cx,cz,w,d}=ROOM;
      if(group.wall==='north')return {x:cx+group.along+offset,z:cz-d/2+inset,yaw:0};
      if(group.wall==='east')return {x:cx+w/2-inset,z:cz+group.along+offset,yaw:-Math.PI/2};
      return {x:cx-w/2+inset,z:cz+group.along+offset,yaw:Math.PI/2}}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.06;
      mesh.userData={type:'book',book,loaded:false,wisdom:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}

    // The south wall: four pointed arches over a parapet, and beyond them the Tigris at night, painted.
    function buildArcade(cx,z1,w,h,wall){
      const shape=new THREE.Shape();shape.moveTo(-w/2,0);shape.lineTo(w/2,0);shape.lineTo(w/2,h);shape.lineTo(-w/2,h);shape.lineTo(-w/2,0);
      const ow=2.4,sill=.95,spring=3,apex=4.3,centres=[-5.4,-1.8,1.8,5.4];
      for(const ax of centres){const hole=new THREE.Path();hole.moveTo(ax-ow/2,sill);hole.lineTo(ax+ow/2,sill);hole.lineTo(ax+ow/2,spring);
        hole.quadraticCurveTo(ax+ow/2,spring+(apex-spring)*.75,ax,apex);hole.quadraticCurveTo(ax-ow/2,spring+(apex-spring)*.75,ax-ow/2,spring);hole.lineTo(ax-ow/2,sill);shape.holes.push(hole)}
      const front=new THREE.MeshStandardMaterial({color:0xa88a64,map:wall.map,roughness:.95,side:THREE.DoubleSide});own(front);
      for(const dz of [-.15,.15])add(own(new THREE.ShapeGeometry(shape,6)),front,cx,0,z1+dz,root);
      for(const ax of centres){box(ow,.06,.36,std({color:0xcbb894,roughness:.9}),cx+ax,sill,z1,root);for(const s of [-1,1])box(.04,spring-sill,.3,std({color:0xcbb894,roughness:.9}),cx+ax+s*ow/2,(sill+spring)/2,z1,root)}
      const view=own(canvasTexture((c,W,H)=>{
        const sky=c.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,'#070b1c');sky.addColorStop(1,'#1d2a48');c.fillStyle=sky;c.fillRect(0,0,W,H);
        let s=7;const r=()=>(s=(s*9301+49297)%233280)/233280;c.fillStyle='#fff';for(let i=0;i<220;i++){c.globalAlpha=.25+r()*.7;const z=r()<.08?2.4:1.3;c.fillRect(r()*W,r()*H*.5,z,z)}c.globalAlpha=1;
        c.fillStyle='#f3ecd0';c.beginPath();c.arc(W*.72,H*.16,H*.05,0,7);c.fill();c.fillStyle='#070b1c';c.beginPath();c.arc(W*.72+H*.022,H*.15,H*.046,0,7);c.fill();
        // The far bank: houses, two domes, a minaret and palms, a few windows lit.
        const bank=H*.5;c.fillStyle='#0d1320';c.fillRect(0,bank-H*.05,W,H*.08);
        for(let x=0;x<W;x+=30+r()*40){const hh=H*(.03+r()*.06);c.fillRect(x,bank-hh,26+r()*30,hh+2);if(r()<.4){c.fillStyle='rgba(255,200,120,.75)';c.fillRect(x+8,bank-hh*.6,4,5);c.fillStyle='#0d1320'}}
        for(const [dx,dr] of [[.3,.05],[.58,.035]]){c.beginPath();c.arc(W*dx,bank-H*.09,H*dr,Math.PI,0);c.fill();c.fillRect(W*dx-H*dr,bank-H*.09,H*dr*2,H*.09)}
        c.fillRect(W*.4,bank-H*.2,W*.008,H*.2);c.beginPath();c.arc(W*.404,bank-H*.2,W*.007,Math.PI,0);c.fill();
        for(let i=0;i<14;i++){const px=r()*W,ph=H*(.1+r()*.07);c.strokeStyle='#0a0f18';c.lineWidth=4;c.beginPath();c.moveTo(px,bank);c.quadraticCurveTo(px+6,bank-ph/2,px+3,bank-ph);c.stroke();
          c.fillStyle='#0a0f18';for(let f=0;f<6;f++){const a=f/6*Math.PI*2;c.beginPath();c.ellipse(px+3+Math.cos(a)*14,bank-ph+Math.sin(a)*5,16,4,a,0,7);c.fill()}}
        // The river, the moon's path on it, a bridge of boats, and boats with lanterns.
        const river=c.createLinearGradient(0,bank+H*.03,0,H);river.addColorStop(0,'#14203a');river.addColorStop(1,'#0a1222');c.fillStyle=river;c.fillRect(0,bank+H*.03,W,H);
        c.fillStyle='rgba(240,230,190,.35)';for(let i=0;i<40;i++){const y=bank+H*.05+r()*H*.4;c.fillRect(W*.72-20-r()*30+(r()-.5)*60*(y-bank)/H,y,30+r()*40,2)}
        const by=bank+H*.14;c.fillStyle='#231a10';for(let x=W*.05;x<W*.5;x+=34){c.beginPath();c.ellipse(x,by,16,5,0,0,7);c.fill()}c.fillStyle='#3a2a18';c.fillRect(W*.05-16,by-6,W*.45+16,4);
        for(const [bx,byy] of [[.18,.72],[.6,.66],[.86,.8]]){c.fillStyle='#1a120a';c.beginPath();c.moveTo(W*bx-40,H*byy);c.quadraticCurveTo(W*bx,H*byy+14,W*bx+40,H*byy);c.fill();c.fillStyle='rgba(255,190,100,.9)';c.beginPath();c.arc(W*bx+10,H*byy-12,4,0,7);c.fill();
          c.fillStyle='rgba(255,190,100,.2)';c.fillRect(W*bx+6,H*byy+6,8,40)}
        c.fillStyle='rgba(230,220,200,.35)';c.font=`italic ${Math.round(H*.025)}px Georgia`;c.textAlign='right';c.fillText('painted for the library',W*.98,H*.98)},1536,640));
      const backdrop=add(own(new THREE.PlaneGeometry(26,10.8)),own(new THREE.MeshBasicMaterial({map:view,fog:false})),cx,2.8,z1+4,root);backdrop.rotation.y=Math.PI;mark(backdrop,card('arcade'));
      // A strip of the terrace beyond the arches, and its parapet.
      box(w,.2,4,std({color:0x8a7458,roughness:.95}),cx,-.1,z1+2,root);box(w,.8,.25,std({color:0xcbb894,roughness:.9}),cx,.4,z1+3.7,root)}
    function buildDesk(desk,x,z,i){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const abandoned=desk.key==='euclid';
      const data=abandoned?{type:'wisdom-euclid',title:CARDS.euclid[0],author:CARDS.euclid[1],action:'TAKE UP THE PEN'}:card(desk.key);
      // A rug, a cushion facing north, a low desk before it, the Greek on a stand and the Arabic on the desk.
      const rugTex=own(canvasTexture((c,W,H)=>{const cols=[['#7a1e1a','#d8b060'],['#1f3a5a','#c89a4a'],['#5a2a3a','#d0b070'],['#3a4a22','#c8a058']][i];
        c.fillStyle=cols[0];c.fillRect(0,0,W,H);c.strokeStyle=cols[1];c.lineWidth=6;c.strokeRect(10,10,W-20,H-20);c.lineWidth=2;c.strokeRect(22,22,W-44,H-44);
        c.fillStyle=cols[1];c.beginPath();c.moveTo(W/2,H*.2);c.lineTo(W*.75,H/2);c.lineTo(W/2,H*.8);c.lineTo(W*.25,H/2);c.closePath();c.fill();c.fillStyle=cols[0];c.beginPath();c.arc(W/2,H/2,W*.08,0,7);c.fill()},256,256));
      const rug=add(own(new THREE.PlaneGeometry(1.9,2.4)),std({map:rugTex,roughness:1}),0,.01,0,g);rug.rotation.x=-Math.PI/2;
      const cushion=box(.75,.18,.6,std({color:[0x8a3a22,0x2a4a6a,0x6a3a4a,0x4a5a2a][i],roughness:.95}),0,.09,.55,g);
      box(.95,.06,.55,std({color:0x5a3418,roughness:.7}),0,.36,-.2,g);for(const sx of [-.4,.4])box(.06,.33,.5,std({color:0x3a2010,roughness:.7}),sx,.17,-.2,g);
      const page=own(canvasTexture((c,W,H)=>drawPage(c,W,H,desk,abandoned&&!wasFound()?0:1),512,360));
      const sheet=add(own(new THREE.PlaneGeometry(.5,.35)),std({map:page,roughness:.9}),.12,.395,-.18,g);sheet.rotation.x=-Math.PI/2;
      const greek=own(canvasTexture((c,W,H)=>drawGreek(c,W,H,desk),300,400));
      const stand=box(.34,.46,.03,std({color:0x4a2a14,roughness:.7}),-.28,.62,-.36,g);stand.rotation.x=-.35;
      const leaf=add(own(new THREE.PlaneGeometry(.3,.4)),std({map:greek,roughness:.9}),-.28,.63,-.345,g);leaf.rotation.x=-.35;
      // The inkwell and the reed pen; at the abandoned desk the lamp has burnt out.
      cyl(.035,.04,.06,std({color:0x1a1410,roughness:.4}),.42,.42,-.36,g,10);const pen=cyl(.006,.006,.26,std({color:0xa88a5a,roughness:.7}),.42,.5,-.36,g,5);pen.rotation.z=.4;
      const lamp=cyl(.05,.06,.05,std({color:0x8a6a3a,roughness:.6}),-.42,.415,-.05,g,10);
      for(const m of [rug,sheet,stand,leaf,pen,lamp])mark(m,data);
      if(abandoned)euclid={g,data,page,sheet,book:null,copy:null,found:false,progress:0};
      else{const flame=add(own(new THREE.SphereGeometry(.018,8,6)),std({color:0xffd890,emissive:0xffa040,emissiveIntensity:2}),-.42,.46,-.05,g);flame.scale.y=1.8}
      block(x,z-.2,1.05,.7);
      registerSeat?.([cushion],g,new THREE.Vector3(0,.95,.55),0,{title:CARDS.cushion[0],author:'Sit down at a translator’s place with one of the House of Wisdom’s books.',bookIds:seatIds});ours.push(cushion)}
    // The Arabic page: the title at its head, then the lines written so far, right to left. Euclid's has its definitions;
    // the others have their title and lines drawn as a hand's rule, not as letters.
    function drawPage(c,W,H,desk,progress){
      c.fillStyle='#efe2c0';c.fillRect(0,0,W,H);c.fillStyle='#2a1a0c';c.font=`bold 30px "Amiri","Noto Naskh Arabic","Geeza Pro",serif`;c.textBaseline='middle';arabicText(c,desk.arabic,W-30,40);
      c.strokeStyle='rgba(140,90,40,.5)';c.lineWidth=1;c.beginPath();c.moveTo(30,64);c.lineTo(W-30,64);c.stroke();
      if(desk.key!=='euclid'){c.strokeStyle='rgba(40,25,12,.42)';c.lineWidth=3;for(let i=0;i<7;i++){const y=100+i*34,len=(W-60)*(i===6?.4:.85+Math.sin(i*7.3)*.12);c.beginPath();for(let x=0;x<len;x+=6)c.lineTo(W-30-x,y+Math.sin(x*.21+i)*3);c.stroke()}return}
      c.font=`28px "Amiri","Noto Naskh Arabic","Geeza Pro",serif`;c.fillStyle='#24160a';
      if(progress<=0){arabicText(c,EUCLID.stopped,W-30,110);c.fillStyle='rgba(20,12,6,.6)';c.beginPath();c.arc(W-30-c.measureText(EUCLID.stopped).width-10,116,4,0,7);c.fill();return}
      // Written in as the pen moves: each line uncovered from the right.
      const total=EUCLID.arabic.length;EUCLID.arabic.forEach((line,i)=>{const share=Math.max(0,Math.min(1,progress*total-i));if(share<=0)return;c.save();const width=c.measureText(line).width;c.beginPath();c.rect(W-30-width*share-2,110+i*58-30,width*share+4,60);c.clip();arabicText(c,line,W-30,110+i*58);c.restore()})}
    function drawGreek(c,W,H,desk){
      c.fillStyle='#e8dcc0';c.fillRect(0,0,W,H);c.fillStyle='#2a1a0c';c.textAlign='center';c.font='bold 22px Georgia';c.fillText(desk.greek,W/2,44);c.font='17px Georgia';c.fillText(desk.greek2,W/2,72);
      if(desk.key==='euclid'){c.textAlign='left';c.font='16px Georgia';EUCLID.greek.forEach((line,i)=>{const words=line.split(' ');let l='',y=120+i*70;for(const wd of words){if(c.measureText(l+wd).width>W-40){c.fillText(l,20,y);l='';y+=22}l+=wd+' '}c.fillText(l,20,y)});return}
      c.strokeStyle='rgba(40,25,12,.42)';c.lineWidth=2.5;for(let i=0;i<9;i++){const y=110+i*28;c.beginPath();for(let x=20;x<W-20-(i===8?120:0);x+=5)c.lineTo(x,y+Math.sin(x*.25+i)*2.5);c.stroke()}}
    function buildPaper(x,z,paperMat){
      // Two cords across the east end, high, with sheets hung over them to dry.
      const g=new THREE.Group();root.add(g);const cords=[z+.2,z+1.4],per=7,{cx,w}=ROOM,x1=cx+w/2;
      const sheets=new THREE.InstancedMesh(own(new THREE.PlaneGeometry(.42,.6)),paperMat,cords.length*per),dummy=new THREE.Object3D();let n=0;
      for(const cz of cords){box(4,.012,.012,std({color:0x8a7a5a,roughness:1}),x1-2.2,3.6,cz,g);for(let i=0;i<per;i++){dummy.position.set(x1-3.9+i*.56,3.3,cz);dummy.rotation.set(0,(i%2)*.15-.07,0);dummy.updateMatrix?.();sheets.setMatrixAt?.(n++,dummy.matrix)}}
      g.add(sheets);mark(sheets,card('paper'));sheets.position.set(0,0,0);
      // A low table with a stack of new sheets under the cords.
      box(1,.42,.6,std({color:0x4a2c16,roughness:.7}),x1-2.2,.21,z+.8,root);const stack=box(.42,.12,.3,paperMat,x1-2.2,.48,z+.8,root);mark(stack,card('paper'));block(x1-2.2,z+.8,1.1,.7)}
    function buildSphere(x,z,brass,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('armillary');
      mark(cyl(.06,.18,1,wood,0,.5,0,g,10),data);sphere=new THREE.Group();sphere.position.set(0,1.45,0);g.add(sphere);
      for(const [rx,ry,r] of [[0,0,.42],[Math.PI/2,0,.42],[Math.PI/2,Math.PI/2,.42],[.41,0,.38]]){const t=add(own(new THREE.TorusGeometry(r,.012,6,40)),brass,0,0,0,sphere);t.rotation.set(rx,ry,0);mark(t,data)}
      mark(add(own(new THREE.SphereGeometry(.06,12,8)),std({color:0x3a5a7a,roughness:.6}),0,0,0,sphere),data);block(x,z,.8,.8)}
    function buildLanterns(cx,h,cz,brass){
      const spots=[];for(let i=0;i<4;i++)spots.push([cx-5.4+i*3.6,cz-2.6]);for(let i=0;i<3;i++)spots.push([cx-3.6+i*3.6,cz+2.2]);
      const bodies=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.13,.17,.4,8)),brass,spots.length),
        glows=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.11,.14,.3,8)),std({color:0xffe0a0,emissive:0xffb050,emissiveIntensity:1.6,roughness:.5}),spots.length),dummy=new THREE.Object3D();
      spots.forEach(([x,z],i)=>{dummy.position.set(x,h-1.3,z);dummy.updateMatrix?.();bodies.setMatrixAt?.(i,dummy.matrix);glows.setMatrixAt?.(i,dummy.matrix);cyl(.005,.005,1.1,brass,x,h-.55,z,root,4)});
      root.add(bodies,glows);mark(bodies,card('lantern'));
      for(const lx of [cx-3.6,cx+3.6]){const light=new THREE.PointLight(0xffb060,3.2,11,2);light.position.set(lx,h-1.6,cz);root.add(light)}}
    // The way back: an astrolabe hung on a post by the arcade's west end.
    function buildBack(x,z,brass){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      const data={type:'wisdom-exit',title:CARDS.exit[0],author:CARDS.exit[1],action:'SIGHT THE STAR'};
      mark(cyl(.04,.05,2.2,std({color:0x4a2c16,roughness:.7}),0,1.1,0,g,8),data);
      const face=own(canvasTexture((c,W,H)=>astrolabeFace(c,W,H,true),256,256));
      const plate=add(own(new THREE.CircleGeometry(.24,32)),std({map:face,metalness:.5,roughness:.4,transparent:true,alphaTest:.5}),.06,1.7,0,g);plate.rotation.y=Math.PI/2;mark(plate,data);
      const brassPlate=label('THE LIBRARY OF CELSUS','towards the Grand Hall',.7,.13);brassPlate.position.set(.06,1.2,0);brassPlate.rotation.y=Math.PI/2;g.add(brassPlate);mark(brassPlate,data);
      block(x,z,.4,.4)}

    // ---------- the abandoned desk ----------
    function finishEuclid(announce=true){
      if(!euclid||euclid.found)return;euclid.found=true;euclid.data.title=CARDS.euclidDone[0];euclid.data.author=CARDS.euclidDone[1];euclid.data.action='READ';
      if(announce){writing={t:0}}else{euclid.progress=1;redrawEuclid()}
      if(euclid.book&&!euclid.copy){const geometry=own(new THREE.BoxGeometry(.5,.7,.1));euclid.copy=placeBook(euclid.book,{x:-.05,y:.44,z:.2,yaw:0,tilt:-Math.PI/2},geometry,'wisdom-euclid',euclid.g);euclid.copy.scale.set(.5,.5,.5)}}
    function redrawEuclid(){if(!euclid)return;const img=euclid.page.image;const c=img?.getContext?.('2d');if(c){drawPage(c,img.width,img.height,DESKS[3],euclid.progress);euclid.page.needsUpdate=true}}
    function takePen(){
      if(!euclid)return;
      if(euclid.found){showNotice(`${CARDS.euclidDone[0]}: ${EUCLID.english.join(' ')} The Greek is Euclid’s; the Arabic is the library’s own rendering.`,12);return}
      finishEuclid(true);try{storage?.setItem(FOUND_KEY,'1')}catch(e){}analytics?.track('Secret Found',{secret:'wisdom-euclid'});playSample?.('pageTurn',.5,.7);
      showNotice(`You take up the pen where the translator left it and finish the line, and the next two: ${EUCLID.english.join(' ')} ${euclid.book?`On the desk, where nobody put it, lies ${euclid.book.title}: Euclid put into Arabic once more, a thousand years on, by Cornelius Van Dyck for schools that had no books of geometry.`:''}`,14)}

    // ---------- the astrolabe ----------
    function turnRete(){
      if(going)return;
      if(wasFound()||rete>=STARS.length-1){goThrough();return}
      const star=STARS[rete];rete++;playSample?.('pageTurn',.3,1.8);
      showNotice(`You turn the rete. Its pointer for ${star.arabic}, ${star.name}, ${star.english}, ${star.meaning}, comes round to the horizon: not the star over the front. ${rete===STARS.length-1?'One more turn.':'Turn again.'}`,9)}
    function goThrough(){
      const star=STARS[STARS.length-1];going=true;if(porchStar)porchStar.material.opacity=1;
      showNotice(`The pointer for ${star.arabic}, ${star.name}, Vega, ${star.meaning}, comes to rest on the bright star over the front. You sight it along the alidade, and the court goes dark round it.`,6);
      setTimeout(()=>{going=false;enter()},isReduced()?200:1400)}

    // ---------- walking ----------
    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(x-r<ROOM.cx-ROOM.w/2+.4||x+r>ROOM.cx+ROOM.w/2-.4||z-r<ROOM.cz-ROOM.d/2+.4||z+r>ROOM.cz+ROOM.d/2-.4)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}
    // The porch's stand is solid in the court.
    function blocks(x,z){const r=player.radius||.42;return !!porch&&Math.abs(x-PORCH.x)<r+.25&&Math.abs(z-PORCH.z)<r+.25}

    // ---------- doing things ----------
    function enter(){
      activate();move(ARRIVE.x,ARRIVE.z,ARRIVE.yaw);playSample?.('pageTurn',.4,.6);
      showNotice('The House of Wisdom, Baghdad, about the year 830, at night: translators’ places down the hall, the Greek on the stands and the Arabic beside them, books in Arabic on the far wall, and the Tigris through the arches. One desk has been left in the middle of a word.',12);
      analytics?.track('Room Explored',{room:'house-of-wisdom'})}
    function leave(){
      celsus?.activate?.();move(PORCH.x+.4,PORCH.z+1.8,0);rete=0;playSample?.('pageTurn',.4,.6);
      showNotice('The court of the Library of Celsus at dusk, and the star over the front. The Long Corridor is behind you, through the court’s south door.',7)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('wisdom-'))return false;
      if(data.type==='wisdom-porch'){turnRete();return true}
      if(data.type==='wisdom-exit'){leave();return true}
      if(data.type==='wisdom-euclid'){takePen();return true}
      if(data.type==='wisdom-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>300?17:data.author.length>140?12:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;sphere=null;euclid=null;writing=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const x=player.pos.x,z=player.pos.z,inside=contains(x,z);
      // The porch stands while the court is built.
      if(celsus?.built&&!porch)buildPorch();else if(porch&&celsus&&!celsus.built)freePorch();
      // Built ahead while the reader stands at the astrolabe.
      const near=!!porch&&Math.hypot(x-PORCH.x,z-PORCH.z)<6;
      if(porch){if(porchStar){porchStar.lookAt?.(x,1.7,z);const want=rete>=STARS.length-1||going?1:.7+Math.sin(t*1.7)*.08;porchStar.material.opacity+=(want-porchStar.material.opacity)*Math.min(1,dt*3)}
        if(porchRete)porchRete.rotation.z+=((rete*.9)-porchRete.rotation.z)*Math.min(1,dt*4)}
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!inside||!root)return;
      // Night in Baghdad: the library's own ambient and moonlight turned down, so the lanterns light the room (as at Walden).
      if(ambient)ambient.intensity*=.3;if(moonlight)moonlight.intensity*=.35;
      if(sphere&&!isReduced())sphere.rotation.y+=dt*.12;
      if(writing&&euclid){writing.t+=dt;euclid.progress=isReduced()?1:Math.min(1,writing.t/4.5);redrawEuclid();if(euclid.progress>=1)writing=null}}
    return {contains,floorAt,allowed,blocks,interact,update,enter,leave,activate,unload,catalogue,room:ROOM,porch:PORCH,star:STAR_AT,arrive:ARRIVE,back:BACK,groups:GROUPS,desks:DESKS,stars:STARS,euclid:EUCLID,cards:CARDS,seatBooks:seatIds,
      turnRete,get rete(){return rete},get built(){return !!root},get porchBuilt(){return !!porch},get books(){return books.slice()},get found(){return !!euclid?.found||wasFound()},
      zoneAt:(x,z)=>contains(x,z)?'house-of-wisdom':null};
  };
})();
