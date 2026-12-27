// Norfolk Island: a room in one of the Georgian houses the convicts built at Kingston, on an evening late in autumn, and
// its verandah, reached through the fifth ship in a bottle on the Long Corridor's shelf (ships-in-bottles.js, handed
// `bottles`). The island was settled in 1788, a few weeks after the First Fleet reached Sydney; its second settlement, from
// 1825 to 1855, was a prison for the worst offenders of the colonies; and in 1856 the people of Pitcairn Island, the
// descendants of the Bounty's mutineers and the Tahitians who came with them, were brought here, and were given the
// convicts' buildings. The room has the island's books, its pictures and the bottle home; the verandah looks south over the
// lawns of Kingston and the Norfolk pines to Slaughter Bay and its reef, where the Sirius was lost in 1790, and out to
// Nepean and Phillip Islands, all painted inside a ring. Two lights: the low sun, and the lamp.
//
// The cards keep to what is attested: Cook's landfall in October 1774; Philip Gidley King's settlement of 6 March 1788;
// the wreck of the Sirius on 19 March 1790; the second settlement; the Morayshire's arrival with the Pitcairners on 8 June
// 1856, still kept as Bounty Day; the convict buildings now a World Heritage site. Every quotation (`QUOTES`) is checked
// against the library's own texts by a test: Hunter, the Sirius's captain; King's journal with his; the chaplain Johnson;
// Rosalind Young of Pitcairn; and Clarke's novel, whose chaplain lands at Kingston.
//
// Since 27 December 2026 Kingston itself is laid round the house, to be walked (norfolk-land.js); the painted view is what is seen until its
// ground has been fetched, or if it cannot be. The reef is then looked at from the beach, and the book left there.
//
// The secret is the reef. The tide goes out and comes in, and at low water the reef off Slaughter Bay lies bare; look at
// it then, and the Sirius is there, as George Raper painted her. Tench's Complete Account, in which the
// news of her loss reaches Sydney, is then on the verandah's table (shelf `norfolk-sirius`), found for good
// (athenaeum-norfolk-sirius; ?sirius).
(function(){
  'use strict';

  // The library's own books: the Pitcairners' story (Rosalind Young of Pitcairn, Barrow, Bligh), and Clarke's novel of
  // the convict system, whose last part is set at Kingston.
  const OWN={pitcairners:[69363,14424,20337],first:[3424]};
  const GROUPS=[
    {key:'pitcairners',name:'FROM PITCAIRN, 1856',sub:'The Bounty, and the people who came of it',wall:'west',max:6,ids:OWN.pitcairners},
    {key:'first',name:'THE SETTLEMENTS',sub:'1788, and the convicts',wall:'east',max:6,ids:OWN.first}
  ];
  // Their own words, from the library's texts, checked by a test (letters alone).
  const QUOTES={
    struck:'she struck upon a reef of coral rocks which lies parallel to the shore, and in a few strokes was bulged',
    masts:'I ordered the masts to be cut away',
    surf:'so continually does the surf break all round it',
    news:'we learned, that the Sirius had been wrecked on Norfolk Island',
    saved:'Happily, however, Captain Hunter, and every other person belonging to her, were saved.',
    unhappy:'and especially to the unhappy prisoners and convicts',
    arrived:'On the 8th of June, 1856, the Morayshire arrived at Norfolk Island',
    rock:'Utterly lonely and desolate, the little rock stood in the vast ocean as it slowly receded from view',
    penal:'Norfolk Island, once a penal settlement',
    pine:'the Norfolk Island pine, which rears its stately head a hundred feet above the surrounding forest',
    banishment:'A solitary rock in the tropical ocean, the island seems, indeed, a fit place of banishment.',
    wild:'The appearance of the place is very wild and beautiful'
  };
  const SOURCES={struck:15662,masts:15662,surf:15662,news:3534,saved:3534,unhappy:4052,arrived:69363,rock:69363,penal:69363,pine:3424,banishment:3424,wild:3424};
  const q=key=>`“${QUOTES[key]}”`;
  const CARDS={
    sign:['Norfolk Island','A green island of about thirty-five square kilometres in the south-western Pacific, some fourteen hundred kilometres east of Australia. About two thousand people live there, many of them descended from the Bounty’s mutineers and the Tahitians who came with them to Pitcairn, and they have a language of their own, Norf’k. It is an external territory of Australia.'],
    cook:['1774','Cook came on the island in October 1774, on his second voyage, and found it uninhabited, though Polynesian voyagers had lived there centuries before. He named it for the Duchess of Norfolk, and reported its tall pines and its flax, which the navy wanted for masts and sails.'],
    first:['6 March 1788','A few weeks after the First Fleet reached Sydney, Lieutenant Philip Gidley King landed on Norfolk Island on 6 March 1788 with a small party of free men and convicts to settle it, as the colony’s first offshoot. It never had a harbour: ships lay off, and boats went in through the surf, '+'and Hunter wrote of the island, '+`${q('surf')}. The first settlement was given up in 1814.`],
    sirius:['The Sirius',`HMS Sirius, flagship of the First Fleet, was wrecked here on 19 March 1790, landing people and stores in Sydney Bay, the bay beyond the common: ${q('struck')}, her captain, John Hunter, wrote. ${q('masts')}. All were got ashore along a rope through the surf, and stranded on the island for most of a year. In Sydney, Tench wrote, ${q('news')}. ${q('saved')}`],
    second:['The second settlement','From 1825 to 1855 Norfolk Island was a prison for convicts already convicted again in the colonies: a place of hard labour and harsh punishment, meant to be feared. Most of the stone buildings of Kingston are from these years. In Marcus Clarke’s novel, its chaplain lands here: '+`${q('banishment')} ${q('wild')}.`],
    pitcairners:['8 June 1856',`By the 1850s Pitcairn could no longer hold its people, and the British government offered them Norfolk Island, ${q('penal')}, Rosalind Young of Pitcairn wrote. The whole community, nearly two hundred people, sailed in the Morayshire. Leaving, ${q('rock')}. ${q('arrived')}. They were given the convicts’ houses at first. Some went home to Pitcairn in 1858 and 1864; most stayed. The day is still kept every year as Bounty Day.`],
    kingston:['Kingston','The settlement on the south coast: the Georgian houses of Quality Row, built by convicts for the officers, the barracks, the gaol, the commissariat store, and the pier. Since 2010 it has been a World Heritage site, one of the Australian Convict Sites.'],
    pine:['The Norfolk Island pine',`A tall, level-branched tree found growing wild nowhere else, now planted on coasts all over the world. In Clarke’s novel, ${q('pine')}.`],
    johnson:['The chaplain',`Richard Johnson, chaplain to the colony, wrote an address in 1792 to all the people of Port Jackson and Norfolk Island, ${q('unhappy')}.`],
    verandah:['The verandah','It looks south over the lawns of Kingston and its pines. Slaughter Bay lies beyond them, to the right, and the reef along its edge comes out of the sea at low water.'],
    reef:['The reef','The reef off Slaughter Bay, where the Sirius struck in 1790. The tide comes and goes over it.'],
    sirius_picture:['The loss of the Sirius','George Raper, a midshipman of the Sirius, painted her on the reef where she was lost, off Norfolk Island, on 19 March 1790.'],
    convicts:['The convict establishment, 1848','Kingston in the years of the second settlement: the prisoners’ barracks, the walls and the buildings along the shore.'],
    government:['Government House','The commandant’s house on the rise above Kingston, painted by James Glen Wilson in about 1855, the year before the Pitcairners came.'],
    kingston_photo:['Kingston, 1898','Kingston forty years after the Pitcairners came, from a glass-plate photograph.'],
    beach:['The beach, 1898','The beach at Kingston, from a glass-plate photograph of 1898.'],
    gaol:['The old gaol, 1898','The ruins of the gaol at Kingston, from a glass-plate photograph of 1898.'],
    shelf_pitcairners:['From Pitcairn',`The Pitcairners brought their story with them: Rosalind Young’s history, written by one of them; Barrow’s account of the mutiny; Bligh’s own. ${q('arrived')}.`],
    shelf_first:['The settlements',`Hunter’s journal, with King’s of the first years on the island; the chaplain’s address; and Clarke’s novel of the convict system, which ends here.`],
    secret:['The Sirius on the reef',`The tide is out, and for a moment she is there on the reef as Raper painted her, her sails flying loose: ${q('struck')}. In Sydney, weeks later, Tench heard the news. Someone has left his Complete Account on the verandah table.`]
  };
  const PICTURES={
    sirius:{file:'norfolk-sirius',title:'The melancholy loss of HMS Sirius, 19 March 1790',credit:'George Raper, 1790. National Library of Australia. Public domain, from Wikimedia Commons.',ratio:.79,card:'sirius_picture'},
    convicts:{file:'norfolk-convicts',title:'The convict establishment, Norfolk Island, 1848',credit:'1848. Public domain, from Wikimedia Commons.',ratio:.73,card:'convicts'},
    government:{file:'norfolk-government',title:'Government House, Norfolk Island',credit:'James Glen Wilson, about 1855. Libraries Tasmania. Public domain, from Wikimedia Commons.',ratio:.64,card:'government'},
    kingston:{file:'norfolk-kingston',title:'Kingston, Norfolk Island, 1898',credit:'Tyrrell Collection, Powerhouse Museum, 1898. Public domain, from Wikimedia Commons.',ratio:.77,card:'kingston_photo'},
    beach:{file:'norfolk-beach',title:'The beach, Kingston, 1898',credit:'Tyrrell Collection, Powerhouse Museum, 1898. Public domain, from Wikimedia Commons.',ratio:.76,card:'beach'},
    gaol:{file:'norfolk-gaol',title:'The old gaol, Kingston, 1898',credit:'Tyrrell Collection, Powerhouse Museum, 1898. Public domain, from Wikimedia Commons.',ratio:.77,card:'gaol'}
  };
  const FOUND_KEY='athenaeum-norfolk-sirius';
  // The tide: a full turn a minute and a half, low water for a third of it.
  const TIDE=90;

  window.createNorfolkIsland=function(options){
    const {placeVisitorsBook=null,THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,
      bottles=null,showPicture=null,storage=null,search='',pictures='assets/pictures/',figure=null,camera=null,ambient=null,low=()=>false,isReducedMotion=()=>false,openCard=null,loadLand=null}=options;
    // The room (its south wall open on the verandah) and the verandah south of it. Kingston is laid round the house (norfolk-land.js), which
    // stands `LIFT` metres above the sea; the gate is in the garden's wall, `GATE` metres to either side of the middle.
    const ROOM={cx:9000,cz:-9000,w:8,d:5,h:3.2},VER=3.2,LIFT=8,GATE=1,STEP=.85,YARD=10;
    const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2,zv=z1+VER;
    const DOOR={x:ROOM.cx,w:2.2},KEEP=25,R=26,EYE=1.72,HORIZON=.6,PANO=26;
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&](sirius|reef)\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,table=null,tableBook=null,lamp=null,water=null,ship=null,shipShow=0,craft=null,pending=[],reefs=null,landed=false,outside=null,chartBoard=null;const EYES=[0,0];
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'norfolk-card',key,title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    function sign(parent,text,sub,w,h,x,y,z){
      const map=own(canvasTexture((c,W,H)=>{if(craft){const n=chance(text.length*37+5);c.fillStyle='#2f3a35';c.fillRect(0,0,W,H);for(let i=0;i<150;i++){c.fillStyle=n()>.5?'rgba(12,16,14,.2)':'rgba(150,160,150,.08)';c.fillRect(n()*W-60,n()*H,60+n()*240,1+n()*1.6)}c.strokeStyle='#857a55';c.lineWidth=2;c.strokeRect(9,9,W-18,H-18);
          c.fillStyle='#b9ae8c';c.textAlign='center';c.font='bold 30px Georgia';c.fillText(text,W/2,sub?47:H/2+10,W-40);if(sub){c.font='italic 22px Georgia';c.fillText(sub,W/2,81,W-40)}return}
        c.fillStyle='#ecebe2';c.fillRect(0,0,W,H);c.strokeStyle='#2c4a5a';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);
        c.fillStyle='#1c2630';c.textAlign='center';c.font='bold 27px Georgia';c.fillText(text,W/2,sub?50:H/2+10);if(sub){c.font='italic 19px Georgia';c.fillText(sub,W/2,82)}},620,sub?104:70));
      const face=add(own(new THREE.PlaneGeometry(w,h)),std(craft?{map,roughness:.95}:{map,emissive:0x2a3036,emissiveIntensity:.25,roughness:.9}),x,y,z,parent);if(craft)box(w+.04,h+.04,.024,std({color:0x2a1d14,roughness:.95}),0,0,-.015,face);return face}
    const shelfBooks=(ids,key,max)=>[...new Set([...ids,...(arrivals[key]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {groups:GROUPS.map(group=>({...group,books:shelfBooks(group.ids,group.key,group.max)})),secret:(arrivals.sirius||[]).map(id=>findBook(id)).filter(Boolean)}}
    // Low water: the middle third of each turn of the tide.
    const tideLow=(t=time)=>{const f=((t%TIDE)+TIDE)%TIDE/TIDE;return f>.33&&f<.67};

    // ---------- the bottle on the corridor's shelf: a ship for a green island with tall pines ----------
    bottles?.add({key:'norfolk',title:'Norfolk Island',label:'NORFOLK ISLAND',author:'A ship under sail for a low green island with a line of tall pines along it, and two islets off its shore.',
      island:[[.08,.06,.03],[.13,.02,.02],[.05,.02,.06]],land:0x3e6a3a,enter});

    // ---------- Kingston round it ----------
    const depthAt=()=>.5+.5*Math.cos((((time%TIDE)+TIDE)%TIDE/TIDE)*Math.PI*2);
    const land=window.createNorfolkLand?.({THREE,player,camera,canvasTexture,at:{x:ROOM.cx,y:-LIFT,z:ROOM.cz},storage,search,showNotice,openCard,playSample,analytics,figure,low,isReducedMotion,tide:()=>smooth(.12,.8,depthAt()),...loadLand?{load:loadLand}:{}})||null;
    // Once its ground has been fetched the town is laid a piece a frame, and then the painted view is put away.
    function raiseLand(all=false){
      if(!land||landed||!root||pending.length||!craft)return;if(!land.ready){land.load();return}
      if(!land.begun)land.begin(root,craft);else land.next();while(all&&!land.built)land.next();if(!land.built)return;
      landed=true;outside.visible=false;for(const m of land.marks){interactables.push(m);ours.push(m)}closeHouse();hangGate();hangChart();
      for(const s of [-1,1])block(ROOM.cx+s*(GATE+4.05),z1+YARD,7.4,.5);
      // The Sirius goes out to where the shipwreck register has her, and lies there at half as large again as she should.
      const [wx,wz]=land.wreck;root.add(ship);ship.name='norfolk-sirius';ship.scale.setScalar(4);ship.position.set(ROOM.cx+wx,4.2-LIFT,ROOM.cz+wz);
      // The reef can now be looked at from wherever the wreck's place can be seen: a pane that goes with the reader, turned that way.
      if(tableBook&&tableBook.parent===table){const g=onStone(),o=g.userData.lie;g.add(tableBook);tableBook.position.set(o.x,o.y,o.z);tableBook.rotation.set(o.tilt,o.yaw,0,'YXZ');Object.assign(tableBook.userData.home,{position:tableBook.position.clone(),quaternion:tableBook.quaternion.clone(),parent:g})}
      const old=reefs.userData;interactables.splice(interactables.indexOf(reefs),1);ours.splice(ours.indexOf(reefs),1);reefs.removeFromParent();
      reefs=add(own(new THREE.PlaneGeometry(9,2.4)),own(new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide})),0,0,0,root);reefs.geometry.translate(0,-.35,-20);reefs.name='norfolk-reef';reefs.visible=false;reefs.matrixAutoUpdate=true;mark(reefs,old)}
    function aimReef(){
      const [wx,wz]=land.wreck,x=player.pos.x,z=player.pos.z,dx=ROOM.cx+wx-x,dz=ROOM.cz+wz-z,far=Math.hypot(dx,dz),eye=player.pos.y+1.72;let clear=far>6&&far<230;
      if(clear)for(let i=1;i<12&&clear;i++){const t=i/12;if(land.heightAt(x+dx*t-ROOM.cx,z+dz*t-ROOM.cz)>eye*(1-t)+.8*t)clear=false}
      reefs.visible=clear;if(!clear)return;reefs.position.set(x,eye-LIFT-20*Math.min(.3,(eye-1)/far),z);reefs.rotation.y=Math.atan2(-dx,-dz);ship.rotation.y=Math.atan2(-dx,-dz)}
    // The gate, and what is written on it.
    function hangGate(){
      const {cx}=ROOM,z=z1+YARD,g=new THREE.Group();g.position.set(cx,bankY(0,-YARD),z);root.add(g);const k=craft.kit();for(const s of [-1,1]){k.plank(s*(GATE+.1),1.2,0,.13,2.7,.13,{colour:0x6d6a5c,wear:.004});k.plank(s*(GATE+.1),2.58,0,.19,.06,.19,{colour:0x7b7868,wear:.004})}k.plank(0,2.42,0,GATE*2+.5,.1,.1,{colour:0x6d6a5c,wear:.004});stand(k,g,0xa6aab0,'gate');
      root.getObjectByName('norfolk-wall')?.userData.pathOnly?.();{const w=craft.kit(),r=chance(1836);for(const s of [-1,1])for(let c=0;c<4;c++)for(let t=GATE+.24+(c%2?.0:.0);t<8.6;){const l=Math.min(8.62-t,r(.42,.74)*(c%2&&t<GATE+.3?.55:1)),x=s*(t+l/2),y=bankY(x,-YARD)-bankY(0,-YARD);w.plank(x,y+(c<3?-.02+c*.22:.63),0,l-.012,c<3?.21:.1,c<3?.34:.44,{colour:[0xc9c3b0,0xbdb7a4,0xd2ccb9,0xb1ab99][Math.floor(r(0,4))],wear:.012});t+=l}coated(stand(w,g,0xffffff,'garden-wall'),true)}for(const s of [-1,1])block(cx+s*(GATE+.12),z,.22,.3);
      for(const [t,sub,o,yaw] of [['TO KINGSTON','the pier · the gaol · Emily Bay',.08,0],['QUALITY ROW','books, and the bottle home',-.08,Math.PI]]){const b=sign(g,t,sub,1.6,.38,0,2.14,o);b.rotation.y=yaw;mark(b,{type:'norfolk-gate',title:yaw?'The house':'The way to the rest of Kingston',author:yaw?'The library’s books about the island, the verandah, and the bottle you came through.':'Quality Row runs past this gate. To the right along it are the officers’ houses, the barracks and the church, and beyond them the gaol and the pier; to the left, the cemetery and Bloody Bridge. The signpost across the road has the rest.',action:'READ'})}}
    // A chart beside the path, with the places found filled in.
    function hangChart(){
      const {w:W,h:H,draw:drawn}=land.chart({title:'KINGSTON, NORFOLK ISLAND',tall:44}),g=new THREE.Group();g.position.set(ROOM.cx+4.3,bankY(4.3,-8.3),z1+8.3);g.rotation.y=Math.PI+.62;root.add(g);let ctx=null;const draw=c=>{ctx=c;drawn(c)};
      const map=own(canvasTexture(draw,W,H)),w=2.1,h2=w*H/W,data={type:'norfolk-chart',title:'A chart of Kingston',author:'The town, the bays and the hills behind, and the places you have found.',action:'LOOK'};
      mark(add(own(new THREE.PlaneGeometry(w,h2)),std({map,roughness:.95,color:0xb0b2b6}),0,1.5,.04,g),data);const k=craft.kit();for(const s of [-1,1])k.pole([[s*(w/2+.07),-.3,0],[s*(w/2+.07),2.45,0]],.05,{sides:7,colour:0x4b3c2c});for(const y of [1.5-h2/2-.04,1.5+h2/2+.04])k.plank(0,y,0,w+.2,.08,.06,{colour:0x54442f});k.plank(0,1.5,-.005,w+.06,h2+.04,.03,{colour:0x7a6a54});stand(k,g,0x9ba0a8,'chart-board');block(g.position.x,g.position.z,1.9,1.4);
      chartBoard={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true}}}
    // The house's other sides and its roof, which nobody could see until they could walk round it.
    const COOL=0x95abbf;   // the lamps and the evening turn pale stone orange
    function closeHouse(){
      const {cx,cz,h}=ROOM,r=chance(1834),k=craft.kit(cx,h/2,cz),xw=x0-T/2-.3,xe=x1+T/2+.3,zn=z0-T/2-.05,zf=z1+T/2,P={wear:.003},joint=()=>[.2,.185,.15],win=[[cx-2.75,cx-1.65,.85,2.4],[cx+1.65,cx+2.75,.85,2.4]];
      blocks(k,xw,xe,-.5,h,(x,y,o)=>[x,y,zn-.012-o],win,r);for(const [x,s] of [[xw,-1],[xe,1]]){blocks(k,zn,zf,-.5,h,(z,y,o)=>[x+s*(.012+o),y,z],[],r);k.grid(1,1,(u,v)=>[x-s*.02,-.5+(h+.5)*v,zn+(zf-zn)*u],joint,{plain:true})}k.grid(1,1,(u,v)=>[xw+(xe-xw)*u,-.5+(h+.5)*v,zn+.02],joint,{plain:true});
      for(const [p,q,s,t] of win){const m=(p+q)/2,y=(s+t)/2;k.plank(m,y,zn+.03,q-p,t-s,.03,{wear:0,colour:0x1b2223});for(const e of [p+.03,q-.03])k.plank(e,y,zn+.0,.07,t-s,.07,{...P,colour:0xa19e90});for(const e of [s+.03,y,t-.03])k.plank(m,e,zn+.0,q-p,.06,.07,{...P,colour:0xa19e90});for(const e of [-1,1])k.plank(m+e*(q-p)/6,y,zn+.01,.02,t-s,.05,{...P,colour:0xa19e90});k.plank(m,s-.05,zn-.06,q-p+.24,.09,.18,{wear:.006,colour:0xc3baa4});k.plank(m,t+.1,zn-.02,q-p+.4,.2,.06,{wear:.006,colour:0xcfc6b0})}
      coated(stand(k,root,0xffffff,'sides'),true);dims.get('stone').color.set(COOL);
      // hipped and shingled, on boxed eaves, with a chimney at each end
      const t=craft.kit(cx,h+1,cz),N=craft.noise,o=.42,X0=xw-o,X1=xe+o,Z0=zn-o,Z1=zf+.28,y0=h+.02,y1=h+2.05,zm=(Z0+Z1)/2,rx=2.5,rows=17,edge=v=>.045*(1-((v*rows)%1)),slate=(u,v,p,s)=>{const row=Math.floor(v*rows),c=Math.floor(u*46+(row%2)*.5),m=(.74+.42*Math.abs(Math.sin(c*91.7+row*47.3+s)))*((v*rows)%1<.13?.6:1)*(.9+.3*N(p[0]*.7,s,p[2]*.7));return [.155*m,.14*m,.118*m]};
      for(const [z,s] of [[Z1,1],[Z0,-1]])t.grid(46,rows*2,(u,v)=>[cx+(u*2-1)*((X1-X0)/2+(rx-(X1-X0)/2)*v),y0+(y1-y0)*v+edge(v),z+(zm-z)*v],(u,v,p)=>slate(u,v,p,s),{plain:true,uv:(u,v)=>[u*9,v*2.6]});
      for(const s of [-1,1])t.grid(30,rows*2,(u,v)=>{const x=s>0?X1:X0,z=Z0+(Z1-Z0)*u;return [x+(cx+s*rx-x)*v,y0+(y1-y0)*v+edge(v),z+(zm-z)*v]},(u,v,p)=>slate(u*.65,v,p,s+5),{plain:true,uv:(u,v)=>[u*6,v*2.6]});
      t.pole([[cx-rx,y1+.02,zm],[cx+rx,y1+.02,zm]],.07,{sides:6,colour:0x5d574b,wobble:.02});for(const sx of [-1,1])for(const z of [Z0,Z1])t.pole([[sx>0?X1:X0,y0+.02,z],[cx+sx*rx,y1+.02,zm]],.06,{sides:5,colour:0x5d574b,wobble:.02});
      for(const z of [Z0,Z1])t.plank(cx,y0-.05,z,X1-X0,.15,.05,{...P,colour:0x8f8c7d});for(const x of [X0,X1])t.plank(x,y0-.05,zm,.05,.15,Z1-Z0,{...P,colour:0x8f8c7d});t.plank(cx,y0-.1,zm,X1-X0-.04,.03,Z1-Z0-.04,{...P,colour:0x807d6f});
      for(const s of [-1,1]){const x=cx+s*2.3;for(let i=0;i<6;i++)t.plank(x,h+1.15+i*.3,zm,.86,.29,.62,{wear:.012,colour:[0x848a8e,0x8f959a,0x7b8186][i%3]});t.plank(x,h+2.98,zm,1.02,.14,.78,{wear:.01,colour:0x969ca2});for(const e of [-.2,.2])t.lathe(x+e,h+3.04,zm,[[.1,0],[.09,.2],[.115,.24],[.07,.26]],0x6b4a38,{sides:10,plain:true})}
      coated(stand(t,root,0x8593b0,'roof'))}

    // ---------- made by hand ----------
    // With island-camp.js's tools (27 December 2026, the owner's wish, after Pitcairn and Tristan: the room was plain boxes and the view flat
    // paint): a room of the officers' houses in Quality Row, plaster and painted joinery, cases of cedar, sashes of twelve panes; the verandah
    // with its flags, posts and crossed rails, as Government House has them in Wilson's drawing. Colours are set well under what they look, for
    // the lamplight is strong and yellow. What lies beyond is scripts/norfolk-view.py's picture, and the bay again with the tide in laid over it.
    const VIEW_DIM=0xa6a6a6,SHADE=[.004,.005,.003],T=.4,CEDAR=0x5e3725,dims=new Map(),dim=(m,hex)=>{const key=m.uuid+hex;if(!dims.has(key)){const d=own(m.clone());d.color.set(hex);dims.set(key,d)}return dims.get(key)};
    const stand=(k,parent,hex,name)=>{const m=k.mesh(parent);m.material=Array.isArray(m.material)?m.material.map(o=>dim(o,hex)):dim(m.material,hex);m.raycast=()=>{};if(name)m.name='norfolk-'+name;return m};
    // Painted wood and cut stone show no grain: the first is smooth, the second mottled.
    const coated=(m,stone)=>{const key=stone?'stone':'paint';if(!dims.has(key))dims.set(key,std({vertexColors:true,roughness:stone?1:.86,side:THREE.DoubleSide,...stone?{map:craft.sandy.map,color:0xaab0b8}:{color:0xaeb4bc}}));m.material=Array.isArray(m.material)?m.material.map(()=>dims.get(key)):dims.get(key);return m};
    const looked=(m,data)=>{delete m.raycast;return mark(m,data)};
    const smooth=(a,b,v)=>{const t=Math.min(1,Math.max(0,(v-a)/(b-a)));return t*t*(3-2*t)};
    const chance=seed=>{let q=seed;return (a=0,b=1)=>a+(b-a)*((q=q*16807%2147483647)/2147483647)};
    // The ground about the house, as the view is painted from it: x east, n north, from the front wall.
    const bankY=(x,n)=>-.38-.05*Math.max(-n-4,0)-.2*Math.max(-n-12,0)+.05*Math.max(n-4,0);
    // The openings of the front wall: [from, to, foot, head].
    const HOLES=()=>[[ROOM.cx-3.16,ROOM.cx-2.04,.78,2.36],[DOOR.x-DOOR.w/2,DOOR.x+DOOR.w/2,-1,2.92],[ROOM.cx+2.04,ROOM.cx+3.16,.78,2.36]];
    function planByHand(){
      outside=new THREE.Group();outside.name='norfolk-outside';root.add(outside);
      pending=[()=>layGround(),()=>raiseFront(),()=>raiseVerandah(),()=>lineRoom(),()=>{hangSashes();layFloor()},()=>furnish(),()=>grow(),()=>growPines(),()=>paintedView(),()=>finish()]}

    function layGround(){
      const {cx}=ROOM,C=craft,N=C.noise,lin=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]},col=[0x7f8a54,0x98955f,0x647548].map(lin),k=C.kit(cx,0,z1);
      k.grid(96,20,(u,v)=>{const a=u*Math.PI*2,s=Math.sin(a),c=Math.cos(a),q=Math.min(4.3/Math.max(1e-6,Math.abs(s)),(c>0?5.1:2.9)/Math.max(1e-6,Math.abs(c))),m=q+(R-.04-q)*v,x=s*m,n=c*m;return [cx+x,bankY(x,n)+(v>.02?.08*N(x*.8,1,n*.8)*(1-v):-.02),z1-n]},(u,v,p)=>{const t=.5+.7*N(p[0]*.5,2,p[2]*.5)+.3*N(p[0]*3,5,p[2]*3),w=(.97+.14*N(p[0]*1.6,p[1],p[2]*1.6))*(1.08+.42*v);return [0,1,2].map(i=>(t<.5?col[2][i]+(col[0][i]-col[2][i])*t*2:col[0][i]+(col[1][i]-col[0][i])*(Math.min(1,t)*2-1))*w)},{round:true,plain:true,uv:(u,v)=>{const a=u*Math.PI*2,m=5+19*v;return [Math.sin(a)*m*.62,Math.cos(a)*m*.62]}});
      const turf=own(canvasTexture((c,W,H)=>{const n=chance(7);c.fillStyle='#d0d0c4';c.fillRect(0,0,W,H);for(let i=0;i<11000;i++){const x=n()*W,y=n()*H,l=5+n()*12,a=-Math.PI/2+n(-.7,.7);c.strokeStyle=['rgba(84,92,60,.42)','rgba(255,252,220,.4)','rgba(142,142,96,.36)','rgba(222,214,166,.34)'][i%4];c.lineWidth=.7+n()*1.1;c.beginPath();c.moveTo(x,y);c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);c.stroke()}},512,512));turf.wrapS=turf.wrapT=THREE.RepeatWrapping;turf.anisotropy=8;
      const bank=k.mesh(outside,own(new THREE.MeshBasicMaterial({map:turf,vertexColors:true,fog:false,side:THREE.DoubleSide,color:VIEW_DIM})));bank.name='norfolk-bank';bank.raycast=()=>{};
      // The garden's wall, low and laid dry, with a gap for the gate, and the flags of the path down to it.
      const r=chance(1825),g=C.kit();g.stone(0,0,0,1,{squash:1,detail:1,jag:.46,colour:0x8c877a});const one=own(g.geometry()),mat=dim(C.many(one,[[0,0,0]],new THREE.Group(),'').material,0x9da0a4),laid=[];
      for(const s of [-1,1])for(let c=0;c<3;c++)for(let t=GATE+.28;t<8.6;t+=r(.32,.48)){const x=s*t;if(c<2)for(const o of [-.1,.1])laid.push([x,bankY(x,-10)+.06+c*.16,10+o,r(.2,.28),r(.1,.12),r(.14,.18)]);else laid.push([x,bankY(x,-10)+.37,10,r(.26,.32),.06,.22])}
      for(const s of [-1,1])for(let c=0;c<4;c++)laid.push([s*(GATE+.05),bankY(0,-10)+.09+c*.18,10,.21,.12,.21]);
      for(let i=0;i<9;i++)laid.push([.1*Math.sin(i*2.1),bankY(0,-3.9-i*.7)-.035,3.9+i*.7,r(.36,.46),.06,r(.25,.3)]);
      const mend=laid.length-9,m=new THREE.InstancedMesh(one,mat,laid.length),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler(),p=new THREE.Vector3(),s=new THREE.Vector3(),c=new THREE.Color();
      laid.forEach(([a,y,b,sx,sy,sz],i)=>{e.set(Math.floor(r(0,2))*Math.PI+r(-.08,.08),Math.floor(r(0,2))*Math.PI+r(-.14,.14),r(-.05,.05));M.compose(p.set(a,y,b),q.setFromEuler(e),s.set(sx,sy,sz));m.setMatrixAt(i,M);m.setColorAt(i,c.set([0xffffff,0xd6cfc0,0xb9b6ac,0xe6dcc4,0xa8a392][Math.floor(r(0,5))]))});m.position.set(cx,0,z1);m.name='norfolk-wall';m.raycast=()=>{};root.add(m);
      // (in Kingston itself the wall is of cut stone, like the town's: then only the path is left of this one)
      m.userData.pathOnly=()=>{M.makeScale(0,0,0);for(let i=0;i<mend;i++)m.setMatrixAt(i,M);m.instanceMatrix.needsUpdate=true}}

    // The stone the convicts cut from Nepean Island and the point, in courses `step` high over a..b and y0..y1, leaving the openings.
    const BU=[0,.035,.34,.66,.965,1],BV=[0,.07,.5,.93,1];
    function blocks(k,a,b,y0,y1,at,holes,r,step=.31){const colours=[0xc6bca4,0xb7ad95,0xd0c7b0,0xbdb298,0xa9a08a];
      for(let y=y0,c=0;y<y1-.03;y+=step,c++){const h=Math.min(step,y1-y),bars=holes.filter(q=>q[2]<y+h-.02&&q[3]>y+.02).sort((p,q)=>p[0]-q[0]);let x=a;const spans=[];for(const [p,q] of bars){if(p>x)spans.push([x,p]);x=Math.max(x,q)}if(x<b)spans.push([x,b]);
        for(const [p,q] of spans){let s=p;while(s<q-.02){let w=r(.46,.8)*(c%2&&s===p?.6:1);if(q-s-w<.28)w=q-s;const o=r(-.008,.01),tone=new THREE.Color(colours[Math.floor(r(0,colours.length))]),seed=r(0,50),S=s;
          k.grid(5,4,(U,V)=>{const u=BU[Math.round(U*5)],v=BV[Math.round(V*4)],e=Math.min(U,1-U,V,1-V)>.01,n=craft.noise((S+u*w)*5,(y+v*h)*5,seed);return at(S+.007+u*(w-.014),y+.007+v*(h-.014),e?o+.01*n:-.025)},(U,V)=>{const u=BU[Math.round(U*5)],v=BV[Math.round(V*4)],m=.86+.3*craft.noise((S+u*w)*3.4,(y+v*h)*3.4,seed)+.12*craft.noise(u*12,v*9,seed),e=Math.min(u,1-u,v,1-v)<.01?.6:1;return [tone.r*m*e,tone.g*m*e,tone.b*m*e]},{plain:true,uv:(u,v)=>[(S+u*w)*1.3,(y+v*h)*1.3]});s+=w}}}}
    function raiseFront(){
      const {cx,h}=ROOM,C=craft,r=chance(1833),k=C.kit(cx,h/2,z1),f=z1+T/2,a=x0-T/2-.3,b=x1+T/2+.3,H=HOLES();
      blocks(k,a,b,0,h,(x,y,o)=>[x,y,f+.012+o],H.map(([p,q,s,t])=>[p-.02,q+.02,s-.02,t+.02]),r);
      const xs=[a,...H.flatMap(q=>[q[0],q[1]]),b],joint=()=>[.2,.185,.15],sheet=(p,q,s,t)=>k.grid(1,1,(u,v)=>[p+(q-p)*u,s+(t-s)*v,f-.02],joint,{plain:true});for(let i=0;i<xs.length-1;i+=2)sheet(xs[i],xs[i+1],0,h);
      for(const [p,q,s,t] of H){sheet(p,q,t,h);if(s>0)sheet(p,q,0,s);k.plank((p+q)/2,t+.13,f+.015,q-p+.5,.25,.09,{colour:0xcfc6b0,wear:.006});if(s>0)k.plank((p+q)/2,s-.05,f+.05,q-p+.24,.09,.2,{colour:0xc3baa4,wear:.006})}
      // the openings through the wall, plastered
      for(const [p,q,s,t] of H){const lo=Math.max(0,s);for(const x of [p,q])k.grid(1,6,(u,v)=>[x,lo+(t-lo)*v,z1-T/2+T*u],(u,v)=>[.3-.05*u,.3-.05*u,.28-.05*u],{plain:true});for(const y of s>0?[s,t]:[t])k.grid(1,1,(u,v)=>[p+(q-p)*u,y,z1-T/2+T*v],()=>[.27,.27,.25],{plain:true})}
      k.plank(DOOR.x,.004,z1,DOOR.w,.05,T+.06,{colour:0x6e6857,wear:.008});coated(stand(k,root,0xffffff,'front'),true)}
    // The verandah: flags, chamfered posts with a little capital, crossed rails between them, boards sloping overhead.
    function raiseVerandah(){
      const {cx}=ROOM,C=craft,r=chance(1844),a=x0-.55,b=x1+.55,f=z1+T/2,P={wear:.003},W=0x9a9788,W2=0x8a8779,posts=[x0-.3,cx-2,cx+2,x1+.3],zr=zv-.12,k=C.kit(cx,1.3,z1+1.7),flags=C.kit(cx,0,z1+1.7);
      for(let row=0,z=f-.02;z<zv+.02;row++){const d=Math.min([.52,.6,.47,.56,.5,.62][row%6],zv+.04-z);let x=a-.02;while(x<b){let w=r(.55,.98);if(b-x-w<.3)w=b-x;flags.plank(x+w/2,-.04+r(-.003,.003),z+d/2,w-.012,.08,d-.012,{wear:.006,colour:[0x5f5b50,0x6a6558,0x565248,0x726c5e,0x625e54][Math.floor(r(0,5))]});x+=w}z+=d}
      const layFlags=()=>coated(stand(flags,root,0xffffff,'flags'),true);k.plank(cx,-.09,(f+zv)/2,b-a,.04,zv-f,{wear:0,colour:0x211f1a});k.plank(cx,-.24,zv+.0,b-a+.04,.34,.08,{wear:.01,colour:0x7a725e});for(const x of [a,b])k.plank(x,-.24,(f+zv)/2,.08,.34,zv-f,{wear:.01,colour:0x7a725e});
      const ends=[a+.08,b-.08];
      const post=(x,z,hh)=>{k.plank(x,.11,z,.19,.22,.19,{...P,colour:W2});k.pole([[x,.2,z],[x,1.2,z],[x,hh-.12,z]],.082,{sides:8,colour:W,wobble:.01});k.plank(x,1.02,z,.17,.2,.17,{...P,colour:W});k.plank(x,hh-.17,z,.19,.035,.19,{...P,colour:W2});k.plank(x,hh-.06,z,.17,.16,.17,{...P,colour:W})};
      for(const x of posts)post(x,zr,2.52);
      // Rails, and between them a run of crosses.
      const run=(from,to,put,bar)=>{const L=to-from,n=Math.max(1,Math.round(L/.68)),s=L/n;bar((from+to)/2,1.0,L,.055,.085,W);bar((from+to)/2,.9,L,.04,.045,W2);bar((from+to)/2,.2,L,.05,.055,W2);for(let i=0;i<n;i++){const p=from+i*s,q=p+s;put(p,.22,q,.88,.011);put(p,.88,q,.22,-.011);if(i)put(p,.2,p,.9,0)}};
      const along=z=>[(p,y,q,t,o)=>k.pole([[p,y,z+o],[q,t,z+o]],.018,{sides:4,colour:W2,wobble:.02}),(m,y,L,hh,dd,c)=>k.plank(m,y,z,L,hh,dd,{...P,colour:c})],across=x=>[(p,y,q,t,o)=>k.pole([[x+o,y,p],[x+o,t,q]],.018,{sides:4,colour:W2,wobble:.02}),(m,y,L,hh,dd,c)=>k.plank(x,y,m,dd,hh,L,{...P,colour:c})];
      run(posts[0]+.08,posts[1]-.08,...along(zr));run(posts[2]+.08,posts[3]-.08,...along(zr));for(const s of [-1,1]){run(Math.min(cx+s*(STEP+.05),cx+s*1.92),Math.max(cx+s*(STEP+.05),cx+s*1.92),...along(zr));k.plank(cx+s*STEP,.56,zr,.11,1.12,.11,{...P,colour:W});k.plank(cx+s*STEP,1.14,zr,.15,.05,.15,{...P,colour:W2})}
      // (until there is ground to step down to, a rail is across the gap)
      {const g=C.kit(cx,.6,zr);g.plank(cx,1.0,zr,STEP*2-.1,.055,.07,{...P,colour:W});g.plank(cx,.5,zr,STEP*2-.1,.045,.05,{...P,colour:W2});stand(g,outside,0xa6aab0,'gap')}
      for(let i=0;i<2;i++)flags.plank(cx,-.17-i*.15,zv+.2+i*.32,STEP*2+.1+i*.2,.15,.36,{wear:.012,colour:i?0x6a6558:0x726c5e});for(const x of ends)run(f+.02,zr-.06,...across(x));
      // The beam, rafters and boards, and the ends of the shingles past them.
      k.plank(cx,2.56,zr,b-a+.3,.13,.12,{...P,colour:W});const yi=3.12,yo=2.66,tilt=Math.atan((yi-yo)/(zr-f));for(let i=0;i<13;i++){const x=a+.02+i*(b-a-.04)/12;k.pole([[x,yi-.07,f],[x,yo-.07,zr],[x,yo-.115,zr+.32]],.034,{sides:4,colour:0x807d70,wobble:.02})}
      const nb=17;for(let i=0;i<nb;i++){const t=(i+.5)/nb,z=f+t*(zr+.34-f);k.plank(cx,yi+(yo-yi)*(z-f)/(zr-f)+.01,z,b-a+.3,.018,(zr+.34-f)/nb+.004,{wear:.002,pitch:tilt,colour:[0x7f8790,0x79818a,0x868e97][i%3]})}
      k.plank(cx,yo-.06,zr+.36,b-a+.34,.13,.03,{...P,colour:W});
      layFlags();const m=looked(coated(stand(k,root,0xa6aab0,'verandah')),card('verandah'));C.shade([[cx-1.6,z1+T/2+.1,3,.4,.6],[cx+2.4,z1+T/2+.1,2,.4,.6]],root,.012,SHADE);return m}

    // Within: grey-green plaster over a painted dado, a cornice, boards overhead and underfoot of the island's own pine.
    function lineRoom(){
      const {cx,cz,w,d,h}=ROOM,C=craft,N=C.noise,k=C.kit(cx,0,cz),P={wear:.0015},CREAM=0x9d9a8c,LIGHT=0xaaa798,TRIM=0x888577,zn=z0+T/2+.012,zs=z1-T/2-.012,xw=x0+T/2+.012,xe=x1-T/2-.012,wash=C.kit(cx,0,cz),H=HOLES();
      const face=(p,q,s,t,at)=>wash.grid(Math.max(2,Math.round((q-p)*5)),Math.max(2,Math.round((t-s)*5)),(u,v)=>at(p+(q-p)*u,s+(t-s)*v),(u,v,p)=>{const m=.93+.07*N(p[0]*1.3,p[1]*1.3,p[2]*1.3)+.04*N(p[0]*6,p[1]*6,p[2]*6),top=smooth(2.4,3.2,p[1])*.1;return [.33*(m-top),.385*(m-top),.37*(m-top)]},{plain:true,uv:(u,v)=>[(p+(q-p)*u)*1.6,(s+(t-s)*v)*1.6]});
      const south=(a,y)=>[a,y,zs];let x=xw;for(const [p,q,s,t] of H){face(x,p,0,h,south);if(s>0)face(p,q,0,s,south);face(p,q,t,h,south);x=q}face(x,xe,0,h,south);face(xw,xe,0,h,(a,y)=>[a,y,zn]);face(zn,zs,0,h,(a,y)=>[xw,y,a]);face(zn,zs,0,h,(a,y)=>[xe,y,a]);
      const coat=wash.mesh(root,std({vertexColors:true,roughness:1,color:0xb2b4b8,side:THREE.DoubleSide}));coat.name='norfolk-plaster';coat.raycast=()=>{};
      // The dado and its rail, stopping at the cases and the door; the cornice all round, on dentils.
      const run=(p,q,side)=>{const L=q-p,m=(p+q)/2,put=(y,hh,out,c)=>side==='n'||side==='s'?k.plank(m,y,side==='n'?zn+out/2:zs-out/2,L,hh,out,{...P,colour:c}):k.plank(side==='w'?xw+out/2:xe-out/2,y,m,out,hh,L,{...P,colour:c});put(.09,.18,.045,TRIM);put(.46,.6,.016,CREAM);put(.79,.045,.05,LIGHT);put(.83,.03,.03,TRIM);const n=Math.max(1,Math.round(L/.8));for(let i=0;i<n;i++){const t=p+(i+.5)*L/n,l=L/n-.16,pan=(ll,hh,o,c)=>side==='n'||side==='s'?k.plank(t,.47,side==='n'?zn+o:zs-o,ll,hh,.012,{...P,colour:c}):k.plank(side==='w'?xw+o:xe-o,.47,t,.012,hh,ll,{...P,colour:c});if(l>.2){pan(l,.42,.02,TRIM);pan(l-.08,.34,.026,LIGHT)}}};
      run(xw,xe,'n');run(xw,DOOR.x-DOOR.w/2-.13,'s');run(DOOR.x+DOOR.w/2+.13,xe,'s');for(const s of ['w','e']){run(zn,cz-1.86,s);run(cz+1.86,zs,s)}
      for(const [y,hh,out,c] of [[h-.05,.1,.13,LIGHT],[h-.13,.07,.07,TRIM]]){for(const [z,s] of [[zn,1],[zs,-1]])k.plank(cx,y,z+s*out/2,xe-xw,hh,out,{...P,colour:c});for(const [q,s] of [[xw,1],[xe,-1]])k.plank(q+s*out/2,y,cz,out,hh,zs-zn,{...P,colour:c})}
      for(let i=0;i<50;i++){const q=xw+.1+i*(xe-xw-.2)/49;for(const z of [zn+.085,zs-.085])k.plank(q,h-.118,z,.055,.05,.05,{...P,colour:LIGHT})}
      // architraves round the door and windows
      for(const [p,q,s,t] of H){for(const e of [p-.06,q+.06])k.plank(e,(Math.max(0,s)+t)/2+.03,zs-.022,.12,t-Math.max(0,s)+.06,.045,{...P,colour:LIGHT});k.plank((p+q)/2,t+.07,zs-.028,q-p+.32,.14,.056,{...P,colour:LIGHT});k.plank((p+q)/2,t+.155,zs-.045,q-p+.4,.035,.09,{...P,colour:TRIM});if(s>0)k.plank((p+q)/2,s-.02,zs-.05,q-p+.32,.045,.13,{...P,colour:LIGHT})}
      for(let i=0;i<24;i++)k.plank(cx,h-.005,zn+(i+.5)*(zs-zn)/24,xe-xw,.02,(zs-zn)/24-.004,{wear:.002,colour:[0x8b929b,0x858c95,0x9299a2][(i*5)%3]});k.plank(cx,h+.02,cz,w,.02,d,{wear:0,colour:0x2b2a26});
      coated(stand(k,root,0xb0b2b6,'room'))}
    // The sashes, twelve panes to a window; over the doors a light of six; and the leaves, louvred, folded back outside.
    function hangSashes(){
      const C=craft,W=0xa19e90,P={wear:.0015,colour:W},k=C.kit(ROOM.cx,1.5,z1),glaze=own(new THREE.MeshBasicMaterial({color:0xc8d2d2,transparent:true,opacity:.07,depthWrite:false,fog:false}));
      const pane=(w,h,x,y,z)=>{const g=add(own(new THREE.PlaneGeometry(w,h)),glaze,x,y,z,root);g.raycast=()=>{};g.material.side=THREE.DoubleSide};
      for(const [p,q,s,t] of [HOLES()[0],HOLES()[2]]){const m=(p+q)/2,w=q-p,mid=(s+t)/2;for(const e of [p+.025,q-.025])k.plank(e,mid,z1+.02,.05,t-s,.14,P);for(const y of [s+.02,t-.02])k.plank(m,y,z1+.02,w,.05,.14,P);
        for(const [lo,hi,z] of [[s+.04,mid+.02,z1-.01],[mid-.02,t-.04,z1+.045]]){for(const y of [lo+.022,hi-.018])k.plank(m,y,z,w-.1,.045,.036,P);for(const e of [p+.07,q-.07])k.plank(e,(lo+hi)/2,z,.045,hi-lo,.036,P);for(const e of [-1,1])k.plank(m+e*(w-.18)/6,(lo+hi)/2,z,.017,hi-lo,.026,P);k.plank(m,(lo+hi)/2,z,w-.14,.017,.026,P)}pane(w-.1,t-s-.08,m,mid,z1+.02)}
      const [p,q,,t]=HOLES()[1],m=(p+q)/2,w=q-p,bar=2.42;for(const e of [p+.03,q-.03])k.plank(e,t/2,z1+.04,.06,t,.2,P);k.plank(m,t-.025,z1+.04,w,.05,.2,P);k.plank(m,bar,z1+.04,w-.1,.09,.2,P);for(let i=1;i<6;i++)k.plank(p+i*w/6,(bar+t)/2,z1+.04,.02,t-bar-.1,.03,P);pane(w-.1,t-bar-.1,m,(bar+t)/2,z1+.04);
      // Green, as such shutters were painted.
      const G=0x2f4438,zf=z1+T/2+.06,lw=.76;for(const s of [-1,1]){const x=m+s*(w/2+.02+lw/2),R0={wear:.002,colour:G};for(const e of [-1,1])k.plank(x+e*(lw/2-.04),1.21,zf,.08,2.36,.045,R0);for(const y of [.1,1.0,2.35])k.plank(x,y,zf,lw-.1,y<.2?.16:.09,.045,R0);k.plank(x,.56,zf,lw-.12,.78,.018,{wear:.002,colour:0x293c32});for(let i=0;i<25;i++)k.plank(x,1.07+i*.05,zf,lw-.15,.052,.008,{wear:.001,pitch:-.7,colour:i%2?0x33483c:0x2c4035});for(const y of [.45,1.9])k.plank(x-s*(lw/2-.02),y,zf-.02,.09,.05,.03,{wear:0,colour:0x26241f})}
      coated(stand(k,root,0xb0b2b6,'sashes'))}
    const flat=(map,w,d,x,y,z)=>{map.anisotropy=8;const m=add(own(new THREE.PlaneGeometry(w,d)),std({map,roughness:1,color:0xa6a8ac}),x,y,z,root);m.rotation.x=-Math.PI/2;m.raycast=()=>{};return m};
    function layFloor(){
      const {cx,cz,w,d}=ROOM,k=craft.kit(cx,0,cz),xw=x0+T/2,xe=x1-T/2;
      for(let i=0;i<27;i++){const s=(d-.4)/27,z=z0+.2+(i+.5)*s,j=cx-3+((i*31)%11)*.6;for(const [a,b] of [[xw,j],[j,xe]])k.plank((a+b)/2,-.022+(i%3)*.0012,z,b-a-.005,.05,s-.006,{wear:.003,colour:[0x5c4a38,0x524231,0x655341,0x4a3c2e][(i*3+(a===j))%4]})}k.plank(cx,-.055,cz,w,.02,d,{wear:0,colour:0x120f0c});stand(k,root,0x9ca0a6,'floor');
      // A mat plaited in the island's way, from what grows there.
      const n=chance(1856);flat(own(canvasTexture((c,W,H)=>{c.fillStyle='#4c473a';c.fillRect(0,0,W,H);const q=8;for(let y=0;y<H;y+=q)for(let x=0;x<W;x+=q*2){const o=(y/q)%2*q,v=n()*20,band=Math.min(x,W-x,y*1,H-y),k=band>44&&band<76?.7:1;c.fillStyle=`rgb(${(124+v)*k},${(117+v)*k},${(96+v)*k})`;c.beginPath();c.ellipse(x+o+q,y+q/2,q*.96,q*.42,.16*((y/q)%2?1:-1),0,7);c.fill()}c.strokeStyle='rgba(62,54,40,.8)';c.lineWidth=8;c.strokeRect(4,4,W-8,H-8)},1024,640)),3.3,2.06,cx,.01,cz+.35).name='norfolk-mat'}

    // A case of cedar against a side wall: cupboards below, the books face out, a frieze for its name.
    function bookcase(side,length,rows,data){
      const wall=side>0?x0+T/2+.012:x1-T/2-.012,z=ROOM.cz,k=craft.kit(wall+side*.2,1.2,z),P={wear:.0015},M=CEDAR,D=0x4a2b1e,top=rows>1?2.41:1.51,X=o=>wall+side*o,L=length+.06,put=(o,y,zz,dd,hh,ll,colour=M)=>k.plank(X(o),y,z+zz,dd,hh,ll,{...P,colour});
      put(.012,top/2+.15,0,.018,top+.3,L,0x3a261b);put(.2,.05,0,.4,.1,L+.04,D);put(.19,.33,0,.36,.46,L);put(.2,.578,0,.42,.036,L+.05);if(rows>1)put(.18,1.478,0,.32,.036,L);
      for(const e of [-1,1]){put(.18,top/2+.28,e*(L/2-.02),.34,top-.55,.04);put(.35,top/2+.28,e*(L/2-.045),.02,top-.55,.09,D)}
      put(.18,top+.02,0,.34,.04,L);put(.18,top+.17,0,.34,.28,L);put(.2,top+.32,0,.42,.035,L+.08);put(.21,top+.35,0,.47,.03,L+.13,D);
      for(let i=0;i<4;i++){const zz=(i-1.5)*(L-.14)/4;put(.374,.33,zz,.012,.38,.6,D);put(.38,.33,zz,.016,.29,.51);k.lathe(X(.395),.33,z+zz+(i%2?-.23:.23),[[0,-.014],[.012,-.01],[.014,0],[.012,.01],[0,.014]],0x8a713c,{sides:8,plain:true})}
      if(rows<2){const y=top+.365,o=X(.22);
        if(side>0){ // a hat plaited of palm, as the women of both islands made them, and a conch
          k.lathe(o,y,z-.42,[[.21,0],[.215,.008],[.12,.02],[.105,.05],[.1,.11],[.075,.14],[0,.148]],(u,v)=>{const t=.72+.28*(Math.floor(u*36)+Math.floor(v*22))%2*.5+.2*(v>.45&&v<.62?-1.4:0);return [.36*t,.31*t,.2*t]},{sides:36,plain:true});
          k.grid(26,24,(u,v)=>{const a=u*Math.PI*2,w=v*Math.PI*7,q=.105*Math.pow(1-v,1.1)+.004,c=[o+.02*Math.cos(w)*(1-v),y+.085+.02*Math.sin(w)*(1-v),z+.4+.3*v-.06],m=1+.28*Math.max(0,Math.cos(a-1))*(1-v)**3+.1*Math.sin(v*44);return [c[0]+Math.cos(a)*q*m*.9,Math.max(y+.003,c[1]+Math.sin(a)*q*m*.85),c[2]+.04*Math.cos(a)*(1-v)]},(u,v,p)=>{const m=.75+.3*craft.noise(p[0]*30,p[1]*30,p[2]*30);return [.4*m,.3*m-.06*v,.24*m-.05*v]},{round:true,plain:true})}
        else for(const [zz,s] of [[-.34,1],[.1,.82],[.42,.9]]){ // cones of the pines, round as cannon-balls and all scales
          const c=[o,y+.075*s,z+zz];k.stone(...c,.062*s,{squash:1,detail:2,jag:.02,colour:0x3e3a22});for(let i=0;i<110;i++){const t=1-(i+.5)/110*2,q=Math.sqrt(1-t*t),a=i*2.4,n=[Math.cos(a)*q,t,Math.sin(a)*q];if(t<-.75)continue;k.blade([c[0]+n[0]*.05*s,c[1]+n[1]*.05*s,c[2]+n[2]*.05*s],[n[0],n[1]+.35,n[2]],.034*s,.011*s,.2,0x4a4526,i%3?0x7a7040:0x8c7c4a,1)}}}
      return looked(stand(k,root,0xacb0b6,'case'),data)}
    // Under the shelf with the bottle for Australia, a chest of drawers in the island's pine.
    function drawers(){
      const {cx}=ROOM,k=craft.kit(cx,.4,z0+.45),z=z0+T/2+.24,P={wear:.002},M=0x6a4d30,D=0x553c25;k.plank(cx,.42,z,1.24,.66,.4,{...P,colour:M});k.plank(cx,.765,z+.01,1.34,.03,.46,{...P,colour:0x73553a});k.plank(cx,.1,z,1.28,.05,.43,{...P,colour:D});for(const s of [-.58,.58])for(const q of [-.15,.17])k.lathe(cx+s,0,z+q,[[.02,0],[.034,.02],[.028,.05],[.036,.08]],D,{sides:10,plain:true});
      for(const [y,h,n] of [[.64,.16,2],[.45,.17,1],[.245,.19,1]])for(let i=0;i<n;i++){const w=1.16/n,x=cx+(i-(n-1)/2)*w;k.plank(x,y,z+.204,w-.03,h,.012,{...P,colour:0x2c1d12});k.plank(x,y,z+.208,w-.045,h-.016,.016,{...P,colour:[M,0x71522f,0x644728][(i+n)%3]});for(const s of n>1?[0]:[-.36,.36])k.lathe(x+s,y-.012,z+.228,[[0,-.018],[.017,-.012],[.02,0],[.017,.012],[0,.018]],0x3a2817,{sides:10,plain:true})}
      const m=stand(k,root,0xa4a8ae,'drawers');block(cx,z0+.42,1.36,.52);return m}
    function craftTable(g){
      const k=craft.kit(0,.4,0),P={wear:.0015},M=CEDAR;k.plank(0,.768,0,1.5,.034,.85,{...P,colour:0x4c2f20});k.plank(0,.744,0,1.45,.016,.8,{...P,colour:0x3a2318});
      for(const s of [-1,1]){k.plank(0,.68,s*.35,1.3,.11,.022,{...P,colour:M});k.plank(s*.66,.68,0,.022,.11,.68,{...P,colour:M})}for(const x of [-.66,.66])for(const z of [-.35,.35]){k.plank(x,.67,z,.062,.15,.062,{...P,colour:M});k.pole([[x,.6,z],[x,.3,z],[x,0,z]],v=>.034-.016*v,{sides:4,colour:M,wobble:0})}
      const y=.785,x=-.5,z=-.1,B=0x7d6532;k.lathe(x,y,z,[[.065,0],[.068,.008],[.05,.018],[.016,.03],[.013,.06],[.02,.07],[.014,.08],[.03,.092],[.015,.1],[.012,.098]],B,{sides:16,plain:true});k.pole([[x,y+.09,z],[x,y+.17,z]],.011,{sides:9,colour:0xa9a088,wobble:.04,cut:0xa9a088});
      // a letter begun, a quill, and the ink
      k.grid(4,5,(u,v)=>[-.12+(u-.5)*.21+.03*(v-.5),y+.002+.006*Math.sin(u*3+v*4)**2,.24+(v-.5)*.27],(u,v)=>{const l=Math.round(v*5)%2?.92:1;return [.42*l,.39*l,.31*l]},{plain:true});k.lathe(-.33,y,.22,[[.03,0],[.034,.01],[.034,.035],[.014,.045],[.016,.055],[.01,.05]],0x23282c,{sides:12,plain:true});k.pole([[-.33,y+.04,.22],[-.37,y+.14,.25],[-.44,y+.24,.29]],v=>.0035-.002*v,{sides:5,colour:0xa19c8a,wobble:0});for(let i=0;i<22;i++){const t=.35+.65*i/22,p=[-.33-.11*t,y+.04+.2*t,.22+.07*t];for(const s of [-1,1])k.blade(p,[-.55,.9,s*.8],.05*(1.15-t),.006,.1,0x8f8b7b,0xa9a592,1)}
      stand(k,g,0xacb0b6,'table');const fl=add(own(new THREE.SphereGeometry(.012,8,8)),own(new THREE.MeshBasicMaterial({color:0xffe2a4})),x,y+.195,z,g);fl.scale.set(1,2.6,1);fl.raycast=()=>{};
      const shade=add(own(new THREE.CylinderGeometry(.045,.058,.24,18,1,true)),std({color:0xd9efe6,transparent:true,opacity:.16,roughness:.05,depthWrite:false,side:THREE.DoubleSide}),x,y+.135,z,g);shade.raycast=()=>{}}
    // A Windsor chair, its hoop bent and its spindles whittled.
    function craftChair(g){
      const k=craft.kit(0,.46,0),M=0x3f2c1d,P={wobble:.02,colour:M};k.grid(16,6,(u,v)=>{const a=u*Math.PI*2,q=v*5,e=[[0,.442],[.9,.44],[1,.452],[1,.468],[.86,.474],[0,.462]][Math.round(q*1)]||[0,.462];return [Math.cos(a)*.225*e[0],e[1],Math.sin(a)*.21*e[0]]},(u,v,p)=>{const m=.9+.3*craft.noise(p[0]*6,2,p[2]*30);return [.062*m,.034*m,.02*m]},{round:true});
      for(const x of [-1,1]){for(const z of [-1,1])k.pole([[x*.13,.45,z*.12],[x*.165,.24,z*.155],[x*.2,0,z*.19]],v=>.012+.009*Math.sin(Math.min(1,v*1.1)*Math.PI),{sides:8,...P});k.pole([[x*.168,.2,-.158],[x*.168,.2,.158]],.01,{sides:7,...P})}k.pole([[-.168,.2,0],[.168,.2,0]],.01,{sides:7,...P});
      k.pole(Array.from({length:15},(_,i)=>{const a=Math.PI*i/14;return [Math.cos(a)*.205,.455+Math.sin(a)**.8*.52,.15+.1*Math.sin(a)]}),.011,{sides:7,...P});for(let i=0;i<7;i++){const x=(i-3)*.052,t=Math.sqrt(1-(x/.205)**2);k.pole([[x*.9,.46,.17],[x,.455+t**.8*.51,.15+.1*t]],.0062,{sides:5,...P})}
      return looked(stand(k,g,0xb4b6ba,'chair'),{})}
    function furnish(){
      const {cx,cz}=ROOM,dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2,wood=std({color:0x30231a,roughness:.8});
      mark(sign(root,'NORFOLK ISLAND','Kingston, a house on Quality Row',2.3,.37,cx,2.5,z0+.24),card('sign'));
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.05,1.95],length=3.6;
      for(const group of groups){const n=group.books.length,per=n>4?Math.ceil(n/2):Math.max(1,n),step=Math.min(.95,(length-.3)/per),side=group.wall==='west'?1:-1,sx=side>0?x0+.36:x1-.36,yaw=side*Math.PI/2,rows=n>per?2:1,data=card(`shelf_${group.key}`);
        bookcase(side,length,rows,data);block(side>0?x0+.34:x1-.34,cz,.7,length+.2);
        group.books.forEach((book,i)=>{const row=i<per?0:1,m=row?n-per:per;placeBook(book,{x:sx,y:ROWS[row],z:cz+((row?i-per:i)-(m-1)/2)*step,yaw},geometry,group.key)});
        const label=sign(root,group.name,group.sub,1.62,.25,sx+side*.222,(rows>1?2.41:1.51)+.17,cz);label.rotation.y=yaw;mark(label,data)}
      hang('sirius',cx-2.3,1.75,z0+.225,0,1.1);hang('government',cx+2.3,1.75,z0+.225,0,1.0);
      hang('convicts',x0+.23,2.42,cz-1.15,Math.PI/2,.72);hang('kingston',x0+.23,2.42,cz+1.15,Math.PI/2,.68);hang('beach',x1-.23,2.42,cz-1.15,-Math.PI/2,.68);hang('gaol',x1-.23,2.42,cz+1.15,-Math.PI/2,.68);
      plate('cook',cx-1.2,z0+.235,0);plate('first',cx+1.2,z0+.235,0);plate('second',dl-.52,z1-.235,Math.PI);plate('kingston',dr+.52,z1-.235,Math.PI);plate('johnson',cx-3.62,z1+T/2+.05,0);
      drawers();buildTable(cx,cz-.3,wood);buildVerandah(wood)}
    // Small brass plates, lettered with what they are about.
    function plate(key,x,z,yaw){
      const map=own(canvasTexture((c,W,H)=>{const n=chance(key.length*91+7);c.fillStyle='#6a5a34';c.fillRect(0,0,W,H);for(let i=0;i<500;i++){c.fillStyle=n()>.5?'rgba(40,30,14,.12)':'rgba(190,168,110,.1)';c.fillRect(n()*W,n()*H,10+n()*60,1)}c.strokeStyle='#352a14';c.lineWidth=3;c.strokeRect(10,10,W-20,H-20);c.fillStyle='#20180b';c.textAlign='center';const words=CARDS[key][0].split(' '),lines=[''];for(const w of words){if((lines.at(-1)+' '+w).length>15&&lines.at(-1))lines.push(w);else lines[lines.length-1]=(lines.at(-1)+' '+w).trim()}lines.forEach((l,i)=>{c.font='bold 46px Georgia';c.fillText(l,W/2,H/2+15+(i-(lines.length-1)/2)*52,W-40)});for(const px of [22,W-22])for(const py of [22,H-22]){c.beginPath();c.arc(px,py,5,0,7);c.fill()}},340,210)),p=add(own(new THREE.PlaneGeometry(.42,.26)),std({map,roughness:.55,metalness:.2,color:0xc4c4c4}),x,1.45,z,root);p.rotation.y=yaw;return mark(p,card(key))}
    // On the verandah a round table on three feet, and a cane chair with wide arms to sit out the evening in.
    function craftVerandah(chair,parts){
      const t=craft.kit(0,.4,0),M=0x4a3423;t.lathe(0,0,0,[[0,.665],[.37,.665],[.385,.675],[.385,.69],[.37,.7],[0,.7]],(u,v,p)=>{const m=.85+.35*craft.noise(p[0]*4,1,p[2]*26);return [.075*m,.046*m,.029*m]},{sides:36});t.lathe(0,0,0,[[.045,.2],[.055,.24],[.03,.28],[.026,.34],[.045,.42],[.034,.52],[.026,.58],[.05,.63],[.06,.665]],M,{sides:14,plain:true});for(let i=0;i<3;i++){const a=i*Math.PI*2/3+.4,x=Math.cos(a),z=Math.sin(a);t.pole([[x*.03,.26,z*.03],[x*.12,.24,z*.12],[x*.22,.1,z*.22],[x*.3,.02,z*.3],[x*.34,.02,z*.34]],v=>.026-.008*v,{sides:7,colour:M,wobble:.02})}stand(t,table,0xb0b2b6,'tripod');
      const k=craft.kit(0,.44,0),F=0x5a4327,Q={colour:F,wobble:.03,sides:7},cane=(u,v)=>{const a=Math.floor(u*26)%2,b=Math.floor(v*26)%2,m=a^b?1:.74;return [.3*m,.225*m,.115*m]};
      for(const x of [-1,1]){k.pole([[x*.27,0,-.3],[x*.265,.3,-.28],[x*.265,.62,-.27]],.018,Q);k.pole([[x*.25,0,.32],[x*.245,.42,.22],[x*.24,.8,.34],[x*.2,1.12,.46]],.018,Q);k.pole([[x*.265,.41,-.28],[x*.245,.38,.24]],.015,Q);k.pole([[x*.265,.14,-.29],[x*.25,.14,.29]],.01,Q);k.plank(x*.27,.635,-.03,.085,.024,.66,{wear:.003,colour:F})}
      for(const [y,z,w] of [[.41,-.28,.265],[.38,.24,.245],[.14,-.29,.265],[1.12,.46,.2]])k.pole([[-w,y,z],[w,y,z]],.015,Q);
      k.grid(26,26,(u,v)=>[(u-.5)*.5,.415-.03*v-.035*Math.sin(u*Math.PI)*Math.sin(v*Math.PI),-.275+.51*v],cane,{plain:true});k.grid(26,26,(u,v)=>[(u-.5)*(.48-.1*v),.42+.68*v,.225+.02*v+.21*v*v+.045*Math.sin(u*Math.PI)*Math.sin(v*Math.PI)],cane,{plain:true});
      parts.push(looked(stand(k,chair,0xb2b4b8,'cane'),{}));craft.shade([[ROOM.cx+2.6,z1+1.6,.45,.45,.8],[ROOM.cx+1.6,z1+1.7,.42,.45,.8]],root,.013,SHADE)}

    // Grass along the wall and down the slope, flax, which brought the navy here, and pots of fern on the verandah.
    function grow(){
      const {cx}=ROOM,C=craft,r=chance(1774),tones=[0x93a274,0x7a8c62,0xa8a476,0x68805a],far=[],spot=(x,n)=>[cx+x,bankY(x,n)-.05,z1-n];
      for(let i=0;i<300;i++){const a=r(1.2,5.08),m=r(4.2,23),x=Math.sin(a)*m,n=Math.cos(a)*m;if(Math.abs(x)<5&&n>-3.6||Math.abs(x)<.6&&n>-11)continue;far.push([...spot(x,n),r(0,6.3),0,0,r(.3,.75)*(.7+m/40),tones[Math.floor(r(0,4))]])}
      for(let i=0;i<90;i++){const x=r(-8.6,8.6);if(Math.abs(x)<GATE+.3)continue;far.push([...spot(x,-10+(i%2?.36:-.36)),r(0,6.3),0,0,r(.3,.6),tones[i%4]])}for(let i=0;i<46;i++)far.push([...spot(r(-4.7,4.7),-3.5-r(0,.2)),r(0,6.3),0,0,r(.3,.5),tones[i%4]]);
      const tuft=C.kit();for(let i=0;i<18;i++){const a=i*2.4,l=.45+.4*((i*7)%9)/8;tuft.blade([Math.cos(a)*.06,0,Math.sin(a)*.06],[Math.cos(a)*(.3+.3*(i%3)),1.1,Math.sin(a)*(.3+.3*(i%3))],l,.014,.26,0x56683a,i%6?0x8a9a5c:0xa39c66,2)}
      C.many(own(tuft.geometry()),far,outside,'norfolk-grass').raycast=()=>{};
      const flax=C.kit();for(let i=0;i<30;i++){const a=i*2.4,l=1.0+.5*((i*7)%11)/10,o=.15+.5*(i/30);flax.blade([Math.cos(a)*.1*(i/30+.3),-.03,Math.sin(a)*.1*(i/30+.3)],[Math.cos(a)*o,1,Math.sin(a)*o],l,.034,.1+.34*(i/30),0x34482a,i%5?0x64784a:0x7a7a50,4)}
      const beds=[];for(const [x,n,s] of [[-6.4,-9.4,1],[-7.4,-9,.8],[5.9,-9.4,1],[7.6,-9.2,.9],[-6.2,-3.6,.9],[6.1,-4.2,1],[9.5,-13,1],[-10,-14,1.1]])beds.push([...spot(x,n),r(0,6),0,0,s,0x8e9a86]);C.many(own(flax.geometry()),beds,outside,'norfolk-flax').raycast=()=>{};
      const pots=C.kit(cx,.3,zv-.4),fern=C.kit();for(const s of [-1,1]){const x=cx+s*3.95,z=zv-.52;pots.lathe(x,0,z,[[0,.01],[.12,.01],[.13,0],[.165,.24],[.185,.25],[.185,.3],[.16,.3],[.15,.26],[0,.255]],0x6b4a38,{sides:18,plain:true,wobble:.02});block(x,z,.42,.42)}stand(pots,root,0xacb0b6,'pots');
      for(let i=0;i<24;i++){const a=i*2.4,lift=1.3-.9*(i/24),D=[Math.cos(a),lift,Math.sin(a)],L=.62+.2*((i*5)%7)/6;fern.pole([0,.35,.7,1].map(t=>[D[0]*L*t*.8,L*(lift*t*.8-.75*t*t),D[2]*L*t*.8]),.004,{sides:3,colour:0x3a3a22,wobble:0});for(let j=1;j<11;j++){const t=j/11,p=[D[0]*L*t*.8,L*(lift*t*.8-.75*t*t),D[2]*L*t*.8];for(const s of [-1,1])fern.blade(p,[-D[2]*s+D[0]*.5,.1,D[0]*s+D[2]*.5],.17*Math.sin(.4+2.6*t),.016,.2,0x35502b,0x66804a,1)}}
      C.many(own(fern.geometry()),[-1,1].map((s,i)=>[cx+s*3.95,.28,zv-.52,i,0,0,1,i?0x9aa894:0x8e9c88]),root,'norfolk-fern').raycast=()=>{};C.shade([-1,1].map(s=>[cx+s*3.95,zv-.52,.3,.3,.8]),root,.013,SHADE)}
    // Two of the island's pines, near enough to walk to: a mast, and tiers of boughs that turn up at their ends.
    function growPines(){
      const {cx}=ROOM,C=craft,r=chance(1778),mast=C.kit(cx,0,z1+7),bough=C.kit();bough.pole([[0,0,0],[.35,-.05,0],[.7,-.03,0],[1,.09,0]],v=>.018*(1-v*.7),{sides:3,colour:0x3c4a30});for(let i=0;i<40;i++){const t=.12+.88*i/40,y=t<.7?-.05+.03*(t-.35):-.03+(t-.7)*.4,s=i%2?1:-1;for(const lift of [.5,1.1])bough.blade([t,y,0],[.7,lift,s*(1.15-lift*.45)],.25*(1.15-t*.45),.042,.05,0x24381f,i%3?0x46603a:0x3a5432,1)}
      const boughs=[];for(const [x,n,ht] of [[11,-9.5,11],[-13.5,-6,12.5]]){const b=bankY(x,n),X=cx+x,Zp=z1-n;mast.pole(Array.from({length:9},(_,i)=>[X,b-.1+ht*i/8,Zp]),v=>.17*(1-v)+.02,{sides:8,colour:0x4b4a42,wobble:.12});const m=Math.round(ht*1.75);for(let i=0;i<m;i++){const t=(i+.4)/m,l=ht*.215*Math.pow(1-t,.78)+.2,turn=r(0,6.3);for(let j=0;j<6;j++)boughs.push([X,b+ht*(.13+.86*t)+r(-.05,.05),Zp,turn+j*Math.PI/3+r(-.12,.12),0,0,l*r(.88,1.08),[0xffffff,0xdde2c8,0xc8d0b8][j%3]])}}
      stand(mast,outside,0xb8babc,'masts');C.many(own(bough.geometry()),boughs,outside,'norfolk-pines').raycast=()=>{}}

    // The view, and over the bay the same water with the tide in (`TIDE_AT`: the piece of the picture it is, as the script has it).
    const TIDE_AT={a:112,b:262,t:462,f:630},REEF=[166,226,-.158,-.094],turnTo=deg=>deg*Math.PI/180;
    const patch=(nu,nv,at,extra)=>{const P=[],U=[],C=[],I=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const [p,uv,a]=at(i/nu,j/nv);P.push(...p);U.push(...uv);C.push(1,1,1,a)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*(nu+1)+i,b=a+nu+1;I.push(a,b,a+1,b,b+1,a+1)}const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(U,2));g.setAttribute('color',new THREE.Float32BufferAttribute(C,4));g.setIndex(I);return g};
    function paintedView(){
      const {cx}=ROOM,g=new THREE.Group();g.position.set(cx,0,z1);outside.add(g);
      const dusk=own(canvasTexture((c,W,H)=>{const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#5a6e8a');s.addColorStop(.4,'#9aa2a8');s.addColorStop(HORIZON-.005,'#b4a896');s.addColorStop(HORIZON+.005,'#4a6474');s.addColorStop(.7,'#56642f');s.addColorStop(1,'#5e6c34');c.fillStyle=s;c.fillRect(0,0,W,H)},16,512)),air=own(new THREE.MeshBasicMaterial({map:dusk,side:THREE.BackSide,fog:false,color:VIEW_DIM}));
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,128,1,true,-Math.PI,Math.PI*2)),air,0,EYE+PANO*(HORIZON-.5),0,g);ring.name='norfolk-view';ring.raycast=()=>{};
      const high=own(canvasTexture((c,W,H)=>{const a=c.createLinearGradient(0,0,0,H);a.addColorStop(0,'#4a5e7c');a.addColorStop(1,'#5a6e8a');c.fillStyle=a;c.fillRect(0,0,W,H)},64,64)),dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:high,side:THREE.BackSide,fog:false,color:VIEW_DIM})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const Q=R-.1,on=(deg,sl,q=Q)=>[Math.sin(turnTo(deg))*q,EYE+sl*q,-Math.cos(turnTo(deg))*q],{a,b,t,f}=TIDE_AT,edge=(u,m)=>Math.min(1,Math.min(u,1-u)/m);
      const mat=own(new THREE.MeshBasicMaterial({color:VIEW_DIM,vertexColors:true,transparent:true,opacity:0,depthWrite:false,side:THREE.DoubleSide,fog:false}));
      water=add(patch(64,8,(u,v)=>{const row=t+(f-t)*v;return [on(a+(b-a)*u,HORIZON-row/768),[u,1-v],Math.min(edge(u,.03),edge(v,.05))]}),mat,0,0,0,g);water.name='norfolk-tide';water.visible=false;water.raycast=()=>{};water.renderOrder=1;
      // The reef answers a look from the verandah. The library asks where a thing stands, and how far off it is: this one stands by the rail,
      // though its shape is out in the bay. (Until 27 December 2026 it stood in the bay, too far off for any reader to find the Sirius.)
      const near=[cx-.6,1.2,zv+.2],shape=patch(12,1,(u,v)=>{const p=on(REEF[0]+(REEF[1]-REEF[0])*u,REEF[2]+(REEF[3]-REEF[2])*v,R-1);return [[p[0]+cx-near[0],p[1]-near[1],p[2]+z1-near[2]],[u,v],1]});
      const reef=add(shape,own(new THREE.MeshBasicMaterial({visible:false,side:THREE.DoubleSide})),...near,root);reef.name='norfolk-reef';mark(reef,{performanceDynamic:true,type:'norfolk-reef',title:CARDS.reef[0],author:CARDS.reef[1],action:'LOOK',reach:40});reefs=reef;
      // The Sirius, on the reef's outer edge, about as large as she would look from here.
      const tex=own(canvasTexture(drawSirius,768,576)),w=4.6,deg=199,p=on(deg,-.113,R-.5);ship=add(own(new THREE.PlaneGeometry(w,w*.75)),own(new THREE.MeshBasicMaterial({map:tex,transparent:true,opacity:0,depthWrite:false,fog:false,color:0xa2a2a2,side:THREE.DoubleSide})),p[0],p[1]+w*.75*.33,p[2],g);ship.rotation.y=-turnTo(deg);ship.name='norfolk-sirius';ship.raycast=()=>{};ship.visible=false;ship.renderOrder=2;
      // Each picture is fetched once; the big one runs north, east, south, west, and the ring is seen from inside.
      const load=(file,then)=>{try{new THREE.TextureLoader().load(pictures+file,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;own(texture);then(texture)})}catch(e){}};
      load('norfolk-view.jpg',x=>{x.wrapS=THREE.RepeatWrapping;x.repeat.x=-1;air.map=x;air.needsUpdate=true});load('norfolk-tide.jpg',x=>{mat.map=x;mat.needsUpdate=true;if(water)water.visible=true})}
    // As Raper drew her: over on her side with her head to the right, sails and rigging all abroad, and the surf breaking on her.
    function drawSirius(c,W,H){
      const n=chance(1790);c.clearRect(0,0,W,H);c.save();c.translate(W*.5,H*.66);c.rotate(.13);c.scale(W/768,W/768);c.lineCap='round';
      const deck=x=>-34-.00034*(x+40)*(x+40)*(x<0?1.25:1)+0,mast=(x,h,lean)=>{const at=t=>[x+lean*t,deck(x)-h*t];c.strokeStyle='#4a3c2b';for(const [a,b,w] of [[0,.45,8],[.4,.78,5.5],[.72,1,3.2]]){c.lineWidth=w;c.beginPath();c.moveTo(...at(a));c.lineTo(...at(b));c.stroke()}c.strokeStyle='rgba(46,40,34,.6)';c.lineWidth=1.1;for(const [t,s] of [[.45,46],[.45,-46],[.78,30],[.78,-30]])for(let i=0;i<5;i++){c.beginPath();c.moveTo(...at(t));c.lineTo(x+s*(.45+.15*i),deck(x+s)+4);c.stroke()}return at};
      const sail=(at,t0,t1,w,lit,torn)=>{const [ax,ay]=at(t1),[bx,by]=at(t0);c.strokeStyle='#4a3c2b';c.lineWidth=4;c.beginPath();c.moveTo(ax-w*.62,ay+8);c.lineTo(ax+w*.62,ay-8);c.stroke();const g=c.createLinearGradient(ax-w*.6,0,ax+w*.7,0);g.addColorStop(0,lit?'#cfc3a4':'#a99f88');g.addColorStop(.55,lit?'#b3a88d':'#8e8674');g.addColorStop(1,'#7c7566');c.fillStyle=g;c.beginPath();c.moveTo(ax-w*.58,ay+9);c.lineTo(ax+w*.58,ay-6);c.quadraticCurveTo(bx+w*.95,(ay+by)/2,bx+w*.62,by-10);if(torn){c.lineTo(bx+w*.4,by-34);c.lineTo(bx+w*.22,by-6);c.lineTo(bx-w*.05,by-44)}else c.quadraticCurveTo(bx+w*.1,by-28,bx-w*.5,by-4);c.quadraticCurveTo(bx-w*.3,(ay+by)/2,ax-w*.58,ay+9);c.fill();c.strokeStyle='rgba(60,54,44,.4)';c.lineWidth=1.2;for(let i=1;i<6;i++){const u=i/6;c.beginPath();c.moveTo(ax-w*.58+w*1.16*u,ay+9-15*u);c.quadraticCurveTo((ax+bx)/2-w*.3+w*1.1*u,(ay+by)/2,bx-w*.5+w*1.1*u,by-12);c.stroke()}};
      // spars and sails, then the hull before them
      const mizen=mast(-150,190,34),main=mast(-28,272,30),fore=mast(110,244,40);sail(mizen,.42,.76,52,true);sail(main,.44,.78,86,true,true);sail(main,.76,.95,56,true);sail(fore,.42,.76,78,false);sail(fore,.02,.38,92,true,true);
      c.strokeStyle='#4a3c2b';c.lineWidth=6;c.beginPath();c.moveTo(205,-52);c.lineTo(322,-104);c.stroke();c.lineWidth=1.2;c.strokeStyle='rgba(46,40,34,.7)';for(const [x,y] of [[250,-72],[318,-102]]){c.beginPath();c.moveTo(x,y);c.lineTo(...fore(x>300?.98:.76));c.stroke()}c.fillStyle='#b8ad92';c.beginPath();c.moveTo(312,-100);c.quadraticCurveTo(230,-128,190,-196);c.quadraticCurveTo(214,-96,222,-62);c.fill();
      const side=c.createLinearGradient(0,-80,0,60);side.addColorStop(0,'#5a4a30');side.addColorStop(.4,'#3c3024');side.addColorStop(1,'#1d1a17');c.fillStyle=side;c.beginPath();c.moveTo(-232,-88);c.lineTo(-226,-60);for(let x=-220;x<=200;x+=20)c.lineTo(x,deck(x));c.lineTo(224,-60);c.quadraticCurveTo(216,10,176,62);c.lineTo(-190,62);c.quadraticCurveTo(-224,20,-232,-88);c.fill();
      c.strokeStyle='#a08648';c.lineWidth=11;c.beginPath();for(let x=-222;x<=214;x+=16)c[x===-222?'moveTo':'lineTo'](x,deck(x)+24);c.stroke();c.fillStyle='#211b15';for(let i=0;i<11;i++){const x=-196+i*36;c.fillRect(x,deck(x)+18,14,12)}c.strokeStyle='rgba(190,170,120,.5)';c.lineWidth=2;for(const o of [3,40]){c.beginPath();for(let x=-226;x<=216;x+=16)c[x===-226?'moveTo':'lineTo'](x,deck(x)+o);c.stroke()}c.fillStyle='#8a7440';for(let i=0;i<4;i++)c.fillRect(-222+i*12,-74,8,10);c.restore();
      // the surf, breaking on her weather side
      for(let i=0;i<240;i++){const u=n(),x=W*(.06+.88*u),hump=Math.exp(-(((u-.26)/.14)**2))*.12+Math.exp(-(((u-.72)/.16)**2))*.07,y=H*(.79-hump*n()+.05*n()),q=5+n()*22,f=c.createRadialGradient(x,y,1,x,y,q),s=Math.floor(196+n()*46),al=.4*Math.min(1,Math.min(u,1-u)*7);f.addColorStop(0,`rgba(${s},${s},${s-8},${al})`);f.addColorStop(1,`rgba(${s},${s},${s-8},0)`);c.fillStyle=f;c.fillRect(x-q,y-q,q*2,q*2)}}
    function finish(){
      const {cx,cz}=ROOM;
      // The low sun in the west, over Flagstaff Hill, and the lamp.
      lights(cx-30,cz-6);if(wasFound())leaveBook();placeVisitorsBook?.({parent:root,x:cx-2.4,z:cz+1.55,mark,own,wood:std({color:0x3a271b,roughness:.8})});scene.add(root)}

    // ---------- the room and the verandah ----------
    function build(){
      root=new THREE.Group();root.name='norfolk';root.position.y=LIFT;const {cx,cz,w,d,h}=ROOM;dims.clear();craft=window.createIslandCamp?.({THREE,canvasTexture,own,seed:1790})||null;if(craft)return planByHand();
      let k=23;const r=()=>(k=(k*9301+49297)%233280)/233280;
      const stoneTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#cbbf9e';c.fillRect(0,0,W,H);let y=0;while(y<H){const sh=30+r()*10;let x=-r()*40;while(x<W){const sw=50+r()*30,v=186+r()*26;c.fillStyle=`rgb(${v},${v-10},${v-34})`;c.fillRect(x+2,y+2,sw-4,sh-4);x+=sw}y+=sh}},256,256));
      stoneTex.wrapS=stoneTex.wrapT=THREE.RepeatWrapping;stoneTex.repeat?.set?.(3,1.2);
      const floorTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#7a5a3a';c.fillRect(0,0,W,H);for(let x=0;x<W;x+=28){c.fillStyle=`rgba(${30+((x*7)%30)},20,10,.4)`;c.fillRect(x,0,2,H)}},256,256));
      floorTex.wrapS=floorTex.wrapT=THREE.RepeatWrapping;floorTex.repeat?.set?.(4,3);
      const stone=std({color:0xd8ccae,map:stoneTex,roughness:.95}),plaster=std({color:0xd6cfbc,roughness:.95}),floor=std({color:0x9a7a5a,map:floorTex,roughness:.85}),
        wood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),white=std({color:0xeeeae0,roughness:.8}),roof=std({color:0x5a5e60,roughness:.8});
      // Floors: the room's boards, the verandah's flags, and grass below the rail.
      box(w,.3,d,floor,cx,-.149,cz,root);box(w+1,.3,VER,std({color:0x9a9488,roughness:.95}),cx,-.15,z1+VER/2,root);
      box(w+6,.3,5,std({color:0x3e6a34,roughness:1}),cx,-.5,zv+2.5,root);
      // Walls: north, west and east of stone, plastered inside; the south wall with a wide doorway onto the verandah and a
      // sash window either side.
      const T=.4;
      for(const [ww,hh,dd,x,z,ix,iz] of [[w+T,h,T,cx,z0,0,1],[T,h,d,x0,cz,1,0],[T,h,d,x1,cz,-1,0]]){box(ww,hh,dd,stone,x,hh/2,z,root);box(ix?.02:ww-T,hh,iz?.02:dd,plaster,x+ix*(T/2+.011),hh/2,z+iz*(T/2+.011),root)}
      const dl=DOOR.x-DOOR.w/2,dr=DOOR.x+DOOR.w/2,piece=(a,b,y0,y1)=>{box(b-a,y1-y0,T,stone,(a+b)/2,(y0+y1)/2,z1,root);box(b-a,y1-y0,.02,plaster,(a+b)/2,(y0+y1)/2,z1-T/2-.011,root)};
      piece(x0-T/2,dl,0,h);piece(dr,x1+T/2,0,h);piece(dl,dr,2.5,h);
      for(const wx of [cx-2.6,cx+2.6]){const glass=add(own(new THREE.PlaneGeometry(1.1,1.5)),own(new THREE.MeshBasicMaterial({color:0xd8dccf,transparent:true,opacity:.35,fog:false})),wx,1.55,z1-T/2-.02,root);glass.rotation.y=Math.PI;
        for(const fx of [-.56,0,.56])box(.05,1.6,.05,white,wx+fx,1.55,z1-T/2-.03,root);for(const fy of [.78,1.55,2.32])box(1.16,.05,.05,white,wx,fy,z1-T/2-.03,root)}
      box(w+.8,.2,d+.8,white,cx,h+.1,cz,root);for(const side of [-1,1]){const slope=box(w+1,.18,d/2+.8,roof,cx,h+.75,cz+side*(d/4+.2),root);slope.rotation.x=side*.55}
      // The verandah: posts, a roof, and a rail along its edge.
      for(const px of [x0-.3,cx-2,cx+2,x1+.3])box(.16,2.6,.16,white,px,1.3,zv-.12,root);box(w+1,.12,VER+.2,roof,cx,2.65,z1+VER/2,root);
      const railData=card('verandah');for(const part of [box(w+1,.06,.06,white,cx,1.0,zv-.12,root),box(w+1,.06,.06,white,cx,.55,zv-.12,root)])mark(part,railData);
      // Inside: the sign, the shelves on the side walls, the pictures, the table with the bottle home.
      mark(sign(root,'NORFOLK ISLAND','Kingston, a house on Quality Row',2.6,.42,cx,2.55,z0+.22),card('sign'));
      const {groups}=catalogue(),geometry=own(new THREE.BoxGeometry(.62,.86,.12)),ROWS=[1.05,1.95],length=3.6;
      for(const group of groups){
        const per=group.books.length>3?Math.ceil(group.books.length/2):Math.max(1,group.books.length),step=Math.min(1.0,(length-.3)/Math.max(1,per));
        const side=group.wall==='west'?1:-1,sx=group.wall==='west'?x0+.34:x1-.34,yaw=side*Math.PI/2;
        group.books.forEach((book,i)=>{const row=i<per?0:1,n=row?group.books.length-per:per,col=row?i-per:i,offset=(col-(n-1)/2)*step;placeBook(book,{x:sx,y:ROWS[row],z:cz+offset,yaw},geometry,group.key)});
        const rows=group.books.length>per?ROWS:ROWS.slice(0,1);for(const y of rows)box(.34,.05,length,wood,sx-side*.02,y-.46,cz,root);block(sx,cz,.7,length+.2);
        const label=sign(root,group.name,group.sub,2.2,.36,group.wall==='west'?x0+.22:x1-.22,rows.at(-1)+.66,cz);label.rotation.y=yaw;mark(label,card(`shelf_${group.key}`));
      }
      hang('sirius',cx-2.3,1.75,z0+.22,0,1.1);hang('government',cx+2.3,1.75,z0+.22,0,1.0);
      hang('convicts',x0+.22,2.65,cz-1.6,Math.PI/2,.62);hang('kingston',x0+.22,2.65,cz+1.6,Math.PI/2,.5);hang('beach',x1-.22,2.65,cz-1.6,-Math.PI/2,.5);hang('gaol',x1-.22,2.65,cz+1.6,-Math.PI/2,.5);
      const plate=(key,x,z,yaw)=>{const p=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),x,1.45,z,root);p.rotation.y=yaw;mark(p,card(key))};
      plate('cook',cx-1.15,z0+.22,0);plate('first',cx+1.15,z0+.22,0);plate('second',dl-.6,z1-.22,Math.PI);plate('kingston',dr+.6,z1-.22,Math.PI);
      buildTable(cx,cz-.3,wood);buildVerandah(wood,white);buildView();
      // The low sun in the west, and the lamp.
      lights(cx-30,cz+16);
      if(wasFound())leaveBook();
      placeVisitorsBook?.({parent:root,x:cx-2.4,z:cz+1.6,mark,own});
      scene.add(root);
    }
    function lights(x,z){
      const {cx,cz}=ROOM,sun=new THREE.DirectionalLight(0xffd8a8,1.1);sun.userData.shines=()=>contains(player.pos.x,player.pos.z);sun.position.set(x,8,z);sun.target.position.set(cx,0,cz+2);root.add(sun);root.add(sun.target);
      lamp=new THREE.PointLight(0xffd9a0,.8,9,2);lamp.position.set(cx,2.4,cz-.3);root.add(lamp)}
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,norfolk:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}
    function hang(key,x,y,z,yaw,width){
      const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;root.add(g);const p=PICTURES[key],height=width*p.ratio;
      const data={type:'norfolk-picture',picture:key,title:p.title,author:CARDS[p.card][1],action:'LOOK CLOSELY'};
      const frame=mark(box(width+.1,height+.1,.04,MAT.darkWood||std({color:0x2c1c12,roughness:.6}),0,0,0,g),data);
      const mat=std({color:0x9a927f,roughness:.9}),sheet=mark(add(own(new THREE.PlaneGeometry(width,height)),mat,0,0,.025,g),data);
      try{new THREE.TextureLoader().load(`${pictures}${p.file}-wall.jpg`,texture=>{if(!root)return texture.dispose?.();texture.colorSpace=THREE.SRGBColorSpace;own(texture);mat.map=texture;mat.color?.set?.(0xd8d4c8);mat.needsUpdate=true;
        const image=texture.image;if(image?.width&&image?.height){const k=image.height/image.width/p.ratio;sheet.scale.y=k;frame.scale.y=(height*k+.1)/(height+.1)}})}catch(e){}
      return g}
    // The table with the lamp and the bottle home, and two chairs that are the library's seats.
    function buildTable(x,z,wood){
      const g=new THREE.Group();g.position.set(x,0,z);root.add(g);
      if(craft)craftTable(g);else{box(1.5,.05,.85,wood,0,.76,0,g);for(const [lx,lz] of [[-.66,-.36],[.66,-.36],[-.66,.36],[.66,.36]])box(.06,.75,.06,wood,lx,.375,lz,g);
      add(own(new THREE.CylinderGeometry(.06,.05,.18,12,1,true)),std({color:0xfff4d6,emissive:0xffc070,emissiveIntensity:1.3,transparent:true,opacity:.8}),-.5,.88,-.1,g)}
      const glass=std({color:0xd9efe6,transparent:true,opacity:.22,roughness:.05,metalness:.1,depthWrite:false}),exit={type:'norfolk-exit',title:'Back to the Long Corridor',author:'Into the bottle, and out again on the shelf in the Long Corridor, towards the Grand Hall.',action:'RETURN'};
      const b=new THREE.Group();b.position.set(.3,.88,0);g.add(b);const body=add(own(new THREE.CylinderGeometry(.085,.085,.38,18,1,true)),glass,0,0,0,b);body.rotation.z=Math.PI/2;
      const neck=add(own(new THREE.CylinderGeometry(.028,.032,.12,10,1,true)),glass,-.25,0,0,b);neck.rotation.z=Math.PI/2;add(own(new THREE.CylinderGeometry(.026,.022,.05,10)),std({color:0x9a7448,roughness:.9}),-.33,0,0,b).rotation.z=Math.PI/2;
      const hull=box(.12,.022,.035,std({color:0x3b2414,roughness:.6}),-.04,-.03,0,b);box(.003,.1,.003,std({color:0x5a3a1e}),-.04,.02,0,b);add(own(new THREE.PlaneGeometry(.05,.05)),std({color:0xf1e9d4,side:THREE.DoubleSide}),-.04,.02,.003,b);
      box(.4,.03,.12,wood,0,-.1,0,b);
      const plateTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#caa15a';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=4;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 26px Georgia';c.fillText('THE LONG CORRIDOR',W/2,40);c.font='italic 18px Georgia';c.fillText('towards the Grand Hall',W/2,68)},400,86));
      const label=add(own(new THREE.PlaneGeometry(.34,.075)),std({map:plateTex,roughness:.5,metalness:.3}),0,-.1,.065,b);
      const signTex=own(canvasTexture((c,W,H)=>{c.fillStyle='#c9a057';c.fillRect(0,0,W,H);c.strokeStyle='#6b4d22';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 40px Georgia';c.fillText('THE WAY HOME',W/2,66);c.font='italic 32px Georgia';c.fillText('look into the bottle',W/2,112);c.font='bold 28px Georgia';c.fillText('THE LONG CORRIDOR',W/2,150)},420,180));
      const signMat=std({map:signTex,roughness:.45,metalness:.35}),brassMat=std({color:0xb08d3a,metalness:.6,roughness:.4}),signParts=[];
      for(const side of [1,-1]){const face=add(own(new THREE.PlaneGeometry(.36,.155)),signMat,0,.12,-.13+side*.004,b);if(side<0)face.rotation.y=Math.PI;signParts.push(face)}
      signParts.push(box(.37,.165,.006,brassMat,0,.12,-.13,b),box(.012,.14,.012,brassMat,0,-.03,-.13,b),box(.09,.012,.05,brassMat,0,-.1,-.13,b));
      for(const part of [body,neck,hull,label,...signParts])mark(part,exit);
      block(x,z,1.7,1.05);
      for(const side of [-1,1]){const chair=new THREE.Group();chair.position.set(x+side*1.1,0,z);chair.rotation.y=side*Math.PI/2;root.add(chair);
        const parts=craft?[craftChair(chair)]:[box(.44,.04,.42,wood,0,.46,0,chair),box(.44,.55,.035,wood,0,.8,.2,chair)];if(!craft)for(const [lx,lz] of [[-.19,-.18],[.19,-.18],[-.19,.18],[.19,.18]])box(.035,.46,.035,wood,lx,.23,lz,chair);
        block(x+side*1.1,z,.5,.5);registerSeat?.(parts,chair,new THREE.Vector3(0,1.18,-.05),side*Math.PI/2,{title:'A chair at the table',author:'Sit in the house at Kingston and read one of the island’s books.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part)}
    }
    // The verandah: a small table (where the book is left) and a cane chair, and the plate on the chaplain's address.
    function buildVerandah(wood,white){
      const {cx}=ROOM;table=new THREE.Group();table.position.set(cx+2.6,0,z1+1.6);root.add(table);
      if(!craft){box(.7,.04,.7,white,0,.7,0,table);box(.06,.7,.06,white,0,.35,0,table)}block(cx+2.6,z1+1.6,.8,.8);
      const chair=new THREE.Group();chair.position.set(cx+1.6,0,z1+1.7);chair.rotation.y=Math.PI;root.add(chair);
      const parts=[];if(craft)craftVerandah(chair,parts);else parts.push(box(.5,.05,.5,std({color:0xb89a64,roughness:.9}),0,.44,0,chair),box(.5,.6,.05,std({color:0xb89a64,roughness:.9}),0,.78,.24,chair));if(!craft)for(const [lx,lz] of [[-.21,-.2],[.21,-.2],[-.21,.2],[.21,.2]])box(.04,.44,.04,wood,lx,.22,lz,chair);
      block(cx+1.6,z1+1.7,.55,.55);registerSeat?.(parts,chair,new THREE.Vector3(0,1.18,-.05),Math.PI,{title:'A chair on the verandah',author:'Sit and watch the bay.',bookIds:books.map(b=>b.userData.book.id)});for(const part of parts)ours.push(part);
      if(craft)return;const p=add(own(new THREE.PlaneGeometry(.42,.26)),std({color:0xb08d3a,metalness:.6,roughness:.4}),cx-2.6,1.45,z1+.22,root);mark(p,card('johnson'));
    }
    // The view: south over the lawns and the pines to Slaughter Bay, its reef, and Nepean and Phillip Islands; the hills and
    // more pines behind the house to the north. The bay's water is a pane of its own, which draws back off the reef at low
    // tide; the Sirius, as Raper painted her, waits on the reef, hidden until she is seen.
    function buildView(){
      const {cx}=ROOM;
      const pano=own(canvasTexture((c,W,H)=>{c.translate(W,0);c.scale(-1,1);// seen from inside: drawn mirrored. North at 0 and W, east at W/4, south at W/2, west at 3W/4.
        let k=47;const r=()=>(k=(k*9301+49297)%233280)/233280,hz=H*HORIZON;
        const sky=c.createLinearGradient(0,0,0,hz);sky.addColorStop(0,'#4a5e86');sky.addColorStop(.6,'#c8a890');sky.addColorStop(1,'#f0c896');c.fillStyle=sky;c.fillRect(0,0,W,H);
        const sx=W*.72;const glow=c.createRadialGradient(sx,hz-H*.05,4,sx,hz-H*.05,W*.12);glow.addColorStop(0,'rgba(255,226,170,1)');glow.addColorStop(1,'rgba(255,190,130,0)');c.fillStyle=glow;c.fillRect(0,0,W,hz);
        // The sea from east through south to west.
        const sea=c.createLinearGradient(0,hz,0,H);sea.addColorStop(0,'#4a7a96');sea.addColorStop(1,'#2a4e66');c.fillStyle=sea;c.fillRect(W*.15,hz,W*.7,H-hz);
        // Phillip Island, high and red-brown, to the south; Nepean, low and pale, nearer and east of it.
        c.fillStyle='#8a5a44';c.beginPath();c.moveTo(W*.46,hz);c.quadraticCurveTo(W*.49,hz-H*.09,W*.52,hz-H*.07);c.quadraticCurveTo(W*.55,hz-H*.04,W*.57,hz);c.fill();
        c.fillStyle='#b8a888';c.beginPath();c.ellipse(W*.4,hz+H*.005,W*.025,H*.012,0,Math.PI,0);c.fill();
        // The land, north round to east and west, green with pines.
        const land=(from,to,top,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(W*from,H);for(let t=0;t<=1.0001;t+=.01){const x=from+(to-from)*t;c.lineTo(W*x,hz-H*top*Math.min(1,Math.min(t,1-t)*6)+H*.01*Math.sin(t*31))}c.lineTo(W*to,H);c.fill()};
        land(-.2,.22,.12,'#4e7a40');land(.78,1.2,.12,'#4e7a40');land(-.2,.22,.06,'#3e6a34');land(.78,1.2,.06,'#3e6a34');
        // Norfolk pines: tall, with level tiers, along the shore and over the hills.
        for(let i=0;i<46;i++){const x=W*r(),south=x>W*.3&&x<W*.7,base=south?hz+H*(.1+r()*.06):hz+H*(.02+r()*.05),ht=H*(south?.22+r()*.12:.16+r()*.14);
          c.fillStyle='#1e3a24';c.fillRect(x-1.5,base-ht,3,ht);for(let j=0;j<10;j++){const y=base-ht+j*ht/10,w=5+j*3.2;c.fillRect(x-w,y,w*2,4)}}
        // The lawns of Kingston, near, and the low walls and white buildings of Quality Row along the shore.
        c.fillStyle='#5f8a46';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,H*(.8+.02*Math.sin(x/W*Math.PI*2*5)));c.lineTo(W,H);c.fill();
        for(let i=0;i<9;i++){const x=W*(.2+r()*.6),y=hz+H*(.12+r()*.05),s=10+r()*10;c.fillStyle='#e8e2d2';c.fillRect(x,y,s*2,s);c.fillStyle='#6a6e70';c.fillRect(x-2,y-4,s*2+4,4)}},4096,512));
      const g=new THREE.Group();g.position.set(cx,0,z1);root.add(g);
      const ring=add(own(new THREE.CylinderGeometry(R,R,PANO,64,1,true,-Math.PI,Math.PI*2)),own(new THREE.MeshBasicMaterial({map:pano,side:THREE.BackSide,fog:false})),0,EYE+PANO*(HORIZON-.5),0,g);ring.raycast=()=>{};
      const domeTex=own(canvasTexture((c,W,H)=>{const gr=c.createLinearGradient(0,0,0,H);gr.addColorStop(0,'#3a4a72');gr.addColorStop(1,'#4a5e86');c.fillStyle=gr;c.fillRect(0,0,W,H)},64,64));
      const dome=add(own(new THREE.SphereGeometry(R+.5,32,12,0,Math.PI*2,0,Math.PI/2)),own(new THREE.MeshBasicMaterial({map:domeTex,side:THREE.BackSide,fog:false})),0,EYE+PANO*HORIZON-.4,0,g);dome.raycast=()=>{};
      const under=add(own(new THREE.CircleGeometry(R-.2,48)),own(new THREE.MeshBasicMaterial({color:0x4a6a3a,fog:false})),0,EYE+PANO*(HORIZON-.5)-PANO/2+.05,0,g);under.rotation.x=-Math.PI/2;under.raycast=()=>{};
      // The reef, a pale band in the bay, south-west; the water over it; and the Sirius on it, hidden. All face the house.
      const at=(a,dist,y,w,h,map,opacity)=>{const m=add(own(new THREE.PlaneGeometry(w,h)),own(new THREE.MeshBasicMaterial({map,color:map?0xffffff:0x4a7a96,transparent:true,opacity,depthWrite:false,fog:false})),Math.sin(a)*dist,y,Math.cos(a)*dist,g);m.rotation.y=a+Math.PI;return m};
      const a=-.35,reefTex=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(200,190,160,.95)';for(let i=0;i<40;i++){c.beginPath();c.ellipse(W*(.05+i*.023),H*(.5+.12*Math.sin(i)),W*.03,H*.18,0,0,7);c.fill()}c.fillStyle='rgba(255,255,255,.7)';for(let i=0;i<30;i++)c.fillRect(W*Math.random(),H*.25,6,2)},256,32));
      const reef=at(a,R-2,EYE-1.15,9,.5,reefTex,1);mark(reef,{performanceDynamic:true,type:'norfolk-reef',title:CARDS.reef[0],author:CARDS.reef[1],action:'LOOK'});
      water=at(a,R-2.1,EYE-1.15,9.4,.6,null,.92);water.raycast=()=>{};
      const shipTex=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.save();c.translate(W*.5,H*.7);c.rotate(-.22);c.fillStyle='#2a2018';c.beginPath();c.moveTo(-W*.36,0);c.lineTo(W*.36,0);c.lineTo(W*.3,H*.12);c.lineTo(-W*.3,H*.12);c.fill();
        c.fillStyle='#e8ddc4';c.fillRect(-W*.3,-H*.03,W*.6,H*.03);c.fillStyle='#3a2a1e';for(const mx of [-.18,.02,.2]){c.fillRect(W*mx,-H*.14,4,H*.14)}c.restore();
        c.fillStyle='rgba(255,255,255,.75)';for(let i=0;i<24;i++){c.beginPath();c.ellipse(W*(.1+Math.random()*.8),H*(.78+Math.random()*.1),W*.04,H*.03,0,0,7);c.fill()}},256,128));
      ship=at(a-.04,R-2.3,EYE-.95,3,1.5,shipTex,0);ship.raycast=()=>{};ship.visible=false;
    }
    // In Kingston the book is on the stone above the beach, by the reef itself.
    function onStone(){
      const m=root.getObjectByName('norfolk-land-sirius-stone');root.updateWorldMatrix(true,true);const b=new THREE.Box3().setFromObject(m),g=new THREE.Group();g.position.set((b.min.x+b.max.x)/2,b.max.y-LIFT-.1,(b.min.z+b.max.z)/2);g.userData.lie={x:0,y:.12,z:0,yaw:.4,tilt:-Math.PI/2+.1};root.add(g);return g}
    function leaveBook(){
      const book=catalogue().secret[0];if(!book||tableBook||!table)return;
if(landed){const g=onStone();tableBook=placeBook(book,g.userData.lie,own(new THREE.BoxGeometry(.62,.86,.12)),'secret',g);return}
      tableBook=placeBook(book,{x:0,y:.76,z:0,yaw:.4,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.62,.86,.12)),'secret',table)}

    // ---------- walking ----------
    const inHouse=(x,z)=>x>x0-.6&&x<x1+.6&&z>z0&&z<zv+.2,onSteps=(x,z)=>Math.abs(x-ROOM.cx)<STEP+.1&&z>=zv+.02&&z<zv+.7;
    function contains(x,z){return landed?land.onLand(x-ROOM.cx,z-ROOM.cz):inHouse(x,z)}
    function floorAt(x,z){
      if(!contains(x,z))return null;if(!landed||x>x0-.6&&x<x1+.6&&z>z0-.6&&z<zv+.02)return LIFT;const y=Math.max(.05,land.floorAt(x-ROOM.cx,z-ROOM.cz));
      return onSteps(x,z)?Math.max(y,LIFT+(y-LIFT)*(z-zv)/.7):y}
    const stopped=(x,z,rad)=>blockers.some(b=>x+rad>b.minX&&x-rad<b.maxX&&z+rad>b.minZ&&z-rad<b.maxZ);
    function allowed(x,z){
      if(!contains(x,z))return false;const rad=player.radius||.42;
      if(landed){
        // Down the steps, or anywhere in Kingston but through the house's own walls.
        if(Math.abs(x-ROOM.cx)<STEP-rad+.1&&z>zv-1&&z<zv+1)return true;
        if(z+rad<z0-.3||z-rad>zv+.05||x+rad<x0-.55||x-rad>x1+.55)return !stopped(x,z,rad)&&land.open(x-ROOM.cx,z-ROOM.cz,rad)}
      if(z>z1-.45&&z<z1+.45)return Math.abs(x-DOOR.x)<DOOR.w/2-.3;
      if(z>z1){if(x-rad<x0-.4||x+rad>x1+.4||z+rad>zv-.25)return false}
      else if(x-rad<x0+.22||x+rad>x1-.22||z-rad<z0+.22)return false;
      return !stopped(x,z,rad)}

    // ---------- doing things ----------
    function enter(){
      activate();raiseLand(true);move(ROOM.cx,ROOM.cz+.9,Math.PI);playSample?.('pageTurn',.35,.6);
      showNotice('Norfolk Island, on an autumn evening: a stone house on Quality Row at Kingston, its door open on a verandah, and beyond the gate the whole of the convicts’ town to walk, at a third of its size: go straight ahead, and the signpost across the road shows the ways, to the pier, the gaol, Emily Bay and Bloody Bridge. The bottle you came through is on the table behind you, to take you back.',17);
      analytics?.track('Room Explored',{room:'norfolk'})}
    function leave(){const p=bottles?.standBefore?.('norfolk')||{x:1701,z:-2,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('pageTurn',.35,.6);showNotice('The Long Corridor again, and the bottle back on its shelf.',4)}
    function lookAtReef(){
      if(!tideLow()){showNotice('The tide is in, and the surf breaks over the reef. It goes out again before long.',6);return}
      if(ship){ship.visible=true;shipShow=8}
      if(!wasFound()){try{storage?.setItem(FOUND_KEY,'1')}catch(e){}leaveBook();analytics?.track('Secret Found',{room:'norfolk',secret:'sirius'});showNotice(`${CARDS.secret[0]}. ${landed?CARDS.secret[1].replace('on the verandah table','on the stone above the beach'):CARDS.secret[1]}`,16);return}
      showNotice(`The tide is out, and the reef lies bare where the Sirius struck: ${q('struck')}.`,10)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('norfolk-'))return false;if(land?.interact(object))return true;
      if(data.type==='norfolk-gate'){showNotice(`${data.title}: ${data.author}`,11);return true}
      if(data.type==='norfolk-chart'){const found=land.found,left=land.names.length-found.length,text=`Kingston and the hills behind it, about two and a half kilometres from end to end, set out here at a third of their size and in their true proportions. The rest of Norfolk Island, and Nepean and Phillip Islands, are there to be looked at. ${found.length?`You have found ${found.map(k=>land.places[k][0]).join(', ')}.`:'You have not yet found any of the places on it.'} ${left?`There ${left===1?'is one':`are ${left}`} still to find: the signposts name them.`:'You have found them all.'} The great buildings, the walls and the ruins stand where they stand; the smaller houses have been thinned a little.`,credit='Heights from the Copernicus DEM: © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, reef, roads, walls, houses and names © OpenStreetMap contributors, under the Open Database License.';
        if(openCard)openCard({kicker:'NORFOLK ISLAND',title:'A chart of Kingston',text:`${text}\n\n${credit}`,url:'https://www.openstreetmap.org/copyright'});else showNotice(`${text} ${credit}`,18);return true}
      if(data.type==='norfolk-exit'){leave();return true}
      if(data.type==='norfolk-reef'){lookAtReef();return true}
      if(data.type==='norfolk-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'NORFOLK ISLAND',title:p.title,src:`${pictures}${p.file}.jpg`,caption:data.author,credit:p.credit});else showNotice(`${p.title}: ${data.author}`,12);return true}
      if(data.type==='norfolk-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>320?18:data.author.length>160?13:9);return true}
      return false}

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)build();while(pending.length)pending.shift()();lastNeeded=time}
    // While the reader is only at the bottles' shelf the house is made a piece a frame; looking in finishes it at once.
    function byPieces(){land?.load();if(root&&!pending.length)return false;if(window.libraryMayBuild?.()!==false){if(!root)build();else pending.shift()()}lastNeeded=time;return true}
    function unload(){
      if(!root)return;land?.end();landed=false;outside=null;chartBoard=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;pending.length=0;reefs=null;table=null;tableBook=null;lamp=null;water=null;ship=null;
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      // Built ahead while the reader looks at its bottle on the bottles' shelf, so that looking in does not wait.
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),bay=bottles?.bay,near=!!bay&&bottles.wants?.('norfolk')!==false&&Math.hypot(player.pos.x-bay.x,player.pos.z-bay.z)<3.2;
      if(!inside&&near&&byPieces())return;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(!root)return;raiseLand();if(!inside)return;
      // The water over the reef: thin at low tide, deep at high.
      const f=((t%TIDE)+TIDE)%TIDE/TIDE,depth=.5+.5*Math.cos(f*Math.PI*2);if(water)water.material.opacity=craft?smooth(.12,.8,depth):.15+.8*depth;if(landed){land.tick(t,dt,{scene,ambient});chartBoard?.again();aimReef()}else if(reefs)reefs.visible=player.pos.z>z1-.6;
      if(ship&&shipShow>0){shipShow-=dt;ship.material.opacity=Math.min(1,shipShow>6?(8-shipShow)/2:shipShow/2);if(shipShow<=0)ship.visible=false}}
    // Under the open sky the camera must see to Phillip Island; the boards and flags ring, and the grass does not.
    const sight=(x,z)=>landed&&contains(x,z)?3200:0,surfaceAt=(x,z)=>inHouse(x,z)?(z<z1?'wood':'stone'):land?.floorAt&&Math.abs(land.floorAt(x-ROOM.cx,z-ROOM.cz)-1.15)<.001?'stone':'carpet';
    return {contains,floorAt,allowed,sight,surfaceAt,land,raiseLand,lift:LIFT,gate:GATE,get landed(){return landed},interact,update,enter,leave,activate,unload,catalogue,tideLow,room:ROOM,verandah:VER,door:DOOR,groups:GROUPS,own:OWN,quotes:QUOTES,sources:SOURCES,cards:CARDS,pictures:PICTURES,tide:TIDE,
      get built(){return !!root&&!pending.length},get books(){return books.slice()},get found(){return wasFound()},zoneAt:(x,z)=>contains(x,z)?'norfolk':null};
  };
})();
