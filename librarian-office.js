/* The librarian's working office: a discoverable room, not a menu or catalogue.
   Dressed (12 December 2026, the owner's wish: it was plain) with the librarian's dry humour and one secret. On the
   desk the IN, OUT and SHAKE IT ALL ABOUT trays, rubber stamps, a green lamp and a nameplate; a typewriter that types the
   library's cataloguing rules (`RULES`), a speaking tube that other departments answer (`TUBE`), a board of overdue
   notices, the portraits of past librarians (all in the same cardigan), a biscuit tin of sewing things, Clio's reserved
   chair, a painted window on rain, and a book that explains it does not open the bookcase. The secret: the drawer of
   lost keys says STAFF ONLY is missing; it is in the pocket of one of the seven cardigans on the coat stand, and it opens
   the STAFF ONLY cupboard, where the librarian keeps the dusters, a camp bed and The Enemies of Books (1302), found for
   good (athenaeum-office-key, athenaeum-office-cupboard; ?staffonly opens it). Every word given to Blades (`BLADES`) is
   checked against texts/pg1302.txt by a test. No new lights; traces of the librarian are invented.
   The librarian's snug (14 December 2026, the owner's wish: a very small secret room with a book the librarian would be
   embarrassed to be caught reading). On the east bookcase, beside How to Open This Bookcase, stands the dullest book in
   the office, the Minutes of the Library Committee, with the only worn spine; pulled, the bookcase rolls aside on a low
   doorway in the south wall (`SNUG`). Behind it: a sagging armchair under a crocheted blanket (a seat), slippers on a
   footstool, the biscuits (the tin on the tea table holds sewing things), a cup of cocoa, a lamp with a fringed shade
   (drawn, no light), and a sampler, IF FOUND, YOU SAW NOTHING. On the arm of the chair lies Gibbon's Decline and Fall,
   Volume the Third; the jacket comes off Amanda McKittrick Ros's Irene Iddesleigh (34181, shelf `office-snug`), found for
   good (athenaeum-office-snug, athenaeum-office-irene; ?snug shows both). Every word of hers (`ROS`) is checked against
   the bundled text by a test. */
(()=>{
  'use strict';
  const RULES=[
    'RULE 4. Do not alphabetise the White Rabbit’s books. He is late enough as it is.',
    'RULE 7. A book that was never written is catalogued in the usual way. It is simply never returned.',
    'RULE 11. Books taken to the Moon are not overdue. They are merely far.',
    'RULE 15. The cat may sleep on any book except the one you are reading. She will choose that one.',
    'RULE 23. Silence in the reading rooms. The heart under the Poe Room’s floor has been spoken to.',
    'RULE 31. Fines for books returned from the future are payable in the past.',
    'RULE 40. If a door opens tonight on somewhere it did not open on last night, note it in the ledger and say nothing to the door.',
    'RULE 52. No tea within reach of the Book of Kells. It has lasted twelve hundred years; it need not last you.'
  ];
  const TUBE=[
    'You blow into the speaking tube, and a voice comes up it from very far off: “Accounts. We are closed. We have always been closed. Nobody has ever paid.”',
    'A voice, after a long while: “Lost Property. Have you lost something? … Then how did you find us?”',
    'A voice, out of breath: “Night porter. The lantern has gone off east again. I’ll follow it.”',
    'A voice from below: “Basement. Is it you who keeps leaving footprints down here?”',
    'A long pause; then a small, unmistakable sound from the other end. Clio, purring into it.',
    'A voice, over the hiss of steam: “Signal box. The night train is running to time. To some time, at any rate.”'
  ];
  const BLADES=['Dust! it is all a delusion.','A most destructive Enemy of books has been the bookworm.'];
  const ROS=['Sympathise with me, indeed! Ah, no! Cast your sympathy on the chill waves of troubled waters'];
  const KEY_KEY='athenaeum-office-key',CUPBOARD_KEY='athenaeum-office-cupboard',ENEMIES=1302;
  const SNUG_KEY='athenaeum-office-snug',IRENE_KEY='athenaeum-office-irene',IRENE=34181;
  window.createLibrarianOffice=function({refit=null,THREE,scene,MAT,publicStone,publicParquet,player,interactables,books,coverTexture,canvasTexture,showNotice,move,playSample,registerSeat=null,doorKit=null,storage=window.localStorage,search=location.search,analytics=window.libraryAnalytics}){
    const cx=300,cz=-70,w=18,d=16,root=new THREE.Group();root.name='librarian-office';let built=false;
    // The snug lies south of the office's south wall (z −62), behind the east bookcase, which slides west to show its door.
    const SNUG={caseX:cx+5.6,slide:2,door0:cx+5.9,door1:cx+7.3,doorH:2.4,x0:cx+4.6,x1:cx+8.6,z0:cz+d/2+.225,z1:cz+d/2+3.1,h:2.7},SEAT_IDS=[1497,3207,5740,103,164,19103];
    const brassGlow=new THREE.MeshStandardMaterial({color:0xc39a52,emissive:0x6e4317,emissiveIntensity:.35,metalness:.45,roughness:.46});
    const paper=new THREE.MeshStandardMaterial({color:0xd4c394,roughness:.94}),ink=new THREE.MeshStandardMaterial({color:0x211713,roughness:.86}),frostedGlass=new THREE.MeshStandardMaterial({color:0xb8c2b2,transparent:true,opacity:.46,roughness:.5,metalness:.05});
    const add=(geometry,material,x,y,z,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh};
    const box=(bw,bh,bd,material,x,y,z,parent=root)=>add(new THREE.BoxGeometry(bw,bh,bd),material,x,y,z,parent);
    const officeDoorDetails=(parent,x=0,y=0,z=.13)=>{for(const [py,h] of [[1.05,1.32],[-1.05,1.18]]){box(1.72,h,.045,MAT.brass,x,y+py,z,parent);box(1.48,h-.22,.06,py>0?frostedGlass:MAT.wood2,x,y+py,z+.025,parent)}for(const sx of [-.48,0,.48])box(.045,1.08,.04,MAT.brass,x+sx,y+1.05,z+.07,parent);box(.72,.13,.08,MAT.brass,x,y-.15,z+.08,parent);const knob=add(new THREE.SphereGeometry(.11,12,8),MAT.brass,x+.78,y-.42,z+.13,parent);return knob};
    const note=(mesh,title,author,action='EXAMINE')=>{mesh.userData={type:'librarian-office-object',title,author,action};interactables.push(mesh);return mesh};
    const entranceData={type:'librarian-office-door',title:"The Librarian's Office",author:'Appointments are accepted at hours the clock declines to display.',action:'ENTER'};
    // The door (20 December 2026, the owner's wish: it was the kit's plain walnut). An office door of the old kind, in the
    // librarian's own dry voice: frosted glass lit from within, lettered in gilt, the coat stand and the cardigan's shadow
    // behind it; a letterbox with an overdue notice caught in it, a note pinned to the leaf, a bell that is out of order,
    // an IN/OUT indicator that changes its mind, a clock with every number and no hands over the door, and a doormat. The leaf
    // swings from the library's door kit; no light was added (the lamp over the door was there before).
    const entrance=new THREE.Group();entrance.position.set(35,0,-13.65);entrance.rotation.y=0;scene.add(entrance);
    const LEAF_W=1.9,LEAF_H=3.2,FACE=.11,mahogany=new THREE.MeshStandardMaterial({color:0x3a1a10,roughness:.62,metalness:.04});
    const officeKit=doorKit?.hang?.(entrance,{data:entranceData,mark:(m,d)=>{m.userData=d;interactables.push(m);return m},z:FACE,style:'walnut',plain:true,fanlight:false,cornice:false,pediment:false,color:mahogany,frame:mahogany,width:LEAF_W,height:LEAF_H});
    const leaf=officeKit?officeKit.leaf:(()=>{const g=new THREE.Group();g.position.set(0,0,FACE);entrance.add(g);const slab=box(LEAF_W,LEAF_H,.1,mahogany,0,LEAF_H/2,0,g);slab.userData=entranceData;interactables.push(slab);for(const x of [-1.06,1.06])box(.22,LEAF_H+.1,.16,mahogany,x,LEAF_H/2,.04,entrance);return g})();
    const onLeaf=(mesh)=>{mesh.userData=entranceData;interactables.push(mesh);return mesh};
    // The leaf's face: raised panels below, the moulded frame of the glass above.
    const leafTex=canvasTexture((c,cw,ch)=>{const g=c.createLinearGradient(0,0,cw,0);g.addColorStop(0,'#2a120a');g.addColorStop(.5,'#47220f');g.addColorStop(1,'#2a120a');c.fillStyle=g;c.fillRect(0,0,cw,ch);
      c.globalAlpha=.12;for(let i=0;i<70;i++){c.strokeStyle=i%2?'#1a0905':'#6b3a1c';c.lineWidth=1+(i%3);c.beginPath();const x=(i*37)%cw;c.moveTo(x,0);c.bezierCurveTo(x+12,ch*.3,x-14,ch*.6,x+6,ch);c.stroke()}c.globalAlpha=1;
      const panel=(x,y,w,h)=>{c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,y,w,h);c.strokeStyle='#6d3b1d';c.lineWidth=7;c.strokeRect(x+5,y+5,w-10,h-10);c.strokeStyle='#170804';c.lineWidth=3;c.strokeRect(x+12,y+12,w-24,h-24);c.fillStyle='rgba(255,210,150,.05)';c.fillRect(x+16,y+16,w-32,h-32)};
      panel(40,560,195,330);panel(277,560,195,330);c.strokeStyle='#b58a45';c.lineWidth=6;c.strokeRect(30,32,cw-60,488);c.strokeStyle='#170804';c.lineWidth=3;c.strokeRect(42,44,cw-84,464)},512,960);
    const face=add(new THREE.PlaneGeometry(LEAF_W-.05,LEAF_H-.05),new THREE.MeshStandardMaterial({map:leafTex,roughness:.6}),0,LEAF_H/2,.052,leaf);onLeaf(face);
    // The frosted glass, lit from the office: gilt letters, and the coat stand's shadow with the cardigan on it.
    const glassTex=canvasTexture((c,cw,ch)=>{const g=c.createRadialGradient(cw*.55,ch*.45,20,cw*.5,ch*.5,cw*.8);g.addColorStop(0,'#d9b878');g.addColorStop(.6,'#a8844e');g.addColorStop(1,'#62482a');c.fillStyle=g;c.fillRect(0,0,cw,ch);
      c.globalAlpha=.08;for(let i=0;i<900;i++){c.fillStyle=i%2?'#fff':'#5a4020';c.fillRect((i*73)%cw,(i*151)%ch,2,2)}c.globalAlpha=.5;c.fillStyle='#2a1a0c';
      // The coat stand and the cardigan (soft, as through frosted glass).
      c.filter='blur(5px)';c.fillRect(cw*.78,ch*.12,10,ch*.88);c.beginPath();c.ellipse(cw*.785,ch*.42,44,70,0,0,7);c.fill();c.beginPath();c.arc(cw*.785,ch*.12,16,0,7);c.fill();
      // The green lamp on the desk, and the edge of the desk.
      c.fillRect(cw*.08,ch*.82,cw*.5,ch*.18);c.globalAlpha=.25;c.fillStyle='#5f7a3a';c.beginPath();c.ellipse(cw*.22,ch*.74,46,18,0,0,7);c.fill();c.filter='none';c.globalAlpha=1;
      c.textAlign='center';const gilt=(text,y,size,style='bold')=>{c.font=`${style} ${size}px Georgia`;c.lineWidth=Math.max(3,size/9);c.strokeStyle='#1e1208';c.strokeText(text,cw/2,y);const gg=c.createLinearGradient(0,y-size,0,y);gg.addColorStop(0,'#fff1bf');gg.addColorStop(.5,'#d7a843');gg.addColorStop(1,'#8a5c1c');c.fillStyle=gg;c.fillText(text,cw/2,y)};
      gilt('THE',ch*.2,34);gilt('LIBRARIAN',ch*.36,70);c.fillStyle='#2a1a0c';c.fillRect(cw*.22,ch*.41,cw*.56,3);
      gilt('Enquiries · Overdues · Lost Afternoons',ch*.52,24,'italic');gilt('KNOCK, AND WAIT.',ch*.66,30);gilt('THEN WAIT.',ch*.76,30)},512,448);
    const glass=add(new THREE.PlaneGeometry(LEAF_W*.78,LEAF_W*.78*448/512),new THREE.MeshStandardMaterial({map:glassTex,emissive:0xffffff,emissiveMap:glassTex,emissiveIntensity:.24,roughness:.3,metalness:.05}),0,LEAF_H-.25-LEAF_W*.78*224/512,.058,leaf);onLeaf(glass);
    // The letterbox, with an overdue notice caught in its flap.
    onLeaf(box(.56,.15,.025,MAT.brass,0,1.42,.066,leaf));box(.42,.035,.03,ink,0,1.42,.07,leaf);
    const slipTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#e8d6a8';c.fillRect(0,0,cw,ch);c.fillStyle='#8c2a22';c.font='bold 30px Georgia';c.textAlign='center';c.fillText('OVERDUE',cw/2,40);c.fillStyle='#3a2a1a';c.font='italic 20px Georgia';c.fillText('since 1887',cw/2,70)},256,90);
    const slip=add(new THREE.PlaneGeometry(.3,.1),new THREE.MeshStandardMaterial({map:slipTex,roughness:.9}),.04,1.36,.088,leaf);slip.rotation.z=-.12;onLeaf(slip);
    // A note pinned to the leaf.
    const noteTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#efe3c2';c.fillRect(0,0,cw,ch);c.strokeStyle='#b8a57a';c.lineWidth=1;for(let y=38;y<ch;y+=26){c.beginPath();c.moveTo(10,y);c.lineTo(cw-10,y);c.stroke()}c.fillStyle='#22324e';c.font='italic 30px Georgia';c.textAlign='center';c.fillText('Back at',cw/2,60);c.fillText('a quarter to.',cw/2,100);c.font='italic 18px Georgia';c.fillText('— L.',cw*.72,140)},256,160);
    const pinned=add(new THREE.PlaneGeometry(.38,.24),new THREE.MeshStandardMaterial({map:noteTex,roughness:.95}),-.4,1.08,.068,leaf);pinned.rotation.z=.07;
    pinned.userData={type:'librarian-office-object',title:'A note pinned to the door',author:'“Back at a quarter to.” It does not say to what, and the clock above the door has no hands to settle it.',action:'READ'};interactables.push(pinned);
    add(new THREE.SphereGeometry(.018,8,6),new THREE.MeshStandardMaterial({color:0xb02a20,roughness:.4}),-.4,1.18,.075,leaf);
    // Over the door: a transom board with the nameplate, a cornice, and the clock with no hands.
    box(LEAF_W+.66,.48,.14,mahogany,0,LEAF_H+.29,FACE+.02,entrance);box(LEAF_W+.86,.1,.26,mahogany,0,LEAF_H+.58,FACE+.06,entrance);box(LEAF_W+.98,.06,.32,MAT.brass,0,LEAF_H+.66,FACE+.08,entrance);
    const plaqueTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#24170d';c.fillRect(0,0,cw,ch);c.strokeStyle='#c69a50';c.lineWidth=9;c.strokeRect(7,7,cw-14,ch-14);c.fillStyle='#ead39d';c.textAlign='center';c.font='bold 30px Georgia';c.fillText("THE LIBRARIAN'S OFFICE",cw/2,48)},620,72);
    const plaque=add(new THREE.PlaneGeometry(2.2,.27),new THREE.MeshStandardMaterial({map:plaqueTex,roughness:.72,metalness:.2}),0,LEAF_H+.29,FACE+.1,entrance);plaque.userData=entranceData;interactables.push(plaque);
    const clockTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#b8aa86';c.beginPath();c.arc(cw/2,ch/2,cw/2,0,7);c.fill();c.strokeStyle='#2a1d12';c.lineWidth=4;c.beginPath();c.arc(cw/2,ch/2,cw/2-14,0,7);c.stroke();
      c.fillStyle='#2a1d12';c.textAlign='center';c.textBaseline='middle';c.font='bold 34px Georgia';const R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];for(let i=0;i<12;i++){const a=i/12*Math.PI*2-Math.PI/2;c.save();c.translate(cw/2+Math.cos(a)*(cw/2-50),ch/2+Math.sin(a)*(ch/2-50));c.rotate(a+Math.PI/2);c.fillText(R[i],0,0);c.restore()}
      for(let i=0;i<60;i++){const a=i/60*Math.PI*2;c.lineWidth=i%5?1.5:4;c.beginPath();c.moveTo(cw/2+Math.cos(a)*(cw/2-16),ch/2+Math.sin(a)*(ch/2-16));c.lineTo(cw/2+Math.cos(a)*(cw/2-(i%5?24:30)),ch/2+Math.sin(a)*(ch/2-(i%5?24:30)));c.stroke()}
      c.font='italic 20px Georgia';c.fillText('by appointment',cw/2,ch*.64);c.beginPath();c.arc(cw/2,ch/2,6,0,7);c.fill()},320,320);
    const bezel=add(new THREE.CylinderGeometry(.36,.36,.08,32),MAT.brass,0,LEAF_H+1.06,FACE+.06,entrance);bezel.rotation.x=Math.PI/2;
    const clock=add(new THREE.CircleGeometry(.31,32),new THREE.MeshStandardMaterial({map:clockTex,color:0xa89c80,roughness:.95}),0,LEAF_H+1.06,FACE+.105,entrance);
    clock.userData={type:'librarian-office-object',title:'The office clock',author:'Every number, and no hands. Appointments are accepted at hours the clock declines to display.',action:'EXAMINE'};interactables.push(clock);
    box(.5,.1,.18,mahogany,0,LEAF_H+.71,FACE+.06,entrance);
    // The bell, out of order, and the IN/OUT indicator, on the wall either side of the frame below the lamps.
    const cardTex=(lines)=>canvasTexture((c,cw,ch)=>{c.fillStyle='#e9dcb8';c.fillRect(0,0,cw,ch);c.strokeStyle='#6b4a2a';c.lineWidth=4;c.strokeRect(4,4,cw-8,ch-8);c.fillStyle='#2a1c12';c.textAlign='center';lines.forEach(([t,f],i)=>{c.font=f;c.fillText(t,cw/2,34+i*30)})},256,48+lines.length*30);
    const bellPlate=add(new THREE.CylinderGeometry(.11,.11,.02,24),MAT.brass,-1.4,1.55,0.220,entrance);bellPlate.rotation.x=Math.PI/2;
    const bell=add(new THREE.SphereGeometry(.045,12,8),new THREE.MeshStandardMaterial({color:0xefe6cf,roughness:.35}),-1.4,1.55,0.240,entrance);
    const bellCard=add(new THREE.PlaneGeometry(.34,.2),new THREE.MeshStandardMaterial({map:cardTex([['PLEASE RING','bold 24px Georgia'],['bell out of order','italic 20px Georgia']]),roughness:.9}),-1.4,1.3,0.220,entrance);
    for(const m of [bellPlate,bell,bellCard]){m.userData={type:'librarian-office-bell',title:'The bell push',author:'PLEASE RING, says the card. Beneath, in smaller letters: bell out of order.',action:'RING'};interactables.push(m)}
    const inOutTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#24170d';c.fillRect(0,0,cw,ch);c.strokeStyle='#c69a50';c.lineWidth=6;c.strokeRect(4,4,cw-8,ch-8);c.fillStyle='#f1e2b4';c.textAlign='center';c.font='bold 46px Georgia';c.fillText('IN',cw/2,ch*.33);c.fillText('OUT',cw/2,ch*.78);c.fillStyle='#c69a50';c.fillRect(14,ch/2-2,cw-28,4)},160,256);
    const indicator=add(new THREE.PlaneGeometry(.26,.42),new THREE.MeshStandardMaterial({map:inOutTex,roughness:.6,metalness:.2}),1.4,1.5,0.220,entrance);
    const shutter=box(.24,.19,.02,MAT.brass,1.4,1.4,0.235,entrance);let shutterAt=1.4,shutterWant=1.4,inOutTimer=18;
    const inOutSay=()=>shutterWant<1.5?'The indicator says IN. The office says nothing either way.':'The indicator says OUT. It said IN a moment ago, and will again.';
    for(const m of [indicator,shutter]){m.userData={type:'librarian-office-object',title:'IN · OUT',author:inOutSay(),action:'EXAMINE'};interactables.push(m)}
    // The doormat.
    const matTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#7a5a32';c.fillRect(0,0,cw,ch);c.globalAlpha=.25;for(let i=0;i<4000;i++){c.fillStyle=i%2?'#3e2a14':'#b48a52';c.fillRect((i*97)%cw,(i*61)%ch,3,1)}c.globalAlpha=1;c.strokeStyle='#3a2410';c.lineWidth=10;c.strokeRect(12,12,cw-24,ch-24);c.fillStyle='#2e1c0c';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('PLEASE WIPE YOUR FEET',cw/2,ch*.5);c.font='italic 32px Georgia';c.fillText('(both)',cw/2,ch*.8)},640,256);
    const doormat=add(new THREE.PlaneGeometry(1.5,.6),new THREE.MeshStandardMaterial({map:matTex,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}),0,.022,.85,entrance);doormat.rotation.x=-Math.PI/2;
    const entranceLight=new THREE.PointLight(0xffbd72,10,7,2);entranceLight.position.set(0,3.8,.7);entrance.add(entranceLight);
    if(officeKit)doorKit.drawAfterPortal?.(leaf);
    // The indicator changes its mind now and then, only while someone is near enough to see it.
    function tickDoor(dt){if(Math.hypot(player.pos?.x-35,player.pos?.z+13.65)>24)return;inOutTimer-=dt;if(inOutTimer<0){inOutTimer=14+Math.random()*16;shutterWant=shutterWant<1.5?1.6:1.4;for(const m of [indicator,shutter])m.userData.author=inOutSay()}if(shutterAt!==shutterWant){shutterAt+=Math.sign(shutterWant-shutterAt)*Math.min(Math.abs(shutterWant-shutterAt),dt*.6);shutter.position.y=shutterAt}}

    function build(){if(built)return;built=true;scene.add(root);
      box(w,.42,d,MAT.wood,cx,-.21,cz);const floorGeometry=new THREE.PlaneGeometry(w-.3,d-.3),floorUV=floorGeometry.attributes.uv;for(let i=0;i<floorUV.count;i++)floorUV.setXY(i,floorUV.getX(i)*(w-.3)/37.8,floorUV.getY(i)*(d-.3)/61.8);const floorOverlay=add(floorGeometry,publicParquet,cx,.006,cz);floorOverlay.rotation.x=-Math.PI/2;box(w,.35,d,MAT.darkWood,cx,6.05,cz);box(w,6,.45,publicStone,cx,3,cz-d/2);{const a=cx-w/2,b=SNUG.door0,c=SNUG.door1,e=cx+w/2;box(b-a,6,.45,publicStone,(a+b)/2,3,cz+d/2);box(e-c,6,.45,publicStone,(c+e)/2,3,cz+d/2);box(c-b,6-SNUG.doorH,.45,publicStone,(b+c)/2,(6+SNUG.doorH)/2,cz+d/2)}box(.45,6,d,publicStone,cx-w/2,3,cz);box(.45,6,d,publicStone,cx+w/2,3,cz);box(w-.5,2.1,.12,MAT.wood2,cx,1.05,cz-d/2+.36);box(w-.5,.13,.18,MAT.darkWood,cx,2.06,cz-d/2+.43);
      const rug=add(new THREE.PlaneGeometry(10,7),new THREE.MeshStandardMaterial({color:0x26343a,roughness:1}),cx,.015,cz);rug.rotation.x=-Math.PI/2;
      box(7,.35,3,MAT.darkWood,cx,1.38,cz-1);for(const dx of [-3,3])for(const dz of [-1.05,1.05])box(.28,1.4,.28,MAT.wood,cx+dx,.7,cz-1+dz);
      note(box(2.15,.08,1.45,paper,cx-1.5,1.61,cz-1),'The appointments ledger','Tomorrow is fully booked in several different handwritings, including yours.','READ');
      note(box(1.65,.07,1.15,paper,cx+1.15,1.62,cz-.7),'An unsent letter','“Dear Conductor, the Moon shipment arrived nine years before we dispatched it. Please adjust the ledger, not the books.”','READ');
      const cup=add(new THREE.CylinderGeometry(.3,.24,.52,16),new THREE.MeshStandardMaterial({color:0x31544d,roughness:.72}),cx+2.6,1.82,cz-1.65);note(cup,'A cup of cold tea','A ring beneath it marks a map location that does not otherwise exist.');
      const mapTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#bfae7c';c.fillRect(0,0,cw,ch);c.strokeStyle='#59452d';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(30+i*65,30);c.bezierCurveTo(120,90+i*8,420,20+i*10,cw-30,ch-30);c.stroke()}c.fillStyle='#6a2020';c.font='bold 30px Georgia';c.fillText('NOT TO SCALE · NOT ENTIRELY HERE',65,ch-35)},760,420);
      const plans=add(new THREE.PlaneGeometry(5.7,3.2),new THREE.MeshStandardMaterial({map:mapTex,roughness:.9}),cx,3.65,cz-d/2+.24);note(plans,'Plans of the library','Several wings are drawn beyond the paper. One pencilled line reaches the Moon.','STUDY');
      const cabinet=box(1.05,4.4,3.4,MAT.darkWood,cx+w/2-1.05,2.2,cz+1.6);for(let row=0;row<5;row++){const drawer=box(2.7,.58,.08,MAT.wood,cx+w/2-1.58,.65+row*.74,cz+1.6);drawer.rotation.y=Math.PI/2;note(drawer,row===2?'The drawer marked LOST KEYS':'A catalogue drawer',row===2?'Inside are keys labelled MOON, BELOW, TOMORROW, and STAFF ONLY. The last is missing.':'The cards describe rooms by the books they are still waiting for.','OPEN')}
      const clockFace=add(new THREE.CircleGeometry(.82,24),paper,cx-w/2+.24,3.75,cz-1);clockFace.rotation.y=Math.PI/2;note(clockFace,'The office clock','It has stopped at thirteen minutes past midnight, but the second hand still listens.');
      box(4.4,4.5,.55,MAT.darkWood,cx-5.6,2.25,cz+d/2-.6);for(let row=0;row<4;row++)box(4.2,.1,.7,MAT.brass,cx-5.6,.55+row*1.05,cz+d/2-.7);
      buildEastCase();buildSnug();
      const officeBooks=[1497,3207,5740,103,164,19103].map(id=>books.find(book=>book.id===id)).filter(Boolean);officeBooks.forEach((book,i)=>{const x=cx-6.8+(i%3)*1.2,z=cz+d/2-.95-(i>2?1.15:0),bm=box(.72,1,.14,new THREE.MeshStandardMaterial({map:coverTexture(book),roughness:.75}),x,.95+(i>2?1.1:0),z);bm.userData={type:'book',book,loaded:true,home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:root}};interactables.push(bm)});
      const returnData={type:'librarian-office-exit',title:'Return to the east wing',author:'The office door remembers which side of the wall you entered from.',action:'RETURN'};
      const exit=box(2.4,3.9,.2,MAT.darkWood,cx,1.95,cz+d/2-.28);exit.userData=returnData;interactables.push(exit);officeDoorDetails(root,cx,1.95,cz+d/2-.15);for(const ex of [cx-1.34,cx+1.34])box(.18,4.2,.28,MAT.brass,ex,2.1,cz+d/2-.18);box(2.85,.18,.28,MAT.brass,cx,4.18,cz+d/2-.18);
      const lamp=new THREE.PointLight(0xffc982,19,18,2);lamp.position.set(cx,4.3,cz);root.add(lamp);box(.35,.55,.35,brassGlow,cx,3.95,cz);
      dress();refit?.(root,'office',{size:[w,d],walls:[publicStone]});
    }

    // ---------- the dressing: the librarian's humour, and the STAFF ONLY cupboard ----------
    const get=key=>{try{return storage?.getItem(key)}catch(e){return null}},put=(key,value)=>{try{storage?.setItem(key,value)}catch(e){}};
    const hasKey=()=>get(KEY_KEY)==='1'||/[?&]staff-?only\b/.test(search),cupboardFound=()=>get(CUPBOARD_KEY)==='1'||/[?&]staff-?only\b/.test(search);
    const blockers=[];const block=(x,z,bw,bd)=>blockers.push({minX:x-bw/2,maxX:x+bw/2,minZ:z-bd/2,maxZ:z+bd/2});
    let cupboard=null,ruleNext=0,tubeNext=0;
    const std=params=>new THREE.MeshStandardMaterial(params);
    const plane=(pw,ph,material,x,y,z,yaw=0,parent=root)=>{const m=add(new THREE.PlaneGeometry(pw,ph),material,x,y,z,parent);m.rotation.y=yaw;return m};
    const drawn=(draw,cw,ch,extra={})=>std({map:canvasTexture(draw,cw,ch),roughness:.85,...extra});
    const lettered=(text,sub,cw,ch,bg='#24170d',fg='#ead39d')=>drawn((c,W,H)=>{c.fillStyle=bg;c.fillRect(0,0,W,H);c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);c.fillStyle=fg;c.textAlign='center';
      c.font=`bold ${Math.round(H*(sub?.34:.46))}px Georgia`;c.fillText(text,W/2,sub?H*.48:H*.64);if(sub){c.font=`italic ${Math.round(H*.2)}px Georgia`;c.fillText(sub,W/2,H*.8)}},cw,ch);
    const wrap=(c,text,x,y,width,line)=>{let row='';for(const word of text.split(' ')){const t=row?row+' '+word:word;if(c.measureText(t).width>width&&row){c.fillText(row,x,y);y+=line;row=word}else row=t}if(row)c.fillText(row,x,y);return y+line};
    function dress(){
      const x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,top=1.555,wood=MAT.wood,dark=MAT.darkWood,brass=MAT.brass;
      const cardigan=std({color:0x9a7a3a,roughness:1}),green=std({color:0x1f5a3a,emissive:0x2a7a4a,emissiveIntensity:.55,roughness:.4});
      // On the desk: a nameplate, the green lamp, three trays, the stamps.
      const plate=plane(1.5,.3,lettered('THE LIBRARIAN','If out, knock. If in, knock louder.',512,104),cx,1.7,cz+.53);note(plate,'The nameplate','THE LIBRARIAN. If out, knock. If in, knock louder.');
      box(1.56,.34,.05,dark,cx,1.7,cz+.5);
      add(new THREE.CylinderGeometry(.18,.22,.06,16),brass,cx-3,top+.03,cz-1.8);box(.04,.5,.04,brass,cx-3,top+.3,cz-1.8);
      const shade=add(new THREE.CylinderGeometry(.12,.12,.7,16,1,true,0,Math.PI),green,cx-3,top+.58,cz-1.7);shade.rotation.z=Math.PI/2;shade.rotation.y=Math.PI/2;note(shade,'A green lamp','A banker’s lamp with a green glass shade. It has been on since the library opened. Nobody can find the switch, and nobody has looked very hard.');
      const trays=[['IN','The in-tray','Piled higher than is safe. The lowest letter is addressed to a librarian three librarians ago.',.62],['OUT','The out-tray','One sheet. It says: see in-tray.',.03],['SHAKE IT ALL ABOUT','The third tray','Nobody remembers what goes in it. Everybody remembers what it is called.',0]];
      trays.forEach(([label,title,text,pile],i)=>{const g=new THREE.Group();g.position.set(cx+1.2+i*.78,top,cz+.15);root.add(g);
        const parts=[box(.66,.05,.5,dark,0,.025,0,g),box(.66,.12,.03,dark,0,.07,.24,g),box(.66,.12,.03,dark,0,.07,-.24,g)];
        if(pile)parts.push(box(.56,pile,.42,paper,0,.05+pile/2,0,g));
        const tag=plane(.6,.1,lettered(label,'',320,52,'#e8dcc0','#3a2414'),0,.09,.26,0,g);parts.push(tag);for(const p of parts)note(p,title,text,'READ')});
      const stamps=new THREE.Group();stamps.position.set(cx+.2,top,cz-2.1);root.add(stamps);box(1.2,.05,.24,dark,0,.025,0,stamps);box(1.2,.24,.04,dark,0,.14,-.1,stamps);
      for(let i=0;i<5;i++){const h=add(new THREE.CylinderGeometry(.04,.05,.16,8),dark,-.48+i*.24,.2,0,stamps);add(new THREE.SphereGeometry(.06,8,6),i===4?MAT.brass:std({color:0x8a2a1e}),-.48+i*.24,.3,0,stamps)}
      for(const p of stamps.children)note(p,'Rubber stamps','RECEIVED, OVERDUE, WITHDRAWN, RETURNED FROM THE MOON, and one worn quite smooth that says only SHH.');

      // North wall, east of the plans: the board of overdue notices.
      const overdue=[['Capt. NEMO','Twenty Thousand Leagues','No fixed address. Write c/o the sea.'],['Mr R. VAN WINKLE','Twenty years overdue','He says he only dozed off.'],['Miss HAVISHAM','Disputes the date','Her clocks say it is not yet due.'],['Mr E. CASAUBON','The Key to All Mythologies','Never written. Never returned.'],['THE BELLMAN','One chart, blank','Returned. Nobody can tell.']];
      const board=plane(2.7,1.9,drawn((c,W,H)=>{c.fillStyle='#8a6a42';c.fillRect(0,0,W,H);for(let i=0;i<500;i++){c.fillStyle=`rgba(60,40,20,${Math.random()*.25})`;c.fillRect(Math.random()*W,Math.random()*H,2,2)}
        c.fillStyle='#f2ead2';c.fillRect(W*.3,14,W*.4,46);c.fillStyle='#6a1a14';c.font='bold 30px Georgia';c.textAlign='center';c.fillText('OVERDUE',W/2,48);
        overdue.forEach(([who,what,why],i)=>{const px=24+(i%3)*(W-48)/3,py=80+Math.floor(i/3)*(H-96)/2,pw=(W-48)/3-18,ph=(H-96)/2-18;c.save();c.translate(px+pw/2,py+ph/2);c.rotate((i%2?.03:-.025));c.fillStyle=i===4?'#ddd6c2':'#efe4c6';c.fillRect(-pw/2,-ph/2,pw,ph);
          c.fillStyle='#b23a2a';c.beginPath();c.arc(0,-ph/2+10,6,0,7);c.fill();c.fillStyle='#2a1a10';c.font='bold 20px Georgia';c.fillText(who,0,-ph/2+42);c.font='italic 17px Georgia';c.fillText(what,0,-ph/2+70);c.font='16px Georgia';wrap(c,why,0,-ph/2+100,pw-20,20);
          c.strokeStyle='rgba(160,30,20,.7)';c.lineWidth=3;c.strokeRect(-pw/2+12,ph/2-40,pw-24,28);c.fillStyle='rgba(160,30,20,.8)';c.font='bold 15px Georgia';c.fillText(i===4?'QUERY':'OVERDUE',0,ph/2-20);c.restore()})},768,540),cx+5.9,3.15,z0+.24);
      box(2.86,2.06,.06,dark,cx+5.9,3.15,z0+.2);
      note(board,'Overdue','Captain Nemo (no fixed address; write care of the sea); Mr Van Winkle, twenty years (he says he only dozed off); Miss Havisham, who disputes the date, since her clocks say it is not yet due; Mr Casaubon’s Key to All Mythologies, never written and never returned; and the Bellman’s chart, returned blank, though nobody can tell. The library charges no fines. The notices go out from habit.','READ');

      // North wall, west of the plans: the librarians of this library, and a frame for the next.
      const portraits=plane(4.2,1.15,drawn((c,W,H)=>{c.fillStyle='#4a3524';c.fillRect(0,0,W,H);for(let i=0;i<6;i++){const fx=W*(i+.5)/6,fy=H*.46;c.fillStyle='#c39a52';c.beginPath();c.ellipse(fx,fy,W/15,H*.4,0,0,7);c.fill();c.fillStyle=i===5?'#d8ccae':'#2a2420';c.beginPath();c.ellipse(fx,fy,W/15-8,H*.4-8,0,0,7);c.fill();
        if(i<5){c.fillStyle='#e0cfa8';c.beginPath();c.arc(fx,fy-H*.1,W/42,0,7);c.fill();c.fillStyle='#9a7a3a';c.beginPath();c.ellipse(fx,fy+H*.2,W/24,H*.16,0,Math.PI,0);c.fill();c.fillStyle='#6a4e1e';for(let b=0;b<3;b++)c.fillRect(fx-2,fy+H*.08+b*12,4,4)}
        else{c.fillStyle='#5a4a3a';c.font='italic 22px Georgia';c.textAlign='center';c.fillText('NEXT',fx,fy+6)}
        c.fillStyle='#e8d6a8';c.font='14px Georgia';c.textAlign='center'}},1024,280),cx-5.85,3.4,z0+.24);
      box(4.36,1.3,.06,dark,cx-5.85,3.4,z0+.2);
      note(portraits,'The librarians of this library','Five portraits, from the first librarian to the present one. Every one of them wears the same cardigan. The sixth frame is empty, labelled NEXT; somebody has pencilled a name in it, and somebody has rubbed it out.');

      // West wall, north: the coat stand and its cardigans, one with a key in its pocket.
      const stand=new THREE.Group();stand.position.set(x0+.9,0,z0+.9);root.add(stand);
      const standParts=[add(new THREE.CylinderGeometry(.05,.07,2.3,10),dark,0,1.15,0,stand),add(new THREE.CylinderGeometry(.35,.4,.06,16),dark,0,.03,0,stand)];
      for(let i=0;i<7;i++){const a=i/7*Math.PI*2;const arm=box(.04,.04,.36,brass,Math.sin(a)*.16,2.1-(i%2)*.18,Math.cos(a)*.16,stand);arm.rotation.y=a;standParts.push(arm);
        const c=box(.46,.72,.12,cardigan,Math.sin(a)*.3,1.7-(i%2)*.18,Math.cos(a)*.3,stand);c.rotation.y=a;standParts.push(c)}
      standParts.push(box(.12,.6,.12,std({color:0x1e2a3a,roughness:.7}),.32,.5,.2,stand));// an umbrella leaning
      for(const p of standParts)note(p,'The coat stand','Seven cardigans, one for each day of the week. They are all the same cardigan.','SEARCH THE POCKETS').userData.type='librarian-office-coats';
      block(x0+.9,z0+.9,1,1);

      // West wall, south: the STAFF ONLY cupboard.
      const cg=new THREE.Group();cg.position.set(x0+.7,0,cz+4);root.add(cg);
      const shell=[box(.9,2.7,1.8,dark,0,1.35,0,cg),box(1,.12,1.9,wood,0,2.76,0,cg)];
      const inside=box(.02,2.4,1.6,std({color:0x1a120c,roughness:1}),.451,1.35,0,cg);
      const doors=[];for(const side of [-1,1]){const hinge=new THREE.Group();hinge.position.set(.46,0,side*.85);cg.add(hinge);const leaf=box(.05,2.5,.84,wood,0,1.35,-side*.42,hinge);box(.03,.07,.07,brass,.04,1.35,-side*.76,hinge);doors.push({hinge,leaf,side})}
      box(.06,.3,1.1,wood,.47,2.97,0,cg);const sign=plane(1,.24,lettered('STAFF ONLY','',360,88,'#e6ddc6','#6a1a14'),.505,2.97,0,Math.PI/2,cg);
      const interior=new THREE.Group();interior.visible=false;cg.add(interior);
      for(const sy of [.7,1.5,2.2])box(.6,.04,1.6,wood,.1,sy,0,interior);
      box(.5,.18,1.4,std({color:0x5a6a4a,roughness:1}),.1,.15,0,interior);// a folded camp bed
      for(let i=0;i<4;i++)add(new THREE.SphereGeometry(.1,8,6),std({color:[0xe8d8a8,0xc8a8a8,0xa8b8c8,0xe8e0d0][i],roughness:1}),.15,.82,-.55+i*.32,interior);// dusters
      add(new THREE.CylinderGeometry(.09,.12,.26,12),std({color:0x7a7a7a,metalness:.5,roughness:.5}),.15,.88,.6,interior);
      const bottle=box(.12,.3,.22,std({color:0xa83a2a,roughness:.8}),.15,1.67,-.5,interior);
      const rota=plane(.5,.66,drawn((c,W,H)=>{c.fillStyle='#efe6cc';c.fillRect(0,0,W,H);c.fillStyle='#2a1a10';c.textAlign='center';c.font='bold 26px Georgia';c.fillText('DUSTING ROTA',W/2,40);c.font='20px Georgia';
        ['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'].forEach((day,i)=>{c.fillText(day,W/2,80+i*30);c.strokeStyle='#8a2a1e';c.lineWidth=2;c.beginPath();c.moveTo(W*.25,74+i*30);c.lineTo(W*.75,74+i*30);c.stroke()});
        c.fillStyle='#6a1a14';c.font='italic 18px Georgia';wrap(c,`“${BLADES[0]}”`,W/2,320,W-30,22);c.font='14px Georgia';c.fillText('W. Blades',W/2,370)},300,400),.47,1.95,.45,Math.PI/2,interior);
      cupboard={g:cg,doors,interior,book:null,open:false,parts:[...shell,sign,...doors.map(d=>d.leaf)]};
      for(const p of cupboard.parts)note(p,'STAFF ONLY','A tall cupboard, locked, and lettered STAFF ONLY.','OPEN').userData.type='librarian-office-cupboard';
      note(rota,'The dusting rota','Every day crossed out. Underneath, in the librarian’s hand, a line from William Blades’s The Enemies of Books: “Dust! it is all a delusion.”','READ');
      note(bottle,'A hot-water bottle','Still faintly warm. The camp bed beneath it is folded, but not very neatly.');
      block(x0+.7,cz+4,1.1,2);
      if(cupboardFound())openCupboard(false);

      // West wall, between the coat stand and the clock: Clio's reserved chair.
      const ch=new THREE.Group();ch.position.set(x0+1.3,0,cz-3.2);ch.rotation.y=Math.PI/2;root.add(ch);
      const chairParts=[box(.7,.08,.66,wood,0,.5,0,ch),box(.7,.9,.08,wood,0,.95,-.3,ch)];for(const [lx,lz] of [[-.3,-.28],[.3,-.28],[-.3,.28],[.3,.28]])chairParts.push(box(.06,.5,.06,wood,lx,.25,lz,ch));
      chairParts.push(box(.6,.1,.56,std({color:0x6a2a5a,roughness:1}),0,.59,0,ch));const crown=plane(.28,.16,drawn((c,W,H)=>{c.fillStyle='#d8b048';c.beginPath();c.moveTo(8,H-8);c.lineTo(8,20);c.lineTo(W*.3,H*.55);c.lineTo(W/2,6);c.lineTo(W*.7,H*.55);c.lineTo(W-8,20);c.lineTo(W-8,H-8);c.fill()},128,72,{transparent:true}),0,.65,0,0,ch);crown.rotation.x=-Math.PI/2;chairParts.push(crown);
      const reserved=plane(.36,.14,lettered('RESERVED','',200,76,'#f0e8d0','#3a2414'),0,1.15,-.25,0,ch);chairParts.push(reserved);
      for(const p of chairParts)note(p,'The visitor’s chair','A cushion embroidered with a small crown, and a card: RESERVED. Clio considers herself the only visitor who matters, and the librarian has not argued.');
      block(x0+1.3,cz-3.2,.9,.9);

      // East wall: a painted window on the rain, the speaking tube, and the typewriter.
      const rainy=plane(2.2,2.4,drawn((c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1c2634');g.addColorStop(1,'#3a4656');c.fillStyle=g;c.fillRect(0,0,W,H);
        c.fillStyle='#141a22';for(let i=0;i<9;i++){const bw=30+Math.random()*50,bh=60+Math.random()*140;c.fillRect(i*W/9,H-bh,bw,bh)}c.fillStyle='#e8c070';for(let i=0;i<14;i++)c.fillRect(Math.random()*W,H-30-Math.random()*90,5,7);
        c.strokeStyle='rgba(200,215,235,.35)';c.lineWidth=1.5;for(let i=0;i<220;i++){const rx=Math.random()*W,ry=Math.random()*H;c.beginPath();c.moveTo(rx,ry);c.lineTo(rx-3,ry+16);c.stroke()}
        c.fillStyle='rgba(220,230,245,.5)';for(let i=0;i<60;i++){c.beginPath();c.arc(Math.random()*W,Math.random()*H,1.5+Math.random()*3,0,7);c.fill()}
        c.fillStyle='#2a1a10';c.fillRect(W/2-6,0,12,H);c.fillRect(0,H/2-6,W,12)},384,420,{emissive:0x334050,emissiveIntensity:.25}),x1-.27,2.9,cz-4.6,-Math.PI/2);
      box(.04,2.6,2.4,dark,x1-.245,2.9,cz-4.6);
      note(rainy,'A window on the rain','The office is a long way from any outside wall, which has never once stopped it raining here.');
      const tube=new THREE.Group();tube.position.set(x1-.35,0,cz-1.8);root.add(tube);
      const tubeParts=[add(new THREE.CylinderGeometry(.05,.05,3,10),brass,0,3.2,0,tube),add(new THREE.CylinderGeometry(.13,.06,.22,14),brass,-.12,1.62,0,tube),add(new THREE.SphereGeometry(.05,8,6),brass,-.2,1.62,0,tube)];
      tubeParts[1].rotation.z=Math.PI/2;
      for(const p of tubeParts){p.userData={type:'librarian-office-tube',title:'A speaking tube',author:'A brass speaking tube, with a whistle in its mouth. It goes down through the floor to somewhere.',action:'BLOW AND LISTEN'};interactables.push(p)}
      const tw=new THREE.Group();tw.position.set(x1-1.2,0,z0+1.1);root.add(tw);
      const twParts=[box(1.3,.9,.8,wood,0,.45,0,tw),box(.62,.18,.42,ink,0,1,0,tw),box(.66,.12,.14,ink,0,1.13,-.12,tw),box(.42,.3,.02,paper,0,1.3,-.12,tw)];twParts[3].rotation.x=-.15;
      for(const p of twParts){p.userData={type:'librarian-office-typewriter',title:'The typewriter',author:'A sit-up-and-beg typewriter with a sheet in it, headed CATALOGUING RULES (REVISED).',action:'TYPE'};interactables.push(p)}
      block(x1-1.2,z0+1.1,1.4,1);

      // South-east: a tea table with the kettle and the biscuit tin.
      const tt=new THREE.Group();tt.position.set(x1-1.1,0,z1-2.6);root.add(tt);
      const tea=[box(.9,.06,.7,dark,0,.8,0,tt),add(new THREE.CylinderGeometry(.04,.04,.78,8),dark,0,.4,0,tt),add(new THREE.CylinderGeometry(.18,.22,.28,14),std({color:0x8a8a86,metalness:.6,roughness:.35}),-.2,.97,0,tt)];
      const tin=add(new THREE.CylinderGeometry(.18,.18,.12,20),std({color:0x23407a,metalness:.3,roughness:.4}),.22,.89,.05,tt);
      for(const p of tea)note(p,'The kettle','Always just off the boil. The librarian’s tea is made, then forgotten, then found cold on the desk, which is the order things are done in here.');
      note(tin,'A blue biscuit tin','A tin of butter biscuits. It contains, as such tins must, needles, thread, three buttons and a tape measure. The biscuits are elsewhere, and so is anyone who knows where.','OPEN');
      block(x1-1.1,z1-2.6,1,.8);

      // Letters waiting for an answer, stacked on the floor by the desk.
      const stackGeo=new THREE.BoxGeometry(.5,.1,.36),stacks=new THREE.InstancedMesh(stackGeo,paper,14),m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
      for(let i=0;i<14;i++){const pile=i<8?0:1,n=pile?i-8:i;e.set(0,(n*1.7)%1-.5,0);q.setFromEuler(e);m.compose(new THREE.Vector3(cx-4.5+pile*.1,.05+n*.1,cz-1.6+pile*1.1),q,new THREE.Vector3(1,1,1));stacks.setMatrixAt(i,m)}
      stacks.count=14;stacks.position.set(0,0,0);root.add(stacks);
      const stackPick=box(.7,.9,1.8,std({transparent:true,opacity:0,depthWrite:false}),cx-4.5,.45,cz-1.05);
      note(stackPick,'Letters awaiting an answer','Two piles of correspondence. Some is addressed to characters in the books, and some is from them. The second pile is longer.');
      block(cx-4.5,cz-1.05,.8,1.9);

      // The east bookcase: a book that is not a lever.
      const joke=box(.12,.86,.6,std({color:0x6a1a14,roughness:.6}),-1.4,.98+1.05,-.15,eastCase.g);
      note(joke,'How to Open This Bookcase','You pull it. Nothing happens. Inside, forty pages explain, kindly, that this is not that sort of bookcase. The last page adds: try the pockets.','PULL');eastCase.joke=joke;
      if(snugOpen())openSnug(false);
      block(cx-5.6,z1-.6,4.4,.7);
      block(x1-1.05,cz+1.6,1.2,3.5);// the catalogue cabinet
    }
    // ---------- the librarian's snug, behind the east bookcase ----------
    const SNUG_PARTS=[];let eastCase=null,snug=null;
    const snugOpen=()=>get(SNUG_KEY)==='1'||/[?&]snug\b/.test(search),ireneFound=()=>get(IRENE_KEY)==='1'||/[?&]snug\b/.test(search);
    const caseBlock={minX:SNUG.caseX-2.2,maxX:SNUG.caseX+2.2,minZ:cz+d/2-.95,maxZ:cz+d/2-.25};
    function buildEastCase(){
      const g=new THREE.Group();g.position.set(SNUG.caseX,0,cz+d/2-.6);root.add(g);eastCase={g,open:false,joke:null};
      box(4.4,4.5,.55,MAT.darkWood,0,2.25,0,g);for(let row=0;row<4;row++)box(4.2,.1,.7,MAT.brass,0,.55+row*1.05,-.1,g);
      // Spines nobody has ever pulled: committee reports, annual returns, the rules of the rules.
      const dull=['ANNUAL RETURN','REPORT','MINUTES','RULES','RETURNS','ACCESSIONS','REPORT','CORRESPONDENCE','ESTIMATES','ANNUAL RETURN','INDEX','REPORT'];
      const spines=plane(4.2,4.2,drawn((c,W,H)=>{c.clearRect(0,0,W,H);const tones=['#4a4a40','#3e4438','#5a5246','#44403a','#504a3e','#3a3e40'];let k=0;
        for(let row=0;row<4;row++){const y1=H-(row*1.05+.6-.0)/4.2*H,hgt=.86/4.2*H;let x=6;while(x<W-30){const bw=22+((k*37)%17);if(row===1&&x>W*.78&&x<W*.84){x+=bw+2;k++;continue}
          c.fillStyle=tones[k%tones.length];c.fillRect(x,y1-hgt,bw,hgt);c.fillStyle='rgba(200,180,120,.45)';c.fillRect(x,y1-hgt+14,bw,2);c.fillRect(x,y1-20,bw,2);
          c.save();c.translate(x+bw/2+4,y1-hgt/2);c.rotate(-Math.PI/2);c.fillStyle='rgba(215,195,140,.55)';c.font='bold 11px Georgia';c.textAlign='center';c.fillText(dull[k%dull.length],0,0);c.restore();x+=bw+2;k++}}},512,512,{transparent:true}),0,2.2,-.285,Math.PI,g);
      // The lever: the Minutes, with the only worn spine in the office.
      const minutes=box(.13,.84,.5,std({color:0x55584a,roughness:.95}),1.37,1.65+.44,-.1,g);
      const label=plane(.1,.62,drawn((c,W,H)=>{c.fillStyle='#55584a';c.fillRect(0,0,W,H);c.fillStyle='rgba(120,110,90,.5)';c.fillRect(0,H*.4,W,H*.25);c.save();c.translate(W/2+5,H/2);c.rotate(-Math.PI/2);c.fillStyle='#d4c08a';c.font='bold 15px Georgia';c.textAlign='center';c.fillText('MINUTES · VOL. XIV',0,0);c.restore()},40,256),1.37,1.65+.44,-.355,Math.PI,g);
      for(const p of [minutes,label]){p.userData={type:'librarian-snug-lever',title:'Minutes of the Library Committee, Vol. XIV',author:'The dullest book in the office. Its spine, alone of all of them, is worn pale where a thumb goes.',action:'PULL'};interactables.push(p)}
      eastCase.lever=[minutes,label];blockers.push(caseBlock)}
    function buildSnug(){
      const {x0,x1,z0,z1,h}=SNUG,mx=(x0+x1)/2,mz=(z0+z1)/2,sw=x1-x0,sd=z1-z0;const g=new THREE.Group();g.visible=false;root.add(g);snug={g,book:null,jacket:null};
      const wallpaper=drawn((c,W,H)=>{c.fillStyle='#5e4438';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=64)for(let x=(y/64%2)*32;x<W;x+=64){c.fillStyle='rgba(150,90,80,.5)';c.beginPath();c.arc(x+16,y+16,9,0,7);c.fill();c.fillStyle='rgba(90,110,70,.5)';c.beginPath();c.ellipse(x+28,y+24,7,3,.6,0,7);c.fill()}
        c.fillStyle='rgba(60,40,30,.18)';for(let x=0;x<W;x+=128)c.fillRect(x,0,3,H)},256,256);wallpaper.map.wrapS=wallpaper.map.wrapT=THREE.RepeatWrapping;wallpaper.map.repeat.set(2,1.4);
      box(sw+.4,.1,sd+.2,MAT.wood,mx,-.05,mz,g);box(sw+.4,.15,sd+.2,MAT.darkWood,mx,h+.07,mz,g);
      box(sw+.4,h,.2,publicStone,mx,h/2,z1+.1,g);for(const x of [x0-.1,x1+.1])box(.2,h,sd+.2,publicStone,x,h/2,mz,g);
      plane(sw,h-.1,wallpaper,mx,h/2,z1-.005,Math.PI,g);plane(sd,h-.1,wallpaper,x0+.005,h/2,mz,Math.PI/2,g);plane(sd,h-.1,wallpaper,x1-.005,h/2,mz,-Math.PI/2,g);
      for(const x of [x0+.03,x1-.03])box(.04,.14,sd,MAT.darkWood,x,.07,mz,g);box(sw,.14,.04,MAT.darkWood,mx,.07,z1-.03,g);
      const rug=plane(2.2,1.5,drawn((c,W,H)=>{const cols=['#7a3a3a','#3a5a6a','#a88a4a','#5a6a3a','#6a4a6a'];for(let i=0;i<29;i++){c.fillStyle=cols[i%5];c.beginPath();c.ellipse(W/2,H/2,W/2-i*3,H/2-i*3,0,0,7);c.fill()}},256,180),mx,.012,mz,0,g);rug.rotation.x=-Math.PI/2;
      // The armchair, which has taken the librarian's shape.
      const ch=new THREE.Group();ch.position.set(x0+.85,0,z1-.95);ch.rotation.y=Math.PI*.82;g.add(ch);
      const chintz=std({color:0x8a5a62,roughness:1}),chintzDark=std({color:0x6a4048,roughness:1});
      const cp=[box(1,.42,.9,chintzDark,0,.21,0,ch),box(.86,.14,.78,chintz,0,.44,.02,ch),box(1,.95,.22,chintz,0,.85,-.38,ch),box(.18,.62,.86,chintz,-.5,.55,0,ch),box(.18,.62,.86,chintz,.5,.55,0,ch)];
      cp[1].rotation.x=-.06;cp[1].scale.y=.7;// sagging
      const blanket=plane(.8,.9,drawn((c,W,H)=>{const cols=['#c84a3a','#e8b84a','#4a8a6a','#3a6aa8','#a84a8a','#e8e0c8'];const s=W/5;for(let i=0;i<5;i++)for(let j=0;j<6;j++){c.fillStyle='#2a2a2a';c.fillRect(i*s,j*s,s,s);for(let r=0;r<3;r++){c.fillStyle=cols[(i*3+j*2+r)%cols.length];c.fillRect(i*s+4+r*6,j*s+4+r*6,s-8-r*12,s-8-r*12)}}},200,240),0,.95,-.26,0,ch);blanket.rotation.x=-.1;cp.push(blanket);
      if(registerSeat)registerSeat(cp,ch,new THREE.Vector3(0,1.12,.05),ch.rotation.y+Math.PI,{title:'The librarian’s armchair',author:'It has taken the shape of one particular person, who is not here, and would like you to know that.',bookIds:SEAT_IDS});
      else for(const p of cp)note(p,'The librarian’s armchair','It has taken the shape of one particular person, who is not here.');
      SNUG_PARTS.push({x:x0+.85,z:z1-.95,w:1.2,d:1.2});
      // On its arm, the Decline and Fall, Volume the Third. The jacket fits a little loosely.
      const jacket=new THREE.Group();jacket.position.set(.5,.88,.12);ch.add(jacket);
      const jb=box(.2,.07,.3,std({color:0x2a3a5a,roughness:.7}),0,0,0,jacket);const jt=plane(.18,.28,drawn((c,W,H)=>{c.fillStyle='#2a3a5a';c.fillRect(0,0,W,H);c.strokeStyle='#c8a860';c.lineWidth=3;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#e0c880';c.textAlign='center';c.font='bold 13px Georgia';
        ['THE HISTORY','OF THE','DECLINE','AND FALL','OF THE','ROMAN','EMPIRE'].forEach((t,i)=>c.fillText(t,W/2,32+i*17));c.font='italic 12px Georgia';c.fillText('Volume the Third',W/2,H-38);c.font='11px Georgia';c.fillText('GIBBON',W/2,H-18)},128,200),0,.036,0,0,jacket);jt.rotation.x=-Math.PI/2;
      for(const p of [jb,jt]){p.userData={type:'librarian-snug-jacket',title:'The Decline and Fall of the Roman Empire, Volume the Third',author:'Gibbon, very improving, and left open at the same page as last week. The jacket is a little loose on it, as if it were wrapped round some other book.',action:'TAKE OFF THE JACKET'};interactables.push(p)}
      snug.jacket=jacket;snug.chair=ch;
      // A footstool with the slippers, a side table with the lamp, the cocoa and the biscuits.
      const tartan=std({map:canvasTexture((c,W,H)=>{c.fillStyle='#3a5a3a';c.fillRect(0,0,W,H);c.fillStyle='rgba(160,40,40,.6)';for(let i=0;i<W;i+=24){c.fillRect(i,0,6,H);c.fillRect(0,i,W,6)}c.fillStyle='rgba(230,200,90,.5)';for(let i=12;i<W;i+=48){c.fillRect(i,0,2,H);c.fillRect(0,i,W,2)}},96,96),roughness:1});
      const fs=[box(.6,.32,.45,tartan,x0+1.15,.16,z1-1.95,g)];for(const dx of [-.12,.12]){const sl=box(.12,.07,.3,std({color:0x7a2a3a,roughness:1}),x0+1.15+dx,.355,z1-1.95,g);sl.rotation.y=dx*.8;fs.push(sl)}
      for(const p of fs)note(p,'Slippers','Tartan slippers, worn through at one toe, on a tartan footstool, which nobody would choose. Somebody chose both.');
      SNUG_PARTS.push({x:x0+1.15,z:z1-1.95,w:.7,d:.55});
      const tbl=new THREE.Group();tbl.position.set(x1-.45,0,z1-2.15);g.add(tbl);
      const tp=[add(new THREE.CylinderGeometry(.3,.3,.04,16),MAT.darkWood,0,.66,0,tbl),add(new THREE.CylinderGeometry(.03,.03,.64,8),MAT.darkWood,0,.32,0,tbl)];
      const shade=add(new THREE.CylinderGeometry(.12,.2,.2,14,1,true),std({color:0xe8b878,emissive:0xe89a48,emissiveIntensity:.9,side:THREE.DoubleSide,roughness:.8}),-.1,1.08,-.08,tbl);
      add(new THREE.CylinderGeometry(.025,.06,.38,8),MAT.brass,-.1,.86,-.08,tbl);
      const fringe=add(new THREE.CylinderGeometry(.205,.205,.05,14,1,true),std({color:0xa87838,side:THREE.DoubleSide,roughness:1}),-.1,.96,-.08,tbl);
      note(shade,'A lamp with a fringed shade','The only lamp in the library with a fringe. It is not in the inventory.');note(fringe,'A lamp with a fringed shade','The only lamp in the library with a fringe. It is not in the inventory.');
      const glow=plane(1.6,1.4,drawn((c,W,H)=>{const r=c.createRadialGradient(W/2,H/2,4,W/2,H/2,W/2);r.addColorStop(0,'rgba(255,190,110,.55)');r.addColorStop(1,'rgba(255,190,110,0)');c.fillStyle=r;c.fillRect(0,0,W,H)},128,128,{transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,emissive:0xffb060,emissiveIntensity:.4}),x1-.02,1.2,z1-2.15,-Math.PI/2,g);
      const cocoa=add(new THREE.CylinderGeometry(.06,.05,.1,12),std({color:0xe8e0d0,roughness:.5}),.12,.73,.06,tbl);note(cocoa,'A cup of cocoa','Still warm, with a skin on it. Whoever was sitting here left in a hurry, or heard footsteps.');
      const tin=add(new THREE.CylinderGeometry(.14,.14,.1,18),std({color:0x23407a,metalness:.3,roughness:.4}),.08,.73,-.14,tbl);
      for(let i=0;i<4;i++){const bisc=add(new THREE.CylinderGeometry(.045,.045,.015,12),std({color:0xd8a860,roughness:1}),.08+Math.cos(i*1.6)*.06,.79+i*.012,-.14+Math.sin(i*1.6)*.06,tbl);note(bisc,'The biscuits','Here they are. The tin on the office tea table holds needles and thread; this one holds the butter biscuits, and fewer than it did.')}
      note(tin,'The biscuits','Here they are. The tin on the office tea table holds needles and thread; this one holds the butter biscuits, and fewer than it did.','OPEN');
      for(const p of tp)note(p,'A small table','Just big enough for a lamp, a cup and a tin, which is all a person needs.');
      SNUG_PARTS.push({x:x1-.45,z:z1-2.15,w:.7,d:.7});
      // The sampler on the back wall.
      const sampler=plane(.9,.7,drawn((c,W,H)=>{c.fillStyle='#efe6cc';c.fillRect(0,0,W,H);c.strokeStyle='#8a2a3a';c.lineWidth=6;c.setLineDash([6,4]);c.strokeRect(14,14,W-28,H-28);c.setLineDash([]);
        c.fillStyle='#3a5a3a';for(let i=0;i<9;i++){c.beginPath();c.arc(40+i*(W-80)/8,40,5,0,7);c.fill()}c.fillStyle='#8a2a3a';c.textAlign='center';c.font='bold 30px Georgia';c.fillText('IF FOUND,',W/2,H*.48);c.fillText('YOU SAW NOTHING.',W/2,H*.68);
        c.fillStyle='#3a5a3a';c.font='italic 16px Georgia';c.fillText('worked by the Librarian',W/2,H-34)},384,300),mx+.4,1.55,z1-.011,Math.PI,g);
      box(.98,.78,.04,MAT.darkWood,mx+.4,1.55,z1+.01,g);
      note(sampler,'A sampler','IF FOUND, YOU SAW NOTHING. Worked in cross-stitch, slowly, over a good many evenings, by the librarian.','READ');
      // A wireless on a shelf, and a hook with a dressing-gown.
      box(.9,.04,.3,MAT.darkWood,x1-.2,1.6,z1-1.2,g).rotation.y=Math.PI/2;
      const wireless=box(.22,.32,.42,MAT.wood,x1-.2,1.78,z1-1.2,g);note(wireless,'A wireless','Turned down very low, and tuned to a serial about a governess and a stranger with a dark past. It has been going on for years.');
      const gown=box(.1,1.25,.42,std({color:0x5a3a6a,roughness:1}),x0+.1,1.3,z1-2.3,g);box(.12,.3,.26,std({color:0x5a3a6a,roughness:1}),x0+.1,2.02,z1-2.3,g);add(new THREE.SphereGeometry(.035,8,6),MAT.brass,x0+.04,2.2,z1-2.3,g);note(gown,'A dressing-gown','Quilted, purple, and on a hook where no visitor could ever be expected to see it.');
    }
    function openSnug(announce=true){
      if(!eastCase||eastCase.open)return;eastCase.open=true;snug.g.visible=true;caseBlock.minX-=SNUG.slide;caseBlock.maxX-=SNUG.slide;
      for(const p of eastCase.lever){p.userData.author='Pulled out, it stays out, at an angle. Nobody has written up the minutes since.';p.userData.action='LOOK'}
      if(eastCase.joke){eastCase.joke.userData.author='It turns out that this was that sort of bookcase after all. The book has not been told.';eastCase.joke.userData.action='READ'}
      eastCase.lever[0].rotation.y=.25;eastCase.lever[1].visible=false;
      const start=performance.now(),from=SNUG.caseX,to=SNUG.caseX-SNUG.slide,slide=()=>{const t=Math.min(1,(performance.now()-start)/(announce?1600:1));eastCase.g.position.x=from+(to-from)*t*t*(3-2*t);if(t<1)requestAnimationFrame(slide)};slide();
      if(ireneFound())unjacket(false);
      if(announce){put(SNUG_KEY,'1');analytics?.track?.('Secret Found',{secret:'office-snug'});playSample?.('doorOpen',.6,.55);
        showNotice('Something behind the Minutes gives with a click. The whole bookcase rolls aside on castors that have been oiled more recently than anything else in the office, and behind it is a low doorway, with a lamp on.',12)}}
    function unjacket(announce=true){
      if(!snug||snug.book)return;snug.jacket.visible=false;
      const book=books.find(b=>b.id===IRENE);if(!book)return;
      const loose=box(.22,.02,.32,std({color:0x2a3a5a,roughness:.7}),.12,.5,.15,snug.chair);loose.rotation.y=.4;note(loose,'A loose jacket','The Decline and Fall, Volume the Third: only the jacket. Gibbon himself is somewhere else entirely.');
      const bm=box(.22,.32,.05,new THREE.MeshStandardMaterial({map:coverTexture(book),roughness:.75}),.5,.9,.1,snug.chair);bm.rotation.set(-1.4,0,0);
      bm.userData={type:'book',book,loaded:true,home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:snug.chair}};interactables.push(bm);snug.book=bm;
      if(!SEAT_IDS.includes(IRENE))SEAT_IDS.push(IRENE);
      if(announce){put(IRENE_KEY,'1');analytics?.track?.('Secret Found',{secret:'office-irene'});playSample?.('pageTurn',.6,1.1);
        showNotice(`The jacket slides off, and Gibbon is not inside it. It is ${book.title}, by ${book.author}, 1897, much read and turned down at a good many pages. The first words are underlined: “${ROS[0]}”. You saw nothing.`,18)}}
    function openCupboard(announce=true){
      if(!cupboard||cupboard.open)return;const c=cupboard;c.open=true;c.interior.visible=true;
      for(const p of c.parts){p.userData.title='STAFF ONLY';p.userData.author='The librarian’s cupboard: dusters, a camp bed, a hot-water bottle, and the dusting rota.';p.userData.action='LOOK'}
      const start=performance.now(),swing=()=>{const t=Math.min(1,(performance.now()-start)/(announce?900:1));for(const d of c.doors)d.hinge.rotation.y=d.side*-1.9*t*(2-t);if(t<1)requestAnimationFrame(swing)};swing();
      const book=books.find(b=>b.id===ENEMIES);
      if(book&&!c.book){const bm=box(.62,.9,.14,new THREE.MeshStandardMaterial({map:coverTexture(book),roughness:.75}),.12,1.97,.05,c.g);bm.rotation.y=Math.PI/2;bm.userData={type:'book',book,loaded:true,home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:c.g}};interactables.push(bm);c.book=bm}
      if(announce){put(CUPBOARD_KEY,'1');analytics?.track?.('Secret Found',{secret:'office-cupboard'});playSample?.('doorOpen',.7,1.2);
        showNotice(`The key turns, and the cupboard opens on the librarian’s other life: dusters, a folded camp bed, a hot-water bottle still faintly warm, and a dusting rota with every day crossed out. On the shelf, much read: ${book?book.title:'The Enemies of Books'}, by William Blades. “${BLADES[1]}”`,18)}}
    function officeInteract(object){
      const type=object?.userData?.type;
      if(type==='librarian-office-coats'){if(hasKey()){showNotice('Only a pencil stub and a bus ticket to nowhere in the pockets now. You have the key.',6)}else{put(KEY_KEY,'1');playSample?.('pageTurn',.5,1.6);showNotice('Seven cardigans, all the same cardigan. In the pocket of the fourth, which must be Thursday’s by the darn at the elbow, a key on a brass tag: STAFF ONLY.',10)}return true}
      if(type==='librarian-office-cupboard'){if(cupboard?.open){showNotice(object.userData.author,8)}else if(hasKey())openCupboard(true);else showNotice('Locked. STAFF ONLY. The keyhole is the shape of a key you do not have.',6);return true}
      if(type==='librarian-snug-lever'){if(eastCase?.open)showNotice(object.userData.author,6);else openSnug(true);return true}
      if(type==='librarian-snug-jacket'){unjacket(true);return true}
      if(type==='librarian-office-typewriter'){const line=RULES[ruleNext++%RULES.length];playSample?.('pageTurn',.35,2.2);showNotice(`The keys clatter, and the typewriter adds a line to CATALOGUING RULES (REVISED): ${line}`,10);return true}
      if(type==='librarian-office-tube'){showNotice(TUBE[tubeNext++%TUBE.length],10);return true}
      if(type==='librarian-office-object'&&/LOST KEYS/.test(object.userData.title)){showNotice(hasKey()?'Keys labelled MOON, BELOW, TOMORROW, and an empty hook for STAFF ONLY. You have that one.':object.userData.author,9);return true}
      return false}
    const inOffice=(x,z)=>x>cx-w/2&&x<cx+w/2&&z>cz-d/2&&z<cz+d/2;
    function inSnug(x,z){return x>SNUG.x0&&x<SNUG.x1&&z>cz+d/2-.6&&z<SNUG.z1}
    function contains(x,z){return inOffice(x,z)||!!eastCase?.open&&inSnug(x,z)}
    function floorAt(x,z){return contains(x,z)?0:null}
    const hits=(list,x,z,r)=>list.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ);
    const snugBlocks=()=>SNUG_PARTS.map(p=>({minX:p.x-p.w/2,maxX:p.x+p.w/2,minZ:p.z-p.d/2,maxZ:p.z+p.d/2}));
    function allowed(x,z){const r=player.radius;
      if(inOffice(x-r,z-r)&&inOffice(x+r,z+r)){const blocked=x>cx-3.9&&x<cx+3.9&&z>cz-2.7&&z<cz+.7;return !blocked&&!hits(blockers,x,z,r)}
      if(!eastCase?.open)return false;
      // Through the doorway (its own wall's thickness), or inside the snug.
      if(x-r>=SNUG.door0&&x+r<=SNUG.door1&&z>cz+d/2-.9&&z<SNUG.z0+.6)return !hits(blockers,x,z,r);
      return x-r>SNUG.x0&&x+r<SNUG.x1&&z-r>SNUG.z0&&z+r<SNUG.z1&&!hits(snugBlocks(),x,z,r)}
    function interact(object){if(officeInteract(object))return true;const type=object?.userData?.type;if(type==='librarian-office-bell'){showNotice('You press the bell. Nothing rings. The card beneath it is sorry, in small letters, and asks you to ring.',6);return true}if(type==='librarian-office-door'){const data=object.userData,go=()=>{build();move(cx,cz+4.8,Math.PI);showNotice('The office smells of dust, cold tea, and rain-damp correspondence. Nothing on the desk appears private enough to be accidental.',8);playSample?.('doorOpen',.85,.96);};if(doorKit&&data.kit)doorKit.pass(data.kit,data,go);else go();return true}if(type==='librarian-office-exit'){move(35, -11.1, Math.PI);showNotice('The east wing is exactly where the office left it.',5);playSample?.('doorOpen',.85,1);return true}if(type==='librarian-office-object'){showNotice(object.userData.author,10);return true}return false}
    return {update:(t,dt)=>tickDoor(dt||.016),contains,inSnug:(x,z)=>!!eastCase?.open&&inSnug(x,z)&&z>cz+d/2,floorAt,allowed,interact,entrance,build,rules:RULES,tube:TUBE,blades:BLADES,ros:ROS,snug:SNUG,openSnug,unjacket,get snugOpen(){return !!eastCase?.open},get cupboardOpen(){return !!cupboard?.open},get built(){return built}};
  };
})();
