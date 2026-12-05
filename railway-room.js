// The Railway Room: the waiting room of a country junction on a winter night, which the library keeps for books about
// railways. Its door is in the east wall of the Station Subway (station-subway.js), a green glazed door marked WAITING
// ROOM under an enamel sign, hung whenever the subway is built; the room itself stands far out (x 3900, z −300), is built
// when the reader comes near the door or goes in, and is freed 25 s after they leave. `?room=railway-room`.
//
// Inside: green matchboard to the dado and cream paint above, a coal fire under a black chimneypiece (its glow flickers;
// the room's one light is the gas lamp), a station clock over the mantel keeping the reader's own time, a slatted bench
// facing the fire and another under the window (seats), a little table with a Bradshaw and an Edmondson ticket, a model of
// Stephenson's Rocket under glass, two posters (Rainhill, 1829; the Dublin and Kingstown, 1834), a noticeboard for the
// railway societies, a single-needle telegraph instrument with its bell, and a window on a deep cutting with a tunnel
// mouth and a red light. Shelves: the engineers either side of the door (`railway-engineers`), the lines and the men who
// worked them on the west wall (`railway-lines`), and stories either side of the fire (`railway-stories`, after the
// library's own Railway Children, Mugby Junction, Across the Plains, The Iron Horse, The Man in Lower Ten, The Day's Work
// and The Octopus, `OWN`).
//
// The secret is the Signal-Man's (Mugby Junction, 1866): now and then the little bell on the instrument stirs and makes no
// sound. Look out of the window while it does, and someone stands by the red light at the tunnel's mouth, the left arm
// across the face and the right arm waving, and is gone; then Dickens's Three Ghost Stories, which holds The Signal-Man, is
// on the bench under the window: found once, found for good (athenaeum-railway-signalman; ?signalman shows it). Every word
// given to the Signal-Man (`QUOTES`) is checked against texts/pg27924.txt by a test. Cards keep to what is well attested.
(function(){
  'use strict';

  const OWN={stories:[1874,27924,614,21740,1869,2569,268,11263,54109],lines:[],engineers:[]};
  const GROUPS=[
    {key:'railway-stories',name:'RAILWAY STORIES',sub:'Junctions, night mails and signal boxes',wall:'north',along:-3.35,length:3.8,ids:OWN.stories,part:0},
    {key:'railway-stories',name:'RAILWAY STORIES',sub:'Junctions, night mails and signal boxes',wall:'north',along:3.35,length:3.8,ids:[],part:1},
    {key:'railway-lines',name:'THE LINES',sub:'The railways, and the men and women who worked them',wall:'west',along:0,length:7.4,ids:OWN.lines,max:18},
    {key:'railway-engineers',name:'THE ENGINEERS',sub:'Trevithick, the Stephensons, Brunel, and the steam engine',wall:'south',along:-3.35,length:3.8,ids:OWN.engineers,part:0},
    {key:'railway-engineers',name:'THE ENGINEERS',sub:'Trevithick, the Stephensons, Brunel, and the steam engine',wall:'south',along:3.35,length:3.8,ids:[],part:1}
  ];
  // The Signal-Man's words, as Mugby Junction prints them.
  const QUOTES={
    halloa:'Halloa! Below there!',
    lookout:'Look out! Look out!',
    arm:'The left arm is across the face, and the right arm is waved.',
    clear:'For God’s sake clear the way!',
    bell:'The ghost’s ring is a strange vibration in the bell that it derives from nothing else',
    light:'a gloomy red light, and the gloomier entrance to a black tunnel'
  };
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['The Railway Room','The waiting room of a country junction on a winter night, with the fire made up and the gas lit. The library keeps its railway books here: stories either side of the fire, the lines and the people who worked them on the west wall, and the engineers by the door.'],
    rocket:['Stephenson’s Rocket','A model of the Rocket, built by George and Robert Stephenson for the Rainhill trials, held from 6 to 14 October 1829 to decide whether locomotives should work the nearly finished Liverpool and Manchester Railway. Ten engines were entered and five were able to run; the Rocket was the only one to complete the trials, and was declared the winner. The directors accepted that locomotives should work the line, and the Stephensons were given the contract to build them.'],
    clock:['Railway time','The station clock keeps the reader’s own time. Before the railways every town kept its own, a few minutes ahead of or behind London’s. The Great Western Railway was the first to run on London time, in November 1840, and the other companies in Great Britain followed over the next seven years; Parliament made a single standard time the law on 2 August 1880. Ireland kept Dublin time, twenty-five minutes behind London’s, until October 1916.'],
    bradshaw:['Bradshaw','George Bradshaw’s company in Manchester published the first collected railway timetables on 19 October 1839, a cloth-bound book for sixpence. Guides under his name went on long after his death in 1853, for Great Britain and Ireland and for Continental Europe, India and further afield, and a Bradshaw became the word for any railway guide.'],
    ticket:['An Edmondson ticket','A little card ticket, printed and numbered in advance, of the kind Thomas Edmondson devised in the 1830s while he was a station master on the Newcastle and Carlisle Railway. Before them, clerks wrote each ticket out by hand; numbered tickets were quicker to issue, and the takings could be checked against the numbers left unsold. British Rail issued the last of them in 1990.'],
    rainhill:['Rainhill, 1829','A poster for the trials at Rainhill in Lancashire, in October 1829: a level mile of the Liverpool and Manchester Railway, and a prize of five hundred pounds for the best locomotive. Drawn for the library.'],
    kingstown:['Dublin and Kingstown, 1834','A poster for the Dublin and Kingstown Railway, Ireland’s first passenger railway, opened in 1834 between Westland Row in Dublin and the harbour at Kingstown, now Dún Laoghaire. It has been called the world’s first commuter railway. Drawn for the library.'],
    societies:['Notices','A board for notices of the railway societies. Many of the old lines that the railways gave up are now run by societies of volunteers, who keep the engines in steam, the signal boxes working and the stations painted. The first railway in the world to be saved and run by volunteers was the Talyllyn, a narrow-gauge line in Wales built in 1865 to carry slate, in 1951. Ask at any of them: they are always glad of another pair of hands.'],
    fire:['The fire','A coal fire in a black chimneypiece, made up for the night: the waiting room was the warmest place on the station, and the porter kept it going between trains.'],
    lamp:['The gas lamp','One gas lamp under a white shade, turned low between trains.'],
    window:['The window','A deep cutting through the rock, the rails running into it, and at the end of the shorter way '+q('light')+'. So the gentleman who visits the Signal-Man finds the place, in Dickens’s story of 1866.'],
    instrument:['The telegraph instrument','A single-needle telegraph instrument in a mahogany case, with a little bell on top that the next station rings to call this one. The Signal-Man, in Dickens’s story, told his visitor that there was another ring: '+q('bell')+'.'],
    found:['The Signal-Man',`Dickens wrote The Signal-Man for Mugby Junction, the Christmas number of All the Year Round for 1866. The signalman hears his bell ring when nobody rang it, and sees a figure by the red light at the tunnel’s mouth: ${q('arm')} He hears it cry ${q('halloa')}, and ${q('lookout')}, and each time something terrible happens on the line soon after.`]
  };
  const FOUND_KEY='athenaeum-railway-signalman';

  window.createRailwayRoom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,sound=null,move,analytics,isHolding=()=>false,
      registerSeat=null,doorKit=null,subway=null,storage=null,search='',isReduced=()=>false}=options;
    // The subway's passage runs north–south at x 1260, 3.6 m wide; the door is in its east wall, between the ticket
    // machine (z −618) and the poster for the Collections Depot (z −610).
    const DOOR={x:1261.8,z:-614,yaw:-Math.PI/2};
    const ROOM={cx:3900,cz:-300,w:12,d:9,h:3.8};
    const PRELOAD=6,KEEP=25;
    const DOOR_LOOK={style:'painted',color:0x1f4a35,frame:null,glazed:true,fanlight:false,cornice:false,pediment:false,width:1.2,height:2.4};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](signalman|signal-man)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,lastInside=-1e9,fire=null,clock=null,bell=null,spectre=null,bench=null,door=null,nextRing=0,ringUntil=-1e9,heardRing=false;
    const owned=[],ours=[],books=[],blockers=[],seatIds=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    const cyl=(r1,r2,h,material,x,y,z,parent,seg=14)=>add(own(new THREE.CylinderGeometry(r1,r2,h,seg)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'railway-card',title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    // An enamel sign: railway green, cream letters, a red border.
    function enamel(lines,W=512,H=128){return own(canvasTexture((c,w,h)=>{c.fillStyle='#1f4a35';c.fillRect(0,0,w,h);c.strokeStyle='#8a2f22';c.lineWidth=h*.06;c.strokeRect(h*.05,h*.05,w-h*.1,h-h*.1);
      c.strokeStyle='#efe6cc';c.lineWidth=h*.02;c.strokeRect(h*.12,h*.12,w-h*.24,h-h*.24);c.fillStyle='#efe6cc';c.textAlign='center';c.textBaseline='middle';
      const fit=.62/lines.reduce((s,[,k])=>s+k,0);let y=h*.19;for(let [text,k] of lines){k*=fit;let size=Math.round(h*k*.8);c.font=`bold ${size}px Georgia`;while(c.measureText(text).width>w*.86&&size>8){size-=2;c.font=`bold ${size}px Georgia`}c.fillText(text,w/2,y+k*h/2);y+=k*h}},W,H))}
    function label(text,sub,w,h){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#1f4a35';c.fillRect(0,0,W,H);c.strokeStyle='#c9a24a';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#efe6cc';c.textAlign='center';c.font='bold 28px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 18px Georgia';c.fillStyle='#d9c48e';c.fillText(sub,W/2,82)}},640,sub?104:70));
      return new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x1a2a20,emissiveIntensity:.35,roughness:.8}))}
    const shelfBooks=(ids,room,max)=>[...new Set([...ids,...(arrivals[room]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){
      const split=(key,ids,max)=>{const all=shelfBooks(ids,key,max),half=Math.ceil(all.length/2);return [all.slice(0,half),all.slice(half)]};
      const stories=split('railway-stories',OWN.stories,16),engineers=split('railway-engineers',OWN.engineers,16);
      return {groups:GROUPS.map(group=>({...group,books:group.key==='railway-stories'?stories[group.part]:group.key==='railway-engineers'?engineers[group.part]:shelfBooks(group.ids,group.key,group.max)})),
        found:shelfBooks([],'railway-signalman',1)}}

    // ---------- the door, in the Station Subway ----------
    // Hung in the subway's own group while it is built, so it goes when the subway is freed.
    function hangDoor(){
      const parent=subway?.root;if(door||!parent)return;
      const g=new THREE.Group();g.name='railway-room-door';g.position.set(DOOR.x-1260,0,DOOR.z);g.rotation.y=DOOR.yaw;parent.add(g);
      const data={type:'railway-door',title:'The Railway Room',author:'A green door with WAITING ROOM on its glass, and firelight behind it: the waiting room of a junction on a winter night, kept by the library for its books about railways.',action:'ENTER'};
      const marked=[],markDoor=(object,d)=>{object.userData=d;interactables.push(object);marked.push(object);return object};
      const hung=doorKit?.hang(g,{data,mark:markDoor,label:'WAITING ROOM',...DOOR_LOOK});
      if(!hung)markDoor(add(new THREE.BoxGeometry(1.2,2.4,.12),new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.6}),0,1.2,.06,g),data);
      // An enamel sign on a bracket over the door, standing out from the wall, so it is seen from along the passage.
      const tex=enamel([['WAITING ROOM',.55],['THE RAILWAY ROOM',.45]],512,160);
      // Two faces back to back, so it reads from either end of the passage.
      const signMat=new THREE.MeshStandardMaterial({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.3,roughness:.5});
      for(const k of [1,-1]){const sign=new THREE.Mesh(new THREE.PlaneGeometry(1.1,.34),signMat);sign.position.set(k*.006,2.7,.62);sign.rotation.y=k*Math.PI/2;g.add(sign);markDoor(sign,data)}
      const arm=new THREE.Mesh(new THREE.BoxGeometry(.03,.03,1.2),new THREE.MeshStandardMaterial({color:0x1d2320,metalness:.5,roughness:.5}));arm.position.set(0,2.9,.6);g.add(arm);
      door={g,marked};
    }
    function dropDoor(){
      if(!door)return;door.g.removeFromParent();for(const m of door.marked){const i=interactables.indexOf(m);if(i>=0)interactables.splice(i,1)}
      door.g.traverse(o=>{o.geometry?.dispose?.()});door=null}

    // ---------- the room ----------
    function buildRoom(){
      root=new THREE.Group();root.name='railway-room';const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      // Green matchboard to the dado, cream paint above, a brown line between; boards underfoot; a plain ceiling.
      const match=own(canvasTexture((c,W,H)=>{c.fillStyle='#2c5a40';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=32){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x,0,3,H);c.fillStyle='rgba(255,255,255,.07)';c.fillRect(x+3,0,2,H)}},256,128));
      match.wrapS=THREE.RepeatWrapping;match.repeat.set(6,1);
      const cream=std({color:0xd8ccad,roughness:.92}),green=std({color:0x9aa898,map:match,roughness:.7}),brown=std({color:0x4a2c18,roughness:.6}),
        iron=std({color:0x1d2320,roughness:.5,metalness:.5}),brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4}),wood=MAT.darkWood||std({color:0x3a2616,roughness:.7}),
        boards=MAT.wood||std({color:0x6a4a2c,roughness:.8}),black=std({color:0x121212,roughness:.6});
      box(w,.3,d,boards,cx,-.15,cz,root);box(w,.2,d,std({color:0xe6dcc2,roughness:1}),cx,h+.1,cz,root);
      for(const [bx,bz,bw,bd] of [[cx,z0,w,.3],[cx,z1,w,.3],[x0,cz,.3,d],[x1,cz,.3,d]]){box(bw,h,bd,cream,bx,h/2,bz,root);
        const dx=bw>bd?0:(bx<cx?.16:-.16),dz=bw>bd?(bz<cz?.16:-.16):0;box(bw>bd?bw:.02,1.2,bw>bd?.02:bd,green,bx+dx,.6,bz+dz,root);box(bw>bd?bw:.04,.06,bw>bd?.04:bd,brown,bx+dx,1.22,bz+dz,root);box(bw>bd?bw:.05,.12,bw>bd?.05:bd,brown,bx+dx,h-.06,bz+dz,root)}
      const sign=label('THE RAILWAY ROOM','A waiting room at a junction, on a winter night',2.6,.42);sign.position.set(cx,h-.5,z1-.17);sign.rotation.y=Math.PI;root.add(sign);mark(sign,card('sign'));
      buildFire(cx,z0,cream,black,brass,iron);
      buildClock(cx,z0+.53,brass);
      buildWindow(x1,cz-1.6,wood);
      buildInstrument(x1,cz+1.2,wood,brass);
      buildRocket(cx,cz+1.25,wood,brass,iron);
      bench=buildBench(cx,cz-2.15,0,iron,wood,'A bench by the fire','Sit by the fire and read one of the railway books while you wait.');
      const windowBench=buildBench(x1-.55,cz-1.6,Math.PI/2,iron,wood,'The bench under the window','Sit with the cutting behind you and read one of the railway books.');
      buildTable(cx-1.75,cz-2.15,wood);
      buildLamp(cx,h,cz-.4,brass);
      // Posters over the engineers' shelves, either side of the door; the noticeboard on the east wall, by the door.
      poster(cx-3.35,3.22,z1-.17,Math.PI,'rainhill');poster(cx+3.35,3.22,z1-.17,Math.PI,'kingstown');
      const board=box(1.1,.8,.04,std({color:0x5a3a22,roughness:.9}),x1-.17,1.75,cz+3.1,root);board.rotation.y=Math.PI/2;mark(board,card('societies'));
      const notices=own(canvasTexture((c,W,H)=>{c.fillStyle='#7a5a3a';c.fillRect(0,0,W,H);const sheets=[['#efe6cc',.08,.12,.4,.5,'TALYLLYN','1865 · 1951'],['#e8d8b0',.55,.1,.38,.42,'NOTICE','Volunteers wanted'],['#f2ead6',.12,.66,.36,.28,'SPECIALS','by steam'],['#e6dcc6',.56,.58,.36,.34,'SOCIETY','meets on Tuesdays']];
        for(const [col,x,y,sw,sh,t,s] of sheets){c.fillStyle=col;c.save();c.translate(W*(x+sw/2),H*(y+sh/2));c.rotate((x-.3)*.08);c.fillRect(-W*sw/2,-H*sh/2,W*sw,H*sh);c.fillStyle='#2a2018';c.textAlign='center';c.font=`bold ${Math.round(H*.07)}px Georgia`;c.fillText(t,0,-H*.02);c.font=`italic ${Math.round(H*.05)}px Georgia`;c.fillText(s,0,H*.07);c.fillStyle='#b8322a';c.beginPath();c.arc(0,-H*sh/2+6,4,0,7);c.fill();c.restore()}
        c.fillStyle='#efe6cc';c.font=`bold ${Math.round(H*.06)}px Georgia`;c.textAlign='center'},512,384));
      const front=add(own(new THREE.PlaneGeometry(1.02,.72)),std({map:notices,roughness:.9}),x1-.195,1.75,cz+3.1,root);front.rotation.y=-Math.PI/2;mark(front,card('societies'));
      // The shelves: dark wood, two rows, each under its label.
      const {groups,found}=catalogue(),geometry=own(new THREE.BoxGeometry(.5,.7,.1)),ROWS=[1.12,1.98];
      for(const group of groups){
        if(!group.books.length)continue;
        const per=Math.ceil(group.books.length/2),step=Math.min(.82,(group.length-.3)/per);
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{...shelfSpot(group,offset),y:ROWS[row]},geometry,group.key)});
        const s=shelfSpot(group,0,.3),rows=group.books.length>per?ROWS:ROWS.slice(0,1),top=rows.at(-1)+.55,sign=label(group.name,group.sub,Math.min(2.4,group.length-.2),.34);root.add(sign);
        if(group.wall==='north'||group.wall==='south'){for(const y of rows)box(group.length,.04,.3,wood,s.x,y-.37,s.z,root);block(s.x,s.z,group.length+.2,.6);
          sign.position.set(s.x,top,group.wall==='north'?z0+.17:z1-.17);sign.rotation.y=group.wall==='north'?0:Math.PI}
        else{for(const y of rows)box(.3,.04,group.length,wood,s.x,y-.37,s.z,root);block(s.x,s.z,.6,group.length+.2);sign.position.set(x0+.17,top,s.z);sign.rotation.y=Math.PI/2}
        mark(sign,{type:'railway-card',title:group.name.charAt(0)+group.name.slice(1).toLowerCase(),author:group.sub+'.',action:'READ'});
      }
      seatIds.splice(0,seatIds.length,...books.map(b=>b.userData.book.id));
      if(spectre)spectre.book=found[0]||null;spectre.bench=windowBench;
      if(wasFound())reveal(false);
      // The way back to the subway.
      const exit={type:'railway-exit',title:'Back to the Station Subway',author:'Out into the tiled subway, between the platform gates and the steps up to the Grand Hall.',action:'RETURN'};
      if(!doorKit?.hang(root,{data:exit,mark,x:cx,z:z1-.2,yaw:Math.PI,label:'THE STATION SUBWAY',onward:'towards the Grand Hall',own,...DOOR_LOOK}))mark(box(1.2,2.4,.14,wood,cx,1.2,z1-.2,root),exit);
      scene.add(root);
    }
    function shelfSpot(group,offset,inset=.28){
      const {cx,cz,w,d}=ROOM;
      if(group.wall==='south')return {x:cx+group.along-offset,z:cz+d/2-inset,yaw:Math.PI};
      if(group.wall==='north')return {x:cx+group.along+offset,z:cz-d/2+inset,yaw:0};
      return {x:cx-w/2+inset,z:cz+group.along+offset,yaw:Math.PI/2}}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.06;
      mesh.userData={type:'book',book,loaded:false,railway:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function poster(x,y,z,yaw,key){
      const map=own(canvasTexture((c,W,H)=>{
        const sky=c.createLinearGradient(0,0,0,H*.7);sky.addColorStop(0,key==='rainhill'?'#8fb4cf':'#6f8fae');sky.addColorStop(1,'#e8dcc0');c.fillStyle=sky;c.fillRect(0,0,W,H);
        const ground=H*.62;c.fillStyle=key==='rainhill'?'#6f8a4a':'#4f6f8f';c.fillRect(0,ground,W,H*.12);c.fillStyle='#5a4a3a';c.fillRect(0,ground+H*.06,W,H*.015);
        if(key==='rainhill'){// The Rocket at speed: yellow barrel, white chimney, a plume.
          const bx=W*.42,by=ground-H*.02;c.fillStyle='#e0b83a';c.fillRect(bx-W*.14,by-H*.1,W*.24,H*.07);c.fillStyle='#f4f0e6';c.fillRect(bx+W*.07,by-H*.27,W*.03,H*.18);
          c.fillStyle='#1c1c1c';c.beginPath();c.arc(bx+W*.05,by,H*.05,0,7);c.fill();c.beginPath();c.arc(bx-W*.11,by+H*.015,H*.03,0,7);c.fill();
          c.fillStyle='rgba(240,240,240,.8)';for(let i=0;i<6;i++){c.beginPath();c.arc(bx+W*(.08-i*.07),by-H*(.3+i*.015),H*(.03+i*.008),0,7);c.fill()}
          c.fillStyle='#7a5a3a';c.fillRect(bx-W*.36,by-H*.06,W*.14,H*.06)}
        else{// The sea at Kingstown, the harbour wall, a little train along the shore.
          c.fillStyle='#3a5a7a';c.fillRect(0,ground-H*.08,W,H*.08);c.fillStyle='#8a8070';c.fillRect(W*.55,ground-H*.12,W*.45,H*.04);
          for(let i=0;i<4;i++){c.fillStyle=i?'#6a3a2a':'#2a2a2a';c.fillRect(W*(.12+i*.12),ground-H*.06,W*.1,H*.06)}c.fillStyle='#2a2a2a';c.fillRect(W*.14,ground-H*.13,W*.02,H*.07);
          c.fillStyle='rgba(240,240,240,.75)';for(let i=0;i<4;i++){c.beginPath();c.arc(W*(.15+i*.05),ground-H*(.17+i*.02),H*(.025+i*.006),0,7);c.fill()}}
        c.fillStyle='#1c140e';c.fillRect(0,H*.74,W,H*.26);c.fillStyle='#efe6cc';c.textAlign='center';c.font=`bold ${Math.round(H*.07)}px Georgia`;
        c.fillText(key==='rainhill'?'RAINHILL':'DUBLIN & KINGSTOWN',W/2,H*.83);c.font=`italic ${Math.round(H*.05)}px Georgia`;c.fillStyle='#d9c48e';c.fillText(key==='rainhill'?'October 1829':'1834',W/2,H*.92);
        c.strokeStyle='#c9a24a';c.lineWidth=6;c.strokeRect(3,3,W-6,H-6)},300,420));
      const m=add(own(new THREE.PlaneGeometry(.66,.92)),std({map,roughness:.8,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.08}),x,y,z,root);m.rotation.y=yaw;mark(m,card(key))}
    function buildFire(cx,z0,cream,black,brass,iron){
      const g=new THREE.Group();g.position.set(cx,0,z0);root.add(g);
      box(2.2,ROOM.h,.5,cream,0,ROOM.h/2,.25,g);const surround=box(1.7,1.3,.12,black,0,.65,.53,g);box(2,.08,.36,black,0,1.34,.6,g);
      box(.8,.75,.1,std({color:0x050505,roughness:1}),0,.42,.6,g);box(1.4,.04,.5,std({color:0x3a3632,roughness:.9}),0,.02,.85,g);
      for(let i=0;i<4;i++)box(.7,.025,.025,iron,0,.18+i*.08,.66,g);
      const glowMat=std({color:0x2a0c04,emissive:0xff5a14,emissiveIntensity:1.3,roughness:.9}),coals=box(.6,.2,.16,glowMat,0,.22,.6,g);
      const fenderMat=brass;box(1.5,.08,.03,fenderMat,0,.06,1.05,g);for(const sx of [-1,1])box(.03,.08,.45,fenderMat,sx*.74,.06,.83,g);
      for(const m of [surround,coals])mark(m,card('fire'));block(cx,z0+.55,2.3,1.2);fire={glowMat}}
    // The station clock over the mantel: a white dial in a black case, its hands set to the reader's own time.
    function buildClock(x,z,brass){
      const g=new THREE.Group();g.position.set(x,2.42,z+.06);root.add(g);
      const face=own(canvasTexture((c,W,H)=>{c.fillStyle='#f4efe2';c.beginPath();c.arc(W/2,H/2,W/2-4,0,7);c.fill();c.strokeStyle='#1a1a1a';c.lineWidth=10;c.stroke();c.fillStyle='#1a1a1a';c.textAlign='center';c.textBaseline='middle';
        c.font=`bold ${Math.round(W*.09)}px Georgia`;const R=['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'];R.forEach((t,i)=>{const a=i/12*Math.PI*2;c.fillText(t,W/2+Math.sin(a)*W*.36,H/2-Math.cos(a)*H*.36)});
        for(let i=0;i<60;i++){const a=i/60*Math.PI*2,r1=W*.45,r2=i%5?W*.43:W*.41;c.lineWidth=i%5?2:4;c.beginPath();c.moveTo(W/2+Math.sin(a)*r1,H/2-Math.cos(a)*r1);c.lineTo(W/2+Math.sin(a)*r2,H/2-Math.cos(a)*r2);c.stroke()}
        c.font=`italic ${Math.round(W*.045)}px Georgia`;c.fillText('THE LIBRARY RAILWAY',W/2,H*.68)},256,256));
      const dial=add(own(new THREE.CircleGeometry(.34,40)),std({map:face,roughness:.5,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.12}),0,0,.04,g);mark(dial,card('clock'));
      const rim=add(own(new THREE.TorusGeometry(.35,.035,8,40)),std({color:0x141414,roughness:.4}),0,0,.04,g);mark(rim,card('clock'));
      const handMat=std({color:0x111111,roughness:.5}),hour=new THREE.Group(),minute=new THREE.Group();hour.position.z=minute.position.z=.05;g.add(hour,minute);
      box(.025,.18,.01,handMat,0,.08,0,hour);box(.016,.28,.01,handMat,0,.12,.004,minute);cyl(.02,.02,.02,brass,0,0,.06,g).rotation.x=Math.PI/2;
      clock={hour,minute}}
    function setClock(){if(!clock)return;const now=new Date(),m=now.getMinutes()+now.getSeconds()/60,hh=(now.getHours()%12)+m/60;clock.minute.rotation.z=-m/60*Math.PI*2;clock.hour.rotation.z=-hh/12*Math.PI*2}
    // The window on the cutting: dripping rock either side, the rails, the tunnel's black mouth and the red light by it.
    function cuttingView(c,W,H){
      const sky=c.createLinearGradient(0,0,0,H*.3);sky.addColorStop(0,'#0b1220');sky.addColorStop(1,'#1d2a3c');c.fillStyle=sky;c.fillRect(0,0,W,H);
      c.fillStyle='#f0ead8';c.beginPath();c.arc(W*.3,H*.09,H*.035,0,7);c.fill();
      const vx=W*.62,vy=H*.55;
      c.fillStyle='#1a1c1e';c.beginPath();c.moveTo(0,0);c.lineTo(W*.22,0);c.lineTo(vx-W*.08,vy-H*.2);c.lineTo(vx-W*.08,vy+H*.08);c.lineTo(0,H);c.fill();
      c.beginPath();c.moveTo(W,0);c.lineTo(W*.86,0);c.lineTo(vx+W*.08,vy-H*.2);c.lineTo(vx+W*.08,vy+H*.08);c.lineTo(W,H);c.fill();
      let k=3;const r=()=>(k=(k*9301+49297)%233280)/233280;c.strokeStyle='rgba(120,130,135,.25)';c.lineWidth=2;for(let i=0;i<70;i++){const x=r()*W,y=r()*H;if(Math.abs(x-vx)<W*.09&&y>H*.3)continue;c.beginPath();c.moveTo(x,y);c.lineTo(x+(r()-.5)*30,y+r()*40);c.stroke()}
      c.fillStyle='#2c2a26';c.beginPath();c.moveTo(vx-W*.08,vy+H*.08);c.lineTo(vx+W*.08,vy+H*.08);c.lineTo(W*.95,H);c.lineTo(W*.05,H);c.fill();
      // The tunnel: a heavy stone portal round a black arch.
      c.fillStyle='#34322e';c.fillRect(vx-W*.07,vy-H*.2,W*.14,H*.28);c.fillStyle='#000';c.beginPath();c.moveTo(vx-W*.04,vy+H*.08);c.lineTo(vx-W*.04,vy-H*.06);c.arc(vx,vy-H*.06,W*.04,Math.PI,0);c.lineTo(vx+W*.04,vy+H*.08);c.fill();
      c.strokeStyle='#8a847a';c.lineWidth=2;for(const s of [-1,1]){c.beginPath();c.moveTo(vx+s*W*.012,vy+H*.08);c.lineTo(W*(.5+s*.2),H);c.stroke();c.beginPath();c.moveTo(vx+s*W*.03,vy+H*.08);c.lineTo(W*(.5+s*.42),H);c.stroke()}
      // The red light on its post, short of the tunnel.
      c.fillStyle='#141414';c.fillRect(W*.515,H*.42,W*.008,H*.3);const g=c.createRadialGradient(W*.519,H*.42,1,W*.519,H*.42,W*.06);g.addColorStop(0,'rgba(255,60,40,1)');g.addColorStop(.25,'rgba(220,40,30,.55)');g.addColorStop(1,'rgba(200,30,20,0)');c.fillStyle=g;c.fillRect(W*.4,H*.3,W*.24,H*.24);
      c.fillStyle='rgba(200,210,220,.35)';c.font=`italic ${Math.round(H*.035)}px Georgia`;c.textAlign='right';c.fillText('painted for the library',W*.98,H*.97)}
    // The figure by the red light: the left arm across the face; the right arm is a separate piece, so it can wave.
    function figureTexture(c,W,H){c.fillStyle='#050608';c.beginPath();c.ellipse(W*.5,H*.14,W*.13,H*.08,0,0,7);c.fill();c.fillRect(W*.32,H*.2,W*.36,H*.45);
      c.beginPath();c.moveTo(W*.32,H*.62);c.lineTo(W*.26,H);c.lineTo(W*.46,H);c.lineTo(W*.5,H*.66);c.lineTo(W*.54,H);c.lineTo(W*.74,H);c.lineTo(W*.68,H*.62);c.fill();
      c.lineWidth=W*.12;c.lineCap='round';c.strokeStyle='#050608';c.beginPath();c.moveTo(W*.35,H*.26);c.lineTo(W*.52,H*.34);c.lineTo(W*.58,H*.15);c.stroke()}
    function armTexture(c,W,H){c.lineWidth=W*.5;c.lineCap='round';c.strokeStyle='#050608';c.beginPath();c.moveTo(W*.5,H*.92);c.lineTo(W*.5,H*.1);c.stroke()}
    function buildWindow(x1,z,wood){
      const g=new THREE.Group();g.position.set(x1-.16,1.85,z);g.rotation.y=-Math.PI/2;root.add(g);const PW=2.6,PH=1.6;
      const view=own(canvasTexture(cuttingView,1024,640));
      const pane=add(own(new THREE.PlaneGeometry(PW,PH)),own(new THREE.MeshBasicMaterial({map:view})),0,0,0,g);mark(pane,{...card('window'),key:'window'});
      for(let i=0;i<=3;i++)box(.07,PH+.1,.06,wood,-PW/2+i*PW/3,0,.03,g);for(const y of [-PH/2,0,PH/2])box(PW+.1,y?.08:.04,.06,wood,0,y,.03,g);box(PW+.3,.06,.24,wood,0,-PH/2-.07,.1,g);
      // The figure, small and far off, beside the red light (at 0.52 across and 0.42 down the view).
      const u=.535,v=.47,fw=.09,fh=.2,fx=(u-.5)*PW,fy=(.5-v)*PH-fh/2+.06;
      const bodyMat=own(new THREE.MeshBasicMaterial({map:own(canvasTexture(figureTexture,64,128)),transparent:true,opacity:0,depthWrite:false})),armMat=own(new THREE.MeshBasicMaterial({map:own(canvasTexture(armTexture,16,64)),transparent:true,opacity:0,depthWrite:false}));
      const body=add(own(new THREE.PlaneGeometry(fw,fh)),bodyMat,fx,fy,.005,g);const shoulder=new THREE.Group();shoulder.position.set(fx+fw*.17,fy+fh*.3,.006);g.add(shoulder);
      add(own(new THREE.PlaneGeometry(fw*.25,fh*.42)),armMat,0,fh*.19,0,shoulder);body.visible=shoulder.visible=false;
      spectre={body,shoulder,bodyMat,armMat,t:-1,found:false,book:null,copy:null,bench:null}}
    // The single-needle instrument on its bracket south of the window, with the bell on top that should be rung from
    // the next station.
    function buildInstrument(x1,z,wood,brass){
      const g=new THREE.Group();g.position.set(x1-.25,1.5,z);g.rotation.y=-Math.PI/2;root.add(g);const data={...card('instrument'),key:'instrument'};
      box(.5,.04,.3,wood,0,-.3,.02,g);const case_=box(.34,.5,.16,std({color:0x4a2416,roughness:.45}),0,0,0,g);mark(case_,data);
      const dial=own(canvasTexture((c,W,H)=>{c.fillStyle='#efe6d0';c.fillRect(0,0,W,H);c.fillStyle='#1a1a1a';c.textAlign='center';c.font='bold 20px Georgia';c.fillText('UP LINE',W/2,30);c.font='16px Georgia';c.fillText('BLOCK',W*.22,H*.8);c.fillText('CLEAR',W*.78,H*.8);c.strokeStyle='#1a1a1a';c.lineWidth=2;c.beginPath();c.arc(W/2,H*.62,W*.35,Math.PI*1.15,Math.PI*1.85);c.stroke()},192,192));
      mark(add(own(new THREE.PlaneGeometry(.24,.24)),std({map:dial,roughness:.5}),0,.06,.081,g),data);
      const needle=new THREE.Group();needle.position.set(0,.03,.088);g.add(needle);box(.008,.13,.004,std({color:0x111111}),0,.055,0,needle);
      const dome=add(own(new THREE.SphereGeometry(.07,16,8,0,Math.PI*2,0,Math.PI/2)),brass,0,.25,0,g);mark(dome,data);
      const hammer=new THREE.Group();hammer.position.set(.09,.25,0);g.add(hammer);box(.01,.08,.01,brass,0,.04,0,hammer);add(own(new THREE.SphereGeometry(.016,8,6)),brass,0,.085,0,hammer);
      bell={hammer,needle,data}}
    function buildRocket(x,z,wood,brass,iron){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);const data=card('rocket');
      mark(box(1.6,.9,.7,wood,0,.45,0,g),data);box(1.66,.05,.76,wood,0,.92,0,g);block(x,z,1.8,.9);
      const glass=std({color:0xd9efe6,transparent:true,opacity:.08,roughness:.05,depthWrite:false});mark(box(1.5,.62,.6,glass,0,.95+.31,0,g),data);
      for(const sx of [-1,1])for(const sz of [-1,1])box(.03,.62,.03,wood,sx*.75,1.26,sz*.3,g);box(1.54,.03,.64,wood,0,1.57,0,g);
      const yellow=std({color:0xd9a72a,roughness:.5}),white=std({color:0xeeeae0,roughness:.5}),black=std({color:0x161616,roughness:.5}),copper=std({color:0xb06a3a,metalness:.5,roughness:.4});
      const m=new THREE.Group();m.position.set(.12,.95,0);g.add(m);
      for(const sz of [-1,1])box(1.35,.01,.012,iron,-.12,.005,sz*.07,m);
      // Two large driving wheels at the front, two small at the back under the firebox.
      for(const sz of [-1,1]){const big=cyl(.12,.12,.014,black,.22,.12,sz*.075,m,20);big.rotation.x=Math.PI/2;const small=cyl(.065,.065,.014,black,-.12,.065,sz*.075,m,16);small.rotation.x=Math.PI/2;
        const cyl_=cyl(.018,.018,.2,copper,-.03,.2,sz*.09,m,8);cyl_.rotation.z=Math.PI/2-.6;box(.18,.006,.006,iron,.08,.15,sz*.095,m).rotation.z=-.25}
      const boiler=cyl(.07,.07,.34,yellow,.03,.26,0,m,18);boiler.rotation.z=Math.PI/2;box(.1,.14,.12,copper,-.18,.22,0,m);
      cyl(.025,.03,.36,white,.2,.5,0,m,12);cyl(.034,.025,.03,white,.2,.69,0,m,12);
      // The tender: a water barrel on a little four-wheeled wagon.
      const t=new THREE.Group();t.position.set(-.48,0,0);m.add(t);box(.3,.05,.16,wood,0,.1,0,t);for(const sx of [-.1,.1])for(const sz of [-1,1]){const wh=cyl(.045,.045,.012,black,sx,.045,sz*.075,t,12);wh.rotation.x=Math.PI/2}
      const barrel=cyl(.055,.055,.2,wood,0,.18,0,t,14);barrel.rotation.z=Math.PI/2;
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a24a';c.fillRect(0,0,W,H);c.strokeStyle='#5a3d16';c.lineWidth=3;c.strokeRect(3,3,W-6,H-6);c.fillStyle='#2a1a08';c.textAlign='center';c.font='bold 24px Georgia';c.fillText('ROCKET · 1829',W/2,H/2+8)},256,56));
      mark(add(own(new THREE.PlaneGeometry(.36,.08)),std({map:plate,roughness:.4,metalness:.3}),0,.6,.352,g),data)}
    function buildBench(x,z,yaw,iron,wood,title,author){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);const parts=[];
      for(const sx of [-.78,.78]){parts.push(box(.06,.45,.5,iron,sx,.23,0,g));parts.push(box(.06,.5,.06,iron,sx,.68,.22,g))}
      for(let i=0;i<4;i++)parts.push(box(1.7,.03,.09,wood,0,.46,.17-i*.11,g));for(let i=0;i<3;i++)parts.push(box(1.7,.08,.03,wood,0,.62+i*.13,.25,g));
      const ax=Math.abs(Math.cos(yaw))>.5;block(x,z,ax?1.8:.65,ax?.65:1.8);for(const part of parts)ours.push(part);
      registerSeat?.(parts,g,new THREE.Vector3(0,1.15,-.05),yaw,{title,author,bookIds:seatIds});return g}
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);cyl(.3,.3,.04,wood,0,.62,0,g,20);cyl(.04,.05,.6,wood,0,.31,0,g,8);cyl(.2,.22,.04,wood,0,.02,0,g,16);block(x,z,.65,.65);
      const cover=own(canvasTexture((c,W,H)=>{c.fillStyle='#7a2a1e';c.fillRect(0,0,W,H);c.fillStyle='#e8d6a0';c.textAlign='center';c.font='bold 20px Georgia';c.fillText('BRADSHAW’S',W/2,50);c.font='15px Georgia';c.fillText('RAILWAY GUIDE',W/2,76);c.font='italic 13px Georgia';c.fillText('Great Britain & Ireland',W/2,104);c.fillText('Price Sixpence',W/2,H-30)},192,256));
      const book=box(.18,.03,.24,std({map:cover,color:0xffffff,roughness:.8}),-.06,.655,0,g);book.rotation.y=.3;mark(book,card('bradshaw'));
      const ticket=own(canvasTexture((c,W,H)=>{c.fillStyle='#d9c27a';c.fillRect(0,0,W,H);c.fillStyle='#1a1a1a';c.textAlign='center';c.font='bold 14px Georgia';c.fillText('3RD CLASS',W/2,18);c.font='12px Georgia';c.fillText('GRAND HALL',W/2,38);c.fillText('to',W/2,52);c.fillText('ANYWHERE',W/2,66);c.font='bold 13px monospace';c.fillText('No. 0427',W/2,H-10)},96,160));
      const t=add(own(new THREE.PlaneGeometry(.06,.1)),std({map:ticket,roughness:.8}),.15,.643,.08,g);t.rotation.x=-Math.PI/2;t.rotation.z=-.4;mark(t,card('ticket'))}
    function buildLamp(x,h,z,brass){
      const g=new THREE.Group();g.position.set(x,h-.7,z);root.add(g);cyl(.008,.008,.6,brass,0,.4,0,g,4);
      const shade=add(own(new THREE.SphereGeometry(.16,16,10)),std({color:0xfff3d8,emissive:0xffd9a0,emissiveIntensity:1.4,roughness:.3}),0,0,0,g);mark(shade,card('lamp'));
      cyl(.04,.06,.08,brass,0,.18,0,g,10);
      const light=new THREE.PointLight(0xffd2a0,5,16,1.6);light.position.set(x,h-.9,z);root.add(light);g.userData.light=light}

    // ---------- the Signal-Man ----------
    function reveal(announce=true){
      if(!spectre||spectre.found)return;spectre.found=true;
      if(spectre.book&&!spectre.copy&&spectre.bench){const geometry=own(new THREE.BoxGeometry(.5,.7,.1));spectre.copy=placeBook(spectre.book,{x:.3,y:.5,z:0,yaw:0,tilt:-Math.PI/2},geometry,'railway-signalman',spectre.bench);spectre.copy.scale.set?.(.7,.7,.7)}
      if(bell)bell.data.author=CARDS.found[1],bell.data.title=CARDS.found[0];
      if(announce)playSample?.('pageTurn',.6,.8)}
    function ringing(){return time<ringUntil}
    function look(){
      if(!spectre)return;
      if(spectre.found||!(ringing()||time-ringUntil<10)){showNotice(`${CARDS.window[0]}: ${CARDS.window[1]}`,11);return}
      if(spectre.t>=0)return;spectre.t=0;spectre.body.visible=spectre.shoulder.visible=true;ringUntil=-1e9;
      showNotice(`By the red light at the tunnel’s mouth someone is standing. A voice comes up the cutting, hoarse with shouting: ${q('halloa')}`,7)}
    const STEPS=[[5,()=>showNotice(`${q('lookout')} The left arm is across the face; the right arm waves, violently.`,7)],
      [11,()=>showNotice(`It is the action of an arm gesticulating with the utmost passion and vehemence: ${q('clear')}`,8)],
      [18,()=>{reveal(true);try{storage?.setItem(FOUND_KEY,'1')}catch(e){}analytics?.track('Secret Found',{secret:'railway-signalman'});
        showNotice(spectre.book?`There is nobody by the red light now. On the bench under the window lies a book that was not there before: ${spectre.book.title}, which holds Dickens’s story of the Signal-Man.`:'There is nobody by the red light now.',12)}]];
    function haunt(dt){
      if(!spectre||spectre.t<0)return;const before=spectre.t;spectre.t+=dt;for(const [at,run] of STEPS)if(before<at&&spectre.t>=at)run();
      const t=spectre.t,o=t<1.5?t/1.5:t<15?1:Math.max(0,1-(t-15)/2);spectre.bodyMat.opacity=spectre.armMat.opacity=o*.95;
      spectre.shoulder.rotation.z=isReduced()?.6:.6+Math.sin(t*9)*.55;
      if(t>18){spectre.t=-1;spectre.body.visible=spectre.shoulder.visible=false}}
    function ring(t){
      if(!bell)return;
      if(!spectre?.found&&t>=nextRing&&spectre?.t<0){ringUntil=t+6;nextRing=t+70+Math.random()*40;
        if(!heardRing){heardRing=true;showNotice('The little bell on the telegraph instrument stirs. It makes no sound.',6)}}
      const r=ringing()&&!isReduced();bell.hammer.rotation.z=r?Math.sin(t*46)*.18:0;bell.needle.rotation.z=r?Math.sin(t*3.1)*.5:Math.sin(t*.4)*.04}

    // ---------- walking ----------
    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(x-r<ROOM.cx-ROOM.w/2+.4||x+r>ROOM.cx+ROOM.w/2-.4||z-r<ROOM.cz-ROOM.d/2+.4||z+r>ROOM.cz+ROOM.d/2-.4)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.1,0);playSample?.('doorOpen',.7,.8);lastInside=time;nextRing=time+25+Math.random()*15;
      showNotice('The Railway Room: a junction’s waiting room on a winter night, the fire made up and the gas lit. Railway stories either side of the fire, the lines on your left, the engineers by the door, and the Rocket under glass.',10);
      analytics?.track('Room Explored',{room:'railway-room'})}
    function leave(){subway?.build?.();move(DOOR.x-.9,DOOR.z,Math.PI/2);playSample?.('doorOpen',.7,.85);showNotice('The Station Subway again: the platform gates to the south, the steps up to the Grand Hall to the north.',5)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('railway-'))return false;
      if(data.type==='railway-door'){through(data,enter);return true}
      if(data.type==='railway-exit'){through(data,leave);return true}
      if(data.key==='window'){look();return true}
      if(data.key==='instrument'&&ringing()&&!spectre?.found){showNotice(`The bell is quivering, and there is no sound at all. ${q('bell')}. The signalman always went to the door to look out.`,9);return true}
      if(data.type==='railway-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>300?17:data.author.length>140?12:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;fire=null;clock=null;bell=null;spectre=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const x=player.pos.x,z=player.pos.z,inside=contains(x,z);
      if(subway){if(subway.built)hangDoor();else dropDoor()}
      const near=!!door&&Math.hypot(x-DOOR.x,z-DOOR.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!inside||!root)return;
      if(t-lastInside>2)nextRing=Math.max(nextRing,t+25);lastInside=t;
      setClock();ring(t);haunt(dt);
      if(fire)fire.glowMat.emissiveIntensity=1.2+Math.sin(t*5.3)*.2+Math.sin(t*12.9)*.1}
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,door:DOOR,room:ROOM,groups:GROUPS,own:OWN,quotes:QUOTES,cards:CARDS,seatBooks:seatIds,
      ringNow(){ringUntil=time+6},
      get built(){return !!root},get doorHung(){return !!door},get books(){return books.slice()},get found(){return !!spectre?.found||wasFound()},get haunting(){return !!spectre&&spectre.t>=0},get ringing(){return ringing()},
      zoneAt:(x,z)=>contains(x,z)?'railway-room':null};
  };
})();
