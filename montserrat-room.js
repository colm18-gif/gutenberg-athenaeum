// Montserrat: a timber house in the north of the island at night, reached through a ship in a bottle on the Long
// Corridor's shelf (ships-in-bottles.js, handed `bottles`). Its verandah looks south over the Centre Hills to the
// Soufrière Hills, the dome glowing and the ash of Plymouth grey below it, painted on a backdrop that goes nowhere: the
// house and its verandah are all there is to walk. One light, the lamp on the table; the view glows a little of itself.
//
// Montserrat is the Emerald Isle of the Caribbean: settled from 1632 by English and Irish from St Kitts, with Irish
// Catholics after them, and by the 1670s mostly Irish among its Europeans; Erin with her harp is on its flag, and St
// Patrick's Day is a public holiday that also remembers the rising planned by enslaved Africans for 17 March 1768. The
// cards say only that much, and keep to the difference between a servant bound for years and a person enslaved for
// life (a test keeps off them the myth that the Irish there were slaves). No book on Gutenberg is about the island, so the shelves are the
// Caribbean around it: its own people's voices (after the library's own Equiano and Seacole), its neighbours, and the
// Victorian travellers, with notes that say what they were (shelves `montserrat-*` in data/new-books.js).
//
// Equiano bought his freedom on Montserrat on 10 July 1766, and his book prints the deed whole: it hangs on the north
// wall, every word checked against the library's text (book 15399) by a test, as is every quotation on a card. He also
// climbed the hot springs above Plymouth and boiled potatoes in them, and that is the view's card. The secret is the
// mountain chicken, the great frog found now only here and on Dominica: something whoops among the ferns at the
// verandah's west end, and looking there finds it, for good (athenaeum-montserrat-mountain-chicken; ?mountainchicken).
(function(){
  'use strict';

  // The library's own copies that head the shelf of voices: Equiano, and Mary Seacole from the Medicine Room.
  const OWN=[15399,23031];
  const GROUPS=[
    {key:'voices',name:'IN THEIR OWN WORDS',sub:'Caribbean lives, told by those who lived them',wall:'west',along:0,length:4.6,max:6,ids:OWN},
    {key:'islands',name:'THE ISLANDS AROUND',sub:'Antigua, Dominica, Barbados, Martinique',wall:'east',along:-1.55,length:3.1,max:4,ids:[]},
    {key:'travellers',name:'VISITORS',sub:'Victorian travellers, and what they thought',wall:'east',along:1.85,length:2.4,max:3,ids:[]}
  ];
  // Equiano's own words, from the library's text of his Interesting Narrative (1789): checked by a test.
  const EQUIANO={
    hill:'a high and steep mountain, some few miles from the town of Plymouth in Montserrat',
    potatoes:'I had taken some potatoes with me, and I put them into different ponds, and in a few minutes they were well boiled.',
    forty:'Have you got forty pounds sterling?',
    master:'I who had been a slave in the morning, trembling at the will of another, was become my own master, and completely free.',
    happiest:'I thought this was the happiest day I had ever experienced'
  };
  // The deed itself, as his book prints it.
  const MANUMISSION='To all men unto whom these presents shall come: I Robert King, of the parish of St. Anthony in the said island, merchant, send greeting: Know ye, that I the aforesaid Robert King, for and in consideration of the sum of seventy pounds current money of the said island, to me in hand paid, and to the intent that a negro man-slave, named Gustavus Vassa, shall and may become free, have manumitted, emancipated, enfranchised, and set free, and by these presents do manumit, emancipate, enfranchise, and set free, the aforesaid negro man-slave, named Gustavus Vassa, for ever, hereby giving, granting, and releasing unto him, the said Gustavus Vassa, all right, title, dominion, sovereignty, and property, which, as lord and master over the aforesaid Gustavus Vassa, I had, or now I have, or by any means whatsoever I may or can hereafter possibly have over him the aforesaid negro, for ever. In witness whereof I the abovesaid Robert King have unto these presents set my hand and seal, this tenth day of July, in the year of our Lord one thousand seven hundred and sixty-six.';
  const q=key=>`“${EQUIANO[key]}”`;
  const CARDS={
    sign:['Montserrat','A volcanic island of the Leeward Islands, about eleven miles long, named by Columbus in 1493 after the monastery of Montserrat near Barcelona. It is a British Overseas Territory, and it is called the Emerald Isle of the Caribbean: for its green hills, and for the Irish who settled it.'],
    irish:['The Irish on Montserrat','English and Irish settlers came to Montserrat from St Kitts in 1632, and Irish Catholics followed them, from St Kitts, from Virginia and from Ireland itself, many as indentured servants, bound to work for a master for a term of years. By the 1670s most of the island’s European settlers were Irish, and their names are still the island’s names. The Africans brought to the island were enslaved for life, and so were their children.'],
    stamp:['Erin and her harp','A Montserrat penny stamp of 1929. Beside King George V stands Erin, the figure of Ireland, holding a cross, with her harp at her side: the badge Montserrat has carried on its flag since 1909.'],
    patrick:['St Patrick’s Day','The seventeenth of March is a public holiday on Montserrat, and the end of a week of festival. It remembers two things: Patrick, and the night of 17 March 1768, when the island’s enslaved Africans planned to rise while the planters were celebrating. The plan was betrayed, and its leaders were executed.'],
    rising:['17 March 1768','On St Patrick’s Day in 1768 the enslaved people of Montserrat planned to rise while their owners feasted. They were betrayed, and the leaders were put to death. Slavery on the island ended with emancipation in 1834. The island keeps the day for them as well as for the saint.'],
    goat:['Goat water','A thick stew of goat, with spices and hot peppers, served at every festival: Montserrat’s national dish. Here it is on a table laid for St Patrick’s Day, under the lamp.'],
    view:['The Soufrière Hills',`In 1763 Olaudah Equiano climbed what he called Brimstone-Hill, “${EQUIANO.hill}”, to see its boiling ponds of many colours. ${q('potatoes')} The hills were quiet then. In July 1995 they began to erupt; in 1997 the flows from the dome buried Plymouth, the capital, nineteen people were killed, and the south of the island was closed. More than half of the islanders left. The volcano is watched day and night from the Montserrat Volcano Observatory.`],
    manumission:['Equiano’s freedom',`Olaudah Equiano was taken from Africa as a child, and on Montserrat he belonged to Robert King, a merchant, who let him trade a little on his own account. By 1766 he had saved enough to buy himself. ${q('forty')} King asked him, and he had: the deed, drawn up the same day for seventy pounds of the island’s money, is printed in full in his book, and is here as he printed it. ${q('master')}`],
    chart:['Admiralty Chart No. 254, Montserrat, 1869','The Royal Navy’s chart of the island, surveyed in 1867 by Staff Commander J. Parsons and published in 1869: its soundings and hills, its profile seen from the sea, and below, the anchorage at Plymouth. Plymouth, on the south-west coast, lies now under the volcano’s ash.'],
    oriole:['The Montserrat oriole','Icterus oberi, the island’s national bird, found nowhere else, and named for Frederick Ober, who collected it in the 1870s. This hand-coloured plate is from The Ibis of 1882. The eruptions destroyed much of its forest, and it lives now in the Centre Hills.'],
    frog:['The mountain chicken','Leptodactylus fallax: one of the largest frogs in the world, called a chicken for its size and, once, its place on the table. It used to live on several islands; now it lives only on Montserrat and Dominica, and it is critically endangered. At night it calls with a deep whoop.'],
    ferns:['Ferns in pots','A row of potted ferns at the end of the verandah, where it is damp and dark.'],
    voices:['In their own words','Caribbean lives told by the people who lived them: Equiano, who bought his freedom here, Mary Prince, Mary Seacole, J. J. Thomas, Nancy Prince and Claude McKay.'],
    islands:['The islands around','No book in the library is about Montserrat itself, so this shelf is its neighbours: Antigua, Dominica, Barbados and Martinique.'],
    travellers:['Visitors','Victorian travellers in the West Indies: Trollope, Froude and Kingsley. They saw a great deal and understood less; their notes say so, and J. J. Thomas’s Froudacity, across the room, answers Froude.']
  };
  const PICTURES={
    chart:{file:'montserrat-chart',credit:'Admiralty Chart No. 254, surveyed 1867, published 1869. United Kingdom Hydrographic Office. Public domain, from Wikimedia Commons.',ratio:1.45},
    oriole:{file:'montserrat-oriole',credit:'The Ibis, 1882, plate XIII. Public domain, from Wikimedia Commons.',ratio:1.64},
    stamp:{file:'montserrat-stamp',credit:'Montserrat penny stamp, 1929. Public domain, from Wikimedia Commons.',ratio:1.2},
    frog:{file:'montserrat-frog',credit:'Photograph of Leptodactylus fallax. Public domain, from Wikimedia Commons.',ratio:.68},
    view:{file:'montserrat-volcano',credit:'Photograph of the Soufrière Hills. Public domain, from Wikimedia Commons.',ratio:.75}
  };
  const FOUND_KEY='athenaeum-montserrat-mountain-chicken';

  window.createMontserratRoom=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,tone=null,figure=null,storage=null,search='',pictures='assets/pictures/'}=options;
    const ROOM={cx:2600,cz:600,w:10,d:7,h:3.3},VERANDAH=3;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zEnd=z1+VERANDAH;
    const KEEP=25;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](mountainchicken|mountain-chicken|frog)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,frog=null,glow=null,flame=null,nextWhoop=8,craft=null,pending=[];const alive=[];
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'montserrat-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#eef0e0';c.fillRect(0,0,W,H);c.strokeStyle='#2f6b3c';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#1f2a1c';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      return add(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x2a3324,emissiveIntensity:.25,roughness:.9}),x,y,z,parent)}

    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)}))}}

    // ---------- the bottle on the corridor's shelf ----------
    // A schooner under sail, bound for a green island with a smoking cone at its south end.
    bottles?.add({key:'montserrat',title:'Montserrat',label:'MONTSERRAT',author:'A schooner under sail for a green island in the Leeward Islands, with a cone at its south end and a wisp of smoke over it.',
      island:[[.07,.045,.045],[.11,.04,.06],[.14,.03,.04]],smoke:[.11,.075],land:0x3d7040,enter});

    // ---------- the house ----------
    function buildRoom(){
      root=new THREE.Group();root.name='montserrat';const {cx,cz,w,d,h}=ROOM;dims.clear();craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1632})||null;if(craft)return planByHand();
      // Without the tools (the older tests), the house in its simple shapes.
      const boards=own(canvasTexture((c,W,H)=>{c.fillStyle='#b9cfb4';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=32){c.fillStyle='rgba(60,80,58,.35)';c.fillRect(0,y,W,2);c.fillStyle='rgba(255,255,240,.12)';c.fillRect(0,y+3,W,2)}},256,256));
      boards.wrapS=boards.wrapT=THREE.RepeatWrapping;boards.repeat?.set?.(5,1.6);
      const floorTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#6b4a2c';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=26){c.fillStyle=`rgba(${30+((x*7)%40)},18,8,.35)`;c.fillRect(x,0,2,H)}},256,256));
      floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat?.set?.(5,5);
      const wall=std({color:0xb5c4ae,map:boards,roughness:.9}),trim=std({color:0xe9e6da,roughness:.7}),floor=std({color:0x8a6a48,map:floorTex,roughness:.85}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      // Floor through to the verandah's edge, the ceiling over the room and a lower roof over the verandah.
      box(w,.3,d+VERANDAH,floor,cx,-.15,cz+VERANDAH/2,root);box(w,.2,d,std({color:0xd9d6c8,roughness:1}),cx,h+.1,cz,root);
      const roof=box(w+.4,.12,VERANDAH+.3,std({color:0x5c4632,roughness:.9}),cx,h-.25,z1+VERANDAH/2,root);roof.rotation.x=-.06;
      box(w,h,.3,wall,cx,h/2,z0,root);box(.3,h,d,wall,x0,h/2,cz,root);box(.3,h,d,wall,x1,h/2,cz,root);
      // The south side is open: four posts, a beam, and the verandah's rail with its posts.
      for(const px of [x0+.15,cx-1.8,cx+1.8,x1-.15]){box(.16,h,.16,trim,px,h/2,z1,root);box(.12,h-.3,.12,trim,px,(h-.3)/2,zEnd-.1,root)}
      box(w,.2,.2,trim,cx,h-.1,z1,root);
      // The verandah's ends are boarded, with the photograph of the hills on the west one.
      for(const ex of [x0,x1])box(.2,h-.3,VERANDAH,wall,ex,(h-.3)/2,z1+VERANDAH/2,root);
      hang('view',x0+.12,1.85,z1+1.35,Math.PI/2,.95);
      const rail=box(w,.06,.1,trim,cx,1,zEnd-.1,root);box(w,.06,.08,trim,cx,.45,zEnd-.1,root);for(let i=0;i<=24;i++)box(.035,.55,.035,trim,x0+.2+i*(w-.4)/24,.72,zEnd-.1,root);
      mark(rail,card('view'));
      mark(sign(root,'MONTSERRAT','The Emerald Isle of the Caribbean',2.4,.4,cx,h-.4,z0+.17),card('sign'));
      buildView();
      // The shelves, face-out, one or two rows under their labels.
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.25,2.25];
      for(const group of groups){
        const per=group.books.length>4?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(1.05,(group.length-.3)/per);
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{...shelfSpot(group,offset),y:ROWS[row]},geometry,group.key)});
        const s=shelfSpot(group,0,.34),rows=group.books.length>per?ROWS:ROWS.slice(0,1),top=rows.at(-1)+.78,label=sign(root,group.name,group.sub,2.3,.38,0,top,0),side=group.wall==='west'?-1:1;
        for(const y of rows)box(.34,.05,group.length,wood,s.x,y-.45,s.z,root);block(s.x,s.z,.7,group.length+.2);
        label.position.set(cx+side*(w/2-.17),top,s.z);label.rotation.y=-side*Math.PI/2;mark(label,card(group.key));
      }
      // The north wall: the deed, the chart, the oriole, and the plaque for 1768 with its candle.
      buildDeed(cx-3.1,1.85,z0+.17);
      hang('chart',cx-.8,1.9,z0+.17,0,1.05);hang('oriole',cx+1.35,1.85,z0+.17,0,.62);
      hang('stamp',cx+2.65,2.2,z0+.17,0,.42);
      buildRising(cx+3.75,1.55,z0+.17);
      buildTable(cx,cz+.2,wood);
      buildVerandah(wood);
      // The lamp on the table is the house's one light.
      light(cx+.4,cz+.1);
      placeVisitorsBook?.({parent:root,x:cx-3.3,z:cz+1.5,mark,own});
      scene.add(root);
    }
    function light(x,z){const lamp=new THREE.PointLight(0xffd29a,4.2,16,2);lamp.position.set(x,1.55,z);root.add(lamp)}
    function shelfSpot(group,offset,inset=.3){const side=group.wall==='west'?-1:1;return {x:ROOM.cx+side*(ROOM.w/2-inset),z:ROOM.cz+group.along-side*offset,yaw:-side*Math.PI/2}}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,montserrat:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    // A framed picture from assets/pictures: a mount until the photograph arrives, then the photograph at its own shape.
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'montserrat-picture',picture:key,title:CARDS[key][0],author:CARDS[key][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.1,height+.1,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd2cec2);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.1)/(height+.1)}})}catch(e){}
      return g}
    // Equiano's deed of manumission, written out on a sheet of parchment in a plain frame.
    function buildDeed(x,y,z){
      const W=640,H=900,sheet=own(canvasTexture((c)=>{c.fillStyle='#e6d6ae';c.fillRect(0,0,W,H);let k=7;const r=()=>(k=(k*9301+49297)%233280)/233280;
        for(let i=0;i<500;i++){c.fillStyle=`rgba(120,90,40,${r()*.06})`;c.fillRect(r()*W,r()*H,2+r()*6,1+r()*3)}
        c.fillStyle='#2a1c0e';c.textAlign='center';c.font='italic bold 34px Georgia';c.fillText('Montserrat.',W/2,70);c.textAlign='left';c.font='italic 21px Georgia';
        let line='',yy=120;for(const word of MANUMISSION.split(' ')){const test=line?line+' '+word:word;if(c.measureText(test).width>W-90){c.fillText(line,45,yy);yy+=29;line=word}else line=test}c.fillText(line,45,yy);
        c.textAlign='right';c.font='italic 26px Georgia';c.fillText('Robert King.',W-50,yy+56);c.textAlign='left';c.font='italic 17px Georgia';c.fillText('Registered the eleventh day of July, 1766.',45,yy+100)},W,H));
      const g=new THREE.Group();g.position.set(x,y,z);root.add(g);const data={...card('manumission'),action:'READ'};
      mark(box(.86,1.18,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);mark(add(own(new THREE.PlaneGeometry(.76,1.07)),std({map:sheet,roughness:.95}),0,0,.025,g),data)}
    // The plaque for 17 March 1768, and a candle in a glass beneath it, whose flame flickers (no light of its own).
    function buildRising(x,y,z){
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle='#2a2a26';c.fillRect(0,0,W,H);c.strokeStyle='#b08d3a';c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#e9dfc2';c.textAlign='center';
        c.font='bold 34px Georgia';c.fillText('17 MARCH 1768',W/2,64);c.font='italic 20px Georgia';['For those who planned to rise','on St Patrick’s night,','and for their leaders, who were','betrayed and put to death.'].forEach((l,i)=>c.fillText(l,W/2,108+i*30))},420,240));
      const data=card('rising');mark(add(own(new THREE.PlaneGeometry(.84,.48)),std({map:plate,roughness:.6,metalness:.2}),x,y+.5,z+.01,root),data);
      const brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});box(.4,.04,.16,brass,x,y,z+.08,root);
      mark(add(own(new THREE.CylinderGeometry(.045,.045,.12,12,1,true)),std({color:0xe8f0ea,transparent:true,opacity:.25,roughness:.1}),x,y+.08,z+.1,root),data);
      add(own(new THREE.CylinderGeometry(.03,.03,.07,10)),std({color:0xf3ecd8,roughness:.8}),x,y+.055,z+.1,root);
      flame=add(own(new THREE.ConeGeometry(.012,.04,8)),std({color:0xffd27a,emissive:0xffa040,emissiveIntensity:2,roughness:.4}),x,y+.11,z+.1,root);flame.raycast=()=>{}}
    // The table laid for St Patrick's Day: a green cloth, a pot of goat water and bowls, the lamp, and the bottle home.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{const top=box(1.9,.05,1.05,wood,0,.76,0,g);for(const [lx,lz] of [[-.85,-.45],[.85,-.45],[-.85,.45],[.85,.45]])box(.06,.75,.06,wood,lx,.375,lz,g);
      const cloth=box(1.6,.012,.8,std({color:0x2f7a3c,roughness:.95}),0,.79,0,g);for(const part of [top,cloth])mark(part,card('patrick'));
      const iron=std({color:0x2a2622,roughness:.6,metalness:.4}),pot=add(own(new THREE.CylinderGeometry(.16,.13,.18,16)),iron,-.35,.89,0,g);mark(pot,card('goat'));
      mark(add(own(new THREE.CylinderGeometry(.15,.15,.02,16)),std({color:0x8a5a2c,roughness:.6}),-.35,.985,0,g),card('goat'));
      for(const [bx,bz] of [[.1,-.25],[.1,.25],[-.75,.25]])add(own(new THREE.CylinderGeometry(.08,.05,.05,14)),std({color:0xefe7d6,roughness:.5}),bx,.82,bz,g);
      const brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});add(own(new THREE.CylinderGeometry(.06,.08,.06,12)),brass,.4,.83,-.1,g);
      add(own(new THREE.CylinderGeometry(.06,.05,.18,12,1,true)),std({color:0xfff4d6,emissive:0xffc070,emissiveIntensity:1.4,transparent:true,opacity:.8}),.4,.95,-.1,g)}
      // The bottle home: the same schooner, lying in a cradle, with a brass plate naming where it goes.
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'montserrat-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.62,.88,.22);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plate,roughness:.5,metalness:.3}),0,-.1,.065,b);
      // And standing behind it, a brass sign that can be read from across the room, so the way home is not missed.
      const signTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a057';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 40px Georgia';c.fillText('THE WAY HOME',W/2,66);c.font='italic 32px Georgia';c.fillText('look into the bottle',W/2,112);c.font='bold 28px Georgia';c.fillText('THE LONG CORRIDOR',W/2,150)},420,180));
      const signMat=std({map:signTex,roughness:.45,metalness:.35}),brassMat=std({color:0xb08d3a,metalness:.6,roughness:.4}),sign=[];
      for(const side of [1,-1]){const face=add(own(new THREE.PlaneGeometry(.36,.155)),signMat,0,.12,-.13+side*.004,b);if(side<0)face.rotation.y=Math.PI;sign.push(face)}
      sign.push(box(.37,.165,.006,brassMat,0,.12,-.13,b),box(.012,.14,.012,brassMat,0,-.03,-.13,b),box(.09,.012,.05,brassMat,0,-.1,-.13,b));
      for(const part of [body,neck,hull,label,...sign])mark(part,exit);
      block(x,z,2.1,1.3);
      // Two chairs at the table: the library's seats.
      for(const side of [-1,1]){const chair=new THREE.Group();chair.position.set(x+side*1.35,0,z);chair.rotation.y=side*Math.PI/2;root.add(chair);
        const parts=craft?[craftChair(chair)]:[box(.44,.04,.42,wood,0,.46,0,chair),box(.44,.55,.035,wood,0,.8,.2,chair)];if(!craft)for(const [lx,lz] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.035,.46,.035,wood,lx,.23,lz,chair);
        block(x+side*1.35,z,.5,.5);registerSeat?.(parts,chair,new THREE.Vector3(0,1.18,-.05),side*Math.PI/2,{title:'A chair at the table',author:'Sit at the table under the lamp and read one of the house’s books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part)}
    }
    // The verandah: a rocking chair turned to the hills, and potted ferns at the dark west end, where the frog is.
    function buildVerandah(wood){
      const {cx}=ROOM,chair=new THREE.Group();chair.position.set(cx+2.6,0,z1+1.4);chair.rotation.y=Math.PI;root.add(chair);
      const cane=std({color:0xb48a52,roughness:.85}),parts=craft?[craftRocker(chair)]:[box(.5,.04,.48,cane,0,.44,0,chair),box(.5,.62,.04,cane,0,.8,.24,chair)];
      if(!craft)for(const sx of [-.24,.24]){const rocker=add(own(new THREE.TorusGeometry(.5,.02,5,16,1.1)),wood,sx,.5,0,chair);rocker.rotation.set(0,Math.PI/2,Math.PI+.98);box(.03,.42,.03,wood,sx,.22,-.18,chair);box(.03,.42,.03,wood,sx,.22,.2,chair)}
      block(cx+2.6,z1+1.4,.65,.65);registerSeat?.(parts,chair,new THREE.Vector3(0,1.15,.05),Math.PI,{title:'The rocking chair on the verandah',author:'Sit and look at the hills, and read one of the house’s books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part);
      // The ferns: four clay pots, and in the shadow of the last the mountain chicken, if it has been found.
      const spots=[[x0+.55,z1+.7],[x0+.6,z1+1.55],[x0+.55,z1+2.35],[x0+1.35,zEnd-.55]];if(craft){pottedFerns(spots,{type:'montserrat-ferns',key:'ferns',title:CARDS.ferns[0],author:CARDS.ferns[1],action:'LOOK'});for(const [px,pz] of spots)block(px,pz,.45,.45)}else{
      const clay=std({color:0x8a4a2c,roughness:.9});
      // A fern frond: a stem with paired leaflets, drawn once on a transparent sheet and cut out by its alpha.
      const frondTex=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.strokeStyle='#2c4a22';c.lineWidth=3;c.beginPath();c.moveTo(W/2,H);c.quadraticCurveTo(W/2+6,H/2,W/2,6);c.stroke();
        for(let i=0;i<16;i++){const y=H-18-i*(H-30)/16,len=(W*.42)*Math.sin(Math.PI*(i+2)/19);c.fillStyle=i%2?'#3f6e2f':'#4a7a36';for(const sd of [-1,1]){c.beginPath();c.ellipse(W/2+sd*len/2,y-4,len/2,5,sd*-.35,0,7);c.fill()}}},128,256));
      const fern=std({map:frondTex,alphaTest:.5,transparent:false,roughness:.9,side:THREE.DoubleSide});
      spots.forEach(([px,pz],i)=>{const pot=add(own(new THREE.CylinderGeometry(.2,.15,.32,12)),clay,px,.16,pz,root);mark(pot,{type:'montserrat-ferns',key:'ferns',title:CARDS.ferns[0],author:CARDS.ferns[1],action:'LOOK'});
        for(let f=0;f<7;f++){const frond=add(own(new THREE.PlaneGeometry(.34,.62)),fern,px,.56,pz,root);frond.rotation.order='YXZ';frond.rotation.set(-.75,f*.9+i,0);frond.translateY?.(.16);frond.userData={type:'montserrat-ferns',key:'ferns',title:CARDS.ferns[0],author:CARDS.ferns[1],action:'LOOK'};interactables.push(frond);ours.push(frond)}
        block(px,pz,.45,.45)})}
      const g=new THREE.Group();g.position.set(x0+1.05,0,zEnd-.85);g.rotation.y=.6;root.add(g);const skin=std({color:0x7a5532,roughness:.7}),belly=std({color:0xcfb08a,roughness:.8});
      const body=add(own(new THREE.SphereGeometry(.11,14,10)),skin,0,.09,0,g);body.scale.set(1,.7,1.3);const head=add(own(new THREE.SphereGeometry(.075,12,8)),skin,0,.12,.12,g);head.scale.set(1.2,.7,1);
      add(own(new THREE.SphereGeometry(.07,10,8)),belly,0,.06,.04,g).scale.set(1,.5,1.2);for(const sx of [-1,1]){add(own(new THREE.SphereGeometry(.018,8,6)),std({color:0x1a1208,roughness:.3}),sx*.04,.165,.16,g);const leg=add(own(new THREE.CylinderGeometry(.025,.025,.16,6)),skin,sx*.1,.04,-.08,g);leg.rotation.set(1.2,0,sx*.4)}
      g.visible=false;frog={g,found:false};for(const part of [body,head])mark(part,{type:'montserrat-picture',picture:'frog',title:CARDS.frog[0],author:CARDS.frog[1],action:'LOOK CLOSELY'});
      if(wasFound()){frog.found=true;g.visible=true}
      // Sculpted, he sits out in the open before the pots, turned to whoever found him.
      if(craft){g.position.set(x0+1.42,0,z1+1.72);g.rotation.y=1.25;g.scale.setScalar(1.35);craft.shade([[0,-.01,.15,.17,1.1]],g,.012,SHADE);sculpted('frog',g)}
    }
    // The view south: the Centre Hills falling away, the Soufrière Hills with the dome glowing and a plume over it, the ash
    // of Plymouth grey to the west of them, and the sea on either hand under a waning moon. Painted inside a half
    // cylinder, with a dome of stars over it; the dome's glow is a second, additive patch that breathes.
    function buildView(){
      const {cx}=ROOM,R=24,cyl=R*1.0;
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored so that east is on the left, as it is facing south
        const sky=c.createLinearGradient(0,0,0,H*.62);sky.addColorStop(0,'#050a1c');sky.addColorStop(1,'#1b2a4a');c.fillStyle=sky;c.fillRect(0,0,W,H);let k=17;const r=()=>(k=(k*9301+49297)%233280)/233280;
        c.fillStyle='#fff';for(let i=0;i<260;i++){c.globalAlpha=.25+r()*.7;c.fillRect(r()*W,r()*H*.55,1.4,1.4)}c.globalAlpha=1;
        c.fillStyle='#efe9d0';c.beginPath();c.arc(W*.8,H*.18,12,0,7);c.fill();c.fillStyle='#050a1c';c.beginPath();c.arc(W*.8+7,H*.18-3,11,0,7);c.fill();
        // The sea to the horizon (at .59, the eye's height), with the moon's path on it to the west.
        const sea=c.createLinearGradient(0,H*.59,0,H);sea.addColorStop(0,'#22355a');sea.addColorStop(1,'#08111f');c.fillStyle=sea;c.fillRect(0,H*.59,W,H);
        c.fillStyle='rgba(230,220,180,.22)';for(let i=0;i<46;i++)c.fillRect(W*(.76+r()*.08),H*(.6+r()*.1),4+r()*16,1);
        // The Soufrière Hills, about thirty degrees wide and seven high from the north of the island: Chances Peak and the
        // dome, darker below, and the grey fan of the flows running west (to the right here) down to the sea at Plymouth.
        c.fillStyle='#1a2422';c.beginPath();c.moveTo(W*.34,H*.6);c.bezierCurveTo(W*.4,H*.57,W*.44,H*.5,W*.485,H*.475);c.lineTo(W*.5,H*.468);c.lineTo(W*.515,H*.474);
        c.bezierCurveTo(W*.535,H*.482,W*.55,H*.49,W*.565,H*.488);c.bezierCurveTo(W*.6,H*.5,W*.64,H*.56,W*.68,H*.6);c.closePath();c.fill();
        const fan=c.createLinearGradient(W*.52,H*.48,W*.64,H*.6);fan.addColorStop(0,'rgba(62,62,58,.5)');fan.addColorStop(1,'rgba(44,46,44,.25)');c.fillStyle=fan;
        for(const [a,b] of [[.004,.022]]){c.beginPath();c.moveTo(W*.506,H*.478);c.bezierCurveTo(W*(.53+a),H*.51,W*(.57+a),H*.555,W*(.63+b),H*.598);c.lineTo(W*(.59-a),H*.6);c.bezierCurveTo(W*(.55-a),H*.56,W*.525,H*.52,W*.5,H*.482);c.fill()}
        c.fillStyle='rgba(200,196,186,.45)';for(let i=0;i<14;i++)c.fillRect(W*(.6+r()*.03),H*(.592+r()*.006),2,1.5);
        // The dome glowing, and its plume drifting west on the trade wind, lit from below.
        const dome=c.createRadialGradient(W*.5,H*.472,1,W*.5,H*.472,W*.016);dome.addColorStop(0,'rgba(255,190,110,1)');dome.addColorStop(.4,'rgba(255,120,40,.7)');dome.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=dome;c.fillRect(W*.47,H*.42,W*.06,H*.1);
        for(let i=0;i<22;i++){const u=i/21,px=W*(.5+u*.09+(r()-.5)*.006),py=H*(.462-u*.12-Math.sin(u*2.4)*.02);c.fillStyle=`rgba(${150-40*u+30*(1-u)},${120-30*u},${105-20*u},${.42-.32*u})`;c.beginPath();c.ellipse(px,py,W*(.006+u*.012),H*(.012+u*.02),-.3,0,7);c.fill()}
        // The Centre Hills in front, dark, their crest just below the horizon, and a few house lights on them.
        c.fillStyle='#0a130d';c.beginPath();c.moveTo(0,H*.7);for(let x=0;x<=W;x+=20)c.lineTo(x,H*(.64+.025*Math.sin(x*.006)+.012*Math.sin(x*.021+1))+(Math.abs(x/W-.5)<.18?H*.005:H*.03));c.lineTo(W,H);c.lineTo(0,H);c.fill();
        c.fillStyle='#ffd99a';for(let i=0;i<18;i++){const lx=r()<.5?r()*W*.18:W*.82+r()*W*.18;c.fillRect(lx,H*(.72+r()*.08),2,2)}},2048,512));
      const g=new THREE.Group();g.position.set(cx,0,zEnd);root.add(g);
      const wallMat=own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false}));
      // The horizon (.59 of the way down the picture) at the eye's height, 1.72 m.
      const wall=add(own(new THREE.CylinderGeometry(cyl,cyl,24,48,1,true,-Math.PI*.56,Math.PI*1.12)),wallMat,0,1.72+24*(.59-.5),0,g);wall.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#050a1c';c.fillRect(0,0,W,H);let k=29;const r=()=>(k=(k*9301+49297)%233280)/233280;c.fillStyle='#fff';for(let i=0;i<220;i++){c.globalAlpha=.2+r()*.7;c.fillRect(r()*W,r()*H,1.3,1.3)}},512,256));
      const sky=add(own(new THREE.SphereGeometry(cyl+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,1.72+24*.59-.4,0,g);sky.raycast=()=>{};
      const patch=own(canvasTexture((c,W,H)=>{const gr=c.createRadialGradient(W/2,H/2,2,W/2,H/2,W/2);gr.addColorStop(0,'rgba(255,150,60,.9)');gr.addColorStop(1,'rgba(255,80,20,0)');c.fillStyle=gr;c.fillRect(0,0,W,H)},128,128));
      glow=add(own(new THREE.PlaneGeometry(1.1,.8)),own(new THREE.MeshBasicMaterial({map:patch,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false,opacity:.5})),0,1.72+24*(.59-.472),cyl-.6,g);
      glow.rotation.y=Math.PI;glow.raycast=()=>{};
      // Below the rail, the dark hillside running down to the backdrop, so nothing of the library shows under the view.
      const hillside=add(own(new THREE.CircleGeometry(cyl-.2,40,Math.PI*.94,Math.PI*1.12)),own(new THREE.MeshBasicMaterial({color:0x07100a,fog:false})),0,-.35,0,g);hillside.rotation.x=-Math.PI/2;hillside.raycast=()=>{};
    }

    // ---------- made by hand ----------
    // With island-camp.js's tools (27 December 2026, the owner's wish, after the other islands: the house was plain boxes and the view flat
    // paint): a timber house as they are built in these islands, painted boards within a frame, open to the rafters, with fretwork at its
    // posts and eaves. Colours are set well under what they look, for the lamplight is strong and yellow. What lies beyond the rail is
    // scripts/montserrat-view.py's picture; its glow is laid over it again and breathes. The frog is sculpted (scripts/figures/frog.mjs).
    const R=24,EYE=1.72,HORIZON=.6,VIEW=[72,288],GLOW=[164,202,300,560],VIEW_DIM=0xa6a6a6,SHADE=[.004,.005,.003],WOOD=0x52301f,RIDGE=4.85,LOW=3.2,OUT=3.04,dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)};
    const stand=(k,parent,hex,name)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);m.raycast=()=>{};if(name)m.name='montserrat-'+name;return m};
    // Painted wood shows no grain.
    const painted=()=>{if(!dims.has('paint'))dims.set('paint',std({vertexColors:true,roughness:.86,side:THREE.DoubleSide,color:0xaeb4bc}));return dims.get('paint')},coated=m=>{m.material=Array.isArray(m.material)?m.material.map(painted):painted();return m};
    const looked=(m,data)=>{delete m.raycast;return mark(m,data)};
    const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const chance=seed=>{let q=seed;return (a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647)};
    // The ground before the house, as the view is painted from it: x east, n north, from the middle of the verandah's edge.
    const bankY=(x,n)=>-.7-.07*Math.max(-n-1,0)-.13*Math.max(-n-9,0)-.03*Math.max(Math.abs(x)-6,0);
    const roofY=z=>RIDGE-(RIDGE-ROOM.h)*Math.abs(z-ROOM.cz)/(ROOM.d/2),eaveY=z=>LOW+(OUT-LOW)*(z-z1)/VERANDAH;
    const POSTS=[x0+.15,ROOM.cx-1.8,ROOM.cx+1.8,x1-.15];
    function planByHand(){pending=[()=>layGround(),()=>raiseWalls(),()=>raiseRoof(),()=>raiseFront(),()=>fretwork(),()=>layFloor(),()=>furnish(),()=>pictureWall(),()=>buildTable(ROOM.cx,ROOM.cz+.2,std({color:0x30231a,roughness:.8})),()=>buildVerandah(std({color:0x30231a,roughness:.8})),()=>grow(),()=>paintedView(),()=>finish()]}

    function layGround(){
      const {cx}=ROOM,N=craft.noise,lin=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]},col=[0x4e5f4c,0x5d6a50,0x42543f].map(lin),k=craft.kit(cx,0,zEnd);
      k.grid(64,18,(u,v)=>{const a=(74+212*u)*Math.PI/180,m=(R-.05)*Math.pow(v,1.4),x=Math.sin(a)*m,n=Math.cos(a)*m;return [cx+x,bankY(x,n)+.07*N(x*.8,1,n*.8)*(1-v),zEnd-n]},(u,v,p)=>{const t=Math.min(1,Math.max(0,.5+.7*N(p[0]*.5,2,p[2]*.5)+.3*N(p[0]*3,5,p[2]*3))),w=.78+.2*v+.16*N(p[0]*1.6,p[1],p[2]*1.6);return [0,1,2].map(i=>(t<.5?col[2][i]+(col[0][i]-col[2][i])*t*2:col[0][i]+(col[1][i]-col[0][i])*(t*2-1))*w)},{plain:true,uv:(u,v)=>{const a=(74+212*u)*Math.PI/180,m=24*Math.pow(v,1.4);return [Math.sin(a)*m*.62,Math.cos(a)*m*.62]}});
      const turf=own(canvasTexture((c,W,H)=>{const n=chance(7);c.fillStyle='#d0d2c8';c.fillRect(0,0,W,H);for(let i=0;i<9000;i++){const x=n()*W,y=n()*H,l=5+n()*12,a=-Math.PI/2+n(-.7,.7);c.strokeStyle=['rgba(70,84,66,.42)','rgba(240,246,240,.36)','rgba(120,132,104,.36)','rgba(200,206,186,.34)'][i%4];c.lineWidth=.7+n()*1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}},512,512));turf.wrapS=turf.wrapT=THREE.RepeatWrapping;turf.anisotropy=8;
      const bank=k.mesh(root,own(new THREE.MeshBasicMaterial({map:turf,vertexColors:true,fog:false,side:THREE.DoubleSide,color:VIEW_DIM})));bank.name='montserrat-bank';bank.raycast=()=>{}}

    // The walls: boards laid level, one just over the next, painted many times over, with the frame standing proud of them.
    function raiseWalls(){
      const {cx,cz,h}=ROOM,N=craft.noise,k=craft.kit(cx,1.6,cz),wash=craft.kit(cx,1.6,cz),P={wear:.0015},CREAM=0x9d9b8e,LIGHT=0xaaa899,TRIM=0x87877a,xw=x0+.15,xe=x1-.15,zn=z0+.15;
      const map=own(canvasTexture((c,W,H)=>{const n=chance(1632),b=H/6;c.fillStyle='#c4c8c0';c.fillRect(0,0,W,H);for(let i=0;i<6;i++){const v=Math.floor(n()*14)-7;c.fillStyle=`rgb(${198+v},${202+v},${194+v})`;c.fillRect(0,i*b,W,b);for(let j=0;j<150;j++){c.fillStyle=n()>.5?'rgba(255,255,250,.07)':'rgba(70,80,70,.06)';c.fillRect(n()*W,i*b+n()*b,30+n()*190,1+n()*1.6)}const g=c.createLinearGradient(0,i*b,0,i*b+b);g.addColorStop(0,'rgba(20,28,22,.62)');g.addColorStop(.09,'rgba(20,28,22,.1)');g.addColorStop(.2,'rgba(20,28,22,0)');g.addColorStop(.9,'rgba(255,255,245,.1)');g.addColorStop(.965,'rgba(255,255,245,.2)');g.addColorStop(.97,'rgba(14,20,16,.75)');g.addColorStop(1,'rgba(14,20,16,.75)');c.fillStyle=g;c.fillRect(0,i*b,W,b);
          for(const x of [W*.13,W*.63])for(const y of [.3,.72]){c.fillStyle='rgba(60,60,50,.35)';c.beginPath();c.arc(x+n()*6,(i+y)*b,2,0,7);c.fill()}const j=(i*.37%1)*W;c.fillStyle='rgba(20,28,22,.45)';c.fillRect(j,i*b,2,b)}},1024,512));map.wrapS=map.wrapT=THREE.RepeatWrapping;map.anisotropy=8;
      const face=(p,q,top,at)=>wash.grid(Math.round((q-p)*3),14,(u,v)=>{const a=p+(q-p)*u;return at(a,top(a)*v)},(u,v,p)=>{const m=.93+.1*N(p[0]*.9,p[1]*.9,p[2]*.9)-.16*smooth(.3,0,p[1]);return [.3*m,.375*m,.325*m]},{plain:true,uv:(u,v)=>{const a=p+(q-p)*u;return [a/2.4,top(a)*v/1.2]}});
      const flat=y=>()=>y;face(x0,x1,flat(h),(a,y)=>[a,y,zn]);for(const x of [xw,xe])face(z0,z1,roofY,(a,y)=>[x,y,a]);for(const x of [x0+.1,x1-.1])face(z1,zEnd,eaveY,(a,y)=>[x,y,a]);
      const m=wash.mesh(root,std({map,vertexColors:true,roughness:.9,side:THREE.DoubleSide,color:0xc2c6cc}));m.name='montserrat-boards';m.raycast=()=>{};
      // the skirting, the dado of upright boards, its rail; and the posts and plates of the frame, chamfered
      const run=(p,q,side)=>{const L=q-p,mid=(p+q)/2,put=(a,l,y,hh,out,c)=>side==='n'?k.plank(a,y,zn+out/2,l,hh,out,{...P,colour:c}):k.plank(side==='w'?xw+out/2:xe-out/2,y,a,out,hh,l,{...P,colour:c}),n=Math.max(1,Math.round(L/.17));for(let i=0;i<n;i++)put(p+(i+.5)*L/n,L/n-.008,.45,.66,.02,i%3?CREAM:0x969487);put(mid,L,.085,.17,.042,TRIM);put(mid,L,.8,.05,.055,LIGHT);put(mid,L,.765,.03,.034,TRIM)};
      run(xw,xe,'n');run(cz+2.36,z1-.08,'w');run(zn,cz-2.36,'w');
      for(const x of [cx-4.25,cx-2.05,cx+.36,cx+2.04,cx+3.14])k.plank(x,(.83+h-.1)/2,zn+.02,.1,h-.93,.04,{...P,colour:LIGHT});for(const [x,z] of [[xw+.05,zn+.05],[xe-.05,zn+.05]])k.plank(x,h/2,z,.12,h,.12,{...P,colour:LIGHT});
      k.plank(cx,h-.07,zn+.06,x1-x0-.3,.14,.12,{...P,colour:LIGHT});for(const x of [xw+.05,xe-.05]){k.plank(x,h-.07,cz,.1,.14,ROOM.d-.3,{...P,colour:LIGHT});k.plank(x,(h+RIDGE)/2-.05,cz,.09,RIDGE-h-.1,.11,{...P,colour:LIGHT});for(const e of [-1,1])k.pole([[x,h+.02,cz+e*1.7],[x,roofY(cz+e*.55)-.12,cz+e*.55]],.05,{sides:4,colour:LIGHT,wobble:0})}
      for(const [x,e] of [[x0+.1,1],[x1-.1,-1]]){k.plank(x+e*.03,1.5,zEnd-.06,.09,3,.14,{...P,colour:LIGHT});k.plank(x+e*.02,.09,(z1+zEnd)/2,.04,.18,VERANDAH,{...P,colour:TRIM});k.pole([[x+e*.03,eaveY(z1)-.07,z1],[x+e*.03,eaveY(zEnd)-.07,zEnd]],.05,{sides:4,colour:LIGHT,wobble:0})}
      // A window in the verandah's east end, its jalousies shut for the night.
      const jx=x1-.1,jz=z1+1.5;for(const e of [-1,1]){k.plank(jx-.03,1.6,jz+e*.62,.07,1.5,.1,{...P,colour:LIGHT});k.plank(jx-.03,1.6,jz+e*.03,.055,1.36,.055,{...P,colour:CREAM})}for(const y of [.86,2.34])k.plank(jx-.035,y,jz,.09,.1,1.4,{...P,colour:LIGHT});for(const e of [-1,1])for(let i=0;i<20;i++)k.plank(jx-.035,.95+i*.0665,jz+e*.315,.012,.068,.52,{wear:.001,roll:.6,colour:i%2?0x4a5e52:0x44574c});
      coated(stand(k,root,0xb4b6ba,'frame'))}

    // Open to the rafters: boards from plate to ridge, painted pale to throw the lamp back, and ties across with king posts.
    function raiseRoof(){
      const {cx,cz,h,d}=ROOM,k=craft.kit(cx,3.9,cz),P={wear:.002},A=Math.atan((RIDGE-h)/(d/2)),L=0xa09e90,len=Math.hypot(RIDGE-h,d/2),n=15;
      for(const e of [-1,1]){for(let i=0;i<n;i++){const t=(i+.5)/n,z=cz+e*(d/2+.12)*t;k.plank(cx,roofY(z)+.03,z,x1-x0,.016,len/n+.012,{...P,pitch:e*A,colour:[0x8f9ca4,0x87949c,0x97a4aa,0x8b989e][(i*3+(e>0))%4]})}for(let i=0;i<13;i++){const x=x0+.2+i*(x1-x0-.4)/12;k.pole([[x,RIDGE-.05,cz],[x,h+.01,cz+e*d/2]],.043,{sides:4,colour:L,wobble:.01})}}
      k.plank(cx,RIDGE-.08,cz,x1-x0,.16,.06,{...P,colour:L});
      for(const x of [cx-2.6,cx+2.6]){k.plank(x,h-.02,cz,.12,.17,d,{...P,colour:L});k.plank(x,(h+RIDGE)/2,cz,.1,RIDGE-h,.1,{...P,colour:L});for(const e of [-1,1])k.pole([[x,h+.12,cz+e*.12],[x,roofY(cz+e*1.5)-.05,cz+e*1.5]],.05,{sides:4,colour:L,wobble:0})}
      // the verandah's own roof, lower and leaning out
      const tilt=Math.atan((LOW-OUT)/VERANDAH),m=14,zo=zEnd+.34;for(let i=0;i<m;i++){const z=z1+(i+.5)*(zo-z1)/m;k.plank(cx,eaveY(z)+.03,z,x1-x0+.4,.016,(zo-z1)/m+.006,{...P,pitch:tilt,colour:[0x8895a0,0x808d98,0x909da6][i%3]})}for(let i=0;i<13;i++){const x=x0+.2+i*(x1-x0-.4)/12;k.pole([[x,eaveY(z1)-.02,z1],[x,eaveY(zo)-.02,zo]],.036,{sides:4,colour:0x8e8d80,wobble:.01})}
      coated(stand(k,root,0xa8acb2,'roof'))}

    // The open side: four posts and a beam; and beyond, the verandah's posts and rail.
    function raiseFront(){
      const {cx,h}=ROOM,k=craft.kit(cx,1.6,z1+1.4),P={wear:.002},L=0xa3a193,D=0x8b8a7d,post=(x,z,top,q)=>{k.plank(x,.13,z,q*1.3,.26,q*1.3,{...P,colour:D});k.plank(x,.275,z,q*1.16,.03,q*1.16,{...P,colour:L});k.pole([[x,.28,z],[x,.42,z],[x,.46,z],[x,top-.5,z],[x,top-.46,z],[x,top,z]],v=>q*(v<.3||v>.7?.66:.6),{sides:8,colour:L,wobble:0});k.plank(x,1.02,z,q*1.08,.2,q*1.08,{...P,colour:L});k.plank(x,top-.1,z,q*1.12,.2,q*1.12,{...P,colour:L});k.plank(x,top-.215,z,q*1.32,.03,q*1.32,{...P,colour:D})};
      for(const x of POSTS){post(x,z1,h-.2,.16);post(x,zEnd-.1,eaveY(zEnd-.1)-.15,.125)}for(const x of POSTS.slice(1,3))block(x,z1,.24,.24);
      k.plank(cx,h-.12,z1,x1-x0,.18,.16,{...P,colour:L});k.plank(cx,h-.225,z1,x1-x0,.03,.2,{...P,colour:D});k.plank(cx,eaveY(zEnd-.1)-.1,zEnd-.1,x1-x0,.12,.12,{...P,colour:L});
      k.plank(cx,-.15,zEnd+.03,x1-x0+.1,.22,.05,{...P,colour:D});k.plank(cx,eaveY(zEnd+.34)-.015,zEnd+.36,x1-x0+.4,.12,.025,{...P,colour:L});
      coated(stand(k,root,0xb0b2b6,'posts'));
      const r=craft.kit(cx,1,zEnd-.1);for(let i=0;i<3;i++){const a=POSTS[i]+.07,b=POSTS[i+1]-.07,m=(a+b)/2;r.plank(m,1.0,zEnd-.1,b-a,.045,.12,{...P,colour:L});r.plank(m,.95,zEnd-.1,b-a,.055,.05,{...P,colour:D});r.plank(m,.17,zEnd-.1,b-a,.06,.06,{...P,colour:D})}looked(coated(stand(r,root,0xb0b2b6,'rail')),card('view'))}
    // Sawn with a fret, as carpenters in the islands did: the splats of the rail, brackets at the posts, and a run of drops along the eaves.
    function fretwork(){
      const {h}=ROOM,sawn=(draw,depth,name,list,hex=0x97978c)=>{const s=new THREE.Shape();draw(s);const g=own(new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:false,curveSegments:5}));g.translate(0,0,-depth/2);const m=new THREE.InstancedMesh(g,dims.get(hex)||dims.set(hex,std({color:hex,roughness:.86})).get(hex),list.length),M=new THREE.Matrix4();list.forEach(([x,y,z,yaw=0],i)=>m.setMatrixAt(i,M.makeRotationY(yaw).setPosition(x,y,z)));m.name='montserrat-'+name;m.raycast=()=>{};root.add(m);return m};
      const hole=(s,pts)=>{const p=new THREE.Path();pts.forEach(([x,y],i)=>i?p.lineTo(x,y):p.moveTo(x,y));p.closePath();s.holes.push(p)},splats=[],curls=[],drops=[],z=zEnd-.1;
      for(let i=0;i<3;i++){const a=POSTS[i]+.08,b=POSTS[i+1]-.08,n=Math.round((b-a)/.172);for(let j=0;j<n;j++)splats.push([a+(j+.5)*(b-a)/n,.2,z])}
      sawn(s=>{const w=[[.034,0],[.034,.09],[.062,.15],[.07,.2],[.056,.25],[.026,.3],[.02,.36],[.026,.42],[.056,.47],[.07,.52],[.062,.57],[.034,.63],[.034,.725]];s.moveTo(-w[0][0],0);for(const [x,y] of w)s.lineTo(x,y);for(const [x,y] of w.slice().reverse())s.lineTo(-x,y);for(const y of [.2,.52])hole(s,[[0,y-.045],[.026,y],[0,y+.045],[-.026,y]])},.02,'splats',splats,0x9a9a90);
      const bracket=q=>s=>{s.moveTo(0,0);s.lineTo(q,0);s.quadraticCurveTo(q,-.1*q,q*.86,-.13*q);s.quadraticCurveTo(q*.7,-.14*q,q*.62,-.3*q);s.quadraticCurveTo(q*.3,-.36*q,q*.3,-.68*q);s.quadraticCurveTo(q*.14,-.74*q,q*.13,-.9*q);s.quadraticCurveTo(q*.1,-1.0*q,0,-1.0*q);s.lineTo(0,0);const ring=(x,y,e)=>{const p=new THREE.Path();p.absarc(x*q,-y*q,e*q,0,Math.PI*2,true);s.holes.push(p)};ring(.22,.2,.115);ring(.48,.13,.07);ring(.12,.48,.06)};
      const at=(z,y,o)=>{const l=[];POSTS.forEach((x,i)=>{if(i<3)l.push([x+o,y,z,0]);if(i)l.push([x-o,y,z,Math.PI])});return l};sawn(bracket(.42),.03,'brackets',at(z1,h-.24,.08));sawn(bracket(.3),.026,'little-brackets',at(z,eaveY(z)-.16,.065));
      const n=66;for(let i=0;i<n;i++)drops.push([x0-.1+(i+.5)*(x1-x0+.2)/n,eaveY(zEnd+.34)-.07,zEnd+.36]);sawn(s=>{s.moveTo(-.077,0);s.lineTo(.077,0);s.lineTo(.077,-.03);s.quadraticCurveTo(.07,-.075,.03,-.08);s.quadraticCurveTo(.034,-.12,0,-.145);s.quadraticCurveTo(-.034,-.12,-.03,-.08);s.quadraticCurveTo(-.07,-.075,-.077,-.03);const p=new THREE.Path();p.absarc(0,-.045,.019,0,Math.PI*2,true);s.holes.push(p)},.016,'drops',drops)}

    const flat=(map,w,d,x,y,z)=>{map.anisotropy=8;const m=add(own(new THREE.PlaneGeometry(w,d)),std({map,roughness:1,color:0xa6a8ac}),x,y,z,root);m.rotation.x=-Math.PI/2;m.raycast=()=>{};return m};
    function layFloor(){
      const {cx,cz,w}=ROOM,k=craft.kit(cx,0,cz+1);for(let i=0;i<27;i++){const s=(ROOM.d-.2)/27,z=z0+.15+(i+.5)*s,j=cx-3+((i*31)%11)*.6;for(const [a,b] of [[x0+.1,j],[j,x1-.1]])k.plank((a+b)/2,-.022+(i%3)*.0012,z,b-a-.005,.05,s-.006,{wear:.003,colour:[0x5f4c39,0x554432,0x685642,0x4d3f30][(i*3+(a===j))%4]})}
      // the verandah's, laid the other way to shed the rain, and grey from it
      for(let i=0;i<56;i++){const s=(w-.1)/56;k.plank(x0+.05+(i+.5)*s,-.024+(i%4)*.001,(z1+zEnd)/2-.03,s-.008,.045,VERANDAH+.1,{wear:.003,colour:[0x5c5a54,0x524f49,0x66635b,0x575650][(i*5)%4]})}k.plank(cx,-.06,cz+1.5,w,.02,ROOM.d+VERANDAH,{wear:0,colour:0x120f0c});stand(k,root,0x9ca0a6,'floor');
      const n=chance(1766);flat(own(canvasTexture((c,W,H)=>{c.fillStyle='#403a2e';c.fillRect(0,0,W,H);const q=8;for(let y=0;y<H;y+=q)for(let x=0;x<W;x+=q*2){const o=(y/q)%2*q,v=n()*20,e=Math.min(x,W-x,y,H-y),dark=e>40&&e<58||e>74&&e<84;c.fillStyle=dark?`rgb(${52+v},${76+v},${64+v})`:`rgb(${126+v},${118+v},${94+v})`;c.beginPath();c.ellipse(x+o+q,y+q/2,q*.96,q*.42,.16*((y/q)%2?1:-1),0,7);c.fill()}c.strokeStyle='rgba(50,44,34,.8)';c.lineWidth=8;c.strokeRect(4,4,W-8,H-8)},1024,640)),4.2,2.6,cx,.01,cz+.2).name='montserrat-mat';
      craft.shade([[cx,cz+.2,1.15,.72,1]],root,.013,SHADE)}

    // A case of mahogany against a side wall: cupboards below, the books face out, a frieze for its name; and on the low ones, what was put there.
    function bookcase(side,z,length,rows,data,which){
      const wall=side>0?x0+.162:x1-.162,k=craft.kit(wall+side*.2,1.2,z),P={wear:.0015},M=WOOD,D=0x3c2318,top=rows>1?2.41:1.51,X=o=>wall+side*o,L=length+.04,put=(o,y,zz,dd,hh,ll,colour=M)=>k.plank(X(o),y,z+zz,dd,hh,ll,{...P,colour});
      put(.012,top/2+.15,0,.018,top+.3,L,0x301f16);put(.2,.05,0,.4,.1,L+.04,D);put(.19,.33,0,.36,.46,L);put(.2,.578,0,.42,.036,L+.05);if(rows>1)put(.18,1.478,0,.32,.036,L);
      for(const e of [-1,1]){put(.18,top/2+.28,e*(L/2-.02),.34,top-.55,.04);put(.35,top/2+.28,e*(L/2-.045),.02,top-.55,.09,D)}
      put(.18,top+.02,0,.34,.04,L);put(.18,top+.17,0,.34,.28,L);put(.2,top+.32,0,.42,.035,L+.06);put(.21,top+.35,0,.47,.03,L+.09,D);
      const n=Math.round(length/.78);for(let i=0;i<n;i++){const s=(L-.14)/n,zz=(i-(n-1)/2)*s;put(.374,.33,zz,.012,.38,s-.1,D);put(.38,.33,zz,.016,.29,s-.19);k.lathe(X(.395),.33,z+zz+(i%2?-1:1)*(s/2-.11),[[0,-.014],[.012,-.01],[.014,0],[.012,.01],[0,.014]],0x8a713c,{sides:8,plain:true})}
      const y=top+.365,o=X(.22);
      if(which==='islands'){ // a straw hat and a conch
        k.lathe(o,y,z-.7,[[.21,0],[.215,.008],[.12,.02],[.105,.05],[.1,.11],[.075,.14],[0,.148]],(u,v)=>{const t=.72+.14*((Math.floor(u*36)+Math.floor(v*22))%2)+.2*(v>.45&&v<.62?-1.4:0);return [.36*t,.32*t,.22*t]},{sides:36,plain:true});
        k.grid(26,24,(u,v)=>{const a=u*Math.PI*2,w=v*Math.PI*7,q=.105*Math.pow(1-v,1.1)+.004,c=[o+.02*Math.cos(w)*(1-v),y+.085+.02*Math.sin(w)*(1-v),z+.5+.3*v-.06],m=1+.28*Math.max(0,Math.cos(a-1))*(1-v)**3+.1*Math.sin(v*44);return [c[0]+Math.cos(a)*q*m*.9,Math.max(y+.003,c[1]+Math.sin(a)*q*m*.85),c[2]+.04*Math.cos(a)*(1-v)]},(u,v,p)=>{const m=.75+.3*craft.noise(p[0]*30,p[1]*30,p[2]*30);return [.4*m,.3*m-.06*v,.24*m-.05*v]},{round:true,plain:true})}
      if(which==='travellers'){ // calabashes, one cut for a bowl, and a stone jug
        const skin=(u,v,p)=>{const m=.7+.5*craft.noise(p[0]*14,p[1]*14,p[2]*14);return [.2*m,.115*m,.05*m]};k.lathe(o,y,z-.6,[[0,0],[.06,.005],[.11,.05],[.125,.11],[.105,.17],[.05,.215],[.03,.25],[.026,.3],[.018,.315],[0,.32]],skin,{sides:20,wobble:.06});k.lathe(o,y,z-.28,[[0,.002],[.05,.004],[.095,.04],[.108,.085],[.1,.085],[.085,.045],[0,.02]],skin,{sides:20,wobble:.05});
        k.lathe(o,y,z+.45,[[0,0],[.075,0],[.085,.02],[.09,.14],[.075,.19],[.034,.225],[.03,.27],[.04,.28],[.028,.285],[0,.24]],(u,v)=>v>.55?[.19,.12,.065]:[.33,.29,.22],{sides:22,plain:true});k.pole([[o,y+.255,z+.48],[o,y+.25,z+.545],[o,y+.18,z+.535]],.011,{sides:6,colour:0x6a4a30,wobble:0})}
      return looked(stand(k,root,0xacb0b6,'case'),data)}
    function furnish(){
      const {cx,cz}=ROOM,{groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.05,1.95];
      for(const group of groups){const n=group.books.length,per=n>4?Math.ceil(n/2):Math.max(1,n),step=Math.min(1.22,(group.length-.24)/per),side=group.wall==='west'?1:-1,z=cz+group.along,sx=side>0?x0+.31:x1-.31,yaw=side*Math.PI/2,rows=n>per?2:1,data=card(group.key);
        bookcase(side,z,group.length,rows,data,group.key);block(side>0?x0+.34:x1-.34,z,.7,group.length+.2);
        group.books.forEach((book,i)=>{const row=i<per?0:1,m=row?n-per:per;placeBook(book,{x:sx,y:ROWS[row],z:z-side*((row?i-per:i)-(m-1)/2)*step,yaw},geometry,group.key)});
        const label=sign(root,group.name,group.sub,1.7,.27,sx+side*.23,(rows>1?2.41:1.51)+.17,z);label.rotation.y=yaw;mark(label,data)}}
    function pictureWall(){
      const {cx}=ROOM,k=craft.kit(cx,2.93,z0+.24);k.plank(cx,2.93,z0+.205,2.5,.46,.03,{wear:.0015,colour:0x3c2318});stand(k,root,0xacb0b6,'board');mark(sign(root,'MONTSERRAT','The Emerald Isle of the Caribbean',2.4,.38,cx,2.93,z0+.226),card('sign'));
      buildDeed(cx-3.1,1.85,z0+.17);hang('chart',cx-.8,1.9,z0+.17,0,1.05);hang('oriole',cx+1.24,1.85,z0+.17,0,.62);hang('stamp',cx+2.6,2.1,z0+.17,0,.42);buildRising(cx+3.87,1.55,z0+.17);hang('view',x0+.13,1.85,z1+1.35,Math.PI/2,.95)}

    // The table: a green cloth with a fringe, an iron pot on its three feet, bowls and spoons, limes, and the lamp.
    function craftTable(g){
      const C=craft,k=C.kit(0,.4,0),P={wear:.0015},M=WOOD;k.plank(0,.762,0,1.86,.034,1.02,{...P,colour:0x44281b});for(const s of [-1,1]){k.plank(0,.68,s*.42,1.64,.12,.022,{...P,colour:M});k.plank(s*.82,.68,0,.022,.12,.82,{...P,colour:M});for(const z of [-.43,.43]){k.plank(s*.83,.67,z,.075,.16,.075,{...P,colour:M});k.lathe(s*.83,0,z,[[.02,0],[.03,.02],[.024,.05],[.036,.09],[.03,.14],[.034,.3],[.042,.44],[.03,.5],[.044,.53],[.034,.56],[.04,.6]],M,{sides:12})}}stand(k,g,0xacb0b6,'table');
      const c=C.kit(0,.79,0),hx=.945,hz=.53,green=(m)=>[.014*m,.05*m,.024*m];
      c.grid(60,8,(u,v)=>{const a=u*Math.PI*2,sx=Math.sign(Math.cos(a)),sz=Math.sign(Math.sin(a)),e=.22,x=sx*Math.pow(Math.abs(Math.cos(a)),e)*hx,z=sz*Math.pow(Math.abs(Math.sin(a)),e)*hz,q=[0,.6,.92,1,1.012,1.02,1.03,1.035,1.04][Math.round(v*8)],drop=[0,0,0,0,.02,.07,.13,.18,.22][Math.round(v*8)],w=1+.02*Math.sin(a*17)*smooth(.03,.2,drop);return [x*q*w+(q>1?sx*.07*(Math.abs(x)>hx*.9?1:0)*0:0),.788-drop,z*(q>1?1+(q-1)*1.8:q)*w]},(u,v,p)=>{const thread=.86+.2*(Math.floor(p[0]*60)+Math.floor(p[2]*60)&1)+.2*C.noise(p[0]*5,p[1]*9,p[2]*5);return Math.round(v*8)===7?[.3,.29,.22]:green(thread*(1.15-.35*v))},{round:true,plain:true});
      for(let i=0;i<150;i++){const a=i/150*Math.PI*2,e=.22,x=Math.sign(Math.cos(a))*Math.pow(Math.abs(Math.cos(a)),e)*hx*1.04,z=Math.sign(Math.sin(a))*Math.pow(Math.abs(Math.sin(a)),e)*hz*1.072;c.blade([x,.57,z],[.02*Math.sin(i*7),-1,.02*Math.cos(i*5)],.05,.009,.02,0x8f8a6c,0x9c977a,1)}looked(coated(stand(c,g,0xffffff,'cloth')),card('patrick'));
      const t=C.kit(-.35,.9,0),y=.79,IR=(u,v,p)=>{const m=.7+.5*C.noise(p[0]*22,p[1]*22,p[2]*22);return [.034*m,.033*m,.034*m]};t.lathe(-.35,y,0,[[0,.045],[.1,.05],[.15,.085],[.168,.13],[.16,.18],[.142,.205],[.15,.222],[.165,.226],[.15,.228],[.138,.2]],IR,{sides:26,wobble:.012});for(let i=0;i<3;i++){const a=i*2.094+.5;t.pole([[-.35+Math.cos(a)*.115,y+.065,Math.sin(a)*.115],[-.35+Math.cos(a)*.14,y,Math.sin(a)*.14]],v=>.017-.005*v,{sides:7,colour:0x222222})}
      for(const s of [-1,1])t.pole([[-.35+s*.15,y+.21,0],[-.35+s*.2,y+.2,0],[-.35+s*.195,y+.14,0],[-.35+s*.163,y+.125,0]],.008,{sides:6,colour:0x262626,wobble:0});t.grid(20,5,(u,v)=>{const a=u*Math.PI*2,q=v*.142;return [-.35+Math.cos(a)*q,y+.19+.006*C.noise(Math.cos(a)*q*40,3,Math.sin(a)*q*40),Math.sin(a)*q]},(u,v,p)=>{const m=.75+.6*C.noise(p[0]*44,1,p[2]*44);return [.14*m,.062*m,.022*m]},{round:true,plain:true});
      for(let i=0;i<9;i++){const a=i*2.4,q=.025+.011*i;t.stone(-.35+Math.cos(a)*q,y+.19,Math.sin(a)*q,.016+.004*(i%3),{squash:.6,detail:1,colour:[0x4e2c17,0x70501f,0x3a2212][i%3],jag:.2})}t.pole([[-.3,y+.19,.05],[-.24,y+.29,.08],[-.17,y+.41,.12]],.007,{sides:6,colour:0x5a4430});looked(stand(t,g,0xb6b8bc,'pot'),card('goat'));
      const b=C.kit(0,.85,0),W=0xa09a88;for(const [bx,bz] of [[.12,-.3],[.12,.3],[-.72,.28],[-.72,-.28]]){b.lathe(bx,y,bz,[[0,.004],[.04,0],[.045,.012],[.075,.04],[.088,.062],[.082,.062],[.066,.036],[0,.02]],(u,v)=>v>.5&&v<.66?[.05,.09,.13]:[.34,.32,.27],{sides:22,plain:true});b.pole([[bx+.12,y+.006,bz-.07],[bx+.122,y+.008,bz+.03]],.004,{sides:5,colour:0x8a8a86,wobble:0});b.grid(8,4,(u,v)=>[bx+.122+Math.cos(u*6.283)*.017*Math.sin(.4+v*2.4),y+.007,bz+.03+.045*v],()=>[.24,.24,.23],{round:true,plain:true})}
      b.lathe(-.08,y,-.02,[[0,.003],[.05,0],[.09,.03],[.115,.055],[.107,.055],[.08,.03],[0,.012]],0x4c3a28,{sides:20,wobble:.02});for(const [a,q,h2] of [[0,.05,.035],[2.1,.05,.036],[4.2,.05,.034],[1,.018,.075]])b.stone(-.08+Math.cos(a)*q,y+h2,-.02+Math.sin(a)*q,.03,{squash:.92,detail:2,colour:a>4?0x6d7334:0x46622c,jag:.03});
      // the lamp, with its font of oil and its glass
      const x=.44,z=-.12,B=0x7d6532;b.lathe(x,y,z,[[.075,0],[.078,.008],[.055,.02],[.022,.035],[.018,.07],[.03,.085],[.066,.1],[.072,.125],[.06,.15],[.026,.16],[.034,.168],[.034,.18],[.02,.184]],B,{sides:20,plain:true});b.lathe(x+.04,y+.168,z,[[0,-.008],[.008,-.006],[.008,.006],[0,.008]],B,{sides:8,plain:true});stand(b,g,0xb6b8bc,'bowls');
      const fl=add(own(new THREE.SphereGeometry(.014,8,8)),own(new THREE.MeshBasicMaterial({color:0xffe2a4})),x,y+.215,z,g);fl.scale.set(1.2,2.4,.6);fl.raycast=()=>{};const shade=add(own(new THREE.LatheGeometry([[.03,.18],[.05,.215],[.052,.235],[.034,.29],[.026,.36],[.027,.38]].map(p=>new THREE.Vector2(...p)),20)),std({color:0xe9e2cc,transparent:true,opacity:.2,roughness:.05,depthWrite:false,emissive:0xffb060,emissiveIntensity:.25,side:THREE.DoubleSide}),x,y,z,g);shade.raycast=()=>{}}
    // A ladder-back chair with a rush seat.
    function craftChair(g){
      const k=craft.kit(0,.46,0),M=0x3d271b,P={wobble:.02,colour:M,sides:8};for(const x of [-1,1]){k.pole([[x*.2,0,-.18],[x*.2,.25,-.18],[x*.2,.475,-.18]],v=>.017+.004*Math.sin(v*9),P);k.pole([[x*.185,0,.2],[x*.185,.46,.19],[x*.18,.8,.215],[x*.172,1.1,.26]],v=>.018-.004*v,P);k.lathe(x*.172,1.095,.26,[[.013,0],[.02,.012],[.018,.028],[.006,.04],[0,.043]],M,{sides:9,plain:true});for(const y of [.14,.27])k.pole([[x*.2,y,-.18],[x*.188,y,.195]],.009,P)}
      for(const y of [.18,.3])k.pole([[-.2,y,-.18],[.2,y,-.18]],.0095,P);k.pole([[-.185,.22,.198],[.185,.22,.198]],.009,P);
      for(const [y,hh] of [[.62,.055],[.79,.06],[.97,.075]])k.grid(10,2,(u,v)=>{const x=(u-.5)*.35,s=Math.sin(u*Math.PI);return [x,y+(v-.5)*hh*(1+.35*s)+(v>.6?.01*s:0),.205+(y-.6)*.12+.022*s]},(u,v,p)=>{const m=.9+.3*craft.noise(p[0]*4,p[1]*30,2);return [.052*m,.027*m,.016*m]});
      // rush, wound from the four sides to the middle
      k.grid(24,24,(u,v)=>{const x=(u-.5)*2,z=(v-.5)*2,m=Math.max(Math.abs(x),Math.abs(z));return [x*.2,.478-.016*(1-m)-(m>.97?.02:0),.005+z*.19]},(u,v)=>{const x=Math.abs(u-.5),z=Math.abs(v-.5),q=x>z?v:u,m=.72+.3*(Math.round(q*24)%2)+(Math.abs(x-z)<.03?-.2:0);return [.25*m,.2*m,.115*m]},{plain:true});return looked(stand(k,g,0xb4b6ba,'chair'),{})}
    // The rocking chair: turned posts, caned seat and back, and runners that touch the boards at one place.
    function craftRocker(g){
      const k=craft.kit(0,.5,0),F=0x43291b,Q={colour:F,wobble:.02,sides:8},cane=(u,v)=>{const m=(Math.round(u*24)+Math.round(v*24))%2?1:.74;return [.27*m,.21*m,.115*m]},ry=z=>.022+.16*z*z;
      for(const x of [-1,1]){k.pole(Array.from({length:13},(_,i)=>{const z=-.5+i*1.12/12;return [x*.25,ry(z)+(i>10?.012*(i-10):0),z]}),v=>.021-.006*Math.abs(v-.5),{...Q,sides:6});k.pole([[x*.25,ry(-.24),-.24],[x*.25,.2,-.24],[x*.25,.42,-.24],[x*.25,.66,-.25]],v=>.018+.005*Math.sin(v*14),Q);k.pole([[x*.24,ry(.24),.24],[x*.24,.43,.22],[x*.235,.85,.31],[x*.22,1.22,.43]],v=>.021-.006*v,Q);k.lathe(x*.22,1.215,.43,[[.015,0],[.022,.012],[.02,.03],[.007,.044],[0,.047]],F,{sides:9,plain:true});
        k.grid(8,2,(u,v)=>[x*(.262+(v-.5)*.075*(1.2-.5*u)),.672+.012*Math.sin(u*3),-.33+.64*u],(u,v,p)=>{const m=.9+.3*craft.noise(p[0]*30,1,p[2]*4);return [.058*m,.03*m,.018*m]});k.pole([[x*.25,.43,-.24],[x*.24,.41,.22]],.016,Q);k.pole([[x*.25,.2,-.24],[x*.24,.2,.235]],.01,Q)}
      for(const [y,z,w] of [[.43,-.24,.25],[.41,.22,.24],[.24,-.24,.25],[.6,.255,.236]])k.pole([[-w,y,z],[w,y,z]],.013,Q);k.pole(Array.from({length:9},(_,i)=>{const u=i/8;return [(u-.5)*.44,1.17+.05*Math.sin(u*Math.PI),.425]}),.018,Q);
      k.grid(24,24,(u,v)=>[(u-.5)*.48,.435-.02*v-.03*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),-.24+.46*v],cane,{plain:true});k.grid(24,24,(u,v)=>[(u-.5)*(.46-.03*v),.61+.55*v+.03*v*Math.sin(u*Math.PI),.262+.165*v+.04*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)],cane,{plain:true});craft.shade([[ROOM.cx+2.6,z1+1.42,.45,.5,.8]],root,.013,SHADE);return looked(stand(k,g,0xb4b6ba,'rocker'),{})}

    // Pots of fern, the last ones in the dark; and before the house bananas, hibiscus, palms and rough grass, clear of the hills and the moon.
    function pottedFerns(spots,data){
      const C=craft,fern=C.kit();for(let i=0;i<26;i++){const a=i*2.4,lift=1.35-.95*(i/26),D=[Math.cos(a),lift,Math.sin(a)],L=.6+.2*((i*5)%7)/6,at=t=>[D[0]*L*t*.8,L*(lift*t*.8-.78*t*t),D[2]*L*t*.8];fern.pole([0,.35,.7,1].map(at),.004,{sides:3,colour:0x33351f,wobble:0});for(let j=1;j<13;j++){const t=j/13,p=at(t);for(const s of [-1,1])fern.blade(p,[-D[2]*s+D[0]*.5,.1,D[0]*s+D[2]*.5],.16*Math.sin(.4+2.6*t),.025,.2,0x2c4628,0x557044,1)}}
      spots.forEach(([x,z],i)=>{const p=C.kit(x,.3,z);p.lathe(x,0,z,[[0,.01],[.13,.01],[.14,0],[.175,.22],[.2,.235],[.2,.3],[.175,.3],[.165,.26],[0,.255]],i%2?0x6b4a38:0x5e4436,{sides:20,plain:true,wobble:.02});p.lathe(x,0,z,[[.18,.262],[0,.27]],0x1c1610,{sides:12,plain:true});looked(stand(p,root,0xacb0b6,'pot-of-fern'),data);const box=add(own(new THREE.BoxGeometry(.62,.5,.62)),dims.get('clear')||dims.set('clear',own(new THREE.MeshBasicMaterial({visible:false}))).get('clear'),x,.56,z,root);mark(box,{...data})});
      C.many(own(fern.geometry()),spots.map(([x,z],i)=>[x,.27,z,i*1.7,0,0,[1,.86,1.04,.92][i],[0x9aa894,0x8a9a88,0x94a28c,0x84947e][i]]),root,'montserrat-ferns').raycast=()=>{};C.shade(spots.map(([x,z])=>[x,z,.32,.32,.85]),root,.014,SHADE)}
    function grow(){
      const {cx}=ROOM,C=craft,r=chance(1768),spot=(x,n)=>[cx+x,bankY(x,n)-.05,zEnd-n],tufts=[];for(let i=0;i<240;i++){const a=r(1.45,4.85),m=r(1.2,22),x=Math.sin(a)*m,n=Math.cos(a)*m;if(n>-.7)continue;tufts.push([...spot(x,n),r(0,6.3),0,0,r(.3,.7)*(.7+m/40),[0x4c6466,0x42585a,0x587070][i%3]])}C.many(C.tuft(),tufts,root,'montserrat-grass').raycast=()=>{};
      const leaf=C.kit();for(const s of [-1,1])leaf.grid(1,16,(u,v)=>{const w=u*.23*Math.pow(Math.sin(Math.PI*(.06+.9*v)),.6)*(1+.08*Math.sin(v*40));return [1.9*v-.25*v*v,.95*v-1.25*v*v-w*.35,s*w]},(u,v)=>{const m=.8+.3*C.noise(u*2,v*26,s);return [.055*m,.115*m,.05*m]},{skip:(i,j)=>j===5||j===9||j===12,plain:true});leaf.pole([[0,0,0],[.5,.2,0],[1,.02,0],[1.6,-.28,0]],v=>.018*(1-.8*v),{sides:4,colour:0x66743f,wobble:0});
      const stems=C.kit(cx,0,zEnd+2),crown=[];for(const [x,n,h] of [[6.6,-1.7,2.5],[7.9,-2.7,3.0],[5.9,-3.4,2.1],[9.2,-1.4,2.6],[-8.3,-1.2,2.4],[-9.6,-2.0,2.9]]){const b=bankY(x,n);stems.pole([[cx+x,b-.1,zEnd-n],[cx+x+.05,b+h*.5,zEnd-n],[cx+x+.1,b+h,zEnd-n]],v=>.12-.05*v,{sides:8,colour:0x4a5236,wobble:.1});for(let i=0;i<8;i++)crown.push([cx+x+.1,b+h-.05,zEnd-n,i*2.4+r(-.2,.2),r(.1,.8),r(-.2,.2),r(.8,1.1),[0xd0dcd8,0xb0c0b4,0x9cae9e][i%3]])}
      stand(stems,root,0x9aa49a,'stems');C.many(own(leaf.geometry()),crown,root,'montserrat-bananas').raycast=()=>{};
      const fronds=[];for(const [x,n,height,dir] of [[10.5,-5.5,6.4,.5],[13.5,-8,7.2,2.6],[-14.5,-2.6,6.8,3.6]]){const y=bankY(x,n),k=C.kit(cx+x,0,zEnd-n),list=C.palm(k,cx+x,zEnd-n,{height,lean:.9,dir});stand(k,root,0x80868e,'palm').position.y=y;for(const f of list){f[1]+=y;f[7]=0x8a9c94;fronds.push(f)}}C.many(C.frond(),fronds,root,'montserrat-fronds').raycast=()=>{};
      const bushes=[],flower=C.kit();for(let i=0;i<5;i++){const a=i*1.2566;flower.blade([0,0,0],[Math.cos(a),.45,Math.sin(a)],.11,.05,.2,0x5a1014,0x9a2a26,2)}flower.pole([[0,0,0],[.01,.09,.01]],.005,{sides:4,colour:0x9a7a30,wobble:0});const blooms=[];for(const [x,n,s] of [[4.2,-1.5,.85],[3.2,-2.0,.7],[-4.6,-1.6,.8],[-5.7,-1.9,.95],[-3.7,-2.3,.6],[5.0,-2.2,.9]]){const [X,y,Z]=spot(x,n);bushes.push([X,y,Z,r(0,6),0,0,s,[0x7c9480,0x6c8672][bushes.length%2]]);for(let i=0;i<6;i++){const a=r(0,6.3),q=s*r(.35,.62);blooms.push([X+Math.cos(a)*q,y+s*r(.4,.72),Z+Math.sin(a)*q,a,.5,0,r(.8,1.2),0xd0b8b8])}}
      C.many(C.bush(),bushes,root,'montserrat-hibiscus').raycast=()=>{};C.many(own(flower.geometry()),blooms,root,'montserrat-blooms').raycast=()=>{}}

    // The picture: the ring is seen from inside, so it is turned over; and the glow laid over the dome again, to breathe.
    const patch=(nu,nv,at)=>{const P=[],U=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [p,uv]=at(i/nu,j/nv);P.push(...p);U.push(...uv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1)}const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setIndex(I);return g};
    function paintedView(){
      const {cx}=ROOM,g=new THREE.Group(),turn=Math.PI/180;g.position.set(cx,0,zEnd);root.add(g);
      const night=own(canvasTexture((c,W,H)=>{const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#2c364e');s.addColorStop(HORIZON-.005,'#58667e');s.addColorStop(HORIZON+.005,'#2e3c50');s.addColorStop(1,'#37412e');c.fillStyle=s;c.fillRect(0,0,W,H)},16,512)),air=own(new THREE.MeshBasicMaterial({map:night,side:THREE.BackSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,R,108,1,true,Math.PI-VIEW[1]*turn,(VIEW[1]-VIEW[0])*turn)),air,0,EYE+R*(HORIZON-.5),0,g);ring.name='montserrat-view';ring.raycast=()=>{};
      const high=own(canvasTexture((c,W,H)=>{c.fillStyle='#2c364e';c.fillRect(0,0,W,H);const n=chance(29);c.fillStyle='#dfe4ea';for(let i=0;i<260;i++){c.globalAlpha=.2+n()*.6;c.fillRect(n()*W,n()*H,1.2,1.2)}},1024,256)),dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:high,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+R*HORIZON-.4,0,g);dome.raycast=()=>{};
      const [a,b,t,f]=GLOW,q=R-.12;glow=add(patch(16,1,(u,v)=>{const d=(a+(b-a)*u)*turn;return [[Math.sin(d)*q,EYE+(HORIZON-(t+(f-t)*v)/896)*q,-Math.cos(d)*q],[u,1-v]]}),own(new THREE.MeshBasicMaterial({color:VIEW_DIM,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,fog:false})),0,0,0,g);glow.name='montserrat-glow';glow.visible=false;glow.raycast=()=>{};
      const load=(file,then)=>{try{new THREE.TextureLoader().load(pictures+file,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;own(texture);then(texture)})}catch(e){}};
      load('montserrat-view.jpg',x=>{x.wrapS=THREE.RepeatWrapping;x.repeat.x=-1;air.map=x;air.needsUpdate=true});load('montserrat-glow.jpg',x=>{if(!glow)return;glow.material.map=x;glow.material.needsUpdate=true;glow.visible=true})}
    function sculpted(kind,group){const f=figure?.(kind,group);if(f)alive.push(own(f))}
    function finish(){const {cx,cz}=ROOM;light(cx+.4,cz+.1);placeVisitorsBook?.({parent:root,x:cx-3.3,z:cz+2.4,mark,own,wood:std({color:0x3a271b,roughness:.8})});scene.add(root)}

    // ---------- walking ----------
    function contains(x,z){return x>x0&&x<x1&&z>z0&&z<zEnd}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(x-r<x0+.45||x+r>x1-.45||z-r<z0+.45||z+r>zEnd-.35)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx-.6,ROOM.cz+1.9,Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('Montserrat, at night: a timber house in the north of the island, a verandah, and to the south the Soufrière Hills, their dome glowing. The table is laid for St Patrick’s Day. The bottle you came through is on it, to take you back.',13);
      analytics?.track('Room Explored',{room:'montserrat'})}
    function leave(){const p=bottles?.standBefore?.('montserrat')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function whoop(){tone?.(185,0,.22,.05,'flute');tone?.(246,.16,.34,.05,'flute')}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('montserrat-'))return false;
      if(data.type==='montserrat-exit'){leave();return true}
      if(data.type==='montserrat-ferns'){
        if(frog?.found){showNotice(`${CARDS.frog[0]}: ${CARDS.frog[1]}`,12);return true}
        if(!frog)return true;frog.found=true;frog.g.visible=true;try{storage?.setItem(FOUND_KEY,'1')}catch(e){}whoop();
        showNotice(`Something heavy shifts in the shadow of the last pot, and whoops. It is a frog, brown and as big as a small rabbit: a mountain chicken. ${CARDS.frog[1]}`,16);analytics?.track('Secret Found',{room:'montserrat',secret:'mountain-chicken'});return true}
      if(data.type==='montserrat-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'MONTSERRAT',title:data.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${data.title}: ${data.author}`,12);return true}
      if(data.type==='montserrat-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)buildRoom();while(pending.length)pending.shift()();lastNeeded=time}
    // While the reader is only at the bottles' shelf the house is made a piece a frame; looking in finishes it at once.
    function byPieces(){if(root&&!pending.length)return false;if(window.libraryMayBuild?.()!==false){if(!root)buildRoom();else pending.shift()()}lastNeeded=time;return true}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;frog=null;glow=null;flame=null;craft=null;pending.length=0;alive.length=0;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('montserrat')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(!inside&&near&&byPieces())return;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!inside||!root)return;
      if(glow)glow.material.opacity=(craft?.5:.3)+(craft?.22:.1)*Math.sin(t*.7)+.04*Math.sin(t*2.3);
      if(flame){const s=1+.15*Math.sin(t*11)+.08*Math.sin(t*23);flame.scale.set(1,s,1)}
      for(const f of alive)f.tick(t,dt);
      // Now and then, until it is found, the frog calls from the ferns.
      if(frog&&!frog.found&&t>nextWhoop){nextWhoop=t+40+Math.random()*30;whoop()}}
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,room:ROOM,verandah:VERANDAH,groups:GROUPS,own:OWN,equiano:EQUIANO,manumission:MANUMISSION,cards:CARDS,pictures:PICTURES,
      get built(){return !!root&&!pending.length},get books(){return books.slice()},get found(){return !!frog?.found||wasFound()},zoneAt:(x,z)=>contains(x,z)?'montserrat':null};
  };
})();
