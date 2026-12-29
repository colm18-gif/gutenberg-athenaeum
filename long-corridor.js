// The Long Corridor: a panelled corridor behind a glass door (corridor-entrance.js dresses it) in the Grand Hall's east wall (x 18.72, z -24.25, between the
// Night Conservatory's stained-glass door and The Long Road East), with Miss Havisham's stopped clock hung over the door.
// The hall's own walls are full, so rooms that come after it open off this corridor instead: its bays are hung with doors
// as rooms are built (and its east wall's third bay with Boullée's drawing, the way into boullee-library.js; Emily Dickinson's door, dickinson-room.js, in the west wall's fourth bay; the Indian room's, india-room.js, in its fifth; the Library of Celsus's, celsus-room.js, in the east wall's fifth; Scrooge's chambers', scrooge-room.js, in the east wall's second; and the shelf of ships in bottles, ships-in-bottles.js, in the east wall's fourth, each bottle opening on an island). The first is the Gastronomic Athenaeum's (food-history-wing.js, handed `corridor`), whose door stood
// squeezed between the Horologist's and the Kipling case on the west wall until 14 November 2026. The empty bays are works in
// progress (scaffolding, dust sheets, laths: buildWorks), not doors that open on nothing. Like the other rooms behind doors it is built as the reader comes near and
// freed ~25 s after they leave; the hall side of its door stays. Two lamps of its own, marked freed with the room.
(function(){
  'use strict';
  // The rooms' doors on this side are painted in their rooms' colours (library-doors.js's readingRoom reads this map).
  window.LIBRARY_DOOR_COLOURS=Object.assign(window.LIBRARY_DOOR_COLOURS||{},{
    'THE GASTRONOMIC\nATHENAEUM':0x260a08,'SCROOGE’S\nCHAMBERS':0x121110,'THE\nAMERICAS':0x101c34,'EMILY DICKINSON':0x9a968a,
    'THE INDIAN ROOM':0x603208,'THE LIBRARY\nOF CELSUS':0x2e2a1c,'BRITAIN &\nIRELAND':0x3c0906,'THE PICTURE PALACE':0x34050a,'THE DINOSAUR GALLERY':0x14211d
  });
  window.createLongCorridor=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,showNotice,playSample,move,analytics,doorKit=null,plan=null,openPlan=null,refit=null,known=()=>false,showCard=null,loadTexture=null,reducedMotion=()=>false}=options;
    const DOOR={x:18.72,z:-24.25,yaw:-Math.PI/2};
    const ROOM={cx:1700,cz:0,w:5,d:24,h:5.2};
    // Six bays a side, four metres each, between pilasters; bay 0 is by the door from the hall, bay 5 at the far (north) end.
    const BAY=4,BAYS=6,bayZ=k=>ROOM.cz+ROOM.d/2-BAY/2-k*BAY;
    // The Gastronomic Athenaeum's door: in the west wall's second bay, ahead and to the left of a reader coming in.
    const WALL=.3,FOOD_DOOR={x:ROOM.cx-ROOM.w/2+WALL/2+.02,z:bayZ(1),yaw:Math.PI/2,bay:1,side:'west'};
    // Emily Dickinson's room (dickinson-room.js): the west wall's fourth bay.
    const DICKINSON_DOOR={x:ROOM.cx-ROOM.w/2+WALL/2+.02,z:bayZ(3),yaw:Math.PI/2,bay:3,side:'west'};
    // The east wall's third bay is kept for a picture: Boullée's drawing of the library that was never built.
    const PICTURE_BAY={side:'east',bay:2};
    // The Library of Celsus (celsus-room.js): the east wall's fifth bay, opposite nothing in particular.
    const CELSUS_DOOR={x:ROOM.cx+ROOM.w/2-WALL/2-.02,z:bayZ(4),yaw:-Math.PI/2,bay:4,side:'east'};
    // Scrooge's chambers (scrooge-room.js): the east wall's second bay, opposite the Gastronomic Athenaeum.
    // Put away since 29 December 2026 (the owner's wish): with scrooge-room.js not loaded, the bay is bare stone.
    const scrooge=!!window.createScroogeRoom,SCROOGE_DOOR={x:ROOM.cx+ROOM.w/2-WALL/2-.02,z:bayZ(1),yaw:-Math.PI/2,bay:1,side:'east'};
    // The east wall's fourth bay holds the shelf of ships in bottles (ships-in-bottles.js), between Boullée's drawing and Celsus.
    const BOTTLE_BAY={side:'east',bay:3};
    // The Indian room (india-room.js): the west wall's fifth bay.
    const INDIA_DOOR={x:ROOM.cx-ROOM.w/2+WALL/2+.02,z:bayZ(4),yaw:Math.PI/2,bay:4,side:'west'};
    // The Picture Palace (cinema-room.js, 19 December 2026): the west wall's sixth bay, the corridor's last works site.
    const CINEMA_DOOR={x:ROOM.cx-ROOM.w/2+WALL/2+.02,z:bayZ(5),yaw:Math.PI/2,bay:5,side:'west'};
    // The quarters' doors (passages.js): Britain and Ireland in the east wall's sixth bay, at the far end; the Americas in
    // the west wall's third, beside Emily Dickinson's door. Each opens on a hall with a door into each of its rooms.
    const BRITAIN_DOOR={x:ROOM.cx+ROOM.w/2-WALL/2-.02,z:bayZ(5),yaw:-Math.PI/2,bay:5,side:'east'};
    const AMERICAS_DOOR={x:ROOM.cx-ROOM.w/2+WALL/2+.02,z:bayZ(2),yaw:Math.PI/2,bay:2,side:'west'};
    // The quarters' names, a gilt board over each bay that belongs to one: two quarters have halls (above), and two are
    // gathered here in the corridor already (Boullée's drawing and Celsus's door; the shelf of ships in bottles).
    const QUARTER_SIGNS=[
      {side:'east',bay:5,name:'BRITAIN & IRELAND',text:'The quarter of Britain and Ireland: through this door, a hall with doors to the Irish Room, the Burns Room and the Austen Room, and at its end the Waterford room.'},
      {side:'west',bay:2,name:'THE AMERICAS',text:'The quarter of the Americas: through this door, a hall with doors to Emily Dickinson’s room, Walden Pond, the Canadian Room and the Poe Room.'},
      {side:'west',bay:3,name:'THE AMERICAS',text:'Emily Dickinson’s room belongs to the quarter of the Americas, whose hall is through the door beside it.'},
      {side:'east',bay:2,name:'OLD LIBRARIES',text:'The quarter of old libraries: Boullée’s drawing of the library he designed for the King in 1785 and never built, two bays along the Library of Celsus at Ephesus, and at the far end, through the carved screen beyond the arch, the House of Wisdom at Baghdad. The Restricted Catalogue, in the east wing, is the third.'},
      {side:'east',bay:4,name:'OLD LIBRARIES',text:'The quarter of old libraries: the Library of Celsus at Ephesus; at the far end, through the carved screen beyond the arch, the House of Wisdom at Baghdad; two bays back, Boullée’s library that was never built. The Restricted Catalogue, in the east wing, is the third.'},
      {side:'east',bay:3,name:'ISLANDS & SEAS',text:'The quarter of islands and seas: each bottle on this shelf sails for a small island. The library’s other islands and seas keep their own ways in: Crusoe’s island by the boat from the Boathouse, Captain Nemo’s salon through the model Nautilus in the Extraordinary Voyages, the Antipodes through the great globe in the Grand Hall, and the polar hut by ship from the New Zealand Room.'}
    ];
    // The plan of the library, lit, on the west wall's first bay, ahead and to the left of a reader coming in: every room
    // the reader has found named, and a blank for each one still to find (game.js hands over the journal's register as
    // `plan`; looking at it opens the journal's map, `openPlan`). Drawn on paper, lit by a brass picture light; no lamp.
    const PLAN_BAY={side:'west',bay:0};
    // The north branch (28 November 2026): at the far end an arch opens on a cross corridor running east and west, with
    // ten more bays for rooms still to come (plain panelling until a room is ready for one), a painted window at each end
    // and a lamp of its own. The corridor's own far window moved to the branch's west end.
    const BRANCH={cx:ROOM.cx,cz:ROOM.cz-ROOM.d/2-2.5,w:24,d:5,h:ROOM.h},ARCH={w:3,h:3.8};
    const branchBays=side=>side==='north'?[0,1,2,3,4,5].map(k=>BRANCH.cx-BRANCH.w/2+2+k*4):[-10,-6,6,10].map(dx=>BRANCH.cx+dx);
    // The Basque Room (basque-room.js, 5 December 2026), the branch's first room: the fifth bay of its north wall, where a
    // dust sheet hung. Its door faces south into the branch.
    // The Dinosaur Gallery (dinosaur-room.js, 24 December 2026): the north wall's sixth bay, where the second dust sheet hung.
    const DINOSAUR_DOOR={x:branchBays('north')[5],z:BRANCH.cz-BRANCH.d/2+WALL/2+.02,yaw:0,bay:5,side:'north'};
    // The Fighting School (combat-room.js, 25 December 2026): the south wall's second bay, on the left past the arch.
    const COMBAT_DOOR={x:branchBays('south')[1],z:BRANCH.cz+BRANCH.d/2-WALL/2-.02,yaw:Math.PI,bay:1,side:'south'};
    // The Alchemist's Laboratory (alchemist-room.js, 25 December 2026): the south wall's third bay, on the right past the arch.
    const ALCHEMIST_DOOR={x:branchBays('south')[2],z:BRANCH.cz+BRANCH.d/2-WALL/2-.02,yaw:Math.PI,bay:2,side:'south'};
    const COMBAT_POST={x:BRANCH.cx-1.75,z:BRANCH.cz+1.05};// the suit of armour that points to it, just inside the arch
    const BASQUE_DOOR={x:branchBays('north')[4],z:BRANCH.cz-BRANCH.d/2+WALL/2+.02,yaw:0,bay:4,side:'north'};
    // The House of Wisdom's carved screen (house-of-wisdom.js, 6 December 2026): straight ahead through the arch, on the
    // north wall between the third and fourth bays, where the clerk of works' easel stood. The bays either side are left
    // as plain wall behind its tiles, and the pilaster between them is gone.
    const WISDOM_SCREEN={x:BRANCH.cx,z:BRANCH.cz-BRANCH.d/2+WALL/2+.02,yaw:0,side:'north',bays:[2,3]};
    const behindScreen=x=>Math.abs(x-WISDOM_SCREEN.x)<3;
    const PRELOAD=7,KEEP=25;
    const LAMP=14;// it was 5, over brown plaster: too dark to see the doors by
    const LOOK={style:'walnut',width:1.9,height:3.1};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    let root=null,time=0,lastNeeded=-1e9,entrance=null;
    const owned=[],ours=[],lights=[];
    const own=thing=>{owned.push(thing);return thing};
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    // The door in the hall stays when the corridor is freed, so its parts are not among the corridor's own.
    function markDoor(object,data){object.userData=data;interactables.push(object);return object}

    // ---------- the door, in the Grand Hall's east wall ----------
    function buildDoor(){
      const g=new THREE.Group();g.name='long-corridor-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const data={type:'corridor-door',title:'The Long Corridor',author:'Fourteen ways on from one door: a Roman kitchen, a cinema, an alchemist at work, dinosaurs, Baghdad by lamplight, a library nobody built, and eight islands in bottles. Look round the frame, or go in and see.',action:'ENTER'};
      const kit=doorKit?.hang(g,{data,mark:markDoor,...LOOK,color:window.LIBRARY_DOOR_COLOURS?.['THE LONG\nCORRIDOR']??null,plain:true,fanlight:false,pediment:false,cornice:false});
      if(!kit)markDoor(add(new THREE.BoxGeometry(1.9,3.1,.14),MAT.darkWood,0,1.55,.08,g),data);
      // The glass in the leaf and the cabinet of curiosities round it (corridor-entrance.js).
      entrance=window.createCorridorEntrance?.({THREE,group:g,kit,data,mark:markDoor,MAT,canvasTexture,known,player,door:DOOR,loadTexture,reducedMotion,drawAfterPortal:doorKit?.drawAfterPortal})||null;
    }
    // The corridor's side of each curiosity: where to stand to face the thing it stands for.
    const WAYS={food:FOOD_DOOR,americas:AMERICAS_DOOR,dickinson:DICKINSON_DOOR,india:INDIA_DOOR,cinema:CINEMA_DOOR,scrooge:SCROOGE_DOOR,celsus:CELSUS_DOOR,britain:BRITAIN_DOOR,
      boullee:{x:CELSUS_DOOR.x,z:bayZ(PICTURE_BAY.bay),yaw:-Math.PI/2},bottles:{x:CELSUS_DOOR.x,z:bayZ(BOTTLE_BAY.bay),yaw:-Math.PI/2},
      combat:COMBAT_DOOR,wisdom:WISDOM_SCREEN,alchemist:ALCHEMIST_DOOR,basque:BASQUE_DOOR,dinosaur:DINOSAUR_DOOR};
    function goBefore(key){const w=WAYS[key];if(!w)return;const at=standBefore(w,2.4);redrawPlan();move(at.x,at.z,w.yaw);playSample?.('doorOpen',.8,.95);analytics?.track('Room Explored',{room:'long-corridor'})}

    // ---------- the corridor ----------
    // The runner, in the hall's inky blue (25 December 2026: it was maroon): a border of small flowers between two lines,
    // and lozenges down the field, in the dull ochre, madder and bone of an old rug.
    const drawRunner=(c,W,H)=>{c.fillStyle='#142439';c.fillRect(0,0,W,H);c.fillStyle='#1b2f4a';c.fillRect(W*.16,W*.16,W*.68,H-W*.32);
      c.strokeStyle='#8d7c4e';c.lineWidth=W*.014;c.strokeRect(W*.04,W*.04,W*.92,H-W*.08);c.strokeRect(W*.16,W*.16,W*.68,H-W*.32);
      const flower=(x,y,t)=>{c.fillStyle='#5f3a31';for(let i=0;i<4;i++){c.beginPath();c.arc(x+Math.cos(i*Math.PI/2)*t,y+Math.sin(i*Math.PI/2)*t,t*.72,0,7);c.fill()}c.fillStyle='#aa9c7c';c.beginPath();c.arc(x,y,t*.6,0,7);c.fill()};
      const n=Math.round(H/(W*.2));for(let i=0;i<=n;i++){const y=W*.1+(H-W*.2)*i/n;for(const x of [W*.1,W*.9])flower(x,y,W*.02)}for(const x of [.3,.5,.7])for(const y of [W*.1,H-W*.1])flower(W*x,y,W*.02);
      const k=Math.round((H-W*.5)/(W*.62)),step=(H-W*.5)/k,lozenge=(y,a,colour,line)=>{c.beginPath();c.moveTo(W/2,y-step*a);c.lineTo(W/2+W*.3*a*2,y);c.lineTo(W/2,y+step*a);c.lineTo(W/2-W*.3*a*2,y);c.closePath();c.fillStyle=colour;c.fill();if(line){c.strokeStyle=line;c.lineWidth=W*.01;c.stroke()}};
      for(let i=0;i<k;i++){const y=W*.25+step*(i+.5);lozenge(y,.44,'#101d30','#8d7c4e');lozenge(y,.28,'#54332d','#aa9c7c');flower(W/2,y,W*.035);for(const s of [-1,1])flower(W/2+s*W*.27,y+step/2,W*.018)}};
    function buildRoom(){
      root=new THREE.Group();root.name='long-corridor';
      const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      // `plaster` is only a mark for the walls, which `refit` finds by it and gives the library's sandstone; the fields of the
      // empty bays' panels are painted (`field`), so they still merge with the rest.
      const plaster=own(new THREE.MeshStandardMaterial({color:0xb3ab96,roughness:.95})),field=own(new THREE.MeshStandardMaterial({color:0xaeb4a4,roughness:.9})),panel=MAT.darkWood||own(new THREE.MeshStandardMaterial({color:0x3a2416,roughness:.7}));
      const ceiling=own(new THREE.MeshStandardMaterial({color:0x4a3a2c,roughness:1})),brass=MAT.brass;
      // Floor, ceiling and the four walls, with a walnut wainscot to the dado rail.
      box(w,.2,d,MAT.wood,cx,-.1,cz,root);box(w,.2,d,ceiling,cx,h+.1,cz,root);
      box(WALL,h,d,plaster,x0,h/2,cz,root);box(WALL,h,d,plaster,x1,h/2,cz,root);box(w,h,WALL,plaster,cx,h/2,z1,root);
      // The wainscot, rail and skirting stop at each door (run across the doorways, they showed through round the leaves).
      const doorsOn=side=>[FOOD_DOOR,AMERICAS_DOOR,DICKINSON_DOOR,INDIA_DOOR,CINEMA_DOOR,...(scrooge?[SCROOGE_DOOR]:[]),CELSUS_DOOR,BRITAIN_DOOR].filter(o=>o.side===side).map(o=>o.z).sort((p,q)=>p-q);
      for(const [x,s,side] of [[x0,1,'west'],[x1,-1,'east']]){let from=z0;for(const z of [...doorsOn(side),null]){const to=z==null?z1:z-1;if(to-from>.01){const len=to-from,mid=(from+to)/2;
        box(.06,1.1,len,panel,x+s*.17,.55,mid,root);box(.1,.08,len,panel,x+s*.19,1.12,mid,root);box(.08,.18,len,panel,x+s*.19,.09,mid,root)}if(z!=null)from=z+1}}
      box(w,1.1,.06,panel,cx,.55,z1-.17,root);
      // A cornice, pilasters between the bays and beams across the ceiling over them.
      for(const [x,s] of [[x0,1],[x1,-1]])box(.22,.24,d,panel,x+s*.22,h-.12,cz,root);
      for(let k=0;k<=BAYS;k++){const z=z1-k*BAY;for(const [x,s] of [[x0,1],[x1,-1]]){box(.14,h,.42,panel,x+s*.22,h/2,z,root);box(.24,.3,.52,panel,x+s*.26,.15,z,root)}
        box(w,.27,.3,panel,cx,h-.135,z+(k===0?-.2:k===BAYS?.2:0),root)}// a little deeper than the cornice, so their undersides are not one plane (they flickered)
      // The empty bays: a raised panel each, waiting for a door, and a brass sconce (no light of its own) on every pilaster.
      const glow=own(new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:0xffb35c,emissiveIntensity:1.2,roughness:.4}));
      for(let k=0;k<BAYS;k++)for(const [x,s,side] of [[x0,1,'west'],[x1,-1,'east']]){
        if(side===FOOD_DOOR.side&&k===FOOD_DOOR.bay)continue;if(k===0&&side==='east')continue;// the east bay by the door has the corridor's card
        if(side===DICKINSON_DOOR.side&&k===DICKINSON_DOOR.bay)continue;
        if(side===INDIA_DOOR.side&&k===INDIA_DOOR.bay)continue;
        if(side===CINEMA_DOOR.side&&k===CINEMA_DOOR.bay)continue;
        if(side===PICTURE_BAY.side&&k===PICTURE_BAY.bay)continue;// Boullée's drawing hangs there (boullee-library.js)
        if(side===CELSUS_DOOR.side&&k===CELSUS_DOOR.bay)continue;
        if(side===SCROOGE_DOOR.side&&k===SCROOGE_DOOR.bay)continue;// bare stone while the room is put away: a pale panel here looked like an empty canvas
        if(side===BOTTLE_BAY.side&&k===BOTTLE_BAY.bay)continue;// the ships in bottles' shelf is there
        if(side===BRITAIN_DOOR.side&&k===BRITAIN_DOOR.bay||side===AMERICAS_DOOR.side&&k===AMERICAS_DOOR.bay)continue;// the quarters' doors (passages.js)
        if(side===PLAN_BAY.side&&k===PLAN_BAY.bay)continue;// the plan of the library
        const z=bayZ(k);box(.05,2.2,2.6,panel,x+s*.18,2.5,z,root);box(.03,2,2.4,field,x+s*.2,2.5,z,root)}
      for(let k=1;k<BAYS;k++){const z=z1-k*BAY;for(const [x,s] of [[x0,1],[x1,-1]]){box(.08,.08,.22,brass,x+s*.33,2.75,z,root);add(own(new THREE.SphereGeometry(.09,10,8)),glow,x+s*.46,2.85,z,root)}}
      // The quarters' boards, gilt on walnut, above the bays that belong to them.
      const signGeo=own(new THREE.PlaneGeometry(1.9,.34)),signBoard=own(new THREE.BoxGeometry(.06,.44,2.04)),signMats=new Map();
      for(const q of QUARTER_SIGNS){
        if(!signMats.has(q.name))signMats.set(q.name,own(new THREE.MeshStandardMaterial({roughness:.5,emissive:0x2a1a0c,emissiveIntensity:.5,map:own(canvasTexture((c,W,H)=>{c.fillStyle='#24170d';c.fillRect(0,0,W,H);
          c.strokeStyle='#c9a24a';c.lineWidth=5;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#e6c675';c.textAlign='center';c.textBaseline='middle';let size=40;c.font=`bold ${size}px Georgia`;
          while(c.measureText(q.name).width>W-40&&size>18){size-=2;c.font=`bold ${size}px Georgia`}c.fillText(q.name,W/2,H/2+2)},512,92))})));
        const [x,s]=q.side==='west'?[x0,1]:[x1,-1],z=bayZ(q.bay),y=4.55,data={type:'corridor-card',title:q.name.replace('&','and').toLowerCase().replace(/(^|\s)\S/g,m=>m.toUpperCase()),author:q.text,action:'READ'};
        add(signBoard,panel,x+s*.2,y,z,root);const face=add(signGeo,signMats.get(q.name),x+s*.25,y,z,root);face.rotation.y=s*Math.PI/2;mark(face,data)}
      // A long runner down the middle of the floor.
      const runner=own(canvasTexture(window.ATHENAEUM_PERIOD?window.ATHENAEUM_PERIOD.print(drawRunner,{how:.35}):drawRunner,256,2048));
      add(own(new THREE.PlaneGeometry(1.8,d-1.6)),own(new THREE.MeshStandardMaterial({map:runner,roughness:.95})),cx,.005,cz,root).rotation.x=-Math.PI/2;
      buildBranch(plaster,panel,ceiling,brass,glow,field);
      buildWorks(x0);
      buildPlan(x0,panel,brass);
      dressDoors(panel,brass);
      // The card by the door, on the east wall's first bay.
      const card=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe4cc';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 34px Georgia';c.fillText('THE LONG CORRIDOR',W/2,62);c.font='italic 22px Georgia';
        ['Doors on both sides, a drawing to step into','and a shelf of ships. Then through the arch:','left to the fighting school, right to the','dinosaurs, and straight on to Baghdad.'].forEach((l,i)=>c.fillText(l,W/2,112+i*34))},512,280));
      const cardData={type:'corridor-card',title:'The Long Corridor',author:'The Grand Hall’s walls are full, so the library goes on here. On the left: food, the Americas, Emily Dickinson, India and the pictures. On the right: a library nobody built, ships in bottles, Ephesus, and Britain and Ireland. Through the arch at the end: left for the fighting school, right for the alchemist, the Basque kitchen and the dinosaurs, straight on for Baghdad.',action:'READ'};
      const cardMesh=add(own(new THREE.PlaneGeometry(1.1,.6)),own(new THREE.MeshStandardMaterial({map:card,roughness:.85})),x1-.18,1.7,bayZ(0),root);cardMesh.rotation.y=-Math.PI/2;mark(cardMesh,cardData);
      box(.05,.7,1.2,brass,x1-.16,1.7,bayZ(0),root);
      // Two lamps, a third and two thirds of the way along.
      for(const z of [cz+d/4,cz-d/4]){const l=new THREE.PointLight(0xffe6cc,LAMP,18,2);l.position.set(cx,h-.7,z);root.add(l);lights.push(l);
        add(own(new THREE.CylinderGeometry(.02,.02,.5,6)),brass,cx,h-.25,z,root);add(own(new THREE.SphereGeometry(.16,12,10)),glow,cx,h-.6,z,root)}
      // The way back to the hall, in the south wall.
      const exit={type:'corridor-exit',title:'The Grand Hall',author:'Back through the glass door into the hall.',action:'RETURN'};
      if(!doorKit?.hang(root,{data:exit,mark,x:cx,z:z1-WALL/2-.02,yaw:Math.PI,label:'THE GRAND HALL',...LOOK}))mark(box(1.9,3.1,.16,panel,cx,1.55,z1-.2,root),exit);
      // Lighter (25 December 2026, the owner's wish: it was all dark brown): the hall's walnut floor and lighter woods, pale
      // stone walls and an ivory ceiling (room-refit.js). Before merging, which leaves the walls out.
      for(const size of [[w,d],[BRANCH.w,BRANCH.d]])refit?.(root,'corridor',{size,walls:[plaster]});
      root.traverse(m=>{if(m.isMesh&&m.userData.refitted)own(m.geometry)});
      mergeStatic();scene.add(root);
    }


    // ---------- the works ----------
    // The bays still waiting for a room are being got ready (29 November 2026, the owner's wish: show the corridor is still
    // being built). Timber scaffolding against the walls, bays stripped back to their laths, dust sheets, ladders,
    // trestles and the builders' things, a notice from the clerk of works, and lanterns with no light of their own. All of
    // it stands against the walls (`WORKS`, solid to the reader), so the way along the branch and through the arch is
    // as clear as it was. Still no doors: a bay gets one when its room is ready.
    const WORKS=[],LIFTS=[1.9,3.8];
    const works=(x,z,w,d)=>WORKS.push({x,z,w,d});
    function buildWorks(mainX0){
      WORKS.length=0;
      const {cx,cz,w,d}=BRANCH,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      const timber=own(new THREE.MeshStandardMaterial({color:0x4f3e2c,roughness:.95})),board=own(new THREE.MeshStandardMaterial({color:0x5f4a33,roughness:.95}));
      const sheet=own(new THREE.MeshStandardMaterial({color:0x8f877a,roughness:1,side:THREE.DoubleSide})),rope=own(new THREE.MeshStandardMaterial({color:0x8a7650,roughness:1}));
      const tin=own(new THREE.MeshStandardMaterial({color:0x6d6a62,roughness:.6,metalness:.4})),brick=own(new THREE.MeshStandardMaterial({color:0x8e4a33,roughness:.95}));
      const lath=own(canvasTexture((c,W,H)=>{c.fillStyle='#21180f';c.fillRect(0,0,W,H);for(let y=4;y<H;y+=14){c.fillStyle=y%28?'#5a4430':'#4e3a28';c.fillRect(0,y,W,9)}
        // Keys of old plaster squeezed through the gaps, and the first coat still on along the bottom.
        for(let i=0;i<120;i++){c.fillStyle='rgba(150,140,122,.75)';c.fillRect((i*53)%W,4+((i*37)%18)*14+9,5+(i%4)*3,4)}
        c.fillStyle='#7d7465';c.beginPath();c.moveTo(0,H*.8);for(let x=0;x<=W;x+=8)c.lineTo(x,H*.8+((x*7)%11)-5);c.lineTo(W,H);c.lineTo(0,H);c.fill()},256,256));
      const stripped=own(new THREE.MeshStandardMaterial({map:lath,roughness:.95}));
      // Unit pieces, scaled: a pole (a timber standard or ledger) and a box (boards, trestles, everything square).
      const POLE=own(new THREE.CylinderGeometry(.05,.05,1,8)),poles=[],boxes=[];
      const pole=(x,y,z,len,axis)=>poles.push({x,y,z,len,axis}),plank=(x,y,z,sx,sy,sz)=>boxes.push({x,y,z,sx,sy,sz});
      // A run of scaffolding against a wall: standards in two rows, ledgers along each lift, putlogs into the wall,
      // boards on each lift, a brace, and rope lashings where the poles cross.
      const lashes=[];
      function scaffold(xa,xb,wallZ,dir,lifts=LIFTS){
        const near=wallZ+dir*.3,far=wallZ+dir*1.15,top=lifts.at(-1)+1.1,n=Math.max(2,Math.round((xb-xa)/2.2)+1);
        for(let i=0;i<n;i++){const x=xa+(xb-xa)*i/(n-1);for(const z of [near,far])pole(x,top/2,z,top,'y');for(const y of lifts){pole(x,y-.06,(near+far)/2,far-near+.3,'z');lashes.push([x,y,near],[x,y,far])}}
        for(const y of lifts){for(const z of [near,far])pole((xa+xb)/2,y,z,xb-xa+.3,'x');plank((xa+xb)/2,y+.08,(near+far)/2,xb-xa+.2,.05,.86);pole((xa+xb)/2,y+.95,far,xb-xa,'x')}
        // A diagonal brace on the face.
        const len=Math.hypot(xb-xa,top-.4);braces.push({x:(xa+xb)/2,y:top/2,z:far+dir*.06,len,angle:Math.atan2(top-.4,xb-xa)});
        works((xa+xb)/2,(wallZ+far+dir*.2)/2,xb-xa+.4,Math.abs(far-wallZ)+.3);
      }
      const braces=[];
      // The north wall, its second and third bays (x 1692–1700), up two lifts; the south wall's west bay, one lift.
      scaffold(x0+3.2,x0+7.4,z0,1);// it ran to x0+11 until the House of Wisdom's screen took the middle of the wall
      scaffold(x0+.6,x0+3.6,z1,-1,[1.9]);
      // Stripped bays: laths showing through, behind the scaffolding. (The main corridor's last empty bay, the west sixth,
      // had steps and a sheet until the Picture Palace took it.)
      for(const x of [x0+6])add(own(new THREE.PlaneGeometry(2.4,2)),stripped,x,2.5,z0+.23,root);
      add(own(new THREE.PlaneGeometry(2.4,2)),stripped,x0+2,2.5,z1-.23,root).rotation.y=Math.PI;
      // A dust sheet hung over a bay further east, slack and creased.
      const drape=(x,z,yaw)=>{const g=own(new THREE.PlaneGeometry(2.7,3.4,14,10)),pos=g.attributes.position;for(let i=0;i<pos.count;i++){const px=pos.getX(i),py=pos.getY(i);pos.setZ(i,Math.sin(px*4.1+py*.7)*.05+Math.max(0,-py-1)*.12)}g.computeVertexNormals();
        const m=add(g,sheet,x,2.2,z,root);m.rotation.y=yaw;return m};
      drape(x1-2,z1-.3,Math.PI);// the bays at x0+18 and x0+22 are the Basque Room's and the Dinosaur Gallery's doors
      // A ladder up to the first lift.
      {const x=x0+8.1,z=z0+1.25,tilt=.28;for(const dx of [-.22,.22]){const r=add(POLE,timber,x+dx,1.15,z,root);r.scale.set(.9,2.4,.9);r.rotation.x=-tilt}
        for(let i=0;i<8;i++){const y=.25+i*.27;plank(x,y,z+Math.sin(tilt)*(1.15-y)+.02,.46,.035,.04)}works(x,z+.2,.7,.6)}
      // At the east end: a heap of bricks, a tub of lime, a bucket. (The trestles went when the Alchemist's Laboratory took the bay.)
      for(let i=0;i<14;i++)boxes.push({x:x1-.9+(i%4)*.24-(Math.floor(i/4)%2)*.12,y:.04+Math.floor(i/4)*.075,z:z1-.9,sx:.22,sy:.07,sz:.11,mat:'brick'});
      works(COMBAT_POST.x,COMBAT_POST.z,.75,.75);works(x1-.6,z1-.9,1.2,.6);
      const tub=add(own(new THREE.CylinderGeometry(.32,.27,.5,16)),timber,x1-2.4,.25,z1-.8,root);works(x1-2.4,z1-.8,.7,.7);
      add(own(new THREE.CircleGeometry(.3,16)),own(new THREE.MeshStandardMaterial({color:0xa8a294,roughness:1})),x1-2.4,.49,z1-.8,root).rotation.x=-Math.PI/2;
      for(const [bx,bz] of [[x0+8.8,z0+.55],[x1-3.3,z1-.55]])add(own(new THREE.CylinderGeometry(.16,.13,.32,12)),tin,bx,.16,bz,root);
      plank(x0+4.2,.12,z0+.6,.6,.24,.28);// a toolbox under the scaffold
      // Lanterns hung on the scaffold and left on the trestle: lit glass, no light.
      const lantern=own(new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:0xffb35c,emissiveIntensity:2,roughness:.4}));
      for(const [lx,ly,lz] of [[x0+5,LIFTS[0]+.55,z0+1.2],[x0+6.6,LIFTS[1]+.55,z0+1.2]]){add(own(new THREE.BoxGeometry(.16,.22,.16)),lantern,lx,ly,lz,root);box(.2,.04,.2,tin,lx,ly+.13,lz,root)}
      // Everything square, and every pole, drawn as two InstancedMeshes (and the bricks as a third).
      const m=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),sc=new THREE.Vector3();
      const list=[...poles.map(o=>({...o,kind:'pole'})),...braces.map(o=>({...o,kind:'brace'}))];
      const poleMesh=new THREE.InstancedMesh(POLE,timber,list.length);
      list.forEach((o,i)=>{if(o.kind==='brace')e.set(0,0,o.angle-Math.PI/2);else e.set(o.axis==='z'?Math.PI/2:0,0,o.axis==='x'?Math.PI/2:0);q.setFromEuler(e);m.compose(p.set(o.x,o.y,o.z),q,sc.set(1,o.len,1));poleMesh.setMatrixAt(i,m)});
      const square=boxes.filter(b=>!b.mat),bricks=boxes.filter(b=>b.mat==='brick'),UNIT=own(new THREE.BoxGeometry(1,1,1));
      const boardMesh=new THREE.InstancedMesh(UNIT,board,square.length),brickMesh=new THREE.InstancedMesh(UNIT,brick,bricks.length);
      q.identity();square.forEach((b,i)=>{m.compose(p.set(b.x,b.y,b.z),q,sc.set(b.sx,b.sy,b.sz));boardMesh.setMatrixAt(i,m)});bricks.forEach((b,i)=>{m.compose(p.set(b.x,b.y,b.z),q,sc.set(b.sx,b.sy,b.sz));brickMesh.setMatrixAt(i,m)});
      const knot=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.075,6,5)),rope,lashes.length);lashes.forEach(([x,y,z],i)=>{m.compose(p.set(x,y,z),q,sc.set(1,1,1));knot.setMatrixAt(i,m)});
      for(const mesh of [poleMesh,boardMesh,brickMesh,knot]){mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();root.add(mesh)}
      // The clerk of works' notice, on an easel at the west end of the north wall (it stood straight ahead through the arch
      // until the House of Wisdom's screen went there).
      const notice=own(canvasTexture((c,W,H)=>{c.fillStyle='#e9dfc6';c.fillRect(0,0,W,H);c.strokeStyle='#2b1d0e';c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 46px Georgia';c.fillText('WORKS IN PROGRESS',W/2,82);c.font='italic 26px Georgia';
        ['New rooms are being made','along this branch.','','Mind the scaffolding.','','By order of the Librarian'].forEach((l,i)=>c.fillText(l,W/2,140+i*38))},512,400));
      const nx=x0+1.7,nz=z0+1.15,data={type:'corridor-card',title:'Works in progress',author:'New rooms are being made along this branch, a bay at a time: the walls stripped back to their laths, the scaffolding up, the dust sheets over what is done. A bay gets its door when its room is ready, and not before; no door in the library opens on nothing.',action:'READ'};
      for(const [dx,dz] of [[-.4,.25],[.4,.25],[0,-.3]]){const leg=add(POLE,timber,nx+dx,.8,nz+dz,root);leg.scale.set(.6,1.7,.6);leg.rotation.x=dz>0?.18:-.3}
      const face=add(own(new THREE.PlaneGeometry(1,.78)),own(new THREE.MeshStandardMaterial({map:notice,roughness:.85})),nx,1.25,nz-.12,root);face.rotation.x=-.18;mark(face,data);works(nx,nz,1.1,.8);
    }
    const blockedByWorks=(x,z,r)=>WORKS.some(b=>Math.abs(x-b.x)<b.w/2+r&&Math.abs(z-b.z)<b.d/2+r);

    // ---------- the north branch ----------
    // A painted night through a window: the library's roofs and a garden under the moon (no light).
    function nightView(seed){return own(canvasTexture((c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0b1428');g.addColorStop(.7,'#22304c');g.addColorStop(1,'#1a2030');c.fillStyle=g;c.fillRect(0,0,W,H);
        let k=seed;const rnd=()=>(k=(k*9301+49297)%233280)/233280;c.fillStyle='#fff';for(let i=0;i<90;i++){c.globalAlpha=.3+rnd()*.6;c.fillRect(rnd()*W,rnd()*H*.6,1.5,1.5)}c.globalAlpha=1;
        c.fillStyle='#f2ecd2';c.beginPath();c.arc(W*(.3+rnd()*.4),H*.18,22,0,7);c.fill();
        c.fillStyle='#0d1018';c.beginPath();c.moveTo(0,H*.72);for(let x=0;x<=W;x+=16)c.lineTo(x,H*.66-Math.abs(Math.sin(x*.05+seed))*28-(x>W*.3&&x<W*.5?40:0));c.lineTo(W,H);c.lineTo(0,H);c.fill();
        c.fillStyle='#121a14';for(let i=0;i<7;i++){const x=rnd()*W;c.beginPath();c.ellipse(x,H*.8,30+rnd()*30,50+rnd()*30,0,0,7);c.fill()}},256,512))}
    function buildBranch(plaster,panel,ceiling,brass,glow,field){
      const {cx,cz,w,d,h}=BRANCH,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2,side=(x1-x0-ARCH.w)/2;
      // Floor, ceiling, the north and end walls, and the south wall either side of the arch with a lintel over it.
      box(w,.2,d,MAT.wood,cx,-.1,cz,root);box(w,.2,d,ceiling,cx,h+.1,cz,root);
      box(w,h,WALL,plaster,cx,h/2,z0,root);box(WALL,h,d,plaster,x0,h/2,cz,root);box(WALL,h,d,plaster,x1,h/2,cz,root);
      for(const s of [-1,1])box(side,h,WALL,plaster,cx+s*(ARCH.w/2+side/2),h/2,z1,root);box(ARCH.w,h-ARCH.h,WALL,plaster,cx,(h+ARCH.h)/2,z1,root);
      // The arch: walnut jambs and a head on both faces, so it reads from the corridor and from the branch.
      for(const s of [-1,1])box(.22,ARCH.h,.5,panel,cx+s*(ARCH.w/2+.06),ARCH.h/2,z1,root);box(ARCH.w+.56,.26,.5,panel,cx,ARCH.h+.1,z1,root);
      // Wainscot, dado rail and skirting round the walls, and a cornice.
      for(const [bx,bz,bw,bd] of [[cx,z0+.17,w,.06],[x0+.17,cz,.06,d],[x1-.17,cz,.06,d]])box(bw,1.1,bd,panel,bx,.55,bz,root);
      for(const s of [-1,1])box(side,1.1,.06,panel,cx+s*(ARCH.w/2+side/2),.55,z1-.17,root);
      box(w,.24,.22,panel,cx,h-.12,z0+.22,root);for(const s of [-1,1])box(side,.24,.22,panel,cx+s*(ARCH.w/2+side/2),h-.12,z1-.22,root);
      // Pilasters between the bays, a beam over each, and the bays themselves: a raised panel each, waiting for a door.
      for(let k=0;k<=6;k++){const x=x0+k*4;const bx=x+(k===0?.2:k===6?-.2:0);// the end beams come off the end walls, whose faces they shared
        if(x===WISDOM_SCREEN.x){box(.3,.27,d,panel,bx,h-.135,cz,root);continue}box(.42,h,.14,panel,x,h/2,z0+.22,root);box(.3,.27,d,panel,bx,h-.135,cz,root);if(k>0&&k<6)add(own(new THREE.SphereGeometry(.09,10,8)),glow,x,2.85,z0+.46,root)}
      for(const dx of [-12,-8,-4,4,8,12]){const x=cx+dx;box(.42,h,.14,panel,x,h/2,z1-.22,root)}
      for(const x of branchBays('north')){if(x===DINOSAUR_DOOR.x)continue;if(x===BASQUE_DOOR.x||behindScreen(x))continue;box(2.6,2.2,.05,panel,x,2.5,z0+.18,root);box(2.4,2,.03,field,x,2.5,z0+.2,root)}
      for(const x of branchBays('south')){if(x===COMBAT_DOOR.x||x===ALCHEMIST_DOOR.x)continue;box(2.6,2.2,.05,panel,x,2.5,z1-.18,root);box(2.4,2,.03,field,x,2.5,z1-.2,root)}
      // A painted window at each end: the corridor's own night view moved to the west end, and another to the east.
      [[x0+.17,Math.PI/2,11],[x1-.17,-Math.PI/2,29]].forEach(([x,yaw,seed])=>{const view=nightView(seed);
        add(own(new THREE.PlaneGeometry(2,3.6)),own(new THREE.MeshStandardMaterial({map:view,emissive:0xffffff,emissiveMap:view,emissiveIntensity:.55,roughness:.3})),x,2.6,cz,root).rotation.y=yaw;
        const s=Math.sign(cx-x);for(const dz of [-1,0,1])box(.08,3.7,.08,panel,x+s*.03,2.6,cz+dz,root);for(const y of [.8,2.6,4.4])box(.1,.1,2.1,panel,x+s*.03,y,cz,root)});
      // A runner along the branch, and over the bay facing the arch, the branch's name.
      const runner=own(canvasTexture(window.ATHENAEUM_PERIOD?window.ATHENAEUM_PERIOD.print(drawRunner,{how:.35}):drawRunner,256,2048));
      const rm=add(own(new THREE.PlaneGeometry(1.8,w-1.6)),own(new THREE.MeshStandardMaterial({map:runner,roughness:.95})),cx,.005,cz,root);rm.rotation.x=-Math.PI/2;rm.rotation.z=Math.PI/2;
      const name=own(canvasTexture((c,W,H)=>{c.fillStyle='#24170d';c.fillRect(0,0,W,H);c.strokeStyle='#c9a24a';c.lineWidth=5;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#e6c675';c.textAlign='center';c.textBaseline='middle';
        c.font='bold 38px Georgia';c.fillText('THE NORTH BRANCH',W/2,H/2-12);c.font='italic 22px Georgia';c.fillText('swords, monsters, wisdom and gold',W/2,H/2+24)},512,110));
      const data={type:'corridor-card',title:'The north branch',author:'The corridor turns here, east and west: a fighting school to the left, and to the right a laboratory, a Basque kitchen and the dinosaurs. The bays still behind scaffolding get a door only when there is a room for it: no door in the library opens on nothing.',action:'READ'};
      box(2.5,.56,.06,panel,cx,3.95,z0+.33,root);mark(add(own(new THREE.PlaneGeometry(2.3,.5)),own(new THREE.MeshStandardMaterial({map:name,roughness:.5,emissive:0x2a1a0c,emissiveIntensity:.5})),cx,3.95,z0+.37,root),data);
      // One lamp of its own, in the middle of the branch.
      const l=new THREE.PointLight(0xffe6cc,LAMP,18,2);l.position.set(cx,h-.7,cz);root.add(l);lights.push(l);
      add(own(new THREE.CylinderGeometry(.02,.02,.5,6)),brass,cx,h-.25,cz,root);add(own(new THREE.SphereGeometry(.16,12,10)),glow,cx,h-.6,cz,root);
    }

    // ---------- the plan of the library ----------
    // Each group of the journal's register, its rooms found named in ink, the rest left as blank lines to fill; a secret
    // group appears only once one of its places has been found, and shows only what has been.
    // Half the size it was at first (2048 wide), and redrawn only when the rooms found have changed: a large texture
    // sent to the graphics card again every few seconds made the corridor stutter.
    const PLAN={w:2.9,h:1.8,W:1024,H:636};
    let planTex=null,planDrawn=-1e9,planSig='';
    const planGroups=()=>{try{return plan?.()||null}catch(e){return null}};
    const signature=groups=>groups?groups.map(g=>g.places.map(p=>p[1]?1:0).join('')).join('|'):'';
    function drawPlan(c,W,H,groups=planGroups()){
      c.save();c.scale(W/2048,H/1272);W=2048;H=1272;
      c.fillStyle='#ddcca4';c.fillRect(0,0,W,H);c.strokeStyle='#5a3a12';c.lineWidth=10;c.strokeRect(14,14,W-28,H-28);c.lineWidth=2;c.strokeRect(30,30,W-60,H-60);
      c.fillStyle='#1a1006';c.textAlign='center';c.font='bold 54px Georgia';c.fillText('A PLAN OF THE LIBRARY',W/2,98);
      if(!groups){c.font='italic 30px Georgia';c.fillText('The rooms you find will be written in here.',W/2,160);c.restore();return}
      const all=groups.flatMap(g=>g.places),found=all.filter(p=>p[1]).length;
      c.font='italic 30px Georgia';c.fillText(`${found} of ${all.length} rooms found · the blank lines are rooms still to find`,W/2,146);
      const cols=5,colW=(W-120)/cols,top=200,line=28,bottom=H-56;let col=0,y=top;
      const fit=(text,max)=>{if(c.measureText(text).width<=max)return text;while(text.length>3&&c.measureText(text+'…').width>max)text=text.slice(0,-1);return text+'…'};
      const next=need=>{if(y+need>bottom){col++;y=top}};
      c.textAlign='left';
      for(const g of groups){
        const shown=g.secret?g.places.filter(p=>p[1]):g.places;if(!shown.length)continue;
        next(line*2);if(col>=cols)break;const x=60+col*colW;
        c.fillStyle='#4a2c0a';c.font='bold 25px Georgia';c.fillText(fit(g.title.toUpperCase(),colW-20),x,y);y+=line+2;
        for(const [label,known] of shown){next(line);if(col>=cols)break;const px=60+col*colW;
          if(known){c.fillStyle='#1a1006';c.font='bold 23px Georgia';c.fillText(fit(label,colW-40),px+18,y);c.fillStyle='#b8842a';c.beginPath();c.arc(px+6,y-7,5,0,7);c.fill()}
          else{c.strokeStyle='rgba(90,62,24,.7)';c.lineWidth=2;c.setLineDash([4,7]);c.beginPath();c.moveTo(px+18,y-4);c.lineTo(px+colW-60,y-4);c.stroke();c.setLineDash([]);c.beginPath();c.arc(px+6,y-7,5,0,7);c.stroke()}
          y+=line}
        y+=line*.6}
      c.fillStyle='#6b4d22';c.textAlign='right';c.font='italic 22px Georgia';c.fillText('Look closer: the journal’s map',W-60,H-44);c.restore();
    }
    function redrawPlan(){planDrawn=time;if(!planTex)return;const groups=planGroups(),sig=signature(groups);if(sig===planSig)return;planSig=sig;const ctx=planTex.image?.getContext?.('2d');if(!ctx)return;drawPlan(ctx,PLAN.W,PLAN.H,groups);planTex.needsUpdate=true}
    function buildPlan(x0,panel,brass){
      const z=bayZ(PLAN_BAY.bay),x=x0+WALL/2;
      const groups=planGroups();planSig=signature(groups);planTex=own(canvasTexture((c,W,H)=>drawPlan(c,W,H,groups),PLAN.W,PLAN.H));planDrawn=time;
      box(.08,PLAN.h+.16,PLAN.w+.16,panel,x+.06,2.35,z,root);
      const face=add(own(new THREE.PlaneGeometry(PLAN.w,PLAN.h)),own(new THREE.MeshStandardMaterial({map:planTex,emissive:0xffffff,emissiveMap:planTex,emissiveIntensity:.04,roughness:.9})),x+.11,2.35,z,root);face.rotation.y=Math.PI/2;
      // The picture light over it: a brass hood and a warm glowing strip (no lamp; the board is lit from within).
      box(.24,.06,1.9,brass,x+.2,3.36,z,root);add(own(new THREE.BoxGeometry(.04,.03,1.8)),own(new THREE.MeshStandardMaterial({color:0xffe2b0,emissive:0xffc070,emissiveIntensity:1.6})),x+.3,3.32,z,root);
      for(const dz of [-.7,.7])box(.2,.04,.04,brass,x+.1,3.36,z+dz,root);
      mark(face,{type:'corridor-plan',title:'A plan of the library',author:'Every room you have found is written in, and every one you have not is a blank line. Look closer, and the journal opens at its map.',action:'LOOK'});
    }

    // ---------- the doors dressed ----------
    // (19 December 2026, the owner's wish: the corridor's doors were one walnut door after another.) Each room's door is
    // painted in its own colour on this side too (LIBRARY_DOOR_COLOURS, above), and dressed round about with something of
    // the room beyond: all drawn, no light, merged with the corridor and freed with it. The Indian room's, the Picture
    // Palace's and the Basque Room's dress themselves. Everything stands on the wall, inside its bay, clear of the walk.
    const DRESS={FOOD:FOOD_DOOR,SCROOGE:SCROOGE_DOOR,AMERICAS:AMERICAS_DOOR,DICKINSON:DICKINSON_DOOR,CELSUS:CELSUS_DOOR,BRITAIN:BRITAIN_DOOR};
    function dressDoors(panel,brass){
      const W=1024,H=1024,AW=1024,AH=512;
      const atlas=own(canvasTexture((c)=>drawDressAtlas(c),W,H)),alpha=own(canvasTexture((c)=>drawDressAlpha(c),AW,AH));
      const decal={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4};// drawn faces are pulled forward so they never fight what they hang on
      const paintMat=own(new THREE.MeshStandardMaterial({map:atlas,roughness:.75,...decal}));
      const glassMat=own(new THREE.MeshStandardMaterial({map:atlas,emissive:0xffffff,emissiveMap:atlas,emissiveIntensity:.75,roughness:.4,...decal}));
      const cutMat=own(new THREE.MeshStandardMaterial({map:alpha,transparent:true,alphaTest:.35,roughness:.85,depthWrite:false}));// no offset: it would show through the dado rail in front of it
      const gilt=own(new THREE.MeshStandardMaterial({color:0x9a7836,metalness:.5,roughness:.4})),copper=own(new THREE.MeshStandardMaterial({color:0xa8603a,metalness:.55,roughness:.38}));
      const iron=own(new THREE.MeshStandardMaterial({color:0x1b1c1d,metalness:.6,roughness:.55})),marble=own(new THREE.MeshStandardMaterial({color:0xe6ddcc,roughness:.42}));
      const white=own(new THREE.MeshStandardMaterial({color:0xece6d8,roughness:.55})),wicker=own(new THREE.MeshStandardMaterial({color:0x9c7a45,roughness:.9})),cord=own(new THREE.MeshStandardMaterial({color:0xcbbf9e,roughness:.9}));
      const uvs=(geometry,[cx,cy,cw,ch],w=W,h=H)=>{const uv=geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(cx+uv.getX(i)*cw)/w,1-(cy+(1-uv.getY(i))*ch)/h);return geometry};
      // Each door's frame: n out from the wall, y up, u along it (world z), so a plane at (n,y,u) faces the corridor.
      for(const [key,D] of Object.entries(DRESS)){if(key==='SCROOGE'&&!scrooge)continue;
        const s=D.side==='west'?1:-1,xw=D.x-s*.02,P=(n,y,u)=>[xw+s*n,y,D.z+u];
        const at=(geometry,material,n,y,u)=>{const m=add(own(geometry),material,...P(n,y,u),root);return m};
        const cube=(dn,h,du,material,n,y,u)=>at(new THREE.BoxGeometry(dn,h,du),material,n,y,u);
        const face=(w,h,cell,material,n,y,u,atlasW,atlasH)=>{const m=at(uvs(new THREE.PlaneGeometry(w,h),cell,atlasW,atlasH),material,n,y,u);m.rotation.y=s*Math.PI/2;return m};
        const right=-s;// the reader's right, facing the door, as a sign on u
        // A coir mat before every door, in the room's colours.
        const mats={FOOD:[0,384],SCROOGE:[256,384],AMERICAS:[512,384],DICKINSON:[768,384],CELSUS:[0,512],BRITAIN:[256,512]}[key];
        const mat=at(uvs(new THREE.PlaneGeometry(1,.56),[mats[0],mats[1],256,128]).rotateX(-Math.PI/2).rotateY(Math.PI/2),paintMat,.62,.02,0);
        if(key==='FOOD'){
          // A still life over the door in a gilt frame, and a copper pan hung either side.
          cube(.06,.76,1.94,gilt,.06,3.8,0);face(1.8,.62,[0,0,512,256],paintMat,.11,3.8,0);
          for(const u of [-1.5,1.5]){cube(.05,.05,.05,brass,.05,2.62,u);const pan=at(new THREE.CylinderGeometry(.15,.13,.06,20),copper,.06,2.25,u);pan.rotation.z=Math.PI/2;
            cube(.03,.3,.04,copper,.05,2.5,u)}
        }
        if(key==='SCROOGE'){
          // Old Marley's name never painted out over the door; a cobweb in the corner; an iron boot scraper.
          cube(.05,.46,1.96,panel,.05,3.82,0);const sign=face(1.86,.4,[0,256,512,128],paintMat,.095,3.82,0);
          mark(sign,{type:'corridor-card',title:'Scrooge and Marley',author:'Seven years after Marley died, his name was still over the warehouse door: Scrooge never painted it out, and answered to either name.',action:'READ'});
          face(.6,.6,[768,0,256,256],cutMat,.25,2.95,right*.82,AW,AH);
          cube(.2,.03,.36,iron,.12,.16,right*1.42);for(const u of [-.17,.17])cube(.2,.16,.03,iron,.12,.08,right*1.42+u);
        }
        if(key==='AMERICAS'){
          // A map of the Americas over the door, drawn from the library's own coasts; crossed snowshoes and a paddle.
          cube(.06,.8,.8,gilt,.06,3.8,0);face(.72,.72,[512,0,256,256],paintMat,.11,3.8,0);
          face(.56,1.06,[512,0,256,256],cutMat,.05,2.05,right*1.5,AW,AH);
          const blade=-right*1.5;cube(.03,1.2,.045,wicker,.12,2.15,blade);cube(.03,.56,.17,wicker,.12,1.3,blade);cube(.03,.08,.12,wicker,.12,1.62,blade);cube(.04,.12,.06,wicker,.05,2.8,blade);
        }
        if(key==='DICKINSON'){
          // Honeysuckle round the door, and the basket she let down on a cord with gingerbread for the children below.
          face(3.5,4.2,[0,0,512,512],cutMat,.035,2.1,0,AW,AH);
          cube(.06,.04,.04,iron,.04,2.75,right*1.5);at(new THREE.CylinderGeometry(.006,.006,.95,4),cord,.08,2.27,right*1.5);
          const basket=at(new THREE.CylinderGeometry(.15,.11,.15,14,1,true),wicker,.16,1.72,right*1.5);at(new THREE.CircleGeometry(.11,14).rotateX(-Math.PI/2),wicker,.16,1.65,right*1.5);
          const handle=at(new THREE.TorusGeometry(.14,.008,4,16,Math.PI),wicker,.16,1.79,right*1.5);handle.rotation.y=Math.PI/2;
          mark(basket,{type:'corridor-card',title:'Her basket',author:'Emily Dickinson is remembered for letting gingerbread down in a basket from her window to the neighbourhood children below.',action:'READ'});
        }
        if(key==='CELSUS'){
          // A marble aedicula as at Ephesus: two columns, an entablature with the library's name in Greek, a pediment.
          for(const u of [-1.52,1.52]){cube(.3,.14,.3,marble,.15,.07,u);at(new THREE.CylinderGeometry(.09,.105,3.04,14),marble,.15,1.66,u);cube(.32,.16,.32,marble,.16,3.26,u);
            for(let k=0;k<6;k++){const a=k/6*Math.PI*2;cube(.012,.12,.012,marble,.15+Math.cos(a)*.13,3.12,u+Math.sin(a)*.13)}}
          cube(.34,.3,3.42,marble,.17,3.55,0);face(3.2,.18,[512,256,512,64],paintMat,.36,3.55,0);cube(.38,.06,3.56,marble,.19,3.73,0);
          const tri=new THREE.Shape();tri.moveTo(-1.78,0);tri.lineTo(0,.5);tri.lineTo(1.78,0);tri.lineTo(-1.78,0);
          const ped=at(new THREE.ExtrudeGeometry(tri,{depth:.26,bevelEnabled:false}),marble,.04,3.76,0);ped.rotation.y=s*Math.PI/2;
        }
        if(key==='BRITAIN'){
          // A Georgian doorcase, as on a Dublin square: white pilasters, and a fanlight lit from the hall behind.
          for(const u of [-1.33,1.33]){cube(.08,3.3,.16,white,.07,1.65,u);cube(.12,.12,.22,white,.08,3.32,u)}
          const arch=at(new THREE.RingGeometry(.74,.86,28,1,0,Math.PI),white,.06,3.42,0);arch.rotation.y=s*Math.PI/2;
          const fan=at(uvs(new THREE.CircleGeometry(.74,28,0,Math.PI),[768,0,256,256]),glassMat,.04,3.42,0);fan.rotation.y=s*Math.PI/2;
          cube(.05,.2,.12,white,.08,4.2,0);
          cube(.2,.03,.36,iron,.12,.16,right*1.5);for(const u of [-.17,.17])cube(.2,.16,.03,iron,.12,.08,right*1.5+u);
        }
      }
    }
    function drawDressAtlas(c){
      const W=c.canvas.width;
      // A: a still life (food). B: the Americas. E: a Georgian fanlight. C: Scrooge and Marley. D: the inscription. F: mats.
      (function still(){c.save();const g=c.createLinearGradient(0,0,0,256);g.addColorStop(0,'#2a1d12');g.addColorStop(1,'#120c07');c.fillStyle=g;c.fillRect(0,0,512,256);
        c.fillStyle='#3a2616';c.fillRect(0,190,512,66);c.fillStyle='#5a3a20';c.fillRect(0,188,512,5);
        c.fillStyle='#b87a3c';c.beginPath();c.ellipse(118,168,64,34,0,0,7);c.fill();c.strokeStyle='#7a4a1e';c.lineWidth=3;for(let i=0;i<4;i++){c.beginPath();c.moveTo(80+i*24,150);c.lineTo(94+i*24,182);c.stroke()}
        c.fillStyle='#1e3a24';c.beginPath();c.moveTo(220,190);c.lineTo(220,90);c.quadraticCurveTo(222,70,234,66);c.lineTo(234,40);c.lineTo(246,40);c.lineTo(246,66);c.quadraticCurveTo(258,70,260,90);c.lineTo(260,190);c.fill();
        c.fillStyle='rgba(255,255,255,.18)';c.fillRect(226,96,5,80);c.fillStyle='#e8d6a0';c.fillRect(224,120,32,30);
        c.fillStyle='#b0683a';c.beginPath();c.ellipse(340,170,60,22,0,0,7);c.fill();c.fillStyle='#7a3e1c';c.fillRect(392,160,70,10);
        for(const [x,y] of [[300,150],[316,140],[332,150],[310,160],[326,162],[318,128],[340,138],[300,134]]){c.fillStyle='#4a2050';c.beginPath();c.arc(x,y,9,0,7);c.fill();c.fillStyle='rgba(255,255,255,.25)';c.beginPath();c.arc(x-3,y-3,2.5,0,7);c.fill()}
        c.fillStyle='#4a6a2a';c.beginPath();c.ellipse(330,116,22,9,-.5,0,7);c.fill();
        c.fillStyle='#c9a640';c.beginPath();c.moveTo(430,186);c.quadraticCurveTo(404,150,420,128);c.quadraticCurveTo(432,110,444,128);c.quadraticCurveTo(460,150,438,186);c.fill();c.fillStyle='#3a2a12';c.fillRect(430,112,3,16);
        c.fillStyle='#8a2a1e';c.beginPath();c.arc(170,196,17,0,7);c.fill();c.restore()})();
      (function americas(){const x0=512,y0=0,S=256;c.save();c.fillStyle='#d9c9a0';c.fillRect(x0,y0,S,S);c.strokeStyle='#8a6a3a';c.lineWidth=4;c.strokeRect(x0+5,y0+5,S-10,S-10);
        const lon=[-168,-28],lat=[-58,80],px=a=>x0+12+(a-lon[0])/(lon[1]-lon[0])*(S-24),py=b=>y0+12+(lat[1]-b)/(lat[1]-lat[0])*(S-24);
        c.strokeStyle='rgba(120,90,50,.35)';c.lineWidth=1;for(let a=-150;a<=-30;a+=30){c.beginPath();c.moveTo(px(a),y0+10);c.lineTo(px(a),y0+S-10);c.stroke()}for(let b=-40;b<=80;b+=20){c.beginPath();c.moveTo(x0+10,py(b));c.lineTo(x0+S-10,py(b));c.stroke()}
        c.save();c.beginPath();c.rect(x0+8,y0+8,S-16,S-16);c.clip();c.fillStyle='#7a8a4a';c.strokeStyle='#4a3a1e';c.lineWidth=1.2;
        for(const ring of (window.ATHENAEUM_LAND||[])){if(!ring.some(([a,b])=>a>lon[0]&&a<lon[1]&&b>lat[0]&&b<lat[1])||ring.some(([,b])=>b<-80))continue;c.beginPath();ring.forEach(([a,b],i)=>i?c.lineTo(px(a),py(b)):c.moveTo(px(a),py(b)));c.closePath();c.fill();c.stroke()}
        c.restore();c.fillStyle='#4a3418';c.font='italic bold 15px Georgia';c.textAlign='center';c.fillText('THE AMERICAS',x0+S/2,y0+S-16);c.restore()})();
      (function fanlight(){const x0=768,S=256,cx=x0+S/2,cy=S/2;c.save();const g=c.createRadialGradient(cx,cy,4,cx,cy,S/2);g.addColorStop(0,'#fff1c8');g.addColorStop(1,'#e8a858');c.fillStyle=g;c.fillRect(x0,0,S,S/2);
        c.strokeStyle='#f4efe4';c.lineWidth=5;for(let i=0;i<=8;i++){const a=Math.PI+i/8*Math.PI;c.beginPath();c.moveTo(cx+Math.cos(a)*22,cy+Math.sin(a)*22);c.lineTo(cx+Math.cos(a)*S/2,cy+Math.sin(a)*S/2);c.stroke()}
        for(const r of [22,70,112]){c.beginPath();c.arc(cx,cy,r,Math.PI,0);c.stroke()}c.fillStyle='#f4efe4';c.beginPath();c.arc(cx,cy,20,Math.PI,0);c.fill();c.restore()})();
      (function marley(){const y0=256;c.save();c.fillStyle='#2a2620';c.fillRect(0,y0,512,128);c.fillStyle='rgba(255,255,255,.04)';for(let i=0;i<40;i++)c.fillRect((i*97)%512,y0+(i*37)%128,40,2);
        c.textAlign='center';c.textBaseline='middle';c.font='bold 46px Georgia';c.fillStyle='#b9a679';c.fillText('SCROOGE',150,y0+66);c.fillText('MARLEY',390,y0+66);c.font='italic 30px Georgia';c.fillText('and',272,y0+66);
        c.fillStyle='rgba(42,38,32,.55)';for(let i=0;i<26;i++)c.fillRect(300+(i*53)%190,y0+40+(i*29)%50,14+(i%4)*6,4);c.strokeStyle='#6a5a3a';c.lineWidth=4;c.strokeRect(8,y0+8,496,112);c.restore()})();
      (function inscription(){const y0=256;c.save();c.fillStyle='#e6ddcc';c.fillRect(512,y0,512,64);c.fillStyle='#5a4a36';c.textAlign='center';c.textBaseline='middle';c.font='bold 30px Georgia';c.fillText('ΒΙΒΛΙΟΘΗΚΗ  ΚΕΛΣΟΥ',768,y0+34);c.restore()})();
      const mats=[[0,384,'#5a1e18','#c9a24a'],[256,384,'#2a2620','#6a5a40'],[512,384,'#1f3150','#d8c890'],[768,384,'#7a6a4a','#e8e0c8'],[0,512,'#b8ab8e','#6a5a40'],[256,512,'#2a4a30','#d8c890']];
      for(const [x,y,ground,line] of mats){c.save();c.fillStyle='#8a6a3a';c.fillRect(x,y,256,128);c.fillStyle='rgba(0,0,0,.18)';for(let i=0;i<600;i++)c.fillRect(x+(i*37)%256,y+(i*53)%128,2,2);
        c.fillStyle=ground;c.fillRect(x+16,y+14,224,100);c.strokeStyle=line;c.lineWidth=4;c.strokeRect(x+26,y+24,204,80);c.lineWidth=2;c.beginPath();c.moveTo(x+128,y+38);c.lineTo(x+160,y+64);c.lineTo(x+128,y+90);c.lineTo(x+96,y+64);c.closePath();c.stroke();c.restore()}
    }
    function drawDressAlpha(c){
      c.clearRect(0,0,c.canvas.width,c.canvas.height);
      // V: honeysuckle round a doorway (the door itself left clear). S: crossed snowshoes. W: a cobweb.
      (function vine(){const S=512,rand=(()=>{let k=7;return ()=>(k=(k*16807)%2147483647)/2147483647})();c.save();
        const path=t=>{// up the left jamb, over the top, down the right
          const L=S*.155,R=S*.845,T=S*.19,B=S*.98;if(t<.38)return [L+Math.sin(t*40)*6,B-(t/.38)*(B-T)];if(t<.62){const u=(t-.38)/.24;return [L+u*(R-L),T-Math.sin(u*Math.PI)*S*.1+Math.sin(u*30)*5]}return [R+Math.sin(t*40)*6,T+((t-.62)/.38)*(B-T)]};
        c.strokeStyle='#4a3a22';c.lineWidth=5;c.beginPath();for(let t=0;t<=1;t+=.005){const [x,y]=path(t);t?c.lineTo(x,y):c.moveTo(x,y)}c.stroke();
        for(let i=0;i<170;i++){const t=rand(),[x,y]=path(t),a=rand()*Math.PI*2,d=6+rand()*18;c.fillStyle=rand()<.5?'#3e6a2e':'#2e5424';c.beginPath();c.ellipse(x+Math.cos(a)*d,y+Math.sin(a)*d,9,4.5,a,0,7);c.fill()}
        for(let i=0;i<46;i++){const t=rand(),[x,y]=path(t),a=rand()*Math.PI*2,d=8+rand()*16;const fx=x+Math.cos(a)*d,fy=y+Math.sin(a)*d;c.strokeStyle=rand()<.5?'#f2e6b8':'#e8b8a0';c.lineWidth=3;for(let k=0;k<4;k++){const b=a+k*.5-.75;c.beginPath();c.moveTo(fx,fy);c.lineTo(fx+Math.cos(b)*11,fy+Math.sin(b)*11);c.stroke()}}
        c.restore()})();
      (function shoes(){const x0=512,S=256;c.save();c.translate(x0+S/2,S/2);c.scale(1.5,1);
        for(const [dx,rot] of [[-22,-.26],[22,.26]]){c.save();c.translate(dx,0);c.rotate(rot);const shape=()=>{c.beginPath();c.moveTo(0,-118);c.bezierCurveTo(34,-110,38,40,5,118);c.lineTo(-5,118);c.bezierCurveTo(-38,40,-34,-110,0,-118);c.closePath()};
          c.save();shape();c.clip();c.strokeStyle='rgba(214,194,150,.95)';c.lineWidth=1.6;for(let k=-120;k<120;k+=9){c.beginPath();c.moveTo(-40,k);c.lineTo(40,k+9);c.stroke();c.beginPath();c.moveTo(40,k);c.lineTo(-40,k+9);c.stroke()}c.restore();
          c.strokeStyle='#5a3a1c';c.lineWidth=6;shape();c.stroke();c.lineWidth=4;for(const y of [-40,30]){c.beginPath();c.moveTo(-26,y);c.lineTo(26,y);c.stroke()}c.restore()}
        c.restore()})();
      (function web(){const x0=768,S=256;c.save();c.strokeStyle='rgba(230,230,225,.9)';c.lineWidth=1.5;const ox=x0+S-4,oy=4;for(let i=0;i<7;i++){const a=Math.PI/2+i/6*Math.PI/2;c.beginPath();c.moveTo(ox,oy);c.lineTo(ox+Math.cos(a)*S*1.3,oy+Math.sin(a)*S*1.3);c.stroke()}
        for(let r=24;r<S;r+=26){c.beginPath();for(let i=0;i<=6;i++){const a=Math.PI/2+i/6*Math.PI/2,rr=r*(1+(i%2)*.06);i?c.lineTo(ox+Math.cos(a)*rr,oy+Math.sin(a)*rr):c.moveTo(ox+Math.cos(a)*rr,oy+Math.sin(a)*rr)}c.stroke()}c.restore()})();
    }

    // ---------- merging ----------
    // The corridor's fixed parts (walls, panelling, pilasters, beams, frames: a couple of hundred boxes) are merged into
    // one mesh for each material as soon as it is built, so it is drawn in a handful of calls from its first frame rather
    // than waiting for the library's static batcher. Anything a reader can look at or use is left as it is.
    function mergeStatic(){
      try{
        const byMaterial=new Map();
        for(const m of [...root.children]){
          if(!m.isMesh||m.isInstancedMesh||m.children.length||ours.includes(m)||Object.keys(m.userData||{}).length||Array.isArray(m.material))continue;
          if(!(m.geometry?.attributes?.position?.array instanceof Float32Array))continue;
          if(!byMaterial.has(m.material))byMaterial.set(m.material,[]);byMaterial.get(m.material).push(m)}
        for(const [material,list] of byMaterial){
          if(list.length<2)continue;
          const parts=list.map(m=>{m.updateMatrix();const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone();g.applyMatrix4(m.matrix);return g});
          const count=parts.reduce((n,g)=>n+g.attributes.position.count,0),pos=new Float32Array(count*3),nor=new Float32Array(count*3),uv=new Float32Array(count*2);
          let at=0;for(const g of parts){pos.set(g.attributes.position.array,at*3);if(g.attributes.normal)nor.set(g.attributes.normal.array,at*3);if(g.attributes.uv)uv.set(g.attributes.uv.array,at*2);at+=g.attributes.position.count;g.dispose()}
          const merged=own(new THREE.BufferGeometry());merged.setAttribute('position',new THREE.BufferAttribute(pos,3));merged.setAttribute('normal',new THREE.BufferAttribute(nor,3));merged.setAttribute('uv',new THREE.BufferAttribute(uv,2));
          merged.computeBoundingSphere();const mesh=new THREE.Mesh(merged,material);mesh.name='long-corridor-merged';root.add(mesh);for(const m of list)m.removeFromParent()}
      }catch(e){}
    }

    // ---------- walking ----------
    const inMain=(x,z)=>x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2;
    const inBranch=(x,z)=>x>BRANCH.cx-BRANCH.w/2&&x<BRANCH.cx+BRANCH.w/2&&z>BRANCH.cz-BRANCH.d/2&&z<=BRANCH.cz+BRANCH.d/2;
    function contains(x,z){return inMain(x,z)||inBranch(x,z)}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      const r=player.radius||.42,m=.45,arch=Math.abs(x-ROOM.cx)+r<ARCH.w/2;
      // Between the corridor and its north branch, only through the arch.
      if(blockedByWorks(x,z,r*.8))return false;
      if(inMain(x,z))return !(x-r<ROOM.cx-ROOM.w/2+m||x+r>ROOM.cx+ROOM.w/2-m||z+r>ROOM.cz+ROOM.d/2-m||z-r<ROOM.cz-ROOM.d/2+m&&!arch);
      if(inBranch(x,z))return !(Math.abs(x-BRANCH.cx)+r>BRANCH.w/2-m||z-r<BRANCH.cz-BRANCH.d/2+m||z+r>BRANCH.cz+BRANCH.d/2-m&&!arch);
      return false;
    }

    // ---------- doing things ----------
    function enter(){
      activate();redrawPlan();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.6,0);playSample?.('doorOpen',.8,.95);
      showNotice('The Long Corridor. Every door is a different country, and one or two are a different century. The drawing and the bottles on the right are ways in too. Straight ahead, beyond the arch, a carved screen glows: the way to Baghdad.',9);
      analytics?.track('Room Explored',{room:'long-corridor'});
    }
    // Where a reader stands coming back out of a room off the corridor: in front of that room's door, facing away from it.
    function standBefore(door,back=2.2){activate();return {x:door.x+Math.sin(door.yaw)*back,z:door.z+Math.cos(door.yaw)*back,yaw:door.yaw+Math.PI}}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('corridor-'))return false;
      if(data.type==='corridor-door'){through(data,enter);return true}
      if(data.type==='corridor-curio'){const c=entrance?.card(data.curio);if(!c)return true;playSample?.('pageTurn',.4,1);if(showCard)showCard({kicker:'THE LONG CORRIDOR',title:c.name,text:c.text,go:()=>goBefore(c.key),label:'Take me to it',note:''});else showNotice(`${c.name}: ${c.text}`,9);return true}
      if(data.type==='corridor-exit'){through(data,()=>{move(DOOR.x+Math.sin(DOOR.yaw)*1.9,DOOR.z+Math.cos(DOOR.yaw)*1.9,DOOR.yaw+Math.PI);playSample?.('doorOpen',.8,1);showNotice('The Grand Hall again.',3)});return true}
      if(data.type==='corridor-card'){showNotice(`${data.title}: ${data.author}`,9);return true}
      if(data.type==='corridor-plan'){redrawPlan();if(openPlan)openPlan();else showNotice(`${data.title}: ${data.author}`,8);return true}
      return false;
    }

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;planTex=null;planSig='';for(const l of lights)l.userData.freed=true;lights.length=0;root.removeFromParent();root=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      ours.length=0;for(const o of owned.splice(0))o.dispose?.();
    }
    function update(t,dt){
      time=t;entrance?.update(t,dt);const inside=contains(player.pos.x,player.pos.z),near=Math.hypot(player.pos.x-DOOR.x,player.pos.z-DOOR.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      if(inside&&root&&t-planDrawn>5)redrawPlan();
      else if(root&&t-lastNeeded>KEEP)unload();
    }
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,activate,unload,standBefore,door:DOOR,room:ROOM,foodDoor:FOOD_DOOR,pictureBay:PICTURE_BAY,dickinsonDoor:DICKINSON_DOOR,indiaDoor:INDIA_DOOR,cinemaDoor:CINEMA_DOOR,celsusDoor:CELSUS_DOOR,scroogeDoor:SCROOGE_DOOR,bottleBay:BOTTLE_BAY,planBay:PLAN_BAY,branch:BRANCH,arch:ARCH,branchBays,britainDoor:BRITAIN_DOOR,basqueDoor:BASQUE_DOOR,dinosaurDoor:DINOSAUR_DOOR,combatDoor:COMBAT_DOOR,alchemistDoor:ALCHEMIST_DOOR,combatPost:COMBAT_POST,wisdomScreen:WISDOM_SCREEN,americasDoor:AMERICAS_DOOR,quarterSigns:QUARTER_SIGNS,bayZ,bays:BAYS,
      get entrance(){return entrance},ways:WAYS,goBefore,get built(){return !!root},zoneAt:(x,z)=>contains(x,z)?'long-corridor':null};
  };
})();
