// The Christmas parlour (4 December 2026, the owner's wish): the Stahlbaums' parlour from Hoffmann's Nutcracker and the
// King of Mice (1816) on Christmas Eve, after the doors have been opened on the tree. The way in is a glass-fronted toy
// cabinet in the Grand Hall, beside the tree, from 1 December to Twelfth Night (or any day with ?christmas): look at the
// nutcracker on its middle shelf and he bows, the glass doors swing open, and the reader comes out of Marie's own toy
// cabinet on the parlour's south wall. That cabinet is the way back. ?room=christmas-parlour (nutcracker, stahlbaum,
// mouse-king) goes straight in on any day.
//
// The room: a great fir to the ceiling hung with gold and silver apples, sugared almonds and little tapers (drawn flames
// that flicker), the fire in the west wall (one light, flickering) and a candle chandelier (the other), the tall clock in
// the corner with the gilt owl on it, the table of presents (Drosselmeier's castle, Fritz's hussars, Marie's doll and the
// nutcracker himself), and a window on a snowy street. Shelves: `christmas-books` on the north wall either side of the
// tree, and `christmas-fireside`, ghost stories told at Christmas, by the fire. An armchair by the fire and Marie's
// little chair at the table are seats.
//
// The secret: now and then something scratches behind the skirting by the window. Look at the mouse-hole there and the
// Mouse King's seven little crowns lie in a row before it, and Ewing's Serapion Brethren, which has the tale in English,
// is left on the hearth (`christmas-crowns`), found for good (athenaeum-christmas-mouse-crowns; ?crowns shows it).
// Every word given to Hoffmann (`QUOTES`) is checked against the bundled text of pg31820 by a test.
(function(){
  'use strict';

  const ROOM={cx:3600,cz:0,w:12,d:10,h:5.6};
  // The toy cabinet in the Grand Hall: south-west of the tree, its glass front to the east, towards a reader on the rug.
  const HALL={x:-18.42,z:15.65,yaw:Math.PI/2};
  const KEEP=25,PRELOAD=6;
  const FOUND_KEY='athenaeum-christmas-mouse-crowns';
  const BOOK_ID=31820,PASSAGE='NUTCRACKER AND THE KING OF MICE';
  const TREE={x:0,z:-2.5,foot:.55,height:4.7,radius:2.05};
  // Hoffmann's words, in Alexander Ewing's translation (The Serapion Brethren, vol. I, 1886): each is checked against
  // texts/bundled-gzip/pg31820.txt.gz by christmas-parlour.test.cjs.
  const QUOTES={
    tree:'The great Christmas tree on the table bore many apples of silver and gold, and all its branches were heavy with bud and blossom, consisting of sugar almonds, many-tinted bonbons, and all sorts of charming things to eat.',
    castle:'On a green lawn, bright with flowers, stood a lordly castle with a great many shining windows and golden towers.',
    clock:'The clock on the wall \'warned\' louder and louder, but could not strike.',
    nutcracker:'a most delicious little man, who was standing there quiet and unobtrusive, as if waiting patiently till it should be his turn to be noticed.',
    hussars:'in red and gold uniforms, with real silver swords, and mounted on such shining white horses that you would have thought they were of pure silver too.',
    cabinet:'a high, glass-fronted cupboard, where all the children\'s Christmas presents are yearly put away to be kept.',
    crowns:'the little crowns, which were made of some very brilliant, wholly unknown metal, and worked more beautifully than any human hands could have worked them.'
  };
  const CARDS={
    sign:['The Christmas parlour','The Stahlbaums’ parlour on Christmas Eve, from E. T. A. Hoffmann’s Nutcracker and the King of Mice, first published in Berlin in 1816 in a book of tales for children. Marie and Fritz have been kept out all day; now the doors are open, and the tree is lit.'],
    tree:['The tree','A fir lit with little tapers and hung with gold and silver apples and sugared almonds, as a Berlin family dressed theirs in 1816. In the story it stood on the table; the library’s has outgrown it.'],
    fire:['The fire','The Stahlbaums had a stove, and the mice came out from behind it. This is a fireplace, because the library likes to read by one.'],
    clock:['The clock','A clock on the wall with a big gilt owl on its top. At midnight, in the story, the owl drooped its wings over the face, and the clock could only whirr.'],
    castle:['Godpapa Drosselmeier’s castle','Drosselmeier, a councillor who mended clocks and made clever toys, brought the children a castle with little people moving in it. Fritz soon tired of it: the little people could only ever do the same thing.'],
    hussars:['Fritz’s hussars','Fritz’s new squadron of hussars. In the night they ride out against the mice.'],
    doll:['Marie’s new doll','Miss Clara, as Marie discovered her name to be. Miss Gertrude, the older doll, has been put rather in a corner.'],
    nutcracker:['The nutcracker','A violet hussar’s jacket, a short cloak that looks as if it were made of wood, a cap like a miner’s, green eyes and a beard of white cotton. Marie took him under her care at once; Fritz cracked a nut too hard for him, and three of his teeth fell out.'],
    nuts:['A dish of nuts','Walnuts and hazelnuts for the nutcracker. The hard ones are best left alone.'],
    window:['The window','Snow over the street, and lit windows across the way. Christmas Eve, late.'],
    cabinet:['The toy cupboard','Godpapa Drosselmeier’s works of art on the top shelves, the picture-books under them, Fritz’s soldiers, and Marie’s dolls at the bottom. It opens, this evening, on the Grand Hall.'],
    shelf:['Christmas books','Christmas books of the nineteenth century: Irving’s and Dickens’s, Moore’s night before Christmas, Hardy’s carollers, Baum’s Santa Claus and others.'],
    fireside:['By the fire','Ghost stories told at Christmas, which was the season for them: M. R. James wrote his to read to friends on Christmas Eve, and The Turn of the Screw begins round a fire on Christmas Eve.'],
    hole:['A mouse-hole','A small dark hole in the skirting, gnawed round at the edges. Something lives there.'],
    crowns:['The seven crowns','Seven little crowns of gold, the Mouse King’s, each no bigger than a thimble. In the story the Nutcracker brings them to Marie after the last battle.']
  };

  window.createChristmasParlour=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,showCard=null,playSample=null,sound=null,
      registerSeat=null,collider=null,openBook=null,move,analytics=null,isHolding=()=>false,storage=null,search='',now=()=>new Date()}=options;
    const query=new URLSearchParams(search),room=(query.get('room')||'').toLowerCase();
    const inSeason=window.christmasSeason?.inSeason||(date=>date.getMonth()===11||date.getMonth()===0&&date.getDate()<=6);
    const forced=query.has('christmas')||query.has('crowns')||['christmas','christmas-parlour','nutcracker','stahlbaum','mouse-king'].includes(room);
    const season=forced||inSeason(now());
    const get=key=>{try{return storage?.getItem(key)}catch(e){return null}},put=(key,value)=>{try{storage?.setItem(key,value)}catch(e){}};
    let foundNow=get(FOUND_KEY)==='1'||query.has('crowns');
    let root=null,time=0,lastNeeded=-1e9,fire=null,chandelier=null,flames=null,flameBase=[],snow=null,crowns=null,left=null,scratchAt=0,scratchTold=false,cabinetAnim=null,crackAnim=null;
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    const basic=params=>own(new THREE.MeshBasicMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    const cyl=(rt,rb,h,material,x,y,z,parent,seg=14)=>add(own(new THREE.CylinderGeometry(rt,rb,h,seg)),material,x,y,z,parent);
    const sphere=(r,material,x,y,z,parent,w=12,h=9)=>add(own(new THREE.SphereGeometry(r,w,h)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    const card=key=>({type:'parlour-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'LOOK'});
    function block(x,z,w,d){blockers.push({minX:ROOM.cx+x-w/2,maxX:ROOM.cx+x+w/2,minZ:ROOM.cz+z-d/2,maxZ:ROOM.cz+z+d/2})}
    const shelfBooks=(key,max)=>[...new Set(arrivals[key]||[])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    const quoteOr=(key,text)=>QUOTES[key]?`${text} From the tale: “${QUOTES[key]}”`:text;

    // ---------- shared pieces ----------
    const walnut=()=>MAT.darkWood||std({color:0x3b2416,roughness:.62});
    const gilt=()=>MAT.gold||std({color:0xc9a24a,metalness:.75,roughness:.3});
    function nutcracker(parent,x,y,z,s=1){
      // As Hoffmann dressed him: a violet hussar's jacket and pantaloons of the same, little boots, a short cloak that
      // looks like wood, a cap like a miner's, a head too large, green eyes and a beard of white cotton.
      const g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(s);parent.add(g);
      const violet=std({color:0x5a2d82,roughness:.55}),white=std({color:0xf4f0e6,roughness:.8}),black=std({color:0x15110e,roughness:.4}),skin=std({color:0xe9c29b,roughness:.6}),gold=gilt(),wood=std({color:0x8a5a32,roughness:.7}),green=std({color:0x2f8a4a,roughness:.3});
      for(const dx of [-.045,.045]){box(.06,.1,.08,black,dx,.05,0,g);cyl(.028,.03,.14,violet,dx,.17,0,g,8)}
      cyl(.085,.075,.2,violet,0,.34,0,g,12);for(const dy of [.3,.35,.4])box(.15,.012,.02,gold,0,dy,.078,g);
      for(const dx of [-.1,.1])cyl(.022,.022,.17,violet,dx,.36,0,g,8);
      const cloak=cyl(.1,.12,.12,wood,0,.4,-.02,g,10);cloak.scale.set(1,1,.8);
      const head=sphere(.1,skin,0,.54,0,g);head.scale.set(1,1.15,1);
      const beard=sphere(.07,white,0,.48,.05,g);beard.scale.set(1.1,.9,.6);
      box(.05,.012,.01,std({color:0xb02424}),0,.5,.098,g);
      for(const dx of [-.035,.035])sphere(.014,green,dx,.57,.088,g,6,5);
      const cap=sphere(.095,black,0,.62,0,g);cap.scale.set(1,.7,1);box(.13,.012,.05,black,0,.6,.08,g);sphere(.014,gold,0,.66,.085,g,6,5);
      return g}
    function signTexture(text,sub=''){return own(canvasTexture((c,W,H)=>{c.fillStyle='#2b1a12';c.fillRect(0,0,W,H);c.strokeStyle='#c9a35f';c.lineWidth=5;c.strokeRect(8,8,W-16,H-16);
      c.fillStyle='#f0d898';c.textAlign='center';c.font='bold 34px Georgia';c.fillText(text,W/2,sub?54:H/2+12);if(sub){c.font='italic 22px Georgia';c.fillText(sub,W/2,92)}},640,sub?120:90))}

    // ---------- the toy cabinet in the Grand Hall (in season) ----------
    let hallCabinet=null;
    function buildHallCabinet(){
      const g=new THREE.Group();g.name='christmas-toy-cabinet';g.position.set(HALL.x,0,HALL.z);g.rotation.y=HALL.yaw;scene.add(g);
      const parts=cabinetCarcass(g,{w:1.3,h:2.15,d:.5});
      const data={type:'parlour-cabinet',title:'A toy cupboard',author:'Glass doors, shelves of toys, and among them a nutcracker in a violet hussar’s jacket, who seems to be looking at you.',action:'LOOK IN'};
      for(const p of parts.all){p.userData=data;interactables.push(p)}
      const man=nutcracker(g,0,parts.shelves[1]+.012,.02,1.05);man.traverse(o=>{if(o.isMesh){o.userData=data;interactables.push(o)}});
      collider?.(HALL.x,HALL.z,.75,1.5,'toy cabinet');
      hallCabinet={group:g,doors:parts.doors,man,data};
    }
    // A walnut cabinet with two glazed doors and three shelves of toys; returns its parts and shelf heights.
    function cabinetCarcass(g,{w,h,d}){
      const wood=walnut(),glass=std({color:0xdfeef2,roughness:.05,metalness:.1,transparent:true,opacity:.16,depthWrite:false}),back=std({color:0x5a2a26,roughness:.85}),brass=MAT.brass||gilt();
      const all=[];const put=m=>{all.push(m);return m};const base=.18;
      put(box(w,.12,d,wood,0,base-.06,0,g));put(box(w+.1,.1,d+.08,wood,0,h+.05,0,g));put(box(w,.05,d,wood,0,h-.02,0,g));
      for(const sx of [-1,1])put(box(.06,h-base,d,wood,sx*(w/2-.03),base+(h-base)/2,0,g));
      put(box(w-.1,h-base,.03,back,0,base+(h-base)/2,-d/2+.02,g));
      for(const sx of [-1,1])for(const sz of [-1,1])put(box(.07,base,.07,wood,sx*(w/2-.06),base/2,sz*(d/2-.06),g));
      const shelves=[base+.42,base+.98,base+1.52];for(const y of shelves)put(box(w-.12,.03,d-.06,wood,0,y,0,g));
      // The doors hinge at the outer edges; each leaf is a frame and a pane, in a pivot group.
      const doors=[];for(const sx of [-1,1]){const pivot=new THREE.Group();pivot.position.set(sx*(w/2-.03),0,d/2);g.add(pivot);
        const lw=w/2-.03,cx=-sx*lw/2;put(box(lw,.06,.03,wood,cx,base+.03,0,pivot));put(box(lw,.06,.03,wood,cx,h-.05,0,pivot));put(box(.05,h-base,.03,wood,sx*-.025,base+(h-base)/2,0,pivot));put(box(.04,h-base,.03,wood,-sx*(lw-.02),base+(h-base)/2,0,pivot));
        const pane=add(own(new THREE.PlaneGeometry(lw-.08,h-base-.12)),glass,cx,base+(h-base)/2,.016,pivot);all.push(pane);
        put(sphere(.018,brass,-sx*(lw-.06),base+(h-base)*.5,.03,pivot,8,6));pivot.userData.side=sx;doors.push(pivot)}
      // As in the story: Marie's dolls on the lowest shelf, Fritz's soldiers above, then the picture-books, and Godpapa
      // Drosselmeier's works of art at the top, out of the children's reach.
      const dollColours=[0xd9a5b3,0x8fb3d9,0xe8d38a];dollColours.forEach((c,i)=>{const x=(i-1)*.34;put(cyl(.035,.08,.2,std({color:c,roughness:.7}),x,base+.115,0,g,10));put(sphere(.045,std({color:0xf0d3b8,roughness:.6}),x,base+.26,0,g))});
      const soldier=own(new THREE.CylinderGeometry(.018,.02,.13,6)),soldiers=new THREE.InstancedMesh(soldier,std({color:0x2f4f9a,roughness:.5}),8),dummy=new THREE.Object3D();
      for(let i=0;i<8;i++){dummy.position.set(-.45+i*.13,shelves[0]+.08,.05);dummy.updateMatrix();soldiers.setMatrixAt(i,dummy.matrix)}g.add(soldiers);all.push(soldiers);
      put(cyl(.07,.07,.09,std({color:0xb8312c,roughness:.6}),.42,shelves[0]+.06,-.08,g,14));
      const bookColours=[0x7d2a2a,0x2a4a7d,0x3d6b3a,0x8a6a2a,0x5a2d6a];bookColours.forEach((c,i)=>put(box(.05,.26,.2,std({color:c,roughness:.7}),-.5+i*.07,shelves[1]+.145,-.08,g)));
      put(box(.22,.16,.14,gilt(),.25,shelves[2]+.1,-.05,g));put(sphere(.06,gilt(),.25,shelves[2]+.24,-.05,g));put(cyl(.05,.06,.2,std({color:0xe7dcc6,roughness:.6}),-.3,shelves[2]+.12,-.05,g,10));
      return {all,doors,shelves}}

    // ---------- the parlour ----------
    function buildRoom(){
      root=new THREE.Group();root.name='christmas-parlour';root.position.set(ROOM.cx,0,ROOM.cz);
      const {w,d,h}=ROOM,W=w/2,D=d/2;
      // Walls: a Biedermeier paper of cream and sage stripes with small sprigs, over a walnut dado.
      const paper=own(canvasTexture((c,Wd,Ht)=>{c.fillStyle='#efe4c8';c.fillRect(0,0,Wd,Ht);for(let x=0;x<Wd;x+=64){c.fillStyle='#b9c3a0';c.fillRect(x,0,22,Ht);c.fillStyle='#d9cfae';c.fillRect(x+26,0,4,Ht)}
        c.fillStyle='#a1463c';for(let y=24;y<Ht;y+=64)for(let x=44;x<Wd;x+=64){c.beginPath();c.arc(x,y,3,0,Math.PI*2);c.fill();c.fillStyle='#6f7f52';c.fillRect(x-1,y+3,2,7);c.fillStyle='#a1463c'}},256,256));
      paper.wrapS=paper.wrapT=THREE.RepeatWrapping;
      const wallMat=(len)=>{const t=paper.clone();t.needsUpdate=true;t.repeat.set(len/1.4,(h-1.05)/1.4);own(t);return std({map:t,roughness:.9})};
      const dado=walnut(),cream=std({color:0xf1e9d8,roughness:.8});
      const wall=(len,x,z,ry)=>{const m=add(own(new THREE.PlaneGeometry(len,h-1.05)),wallMat(len),x,1.05+(h-1.05)/2,z,root);m.rotation.y=ry;
        const dd=add(own(new THREE.PlaneGeometry(len,1.05)),dado,x,.525,z,root);dd.rotation.y=ry;
        const rail=box(len,.06,.06,dado,x,1.06,z,root);rail.rotation.y=ry;const cor=box(len,.16,.14,cream,x,h-.08,z,root);cor.rotation.y=ry};
      wall(w,0,-D,0);wall(w,0,D,Math.PI);wall(d,-W,0,Math.PI/2);wall(d,W,0,-Math.PI/2);
      // Floor: oak boards; ceiling: plain plaster with a rose for the chandelier.
      const boards=own(canvasTexture((c,Wd,Ht)=>{c.fillStyle='#7a5434';c.fillRect(0,0,Wd,Ht);for(let y=0;y<Ht;y+=32){c.fillStyle=y%64?'#6e4b2e':'#83603d';c.fillRect(0,y+1,Wd,30);c.fillStyle='#4e3420';c.fillRect(((y*37)%Wd),y,2,32)}},256,256));
      boards.wrapS=boards.wrapT=THREE.RepeatWrapping;boards.repeat.set(w/2.5,d/2.5);
      add(own(new THREE.PlaneGeometry(w,d)),std({map:boards,roughness:.75}),0,0,0,root).rotation.x=-Math.PI/2;
      add(own(new THREE.PlaneGeometry(w,d)),std({color:0xf2ebdc,roughness:.95}),0,h,0,root).rotation.x=Math.PI/2;
      // A Turkey carpet in the middle.
      const rug=own(canvasTexture((c,Wd,Ht)=>{c.fillStyle='#7d1f1c';c.fillRect(0,0,Wd,Ht);c.strokeStyle='#d9b45a';c.lineWidth=10;c.strokeRect(14,14,Wd-28,Ht-28);c.strokeStyle='#1f3550';c.lineWidth=18;c.strokeRect(34,34,Wd-68,Ht-68);
        c.fillStyle='#1f3550';for(let i=0;i<3;i++){const x=Wd*(i+1)/4,y=Ht/2;c.beginPath();c.moveTo(x,y-50);c.lineTo(x+34,y);c.lineTo(x,y+50);c.lineTo(x-34,y);c.closePath();c.fill();c.fillStyle='#d9b45a';c.fillRect(x-6,y-6,12,12);c.fillStyle='#1f3550'}},512,320));
      add(own(new THREE.PlaneGeometry(5.2,3.4)),std({map:rug,roughness:.95}),0,.01,1.3,root).rotation.x=-Math.PI/2;

      buildTree();buildFireplace(W);buildClock(W,D);buildWindow(W);buildTable();buildShelves(W,D);buildCabinet(D);buildChandelier();buildSeats(W);buildMouseHole(W);
      const sign=add(own(new THREE.PlaneGeometry(2.4,.34)),std({map:signTexture('THE CHRISTMAS PARLOUR'),roughness:.8,emissive:0x2a1a10,emissiveIntensity:.3}),0,h-.55,D-.02,root);sign.rotation.y=Math.PI;mark(sign,card('sign'));
      if(foundNow)showCrowns(false);
      scene.add(root);
    }

    function buildTree(){
      const {x,z,foot,height,radius}=TREE,g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      const tub=std({color:0x6b3a24,roughness:.7}),needles=std({color:0x1f4a2c,roughness:.9}),needlesDark=std({color:0x173a22,roughness:.9}),gold=gilt(),silver=std({color:0xd9dde3,metalness:.8,roughness:.25});
      mark(cyl(.55,.45,foot,tub,0,foot/2,0,g,16),card('tree'));cyl(.09,.12,height,std({color:0x3b2a1c,roughness:1}),0,foot+height/2-.2,0,g,8);
      const TIERS=10;let seed=11;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
      for(let i=0;i<TIERS;i++){const f=i/TIERS,r=radius*(1-f*.9),th=1.1-f*.45,y=foot+i*(height-1)/TIERS+th/2,geometry=own(new THREE.ConeGeometry(r,th,14,1,true));
        const pos=geometry.attributes.position;for(let k=0;k<pos.count;k++){if(pos.getY(k)<0){const s=.85+rand()*.3;pos.setX(k,pos.getX(k)*s);pos.setZ(k,pos.getZ(k)*s)}}geometry.computeVertexNormals();
        const cone=add(geometry,i%2?needlesDark:needles,0,y,0,g);cone.rotation.y=i*.7;mark(cone,card('tree'))}
      const top=foot+height-.1,skin=y=>Math.max(.06,radius*(top-y)/(top-foot)*.9),golden=2.39996;
      function spots(n,s,from=.06,to=.9){const out=[];for(let i=0;i<n;i++){const t=from+(to-from)*((i+.5)/n),y=foot+.2+t*(top-foot-.4),a=(i+s)*golden+s,r=skin(y);out.push({x:Math.cos(a)*r,y,z:Math.sin(a)*r,a})}return out}
      const dummy=new THREE.Object3D();
      function instanced(geometry,material,list,setup){const m=new THREE.InstancedMesh(own(geometry),material,list.length);list.forEach((p,i)=>{dummy.position.set(p.x,p.y,p.z);dummy.rotation.set(0,-p.a,0);dummy.scale.set(1,1,1);setup?.(dummy,p,i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});g.add(m);return m}
      instanced(new THREE.SphereGeometry(.085,10,8),gold,spots(26,1));
      instanced(new THREE.SphereGeometry(.08,10,8),silver,spots(22,4));
      instanced(new THREE.SphereGeometry(.035,8,6),std({color:0xf6efe2,roughness:.4}),spots(40,7),d=>d.scale.set(1,.7,.7));
      instanced(new THREE.BoxGeometry(.07,.05,.05),std({color:0xc33b3b,roughness:.5}),spots(18,9));
      // The tapers: white candles with drawn flames that flicker (no light of their own).
      const candles=spots(34,13,.04,.88).map(p=>({...p,x:p.x*1.02,z:p.z*1.02}));
      instanced(new THREE.CylinderGeometry(.018,.018,.12,6),std({color:0xf7f2e4,roughness:.6}),candles,d=>d.position.y+=.06);
      flameBase=candles.map(p=>new THREE.Vector3(p.x,p.y+.165,p.z));
      flames=new THREE.InstancedMesh(own(new THREE.ConeGeometry(.022,.07,6)),basic({color:0xffc865,toneMapped:false}),flameBase.length);
      flameBase.forEach((p,i)=>{dummy.position.copy(p);dummy.rotation.set(0,0,0);dummy.scale.set(1,1,1);dummy.updateMatrix();flames.setMatrixAt(i,dummy.matrix)});g.add(flames);
      const star=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,r=i%2?.11:.26;i?star.lineTo(Math.cos(a)*r,Math.sin(a)*r):star.moveTo(Math.cos(a)*r,Math.sin(a)*r)}
      const starGeo=own(new THREE.ExtrudeGeometry(star,{depth:.04,bevelEnabled:false}));for(const ry of [0,Math.PI/2]){const s=add(starGeo,gold,0,top+.2,0,g);s.rotation.y=ry;s.rotation.z=Math.PI;mark(s,card('tree'))}
      block(x,z,radius*1.7,radius*1.7);
    }

    function buildFireplace(W){
      const marble=std({color:0xe6e0d5,roughness:.35}),dark=std({color:0x1a1411,roughness:.9}),fz=-.4,fx=-W;
      const g=new THREE.Group();g.position.set(fx,0,fz);g.rotation.y=Math.PI/2;root.add(g);
      const parts=[box(2.3,.12,.42,marble,0,1.3,.2,g),box(.36,1.24,.3,marble,-.82,.62,.15,g),box(.36,1.24,.3,marble,.82,.62,.15,g),box(1.3,.3,.3,marble,0,1.1,.15,g),box(1.3,.95,.06,dark,0,.48,.02,g),box(2.4,.04,.7,marble,0,.02,.35,g)];
      for(const p of parts)mark(p,card('fire'));
      // The fire: logs, glowing coals, and flames drawn as a few quads that flicker.
      const logs=std({color:0x3a2618,roughness:1});for(const [x,r] of [[-.2,.3],[.18,-.25]]){const l=cyl(.06,.06,.6,logs,x,.14,.25,g,8);l.rotation.z=Math.PI/2;l.rotation.y=r}
      add(own(new THREE.PlaneGeometry(.9,.12)),basic({color:0xff6a1a,toneMapped:false}),0,.1,.3,g).rotation.x=-Math.PI/2.4;
      const flameMat=basic({color:0xffa040,transparent:true,opacity:.85,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false,side:THREE.DoubleSide});
      const tongues=[];for(let i=0;i<5;i++){const f=add(own(new THREE.ConeGeometry(.09,.38,6,1,true)),flameMat,-.32+i*.16,.34,.27,g);tongues.push(f)}
      fire={light:new THREE.PointLight(0xff9a4a,2.2,11,2),tongues};fire.light.position.set(fx+.9,.9,fz);root.add(fire.light);
      // On the mantel: two candlesticks and a pair of china dogs.
      for(const dx of [-.85,.85]){cyl(.05,.07,.28,gilt(),dx,1.5,.22,g,10);cyl(.02,.02,.14,std({color:0xf7f2e4}),dx,1.71,.22,g,6)}
      for(const dx of [-.4,.4]){const dog=sphere(.08,std({color:0xf5efe4,roughness:.3}),dx,1.44,.24,g);dog.scale.set(.8,1.2,.9)}
      // Stockings? Not in Berlin in 1816; a garland of fir along the mantel instead.
      const garland=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.07,6,5)),std({color:0x24502f,roughness:.95}),16),dm=new THREE.Object3D();
      for(let i=0;i<16;i++){dm.position.set(-1.1+i*.147,1.33-Math.sin(i/15*Math.PI)*.1,.42);dm.scale.set(1.2,.8,.8);dm.updateMatrix();garland.setMatrixAt(i,dm.matrix)}g.add(garland);
      block(fx+.3,fz,.8,2.5);
      // The hearth: where the book is left.
      fire.hearth=new THREE.Vector3(fx+.55,.05,fz+.7);
    }

    function buildClock(W,D){
      // On the wall, north of the fireplace: a walnut case with a white dial, and the big gilt owl on its top.
      const x=-W+.16,z=-2.75,y=2.35,wood=walnut(),face=std({color:0xf3ecdc,roughness:.6}),gold=gilt();void D;
      const parts=[box(.3,.78,.5,wood,x,y,z,root),box(.34,.08,.56,wood,x,y+.42,z,root),add(own(new THREE.ConeGeometry(.07,.2,8)),wood,x,y-.48,z,root)];
      const dial=add(own(new THREE.CircleGeometry(.18,24)),face,x+.152,y+.1,z,root);dial.rotation.y=Math.PI/2;parts.push(dial);
      for(let i=0;i<2;i++){const hand=box(.008,.13-i*.04,.01,std({color:0x161210}),x+.158,y+.1+(.065-i*.02),z,root);hand.rotation.x=i?-.9:0;parts.push(hand)}
      const owl=sphere(.12,gold,x,y+.6,z,root);owl.scale.set(1,1.25,.9);parts.push(owl);parts.push(sphere(.085,gold,x+.02,y+.78,z,root));
      for(const dz of [-.035,.035])parts.push(sphere(.02,std({color:0x111111}),x+.09,y+.8,z+dz,root,6,5));
      for(const p of parts)mark(p,card('clock'));
    }

    function buildWindow(W){
      const x=W-.02,z=-1.2,ww=1.8,wh=2.7,y=1.05+wh/2;
      const view=own(canvasTexture((c,Wd,Ht)=>{const g=c.createLinearGradient(0,0,0,Ht);g.addColorStop(0,'#0d1424');g.addColorStop(.7,'#24304a');g.addColorStop(1,'#cfd8e6');c.fillStyle=g;c.fillRect(0,0,Wd,Ht);
        // Houses across the street, with lit windows and snow on the roofs.
        const houses=[[0,170,120],[120,140,110],[230,190,100],[330,155,130]];for(const [hx,hy,hw] of houses){c.fillStyle='#2b2a33';c.fillRect(hx,hy,hw,Ht-hy);c.fillStyle='#e9edf4';c.beginPath();c.moveTo(hx-4,hy+2);c.lineTo(hx+hw/2,hy-34);c.lineTo(hx+hw+4,hy+2);c.closePath();c.fill();
          c.fillStyle='#2b2a33';c.beginPath();c.moveTo(hx+6,hy+4);c.lineTo(hx+hw/2,hy-26);c.lineTo(hx+hw-6,hy+4);c.closePath();c.fill();
          for(let r=0;r<3;r++)for(let k=0;k<3;k++){c.fillStyle=(r+k+hx)%3?'#f3c26a':'#3a3946';c.fillRect(hx+14+k*(hw-28)/3,hy+24+r*46,16,24)}}
        c.fillStyle='#eef2f8';c.fillRect(0,Ht-40,Wd,40);c.fillStyle='#fff';for(let i=0;i<160;i++)c.fillRect((i*97)%Wd,(i*53)%(Ht-40),2,2)},256,384));
      const pane=add(own(new THREE.PlaneGeometry(ww,wh)),basic({map:view,toneMapped:false}),x-.06,y,z,root);pane.rotation.y=-Math.PI/2;mark(pane,card('window'));
      const frame=std({color:0xf3eee4,roughness:.6});box(.08,.08,ww+.12,frame,x-.04,y+wh/2,z,root);box(.12,.1,ww+.3,frame,x-.08,1.0,z,root);box(.06,wh,.06,frame,x-.04,y,z,root);box(.06,.05,ww,frame,x-.04,y+.3,z,root);box(.06,.05,ww,frame,x-.04,y-.6,z,root);
      for(const s of [-1,1])box(.06,wh,.06,frame,x-.04,y,z+s*ww/2,root);
      const curtain=std({color:0x7a1f24,roughness:.9});for(const s of [-1,1]){const cu=box(.08,wh+.5,.45,curtain,x-.16,y+.1,z+s*(ww/2+.25),root);mark(cu,card('window'))}box(.1,.08,ww+1.3,gilt(),x-.16,y+wh/2+.38,z,root);
      // Snow falling past the glass.
      const N=160,pos=new Float32Array(N*3);for(let i=0;i<N;i++){pos[i*3]=x-.1;pos[i*3+1]=1.05+Math.random()*wh;pos[i*3+2]=z+(Math.random()-.5)*ww}
      const geo=own(new THREE.BufferGeometry());geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
      snow={points:new THREE.Points(geo,own(new THREE.PointsMaterial({color:0xffffff,size:.035,transparent:true,opacity:.85,depthWrite:false}))),bottom:1.05,top:1.05+wh,z,ww};root.add(snow.points);
    }

    function buildTable(){
      const tx=2.7,tz=1.7,cloth=std({color:0xf4f0e6,roughness:.85}),wood=walnut();
      const top=box(2.5,.06,1.3,cloth,tx,.78,tz,root);const skirt=box(2.56,.22,1.36,cloth,tx,.68,tz,root);for(const p of [top,skirt])mark(p,card('nuts'));
      for(const sx of [-1,1])for(const sz of [-1,1])cyl(.035,.03,.66,wood,tx+sx*1.1,.33,tz+sz*.52,root,8);
      block(tx,tz,2.6,1.45);
      // Drosselmeier's castle: walls, towers with gilt roofs, windows lit.
      const c=new THREE.Group();c.position.set(tx-.65,.81,tz-.15);root.add(c);const stone=std({color:0xe7dcc6,roughness:.7}),gold=gilt(),lit=basic({color:0xffd27a,toneMapped:false});
      const cp=[box(.5,.26,.34,stone,0,.15,0,c),box(.74,.03,.56,std({color:0x4f8a3c,roughness:.9}),0,.015,0,c)];for(const [dx,dz] of [[-.25,-.17],[.25,-.17],[-.25,.17],[.25,.17]]){cp.push(cyl(.06,.06,.42,stone,dx,.21,dz,c,10));const roof=add(own(new THREE.ConeGeometry(.08,.16,10)),gold,dx,.5,dz,c);cp.push(roof)}
      for(let i=0;i<4;i++){cp.push(box(.05,.07,.005,lit,-.15+i*.1,.15,.172,c))}cp.push(box(.12,.24,.12,stone,0,.38,0,c));cp.push(add(own(new THREE.ConeGeometry(.1,.2,10)),gold,0,.6,0,c));
      for(const p of cp)mark(p,card('castle'));
      // Fritz's hussars: red jackets on white horses, one InstancedMesh each.
      const horse=new THREE.InstancedMesh(own(new THREE.BoxGeometry(.1,.06,.04)),std({color:0xf3efe6,roughness:.6}),8),rider=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.015,.02,.07,6)),std({color:0xb22a22,roughness:.5}),8),dm=new THREE.Object3D();
      for(let i=0;i<8;i++){const hx=tx+.25+(i%4)*.14,hz=tz-.35+Math.floor(i/4)*.14;dm.position.set(hx,.87,hz);dm.rotation.set(0,0,0);dm.scale.set(1,1,1);dm.updateMatrix();horse.setMatrixAt(i,dm.matrix);dm.position.y=.935;dm.updateMatrix();rider.setMatrixAt(i,dm.matrix)}
      root.add(horse,rider);mark(horse,card('hussars'));mark(rider,card('hussars'));
      // Marie's new doll.
      const doll=[cyl(.04,.1,.24,std({color:0xc7d9ee,roughness:.7}),tx+.85,.93,tz+.3,root,12),sphere(.05,std({color:0xf0d3b8,roughness:.6}),tx+.85,1.1,tz+.3,root)];for(const p of doll)mark(p,card('doll'));
      // The nutcracker, and a dish of nuts beside him.
      const man=nutcracker(root,tx+.15,.81,tz+.32,1.25);man.traverse(o=>{if(o.isMesh)mark(o,{type:'parlour-nutcracker',title:CARDS.nutcracker[0],author:CARDS.nutcracker[1],action:'CRACK A NUT'})});crackAnim={man,t:-1};
      const dish=cyl(.16,.12,.04,std({color:0xe9e4da,roughness:.3}),tx-.3,.83,tz+.35,root,18);mark(dish,card('nuts'));
      const nuts=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.028,8,6)),std({color:0x8a5a2b,roughness:.8}),9);for(let i=0;i<9;i++){dm.position.set(tx-.3+Math.cos(i*2.1)*.07*(i%3),.87+(i>5?.02:0),tz+.35+Math.sin(i*2.1)*.07*(i%3));dm.updateMatrix();nuts.setMatrixAt(i,dm.matrix)}root.add(nuts);mark(nuts,card('nuts'));
    }

    function placeBook(book,spot,geometry,shelf){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,root);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.06;
      mesh.userData={type:'book',book,loaded:false,parlour:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent:root}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    // A bookcase against a wall: `yaw` turns its front to the room; books stand face-out in rows.
    function bookcase(x,z,yaw,list,key,w=2.2,rows=3){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);const wood=walnut();
      const parts=[box(w,2.5,.06,wood,0,1.25,-.18,g),box(.06,2.5,.4,wood,-w/2,1.25,0,g),box(.06,2.5,.4,wood,w/2,1.25,0,g),box(w+.12,.08,.46,wood,0,2.54,0,g),box(w,.18,.4,wood,0,.09,0,g)];
      const ys=[.62,1.3,1.98].slice(0,rows);for(const y of ys)parts.push(box(w,.03,.38,wood,0,y-.33,0,g));
      for(const p of parts)mark(p,card(key==='fireside'?'fireside':'shelf'));
      const per=Math.ceil(list.length/rows),geometry=own(new THREE.BoxGeometry(.36,.52,.07)),axis=new THREE.Vector3(0,1,0);
      list.forEach((book,i)=>{const row=Math.floor(i/per),n=Math.min(per,list.length-row*per),col=i-row*per,local=new THREE.Vector3((col-(n-1)/2)*(w-.2)/Math.max(per,4),ys[row]-.04,.02).applyAxisAngle(axis,yaw);
        placeBook(book,{x:x+local.x,y:local.y,z:z+local.z,yaw},geometry,key)});
      return g}
    function buildShelves(W,D){
      const list=shelfBooks('books',16),half=Math.ceil(list.length/2);
      bookcase(-3.65,-D+.22,0,list.slice(0,half),'books');bookcase(3.65,-D+.22,0,list.slice(half),'books');block(-3.65,-D+.22,2.3,.5);block(3.65,-D+.22,2.3,.5);
      const fireside=shelfBooks('fireside',9);bookcase(-W+.22,2.9,Math.PI/2,fireside,'fireside',2.0,3);block(-W+.22,2.9,.5,2.1);
    }

    function buildCabinet(D){
      const g=new THREE.Group();g.position.set(0,0,D-.27);g.rotation.y=Math.PI;root.add(g);
      const parts=cabinetCarcass(g,{w:1.3,h:2.15,d:.5});const exit={type:'parlour-exit',title:CARDS.cabinet[0],author:quoteOr('cabinet',CARDS.cabinet[1]),action:'STEP THROUGH'};
      for(const p of parts.all)mark(p,exit);
      const plate=add(own(new THREE.PlaneGeometry(.9,.2)),std({map:signTexture('THE GRAND HALL'),roughness:.5,metalness:.3}),0,2.38,.32,g);mark(plate,exit);
      block(0,D-.27,1.5,.7);
    }

    function buildChandelier(){
      const y=4.5,z=1.0,gold=gilt();cyl(.012,.012,ROOM.h-y,gold,0,y+(ROOM.h-y)/2,z,root,6);const ring=add(own(new THREE.TorusGeometry(.5,.025,6,28)),gold,0,y,z,root);ring.rotation.x=Math.PI/2;
      const dm=new THREE.Object3D(),cand=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.02,.02,.14,6)),std({color:0xf7f2e4}),8),fl=new THREE.InstancedMesh(own(new THREE.ConeGeometry(.024,.07,6)),basic({color:0xffd27a,toneMapped:false}),8);
      for(let i=0;i<8;i++){const a=i*Math.PI/4;dm.position.set(Math.cos(a)*.5,y+.08,z+Math.sin(a)*.5);dm.updateMatrix();cand.setMatrixAt(i,dm.matrix);dm.position.y=y+.19;dm.updateMatrix();fl.setMatrixAt(i,dm.matrix)}root.add(cand,fl);
      chandelier=new THREE.PointLight(0xffd8a0,1.5,15,2);chandelier.position.set(0,y-.3,z);root.add(chandelier);
    }

    function buildSeats(W){
      // An armchair by the fire, its back to the room; Marie's little chair at the table.
      const fabric=std({color:0x6d2a2c,roughness:.85}),wood=walnut();
      const a=new THREE.Group();a.position.set(-W+2.0,0,-.3);a.rotation.y=Math.PI/2;root.add(a);
      const ap=[box(.9,.42,.85,fabric,0,.42,0,a),box(.9,.9,.18,fabric,0,1.0,.38,a),box(.16,.3,.8,fabric,-.45,.72,0,a),box(.16,.3,.8,fabric,.45,.72,0,a)];
      for(const sx of [-1,1])for(const sz of [-1,1])cyl(.03,.025,.22,wood,sx*.38,.11,sz*.34,a,6);for(const p of ap)ours.push(p);block(-W+2.0,-.3,1.0,1.0);
      const fireside=books.filter(b=>b.userData.shelf==='fireside').map(b=>b.userData.book.id);
      registerSeat?.(ap,a,new THREE.Vector3(0,1.25,-.05),a.rotation.y,{title:'An armchair by the fire',author:'Drawn up to the fire, where ghost stories are told at Christmas.',bookIds:fireside});
      const c=new THREE.Group();c.position.set(2.5,0,2.75);c.rotation.y=0;root.add(c);
      const cp=[box(.42,.05,.4,wood,0,.42,0,c),box(.42,.5,.04,wood,0,.7,.19,c)];for(const sx of [-1,1])for(const sz of [-1,1])cp.push(box(.035,.42,.035,wood,sx*.18,.21,sz*.17,c));for(const p of cp)ours.push(p);block(2.5,2.75,.5,.5);
      const all=books.filter(b=>b.userData.shelf==='books').map(b=>b.userData.book.id);
      registerSeat?.(cp,c,new THREE.Vector3(0,1.05,0),0,{title:'Marie’s little chair',author:'At the table of presents, in reach of the nutcracker.',bookIds:all});
    }

    function buildMouseHole(W){
      const hz=2.3,g=new THREE.Group();g.position.set(W-.012,0,hz);g.rotation.y=-Math.PI/2;root.add(g);
      const shape=new THREE.Shape();shape.moveTo(-.06,0);shape.lineTo(-.06,.05);shape.absarc(0,.05,.06,Math.PI,0,true);shape.lineTo(.06,0);shape.closePath();
      const hole=add(own(new THREE.ShapeGeometry(shape,10)),basic({color:0x050403}),0,0,.004,g);mark(hole,{type:'parlour-hole',title:CARDS.hole[0],author:CARDS.hole[1],action:'LOOK CLOSELY',reach:4});
      // A clear box in front of it, easier to look at than the hole itself.
      const pick=add(own(new THREE.BoxGeometry(.32,.22,.18)),basic({transparent:true,opacity:0,depthWrite:false}),0,.1,.09,g);mark(pick,hole.userData);
      crowns={spot:new THREE.Vector3(ROOM.cx+W-.22,0,ROOM.cz+hz),mesh:null};
    }

    function showCrowns(fresh){
      if(!root||crowns?.mesh)return;const geo=own(new THREE.CylinderGeometry(.03,.026,.035,7,1,true)),m=new THREE.InstancedMesh(geo,gilt(),7),dm=new THREE.Object3D();
      for(let i=0;i<7;i++){dm.position.set(crowns.spot.x-ROOM.cx-(i%2)*.06,.02,crowns.spot.z-ROOM.cz-.27+i*.09);dm.rotation.set(0,i,0);dm.updateMatrix();m.setMatrixAt(i,dm.matrix)}
      root.add(m);mark(m,card('crowns'));crowns.mesh=m;
      if(!left){const book=shelfBooks('crowns',1)[0];if(book){const h=fire.hearth;left=placeBook(book,{x:h.x,y:.055,z:h.z,yaw:Math.PI/2,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.4,.56,.07)),'crowns')}}
      if(fresh){foundNow=true;put(FOUND_KEY,'1');analytics?.track?.('Secret Found',{secret:'christmas-crowns'})}
    }

    // ---------- walking ----------
    function contains(x,z){return Math.abs(x-ROOM.cx)<ROOM.w/2&&Math.abs(z-ROOM.cz)<ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(Math.abs(x-ROOM.cx)>ROOM.w/2-.12-r||Math.abs(z-ROOM.cz)>ROOM.d/2-.12-r)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.5,0);playSample?.('doorOpen',.5,1.5);
      showNotice('Out through the toy cabinet, into the Stahlbaums’ parlour on Christmas Eve. The doors have been opened on the tree, and every taper on it is lit.',10);
      analytics?.track?.('Room Explored',{room:'christmas-parlour'})}
    function leave(){
      move(HALL.x+1.9,HALL.z,HALL.yaw);playSample?.('doorOpen',.5,1.3);if(hallCabinet){for(const d of hallCabinet.doors)d.rotation.y=d.userData.side*1.35;cabinetAnim={t:-.6,closing:true}}
      showNotice('Back through the glass doors, and the Grand Hall. The nutcracker is on his shelf again, as if he had never moved.',6)}
    function openCabinet(){
      if(cabinetAnim)return;cabinetAnim={t:0,entering:true};playSample?.('pageTurn',.4,.6);
      showNotice('The nutcracker bows, very slightly, and the glass doors swing open.',4)}
    function scratch(){
      if(!sound)return;const dist=Math.hypot(player.pos.x-crowns.spot.x,player.pos.z-crowns.spot.z),vol=Math.max(.012,.05-dist*.004);
      for(let i=0;i<6;i++)setTimeout(()=>sound(2200+Math.random()*1400,.035,'sawtooth',vol),i*70+Math.random()*30)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('parlour-'))return false;
      if(data.type==='parlour-cabinet'){openCabinet();return true}
      if(data.type==='parlour-exit'){leave();return true}
      if(data.type==='parlour-nutcracker'){if(crackAnim)crackAnim.t=0;sound?.(140,.08,'square',.06);showNotice(quoteOr('nutcracker',`${CARDS.nutcracker[0]}: ${CARDS.nutcracker[1]}`),9);return true}
      if(data.type==='parlour-hole'){
        if(foundNow){showNotice(`${CARDS.crowns[0]}: ${CARDS.crowns[1]}`,8);if(!crowns?.mesh)showCrowns(false);return true}
        showCrowns(true);sound?.(1800,.12,'triangle',.03);
        const text=`${quoteOr('crowns','Seven little crowns of gold lie in a row before the mouse-hole, as if they had been laid there for Marie.')} And on the hearth, where nothing was a moment ago, a book: Hoffmann’s Serapion Brethren, which has the whole tale.`;
        if(showCard&&openBook)showCard({kicker:'THE CHRISTMAS PARLOUR',title:CARDS.crowns[0],text,note:'E. T. A. Hoffmann, translated by Alexander Ewing.',label:'Read Nutcracker and the King of Mice',go:()=>openBook(BOOK_ID,PASSAGE)});
        else showNotice(text,14);return true}
      if(data.type==='parlour-card'){const text=quoteOr(data.key,data.author);showNotice(`${data.title}: ${text}`,text.length>220?14:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(o=>{if(o.isLight)o.userData.freed=true});root=null;fire=null;chandelier=null;flames=null;snow=null;left=null;crackAnim=null;if(crowns)crowns.mesh=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    const dummy=new THREE.Object3D();
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;
      if(cabinetAnim&&hallCabinet){cabinetAnim.t+=dt;const a=cabinetAnim;
        if(a.entering){const bow=Math.sin(Math.min(1,a.t/.6)*Math.PI)*.3;hallCabinet.man.rotation.x=bow;const open=Math.min(1,Math.max(0,(a.t-.4)/.6));for(const d of hallCabinet.doors)d.rotation.y=d.userData.side*open*1.35;
          if(a.t>1.15&&!a.went){a.went=true;enter()}if(a.t>3){a.entering=false;a.closing=true;a.t=0}}
        else if(a.closing){const open=1-Math.min(1,Math.max(0,a.t)/.8);for(const d of hallCabinet.doors)d.rotation.y=d.userData.side*open*1.35;hallCabinet.man.rotation.x=0;if(a.t>=.8)cabinetAnim=null}}
      const inside=contains(player.pos.x,player.pos.z),near=!!hallCabinet&&Math.hypot(player.pos.x-HALL.x,player.pos.z-HALL.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!inside||!root)return;
      // The tapers and the fire flicker; the snow falls.
      if(flames){for(let i=0;i<flameBase.length;i++){const p=flameBase[i],s=.8+.3*Math.sin(t*9+i*1.7)+.12*Math.sin(t*23+i);dummy.position.copy(p);dummy.scale.set(1,s,1);dummy.rotation.set(0,0,Math.sin(t*5+i)*.08);dummy.updateMatrix();flames.setMatrixAt(i,dummy.matrix)}flames.instanceMatrix.needsUpdate=true}
      if(fire){fire.light.intensity=2+Math.sin(t*7.3)*.25+Math.sin(t*13.1)*.15;fire.tongues.forEach((f,i)=>{f.scale.set(1,.75+.35*Math.abs(Math.sin(t*6+i*1.3)),1)})}
      if(snow){const pos=snow.points.geometry.attributes.position;for(let i=0;i<pos.count;i++){let y=pos.getY(i)-dt*(.25+(i%5)*.04);if(y<snow.bottom)y=snow.top;pos.setY(i,y);pos.setZ(i,snow.z+((((i*37)%100)/100)-.5)*snow.ww+Math.sin(t*.7+i)*.05)}pos.needsUpdate=true}
      if(crackAnim&&crackAnim.t>=0){crackAnim.t+=dt;crackAnim.man.position.y=.81+Math.max(0,Math.sin(Math.min(1,crackAnim.t/.3)*Math.PI))*.03;if(crackAnim.t>.3)crackAnim.t=-1}
      // Something scratches behind the skirting, until the crowns are found.
      if(!foundNow&&crowns){scratchAt-=dt;if(scratchAt<=0){scratchAt=11+Math.random()*9;scratch();if(!scratchTold){scratchTold=true;showNotice('Something is scratching behind the skirting, over by the window.',6)}}}
    }
    if(season)buildHallCabinet();
    if(foundNow)scratchAt=1e9;else scratchAt=8;
    return {season,contains,floorAt,allowed,interact,update,enter,leave,activate,unload,room:ROOM,hall:HALL,cards:CARDS,quotes:QUOTES,
      get built(){return !!root},get found(){return foundNow},get books(){return books.slice()},get cabinet(){return hallCabinet},
      view:{x:HALL.x+1.9,z:HALL.z,yaw:HALL.yaw},zoneAt:(x,z)=>contains(x,z)?'christmas-parlour':null};
  };
})();
