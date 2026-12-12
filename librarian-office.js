/* The librarian's working office: a discoverable room, not a menu or catalogue.
   Dressed (12 December 2026, the owner's wish: it was plain) with the librarian's dry humour and one secret. On the
   desk the IN, OUT and SHAKE IT ALL ABOUT trays, rubber stamps, a green lamp and a nameplate; a typewriter that types the
   library's cataloguing rules (`RULES`), a speaking tube that other departments answer (`TUBE`), a board of overdue
   notices, the portraits of past librarians (all in the same cardigan), a biscuit tin of sewing things, Clio's reserved
   chair, a painted window on rain, and a book that explains it does not open the bookcase. The secret: the drawer of
   lost keys says STAFF ONLY is missing; it is in the pocket of one of the seven cardigans on the coat stand, and it opens
   the STAFF ONLY cupboard, where the librarian keeps the dusters, a camp bed and The Enemies of Books (1302), found for
   good (athenaeum-office-key, athenaeum-office-cupboard; ?staffonly opens it). Every word given to Blades (`BLADES`) is
   checked against texts/pg1302.txt by a test. No new lights; traces of the librarian are invented. */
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
  const KEY_KEY='athenaeum-office-key',CUPBOARD_KEY='athenaeum-office-cupboard',ENEMIES=1302;
  window.createLibrarianOffice=function({THREE,scene,MAT,publicStone,publicParquet,player,interactables,books,coverTexture,canvasTexture,showNotice,move,playSample,storage=window.localStorage,search=location.search,analytics=window.libraryAnalytics}){
    const cx=300,cz=-70,w=18,d=16,root=new THREE.Group();root.name='librarian-office';let built=false;
    const brassGlow=new THREE.MeshStandardMaterial({color:0xc39a52,emissive:0x6e4317,emissiveIntensity:.35,metalness:.45,roughness:.46});
    const paper=new THREE.MeshStandardMaterial({color:0xd4c394,roughness:.94}),ink=new THREE.MeshStandardMaterial({color:0x211713,roughness:.86}),frostedGlass=new THREE.MeshStandardMaterial({color:0xb8c2b2,transparent:true,opacity:.46,roughness:.5,metalness:.05});
    const add=(geometry,material,x,y,z,parent=root)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh};
    const box=(bw,bh,bd,material,x,y,z,parent=root)=>add(new THREE.BoxGeometry(bw,bh,bd),material,x,y,z,parent);
    const officeDoorDetails=(parent,x=0,y=0,z=.13)=>{for(const [py,h] of [[1.05,1.32],[-1.05,1.18]]){box(1.72,h,.045,MAT.brass,x,y+py,z,parent);box(1.48,h-.22,.06,py>0?frostedGlass:MAT.wood2,x,y+py,z+.025,parent)}for(const sx of [-.48,0,.48])box(.045,1.08,.04,MAT.brass,x+sx,y+1.05,z+.07,parent);box(.72,.13,.08,MAT.brass,x,y-.15,z+.08,parent);const knob=add(new THREE.SphereGeometry(.11,12,8),MAT.brass,x+.78,y-.42,z+.13,parent);return knob};
    const note=(mesh,title,author,action='EXAMINE')=>{mesh.userData={type:'librarian-office-object',title,author,action};interactables.push(mesh);return mesh};
    const entranceData={type:'librarian-office-door',title:"The Librarian's Office",author:'Appointments are accepted at hours the clock declines to display.',action:'ENTER'};
    const entrance=new THREE.Group();entrance.position.set(35,0,-13.65);entrance.rotation.y=0;scene.add(entrance);
    const entranceDoor=box(2.35,4.2,.22,MAT.darkWood,0,2.1,0,entrance);entranceDoor.userData=entranceData;interactables.push(entranceDoor);
    officeDoorDetails(entrance,0,2.1);
    for(const x of [-1.28,1.28])box(.18,4.5,.3,MAT.brass,x,2.25,0,entrance);box(2.75,.18,.3,MAT.brass,0,4.48,0,entrance);
    const plaqueTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#24170d';c.fillRect(0,0,cw,ch);c.strokeStyle='#c69a50';c.lineWidth=9;c.strokeRect(7,7,cw-14,ch-14);c.fillStyle='#ead39d';c.textAlign='center';c.font='bold 30px Georgia';c.fillText("THE LIBRARIAN'S OFFICE",cw/2,48)},620,72);
    const plaque=add(new THREE.PlaneGeometry(2.5,.3),new THREE.MeshStandardMaterial({map:plaqueTex,roughness:.72}),0,3.22,.13,entrance);plaque.userData=entranceData;interactables.push(plaque);
    const entranceLight=new THREE.PointLight(0xffbd72,10,7,2);entranceLight.position.set(0,3.8,.7);entrance.add(entranceLight);

    function build(){if(built)return;built=true;scene.add(root);
      box(w,.42,d,MAT.wood,cx,-.21,cz);const floorGeometry=new THREE.PlaneGeometry(w-.3,d-.3),floorUV=floorGeometry.attributes.uv;for(let i=0;i<floorUV.count;i++)floorUV.setXY(i,floorUV.getX(i)*(w-.3)/37.8,floorUV.getY(i)*(d-.3)/61.8);const floorOverlay=add(floorGeometry,publicParquet,cx,.006,cz);floorOverlay.rotation.x=-Math.PI/2;box(w,.35,d,MAT.darkWood,cx,6.05,cz);box(w,6,.45,publicStone,cx,3,cz-d/2);box(w,6,.45,publicStone,cx,3,cz+d/2);box(.45,6,d,publicStone,cx-w/2,3,cz);box(.45,6,d,publicStone,cx+w/2,3,cz);box(w-.5,2.1,.12,MAT.wood2,cx,1.05,cz-d/2+.36);box(w-.5,.13,.18,MAT.darkWood,cx,2.06,cz-d/2+.43);
      const rug=add(new THREE.PlaneGeometry(10,7),new THREE.MeshStandardMaterial({color:0x4b2026,roughness:1}),cx,.015,cz);rug.rotation.x=-Math.PI/2;
      box(7,.35,3,MAT.darkWood,cx,1.38,cz-1);for(const dx of [-3,3])for(const dz of [-1.05,1.05])box(.28,1.4,.28,MAT.wood,cx+dx,.7,cz-1+dz);
      note(box(2.15,.08,1.45,paper,cx-1.5,1.61,cz-1),'The appointments ledger','Tomorrow is fully booked in several different handwritings, including yours.','READ');
      note(box(1.65,.07,1.15,paper,cx+1.15,1.62,cz-.7),'An unsent letter','“Dear Conductor, the Moon shipment arrived nine years before we dispatched it. Please adjust the ledger, not the books.”','READ');
      const cup=add(new THREE.CylinderGeometry(.3,.24,.52,16),new THREE.MeshStandardMaterial({color:0x31544d,roughness:.72}),cx+2.6,1.82,cz-1.65);note(cup,'A cup of cold tea','A ring beneath it marks a map location that does not otherwise exist.');
      const mapTex=canvasTexture((c,cw,ch)=>{c.fillStyle='#bfae7c';c.fillRect(0,0,cw,ch);c.strokeStyle='#59452d';c.lineWidth=5;for(let i=0;i<9;i++){c.beginPath();c.moveTo(30+i*65,30);c.bezierCurveTo(120,90+i*8,420,20+i*10,cw-30,ch-30);c.stroke()}c.fillStyle='#6a2020';c.font='bold 30px Georgia';c.fillText('NOT TO SCALE · NOT ENTIRELY HERE',65,ch-35)},760,420);
      const plans=add(new THREE.PlaneGeometry(5.7,3.2),new THREE.MeshStandardMaterial({map:mapTex,roughness:.9}),cx,3.65,cz-d/2+.24);note(plans,'Plans of the library','Several wings are drawn beyond the paper. One pencilled line reaches the Moon.','STUDY');
      const cabinet=box(1.05,4.4,3.4,MAT.darkWood,cx+w/2-1.05,2.2,cz+1.6);for(let row=0;row<5;row++){const drawer=box(2.7,.58,.08,MAT.wood,cx+w/2-1.58,.65+row*.74,cz+1.6);drawer.rotation.y=Math.PI/2;note(drawer,row===2?'The drawer marked LOST KEYS':'A catalogue drawer',row===2?'Inside are keys labelled MOON, BELOW, TOMORROW, and STAFF ONLY. The last is missing.':'The cards describe rooms by the books they are still waiting for.','OPEN')}
      const clockFace=add(new THREE.CircleGeometry(.82,24),paper,cx-w/2+.24,3.75,cz-1);clockFace.rotation.y=Math.PI/2;note(clockFace,'The office clock','It has stopped at thirteen minutes past midnight, but the second hand still listens.');
      for(const side of [-1,1]){box(4.4,4.5,.55,MAT.darkWood,cx+side*5.6,2.25,cz+d/2-.6);for(let row=0;row<4;row++)box(4.2,.1,.7,MAT.brass,cx+side*5.6,.55+row*1.05,cz+d/2-.7)}
      const officeBooks=[1497,3207,5740,103,164,19103].map(id=>books.find(book=>book.id===id)).filter(Boolean);officeBooks.forEach((book,i)=>{const x=cx-6.8+(i%3)*1.2,z=cz+d/2-.95-(i>2?1.15:0),bm=box(.72,1,.14,new THREE.MeshStandardMaterial({map:coverTexture(book),roughness:.75}),x,.95+(i>2?1.1:0),z);bm.userData={type:'book',book,loaded:true,home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:root}};interactables.push(bm)});
      const returnData={type:'librarian-office-exit',title:'Return to the east wing',author:'The office door remembers which side of the wall you entered from.',action:'RETURN'};
      const exit=box(2.4,3.9,.2,MAT.darkWood,cx,1.95,cz+d/2-.28);exit.userData=returnData;interactables.push(exit);officeDoorDetails(root,cx,1.95,cz+d/2-.15);for(const ex of [cx-1.34,cx+1.34])box(.18,4.2,.28,MAT.brass,ex,2.1,cz+d/2-.18);box(2.85,.18,.28,MAT.brass,cx,4.18,cz+d/2-.18);
      const lamp=new THREE.PointLight(0xffc982,19,18,2);lamp.position.set(cx,4.3,cz);root.add(lamp);box(.35,.55,.35,brassGlow,cx,3.95,cz);
      dress();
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
      const joke=box(.12,.86,.6,std({color:0x6a1a14,roughness:.6}),cx+4.2,.98+1.05,z1-.75);
      note(joke,'How to Open This Bookcase','You pull it. Nothing happens. Inside, forty pages explain, kindly, that this is not that sort of bookcase. The last page adds: try the pockets.','PULL');
      for(const side of [-1,1])block(cx+side*5.6,z1-.6,4.4,.7);
      block(x1-1.05,cz+1.6,1.2,3.5);// the catalogue cabinet
    }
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
      if(type==='librarian-office-typewriter'){const line=RULES[ruleNext++%RULES.length];playSample?.('pageTurn',.35,2.2);showNotice(`The keys clatter, and the typewriter adds a line to CATALOGUING RULES (REVISED): ${line}`,10);return true}
      if(type==='librarian-office-tube'){showNotice(TUBE[tubeNext++%TUBE.length],10);return true}
      if(type==='librarian-office-object'&&/LOST KEYS/.test(object.userData.title)){showNotice(hasKey()?'Keys labelled MOON, BELOW, TOMORROW, and an empty hook for STAFF ONLY. You have that one.':object.userData.author,9);return true}
      return false}
    function contains(x,z){return x>cx-w/2&&x<cx+w/2&&z>cz-d/2&&z<cz+d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){const r=player.radius;if(!contains(x-r,z-r)||!contains(x+r,z+r))return false;const blocked=x>cx-3.9&&x<cx+3.9&&z>cz-2.7&&z<cz+.7;return !blocked&&!blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}
    function interact(object){if(officeInteract(object))return true;const type=object?.userData?.type;if(type==='librarian-office-door'){build();move(cx,cz+4.8,Math.PI);showNotice('The office smells of dust, cold tea, and rain-damp correspondence. Nothing on the desk appears private enough to be accidental.',8);playSample?.('doorOpen',.85,.96);return true}if(type==='librarian-office-exit'){move(35, -11.1, Math.PI);showNotice('The east wing is exactly where the office left it.',5);playSample?.('doorOpen',.85,1);return true}if(type==='librarian-office-object'){showNotice(object.userData.author,10);return true}return false}
    return {contains,floorAt,allowed,interact,entrance,build,rules:RULES,tube:TUBE,blades:BLADES,get cupboardOpen(){return !!cupboard?.open},get built(){return built}};
  };
})();
