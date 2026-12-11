// Tahiti: Matavai Bay at sunset, on the north coast of the island, reached through the eighth ship in a bottle on the Long
// Corridor's shelf (ships-in-bottles.js, handed `bottles`; the second on its lower tier). A fare, a house in the island's
// way, posts and plaited walls under a roof of thatch, stands at the head of the black sand and holds the books: the
// island's own traditions on the west wall, the ships that anchored in the bay and the French books on the north, and the
// writers and painters who came after on the east. Outside are a breadfruit tree, palms, an outrigger canoe drawn up on the
// sand, tiare bushes by the door, a driftwood bench, and on the west of the beach, where Cook's people built Fort Venus, a
// telescope on its stand, pointed at the low sun. All round, painted inside a ring, the bay and its reef, Moorea on the
// horizon with the sun going down behind it, a ship at anchor, and the mountains of the island behind. Two lights: the sun,
// and the lamp on the table.
//
// The cards keep to what is attested: the Dolphin in June 1767, Bougainville in April 1768, Cook from 13 April 1769 and
// the transit of Venus on 3 June, Tupaia, the Bounty from 26 October 1788 and her breadfruit, the Duff in March 1797, the
// French protectorate of 1842 and the colony of 1880. Every quotation (`QUOTES`) is checked against the library's own texts
// by a test: Cook's journal of the first voyage, and Bligh's Voyage to the South Sea.
//
// The secret is the telescope. Look through it: the sun, and Venus crossing it, a small black disc, as Cook, Green and
// Solander watched her from this beach. Then Bougainville's Voyage, in English (shelf `tahiti-venus`), is on the little
// table beside it, found for good (athenaeum-tahiti-venus; ?venus): he had called the island New Cythera, after the island
// of Venus, the year before.
(function(){
  'use strict';

  // The library's own books: Cook's journal of the first voyage, Bligh's Voyage to the South Sea and his Narrative of the
  // Mutiny; O'Brien's Mystic Isles.
  const OWN={ancient:[],ships:[8106,15411,20337],writers:[11400],francais:[]};
  const GROUPS=[
    {key:'ancient',name:'TAHITI OF OLD',sub:'The island’s traditions, as they were written down',wall:'west',max:4,ids:OWN.ancient},
    {key:'ships',name:'THE SHIPS IN THE BAY',sub:'The voyages that anchored here',wall:'north',side:-1,max:5,ids:OWN.ships},
    {key:'writers',name:'THE WRITERS AND PAINTERS',sub:'Who came after, and what they made of it',wall:'east',max:10,ids:OWN.writers},
    {key:'francais',name:'EN FRANÇAIS',sub:'Bougainville, Loti, Gauguin, Segalen',wall:'north',side:1,max:4,ids:OWN.francais}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    royal:'Royal Bay, called by the Natives Matavie',
    mountain:'a Prodigious high Mountain in the middle of the Island',
    venus:'Point Venus, so called from the Observation being made there, is the Northern extremity of the Island',
    favourable:'This day proved as favourable to our purpose as we could wish.',
    clear:'Not a Cloud was to be seen the whole day, and the Air was perfectly Clear',
    dusky:'We very distinctly saw an Atmosphere or Dusky shade round the body of the planet',
    differ:'we differ’d from one another in Observing the times of the Contact much more than could be expected',
    tupia:'We found him to be a very intelligent person, and to know more of the Geography of the Islands situated in these Seas',
    canoes:'As we drew near a great number of canoes came off to us.',
    tyos:'Their first enquiries were if we were tyos, which signifies friends',
    plants:'Today all the plants were on board, being in 774 pots, 39 tubs, and 24 boxes.',
    breadfruit:'The number of breadfruit plants were 1015'
  };
  const SOURCES={royal:8106,mountain:8106,venus:8106,favourable:8106,clear:8106,dusky:8106,differ:8106,tupia:8106,canoes:15411,tyos:15411,plants:15411,breadfruit:15411};
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['Matavai Bay','On the north coast of Tahiti, the largest of the Society Islands, in the South Pacific. Tahiti has been French since the nineteenth century, a protectorate from 1842 and a colony from 1880, and is now part of French Polynesia.'],
    fare:['The fare','A house in the island’s way: posts of wood, walls of plaited leaves and a roof of thatch, open to the evening. The library has put its shelves in it.'],
    bay:['Matavai Bay',`The bay where the Dolphin anchored in June 1767, and after her the Endeavour, the Bounty and the Duff. Cook called it ${q('royal')}; it may be known, he wrote, by ${q('mountain')}.`],
    dolphin:['The Dolphin, 1767','Samuel Wallis’s Dolphin was the first European ship to anchor at Tahiti, here in Matavai Bay, in June 1767, and there was fighting before there was trade. The next spring the French under Bougainville anchored on the east coast of the island for nine days.'],
    cook:['The Endeavour, 1769',`James Cook anchored here on 13 April 1769 and stayed three months, sent by the Royal Society to watch Venus cross the face of the sun. ${q('venus')}.`],
    bounty:['The Bounty, 1788',`William Bligh came for breadfruit, to carry to the West Indies, and anchored here on 26 October 1788. ${q('canoes')} ${q('tyos')}. The Bounty sailed early in April 1789 with more than a thousand breadfruit plants, and the mutiny came a little over three weeks later.`],
    duff:['The Duff, 1797','The London Missionary Society’s ship Duff put her missionaries ashore here in March 1797, the first to stay on the island. It was years before they made a convert.'],
    tupaia:['Tupaia',`A priest and navigator from Raiatea who sailed from here with Cook in 1769. ${q('tupia')}, Cook wrote. He drew a chart of the islands he knew for the Endeavour’s people, and died at Batavia in 1770.`],
    transit:['3 June 1769',`${q('favourable')} ${q('clear')}, Cook wrote. ${q('dusky')}, and so ${q('differ')}. Observers all over the world watched the same transit, to find the distance of the sun.`],
    telescope:['A telescope on its stand','On the beach where Cook’s people built their fort and observatory in 1769, which is why the point is called Point Venus. It is pointed at the low sun.'],
    breadfruit:['A breadfruit tree',`The tree the Bounty came for, to feed the enslaved people of the West Indies. ${q('plants')} ${q('breadfruit')}.`],
    canoe:['An outrigger canoe','A va’a, a canoe with an outrigger, drawn up on the black sand. The people of these islands sailed between them, and far beyond them, by the stars, the swells and the birds, long before any European ship came.'],
    tiare:['Tiare','Tiare Tahiti, the island’s white gardenia, worn behind the ear. Rupert Brooke, who stayed on the island in 1914, wrote a poem of that name; it is in his Collected Poems on the east wall.'],
    palm:['Coconut palms','The palms along the shore of the bay, as every ship’s journal drew them.'],
    bench:['A bench','A log of driftwood on the black sand, facing the bay.'],
    stool:['A wooden stool','In the shade of the fare, by the lamp. Sit and read one of the island’s books.'],
    shelf_ancient:['Tahiti of old','The island’s own traditions, its gods, chants and genealogies, as they were written down: by Teuira Henry, born on the island, from her grandfather’s papers, and by William Ellis of the mission, who wanted them changed.'],
    shelf_ships:['The ships in the bay','The journals of the voyages that anchored in Matavai Bay: Cook’s and Banks’s of the Endeavour, Bligh’s of the Bounty, and the Duff’s, which brought the mission.'],
    shelf_writers:['The writers and painters','Who came after, and what they made of the island: Melville, Loti, La Farge, Jack London, Rupert Brooke, and others who came to see for themselves.'],
    shelf_francais:['En français','The French books: Bougainville’s voyage, Loti’s novel, Gauguin’s Noa Noa and Segalen’s Les Immémoriaux, in their own language.'],
    secret:['Venus on the sun','Through the glass, the low sun, and on it a small black disc going slowly across: Venus, as Cook, Green and Solander watched her from this beach. When you look up, a book is on the little table by the telescope: the Voyage of Bougainville, who came the year before and called the island New Cythera, after the island of Venus.']
  };
  const PICTURES={
    hodges:{file:'tahiti-hodges',title:'A View of Point Venus and Matavai Bay, looking east',credit:'William Hodges, 1773. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:.66,card:'hodges',text:'William Hodges painted this view in August 1773, when he came to Tahiti with Cook on his second voyage: the point where the fort and observatory had stood, and the bay where the ships anchored.'},
    fleet:{file:'tahiti-fleet',title:'Review of the War Galleys at Tahiti',credit:'William Hodges, 1776. Royal Museums Greenwich. Public domain, from Wikimedia Commons.',ratio:.51,card:'fleet',text:'The war canoes of Tahiti gathered at Pare, as Cook and his people saw them in April 1774, on the second voyage. Hodges painted it in London in 1776.'},
    tupaia:{file:'tahiti-tupaia',title:'Tupaia’s chart of the islands',credit:'Drawn for Cook’s people with Tupaia, 1769. British Library. Public domain, from Wikimedia Commons.',ratio:.67,card:'tupaia',text:'The islands Tupaia knew, set down with him for Cook’s people in 1769, with Tahiti near the middle and dozens of islands round it, some of them many days’ sailing away. This copy is among Cook’s papers in the British Library.'},
    pandanus:{file:'tahiti-pandanus',title:'I raro te oviri (Under the Pandanus)',credit:'Paul Gauguin, 1891. Public domain, from Wikimedia Commons (where the file is wrongly named).',ratio:.77,card:'gauguin',text:'Paul Gauguin came to Tahiti in June 1891 and painted this in his first year there: two women under a pandanus by the shore, its title written in Tahitian at the foot.'},
    iaorana:{file:'tahiti-ia-orana',title:'Ia Orana Maria (Hail Mary)',credit:'Paul Gauguin, 1891. The Metropolitan Museum of Art. Public domain, from Wikimedia Commons.',ratio:1.27,card:'gauguin',text:'Gauguin’s Annunciation, set on Tahiti in his first year there: a Tahitian Mary with the child on her shoulder, an angel half hidden in the flowers, and the greeting in Tahitian. His own account of those years, Noa Noa, is on the shelf of French books.'}
  };
  const FOUND_KEY='athenaeum-tahiti-venus',TRANSIT=10;

  window.createTahitiIsland=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,storage=null,search='',pictures='assets/pictures/'}=options;
    // The fare (open to the south) and the beach south of it, down to the water.
    const ROOM={cx:2600,cz:2700,w:9,d:4.5,h:3.0},SHORE=11,BEACH=9;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zs=z1+SHORE;
    const KEEP=25,R=26,EYE=1.72,HORIZON=.6,PANO=26;
    const TABLE={x:ROOM.cx,z:ROOM.cz+.5},TELESCOPE={x:ROOM.cx-5.2,z:z1+3.4},BREADFRUIT={x:ROOM.cx+6.2,z:z1+2.8},BENCH={x:ROOM.cx-1.2,z:z1+5.8},CANOE={x:ROOM.cx+3.4,z:z1+7.2};
    // Where the sun stands: low in the west-south-west over Moorea, as seen from the beach (an azimuth from the south
    // towards the west, and a height above the horizon), on the painted ring.
    const SUN={az:1.12,up:1.6,r:24};
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](venus|transit|point-venus)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,lamp=null,sunDisc=null,venus=null,transitAt=-1e9,campTable=null,venusBook=null;
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'tahiti-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#ecdfc2';c.fillRect(0,0,W,H);c.strokeStyle='#6a4a26';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#2a1c10';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      return add(own(new THREE.PlaneGeometry(w,h)),std({map,emissive:0x2a2218,emissiveIntensity:.25,roughness:.9}),x,y,z,parent)}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:(arrivals.venus||[]).map(id=>findBook(id)).filter(Boolean)}}

    // ---------- the bottle on the corridor's shelf: a ship under sail for a high green island inside its reef ----------
    bottles?.add({key:'tahiti',title:'Tahiti',label:'TAHITI',author:'A ship under sail for a high green island inside its reef, its peaks in cloud, as the Dolphin, the Endeavour and the Bounty sailed for Matavai Bay.',
      island:[[.07,.045,.06],[.1,.05,.085],[.135,.035,.045]],land:0x2f6a34,enter});

    // ---------- the fare and the beach ----------
    function build(){
      root=new THREE.Group();root.name='tahiti';const {cx,cz,w,d,h}=ROOM;
      let k=17;const r=()=>(k=(k*9301+49297)%233280)/233280;
      // Plaited leaves for the walls, and a finer plait for the mats on the floor.
      const plait=(base,dark,scale)=>{const t=own(canvasTexture((c,W,H)=>{c.fillStyle=base;c.fillRect(0,0,W,H);const s=W/scale;
        for(let y=0;y<scale;y++)for(let x=0;x<scale;x++){c.fillStyle=(x+y)%2?dark:base;c.fillRect(x*s+1,y*s+1,s-2,s-2);c.fillStyle='rgba(255,240,200,.12)';c.fillRect(x*s+1,y*s+1,s-2,2)}},256,256));t.wrapS=t.wrapT=THREE.RepeatWrapping;return t};
      const wallTex=plait('#a08a5c','#8a744a',16);wallTex.repeat?.set?.(3,1);
      const matTex=plait('#c8b07a','#b49a64',24);matTex.repeat?.set?.(3,2);
      const sandTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#3a3634';c.fillRect(0,0,W,H);for(let i=0;i<2600;i++){const v=40+r()*55;c.fillStyle=`rgb(${v},${v-3},${v-6})`;c.fillRect(r()*W,r()*H,2,2)}},256,256));
      sandTex.wrapS=sandTex.wrapT=THREE.RepeatWrapping;sandTex.repeat?.set?.(6,6);
      const walls=std({color:0xd8c8a0,map:wallTex,roughness:.95}),timber=std({color:0x6a4e34,roughness:.85}),sand=std({color:0x8a8480,map:sandTex,roughness:1}),
        thatch=std({color:0x9a8656,roughness:1}),mat=std({color:0xe0d0a8,map:matTex,roughness:.95}),wood=MAT.darkWood||std({color:0x3a2416,roughness:.7});
      // The ground: black sand from the fare to the water, and the bay beyond.
      box(w+18,.3,d+SHORE+2,sand,cx,-.15,cz+SHORE/2-1,root);
      const sea=add(own(new THREE.PlaneGeometry(64,30)),std({color:0x1e4a60,roughness:.25,metalness:.1,emissive:0x2a1a18,emissiveIntensity:.35}),cx,-.25,zs+15,root);sea.rotation.x=-Math.PI/2;
      // A line of foam where the water meets the sand.
      const foam=add(own(new THREE.PlaneGeometry(w+18,.5)),std({color:0xe8e4da,roughness:.6,transparent:true,opacity:.55}),cx,.005,z1+BEACH+.7,root);foam.rotation.x=-Math.PI/2;
      // The fare: three plaited walls on posts, open to the south, under a thatched roof with its ridge east and west.
      const T=.1;
      box(w+T,h,T,walls,cx,h/2,z0,root);box(T,h,d,walls,x0,h/2,cz,root);box(T,h,d,walls,x1,h/2,cz,root);
      for(const px of [x0,cx-1.6,cx+1.6,x1])box(.2,h+.1,.2,timber,px,(h+.1)/2,z1,root);for(const px of [x0,x1])box(.2,h+.1,.2,timber,px,(h+.1)/2,z0,root);
      box(w+.3,.16,.2,timber,cx,h+.05,z1,root);box(w+.3,.16,.2,timber,cx,h+.05,z0,root);
      const half=d/2+.7,rise=1.3,slope=Math.hypot(half,rise),pitch=Math.atan2(rise,half);
      for(const side of [-1,1]){const s=box(w+1.4,.22,slope,thatch,cx,h+.15+rise/2,cz+side*half/2,root);s.rotation.x=side*pitch}
      box(w+1.5,.2,.3,std({color:0x7a6640,roughness:1}),cx,h+.2+rise,cz,root);
      // Gable ends, plaited, closing the triangles under the roof.
      const gable=own(new THREE.BufferGeometry());const gv=new Float32Array([-d/2,0,0, d/2,0,0, 0,rise,0]);gable.setAttribute?.('position',new THREE.BufferAttribute(gv,3));gable.computeVertexNormals?.();
      for(const gx of [x0,x1]){const gm=add(gable,std({color:0x8a744a,roughness:1,side:THREE.DoubleSide}),gx,h,cz,root);gm.rotation.y=Math.PI/2}
      box(w-.1,.03,d-.1,mat,cx,.015,cz,root);
      mark(sign(root,'MATAVAI BAY','Tahiti, at Point Venus',2.6,.42,cx,2.72,z0+.07),card('sign'));
      // The shelves: the island's traditions on the west wall, the ships and the French books on the north either side of
      // Hodges's view, the writers and painters on the east.
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.0,1.9];
      for(const group of groups){
        if(group.wall==='north'){
          const length=group.side<0?3.2:2.9,sx=group.side<0?x0+.2+length/2:x1-.2-length/2,sz=z0+.25,n=Math.max(1,group.books.length),step=Math.min(.78,(length-.2)/n);
          group.books.forEach((book,i)=>placeBook(book,{x:sx+(i-(n-1)/2)*step,y:ROWS[0],z:sz,yaw:0},geometry,group.key));
          box(length,.05,.34,wood,sx,ROWS[0]-.46,sz-.02,root);block(sx,sz,length+.1,.7);
          mark(sign(root,group.name,group.sub,2.2,.36,sx,ROWS[0]+.68,z0+.07),card(`shelf_${group.key}`));continue}
        const length=d-.6,c=cz;
        const per=group.books.length>5?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(.82,(length-.3)/Math.max(1,per));
        const side=group.wall==='west'?1:-1,sx=group.wall==='west'?x0+.25:x1-.25,yaw=side*Math.PI/2;
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{x:sx,y:ROWS[row],z:c+side*offset,yaw},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1);for(const y of rows)box(.34,.05,length,wood,sx-side*.02,y-.46,c,root);block(sx,c,.7,length+.2);
        const label=sign(root,group.name,group.sub,2.2,.36,group.wall==='west'?x0+.07:x1-.07,rows.at(-1)+.66,c);label.rotation.y=yaw;mark(label,card(`shelf_${group.key}`));
      }
      hang('hodges',cx,1.95,z0+.07,0,1.9);hang('fleet',x1-1.65,2.48,z0+.07,0,1.1);hang('tupaia',x0+.07,2.42,cz-.95,Math.PI/2,.9);hang('iaorana',x0+.07,2.42,cz+.85,Math.PI/2,.66);hang('pandanus',x0+1.65,2.48,z0+.07,0,.8);
      buildTable(wood);buildShore(timber,wood);buildView();
      // The low sun in the west, and the lamp in the fare.
      const sun=new THREE.DirectionalLight(0xffb880,1.15);sun.position.set(cx-28,6,cz+16);sun.target.position.set(cx,0,cz+4);root.add(sun);root.add(sun.target);
      lamp=new THREE.PointLight(0xffd090,.9,10,2);lamp.position.set(TABLE.x+.6,1.3,TABLE.z-.2);root.add(lamp);
      if(wasFound())leaveBook();
      placeVisitorsBook?.({parent:root,x:x0+1.2,z:z1-.6,mark,own});
      scene.add(root);
    }
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,tahiti:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'tahiti-picture',picture:key,title:p.title,author:p.text,action:'LOOK CLOSELY'};
      const frame=mark(box(width+.08,height+.08,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.08)/(height+.08)}})}catch(e){}
      return g}
    // The table with the lamp and the bottle home, and a stool beside it.
    function buildTable(wood){
      const {x,z}=TABLE,g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      box(1.6,.05,.7,wood,0,.74,0,g);for(const [lx,lz] of [[-.72,-.28],[.72,-.28],[-.72,.28],[.72,.28]])box(.06,.73,.06,wood,lx,.365,lz,g);
      // A lamp of the kind the ships brought, with a glass chimney.
      add(own(new THREE.CylinderGeometry(.08,.1,.1,12)),std({color:0x8a6a3a,metalness:.5,roughness:.4}),.6,.82,-.2,g);
      add(own(new THREE.CylinderGeometry(.045,.06,.2,10,1,true)),std({color:0xfff0c8,emissive:0xffb050,emissiveIntensity:1.4,transparent:true,opacity:.8}),.6,.97,-.2,g);
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'tahiti-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.32,.86,.12);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plateTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plateTex,roughness:.5,metalness:.3}),0,-.1,.065,b);
      for(const part of [body,neck,hull,label])mark(part,exit);
      block(x,z,1.7,.72);
      // A stool carved from one piece of wood, a seat.
      const stool=new THREE.Group();stool.position.set(x-1.55,0,z+.2);stool.rotation.y=-Math.PI/2;root.add(stool);
      const top=box(.62,.08,.36,std({color:0x5a3a22,roughness:.6}),0,.4,0,stool),parts=[top];for(const lx of [-.24,.24])parts.push(box(.08,.36,.3,std({color:0x5a3a22,roughness:.6}),lx,.18,0,stool));
      block(x-1.55,z+.2,.42,.66);registerSeat?.(parts,stool,new THREE.Vector3(0,1.1,0),-Math.PI/2,{title:CARDS.stool[0],author:CARDS.stool[1],bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part);
    }
    // The beach: the telescope and its little table, a breadfruit tree, palms, the canoe, tiare by the door, the bench.
    function buildShore(timber,wood){
      const {cx}=ROOM;
      // The telescope on a three-legged stand, its tube to the sun; a camp table beside it.
      const t=new THREE.Group();t.position.set(TELESCOPE.x,0,TELESCOPE.z);root.add(t);
      const brass=std({color:0xb08d3a,metalness:.7,roughness:.35}),tdata={type:'tahiti-telescope',title:CARDS.telescope[0],author:CARDS.telescope[1],action:'LOOK THROUGH'};
      for(let i=0;i<3;i++){const a=i*Math.PI*2/3,leg=box(.04,1.3,.04,timber,Math.sin(a)*.25,.62,Math.cos(a)*.25,t);leg.rotation.set(Math.cos(a)*.2,0,-Math.sin(a)*.2);mark(leg,tdata)}
      const head=new THREE.Group();head.position.set(0,1.3,0);t.add(head);
      const dir=sunDirection(),yaw=Math.atan2(dir.x,dir.z),tilt=Math.atan2(SUN.up+EYE-1.3,SUN.r);head.rotation.order='YXZ';head.rotation.y=yaw;head.rotation.x=-tilt;
      const tube=add(own(new THREE.CylinderGeometry(.05,.065,1.2,14)),brass,0,0,.2,head);tube.rotation.x=Math.PI/2;mark(tube,tdata);
      const eyepiece=add(own(new THREE.CylinderGeometry(.025,.025,.14,10)),brass,0,0,-.45,head);eyepiece.rotation.x=Math.PI/2;mark(eyepiece,tdata);
      block(TELESCOPE.x,TELESCOPE.z,.7,.7);
      campTable=new THREE.Group();campTable.position.set(TELESCOPE.x+.95,0,TELESCOPE.z+.15);root.add(campTable);
      box(.62,.04,.46,wood,0,.72,0,campTable);for(const [lx,lz] of [[-.26,-.18],[.26,-.18],[-.26,.18],[.26,.18]])box(.035,.71,.035,wood,lx,.355,lz,campTable);
      const plate=add(own(new THREE.PlaneGeometry(.36,.22)),std({color:0xb08d3a,metalness:.6,roughness:.4}),0,.6,.235,campTable);mark(plate,card('transit'));
      block(TELESCOPE.x+.95,TELESCOPE.z+.15,.68,.52);
      // The breadfruit tree: a stout trunk, a broad crown of deep-cut leaves (clumps), and its round green fruit.
      const bf=new THREE.Group();bf.position.set(BREADFRUIT.x,0,BREADFRUIT.z);root.add(bf);const bdata=card('breadfruit');
      mark(add(own(new THREE.CylinderGeometry(.22,.32,3.2,10)),std({color:0x6a5a48,roughness:.9}),0,1.6,0,bf),bdata);
      const leaf=std({color:0x2a5a2c,roughness:.8});
      for(const [ox,oy,oz,s] of [[0,3.9,0,1.5],[1.0,3.4,.4,1.0],[-1.0,3.5,-.3,1.05],[.3,3.3,-1.0,.95],[-.3,3.2,1.0,.95],[0,4.5,.2,.9]]){const cl=add(own(new THREE.IcosahedronGeometry(1,1)),leaf,ox,oy,oz,bf);cl.scale.set(s,s*.7,s);mark(cl,bdata)}
      const fruit=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.13,8,6)),std({color:0x8aa84a,roughness:.7}),9),m=new THREE.Matrix4();
      [[.6,2.9,.5],[-.7,3.0,.3],[.2,2.8,-.8],[-.3,2.75,.9],[1.1,3.0,-.2],[-1.1,3.1,-.6],[.8,3.1,.9],[-.6,3.3,-1.0],[.1,3.05,1.1]].forEach(([fx,fy,fz],i)=>{m.makeTranslation(fx,fy,fz);fruit.setMatrixAt(i,m)});
      fruit.instanceMatrix.needsUpdate=true;bf.add(fruit);ours.push(fruit);
      block(BREADFRUIT.x,BREADFRUIT.z,.75,.75);
      // Coconut palms along the shore: their trunks and fronds as two InstancedMeshes, and a clear pane to pick them by.
      const PALMS=[[cx-7.6,z1+1.2,0],[cx+8.2,z1+6.0,1.4],[cx-7.0,z1+7.8,2.3],[cx+6.6,z1+8.4,.7],[cx-3.0,z1+8.6,3.6]];
      const SEG=7,trunks=new THREE.InstancedMesh(own(new THREE.CylinderGeometry(.14,.17,.75,8)),std({color:0x7a6a56,roughness:.95}),PALMS.length*SEG),
        fronds=new THREE.InstancedMesh(own(new THREE.BoxGeometry(.32,.03,2.4)),std({color:0x3a6a2c,roughness:.85,side:THREE.DoubleSide}),PALMS.length*8);
      const qn=new THREE.Quaternion(),e=new THREE.Euler(),s3=new THREE.Vector3(),p3=new THREE.Vector3();let nt=0,nf=0;
      for(const [px,pz,lean] of PALMS){const lx=Math.sin(lean)*.12,lz=Math.cos(lean)*.12;
        for(let i=0;i<SEG;i++){const bend=i*i*.012;p3.set(px+lx*i+Math.sin(lean)*bend,.38+i*.72,pz+lz*i+Math.cos(lean)*bend);e.set(lz*.6,0,-lx*.6);qn.setFromEuler(e);s3.set(1-i*.04,1,1-i*.04);m.compose(p3,qn,s3);trunks.setMatrixAt(nt++,m)}
        const topX=px+lx*SEG+Math.sin(lean)*SEG*SEG*.012,topZ=pz+lz*SEG+Math.cos(lean)*SEG*SEG*.012,topY=.38+SEG*.72;
        for(let f=0;f<8;f++){const a=f*Math.PI/4+lean;e.set(.55,a,0,'YXZ');qn.setFromEuler(e);p3.set(topX+Math.sin(a)*1.0,topY-.25,topZ+Math.cos(a)*1.0);s3.set(1,1,1);m.compose(p3,qn,s3);fronds.setMatrixAt(nf++,m)}
        block(px,pz,.45,.45);
        const pick=add(own(new THREE.BoxGeometry(.5,3,.5)),own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})),px,1.5,pz,root);mark(pick,card('palm'))}
      trunks.instanceMatrix.needsUpdate=true;fronds.instanceMatrix.needsUpdate=true;root.add(trunks);root.add(fronds);ours.push(trunks,fronds);
      // The canoe, drawn up along the shore: hull, outrigger float and its two booms, and a paddle across them.
      const c=new THREE.Group();c.position.set(CANOE.x,0,CANOE.z);c.rotation.y=Math.PI/2-.12;root.add(c);const cdata=card('canoe'),hullMat=std({color:0x5a3e26,roughness:.7});
      const hull=add(own(new THREE.CylinderGeometry(.3,.3,4.2,12,1,false,0,Math.PI)),hullMat,0,.3,0,c);hull.rotation.set(Math.PI/2,0,Math.PI/2);hull.scale.set(1,1,.9);mark(hull,cdata);
      for(const end of [-1,1]){const tip=add(own(new THREE.ConeGeometry(.22,.5,8)),hullMat,0,.32,end*2.3,c);tip.rotation.x=end*Math.PI/2;mark(tip,cdata)}
      const float=box(.14,.14,2.6,hullMat,1.25,.12,0,c);mark(float,cdata);for(const bz of [-.8,.8])mark(box(1.4,.06,.08,timber,.65,.42,bz,c),cdata);
      const paddle=box(.08,.03,1.5,wood,-.05,.46,.2,c);paddle.rotation.y=.3;
      block(CANOE.x+.2,CANOE.z,4.6,2.0);
      // Tiare bushes either side of the fare's front, with their white flowers (one InstancedMesh).
      const bush=std({color:0x2e5a30,roughness:.9}),flowers=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.05,6,4)),std({color:0xfaf6ea,emissive:0x302c24,emissiveIntensity:.4,roughness:.6}),24);let nfl=0;
      for(const bx of [x0-.6,x1+.6]){const g=new THREE.Group();g.position.set(bx,0,z1+.55);root.add(g);const bb=add(own(new THREE.IcosahedronGeometry(.5,1)),bush,0,.45,0,g);bb.scale.set(1,.85,1);mark(bb,card('tiare'));
        for(let i=0;i<12;i++){const a=i*2.4,hgt=.35+(i%4)*.14;m.makeTranslation(bx+Math.sin(a)*.46,hgt,z1+.55+Math.cos(a)*.46);flowers.setMatrixAt(nfl++,m)}block(bx,z1+.55,.9,.9)}
      flowers.instanceMatrix.needsUpdate=true;root.add(flowers);ours.push(flowers);
      // The bench, a driftwood log facing the bay.
      const bench=new THREE.Group();bench.position.set(BENCH.x,0,BENCH.z);bench.rotation.y=Math.PI;root.add(bench);
      const log=add(own(new THREE.CylinderGeometry(.22,.24,2.0,10)),std({color:0x9a8c78,roughness:.95}),0,.24,0,bench);log.rotation.z=Math.PI/2;const bparts=[log];
      block(BENCH.x,BENCH.z,2.1,.5);registerSeat?.(bparts,bench,new THREE.Vector3(0,1.05,0),Math.PI,{title:CARDS.bench[0],author:CARDS.bench[1],bookIds:books.map(b=>b.userData.book.id)});for(const part of bparts)ours.push(part);
      // Brass plates on the front posts: the bay, the Dolphin, the Endeavour, Tupaia, the Bounty, the Duff.
      const brassPlate=(key,x,y,z,yaw)=>{const p=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x,y,z,root);p.rotation.y=yaw;mark(p,card(key))};
      brassPlate('bay',x0+.11,1.5,z1-.25,Math.PI/2);brassPlate('dolphin',cx-1.6,1.62,z1+.11,0);brassPlate('cook',cx-1.6,1.28,z1+.11,0);
      brassPlate('tupaia',cx+1.6,1.62,z1+.11,0);brassPlate('bounty',cx+1.6,1.28,z1+.11,0);brassPlate('duff',x1-.11,1.5,z1-.25,-Math.PI/2);
      const fp=add(own(new THREE.PlaneGeometry(.5,.2)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x0-.11,1.5,z1-1.2,root);fp.rotation.y=-Math.PI/2;mark(fp,card('fare'));
    }
    // The direction of the sun from the middle of the beach, as a unit vector (west is −x, the sea is +z).
    function sunDirection(){return {x:-Math.sin(SUN.az),z:Math.cos(SUN.az)}}
    // The view: the bay and its reef, Moorea on the horizon in the west with the sun going down behind it, a ship at
    // anchor, canoes; the mountains of the island behind, north.
    function buildView(){
      const {cx}=ROOM,center={x:cx,z:z1+4};
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored. North at 0 and W, east at W/4, south at W/2, west at 3W/4.
        let k=43;const r=()=>(k=(k*9301+49297)%233280)/233280,hz=H*HORIZON,sx=W*(.5+SUN.az/(Math.PI*2));
        const sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#2e3a6e');sky.addColorStop(.5,'#b87a86');sky.addColorStop(1,'#f6a86a');c.fillStyle=sky;c.fillRect(0,0,W,H);
        const glow=c.createRadialGradient(sx,hz-H*.04,4,sx,hz-H*.04,W*.16);glow.addColorStop(0,'rgba(255,214,150,.95)');glow.addColorStop(1,'rgba(255,160,110,0)');c.fillStyle=glow;c.fillRect(0,0,W,hz);
        // Clouds, lit from below.
        for(let i=0;i<14;i++){const x=W*(.3+r()*.6),y=hz-H*(.12+r()*.25);c.fillStyle=`rgba(${230+r()*25|0},${150+r()*40|0},${130+r()*30|0},.35)`;c.beginPath();c.ellipse(x,y,W*(.02+r()*.04),H*.008,0,0,Math.PI*2);c.fill()}
        // The sea from east through south to west, with the sun's path on it.
        const sea=c.createLinearGradient(0,hz,0,H);sea.addColorStop(0,'#6a6a8a');sea.addColorStop(1,'#1e3e56');c.fillStyle=sea;c.fillRect(W*.14,hz,W*.72,H-hz);
        c.fillStyle='rgba(255,190,120,.5)';for(let i=0;i<34;i++)c.fillRect(sx-W*.02+r()*W*.04,hz+i*H*.011,W*.008+r()*W*.02,2);
        // The reef: a line of surf across the bay.
        c.fillStyle='rgba(240,236,226,.7)';for(let x=W*.3;x<W*.64;x+=6+r()*10)c.fillRect(x,hz+H*.035+Math.sin(x/40)*H*.003,4+r()*12,2);
        // Moorea, a jagged blue-grey island on the western horizon, under the sun.
        c.fillStyle='#4a3e5a';c.beginPath();c.moveTo(sx-W*.07,hz);const peaks=[[-.06,.02],[-.045,.05],[-.035,.035],[-.02,.075],[-.01,.05],[.005,.085],[.015,.06],[.03,.07],[.045,.035],[.06,.015]];
        for(const [dx,hy] of peaks)c.lineTo(sx+W*dx,hz-H*hy);c.lineTo(sx+W*.075,hz);c.fill();
        // A ship at anchor in the bay, sails furled, and canoes with sails on the water.
        const wx=W*.47,wy=hz+H*.05;c.fillStyle='#1e1812';c.beginPath();c.moveTo(wx-36,wy);c.lineTo(wx+36,wy);c.lineTo(wx+30,wy+10);c.lineTo(wx-30,wy+10);c.fill();
        for(const mx of [-18,2,20]){c.fillRect(wx+mx,wy-50,2,50);c.fillRect(wx+mx-10,wy-36,22,2);c.fillRect(wx+mx-8,wy-24,18,2)}
        for(const [x,y] of [[.38,.07],[.56,.09],[.42,.12],[.6,.05]]){const px=W*x,py=hz+H*y;c.fillStyle='#24180e';c.fillRect(px-14,py,28,3);c.fillRect(px-10,py+6,20,2);c.beginPath();c.moveTo(px,py);c.lineTo(px+2,py-18);c.lineTo(px+12,py-2);c.fill()}
        // The island behind, north round to east and west: steep green mountains, ridges, a waterfall, palms on the shore.
        const land=(from,to,top,color,wave)=>{c.fillStyle=color;c.beginPath();c.moveTo(W*from,H);for(let t=0;t<=1.0001;t+=.005){const x=from+(to-from)*t;c.lineTo(W*x,hz-H*top*Math.min(1,Math.min(t,1-t)*4)*(.8+.2*Math.sin(t*wave))+H*.01)}c.lineTo(W*to,H);c.fill()};
        land(-.26,.26,.46,'#2a4232',31);land(.74,1.26,.46,'#2a4232',31);land(-.26,.26,.3,'#24382a',53);land(.74,1.26,.3,'#24382a',53);
        c.strokeStyle='rgba(20,34,24,.6)';c.lineWidth=3;for(let i=0;i<16;i++){const x=W*(r()<.5?r()*.22:.78+r()*.22);c.beginPath();c.moveTo(x,hz-H*(.25+r()*.15));c.lineTo(x+(r()-.5)*W*.03,hz);c.stroke()}
        c.strokeStyle='rgba(230,236,240,.7)';c.lineWidth=2;c.beginPath();c.moveTo(W*.05,hz-H*.3);c.lineTo(W*.051,hz-H*.12);c.stroke();
        const palm=(x,y,s)=>{c.strokeStyle='#14100c';c.lineWidth=3*s;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+6*s,y-24*s,x+3*s,y-44*s);c.stroke();c.lineWidth=2*s;for(let f=0;f<6;f++){const a=f/6*Math.PI*2;c.beginPath();c.moveTo(x+3*s,y-44*s);c.quadraticCurveTo(x+3*s+Math.cos(a)*16*s,y-50*s,x+3*s+Math.cos(a)*24*s,y-36*s+Math.abs(Math.sin(a))*6*s);c.stroke()}};
        for(let i=0;i<26;i++)palm(W*(r()<.5?.14+r()*.12:.74+r()*.12),hz+H*.012,.8+r()*.7);
        // The near beach: black sand.
        c.fillStyle='#262220';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,H*(.83+.03*Math.sin(x/W*Math.PI*2*7)));c.lineTo(W,H);c.fill()},4096,512));
      const g=new THREE.Group();g.position.set(center.x,0,center.z);root.add(g);
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false})),0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#1e2a5a');gr.addColorStop(1,'#2e3a6e');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:0x1e3e56,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
      // The sun itself, a disc just above Moorea, and Venus, hidden until the telescope is looked through.
      const dir=sunDirection();sunDisc=new THREE.Group();sunDisc.position.set(dir.x*SUN.r,EYE+SUN.up,dir.z*SUN.r);g.add(sunDisc);sunDisc.lookAt?.(center.x,EYE,center.z);
      const disc=add(own(new THREE.CircleGeometry(.85,32)),own(new THREE.MeshBasicMaterial({color:0xffe2a8,fog:false})),0,0,0,sunDisc);disc.raycast=()=>{};
      venus=add(own(new THREE.CircleGeometry(.08,16)),own(new THREE.MeshBasicMaterial({color:0x140c08,fog:false,transparent:true,opacity:.92})),0,0,.02,sunDisc);venus.raycast=()=>{};venus.visible=false;
    }
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||venusBook||!campTable)return;
      venusBook=placeBook(book,{x:0,y:.76,z:0,yaw:.3,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.62,.86,.12)),'secret',campTable)}

    // ---------- walking ----------
    // The fare's floor and the beach in front of it, down to the water; the fare's three walls keep the reader in.
    function contains(x,z){return x>x0-9.5&&x<x1+9.5&&z>z0&&z<zs}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42;
      if(z<z1+.15){// in the fare, or under its front beam: within its walls.
        if(x-rad<x0+.1||x+rad>x1-.1||z-rad<z0+.1)return false}
      else if(x-rad<x0-9||x+rad>x1+9||z+rad>z1+BEACH)return false;
      // Its back corners are walled: no stepping round the side walls into them from the beach.
      if(z<z1&&(x<x0||x>x1))return false;
      // The front posts.
      for(const px of [x0,ROOM.cx-1.6,ROOM.cx+1.6,x1])if(Math.abs(x-px)<.1+rad&&Math.abs(z-z1)<.1+rad)return false;
      return !blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ)}

    // ---------- doing things ----------
    function enter(){
      activate();move(ROOM.cx-.9,ROOM.cz+1.45,Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('Tahiti, at sunset: Matavai Bay on the north coast, a fare at the head of a black beach, and beyond it the reef, a ship at anchor and Moorea on the horizon with the sun going down behind it. The bottle you came through is on the table, to take you back.',14);
      analytics?.track('Room Explored',{room:'tahiti'})}
    function leave(){const p=bottles?.standBefore?.('tahiti')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function lookThrough(){
      playSample?.('pageTurn',.4,.7);transitAt=time;if(venus)venus.visible=true;
      showNotice(`Through the glass: the low sun, and on its face a small black disc, going slowly across. ${q('dusky')}, Cook wrote on 3 June 1769.`,TRANSIT)}
    function transitEnded(){
      if(venus)venus.visible=false;
      if(!wasFound()){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}leaveBook();analytics?.track('Secret Found',{room:'tahiti',secret:'venus'});showNotice(`${CARDS.secret[0]}. ${CARDS.secret[1]}`,16)}}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('tahiti-'))return false;
      if(data.type==='tahiti-exit'){leave();return true}
      if(data.type==='tahiti-telescope'){lookThrough();return true}
      if(data.type==='tahiti-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'TAHITI',title:p.title,src:`${pictures}${p.file}.jpg`,caption:p.text,credit:p.credit});else showNotice(`${p.title}: ${p.text}`,12);return true}
      if(data.type==='tahiti-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){if(!root)build();lastNeeded=time}
    function unload(){
      if(!root)return;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;lamp=null;sunDisc=null;venus=null;campTable=null;venusBook=null;transitAt=-1e9;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader stands by the bottles' shelf, so that looking in does not wait.
      time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;
      // Venus crosses the sun's face while the reader looks; when she has gone, the book is there.
      if(transitAt>-1e9){const f=(t-transitAt)/TRANSIT;if(f>=1){transitAt=-1e9;transitEnded()}else if(venus)venus.position.set(-.7+1.4*f,.25-.12*f,.02)}
      if(!inside)return;
      if(lamp)lamp.intensity=.85+.06*Math.sin(t*5.3)+.04*Math.sin(t*11.7)}
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,room:ROOM,shore:SHORE,beach:BEACH,telescope:TELESCOPE,table:TABLE,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,pictures:PICTURES,
      get built(){return !!root},get books(){return books.slice()},get found(){return wasFound()},get transiting(){return transitAt>-1e9},zoneAt:(x,z)=>contains(x,z)?'tahiti':null};
  };
})();
