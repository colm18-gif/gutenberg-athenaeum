// The library lived in (11 December 2026, the owner's wish): small signs, all invented, that other people use the
// Grand Hall and its wings. None of it is real visitor data, and none of it adds a light.
//   1. Places left a moment ago: at two of three seats, a book left open face down (a real book: READ opens it), and by
//      chance reading glasses, a cup of tea (steaming, or gone cold with a ring on the wood), a scarf over the chair, the
//      chair turned out from the table.
//   2. Books not where they should be: spines pulled out on the shelves, a gap with a BEING READ slip, a pile waiting to
//      be reshelved on the end of a wing table. Different every visit.
//   3. A reshelving trolley, half full, with the librarian's route for the night on a slip; it stands in a different
//      wing on different nights.
//   4. The staff: a cardigan over the librarian's chair on the gallery and, beside it, a side table with a kettle, a
//      biscuit tin, a desk calendar and a date stamp set to today; some nights a card, BACK IN 5 MINUTES.
//   5. A notice board on the hall's south wall: a reading circle, a lost glove, a chess problem, tonight at the Picture Palace, and a
//      notice for the season. Each opens a book or a room.
//   6. Wear: paler patches on the floor in front of the doors readers use most.
//   7. A reading lamp left on by the north windows (a lit shade and a pool of light, no light of its own); it can be
//      switched off.
// Everything is in the hall and its wings, which are built at startup and never freed.
window.createLivedIn=function({THREE,scene,interactables,canvasTexture,bookMaterial,books,seats,shelfBooks,collider,showNotice,showCard,
  openBook,roomLink,sound,storage=window.localStorage,now=()=>new Date(),random=Math.random}){
  const parts=[],steam=[],own=[],tmp=new THREE.Vector3();
  const pick=list=>list[Math.floor(random()*list.length)];
  const shuffle=list=>{const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const std=(o)=>{const m=new THREE.MeshStandardMaterial(o);own.push(m);return m};
  const geo=g=>{own.push(g);return g};
  function mesh(geometry,material,x,y,z,parent=scene){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);parts.push(m);return m}
  function look(m,data){m.userData={type:'lived-in',action:'LOOK',...data};interactables.push(m);return m}
  const d=now(),month=d.getMonth()+1,day=d.getDate();

  // ── Shared things ───────────────────────────────────────────────────────────────────────────────────────────────
  const china=std({color:0xf3eee2,roughness:.35}),tea=std({color:0x6b3a1c,roughness:.2}),gilt=std({color:0xc9a24a,metalness:.7,roughness:.35}),
    tortoise=std({color:0x4a2a14,roughness:.4}),paper=std({color:0xf1e7cf,roughness:.9});
  const ringTexture=canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='rgba(70,38,16,.55)';c.lineWidth=W*.06;c.beginPath();c.arc(W/2,H/2,W*.36,0,Math.PI*2);c.stroke();
    c.strokeStyle='rgba(70,38,16,.25)';c.lineWidth=W*.03;c.beginPath();c.arc(W/2+W*.03,H/2,W*.33,0,Math.PI*1.3);c.stroke()},64,64);
  const steamTexture=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},64,64);
  own.push(ringTexture,steamTexture);

  // A book left open, face down: two boards and a fat block of pages, like a little roof.
  function openBookFaceDown(book,x,y,z,yaw){
    const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);parts.push(g);
    const cover=bookMaterial?bookMaterial(book):std({color:0x6d2529,roughness:.7}),pages=paper,W=.56,L=.78,tilt=.32;
    const data={title:book.title,author:`${book.author}. Left open, face down, a moment ago.`,action:'READ',
      act:()=>{if(!openBook(book.id))showNotice(`${book.title}: whoever was reading it has kept their place.`,4)}};
    for(const s of [-1,1]){const leaf=mesh(geo(new THREE.BoxGeometry(W,.025,L)),cover,s*W/2*Math.cos(tilt),.03+W/2*Math.sin(tilt),0,g);leaf.rotation.z=-s*tilt;look(leaf,data);
      const block=mesh(geo(new THREE.BoxGeometry(W*.94,.07,L*.95)),pages,s*W/2*Math.cos(tilt),.0+W/2*Math.sin(tilt)-.03,0,g);block.rotation.z=-s*tilt;look(block,data)}
    return g}
  function glasses(x,y,z,yaw){
    const g=new THREE.Group();g.position.set(x,y+.012,z);g.rotation.y=yaw;scene.add(g);parts.push(g);
    const rim=geo(new THREE.TorusGeometry(.075,.011,6,18)),data={title:'A pair of reading glasses',author:'Tortoiseshell, folded, left beside the book. Their owner cannot be far.'};
    for(const s of [-1,1]){const r=mesh(rim,tortoise,s*.09,0,0,g);r.rotation.x=-Math.PI/2;look(r,data);const arm=mesh(geo(new THREE.BoxGeometry(.012,.01,.2)),tortoise,s*.15,0,-.1,g);arm.rotation.y=s*.5}
    mesh(geo(new THREE.BoxGeometry(.06,.01,.012)),tortoise,0,0,0,g);return g}
  function cupOfTea(x,y,z,warm){
    const g=new THREE.Group();g.position.set(x,y,z);scene.add(g);parts.push(g);
    const data=warm?{title:'A cup of tea',author:'Still warm. Somebody means to come back for it.'}:{title:'A cup of tea, gone cold',author:'Left long enough to leave a ring on the table.'};
    look(mesh(geo(new THREE.CylinderGeometry(.16,.15,.018,20)),china,0,.009,0,g),data);
    look(mesh(geo(new THREE.CylinderGeometry(.095,.07,.13,18,1,true)),china,0,.083,0,g),data).material.side=THREE.DoubleSide;
    mesh(geo(new THREE.CylinderGeometry(.07,.07,.012,16)),china,0,.024,0,g);
    mesh(geo(new THREE.CylinderGeometry(.088,.088,.004,18)),tea,0,warm?.13:.11,0,g);
    const handle=mesh(geo(new THREE.TorusGeometry(.04,.011,6,12,Math.PI)),china,.1,.085,0,g);handle.rotation.z=-Math.PI/2;
    mesh(geo(new THREE.TorusGeometry(.094,.006,4,20)),gilt,0,.148,0,g).rotation.x=Math.PI/2;
    if(warm)for(let i=0;i<4;i++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:steamTexture,transparent:true,depthWrite:false,opacity:0}));own.push(s.material);
      s.raycast=()=>{};s.position.set(0,.16,0);s.scale.setScalar(.12);g.add(s);steam.push({s,phase:i/4,base:g})}
    else{const ring=mesh(geo(new THREE.PlaneGeometry(.34,.34)),std({map:ringTexture,transparent:true,depthWrite:false,roughness:1}),.34,.002,.1,g);ring.rotation.x=-Math.PI/2}
    return g}
  // A scarf (or a cardigan) over the back of a chair: found from the chair itself, its tallest part being the back.
  function drape(group,{color,stripe,title,author,long=.75}){
    group.updateWorldMatrix(true,true);let back=null,best=0;
    group.traverse(o=>{if(!o.isMesh)return;const b=new THREE.Box3().setFromObject(o),h=b.max.y-b.min.y;if(h>best){best=h;back=b}});
    if(!back)return null;
    const sx=back.max.x-back.min.x,sz=back.max.z-back.min.z,acrossX=sx>sz,thin=acrossX?sz:sx,c=back.getCenter(new THREE.Vector3());
    const tex=canvasTexture((g,W,H)=>{g.fillStyle=color;g.fillRect(0,0,W,H);if(stripe){g.fillStyle=stripe;for(let y=6;y<H;y+=22)g.fillRect(0,y,W,7)}
      g.globalAlpha=.18;g.fillStyle='#000';for(let x=0;x<W;x+=4)g.fillRect(x,0,1,H)},64,128);own.push(tex);
    const mat=std({map:tex,roughness:.97,side:THREE.DoubleSide}),w=.42,data={title,author};
    const top=back.max.y,face=(s)=>{const off=thin/2+.025;return acrossX?[c.x+(s*.18),top,c.z+s*off]:[c.x+s*off,top,c.z+(s*.18)]};
    const cap=mesh(geo(new THREE.BoxGeometry(acrossX?w:thin+.06,.03,acrossX?thin+.06:w)),mat,acrossX?c.x+.18:c.x,top+.012,acrossX?c.z:c.z+.18);look(cap,data);
    for(const [s,len] of [[-1,long],[1,long*.7]]){const [x,,z]=face(s);const hang=mesh(geo(new THREE.BoxGeometry(acrossX?w:.03,len,acrossX?.03:w)),mat,x,top-len/2,z);
      hang.rotation[acrossX?'x':'z']=s*.05;look(hang,data)}
    return cap}

  // ── 1. Places left a moment ago ────────────────────────────────────────────────────────────────────────────────
  // Each place is a seat: the book lies face down on it where its reader got up, their glasses beside it, the cup on
  // the floor by the chair. (The wing tables stand at the reader's eye level, so nothing is left on them.)
  const seatAt=(title,x)=>seats.find(s=>{if(s.title!==title)return false;if(x==null)return true;s.group.getWorldPosition(tmp);return Math.abs(tmp.x-x)<.6});
  function seatTop(group){group.updateWorldMatrix(true,true);let best=null,area=0;
    group.traverse(o=>{if(!o.isMesh)return;const b=new THREE.Box3().setFromObject(o),h=b.max.y-b.min.y,a=(b.max.x-b.min.x)*(b.max.z-b.min.z);if(h<.7&&a>area){area=a;best=b}});
    if(!best)return null;const x=(best.min.x+best.max.x)/2,z=(best.min.z+best.max.z)/2;let y=best.max.y;
    // The widest low part is often the frame or base; a cushion on it is narrower and higher. Sit on whatever is on top.
    group.traverse(o=>{if(!o.isMesh)return;const b=new THREE.Box3().setFromObject(o);if(b.max.y-b.min.y<.7&&b.min.x<x&&b.max.x>x&&b.min.z<z&&b.max.z>z)y=Math.max(y,b.max.y)});
    return {x,y,z}}
  const PLACES=[
    {key:'west-chair',seat:'A worn catalogue chair',x:-28,cup:[-29.5,0,-.35],turn:-.24},
    {key:'east-chair',seat:'A plain reading chair',x:28,cup:[29.5,0,-.35],turn:.24},
    {key:'fireside',seat:'A fireside Victorian armchair',x:-16.6,bench:true,cup:[-15.4,0,-23.1]},
    {key:'window-west',seat:'A rain-window seat',x:4,bench:true,cup:[5.5,0,-27.7]},
    {key:'window-east',seat:'A rain-window seat',x:12,bench:true,cup:[10.5,0,-27.7]}
  ];
  const readable=books.filter(b=>b&&b.id&&b.title&&!b.secret&&b.textUrl!==null);
  const left=shuffle(PLACES).slice(0,3),SCARVES=[['#7a2630','#c9a24a'],['#2f4b3a',null],['#25324d','#b9c2d6'],['#6d5a3a',null]];
  for(const place of left){
    const book=pick(readable),seat=seatAt(place.seat,place.x),top=seat&&seatTop(seat.group);if(!book||!top)continue;
    const yaw=(seat.yaw||0)+(random()-.5)*.6,g=openBookFaceDown(book,top.x+(random()-.5)*.2,top.y+.005,top.z+(random()-.5)*.15,yaw);g.scale.setScalar(.85);
    if(random()<.55)glasses(top.x+.42*Math.cos(yaw),top.y,top.z-.42*Math.sin(yaw),random()*2);
    if(random()<.8){const [x,y,z]=place.cup;cupOfTea(x,y,z,random()<.5)}
    if(!place.bench&&random()<.7){const [color,stripe]=pick(SCARVES);drape(seat.group,{color,stripe,title:'A scarf over the chair',author:'Hung there by someone who meant to come straight back.'})}
    if(place.turn&&random()<.7)seat.group.rotation.y+=place.turn;
  }

  // ── 2. Books not where they should be ──────────────────────────────────────────────────────────────────────────
  // Only books standing in the hall's own bookcases, as built: a group's child, at the shelf front, never a secret one.
  const shelved=shuffle((shelfBooks?.()||[]).filter(bm=>{const h=bm.userData?.home;if(!h||!h.parent||h.parent===scene||bm.userData.secret||bm.userData.readingStand)return false;
    if(Math.abs(h.position.z-.48)>.08)return false;bm.getWorldPosition(tmp);return Math.abs(tmp.x)<40&&tmp.z>-30&&tmp.z<31&&tmp.y<8}));
  const pulled=shelved.slice(0,12),moved=shelved.slice(12,15),gapped=shelved[15];
  for(const bm of pulled){const out=.26+random()*.22;bm.position.z+=out;bm.userData.home.position.z+=out}
  // The pile: on the floor at the end of a wing table, the wing chosen by the night.
  const pile={x:(random()<.5?-1:1)*31.3,y:0,z:-3.2};
  moved.forEach((bm,i)=>{scene.attach(bm);bm.scale.setScalar(.62);bm.position.set(pile.x+(random()-.5)*.08,pile.y+.1+i*.195,pile.z+(random()-.5)*.08);
    bm.quaternion.setFromEuler(new THREE.Euler(-Math.PI/2,(random()-.5)*.5,0,'YXZ'));bm.userData.home={parent:scene,position:bm.position.clone(),quaternion:bm.quaternion.clone(),scale:.62}});
  if(moved.length){const slip=mesh(geo(new THREE.BoxGeometry(.44,.012,.3)),std({map:slipTexture('TO BE RESHELVED','In the morning.'),roughness:.9}),pile.x+.35,pile.y+.1+moved.length*.195,pile.z+.25);
    slip.rotation.y=.3;look(slip,{title:'To be reshelved',author:`A pile of ${moved.length} on the floor by the table: ${moved.map(b=>b.userData.book?.title).filter(Boolean).join('; ')}.`})}
  if(gapped){const book=gapped.userData.book,h=gapped.userData.home,parent=h.parent;gapped.visible=false;const at=interactables.indexOf(gapped);if(at>=0)interactables.splice(at,1);
    const slip=mesh(geo(new THREE.BoxGeometry(.5,.9,.02)),std({map:slipTexture('BEING READ',''),roughness:.9}),h.position.x,h.position.y-.2,h.position.z-.1,parent);slip.rotation.z=.06;
    look(slip,{title:'Being read',author:`${book?.title||'This book'} is out. Somebody has it at a table somewhere.`})}
  function slipTexture(head,sub){const t=canvasTexture((c,W,H)=>{c.fillStyle='#f1e6cb';c.fillRect(0,0,W,H);c.strokeStyle='#8a2a22';c.lineWidth=3;c.strokeRect(6,6,W-12,H-12);
    c.fillStyle='#3a2a1c';c.textAlign='center';c.font=`bold ${Math.round(W/9)}px Georgia,serif`;c.fillText(head,W/2,H*.45);c.font=`italic ${Math.round(W/13)}px Georgia,serif`;c.fillText(sub,W/2,H*.7)},256,160);own.push(t);return t}

  // ── 3. The reshelving trolley ──────────────────────────────────────────────────────────────────────────────────
  // It always stands in the west wing: in the east it stood before the panel to Verne's descent (20 December 2026).
  // The route is written by the night's date, so a reader coming back the same night finds the same plan.
  const ROUTES=[
    ['WEST WING','THE IRISH ROOM','THE MAP ROOM'],['WEST WING','THE EVENING ROOM','THE RESTRICTED CATALOGUE'],
    ['WEST WING','THE ENGLISH READING ROOM','THE AUSTEN ROOM'],['WEST WING','THE PERIODICALS ROOM','THE UPPER GALLERY'],
    ['WEST WING','THE MEDICINE ROOM','THE NATURALIST’S CABINET'],['WEST WING','THE ROOM OF CHANCE','THE INTERNATIONAL WING']];
  const night=Math.floor((d.getTime()-(d.getHours()<6?864e5:0))/864e5),route=ROUTES[night%ROUTES.length],east=route[0]==='EAST WING';
  const TROLLEY={x:east?33.4:-33.4,z:4.6,yaw:0},trolley=new THREE.Group();trolley.position.set(TROLLEY.x,0,TROLLEY.z);trolley.rotation.y=TROLLEY.yaw;scene.add(trolley);parts.push(trolley);
  {const wood=std({color:0x5b3a22,roughness:.7}),iron=std({color:0x2a2622,roughness:.5,metalness:.5}),L=3.1,D=1.05;
    for(const y of [.32,1.22])mesh(geo(new THREE.BoxGeometry(L,.07,D)),wood,0,y,0,trolley);
    for(const sx of [-1,1])for(const sz of [-1,1]){mesh(geo(new THREE.BoxGeometry(.07,1.62,.07)),iron,sx*(L/2-.05),.95,sz*(D/2-.05),trolley);
      const w=mesh(geo(new THREE.CylinderGeometry(.11,.11,.06,12)),iron,sx*(L/2-.2),.11,sz*(D/2-.12),trolley);w.rotation.x=Math.PI/2}
    const bar=mesh(geo(new THREE.CylinderGeometry(.03,.03,D,8)),gilt,L/2+.12,1.62,0,trolley);bar.rotation.x=Math.PI/2;
    for(const sz of [-1,1])mesh(geo(new THREE.BoxGeometry(.2,.04,.04)),iron,L/2+.03,1.62,sz*(D/2-.08),trolley);
    // Books: one InstancedMesh, coloured like spines, half a shelf above (some leaning) and a few lying below.
    const N=15,spines=new THREE.InstancedMesh(geo(new THREE.BoxGeometry(.19,.9,.66)),std({color:0xffffff,roughness:.75}),N),dummy=new THREE.Object3D(),tone=new THREE.Color();
    const SPINE=[0x6d2529,0x2f4b3a,0x25324d,0x7a5a2a,0x4a2a3a,0x3c3c3c,0x8a6a3a,0x1f3d4a];let n=0;
    for(let i=0;i<9;i++){const lean=i===8?.42:(random()-.5)*.06;dummy.position.set(-1.35+i*.205+(i===8?.18:0),1.26+.45*Math.cos(lean),0);dummy.rotation.set(0,0,lean);dummy.scale.set(1,.85+random()*.25,1);
      dummy.updateMatrix();spines.setMatrixAt(n,dummy.matrix);spines.setColorAt(n++,tone.setHex(pick(SPINE)))}
    for(let i=0;i<6;i++){const stack=i<4?0:1,k=i<4?i:i-4;dummy.position.set(-.8+stack*1.3,.36+.1+k*.2,0);dummy.rotation.set(0,(random()-.5)*.4,Math.PI/2);dummy.scale.set(1,1,1);
      dummy.updateMatrix();spines.setMatrixAt(n,dummy.matrix);spines.setColorAt(n++,tone.setHex(pick(SPINE)))}
    spines.count=n;spines.raycast=()=>{};trolley.add(spines);parts.push(spines);
    const slipTex=canvasTexture((c,W,H)=>{c.fillStyle='#f3ead2';c.fillRect(0,0,W,H);c.fillStyle='#2b2a4a';c.textAlign='left';c.font=`italic ${Math.round(H/9)}px Georgia,serif`;
      c.fillText('Tonight:',18,H*.2);route.forEach((r,i)=>{c.font=`${Math.round(H/11)}px Georgia,serif`;c.fillText(`${i+1}. ${r[0]+r.slice(1).toLowerCase()}`,26,H*(.38+i*.18))});
      c.font=`italic ${Math.round(H/12)}px Georgia,serif`;c.fillText('— then tea.',W*.55,H*.94)},320,240);own.push(slipTex);
    const slip=mesh(geo(new THREE.BoxGeometry(.5,.012,.38)),std({map:slipTex,roughness:.9}),.95,1.79,.15,trolley);slip.rotation.y=-.2;
    const card={title:'The reshelving trolley',author:`Half full, and a slip in the librarian’s hand: tonight the ${route.map(r=>r.toLowerCase()).join(', then the ')}. Then tea.`};
    look(slip,card);look(mesh(geo(new THREE.BoxGeometry(L,.5,D)),std({visible:false}),0,1.5,0,trolley),card);
    collider(TROLLEY.x,TROLLEY.z,L+.5,D+.3,'reshelving trolley')}

  // ── 4. The staff ───────────────────────────────────────────────────────────────────────────────────────────────
  const SIDE={x:16.55,y:5,z:22};
  {const wood=std({color:0x4a2e1c,roughness:.65}),top=SIDE.y+1.05;
    mesh(geo(new THREE.BoxGeometry(1.0,.06,1.3)),wood,SIDE.x,top,SIDE.z);for(const sx of [-1,1])for(const sz of [-1,1])mesh(geo(new THREE.BoxGeometry(.06,1.05,.06)),wood,SIDE.x+sx*.42,SIDE.y+.52,SIDE.z+sz*.57);
    // The kettle: copper, on a tile.
    // The librarian's cardigan, folded over the table's far edge, one sleeve hanging.
    {const knit=canvasTexture((g,W,H)=>{g.fillStyle='#3f5a4a';g.fillRect(0,0,W,H);g.globalAlpha=.25;g.fillStyle='#000';for(let x=0;x<W;x+=4)g.fillRect(x,0,1,H);for(let y=0;y<H;y+=6)g.fillRect(0,y,W,1)},64,64);own.push(knit);
      const mat=std({map:knit,roughness:1,side:THREE.DoubleSide}),data={title:'The librarian’s cardigan',author:'Green, darned at one elbow, left over the edge of the table. The librarian is somewhere in the building.'};
      const fold=mesh(geo(new THREE.BoxGeometry(.3,.06,.42)),mat,SIDE.x+.36,top+.06,SIDE.z+.05);fold.rotation.y=.06;look(fold,data);
      const drop=mesh(geo(new THREE.BoxGeometry(.04,.4,.4)),mat,SIDE.x+.52,top-.14,SIDE.z+.05);look(drop,data);
      const sleeve=mesh(geo(new THREE.BoxGeometry(.05,.55,.14)),mat,SIDE.x+.53,top-.3,SIDE.z+.32);sleeve.rotation.x=.1;look(sleeve,data)}
    const copper=std({color:0xb06a3a,metalness:.7,roughness:.3}),k={title:'The staff kettle',author:'Copper, on a tile. Still faintly warm.'};
    look(mesh(geo(new THREE.CylinderGeometry(.13,.17,.22,16)),copper,SIDE.x-.18,top+.14,SIDE.z+.38),k);
    mesh(geo(new THREE.SphereGeometry(.13,14,8,0,Math.PI*2,0,Math.PI/2)),copper,SIDE.x-.18,top+.25,SIDE.z+.38);
    const spout=mesh(geo(new THREE.CylinderGeometry(.018,.03,.16,8)),copper,SIDE.x-.36,top+.2,SIDE.z+.38);spout.rotation.z=.9;
    const lid=mesh(geo(new THREE.TorusGeometry(.09,.012,6,14,Math.PI)),wood,SIDE.x-.18,top+.34,SIDE.z+.38);void lid;
    // The biscuit tin.
    const tinTex=canvasTexture((c,W,H)=>{c.fillStyle='#24456b';c.fillRect(0,0,W,H);c.fillStyle='#e8d29a';for(let x=0;x<W;x+=24)c.fillRect(x,0,10,H);c.fillStyle='#9b2b2b';c.fillRect(0,H*.4,W,H*.2)},128,32);own.push(tinTex);
    look(mesh(geo(new THREE.CylinderGeometry(.15,.15,.16,20)),std({map:tinTex,metalness:.4,roughness:.4}),SIDE.x+.22,top+.11,SIDE.z+.4),{title:'A biscuit tin',author:'Half full. The custard creams have gone; the plain ones never go.'});
    // The desk calendar: today's real date.
    const MONTHS=['JANUARY','FEBRUARY','MARCH','APRIL','MAY','JUNE','JULY','AUGUST','SEPTEMBER','OCTOBER','NOVEMBER','DECEMBER'],DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
    const calTex=canvasTexture((c,W,H)=>{c.fillStyle='#f5efe0';c.fillRect(0,0,W,H);c.fillStyle='#8a2a22';c.fillRect(0,0,W,H*.24);c.fillStyle='#f5efe0';c.textAlign='center';
      c.font=`bold ${Math.round(H*.13)}px Georgia,serif`;c.fillText(MONTHS[month-1],W/2,H*.18);c.fillStyle='#2a221a';c.font=`bold ${Math.round(H*.45)}px Georgia,serif`;c.fillText(String(day),W/2,H*.72);
      c.font=`italic ${Math.round(H*.11)}px Georgia,serif`;c.fillText(DAYS[d.getDay()],W/2,H*.9)},160,192);own.push(calTex);
    const cal=mesh(geo(new THREE.BoxGeometry(.3,.36,.02)),std({map:calTex,roughness:.9}),SIDE.x+.05,top+.2,SIDE.z-.35);cal.rotation.y=-Math.PI/2;cal.rotation.x=-.18;
    look(cal,{title:'The desk calendar',author:`Turned to today: ${DAYS[d.getDay()]} ${day} ${MONTHS[month-1][0]+MONTHS[month-1].slice(1).toLowerCase()}.`});
    // The date stamp and its pad.
    look(mesh(geo(new THREE.CylinderGeometry(.04,.05,.2,10)),std({color:0x2a1a12,roughness:.5}),SIDE.x-.2,top+.13,SIDE.z-.1),{title:'The date stamp',author:`Set to today, ${day} ${MONTHS[month-1][0]+MONTHS[month-1].slice(1).toLowerCase()}, for the morning’s returns.`});
    mesh(geo(new THREE.BoxGeometry(.24,.03,.16)),std({color:0x23233a,roughness:.6}),SIDE.x-.2,top+.045,SIDE.z-.1);
    // Some nights the librarian is out of the office: a card says so.
    if(random()<.35){const back=canvasTexture((c,W,H)=>{c.fillStyle='#fbf6e8';c.fillRect(0,0,W,H);c.strokeStyle='#2a221a';c.lineWidth=2;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2a221a';c.textAlign='center';
      c.font=`italic ${Math.round(H*.2)}px Georgia,serif`;c.fillText('Back in',W/2,H*.42);c.font=`bold ${Math.round(H*.24)}px Georgia,serif`;c.fillText('5 minutes',W/2,H*.75)},192,96);own.push(back);
      const tent=mesh(geo(new THREE.BoxGeometry(.4,.2,.01)),std({map:back,roughness:.9}),SIDE.x-.35,top+.13,SIDE.z-.4);tent.rotation.y=-Math.PI/2;tent.rotation.x=-.25;
      look(tent,{title:'Back in 5 minutes',author:'Propped against the kettle. Nobody has ever known when the five minutes began.'})}}

  // ── 5. The notice board ────────────────────────────────────────────────────────────────────────────────────────
  // On the hall's south wall between the Periodicals Room's door and the sign for the International Wing.
  const BOARD={x:3.85,y:1.72,z:30.27,w:2.3,h:1.3};
  const findBook=id=>books.find(b=>b.id===id);
  function season(){
    if(month===12&&day>=27)return {head:'NEW YEAR’S EVE',lines:['Midnight, in this hall,','by your own clock.','The clocks have been told.'],card:'On New Year’s Eve, be in the Grand Hall at midnight by your own clock. The three clocks on its walls stopped long ago, and have been told.',go:null};
    if(month===12||(month===1&&day<=6))return {head:'CHRISTMAS IN THE HALL',lines:['The Advent calendar stands','in the south-west of the hall.','A door a day.'],card:'The Advent calendar is in the Grand Hall’s south-west corner, by the tree: one door a day, each with a Christmas passage from a book on the shelves.',go:roomLink('christmas'),label:'Go to the calendar'};
    if(month===1)return {head:'BURNS NIGHT · 25 JANUARY',lines:['Supper in the Burns Room.','Haggis provided.','Address it yourself.'],card:'Burns Night is 25 January. The Burns Room is through the Irish Room, past the harp: a cottage with a table set for the supper.',go:roomLink('burns-room'),label:'Go to the Burns Room'};
    if(month===2||(month===3&&day<=17))return {head:'ST PATRICK’S DAY · 17 MARCH',lines:['The Irish Room,','through the green door','in the south wall.'],card:'For St Patrick’s Day: the Irish Room is through the green door in the Grand Hall’s south wall, with the Book of Kells open under glass.',go:roomLink('irish-room'),label:'Go to the Irish Room'};
    return {head:'QUIET, PLEASE',lines:['after midnight.','Readers are asleep','in the armchairs.'],card:'A notice from the night porter. It is mostly ignored, and mostly by the cat.',go:null}}
  const moonstone=findBook(155),NOTICES=[
    {key:'circle',w:.62,h:.5,at:[-.78,.28],paper:'#f4ecd6',tilt:-.04,head:'THE THURSDAY CIRCLE',lines:['This month:','The Moonstone,','Wilkie Collins.','Bring your own theory.'],
      card:{kicker:'THE NOTICE BOARD',title:'The Thursday reading circle',text:'This month: The Moonstone, by Wilkie Collins. A diamond goes missing from a Yorkshire country house and everybody tells the story a little differently. Bring your own theory.',
        ...(moonstone?{go:()=>openBook(155),label:'Read The Moonstone'}:{})}},
    {key:'glove',w:.46,h:.36,at:[-.18,.36],paper:'#fbf8ef',tilt:.05,head:'LOST',lines:['One grey glove,','left hand.','Last seen in the Map Room.'],
      card:{kicker:'THE NOTICE BOARD',title:'Lost: one grey glove',text:'Left hand, grey wool. Last seen in the Map Room, probably near the Mappa Mundi. If found, please leave it on the returns table.',go:roomLink('map-room'),label:'Go to the Map Room'}},
    // Only in December, when New Year's Eve is still to come.
    ...(month!==12?[]:[{key:'dinner',w:.42,h:.54,at:[.9,.27],paper:'#ead9b0',tilt:-.05,head:'DINNER',lines:['is served in','the Iguanodon.','New Year’s Eve.','Mind the tail.'],
      card:{kicker:'THE NOTICE BOARD',title:'Dinner in the Iguanodon',text:'On New Year’s Eve in 1853, Waterhouse Hawkins gave the men of science a dinner in the Iguanodon he was building. The Dinosaur Gallery keeps the date. It is at the far end of the Long Corridor: through the arch, turn right, and it is the last door on the left. Guests find their own way in.',go:roomLink('dinosaur'),label:'Go to the Dinosaur Gallery'}}]),
    {key:'chess',w:.56,h:.62,at:[.38,.2],paper:'#f6f1e2',tilt:.02,chess:true,
      card:{kicker:'THE NOTICE BOARD',title:'White to play and mate in one',text:'White: king on g1, rook on d1. Black: king on g8, pawns on f7, g7 and h7.',
        note:'Pencilled underneath, upside down: rook to d8, mate. The black king is shut in by his own pawns, and nothing of his can come between.',go:null}},
    {key:'pictures',w:.44,h:.34,at:[-.2,-.22],paper:'#fdf3c8',tilt:-.07,head:'TONIGHT',lines:['At the Picture Palace:','the silent years.','Pianola provided.'],
      card:{kicker:'THE NOTICE BOARD',title:'Tonight at the Picture Palace',text:'Méliès, Edison’s Frankenstein, Gertie the Dinosaur, Peter Pan and more: the films of the silent years, with a pianola playing along. The Picture Palace is at the end of the Long Corridor, the last door on the left, under a canopy of bulbs.',go:roomLink('cinema'),label:'Go to the Picture Palace'}},
    {key:'season',w:.66,h:.44,at:[.7,-.36],paper:'#efe2c4',tilt:-.03,...(()=>{const s=season();return {head:s.head,lines:s.lines,card:{kicker:'THE NOTICE BOARD',title:s.head[0]+s.head.slice(1).toLowerCase(),text:s.card,...(s.go?{go:s.go,label:s.label}:{})}}})()},
    {key:'sort',w:.56,h:.36,at:[-.86,-.33],paper:'#f4ecd6',tilt:.04,head:'VOLUNTEERS WANTED',lines:['A whole house’s library','is waiting to be sorted.','The Uncatalogued.'],
      card:{kicker:'THE NOTICE BOARD',title:'Volunteers wanted',text:'A house’s library has come in and nobody has sorted it. It is through the staff Sorting Room, off the west wing: the plain door marked UNCATALOGUED.',go:roomLink('uncatalogued'),label:'Go to the Uncatalogued'}}];
  {const g=new THREE.Group();g.position.set(BOARD.x,BOARD.y,BOARD.z);g.rotation.y=Math.PI;scene.add(g);parts.push(g);
    const cork=canvasTexture((c,W,H)=>{c.fillStyle='#a77a4c';c.fillRect(0,0,W,H);for(let i=0;i<2600;i++){c.fillStyle=`rgba(${random()<.5?'70,40,20':'210,170,120'},${.12+random()*.2})`;c.fillRect(random()*W,random()*H,2,2)}},256,144);own.push(cork);
    mesh(geo(new THREE.BoxGeometry(BOARD.w,BOARD.h,.04)),std({map:cork,roughness:1}),0,0,0,g);
    const frame=std({color:0x3e2614,roughness:.6});
    for(const [w,h,x,y] of [[BOARD.w+.12,.07,0,BOARD.h/2+.03],[BOARD.w+.12,.07,0,-BOARD.h/2-.03],[.07,BOARD.h,BOARD.w/2+.03,0],[.07,BOARD.h,-BOARD.w/2-.03,0]])mesh(geo(new THREE.BoxGeometry(w,h,.07)),frame,x,y,.01,g);
    const head=canvasTexture((c,W,H)=>{c.fillStyle='#2a1a10';c.fillRect(0,0,W,H);c.fillStyle='#d9b45a';c.textAlign='center';c.font=`${Math.round(H*.62)}px Georgia,serif`;c.fillText('NOTICES',W/2,H*.74)},256,40);own.push(head);
    mesh(geo(new THREE.PlaneGeometry(.9,.14)),std({map:head,roughness:.8}),0,BOARD.h/2+.14,.03,g);
    const pin=std({color:0xa8281e,roughness:.4});
    for(const n of NOTICES){const tex=canvasTexture((c,W,H)=>{c.fillStyle=n.paper;c.fillRect(0,0,W,H);c.fillStyle='#2a221a';c.textAlign='center';
        if(n.chess)drawChess(c,W,H);else{/* a heading too long for its paper is squeezed, not cut off */c.font=`bold ${Math.round(W/9.5)}px Georgia,serif`;c.fillText(n.head,W/2,H*.24,W*.88);c.font=`italic ${Math.round(W/12)}px Georgia,serif`;n.lines.forEach((l,i)=>c.fillText(l,W/2,H*(.44+i*.16),W*.9))}},
        256,Math.round(256*n.h/n.w));own.push(tex);
      const sheet=mesh(geo(new THREE.PlaneGeometry(n.w,n.h)),std({map:tex,roughness:.95}),n.at[0],n.at[1],.025,g);sheet.rotation.z=n.tilt;
      look(sheet,{title:n.card.title,author:'A notice on the board',action:'READ',act:()=>n.card.go?showCard({label:'Go',note:'',...n.card}):showNotice(`${n.card.title}. ${n.card.text}${n.card.note?` ${n.card.note}`:''}`,n.chess?14:9)});
      const p=mesh(geo(new THREE.SphereGeometry(.022,8,6)),pin,n.at[0]+Math.sin(-n.tilt)*n.h*.42,n.at[1]+n.h*.42,.04,g);void p}}
  function drawChess(c,W,H){c.font=`bold ${Math.round(W/12)}px Georgia,serif`;c.fillText('WHITE TO PLAY',W/2,H*.1);
    const S=Math.min(W*.8,H*.72)/8,x0=(W-S*8)/2,y0=H*.15;
    for(let r=0;r<8;r++)for(let f=0;f<8;f++){c.fillStyle=(r+f)%2?'#8a6a4a':'#efe3c8';c.fillRect(x0+f*S,y0+r*S,S,S)}
    c.strokeStyle='#2a221a';c.lineWidth=2;c.strokeRect(x0,y0,S*8,S*8);
    // Rank 8 at the top: files a to h left to right.
    const at=(sq)=>[x0+(sq.charCodeAt(0)-97)*S+S/2,y0+(8-Number(sq[1]))*S+S/2],piece=(sq,glyph,white)=>{const [x,y]=at(sq);c.font=`${Math.round(S*.9)}px serif`;c.textBaseline='middle';
      c.fillStyle=white?'#fffdf6':'#111';c.strokeStyle=white?'#111':'#eee';c.lineWidth=1;c.fillText(glyph,x,y+S*.04);c.strokeText(glyph,x,y+S*.04);c.textBaseline='alphabetic'};
    piece('g1','♔',true);piece('d1','♖',true);piece('g8','♚',false);for(const sq of ['f7','g7','h7'])piece(sq,'♟',false);
    c.fillStyle='#2a221a';c.font=`italic ${Math.round(W/13)}px Georgia,serif`;c.fillText('Mate in one.',W/2,H*.96)}

  // ── 6. Wear in front of the doors readers use most ─────────────────────────────────────────────────────────────
  // [x, z of the door, x, z a step into the hall]: the same doors exploration.js knows, and the two wings.
  const WORN=[[-8.3,30.45,-8.3,29.1],[-4.5,30.45,-4.5,29.1],[0,30.45,0,29.1],[8.6,30.45,8.6,29.1],[-18.72,12.9,-17.4,12.9],[-18.72,-14.5,-17.4,-14.5],[-18.72,-8.2,-17.4,-8.2],[18.72,-24.25,17.4,-24.25],[-19,0,-17,0],[19,0,17,0],[-19,0,-21,0],[19,0,21,0]];
  const wearTex=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(226,200,160,.2)');g.addColorStop(.55,'rgba(226,200,160,.1)');g.addColorStop(1,'rgba(236,206,160,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},64,64);own.push(wearTex);
  const wearMat=new THREE.MeshBasicMaterial({map:wearTex,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});own.push(wearMat);
  const wearGeo=geo(new THREE.PlaneGeometry(1,1));
  for(const [dx,dz,fx,fz] of WORN){const along=Math.hypot(fx-dx,fz-dz)||1,ux=(fx-dx)/along,uz=(fz-dz)/along,m=mesh(wearGeo,wearMat,dx+ux*1.1,.006,dz+uz*1.1);
    m.rotation.set(-Math.PI/2,0,Math.atan2(ux,uz));m.scale.set(1.5,2.6,1);m.raycast=()=>{};m.renderOrder=1}

  // ── 7. A reading lamp left on ──────────────────────────────────────────────────────────────────────────────────
  const LAMP={x:8,z:-28.3},lampOff=()=>storage?.getItem?.('athenaeum-lamp-left-on')===String(night);
  const lamp=new THREE.Group();lamp.position.set(LAMP.x,0,LAMP.z);scene.add(lamp);parts.push(lamp);
  const brass=std({color:0x9c7a3a,metalness:.7,roughness:.35}),shade=std({color:0x8a5a2a,emissive:0xffc070,emissiveIntensity:1.1,roughness:.8,side:THREE.DoubleSide});
  mesh(geo(new THREE.CylinderGeometry(.22,.26,.06,16)),brass,0,.03,0,lamp);mesh(geo(new THREE.CylinderGeometry(.025,.025,1.55,8)),brass,0,.8,0,lamp);
  const shadeMesh=mesh(geo(new THREE.CylinderGeometry(.18,.32,.34,18,1,true)),shade,0,1.68,0,lamp);
  const glowTex=canvasTexture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,0,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,200,120,.42)');g.addColorStop(.6,'rgba(255,180,100,.12)');g.addColorStop(1,'rgba(255,170,90,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},128,128);own.push(glowTex);
  const pool=mesh(geo(new THREE.PlaneGeometry(2.6,2.6)),new THREE.MeshBasicMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),0,.008,0,lamp);
  pool.rotation.x=-Math.PI/2;pool.raycast=()=>{};own.push(pool.material);
  const halo=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));halo.raycast=()=>{};halo.position.set(0,1.62,0);halo.scale.setScalar(1.3);lamp.add(halo);own.push(halo.material);
  collider(LAMP.x,LAMP.z,.6,.6,'reading lamp');
  function setLamp(on){shade.emissiveIntensity=on?1.1:0;pool.visible=halo.visible=on;lampData.title=on?'A reading lamp, left on':'A reading lamp';lampData.author=on?'Nobody is here. Someone forgot it.':'Switched off. Someone will be glad of the saving.';lampData.action=on?'SWITCH OFF':'SWITCH ON'}
  const lampData={};look(shadeMesh,lampData);lampData.act=()=>{const on=!(shade.emissiveIntensity>0);setLamp(on);try{on?storage.removeItem('athenaeum-lamp-left-on'):storage.setItem('athenaeum-lamp-left-on',String(night))}catch(e){}sound?.(on?520:380,.05,'square',.03)};
  Object.assign(shadeMesh.userData,lampData);
  setLamp(!lampOff());
  // look() copies the data; the lamp's must stay live, so point the mesh at the same object.
  shadeMesh.userData=Object.assign(lampData,{type:'lived-in'});

  function interact(focus){const data=focus?.userData;if(data?.type!=='lived-in')return false;if(data.act)data.act();else showNotice(`${data.title}. ${data.author}`,5);return true}
  function update(t,dt){for(const p of steam){const k=(t*.35+p.phase)%1;p.s.position.set(Math.sin(t+p.phase*6)*.025*k,.16+k*.42,0);p.s.material.opacity=.32*Math.sin(Math.PI*k);p.s.scale.setScalar(.1+k*.18)}}
  return {interact,update,parts,places:left.map(p=>p.key),route,trolley:TROLLEY,board:BOARD,notices:NOTICES,lamp:LAMP,worn:WORN,pulled,moved,gapped,setLamp}
};
