// The Dinosaur Gallery (24 December 2026, the owner's wish: a room of nineteenth- and early twentieth-century dinosaur
// knowledge): a museum hall of about 1905, after closing time, in the Long Corridor's north branch (the sixth bay of its
// north wall; long-corridor.js hands over `dinosaurDoor`). The dinosaurs of the time were wonderfully wrong, and the room
// is about how the picture kept changing. The same animal stands in it twice: the Crystal Palace's Iguanodon of 1854, a
// scaly rhinoceros with a horn on its nose, and the skeleton of Bernissart as Louis Dollo's museum mounted it in 1882,
// upright like a kangaroo, the horn turned out to be its thumb. Three mistakes can be put right (`puts`): the horn goes from
// the nose to the hand, Cope's Elasmosaurus gets its head off its tail, and a sea-dragon is chipped out of its stone for
// Mary Anning. When all three are done (or on New Year's Eve) lamplight shows round a plate in the Iguanodon's side: inside,
// the table is laid for the dinner of 31 December 1853, with Owen's own guide to the monsters, found for good.
// Built when the reader comes near its door or goes in, freed 25 s after they leave. Three lights: two in the hall, one
// inside the Iguanodon. Every quotation (`QUOTES`) is checked against its source by dinosaur-room.test.cjs.
(function(){
  'use strict';
  const FOUND_KEY='athenaeum-dinosaur-dinner';
  // Words taken from books on the shelves (`book`: checked against the bundled text by the test).
  const QUOTES={
    doubtful:{book:62414,text:'the horn more than doubtful'},
    rhinoceros:{book:42584,text:'led him to suppose that it was a horn answering to that of a rhinoceros'},
    kangaroo:{book:42584,text:'sat up like some huge kangaroo with short fore limbs'},
    rice:{book:57178,text:'The only thing we had in camp that could be made into a paste was rice, which we had brought along for food.'},
    style:{book:57178,text:'I like the style of your letter. Enclose draft. Go to work,'},
    wing:{book:35316,text:'did not exceed twenty pounds'}
  };
  const q=key=>`“${QUOTES[key].text}”`;
  // The library's own books that stand among the new ones.
  const OWN={early:[33224,7116],tales:[139,545,18857,39162]};
  const GROUPS=[
    {key:'early',name:'THE FIRST BONES',sub:'Before there was a word for them',wall:'west',along:-8.64},
    {key:'monsters',name:'THE MONSTERS RESTORED',sub:'What they were thought to look like',wall:'west',along:4.32},
    {key:'hunters',name:'THE BONE HUNTERS',sub:'How they were got out of the ground',wall:'east',along:-8.64},
    {key:'tales',name:'STILL ALIVE',sub:'In stories, at any rate',wall:'east',along:4.32}
  ];
  const PIC='Public domain, from Wikimedia Commons.';
  const PICTURES={
    studio:{file:'dino-studio',aspect:1.306,wall:'west',along:-4.3,width:1.35,title:'The monsters at home, 1853',text:'Benjamin Waterhouse Hawkins’s studio at Sydenham, with the animals for the Crystal Palace park half made. The Iguanodon looks down from the middle, and the smooth panels at its breast are pieces of the mould it was cast from. The gentleman in the hat gives the scale.',credit:`The studio at Sydenham, 1853. ${PIC}`},
    court:{file:'dino-court',aspect:.702,wall:'west',along:0,width:1.9,title:'The monsters at the Crystal Palace, 1854',text:'The park at Sydenham as a German magazine showed it in the summer of 1854, with the beasts at the edge of their lake. They were the first life-sized models of extinct animals anyone had made, and they are still there.',credit:`A magazine engraving of August 1854. ${PIC}`},
    teeth:{file:'dino-teeth',aspect:1.421,wall:'west',along:7.5,width:1,title:'The teeth of the Iguanodon, 1825',text:'The plate Gideon Mantell published with his first account of the Iguanodon. A few worn teeth from a Sussex quarry were nearly all he had. He saw that they were like an iguana’s, only very much larger, and named the animal for them. At the foot, for comparison, is the jaw of the iguana.',credit:`Gideon Mantell, 1825. ${PIC}`},
    anning:{file:'dino-anning',aspect:1.293,wall:'west',along:9.55,y:2.45,width:1.35,title:'Mary Anning and Tray',text:'Mary Anning of Lyme Regis, with her hammer, her basket and her dog, pointing to something on the ground. Born in 1799, a cabinet-maker’s daughter, she made her living selling fossils to visitors, and found the sea-dragons that the learned gentlemen in London described. Tray was killed by a fall of the cliff in October 1833, a moment from her own feet.',credit:`A portrait painted before 1842. ${PIC}`},
    bernissart:{file:'dino-bernissart',aspect:1.347,wall:'east',along:-4.3,width:1.35,title:'Putting up the first Iguanodon, 1882',text:'Workmen in Brussels hang the first of the skeletons from Bernissart on ropes and scaffolding. Coal miners had come on the bones in 1878, far underground, and more than two dozen animals came up. The only room tall enough to put one together in was a chapel.',credit:`Aimé Rutot, Brussels, 1882. ${PIC}`},
    fight:{file:'dino-fight',aspect:.637,wall:'east',along:0,width:1.95,title:'Iguanodon and Megalosaurus',text:'Édouard Riou drew this for Louis Figuier’s The World Before the Deluge in the 1860s: the Iguanodon, horn on nose, and the Megalosaurus, both on all fours, settle a disagreement like two very large dogs. The book is on the shelf across the hall. It was years before anyone knew how wrong it was, and nobody has ever drawn a better fight.',credit:`Édouard Riou, plate XXI of The World before the Deluge, 1865. British Library. CC0, from Wikimedia Commons.`},
    plesiosaur:{file:'dino-plesiosaur',aspect:.436,wall:'east',along:8.6,width:1.7,title:'The Plesiosaurus of Lyme, 1824',text:'William Conybeare’s drawing of the animal Mary Anning had found at Lyme Regis in December 1823. The neck was so long that Cuvier at first suspected a fraud. It was not one, and he said so. Conybeare’s paper did not mention who had dug it up.',credit:`William Conybeare, 1824. ${PIC}`},
    dinner:{file:'dino-iguanodon',aspect:.646,wall:'inner',along:0,width:1.7,title:'The dinner in the Iguanodon',text:'The scene as it was drawn for the papers in January 1854: the gentlemen inside the Iguanodon, the waiters on the stairs, and over them the tent with its chandelier and the names of Buckland, Cuvier, Owen and Mantell.',credit:`A wood engraving of 1854. ${PIC}`}
  };
  const CARDS={
    sign:['The Dinosaur Gallery','The museum is shut, and the gas has been left low. Everything here is as it was understood at the time, and the time keeps changing. Three things in this hall are wrong and can be put right.'],
    model:['Iguanodon, as it was in 1854','Hawkins built it for the park at the Crystal Palace, thirty-odd feet of brick, tile and cement, from the bones in the museums and what Richard Owen told him. It walks like a rhinoceros, and has the rhinoceros’s horn, because Gideon Mantell had found a spike of bone and could not think where else to put it. Owen’s own guide, sold at the gate, called '+q('doubtful')+'. He let it be put on all the same.',62414],
    skeleton:['Iguanodon, as it was in 1882','The same animal, twenty-eight years later. Whole skeletons came up from a coal mine at Bernissart in Belgium in 1878, and Louis Dollo in Brussels spent his life on them. It had stood on its hind legs, he said, and leant on its tail; it '+q('kangaroo')+', as Hutchinson put it. That was not quite right either: the tail was stiff, and had to be broken in places to bend so far. But the spike was a thumb.',42584],
    swimmer:['Elasmosaurus','Theophilus Turner, an army surgeon in Kansas, dug it out near Fort Wallace in 1867 and sent it to Edward Drinker Cope in Philadelphia, who put it together with the head on the end of the tail. In March 1870 Joseph Leidy, his old teacher, pointed this out to a meeting. Cope tried to buy back every copy of the paper.',57178],
    flier:['Pteranodon','The largest flying creature then known: up to eighteen or nineteen feet from tip to tip, with a head three feet long and no teeth in it. Yet the weight of the largest, Seeley reports, '+q('wing')+'. The first pieces of it came out of the chalk of Kansas in the 1870s. He believed such animals were warm-blooded, and he was nearly alone in that.',35316],
    tracks:['The great footprints','Three-toed footprints, some of them more than a foot long, cover the red sandstone of the Connecticut valley. In 1854, when the Boston surgeon John Collins Warren wrote about his, they were taken for the tracks of enormous birds. They were made by dinosaurs. It was a better mistake than most.',34056],
    block:['A block from Lyme Regis','Blue lias, from under the cliffs at Lyme. Winter was the time for it, when the falls brought down new rock and the sea took it away again by the next tide. There is something in this one.'],
    freed:['Ichthyosaurus','A sea-dragon, out of its stone. Joseph Anning found the skull of one at Lyme Regis in 1811, and his sister Mary, who was twelve, found the rest of it some months afterwards. The lord of the manor paid the family about twenty-three pounds.',62891],
    crate:['A crate from the Red Deer River','A thigh bone in its plaster jacket, dug by Charles Sternberg and his sons from the badlands of Alberta. The jacket began in 1876, when Sternberg’s bones were falling to pieces. '+q('rice')+' They boiled it, dipped flour bags in it, and bound the bones up. Plaster came later. Cope, who sent him the money to begin, wrote: '+q('style')+' or words to that effect.',77814]
  };
  const DINNER={
    menu:['The bill of fare','Soups: mock turtle, julien, hare. Fish: cod and oyster sauce, fillets of whiting, turbot. Then roast turkey, ham, raised pigeon pie, boiled chicken and celery sauce; cutlets, curried rabbit, salmi of partridge; pheasants, woodcocks and snipes; jellies, charlotte russe and French pastry; and grapes, apples, pears, almonds and raisins, French plums, pines, filberts and walnuts. Sherry, Madeira, port, Moselle and claret. The card survives. Nobody records who washed up.'],
    invitation:['The invitation','Mr Waterhouse Hawkins requested the honour of your company at dinner in the mould of the Iguanodon at the Crystal Palace, on Saturday evening, December the 31st, 1853, at five o’clock. An answer would oblige.'],
    owen:['Professor Owen’s place','Richard Owen sat in the head of the Iguanodon, where its brain would have been. He had invented the word dinosaur eleven years before, and nobody at the table was likely to be allowed to forget it.'],
    hawkins:['Mr Hawkins’s place','Benjamin Waterhouse Hawkins, who had made the beast, sat in the middle of the left-hand side as host. His friend Joseph Prestwich was on his right and John Gould, the bird man, on his left.'],
    forbes:['Professor Forbes’s place','Edward Forbes, naturalist, sat towards the tail, near a musical friend whose singing, Hawkins wrote, greatly increased the pleasure of the evening. The party broke up well after midnight.'],
    names:['The names round the tent','Buckland, who described the Megalosaurus in 1824; Cuvier, who could tell a beast from a bone; Owen, who was present; and Mantell, who found the Iguanodon, and who had died the year before the dinner.'],
    found:['The Dinner in the Iguanodon','On New Year’s Eve 1853, before the park was opened, twenty-one gentlemen dined at the Crystal Palace in the mould of the Iguanodon. By Hawkins’s account the back was off it, so that it looked like a wide open boot, and they sat nine a side with an arch at either end. Not everyone is sure that they all fitted. Professor Owen’s guide to the monsters lies at his place.']
  };

  window.createDinosaurRoom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,sound=null,tone=null,move,analytics,isHolding=()=>false,
      registerSeat=null,doorKit=null,corridor=null,storage=null,search='',isReduced=()=>false,showPicture=null,pictures='assets/pictures/',openLink=null,openBook=null,now=()=>new Date()}=options;
    const DOOR=corridor?.dinosaurDoor||{x:1710,z:-16.83,yaw:0};
    const ROOM={cx:4600,cz:300,w:20,d:26,h:8.4},INNER={cx:4600,cz:345,w:5.6,d:9.6,h:4};
    const PRELOAD=6,KEEP=25;
    const DOOR_LOOK={style:'painted',color:0x33443f,glazed:true,fanlight:false,cornice:true,pediment:false,width:1.9,height:3.1};
    const P=window.ATHENAEUM_PERIOD||{colour:c=>c,print:d=>d,paint:(a,b,o)=>o};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&]iguanodon\b/.test(search)}catch(e){return false}};
    const newYearsEve=()=>{const d=now();return d.getMonth()===11&&d.getDate()===31};
    let root=null,time=0,lastNeeded=-1e9,transom=null,horn=null,swimmer=null,block=null,flier=null,hatch=null,book=null,flames=null,used=null,usedAt=-1e9,glass=0;
    const puts={horn:false,head:false,stone:0};
    const owned=[],ours=[],books=[],blockers=[],inner=[],seatIds=[],innerSeats=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(P.paint(THREE,canvasTexture,params)));
    const canvas=(draw,w,h,how)=>own(canvasTexture(P.print(draw,how),w,h));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    const cyl=(r1,r2,h,material,x,y,z,parent,seg=12)=>add(own(new THREE.CylinderGeometry(r1,r2,h,seg)),material,x,y,z,parent);
    const ball=(r,material,x,y,z,parent)=>add(own(new THREE.SphereGeometry(r,14,10)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    const solid=(list,x,z,w,d)=>list.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    // A clear pane to look at, for things made of many thin parts.
    let clear=null;const pane=(w,h,d,x,y,z,parent,data)=>mark(box(w,h,d,clear,x,y,z,parent),data);
    const use=(key,title,author,action)=>({type:'dinosaur-use',key,title,author,action});
    const shelfBooks=(ids,room)=>[...new Set([...(ids||[]),...(arrivals[room]||[])])].map(id=>findBook(id)).filter(Boolean);
    const catalogue=()=>({groups:GROUPS.map(g=>({...g,books:shelfBooks(OWN[g.key],'dinosaur-'+g.key).slice(0,10)})),found:shelfBooks([],'dinosaur-dinner')[0]||null});

    // The static batcher merges whatever carries no data of its own: anything that moves is told so.
    const moves=group=>group.traverse?.(o=>{if(!o.userData||!Object.keys(o.userData).length)o.userData={moves:true}});

    // ---------- making animals ----------
    // A body: rings joined into one skin. Each ring is [centre x,y,z, half width, half height] across `axis` z (a body or a
    // head) or y (a leg).
    function loft(rings,axis='z',seg=16){
      const pos=[],uv=[],index=[],n=rings.length;
      rings.forEach(([x,y,z,a,b],i)=>{for(let k=0;k<=seg;k++){const t=k/seg*Math.PI*2,c=Math.cos(t)*a,s=Math.sin(t)*b;pos.push(x+c,axis==='z'?y+s:y,axis==='z'?z:z+s);uv.push(k/seg*4,(axis==='z'?z:y)*.9)}});
      for(let i=0;i<n-1;i++)for(let k=0;k<seg;k++){const a=i*(seg+1)+k,b=a+seg+1;index.push(a,b,a+1,b,b+1,a+1)}
      const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));g.setIndex(index);g.computeVertexNormals();
      // One smooth skin: the seam's two edges share a normal.
      const no=g.attributes?.normal;if(no?.count)for(let i=0;i<n;i++){const a=i*(seg+1),b=a+seg,v=[no.getX(a)+no.getX(b),no.getY(a)+no.getY(b),no.getZ(a)+no.getZ(b)],l=Math.hypot(...v)||1;no.setXYZ(a,v[0]/l,v[1]/l,v[2]/l);no.setXYZ(b,v[0]/l,v[1]/l,v[2]/l)}
      return g}
    // A smooth line through some points, sampled evenly: [x,y,z] each.
    function line(points,n){
      const at=t=>{const i=Math.min(points.length-2,Math.floor(t)),f=t-i,p=k=>points[Math.max(0,Math.min(points.length-1,k))],a=p(i-1),b=p(i),c=p(i+1),d=p(i+2);
        return [0,1,2].map(j=>.5*(2*b[j]+(c[j]-a[j])*f+(2*a[j]-5*b[j]+4*c[j]-d[j])*f*f+(3*b[j]-a[j]-3*c[j]+d[j])*f*f*f))};
      const fine=[];for(let i=0;i<=200;i++)fine.push(at(i/200*(points.length-1)));
      const run=[0];for(let i=1;i<fine.length;i++)run.push(run[i-1]+Math.hypot(...fine[i].map((v,j)=>v-fine[i-1][j])));
      const out=[];let k=0;for(let i=0;i<n;i++){const want=run.at(-1)*i/(n-1);while(k<run.length-2&&run[k+1]<want)k++;const f=(want-run[k])/Math.max(1e-6,run[k+1]-run[k]);out.push(fine[k].map((v,j)=>v+(fine[k+1][j]-v)*f))}
      return out}
    // A skeleton's bones: every long bone and every vertebra of an animal, as two InstancedMeshes.
    function bones(material){
      const long=[],knob=[],turn=new THREE.Object3D();
      return {
        bone(a,b,r){long.push([a,b,r])},
        limb(points,r){for(let i=1;i<points.length;i++)this.bone(points[i-1],points[i],Array.isArray(r)?r[i-1]:r)},
        joint(p,r,to=null){knob.push([p,r,to])},
        // A backbone along `points`, its vertebrae `size(i)` across, with a spine standing on each and ribs from `ribs` ones.
        back(points,{size,spine=()=>0,rib=()=>null}){
          points.forEach((p,i)=>{const a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)],l=Math.hypot(b[1]-a[1],b[2]-a[2])||1,t=[(b[1]-a[1])/l,(b[2]-a[2])/l],down=[t[1],-t[0]];
            const s=size(i),h=spine(i);this.joint(p,s,b);if(h)this.bone(p,[p[0],p[1]-down[0]*h,p[2]-down[1]*h],s*.42);
            const w=rib(i);if(w)for(const side of [-1,1]){let last=p;for(let k=1;k<=5;k++){const o=k/5*2.5,next=[p[0]+side*Math.sin(o)*w[0],p[1]+down[0]*w[1]*(1-Math.cos(o))/2,p[2]+down[1]*w[1]*(1-Math.cos(o))/2];this.bone(last,next,w[2]||.028);last=next}}})},
        build(parent){
          const shaft=own(new THREE.CylinderGeometry(1,1,1,7,4));const pa=shaft.attributes?.position;
          if(pa?.count){for(let i=0;i<pa.count;i++){const y=pa.getY(i),f=.62+Math.pow(Math.abs(y)*2,3)*.62;pa.setX(i,pa.getX(i)*f);pa.setZ(i,pa.getZ(i)*f)}shaft.rotateX(Math.PI/2);shaft.computeVertexNormals()}
          const spool=own(new THREE.CylinderGeometry(1,1,1.5,8));spool.rotateX?.(Math.PI/2);
          const lm=new THREE.InstancedMesh(shaft,material,long.length),km=knob.length?new THREE.InstancedMesh(spool,material,knob.length):null;
          long.forEach(([a,b,r],i)=>{turn.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);turn.lookAt(b[0],b[1],b[2]);turn.scale.set(r,r,Math.max(.01,Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])));turn.updateMatrix();lm.setMatrixAt(i,turn.matrix)});
          knob.forEach(([p,r,to],i)=>{turn.position.set(...p);turn.rotation.set(0,0,0);if(to)turn.lookAt(...to);turn.scale.set(r,r,r);turn.updateMatrix();km.setMatrixAt(i,turn.matrix)});
          const made=[lm,km].filter(Boolean);for(const m of made){m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere?.();m.castShadow=false;parent.add(m)}return made}
      }}

    // ---------- the door, in the Long Corridor's north branch ----------
    const doorData={type:'dinosaur-door',title:'The Dinosaur Gallery',author:'A museum hall of about 1905, after closing time: the Iguanodon as it was in 1854, and the Iguanodon as it was in 1882. Something very large is looking out over the door.',action:'ENTER'};
    function buildDoor(){
      const g=new THREE.Group();g.name='dinosaur-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const markDoor=(object,d)=>{object.userData=d;interactables.push(object);return object};
      if(!doorKit?.hang(g,{data:doorData,mark:markDoor,...DOOR_LOOK,...doorKit.readingRoom?.('THE DINOSAUR GALLERY','As they were known, 1812 to 1915')}))
        markDoor(add(new THREE.BoxGeometry(1.9,3.1,.12),new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.7}),0,1.55,.06,g),doorData);
      const clay=new THREE.MeshStandardMaterial({color:0x6d5f4a,roughness:.95}),dark=new THREE.MeshStandardMaterial({color:0x3a332b,roughness:.8});
      const piece=(w,h,d,m,x,y,z)=>{const p=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m);p.position.set(x,y,z);g.add(p);return p};
      // A terracotta surround, as at the Natural History Museum: a pier either side with ammonites on it, and a transom window.
      const relief=canvasTexture((c,W,H)=>{c.fillStyle='#a58b68';c.fillRect(0,0,W,H);
        for(let k=0;k<4;k++){const y=H*(.14+k*.24),R=W*.36;c.fillStyle='rgba(60,42,24,.25)';c.beginPath();c.arc(W/2+4,y+5,R,0,7);c.fill();c.fillStyle='#b89e78';c.beginPath();c.arc(W/2,y,R,0,7);c.fill();
          c.strokeStyle='#5f4a31';c.lineWidth=5;c.beginPath();for(let t=0;t<=Math.PI*6;t+=.1){const r=R*(1-t/(Math.PI*6.4));c[t?'lineTo':'moveTo'](W/2+Math.cos(t+k)*r,y+Math.sin(t+k)*r)}c.stroke();
          c.lineWidth=2;for(let a=0;a<30;a++){const t=a/30*Math.PI*2;c.beginPath();c.moveTo(W/2+Math.cos(t)*R*.98,y+Math.sin(t)*R*.98);c.lineTo(W/2+Math.cos(t+.12)*R*.7,y+Math.sin(t+.12)*R*.7);c.stroke()}}
        c.strokeStyle='#5f4a31';c.lineWidth=6;c.strokeRect(5,5,W-10,H-10)},128,512);
      for(const s of [-1,1]){const pier=new THREE.Mesh(new THREE.BoxGeometry(.36,3.3,.16),[clay,clay,clay,clay,new THREE.MeshStandardMaterial({color:0xa8a8a8,map:relief,roughness:.95}),clay]);pier.position.set(s*1.36,1.65,.08);g.add(pier);markDoor(pier,doorData)}
      piece(3.16,.12,.34,clay,0,3.36,.17);piece(3.16,.14,.34,clay,0,4.4,.17);for(const s of [-1,1])piece(.36,.92,.3,clay,s*1.4,3.88,.15);
      // Through the transom: the hall by gaslight, and a skull that seems to turn as the reader goes by.
      const hall=canvasTexture(P.print((c,W,H)=>{const l=c.createLinearGradient(0,0,0,H);l.addColorStop(0,'#1c211f');l.addColorStop(1,'#a8874e');c.fillStyle=l;c.fillRect(0,0,W,H);
        c.strokeStyle='rgba(20,18,14,.8)';c.lineWidth=9;for(let i=0;i<7;i++){c.beginPath();c.moveTo(i*W/6,H);c.quadraticCurveTo(i*W/6+W*.04,-H*.2,W/2,-H*.4);c.stroke()}
        c.save();c.translate(W*.5,H*.62);c.scale(H/150,H/150);{const b=c.createLinearGradient(0,-60,0,56);b.addColorStop(0,'#b8a47a');b.addColorStop(.55,'#8d7a56');b.addColorStop(1,'#5c4c34');c.fillStyle=b}c.strokeStyle='#2c2318';c.lineWidth=1.4;
        // the skull, in profile, larger than the window has room for
        c.beginPath();c.moveTo(-120,-8);c.quadraticCurveTo(-112,-34,-70,-40);c.quadraticCurveTo(-20,-62,34,-60);c.quadraticCurveTo(86,-56,96,-20);c.lineTo(104,18);c.lineTo(78,30);c.lineTo(60,8);c.lineTo(-60,10);c.quadraticCurveTo(-104,16,-120,-8);c.fill();c.stroke();
        c.beginPath();c.moveTo(-108,20);c.lineTo(56,20);c.lineTo(84,40);c.lineTo(66,56);c.lineTo(-84,44);c.quadraticCurveTo(-112,40,-108,20);c.fill();c.stroke();
        c.fillStyle='#1a1510';c.beginPath();c.ellipse(26,-30,17,14,0,0,7);c.fill();c.beginPath();c.ellipse(66,-26,10,17,.2,0,7);c.fill();c.beginPath();c.ellipse(-92,-20,10,6,-.3,0,7);c.fill();
        c.strokeStyle='rgba(40,30,18,.5)';c.lineWidth=1;for(let i=0;i<9;i++){c.beginPath();c.moveTo(-100+i*18,-30-i*2);c.quadraticCurveTo(-80+i*20,-8,-92+i*22,6);c.stroke()}c.fillStyle='#b5a47e';for(let i=0;i<14;i++){c.beginPath();c.moveTo(-52+i*8,8);c.lineTo(-48+i*8,20);c.lineTo(-44+i*8,8);c.fill();c.stroke()}
        c.fillStyle='rgba(255,206,130,.9)';c.beginPath();c.arc(28,-31,2.6,0,7);c.fill();c.restore()},{how:.6}),1024,360);
      hall.repeat?.set?.(.82,1);if(hall.offset)hall.offset.x=.09;
      const view=new THREE.Mesh(new THREE.PlaneGeometry(2.44,.92),new THREE.MeshStandardMaterial({map:hall,emissive:0xffffff,emissiveMap:hall,emissiveIntensity:.5,roughness:.35}));view.position.set(0,3.88,.1);g.add(view);markDoor(view,doorData);
      for(const x of [-.41,.41])piece(.05,.92,.06,dark,x,3.88,.13);
      transom=hall}

    // ---------- the hall ----------
    function buildRoom(){
      root=new THREE.Group();root.name='dinosaur-room';clear=own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;let k=7;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      // Bands of buff and slate-blue terracotta over a green tiled dado; a floor of tiles; a roof of iron and glass.
      const clay=canvas((c,W,H)=>{for(let y=0;y<8;y++){const blue=y===2||y===6;for(let x=-1;x<4;x++){const t=rnd()*16-8;c.fillStyle=blue?`rgb(${104+t},${116+t},${126+t})`:`rgb(${184+t},${174+t},${156+t})`;c.fillRect(x*W/4+(y%2)*W/8,y*H/8,W/4-2,H/8-2)}}},512,512,{tile:true});
      clay.wrapS=clay.wrapT=THREE.RepeatWrapping;clay.repeat.set(5,2.2);
      const tiles=canvas((c,W,H)=>{c.fillStyle='#4c463c';c.fillRect(0,0,W,H);for(let y=0;y<8;y++)for(let x=0;x<8;x++){const t=rnd()*12;c.fillStyle=(x+y)%2?`rgb(${138+t},${130+t},${114+t})`:`rgb(${78+t},${84+t},${84+t})`;c.fillRect(x*W/8+1,y*H/8+1,W/8-2,H/8-2)}},512,512,{tile:true});
      tiles.wrapS=tiles.wrapT=THREE.RepeatWrapping;tiles.repeat.set(5,6.5);
      const wall=std({color:0xcccccc,map:clay,roughness:.92}),dado=std({color:0x3d5247,roughness:.55}),oak=std({color:0x5a4027,roughness:.7}),dark=std({color:0x2c2118,roughness:.8}),
        iron=std({color:0x39443f,roughness:.6}),brass=MAT.brass||std({color:0x9a7836,metalness:.55,roughness:.45}),bone=std({color:0xc2ae88,roughness:.75}),plaster=own(new THREE.MeshStandardMaterial({color:0xa9a89f,roughness:1}));
      box(w,.3,d,std({color:0xc8c0b2,map:tiles,roughness:.8}),cx,-.15,cz,root);
      for(const [bx,bz,bw,bd] of [[cx,z0,w,.3],[cx,z1,w,.3],[x0,cz,.3,d],[x1,cz,.3,d]])box(bw,h,bd,wall,bx,h/2,bz,root);
      for(const [bx,bz,bw,bd] of [[cx,z0+.17,w,.04],[cx,z1-.17,w,.04],[x0+.17,cz,.04,d],[x1-.17,cz,.04,d]]){box(bw,1,bd,dado,bx,.5,bz,root);box(bw+.02,.07,bd+.06,oak,bx,1.03,bz,root)}
      // The roof: plaster coves, iron ribs, and a long lantern of glass on a cloudy night.
      const night=canvas((c,W,H)=>{c.fillStyle='#2a3034';c.fillRect(0,0,W,H);for(let i=0;i<60;i++){const x=rnd()*W,y=rnd()*H,r=20+rnd()*70,l=c.createRadialGradient(x,y,1,x,y,r);l.addColorStop(0,`rgba(${120+rnd()*40},${116+rnd()*30},104,.2)`);l.addColorStop(1,'rgba(120,116,104,0)');c.fillStyle=l;c.fillRect(x-r,y-r,r*2,r*2)}
        c.fillStyle='rgba(236,226,196,.8)';c.beginPath();c.arc(W*.66,H*.3,17,0,7);c.fill();c.strokeStyle='#161a1a';c.lineWidth=5;for(let i=0;i<=6;i++){c.beginPath();c.moveTo(i*W/6,0);c.lineTo(i*W/6,H);c.stroke()}for(let i=0;i<=16;i++){c.beginPath();c.moveTo(0,i*H/16);c.lineTo(W,i*H/16);c.stroke()}},256,1024,{how:.5});
      const roof=add(own(new THREE.PlaneGeometry(6,d)),own(new THREE.MeshStandardMaterial({map:night,emissive:0xffffff,emissiveMap:night,emissiveIntensity:.5,roughness:1})),cx,h+.7,cz,root);roof.rotation.x=Math.PI/2;
      for(const s of [-1,1]){const cove=box(7.3,.12,d,plaster,cx+s*6.6,h+.02,cz,root);cove.rotation.z=-s*.12;box(.16,.62,d,iron,cx+s*3.02,h+.42,cz,root)}
      box(6.2,.9,.2,plaster,cx,h+.4,z0,root);box(6.2,.9,.2,plaster,cx,h+.4,z1,root);
      const rib=own(new THREE.TorusGeometry(9.6,.09,6,28,Math.PI));for(let i=0;i<6;i++){const z=z0+2.2+i*(d-4.4)/5,a=add(rib,iron,cx,h-2.35,z,root);a.scale.set(1,.27,1);for(const s of [-1,1]){box(.2,h-2.3,.26,iron,cx+s*9.68,(h-2.3)/2,z,root);box(.44,.2,.44,iron,cx+s*9.62,h-2.3,z,root)}}
      const sign=label('THE DINOSAUR GALLERY','As they were known, 1812 to 1915',3.4,.62);sign.position.set(cx-3.4,2.9,z1-.18);sign.rotation.y=Math.PI;root.add(sign);mark(sign,cardData('sign'));
      buildModel(cx-4.9,cz-1.2,oak,iron,dark);
      buildSkeleton(cx+4.9,cz-1.6,bone,oak,iron);
      buildSwimmer(cx,z0+1.15,bone,oak);
      buildFlier(cx,h-2.6,cz-7.9,bone,iron,brass);
      buildTracks(cx,cz);
      buildBlock(x0+2.1,cz+9.6,oak,dark);
      buildCrate(x1-2,cz+9.7,oak,plaster,dark);
      for(const s of [-1,1])bench(cx+s*.38,cz+1.2,s*Math.PI/2,oak,iron);
      solid(blockers,cx,cz+1.2,1.7,2.3);
      for(const key of Object.keys(PICTURES))if(PICTURES[key].wall!=='inner')hang(key,oak);
      lamp(cx,h-1.9,cz+5,brass,24);lamp(cx,h-1.9,cz-3.4,brass,24);
      const {groups,found}=catalogue(),geometry=own(new THREE.BoxGeometry(.5,.7,.1));
      for(const group of groups)shelf(group,geometry,oak,brass);
      seatIds.splice(0,seatIds.length,...books.map(b=>b.userData.book.id));book=found;
      buildDinner(oak,dark,brass,geometry);
      if(wasFound())lightHatch(false);else if(newYearsEve())lightHatch(false);
      const exit={type:'dinosaur-exit',title:'Back to the Long Corridor',author:'Out into the corridor’s north branch, two doors along from the carved screen.',action:'RETURN'};
      if(!doorKit?.hang(root,{data:exit,mark,x:cx,z:z1-.2,yaw:Math.PI,label:'THE LONG CORRIDOR',onward:'towards the Grand Hall',own,...DOOR_LOOK}))mark(box(1.9,3.1,.14,oak,cx,1.55,z1-.2,root),exit);
      scene.add(root)}
    const cardData=(key,action='READ')=>({type:'dinosaur-card',key,title:CARDS[key][0],author:CARDS[key][1].split('. ')[0].replace(/\.?$/,'.'),action});
    function label(text,sub,w,h){
      const W=640,H=Math.round(640*h/w),map=canvas((c)=>{c.fillStyle='#bfb291';c.fillRect(0,0,W,H);c.strokeStyle='#4a3826';c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2a2118';c.textAlign='center';
        let s=Math.min(84,H*.42);c.font=`bold ${s}px Georgia`;while(s>12&&c.measureText(text).width>W-60){s--;c.font=`bold ${s}px Georgia`}c.fillText(text,W/2,sub?H*.48:H*.6);if(sub){c.font=`italic ${Math.round(s*.6)}px Georgia`;c.fillText(sub,W/2,H*.48+s*.85)}},W,H,{how:.2});
      return new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),own(new THREE.MeshStandardMaterial({map,roughness:.9})))}
    // A museum label on a sloping stand.
    function stand(x,z,yaw,text,sub,data,parent=root){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;parent.add(g);const post=std({color:0x39443f,roughness:.6});cyl(.025,.03,.98,post,0,.49,0,g,8);cyl(.15,.17,.04,post,0,.02,0,g,14);
      const top=new THREE.Group();top.position.set(0,1.03,0);top.rotation.x=-.95;g.add(top);mark(box(.66,.4,.03,std({color:0x5a4027,roughness:.7}),0,0,0,top),data);const face=label(text,sub,.6,.34);face.position.z=.018;top.add(face);mark(face,data);solid(blockers,x,z,.36,.36);return g}
    function lamp(x,y,z,brass,power){
      const g=new THREE.Group();g.position.set(x,y,z);root.add(g);cyl(.012,.012,2.2,brass,0,1.2,0,g,5);const ring=add(own(new THREE.TorusGeometry(.62,.025,6,28)),brass,0,.1,0,g);ring.rotation.x=Math.PI/2;
      const globe=std({color:0xf2dcae,emissive:0xffc676,emissiveIntensity:1.1,roughness:.6});for(let i=0;i<5;i++){const a=i/5*Math.PI*2;ball(.12,globe,Math.cos(a)*.62,.2,Math.sin(a)*.62,g)}
      const light=new THREE.PointLight(0xffe9d0,power,30,1.35);light.position.set(x,y-.3,z);root.add(light)}

    // ---------- the shelves ----------
    function shelfSpot(group,offset,inset=.42){const {cx,cz,w}=ROOM;return group.wall==='west'?{x:cx-w/2+inset,z:cz+group.along-offset,yaw:Math.PI/2}:{x:cx+w/2-inset,z:cz+group.along+offset,yaw:-Math.PI/2}}
    function placeBook(b,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(b)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.06;
      mesh.userData={type:'book',book:b,loaded:false,dinosaur:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function shelf(group,geometry,oak,brass){
      if(!group.books.length)return;const per=Math.ceil(group.books.length/2),step=.66,length=Math.max(2.4,per*step+.4),ROWS=[1.02,1.98],{cx,w}=ROOM,s=shelfSpot(group,0,.36),wx=group.wall==='west'?cx-w/2:cx+w/2,dir=group.wall==='west'?1:-1;
      // An oak museum case, open at the front, with a back of baize.
      box(.05,2.62,length,std({color:0x3d5247,roughness:.95}),wx+dir*.2,1.31,s.z,root);for(const e of [-1,1])box(.5,2.7,.07,oak,wx+dir*.42,1.35,s.z+e*(length/2+.03),root);
      for(const y of [.1,.6,1.56,2.66])box(.5,.07,length+.12,oak,wx+dir*.42,y,s.z,root);box(.46,.46,length,oak,wx+dir*.4,.36,s.z,root);box(.6,.1,length+.3,oak,wx+dir*.44,2.74,s.z,root);
      group.books.forEach((b,i)=>{const row=i<per?1:0,n=row?per:group.books.length-per,col=row?i:i-per;placeBook(b,{...shelfSpot(group,(col-(n-1)/2)*step),y:ROWS[row]},geometry,group.key)});
      solid(blockers,wx+dir*.44,s.z,.9,length+.3);
      const sign=label(group.name,group.sub,2.3,.4);sign.position.set(wx+dir*.3,3.06,s.z);sign.rotation.y=dir*Math.PI/2;root.add(sign);mark(sign,{type:'dinosaur-card',title:group.name.charAt(0)+group.name.slice(1).toLowerCase(),author:group.sub+'.',action:'READ'})}
    function hang(key,oak,parent=root){
      const p=PICTURES[key],{cx,cz,w}=ROOM,g=new THREE.Group(),height=p.width*p.aspect;
      if(p.wall==='west'){g.position.set(cx-w/2+.19,p.y||1.95,cz+p.along);g.rotation.y=Math.PI/2}else if(p.wall==='east'){g.position.set(cx+w/2-.19,1.95,cz+p.along);g.rotation.y=-Math.PI/2}
      else{g.position.set(INNER.cx,2.15,INNER.cz+INNER.d/2-.2);g.rotation.y=Math.PI}
      parent.add(g);const data={type:'dinosaur-picture',picture:key,title:p.title,author:p.text.split('. ')[0].replace(/\.?$/,'.'),action:'LOOK CLOSELY'};
      mark(box(p.width+.18,height+.18,.05,oak,0,0,0,g),data);const mat=own(new THREE.MeshStandardMaterial({color:0x8a8270,roughness:.9})),sheet=mark(add(own(new THREE.PlaneGeometry(p.width,height)),mat,0,0,.03,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,t=>{if(!root)return t.dispose?.();t.colorSpace=THREE.SRGBColorSpace;own(t);mat.map=t;mat.color?.set?.(0xded2b8);mat.needsUpdate=true})}catch(e){}
      return sheet}

    // ---------- the Iguanodon of 1854 ----------
    function buildModel(x,z,oak,iron,dark){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);let k=5;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      const hide=canvas((c,W,H)=>{c.fillStyle='#767a60';c.fillRect(0,0,W,H);for(let y=0;y<16;y++)for(let i=-1;i<13;i++){const t=rnd()*22-11,px=(i+(y%2)*.5)*W/12,py=y*H/16;c.fillStyle=`rgb(${116+t},${120+t},${94+t})`;c.beginPath();c.ellipse(px+W/24,py+H/32,W/25,H/34,0,0,7);c.fill();c.strokeStyle='rgba(38,38,26,.55)';c.lineWidth=2;c.stroke()}
        for(let i=0;i<26;i++){const px=rnd()*W,py=rnd()*H,r=10+rnd()*34,l=c.createRadialGradient(px,py,1,px,py,r);l.addColorStop(0,'rgba(70,84,52,.4)');l.addColorStop(1,'rgba(70,84,52,0)');c.fillStyle=l;c.fillRect(px-r,py-r,r*2,r*2)}},512,512,{tile:true});
      hide.wrapS=hide.wrapT=THREE.RepeatWrapping;
      const skin=std({color:0xb9b49c,map:hide,roughness:.9,side:THREE.DoubleSide}),pale=std({color:0xa79f84,roughness:.9}),eye=std({color:0x2a2114,roughness:.5}),rock=std({color:0x7d7363,roughness:1}),gravel=std({color:0x8a7a5e,roughness:1});
      // Its island: a kerb of rough stone, gravel, some rocks and two cycads.
      box(3.6,.3,11.8,gravel,0,.15,0,g);const kerb=[];for(let i=0;i<46;i++){const long=i<32,s=i%2?1:-1,n=long?Math.floor(i/2):Math.floor((i-32)/2);kerb.push(long?[s*1.85,-5.7+n*.76]:[-1.6+n*.54,s*5.95])}
      const stone=new THREE.InstancedMesh(own(new THREE.DodecahedronGeometry(.3)),rock,kerb.length+7),o=new THREE.Object3D();
      [...kerb,[-1.2,4.9],[1.3,-4.6],[1.2,-3.6],[-1.3,-4.9],[-1.1,3.4],[1.35,4.6],[.9,5.2]].forEach(([px,pz],i)=>{o.position.set(px,i<46?.2:.38,pz);o.rotation.set(rnd()*3,rnd()*3,rnd()*3);const r=i<46?.9+rnd()*.35:1.2+rnd()*.7;o.scale.set(r,r*.8,r);o.updateMatrix();stone.setMatrixAt(i,o.matrix)});stone.instanceMatrix.needsUpdate=true;stone.computeBoundingSphere?.();g.add(stone);
      for(const [px,pz,s] of [[-1.25,4.3,1],[1.1,-5.1,.85]])cycad(g,px,pz,s);
      const Y=.3,body=new THREE.Group();body.position.y=Y;g.add(body);const look={...cardData('model'),action:'READ'};
      const skinned=(rings,axis,seg)=>mark(add(loft(rings,axis,seg),skin,0,0,0,body),look);
      // Tail, body and neck in one: it carried its bulk like a rhinoceros.
      skinned([[.7,.16,-5.5,.03,.03],[.62,.2,-5,.11,.12],[.45,.34,-4.3,.2,.22],[.22,.72,-3.5,.34,.38],[.06,1.3,-2.7,.62,.7],[0,1.86,-1.9,.98,1.08],[0,2.16,-1,1.22,1.32],[0,2.24,0,1.3,1.3],[0,2.24,1,1.2,1.2],[0,2.34,1.8,.96,1.02],[0,2.56,2.5,.68,.78],[0,2.78,3.05,.52,.6],[0,2.9,3.45,.46,.52]],'z',22);
      // The head: a lizard's, with a beak, a heavy jaw and small cross eyes.
      skinned([[0,2.92,3.3,.4,.44],[0,2.98,3.6,.5,.44],[0,2.98,3.95,.5,.38],[0,2.9,4.35,.41,.31],[0,2.79,4.75,.31,.25],[0,2.7,5.02,.21,.17],[0,2.67,5.16,.05,.05]],'z',18);
      skinned([[0,2.62,3.4,.36,.2],[0,2.5,3.8,.4,.17],[0,2.46,4.3,.32,.13],[0,2.47,4.75,.22,.1],[0,2.52,4.98,.05,.04]],'z',16);
      for(const s of [-1,1]){ball(.085,eye,s*.44,3.1,3.92,body);const brow=ball(.15,skin,s*.4,3.2,3.88,body);brow.scale.set(.8,.5,1.2);ball(.035,eye,s*.17,2.84,4.98,body);
        // Four thick legs and round feet with blunt toes.
        for(const [px,pz,top,r] of [[.86,-1.35,2.1,.66],[.84,1.45,1.95,.5]]){skinned([[s*px*.5,top+.62,pz,r*.12,r*.2],[s*px*.72,top+.45,pz,r*.55,r*.7],[s*px*.92,top+.12,pz,r*.85,r*1.08],[s*px,top-.25,pz,r*.92,r*1.12],[s*(px+.08),1.35,pz+.08,r*.84,r*.95],[s*(px+.08),.8,pz+.02,r*.6,r*.66],[s*(px+.08),.38,pz,r*.54,r*.6],[s*(px+.09),.14,pz+.1,r*.72,r*.86],[s*(px+.09),0,pz+.12,r*.74,r*.9]],'y',14);
          for(let i=-1;i<=1;i++){const toe=ball(.13,pale,s*(px+.09)+i*r*.42,.1,pz+.1+r*.86-Math.abs(i)*.06,body);toe.scale.set(.8,.75,1.25)}}}
      // The frill of low scales down its back.
      const scale=new THREE.InstancedMesh(own(new THREE.ConeGeometry(.09,.2,5)),skin,34);const ridge=line([[0,3.42,3.4],[0,3.33,2.5],[0,3.4,1.8],[0,3.5,.6],[0,3.52,-.4],[0,3.42,-1.2],[0,2.92,-1.9],[.06,1.98,-2.7],[.22,1.08,-3.5],[.45,.54,-4.3]],34);
      ridge.forEach((p,i)=>{o.position.set(...p);o.rotation.set(0,0,0);const s=.6+.6*Math.sin(i/33*Math.PI);o.scale.set(s,s,s*1.3);o.updateMatrix();scale.setMatrixAt(i,o.matrix)});scale.instanceMatrix.needsUpdate=true;scale.computeBoundingSphere?.();body.add(scale);
      // The horn that was not a horn. It lives in the hall's own group, since it has a journey to make.
      const cone=own(new THREE.ConeGeometry(.115,.44,12)),hornData=use('horn','The horn on its nose','A stout spike of bone, found with the rest and put where a rhinoceros keeps one.','TAKE IT OFF');
      const spike=add(cone,std({color:0xcdbb92,roughness:.6}),x,0,z,root);mark(spike,hornData);horn={mesh:spike,data:hornData,from:[x,Y+3.2,z+4.62],at:0,to:null,want:0};horn.put=f=>{const a=horn.from,b=horn.to||a,e=f*f*(3-2*f);spike.position.set(a[0]+(b[0]-a[0])*e,a[1]+(b[1]-a[1])*e+Math.sin(e*Math.PI)*1.4,a[2]+(b[2]-a[2])*e);spike.rotation.x=.28+e*(Math.PI*2-.1);spike.rotation.z=e*.6};
      pane(.7,.7,.8,0,3.1,4.75,body,hornData);
      // The plate in its side, and the light that will show round it.
      const glow=own(new THREE.MeshStandardMaterial({color:0x4a4636,emissive:0xff9a3c,emissiveIntensity:0,roughness:.8})),side=new THREE.Group();side.position.set(1.29,2.2,.1);side.rotation.z=.02;body.add(side);
      box(.05,1.02,.92,glow,0,0,0,side);const data=use('hatch','A plate in its side','A square of the cement is a different colour from the rest.','KNOCK'),plate=mark(box(.06,.94,.84,skin,.03,0,0,side),data);for(const [py,pz] of [[.4,.35],[-.4,.35],[.4,-.35],[-.4,-.35]])ball(.025,iron,.07,py,pz,side);
      hatch={glow,data,plate,lit:false};
      // The workmen's steps are still up against it.
      for(let i=0;i<6;i++)box(.28,.05,.8,oak,2.98-i*.24,.28+i*.29,.1,g);for(const s of [-1,1]){const rail=box(.06,.09,2.25,oak,2.3,1.02,.1+s*.42,g);rail.rotation.set(0,Math.PI/2,0);rail.rotation.order='YXZ';rail.rotation.x=.88}
      solid(blockers,x,z,3.95,12.3);solid(blockers,x+2.45,z+.1,1.3,1.05);
      stand(x+2.35,z+3.7,Math.PI/2-.35,'IGUANODON','as it was in 1854',look)}
    function cycad(parent,x,z,s){const g=new THREE.Group();g.position.set(x,.3,z);g.scale.setScalar(s);parent.add(g);cyl(.13,.17,.6,std({color:0x5a4a34,roughness:1}),0,.3,0,g,9);
      const leaf=own(new THREE.PlaneGeometry(.26,1.25,1,5)),pa=leaf.attributes?.position;if(pa?.count){for(let i=0;i<pa.count;i++){const y=pa.getY(i)+.625;pa.setY(i,y*.92);pa.setZ(i,-y*y*.38)}leaf.computeVertexNormals()}
      const map=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='#59683f';c.lineWidth=5;c.beginPath();c.moveTo(W/2,H);c.lineTo(W/2,4);c.stroke();c.lineWidth=4;for(let y=8;y<H-20;y+=9){const l=W*.46*Math.sin(Math.PI*(.12+.82*y/H));for(const s of [-1,1]){c.strokeStyle=y%2?'#66754a':'#4c5b36';c.beginPath();c.moveTo(W/2,y+10);c.lineTo(W/2+s*l,y);c.stroke()}}},96,384));
      const fronds=new THREE.InstancedMesh(leaf,own(new THREE.MeshStandardMaterial({map,transparent:true,alphaTest:.4,side:THREE.DoubleSide,roughness:.9})),13),o=new THREE.Object3D();o.rotation.order='YXZ';for(let i=0;i<13;i++){o.position.set(0,.58,0);o.rotation.set(-.5-(i%3)*.3,i/13*Math.PI*2,0);o.updateMatrix();fronds.setMatrixAt(i,o.matrix)}fronds.instanceMatrix.needsUpdate=true;fronds.computeBoundingSphere?.();g.add(fronds)}

    // ---------- the Iguanodon of 1882 ----------
    function buildSkeleton(x,z,bone,oak,iron){
      const g=new THREE.Group();g.position.set(x,.32,z);root.add(g);box(2.5,.32,8.4,oak,0,-.16,0,g);box(2.7,.08,8.6,std({color:0x2c2118,roughness:.8}),0,-.29,0,g);
      const B=bones(bone),look=cardData('skeleton');
      // Head to hip, then hip to tail, leaning back on it.
      const front=line([[0,4.72,2.55],[0,4.78,2.2],[0,4.5,1.85],[0,3.95,1.6],[0,3.25,1.05],[0,2.6,.35],[0,2.3,0]],34),tail=line([[0,2.3,0],[0,1.85,-.6],[0,1.15,-1.45],[0,.55,-2.3],[0,.2,-3.1],[0,.1,-3.95]],40);
      B.back(front,{size:i=>i<11?.055+i*.004:.105,spine:i=>i<10?.1:.2+.12*Math.min(1,(i-10)/8),rib:i=>i>11&&i<29?[.34+.24*Math.sin((i-11)/18*Math.PI),.62+.5*Math.sin((i-11)/18*Math.PI)]:null});
      B.back(tail,{size:i=>.11*(1-i/48),spine:i=>.34*(1-i/40)+.02});
      tail.forEach((p,i)=>{if(i>5&&i<30)B.bone(p,[0,p[1]-.26*(1-i/34),p[2]+.12],.018)});
      for(const s of [-1,1]){
        // Hip, thigh, shin and three great toes.
        B.limb([[s*.2,2.55,.5],[s*.24,2.5,-.05],[s*.2,2.2,-.6]],.075);B.bone([s*.24,2.4,0],[s*.16,1.35,-.75],.05);B.bone([s*.24,2.4,.05],[s*.22,2.02,.85],.045);
        B.limb([[s*.36,2.35,.05],[s*.5,1.5,.72],[s*.52,.62,.12]],[.12,.09]);B.bone([s*.6,1.45,.68],[s*.6,.64,.12],.035);
        for(const t of [-1,0,1]){B.bone([s*.52+t*.1,.6,.14],[s*.52+t*.17,.16,.46],.055);B.limb([[s*.52+t*.17,.16,.46],[s*.52+t*.23,.07,.7],[s*.52+t*.27,.04,.92]],[.048,.036])}
        // Shoulder blade, arm, and the hand with room for a thumb.
        B.bone([s*.3,3.75,1.5],[s*.42,3.1,.72],.06);B.limb([[s*.4,3.66,1.62],[s*.58,2.95,1.42],[s*.5,2.72,2.08]],[.085,.065]);B.bone([s*.62,2.9,1.44],[s*.58,2.66,2.06],.04);
        for(const t of [-1,0,1])B.limb([[s*.52+t*.06,2.7,2.1],[s*.52+t*.09,2.56,2.32],[s*.52+t*.11,2.4,2.46]],[.034,.028]);B.limb([[s*.62,2.68,2.08],[s*.72,2.5,2.2],[s*.74,2.36,2.24]],.022)}
      for(const m of B.build(g))ours.push(m);
      skull(g,bone,0,4.72,2.55,1.22);
      // The iron that holds it up.
      for(const [pz,h] of [[.9,2.85],[-1.2,1.3]])cyl(.035,.035,h,iron,0,h/2,pz,g,8);box(.7,.04,.04,iron,0,2.55,.75,g);
      pane(1.6,2.2,2,0,3.9,1.6,g,look);pane(1.5,2.3,3,0,1.25,0,g,look);
      const thumb=use('thumb','Its right hand','Three fingers and a bending little one, and at the side a socket with nothing in it.','LOOK');pane(.5,.5,.5,-.5,2.62,2.2,g,thumb);
      horn.to=[x-.7,.32+2.87,z+2.12];horn.thumb=thumb;horn.put(puts.horn?1:0);horn.at=horn.want=puts.horn?1:0;if(puts.horn)settleHorn();
      solid(blockers,x,z,2.8,8.7);stand(x-1.75,z+4.9,-Math.PI/2+.9,'IGUANODON','as it was in 1882',look)}
    // An Iguanodon's long horse's face.
    function skull(parent,bone,x,y,z,s){
      const g=new THREE.Group();g.position.set(x,y,z);g.scale.set(s*.95,s*1.4,s);g.rotation.x=.16;parent.add(g);const hole=std({color:0x1c1710,roughness:1}),two=own(bone.clone?.()||bone);two.side=THREE.DoubleSide;
      add(loft([[0,.02,-.16,.02,.02],[0,.02,-.12,.2,.2],[0,.03,.1,.2,.2],[0,.02,.32,.155,.16],[0,-.02,.58,.12,.115],[0,-.06,.8,.115,.08],[0,-.09,.9,.1,.045],[0,-.1,.92,.02,.01]],'z',14),two,0,0,0,g);
      add(loft([[0,-.16,-.12,.02,.02],[0,-.2,-.08,.17,.09],[0,-.25,.2,.13,.06],[0,-.25,.55,.1,.05],[0,-.23,.78,.095,.045],[0,-.21,.86,.02,.01]],'z',12),two,0,0,0,g);
      for(const e of [-1,1]){for(const [px,py,pz,r,l] of [[.178,.07,.14,.075,1],[.17,.05,-.05,.055,1.3],[.095,.02,.72,.045,1.6]]){const h=ball(r,hole,e*px,py,pz,g);h.scale.set(.5,1,l)}for(let i=0;i<12;i++){const t=cyl(.006,.014,.055,two,e*.115,-.155,.12+i*.034,g,5);t.rotation.z=e*.08}}return g}
    function settleHorn(){if(!horn?.thumb)return;horn.data.title='The thumb';horn.data.author='A stout spike of bone on the hand, where the Iguanodon kept it.';horn.data.action='LOOK';horn.thumb.title='Its thumb';horn.thumb.author='The spike fits.'}

    // ---------- the Elasmosaurus ----------
    function buildSwimmer(x,z,bone,oak){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      box(10.6,.7,1.4,oak,0,.35,0,g);box(10.8,.08,1.6,oak,0,.74,0,g);box(10.4,.03,1.3,std({color:0x8b7f66,roughness:1}),0,.8,0,g);box(10.6,.09,1.44,oak,0,2.5,0,g);
      box(10.5,1.7,.03,std({color:0x34433f,roughness:1}),0,1.64,-.62,g);for(const sx of [-5.26,-1.76,1.76,5.26])for(const sz of [-.66,.66])box(.07,1.74,.07,oak,sx,1.64,sz,g);
      const glassy=own(new THREE.MeshStandardMaterial({color:0xc8d4cc,transparent:true,opacity:.07,roughness:.1,depthWrite:false}));const front=add(own(new THREE.PlaneGeometry(10.5,1.68)),glassy,0,1.64,.67,g);
      const a=new THREE.Group();a.position.set(0,.82,0);a.rotation.y=Math.PI/2;g.add(a);const B=bones(bone);
      const neck=line([[0,1.12,4.35],[0,1.06,3.7],[0,.86,2.6],[0,.76,1.5],[0,.78,.4],[0,.82,-.1]],58),back=line([[0,.82,-.1],[0,.86,-.9],[0,.82,-1.8],[0,.76,-2.4]],16),tail=line([[0,.76,-2.4],[0,.7,-3.2],[0,.78,-4],[0,.86,-4.45]],24);
      B.back(neck,{size:i=>.035+i*.0009,spine:i=>.07+i*.0014});B.back(back,{size:()=>.092,spine:()=>.2,rib:i=>i&&i<15?[.36+.14*Math.sin(i/15*Math.PI),.52,.022]:null});B.back(tail,{size:i=>.085*(1-i/40),spine:i=>.17*(1-i/28)});
      for(const s of [-1,1])for(const [pz,l] of [[-.25,1],[-2.1,.86]]){B.bone([s*.3,.55,pz],[s*.44,.3,pz-.42*l],.062);for(let t=0;t<5;t++)B.limb([[s*.44,.3,pz-.42*l],[s*(.46+t*.02),.16,pz-(.74+t*.02)*l+t*.05-.1],[s*(.44+t*.03),.07,pz-(1.16-t*.07)*l+t*.07-.05]],[.026,.018])}
      for(const m of B.build(a))ours.push(m);
      // The head, which travels.
      const head=new THREE.Group();a.add(head);const two=own(bone.clone?.()||bone);two.side=THREE.DoubleSide;const hole=std({color:0x1c1710,roughness:1});
      add(loft([[0,0,-.1,.02,.02],[0,.01,-.06,.085,.075],[0,.01,.1,.09,.07],[0,-.01,.28,.055,.045],[0,-.02,.4,.035,.026],[0,-.02,.43,.01,.01]],'z',12),two,0,0,0,head);add(loft([[0,-.07,-.06,.05,.02],[0,-.09,.12,.07,.02],[0,-.075,.38,.03,.015],[0,-.07,.41,.005,.005]],'z',10),two,0,0,0,head);
      for(const s of [-1,1]){const h=ball(.028,hole,s*.075,.035,.13,head);h.scale.x=.5;for(let i=0;i<8;i++)cyl(.002,.008,.06,two,s*(.062-i*.005),-.05,.14+i*.034,head,4)}
      moves(head);const path=line([[0,.92,-4.55],[0,1.5,-3.9],[0,1.52,0],[0,1.5,3.6],[0,1.15,4.45]],60),data=use('head','Elasmosaurus, restored by Professor Cope','A sea-lizard thirty-four feet long, in the American style, with a short neck and a remarkable tail.','LOOK AGAIN');
      const put=f=>{const e=f*f*(3-2*f),i=Math.min(58,Math.floor(e*59)),r=e*59-i,p=path[i],n=path[i+1];head.position.set(0,p[1]+(n[1]-p[1])*r,p[2]+(n[2]-p[2])*r);head.rotation.y=Math.PI*(1-e)};
      swimmer={data,put,at:puts.head?1:0,want:puts.head?1:0};put(swimmer.at);if(puts.head)settleHead();
      mark(front,data);pane(10.4,1.5,1.2,0,1.6,0,g,data);
      for(const px of [-4.3,0,4.3])pane(2.6,1.5,.1,px,1.6,.72,g,data);
      const plate=label('ELASMOSAURUS PLATYURUS','Fort Wallace, Kansas, 1867',1.7,.3);plate.position.set(0,.45,.71);g.add(plate);mark(plate,data);solid(blockers,x,z,10.9,1.7)}
    function settleHead(){if(!swimmer)return;swimmer.data.title='Elasmosaurus, the right way round';swimmer.data.author='A very long neck, a short tail, and the head where the animal would have wanted it.';swimmer.data.action='LOOK'}

    // ---------- the Pteranodon ----------
    function buildFlier(x,y,z,bone,iron,brass){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=.35;root.add(g);const hide=own(new THREE.MeshStandardMaterial({color:P.colour(0x7a5c40),transparent:true,opacity:.62,side:THREE.DoubleSide,roughness:.9,depthWrite:false}));
      const B=bones(bone),spine=line([[0,.12,.75],[0,.04,.45],[0,0,.1],[0,-.02,-.3],[0,-.06,-.62]],16);B.back(spine,{size:i=>i<6?.032:.042,spine:()=>.05,rib:i=>i>6&&i<13?[.13,.2,.011]:null});for(const s of [-1,1]){B.limb([[s*.08,-.06,-.5],[s*.18,-.2,-.75],[s*.2,-.16,-1.05],[s*.22,-.2,-1.2]],[.02,.015,.01])}
      const parts=B.build(g),two=own(bone.clone?.()||bone);two.side=THREE.DoubleSide;
      // Its toothless beak and the crest behind.
      const head=new THREE.Group();head.position.set(0,.16,.78);head.rotation.x=.35;g.add(head);add(loft([[0,.34,-.72,.006,.02],[0,.2,-.4,.016,.08],[0,.05,-.05,.055,.1],[0,.02,.14,.05,.065],[0,-.02,.6,.018,.022],[0,-.03,.86,.003,.004]],'z',10),two,0,0,0,head);add(loft([[0,-.06,-.02,.035,.02],[0,-.07,.3,.018,.015],[0,-.05,.8,.003,.003]],'z',8),two,0,0,0,head);
      const wings=[];
      for(const s of [-1,1]){const w=new THREE.Group();w.position.set(s*.1,.02,.18);g.add(w);const W=bones(bone);W.limb([[0,0,0],[s*.34,.02,-.12],[s*.86,.05,.22],[s*1.35,.05,.12]],[.034,.028,.022]);W.limb([[s*1.35,.05,.12],[s*1.95,.03,-.12],[s*2.5,-.01,-.42],[s*2.95,-.06,-.8]],[.02,.015,.01]);for(const t of [0,1,2])W.bone([s*1.35,.05,.12],[s*(1.36+t*.03),.02,.3-t*.04],.008);W.build(w);
        const sh=[[0,0],[.34,-.12],[.86,.22],[1.35,.12],[1.95,-.12],[2.5,-.42],[2.95,-.8],[2.2,-.78],[1.4,-.72],[.7,-.9],[.1,-1.1]],pos=[];for(let i=1;i<sh.length-1;i++)for(const p of [sh[0],sh[i],sh[i+1]])pos.push(s*p[0],.02,p[1]);
        const skin=own(new THREE.BufferGeometry());skin.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));skin.computeVertexNormals();add(skin,hide,0,0,0,w);wings.push([w,s])}
      for(const [px,pz] of [[0,.4],[0,-.4]])cyl(.006,.006,2.6,iron,px,1.3,pz,g,4);
      const data=use('flier','Pteranodon','A flying lizard with a wing on one finger, hung from the roof on wires. The cord works the wings.','PULL THE CORD');
      cyl(.007,.007,y-1.5,brass,x+2.6,1.5+(y-1.5)/2,z-.9,root,4);const tassel=mark(cyl(.03,.055,.2,std({color:0x7a2e24,roughness:.9}),x+2.6,1.42,z-.9,root,10),data);pane(.4,.8,.4,x+2.6,1.6,z-.9,root,data);
      moves(g);flier={g,wings,data,until:-1,home:g.position.y,phase:0,tassel};for(const m of parts)ours.push(m)}

    // ---------- the footprints ----------
    function buildTracks(cx,cz){
      const print=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(32,26,18,.62)';c.beginPath();c.ellipse(W/2,H*.76,W*.15,H*.13,0,0,7);c.fill();for(const [a,l] of [[-.55,.52],[0,.66],[.55,.52]]){c.save();c.translate(W/2,H*.76);c.rotate(a);c.beginPath();c.moveTo(-W*.09,0);c.quadraticCurveTo(-W*.12,-H*l*.6,0,-H*l);c.quadraticCurveTo(W*.12,-H*l*.6,W*.09,0);c.fill();c.restore()}},256,256));
      const m=new THREE.InstancedMesh(own(new THREE.PlaneGeometry(.52,.52)),own(new THREE.MeshStandardMaterial({map:print,transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-4})),13),o=new THREE.Object3D();o.rotation.order='YXZ';
      for(let i=0;i<13;i++){const t=i/12,z=cz+10.6-t*19,x=cx+1.95+Math.sin(t*3.4)*.35;o.position.set(x+(i%2?.2:-.2),.012,z);o.rotation.set(-Math.PI/2,(i%2?-.1:.1),0);o.updateMatrix();m.setMatrixAt(i,o.matrix)}m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere?.();root.add(m);
      const data=cardData('tracks');pane(1,.12,1.6,cx+2.25,.06,cz+7.4,root,data);stand(cx+3.15,cz+7.5,-Math.PI/2,'GREAT FOOTPRINTS','in the sandstone of the Connecticut',data)}

    // ---------- the block from Lyme ----------
    function buildBlock(x,z,oak,dark){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI/2;root.add(g);let k=9;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      for(const s of [-1,1]){for(const e of [-1,1]){const leg=box(.08,.78,.08,oak,s*.85,.38,e*.34,g);leg.rotation.x=-e*.14}box(.1,.08,.86,oak,s*.85,.76,0,g)}
      const relief=canvas((c,W,H)=>{c.fillStyle='#6d6f6c';c.fillRect(0,0,W,H);for(let i=0;i<900;i++){c.fillStyle=`rgba(${rnd()>.5?'30,30,28':'170,168,156'},${rnd()*.14})`;c.fillRect(rnd()*W,rnd()*H,2+rnd()*12,1+rnd()*3)}
        // An ichthyosaur, squashed flat: beak, great ringed eye, ribs, paddles and a bent tail.
        const Y=x=>H*.46-Math.sin((x/W-.1)*2.6)*H*.1,tone=()=>{const t=rnd()*26;return `rgb(${128+t},${112+t},${84+t})`},shade='rgba(24,22,18,.55)';c.lineCap='round';
        // Every bone is drawn twice, its shadow first, so that it stands up out of the stone.
        const both=draw=>{c.save();c.translate(3,5);c.strokeStyle=c.fillStyle=shade;draw(true);c.restore();c.strokeStyle=c.fillStyle=tone();draw(false)};
        both(()=>{c.beginPath();c.moveTo(W*.035,H*.6);c.bezierCurveTo(W*.12,H*.55,W*.17,H*.51,W*.2,H*.46);c.quadraticCurveTo(W*.25,H*.37,W*.32,H*.42);c.quadraticCurveTo(W*.335,H*.5,W*.31,H*.58);c.quadraticCurveTo(W*.2,H*.63,W*.035,H*.615);c.fill()});
        c.strokeStyle='rgba(50,42,30,.7)';c.lineWidth=1.5;for(let i=0;i<16;i++){c.beginPath();c.moveTo(W*(.2+rnd()*.12),H*(.43+rnd()*.06));c.lineTo(W*(.17+rnd()*.15),H*(.52+rnd()*.07));c.stroke()}
        c.lineWidth=3;c.beginPath();c.moveTo(W*.04,H*.608);c.quadraticCurveTo(W*.16,H*.59,W*.3,H*.55);c.stroke();c.strokeStyle='#a89878';c.lineWidth=1.6;for(let i=0;i<34;i++){const px=W*(.045+i*.0062),py=H*(.606-i*.0009);c.beginPath();c.moveTo(px,py-4);c.lineTo(px+1,py+4);c.stroke()}
        c.fillStyle='#3a3831';c.beginPath();c.arc(W*.262,H*.475,H*.058,0,7);c.fill();for(let a=0;a<14;a++){const t=a/14*Math.PI*2;c.fillStyle=tone();c.beginPath();c.arc(W*.262,H*.475,H*.05,t,t+.4);c.arc(W*.262,H*.475,H*.028,t+.4,t,true);c.fill()}
        for(let i=0;i<58;i++){const px=W*(.335+i*.0102),drop=i>45?(i-45)*(i-45)*1.1:0,py=Y(px)+drop,r=H*(.026-i*.00034);
          if(i<34&&i>1){const l=H*(.1+.12*Math.sin(i/34*Math.PI));both(()=>{c.lineWidth=3.2;c.beginPath();c.moveTo(px,py);c.quadraticCurveTo(px+W*.018,py+l*.6,px+(rnd()-.5)*8,py+l);c.stroke()})}
          both(()=>{c.lineWidth=3;c.beginPath();c.moveTo(px,py);c.lineTo(px+5,py-H*.066*(1-i/70));c.stroke();c.beginPath();c.ellipse(px,py,r*.4,r,0,0,7);c.fill()})}
        // Paddles, of many small close bones.
        for(const [px,py,l,a] of [[W*.385,H*.66,1,.95],[W*.66,H*.6,.62,.8]])for(let r=0;r<13;r++){const n=r<2?3:r<8?6:Math.max(2,13-r);for(let k=0;k<n;k++){const d=r*H*.021*l,o=(k-(n-1)/2)*H*.021*l,x=px+Math.cos(a)*d-Math.sin(a)*o,y=py+Math.sin(a)*d+Math.cos(a)*o;both(()=>{c.beginPath();c.ellipse(x,y,H*.0095*l,H*.0085*l,a,0,7);c.fill()})}}},1024,560,{how:.15});
      const tilt=new THREE.Group();tilt.position.set(0,1.1,0);tilt.rotation.x=.62;g.add(tilt);const stone=std({color:0x74736c,roughness:1});box(2.1,.2,1.16,stone,0,-.02,0,tilt);
      const face=add(own(new THREE.PlaneGeometry(2.06,1.12)),own(new THREE.MeshStandardMaterial({color:0x96948a,map:relief,roughness:1})),0,.084,0,tilt);face.rotation.x=-Math.PI/2;
      const data=use('stone',CARDS.block[0],CARDS.block[1],'CHIP AT IT');mark(face,data);pane(2.2,.5,1.2,0,.25,0,tilt,data);
      // Five pieces of stone over it, which come away one at a time.
      const shards=[];for(const [px,pz,w,d,r] of [[-.76,.02,.62,1.14,.03],[-.24,-.26,.52,.6,-.05],[-.22,.3,.54,.56,.04],[.32,0,.62,1.12,-.02],[.82,.02,.5,1.12,.04]]){const geo=own(new THREE.BoxGeometry(w,.16,d,3,1,3)),pa=geo.attributes?.position;if(pa?.count){for(let i=0;i<pa.count;i++)if(pa.getY(i)>0)pa.setY(i,pa.getY(i)+Math.sin(pa.getX(i)*19+px*7)*.03+Math.cos(pa.getZ(i)*17)*.03);geo.computeVertexNormals()}const m=add(geo,stone,px,.17,pz,tilt);m.rotation.y=r;mark(m,data);shards.push({m,fall:-1,x:px,z:pz})}
      block={data,shards};shards.forEach((s,i)=>{s.m.visible=i>=puts.stone});if(puts.stone>=5)settleStone();
      // Her tools, and a basket.
      const wood=std({color:0x7a5a34,roughness:.8}),steel=std({color:0x5c5c58,roughness:.6});const h=cyl(.016,.02,.34,wood,1.32,.05,.5,g,7);h.rotation.set(Math.PI/2,0,.6);box(.05,.05,.17,steel,1.4,.06,.34,g);cyl(.16,.12,.2,std({color:0x9c7a45,roughness:1}),-1.36,.1,.5,g,14);
      solid(blockers,x,z,1.5,2.6)}
    function settleStone(){if(!block)return;block.data.title=CARDS.freed[0];block.data.author='A sea-dragon, out of its stone.';block.data.action='LOOK'}

    // ---------- the crate, the camp chair ----------
    function buildCrate(x,z,oak,plaster,dark){
      const deal=std({color:0xa98b5e,roughness:.95}),map=canvas((c,W,H)=>{c.fillStyle='#b09266';c.fillRect(0,0,W,H);c.strokeStyle='#6d5534';c.lineWidth=4;for(let i=1;i<5;i++){c.beginPath();c.moveTo(0,i*H/5);c.lineTo(W,i*H/5);c.stroke()}c.fillStyle='#2e2618';c.textAlign='center';c.font='bold 58px Georgia';c.fillText('FOSSILS',W/2,H*.35);c.font='bold 38px Georgia';c.fillText('RED DEER RIVER',W/2,H*.56);c.font='italic 32px Georgia';c.fillText('this side up, probably',W/2,H*.76)},512,340);
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=-Math.PI/2;root.add(g);const data=cardData('crate');
      mark(add(own(new THREE.BoxGeometry(1.7,.95,.95)),[deal,deal,deal,deal,own(new THREE.MeshStandardMaterial({map,roughness:.95})),deal],0,.475,0,g),data);
      // A thigh bone in its plaster and sacking, on straw, too long for the crate.
      const straw=std({color:0xb79c5c,roughness:1});const s=ball(.5,straw,0,.95,0,g);s.scale.set(1.6,.22,.82);const jacket=mark(add(loft([[0,0,-.98,.03,.03],[0,.02,-.95,.15,.14],[0,0,-.8,.25,.2],[.02,-.01,-.55,.21,.18],[0,.01,-.25,.165,.155],[-.01,0,.05,.175,.16],[.01,.02,.3,.18,.17],[0,0,.42,.15,.14]],'z',11),plaster,0,1.17,.02,g),data);jacket.rotation.y=Math.PI/2;
      const old=std({color:0x7a5f42,roughness:.9}),shaft2=mark(add(loft([[0,0,.38,.13,.12],[0,0,.62,.125,.11],[0,0,.8,.17,.13],[0,0,.93,.22,.15],[0,0,1.02,.2,.12],[0,0,1.06,.05,.04]],'z',11),old,0,1.17,.02,g),data);shaft2.rotation.y=Math.PI/2;
      for(const px of [-.52,0,.25]){const t=cyl(.2,.2,.05,deal,px,1.17,.02,g,12);t.scale.set(...(px<-.5?[.93,1,1.08]:px?[.88,1,.93]:[.84,1,.91]));t.rotation.z=Math.PI/2}
      const shaft=cyl(.018,.018,1.15,deal,1.12,.6,.2,g,7);shaft.rotation.z=-.14;box(.2,.28,.03,dark,1.04,.12,.2,g);
      solid(blockers,x,z,1.2,2.5);
      // A folding chair by it.
      const c=new THREE.Group();c.position.set(x-.3,0,z-2.1);c.rotation.y=-Math.PI/2;root.add(c);const canvasMat=std({color:0x8a8062,roughness:1}),parts=[box(.5,.03,.44,canvasMat,0,.44,0,c),box(.5,.34,.03,canvasMat,0,.86,-.22,c)];
      for(const e of [-1,1]){parts.push(box(.035,1,.035,oak,e*.26,.52,-.22,c));for(const r of [-.75,.75]){const l=box(.03,.6,.03,oak,e*.26,.22,0,c);l.rotation.x=r;parts.push(l)}}for(const m of parts)ours.push(m);solid(blockers,x-.3,z-2.1,.6,.6);
      registerSeat?.(parts,c,new THREE.Vector3(0,1.15,0),-Math.PI/2+Math.PI,{title:'A bone hunter’s chair',author:'It has been a long way in a wagon. Sit and read one of the gallery’s books.',bookIds:seatIds})}
    function bench(x,z,yaw,oak,iron){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;root.add(g);const parts=[box(2.1,.07,.5,oak,0,.46,.12,g),box(2.1,.5,.06,oak,0,.82,-.14,g)];for(const e of [-.9,0,.9])parts.push(box(.05,.46,.46,iron,e,.23,.12,g));for(const m of parts)ours.push(m);
      registerSeat?.(parts,g,new THREE.Vector3(0,1.18,.1),yaw+Math.PI,{title:'A museum bench',author:yaw>0?'With a good view of 1882. Sit and read one of the gallery’s books.':'With a good view of 1854. Sit and read one of the gallery’s books.',bookIds:seatIds})}

    // ---------- inside the Iguanodon ----------
    function buildDinner(oak,dark,brass,geometry){
      const {cx,cz,w,d,h}=INNER,g=new THREE.Group();g.position.set(cx,0,cz);root.add(g);let k=3;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      const cast=canvas((c,W,H)=>{c.fillStyle='#7f7968';c.fillRect(0,0,W,H);for(let y=0;y<12;y++)for(let i=-1;i<11;i++){const t=rnd()*16-8;c.fillStyle=`rgb(${134+t},${128+t},${112+t})`;c.beginPath();c.ellipse((i+(y%2)*.5)*W/10+W/20,y*H/12+H/24,W/22,H/28,0,0,7);c.fill();c.strokeStyle='rgba(70,62,48,.28)';c.lineWidth=2;c.stroke()}},512,512,{tile:true});cast.wrapS=cast.wrapT=THREE.RepeatWrapping;
      const shell=std({color:0xd0c4a8,map:cast,roughness:.95,side:THREE.DoubleSide}),boards=std({color:0x6d5334,roughness:.9}),linen=own(new THREE.MeshStandardMaterial({color:0x8f8b7e,roughness:1}));
      box(w+.6,.2,d+.6,boards,0,-.1,0,g);
      // The mould, like a wide open boot: its sides curve in from the floor and stop at shoulder height, an arch at each end.
      const pos=[],uv=[],index=[],N=28,M=9,edge=z=>1.55+.55*Math.pow(Math.abs(z)/(d/2),3);for(const s of [-1,1]){const base=pos.length/3;for(let i=0;i<=N;i++){const z=-d/2+d*i/N,taper=1-.42*Math.pow(Math.abs(z)/(d/2),4);for(let j=0;j<=M;j++){const t=j/M,y=t*edge(z);pos.push(s*(w/2*taper-.38*Math.pow(1-t,2.4)-.12*t*t),y,z);uv.push(z*.55,y*.55)}}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=base+i*(M+1)+j,b=a+M+1;index.push(a,b,a+1,b,b+1,a+1)}}
      const mould=own(new THREE.BufferGeometry());mould.setAttribute('position',new THREE.BufferAttribute(new Float32Array(pos),3));mould.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(uv),2));mould.setIndex(index);mould.computeVertexNormals();add(mould,shell,0,0,0,g);
      for(const s of [-1,1]){box(w*.62,h,.12,shell,0,h/2,s*(d/2-.02),g);for(let i=0;i<8;i++){const z=-3.9+i*1.11;const post=box(.09,edge(z)+.02,.09,oak,s*(w/2+.02-.42*(w/2)*Math.pow(Math.abs(z)/(d/2),4)),edge(z)/2,z,g)}}
      // The tent over it, striped, gathered to the chandelier; and four names on plaques round it.
      const stripe=canvas((c,W,H)=>{for(let i=0;i<16;i++){c.fillStyle=i%2?'#9c9079':'#5c4a46';c.fillRect(i*W/16,0,W/16+1,H)}},512,128,{tile:true,how:.7}),tent=own(new THREE.MeshStandardMaterial({map:stripe,side:THREE.DoubleSide,roughness:.95}));
      const top=add(own(new THREE.CylinderGeometry(.25,4.6,1.9,32,1,true)),tent,0,h+.35,0,g);top.scale.set(.92,1,1.45);const wall=add(own(new THREE.CylinderGeometry(4.6,4.6,h-.2,32,1,true)),tent,0,(h-.8)/2,0,g);wall.scale.set(.92,1,1.45);
      [['BUCKLAND',-1,-2.4],['CUVIER',-1,2.4],['OWEN',1,-2.4],['MANTELL',1,2.4]].forEach(([name,s,z])=>{const p=label(name,'',1.9,.46);p.position.set(s*3.3,2.62,z);p.rotation.y=-s*Math.PI/2;g.add(p);mark(p,{type:'dinosaur-dinner',key:'names',title:DINNER.names[0],author:'Four names, hung round the tent.',action:'READ'})});
      // The table, laid for a party, and nine chairs a side with one at either end.
      const L=6.2;box(.98,.05,L,linen,0,.78,0,g);box(1.02,.3,L+.04,linen,0,.65,0,g);for(const s of [-1,1])for(const z of [-2.6,0,2.6])box(.07,.75,.07,dark,s*.38,.37,z,g);
      const places=[];for(let i=0;i<9;i++)for(const s of [-1,1])places.push([s*.36,-2.7+i*.675,s]);places.push([0,-L/2+.2,0],[0,L/2-.2,2]);
      const china=std({color:0xe4ddca,roughness:.5}),crystal=own(new THREE.MeshStandardMaterial({color:0xd8d8cc,transparent:true,opacity:.5,roughness:.2})),wine=std({color:0x5c1c22,roughness:.4});
      const inst=(geo,mat,list)=>{const m=new THREE.InstancedMesh(own(geo),mat,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,yaw=0,sx=1],i)=>{o.position.set(x,y,z);o.rotation.set(0,yaw,0);o.scale.set(sx,sx,sx);o.updateMatrix();m.setMatrixAt(i,o.matrix)});m.instanceMatrix.needsUpdate=true;m.computeBoundingSphere?.();g.add(m);return m};
      inst(new THREE.CylinderGeometry(.115,.08,.018,18),china,places.map(([x,z])=>[x,.815,z]));inst(new THREE.CylinderGeometry(.036,.012,.075,10),crystal,places.map(([x,z,s])=>[x-Math.sign(x||0)*.14+(s===0||s===2?.17:0),.885,z+.13]));inst(new THREE.CylinderGeometry(.028,.012,.04,10),wine,places.map(([x,z,s])=>[x-Math.sign(x||0)*.14+(s===0||s===2?.17:0),.878,z+.13]));inst(new THREE.CylinderGeometry(.006,.006,.06,6),crystal,places.map(([x,z,s])=>[x-Math.sign(x||0)*.14+(s===0||s===2?.17:0),.835,z+.13]));
      const yaws=places.map(([x,z,s])=>s===0?0:s===2?Math.PI:s>0?-Math.PI/2:Math.PI/2),chairs=places.map(([x,z,s],i)=>[s===0||s===2?0:s*.98,0,s===0?-L/2-.42:s===2?L/2+.42:z,yaws[i]]);
      // Three of the chairs are places to sit: Owen's in the head, Hawkins's in the middle of the left side, Forbes's by the tail.
      const real={owen:18,hawkins:8,forbes:17},velvet=std({color:0x5d2f2a,roughness:.95}),turned=(list,x,y,z)=>list.map(([cx0,,cz0,yaw])=>[cx0+Math.cos(yaw)*x+Math.sin(yaw)*z,y,cz0-Math.sin(yaw)*x+Math.cos(yaw)*z,yaw]);
      const rest=chairs.filter((c,i)=>!Object.values(real).includes(i));inst(new THREE.BoxGeometry(.4,.07,.4),velvet,turned(rest,0,.46,0));inst(new THREE.BoxGeometry(.38,.42,.035),dark,turned(rest,0,.8,-.2));inst(new THREE.BoxGeometry(.035,.98,.035),dark,[...turned(rest,-.18,.49,-.2),...turned(rest,.18,.49,-.2)]);inst(new THREE.BoxGeometry(.035,.44,.035),dark,[...turned(rest,-.17,.22,.17),...turned(rest,.17,.22,.17)]);
      for(const [who,i] of Object.entries(real)){const [px,,pz,yaw]=chairs[i],c=new THREE.Group();c.position.set(cx+px,0,cz+pz);c.rotation.y=yaw;root.add(c);const parts=[box(.42,.07,.42,velvet,0,.46,0,c),box(.4,.52,.04,velvet,0,.84,-.2,c)];for(const e of [-1,1])parts.push(box(.04,1.1,.04,dark,e*.19,.55,-.2,c),box(.04,.44,.04,dark,e*.18,.22,.18,c));for(const m of parts)ours.push(m);
        registerSeat?.(parts,c,new THREE.Vector3(0,1.2,.02),yaw+Math.PI,{title:DINNER[who][0],author:DINNER[who][1],bookIds:innerSeats})}
      // The dinner itself.
      const crust=std({color:0xb58a4c,roughness:.8}),meat=std({color:0x9a5f34,roughness:.6}),green=std({color:0x5f6c3c,roughness:.9}),silver=std({color:0xa8a59a,metalness:.5,roughness:.4});
      const pie=cyl(.17,.15,.16,crust,0,.89,-1.35,g,20);ball(.05,crust,0,.98,-1.35,g);const turkey=ball(.16,meat,0,.94,1.35,g);turkey.scale.set(.9,.75,1.25);for(const s of [-1,1]){const l=ball(.06,meat,s*.1,.95,1.5,g);l.scale.z=1.9}for(const z of [-1.35,1.35])cyl(.25,.2,.02,silver,0,.815,z,g,22);
      const fruit=[];for(let i=0;i<14;i++)fruit.push([(rnd()-.5)*.2,.9+(i>8?.07:0),(rnd()-.5)*.2]);inst(new THREE.SphereGeometry(.045,8,6),std({color:0x8c5a34,roughness:.7}),fruit);cyl(.17,.05,.09,silver,0,.85,0,g,18);
      const wax=std({color:0xe4d8b8,roughness:.7}),flame=own(new THREE.MeshBasicMaterial({color:0xffcf80}));const cands=[];for(const z of [-2.1,-.68,.68,2.1]){cyl(.012,.05,.3,silver,0,.95,z,g,8);box(.3,.015,.015,silver,0,1.08,z,g);for(const x of [-.14,0,.14])cands.push([x,1.15,z])}inst(new THREE.CylinderGeometry(.013,.013,.13,7),wax,cands);const fl=inst(new THREE.SphereGeometry(.014,6,6),flame,cands.map(([x,y,z])=>[x,y+.085,z]));
      // The chandelier, and the only lamp in here.
      const ring=add(own(new THREE.TorusGeometry(.5,.02,6,26)),brass,0,3.05,0,g);ring.rotation.x=Math.PI/2;cyl(.01,.01,1.4,brass,0,3.7,0,g,5);inst(new THREE.SphereGeometry(.05,10,8),std({color:0xf4e0b0,emissive:0xffc878,emissiveIntensity:1.2,roughness:.6}),Array.from({length:8},(_,i)=>[Math.cos(i/8*Math.PI*2)*.5,3.13,Math.sin(i/8*Math.PI*2)*.5]));
      const light=new THREE.PointLight(0xffdcb4,10,13,1.4);light.position.set(cx,2.85,cz);root.add(light);flames={light,fl};
      // The card, the invitation and Owen's guide, and the glass to raise.
      const paper=(key,text,sub,x,z,yaw)=>{const p=label(text,sub,.22,.15);p.position.set(x,.812,z);p.rotation.order='YXZ';p.rotation.y=yaw;p.rotation.x=-Math.PI/2;g.add(p);const data={type:'dinosaur-dinner',key,title:DINNER[key][0],author:DINNER[key][1].split('. ')[0].replace(/\.?$/,'.'),action:'READ'};mark(p,data);pane(.3,.12,.24,x,.86,z,g,data)};
      paper('menu','BILL OF FARE','soups · fish · game',.02,-.36,-Math.PI/2);paper('invitation','MR HAWKINS','requests the honour',.02,.34,Math.PI/2);
      const toast=use('toast','A glass of claret','Poured, and waiting for somebody to propose something.','RAISE IT');mark(cyl(.05,.018,.1,crystal,0,.94,2.52,g,14),toast);cyl(.044,.018,.06,wine,0,.925,2.52,g,14);cyl(.007,.007,.07,crystal,0,.85,2.52,g,6);cyl(.04,.04,.008,crystal,0,.815,2.52,g,14);pane(.24,.26,.24,0,.92,2.52,g,toast);
      if(book){const copy=placeBook(book,{x:cx,y:.87,z:cz-2.55,yaw:Math.PI,tilt:-Math.PI/2},geometry,'dinosaur-dinner');copy.scale.set(.55,.55,.55);innerSeats.splice(0,innerSeats.length,book.id)}
      const picture=hang('dinner',oak);
      solid(inner,cx,cz,2.6,L+1.4);
      const out={type:'dinosaur-out',title:'The plate in its side',author:'A few steps down, and the museum again.',action:'CLIMB DOWN'};mark(box(.95,1.5,.08,std({color:0x4a4636,roughness:.9}),cx+1.75,.95,cz+d/2-.35,root),out);const outer=box(1.1,1.66,.06,oak,cx+1.75,.95,cz+d/2-.3,root)}
    function lightHatch(announce=true){
      if(!hatch||hatch.lit)return;hatch.lit=true;hatch.glow.emissiveIntensity=.75;hatch.data.title='The plate in its side';hatch.data.author='Lamplight all round the edge, a noise of knives and forks, and somebody singing.';hatch.data.action='CLIMB IN';
      if(announce){clink();showNotice('That is all three. Inside the Iguanodon of 1854 somebody taps a glass for silence, and lamplight shows round a square plate in its side.',11)}}

    // ---------- doing things ----------
    function clink(n=3){for(let i=0;i<n;i++){tone?.(2093+i*180,i*.19,.7,.05,'piano');}}
    const ready=()=>puts.horn&&puts.head&&puts.stone>=5;
    function check(){if(ready()&&!hatch?.lit)setTimeout(()=>{if(root)lightHatch(true)},isReduced()?300:6500)}
    function openCard(key){
      const [title,text,id]=CARDS[key],b=id&&findBook(id);if(b&&openLink&&openBook&&!isHolding())return openLink({kicker:'THE DINOSAUR GALLERY',title,text,go:()=>openBook(id),label:`Open ${b.title}`,note:''});
      showNotice(`${title}: ${text}`,text.length>260?17:11)}
    function act(key){
      if(key==='horn'||key==='thumb'){
        if(puts.horn)return openCard('skeleton');
        if(key==='thumb')return showNotice('The hand of Bernissart, 1882. There is a socket at the side of the wrist with nothing in it, about the size of a horn.',8);
        puts.horn=true;horn.want=1;playSample?.('bookPull',.8,.7);settleHorn();showNotice(`It comes off quite easily. A spike like that, Hutchinson says, had given Dr Mantell no clue to its place in the skeleton, and ${q('rhinoceros')}. It goes across the hall by itself, and settles on the hand of the other Iguanodon as if it had always been there.`,13);check();return}
      if(key==='head'){
        if(puts.head)return openCard('swimmer');
        puts.head=true;swimmer.want=1;sound?.(210,.5,'triangle',.1);settleHead();showNotice('Look at the last bone of the tail. That is a neck. The head goes the whole way round, thirty-four feet, with some dignity. In 1870 Joseph Leidy told a meeting in Philadelphia the same thing about Cope’s, and Cope never quite got over it.',13);check();return}
      if(key==='stone'){
        if(puts.stone>=5)return openCard('freed');
        const s=block.shards[puts.stone++];s.fall=time;for(const [f,at] of [[1900,0],[1500,.16],[900,.34]])setTimeout(()=>sound?.(f,.05,'square',.05),at*1000);
        if(puts.stone<5){showNotice(['A flake of stone comes away, and there is an edge under it that is not stone.','A row of teeth, very small and in very good order.','An eye the size of a saucer, with a ring of bony plates.','Ribs, dozens of them, as fine as a fish’s.'][puts.stone-1],5);return}
        settleStone();showNotice('And the tail. A sea-dragon, whole, that nobody has looked at before. Mary Anning did this in the cold, for a living, between one tide and the next.',11);check();return}
      if(key==='flier'){
        if(time<flier.until||time-usedAt<20&&used==='flier')return openCard('flier');used='flier';usedAt=time;flier.until=time+(isReduced()?2:9);sound?.(130,.6,'triangle',.08);showNotice('The wires creak, dust comes down, and the wings beat, slowly, for the first time in some eighty million years.',7);return}
      if(key==='hatch'){
        if(hatch.lit)return goIn();
        const left=[puts.horn?null:'where the horn goes',puts.head?null:'which end of the sea-lizard is the front',puts.stone>=5?null:'what is in the block from Lyme'].filter(Boolean);[0,.22,.44].forEach(t=>setTimeout(()=>sound?.(95,.12,'sine',.25),t*1000));
        showNotice(`It is hollow. Voices stop, and then one of them says: not yet. They are still arguing about ${left.length>1?left.slice(0,-1).join(', ')+' and '+left.at(-1):left[0]}.`,10);return}
      if(key==='toast'){
        clink(5);glass++;showNotice(glass%2?'To the Iguanodon. Twenty chairs you cannot see anyone in are pushed back, and there is a great clinking of glasses all down the table.':'To absent friends: to Gideon Mantell, who found it, and to Mary Anning, whom nobody thought to invite to anything.',9);
        setTimeout(()=>{if(!root)return;sound?.(62,1.3,'sine',.3);if(glass===1)showNotice('Then, from all round you, a long low rumble. The Iguanodon has dined.',6)},isReduced()?900:3200)}}
    function goIn(){
      const first=!wasFound();activate();move(INNER.cx+1.75,INNER.cz+INNER.d/2-1.35,.12);playSample?.('doorOpen',.5,1.2);try{storage?.setItem(FOUND_KEY,'1')}catch(e){}
      if(first){analytics?.track('Secret Found',{secret:'dinosaur-dinner'})}
      showNotice(first?DINNER.found[1]:'Inside the Iguanodon. The candles are lit, the claret is poured, and there is a place for you.',first?17:6)}
    function goOut(){move(ROOM.cx-4.9+3.95,ROOM.cz-1.1,Math.PI/2);playSample?.('doorOpen',.5,1.1);showNotice('The museum again, very quiet.',4)}

    // ---------- walking ----------
    const inHall=(x,z)=>Math.abs(x-ROOM.cx)<ROOM.w/2&&Math.abs(z-ROOM.cz)<ROOM.d/2,inBeast=(x,z)=>Math.abs(x-INNER.cx)<INNER.w/2&&Math.abs(z-INNER.cz)<INNER.d/2;
    const contains=(x,z)=>inHall(x,z)||inBeast(x,z),floorAt=(x,z)=>contains(x,z)?0:null;
    function allowed(x,z){
      const r=player.radius||.42,hit=list=>list.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ);
      if(inHall(x,z))return Math.abs(x-ROOM.cx)+r<=ROOM.w/2-.4&&Math.abs(z-ROOM.cz)+r<=ROOM.d/2-.4&&!hit(blockers);
      if(inBeast(x,z)){const z1=(z-INNER.cz)/(INNER.d/2),half=INNER.w/2*(1-.42*Math.pow(Math.abs(z1),4))-.3;return Math.abs(x-INNER.cx)+r*.8<=half&&Math.abs(z-INNER.cz)+r<=INNER.d/2-.5&&!hit(inner)}
      return false}
    function enter(){
      activate();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.3,0);playSample?.('doorOpen',.8,.75);
      showNotice('The Dinosaur Gallery, after closing. On the left, the Iguanodon as it was in 1854; on the right, the Iguanodon as it was in 1882. It is the same animal. Three things in here can be put right.',11);analytics?.track('Room Explored',{room:'dinosaur'})}
    function leave(){const at=corridor?.standBefore?.(DOOR)||{x:DOOR.x,z:DOOR.z+2.2,yaw:Math.PI};move(at.x,at.z,at.yaw);playSample?.('doorOpen',.8,.8);showNotice('The Long Corridor’s north branch again; the arch back to the corridor is to your right.',5)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('dinosaur-'))return false;
      if(data.type==='dinosaur-door')through(data,enter);
      else if(data.type==='dinosaur-exit')through(data,leave);
      else if(data.type==='dinosaur-out')goOut();
      else if(data.type==='dinosaur-use')act(data.key);
      else if(data.type==='dinosaur-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'THE DINOSAUR GALLERY',title:p.title,src:`${pictures}${p.file}.jpg`,caption:p.text,credit:p.credit});else showNotice(`${p.title}: ${p.text}`,12)}
      else if(data.type==='dinosaur-dinner'){const [t,x]=DINNER[data.key];showNotice(`${t}: ${x}`,x.length>300?17:12)}
      else if(data.key)openCard(data.key);else showNotice(`${data.title}: ${data.author}`,8);
      return true}

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){
      if(!root)return;root.traverse?.(o=>{if(o.isLight)o.userData.freed=true});root.removeFromParent();root=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=books.length=blockers.length=inner.length=0;horn=swimmer=block=flier=hatch=flames=book=null;puts.horn=puts.head=false;puts.stone=0;glass=0}
    const glide=(o,dt,speed)=>{if(o.at===o.want)return;o.at=isReduced()?o.want:o.at<o.want?Math.min(o.want,o.at+dt*speed):Math.max(o.want,o.at-dt*speed);o.put(o.at)};
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const x=player.pos.x,z=player.pos.z,inside=contains(x,z),away=Math.hypot(x-DOOR.x,z-DOOR.z),near=away<PRELOAD;
      if(away<14&&transom?.offset&&!isReduced())transom.offset.x+=(Math.max(0,Math.min(.18,.09-(x-DOOR.x)*.014))-transom.offset.x)*Math.min(1,dt*3);
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!inside||!root)return;
      glide(horn,dt,.42);glide(swimmer,dt,.2);
      for(const s of block.shards)if(s.fall>=0&&s.m.visible){const f=t-s.fall;s.m.position.y=.17+(f<.15?f*.6:.09-(f-.15)*(f-.15)*3);s.m.position.z=s.z+f*.7;s.m.rotation.x=f*2.4;if(f>.9||isReduced())s.m.visible=false}
      const beat=t<flier.until;if(beat||flier.phase){flier.phase+=dt*(isReduced()?1.2:2.6);if(!beat&&Math.sin(flier.phase)*Math.sin(flier.phase-dt*2.6)<=0)flier.phase=0;const a=Math.sin(flier.phase);for(const [w,s] of flier.wings)w.rotation.z=s*a*.3;flier.g.position.y=flier.home-a*.09}
      if(hatch.lit&&!isReduced())hatch.glow.emissiveIntensity=.72+Math.sin(t*5.1)*.1+Math.sin(t*12.7)*.06;
      if(flames&&inBeast(x,z)&&!isReduced())flames.light.intensity=10+Math.sin(t*7.3)*.35+Math.sin(t*17.1)*.2}
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,goIn,goOut,act,door:DOOR,room:ROOM,inner:INNER,groups:GROUPS,own:OWN,quotes:QUOTES,cards:CARDS,dinner:DINNER,pictures:PICTURES,puts,
      get hornAt(){return horn&&{at:horn.at,...horn.mesh.position,visible:horn.mesh.visible}},get built(){return !!root},get books(){return books.slice()},get lit(){return !!hatch?.lit},get found(){return wasFound()},
      zoneAt:(x,z)=>inBeast(x,z)?'dinosaur-dinner':inHall(x,z)?'dinosaur':null};
  };
})();
