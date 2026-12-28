const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8');
const game=fs.readFileSync('game.js','utf8');
const source=fs.readFileSync('crusoe-island.js','utf8');
const ambience=fs.readFileSync('room-ambience.js','utf8');

const craft=fs.readFileSync('island-camp.js','utf8');
// The library's own three.js, with what is given back counted.
const THREE=require('./vendor/three@0.160.1/build/three.min.js'),{Color,PointLight,Object3D}=THREE,Vector=THREE.Vector3,Material=THREE.MeshStandardMaterial;
let disposed=0;for(const kind of [THREE.BufferGeometry,THREE.Material]){const was=kind.prototype.dispose;kind.prototype.dispose=function(){disposed++;return was.call(this)}}

function world({reduced=false,stored=null}={}){
  disposed=0;
  const context={window:{},Math,Date,setTimeout:(fn)=>{fn();return 0},console};vm.createContext(context);vm.runInContext(craft,context);vm.runInContext(source,context);
  const scene=new Object3D();scene.background=new Color(0x251e19);scene.fog={color:new Color(0x251e19),density:.012};
  const moon=new PointLight(new Color(0xbfcfff),1.2,0);moon.position.set(-10,20,10);
  const ambient={color:new Color(0x8a90a8),groundColor:new Color(0x2a1d14),intensity:1.7};
  const player={pos:new Vector(0,0,24),vel:new Vector(),yaw:0,pitch:0,radius:.42};
  const camera={position:new Vector(0,1.72,24),rotation:{set(){}},userData:{}};
  const notices=[],sounds=[],interactables=[],store={value:stored};
  const texture=()=>new THREE.Texture();
  const books={521:'Robinson Crusoe',120:'Treasure Island',1268:'The Mysterious Island',46597:'In Search of the Castaways',829:'Gulliver’s Travels',159:'The Island of Doctor Moreau',421:'Kidnapped',2701:'Moby-Dick',164:'Twenty Thousand Leagues',3704:'The Voyage of the Beagle',103:'Around the World in Eighty Days'};
  const island=context.window.createCrusoeIsland({THREE,scene,MAT:{wood:new Material(),wood2:new Material(),darkWood:new Material(),brass:new Material()},player,camera,interactables,
    canvasTexture:texture,bookMaterial:()=>new Material(),findBook:id=>books[id]&&{id,title:books[id]},showNotice:text=>notices.push(text),playSample:()=>{},sound:(...a)=>sounds.push(a),noise:()=>{},
    move:(x,z,yaw)=>{player.pos.set(x,0,z);player.yaw=yaw},fade:()=>{},renderer:{toneMappingExposure:1.95},ambient,moon,isReducedMotion:()=>reduced,
    storage:{getItem:()=>store.value,setItem:(k,v)=>{store.value=v}}});
  let t=0;const run=(seconds,step=.05)=>{for(let s=0;s<seconds;s+=step){t+=step;island.update(t,step)}};
  const lights=()=>{let n=0;scene.traverse(o=>{if(o.isPointLight)n++});return n};
  const find=type=>interactables.find(o=>o.userData.type===type);
  return {island,scene,player,camera,notices,sounds,interactables,moon,ambient,run,lights,find,store};
}

test('the island loads with the library, and its door hangs in the Grand Hall',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert(order.indexOf('crusoe-island.js')>=0&&order.indexOf('crusoe-island.js')<order.indexOf('game.js'));
  assert.match(game,/const crusoeIsland=window\.createCrusoeIsland\?\.\(/);
  assert.match(game,/const isle=crusoeIsland\?\.zoneAt\(x,z\);if\(isle\)return isle;/);
  assert.match(game,/\{title:'Across the water',places:\[\['boathouse','The boathouse'\],\['crusoe-island','Crusoe’s island'\],\['crusoe-grotto','The grotto'\]\]\}/);
  assert.match(game,/gameActive=function\(\)\{return !crusoeIsland\.travelling&&preIsleActive\(\)\}/);
  assert.match(game,/updateLamplight\(t\);crusoeIsland\?\.update\(t,dt\)/);
  assert.match(game,/baseFov=67-\(camera\.userData\.pressing\|\|0\)-\(camera\.userData\.zoom\|\|0\)/);
  assert.match(ambience,/boathouse:\{beds:\[\['waves'/);assert.match(ambience,/'crusoe-island':\{beds:\[\['waves'/);
  const w=world();const door=w.find('isle-door');assert(door,'the door is there from the start');
  assert.equal(w.island.door.yaw,Math.PI);assert(Math.abs(w.island.door.z-30.45)<.01,'on the south wall of the hall');
});

test('nothing is built until the reader walks up to the door, and it is all freed after they leave',()=>{
  const w=world(),doorOnly=w.scene.children.length,doorLights=w.lights();
  w.run(1);assert.equal(w.island.built,false,'the entrance is far enough away not to build it');
  w.player.pos.set(-4.5,0,26);w.run(.2);assert.equal(w.island.built,true);assert.equal(w.island.islandBuilt,false,'the island waits for the boathouse');
  w.island.interact(w.find('isle-door'));w.run(.1);assert.equal(w.island.islandBuilt,false,'a piece a frame, not all at once');w.run(1.5);assert.equal(w.island.islandBuilt,true);assert.equal(w.island.zoneAt(w.player.pos.x,w.player.pos.z),'boathouse');
  assert(w.lights()-doorLights<=4,'three boathouse lanterns and one campfire at most');
  const shelf=[...w.island.books.map(b=>b.userData.book.id)].sort((a,b)=>a-b);assert.deepEqual(shelf,[103,159,164,421,521,829,1268,2701,3704,46597]);
  w.island.interact(w.find('isle-exit'));assert(Math.abs(w.player.pos.z-28.55)<.01);
  w.run(10);assert.equal(w.island.built,true,'kept warm for a while');
  w.player.pos.set(0,0,0);w.run(30);assert.equal(w.island.built,false);
  assert.equal(w.scene.children.length,doorOnly);assert.equal(w.lights(),doorLights);assert(disposed>50);
  assert.equal(w.interactables.filter(o=>!['isle-door','isle-card'].includes(o.userData.type)).length,0,'nothing left to point at but the door and the lifebuoy beside it');
  assert(w.find('isle-door'),'the door in the hall still answers once the boathouse is freed');
});

test('the crossing turns night to sunrise, lands on the island and puts the library’s light back afterwards',()=>{
  const w=world({reduced:true}),moonBefore=w.moon.color.getHex(),skyBefore=w.ambient.color.getHex(),backgroundBefore=w.scene.background.getHex();
  w.player.pos.set(-4.5,0,26);w.run(.2);w.island.interact(w.find('isle-door'));w.run(.2);
  assert.equal(w.island.dawn,0);w.island.interact(w.find('isle-boat'));assert.equal(w.island.travelling,true);
  w.run(7);assert(w.island.dawn>.2&&w.island.dawn<.9,'the sun is coming up halfway over');assert(w.notices.some(n=>n.includes('bright side of my condition')),'the message in the bottle');
  w.run(8);assert.equal(w.island.travelling,false);assert.equal(w.island.landed,true);assert.equal(w.island.zoneAt(w.player.pos.x,w.player.pos.z),'crusoe-island');
  assert.notEqual(w.moon.color.getHex(),moonBefore,'the moonlight has become the sun');assert(w.store.value,'the first landing is remembered for the calendar');
  w.island.interact(w.find('isle-return'));w.run(2);assert.equal(w.island.zoneAt(w.player.pos.x,w.player.pos.z),'boathouse');assert.equal(w.island.dawn,0);
  w.island.interact(w.find('isle-exit'));w.run(.2);
  assert.equal(w.moon.color.getHex(),moonBefore);assert.equal(w.ambient.color.getHex(),skyBefore);assert.equal(w.scene.background.getHex(),backgroundBefore);
});

test('Poll only speaks when spoken to, and the island’s secrets answer the reader',()=>{
  const w=world({reduced:true});w.player.pos.set(-4.5,0,26);w.run(.2);w.island.interact(w.find('isle-door'));w.island.interact(w.find('isle-boat'));w.run(15);
  const before=w.notices.length;w.run(60);assert(!w.notices.slice(before).some(n=>n.startsWith('Poll')),'Poll keeps quiet on her own');assert.equal(w.sounds.filter(s=>s[0]>=1500).length,0);
  w.island.interact(w.find('isle-poll'));assert(w.notices.at(-1).startsWith('Poll: “Poor Robin Crusoe!'));assert(w.sounds.some(s=>s[0]===1500));
  w.island.interact(w.find('isle-calendar'));assert.match(w.notices.at(-1),/30th September 1659/);
  w.island.interact(w.find('isle-footprint'));assert.match(w.notices.at(-1),/print of a man’s naked foot/);
  w.island.interact(w.find('isle-dig'));assert.match(w.notices.at(-1),/Fifteen men on the dead man’s chest/);assert(w.island.books.some(b=>b.userData.book.id===120),'Treasure Island is in the chest');
  w.island.interact(w.find('isle-spyglass'));w.run(1);assert.equal(w.camera.userData.zoom,46);w.run(6);assert.equal(w.camera.userData.zoom,0);
  const lights=w.lights();w.island.interact(w.find('isle-fire'));assert.equal(w.lights(),lights+1,'the signal fire is the only lamp it adds');
  w.run(2);assert.equal(w.island.zoneAt(w.player.pos.x,w.player.pos.z),null,'the smoke is seen, and the reader is home');assert.equal(w.island.landed,false);
});

test('the walkable island keeps the reader on the sand and out of the sea',()=>{
  const w=world({reduced:true});w.player.pos.set(-4.5,0,26);w.run(.2);w.island.interact(w.find('isle-door'));w.run(.2);
  assert.equal(w.island.allowed(-420,330),true);assert.equal(w.island.allowed(-420,318),true,'along the jetty');assert.equal(w.island.allowed(-423,318),false,'not off the side of it');
  assert.equal(w.island.allowed(-420,193),true);assert.equal(w.island.allowed(-420,168),false,'not beyond the beach');assert.equal(w.island.floorAt(-420,190),0);assert.equal(w.island.floorAt(-420,250),null);
  assert.equal(w.island.onSand(-420,190),true);assert.equal(w.island.contains(0,24),false);
});

test('Robinson speaks his own words, and the camp answers with his',()=>{
  const w=world({reduced:true});w.player.pos.set(-4.5,0,26);w.run(.2);w.island.interact(w.find('isle-door'));w.island.interact(w.find('isle-boat'));w.run(15);
  const robinson=w.find('isle-robinson');assert(robinson,'Robinson stands by his fire');
  const heard=new Set();for(let k=0;k<9;k++){w.island.interact(robinson);heard.add(w.notices.at(-1))}
  assert(heard.size>=7,'he has more than one thing to say');assert([...heard].some(n=>n.includes('The Island of Despair')));
  w.island.interact(w.find('isle-footprint'));w.island.interact(robinson);assert.match(w.notices.at(-1),/thunderstruck/,'he knows the footprint when the reader has seen it');
  for(const [type,pattern] of [['isle-goat',/my goats/],['isle-journal',/Crusoe’s journal/]]){w.island.interact(w.find(type));assert.match(w.notices.at(-1),pattern)}
  for(const key of ['dog','barley','canoe','pots','raisins','money']){const thing=w.interactables.find(o=>o.userData.type==='isle-says'&&o.userData.key===key);assert(thing,key);w.island.interact(thing);assert(w.notices.at(-1).length>60,key)}
  const own=w.island.books.find(b=>b.userData.book.id===521);assert.equal(own.userData.ownCopy,true,'his own copy of his story stays on the island');
});

test('every word given to Crusoe on the island is in the book',()=>{
  const flat=text=>text.replace(/\s+/g,' ').replace(/_/g,'');const book=flat(fs.readFileSync('texts/pg521.txt','utf8'));
  const quoted=[...source.matchAll(/say:'([^']+)'/g)].map(m=>m[1]);
  for(const m of source.matchAll(/^\s+(?:goats|barley|canoe|pots|raisins|money|dog):'(.+)',?$/gm))for(const q of m[1].matchAll(/“([^”]+)”/g))quoted.push(q[1]);
  for(const m of source.matchAll(/^\s+\['\d\d-\d\d',\d{4},'(.+)'\],$/gm))quoted.push(m[1].replace(/\\'/g,"'").replace(/…$/,''));
  assert(quoted.length>70,'Robinson, his camp and sixty-odd journal entries');
  for(const q of quoted)assert(book.includes(flat(q)),`not in Robinson Crusoe: ${q}`);
});

test('the journal runs one entry a day from the landing',()=>{
  const journal=new Function(source.match(/const JOURNAL=\[[\s\S]*?\n    \];/)[0]+';return JOURNAL')();
  assert.equal(journal[0][0],'09-30');assert(journal.some(e=>e[0]==='10-25'&&/the ship broke in pieces/.test(e[2])));
  const days=new Set(journal.map(e=>e[0]));assert.equal(days.size,journal.length,'one entry a day');
});

const ashore=()=>{const w=world({reduced:true});w.player.pos.set(-4.5,0,26);w.run(.2);w.island.interact(w.find('isle-door'));w.island.interact(w.find('isle-boat'));w.run(15);w.isle=w.scene.children.find(o=>o.name==='crusoe-island');w.isle.updateMatrixWorld(true);return w};
test('the camp is made by hand: no plain cones or boxes stand for palms, tent, fence or boat, and it is light enough for a phone',()=>{
  const w=ashore();let faces=0;const names=new Set();w.isle.traverse(o=>{if(!o.isMesh)return;names.add(o.name);const g=o.geometry,n=(g.index||g.attributes.position).count/3*(o.isInstancedMesh?o.count:1);if(/^isle-|rowing/.test(o.name)||g.type==='BufferGeometry')faces+=n;
    for(const k of ['position','normal','color'])if(g.attributes[k])assert(g.attributes[k].array.every(Number.isFinite),`${o.name} ${k}`)});
  for(const n of ['isle-land','isle-beach','isle-camp','isle-shade','isle-fronds','isle-scrub','isle-grass','rowing-boat'])assert(names.has(n),n);
  assert(faces>60000&&faces<170000,`${faces} faces`);
  assert.doesNotMatch(source.slice(source.indexOf('function buildIsland'),source.indexOf('// Poll on her perch')),/ConeGeometry|DodecahedronGeometry|MAT\./);
});

test('what can be looked at stands where the reader’s look finds it, and can be walked up to',()=>{
  const w=ashore(),v=new THREE.Vector3(),box=new THREE.Box3();
  for(const o of w.interactables){if(!/^isle-(calendar|dig|map|fire|spyglass|return|journal|says)$/.test(o.userData.type))continue;let top=o;while(top.parent)top=top.parent;if(top!==w.scene||o.isInstancedMesh)continue;o.updateWorldMatrix(true,false);
    o.getWorldPosition(v);box.setFromObject(o);assert(box.distanceToPoint(v)<.5,`${o.userData.title}: its place is off its shape`);
    let ok=false;for(let a=0;a<6.28&&!ok;a+=.2)for(const r of [1.2,1.8,2.4,3])if(w.island.allowed(v.x+Math.cos(a)*r,v.z+Math.sin(a)*r)){ok=true;break}assert(ok,`${o.userData.title} cannot be reached`)}
  // From the landing to the table inside the stockade, through the gap by the ladder.
  const key=(x,z)=>`${x.toFixed(1)},${z.toFixed(1)}`,seen=new Set([key(-420,193.4)]),queue=[[-420,193.4]];let inside=false;
  while(queue.length){const [x,z]=queue.pop();if(Math.hypot(x+424,z-176)<2.6)inside=true;for(const [dx,dz] of [[.3,0],[-.3,0],[0,.3],[0,-.3]]){const k=key(x+dx,z+dz);if(!seen.has(k)&&w.island.allowed(x+dx,z+dz)){seen.add(k);queue.push([x+dx,z+dz])}}}
  assert(inside,'the stockade can be walked into');
});

test('the camp is as he says he made it',()=>{
  const book=fs.readFileSync('texts/pg521.txt','utf8').replace(/\s+/g,' ');
  for(const q of ['two rows of strong stakes','the pieces of cable','my tent under a rock','a kind of wall up against it of turfs','a short ladder to go over the top'])assert(book.includes(q),q);
  for(const f of ['pale','dwelling','table','hearth'])assert(source.includes(`C.${f}(camp,`),f);
  const w=ashore(),ship=()=>w.isle.children.find(o=>Math.abs(o.position.x+326)<.1);assert(ship(),'the far ship is there');assert(ship().rotation.y===0||ship().rotation.y===Math.PI,'broadside on, the way she sails');
});

test('the boathouse is raised a piece a frame, whole before anyone is in it, with a clear way from the door to the boat',()=>{
  const w=world({reduced:true}),named=n=>{let f=null;w.scene.traverse(o=>{if(o.name===n)f=o});return f};w.player.pos.set(-4.5,0,26);w.run(.04);assert.equal(w.island.built,true);assert.equal(named('boathouse-timbers'),null,'not all in one frame');
  w.run(1);const t=named('boathouse-timbers');assert(t,'up before the door is opened');assert(t.geometry.attributes.position.array.every(Number.isFinite));const n=t.geometry.index.count/3;assert(n>8000&&n<45000,`${n} faces`);
  const quick=world();quick.player.pos.set(-4.5,0,26);quick.run(.04);quick.island.interact(quick.find('isle-door'));quick.run(.04);let up=false;quick.scene.traverse(o=>{if(o.name==='boathouse-timbers')up=true});assert(up,'whole for a reader who is quicker');
  for(let z=333.4;z>312.6;z-=.2)assert(w.island.allowed(-420,z),`z ${z}`);
  for(const b of w.island.books){const p=b.getWorldPosition(new THREE.Vector3());assert(w.island.allowed(p.x+1.2,p.z),`${b.userData.book.title} can be stood before`)}
  // The deck's top is where the reader's feet are.
  const v=new THREE.Vector3(),a=t.geometry.attributes.position;t.updateWorldMatrix(true,false);let top=-9;for(let i=0;i<a.count;i++){v.fromBufferAttribute(a,i).applyMatrix4(t.matrixWorld);if(Math.abs(v.x+420)<.3&&v.z<324&&v.z>314)top=Math.max(top,v.y)}assert(Math.abs(top)<.05,`${top}`);
  w.island.interact(w.find('isle-door'));w.run(.1);let night=null;w.scene.traverse(o=>{if(o.material===undefined)return;if(o.geometry?.type==='CylinderGeometry'&&o.material.transparent)night=o});assert(night?.visible,'stars at the jetty');
  w.island.interact(w.find('isle-boat'));w.run(15);assert.equal(night.visible,false,'and none by day');
});
