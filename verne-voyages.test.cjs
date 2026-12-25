const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// verne-voyages.js: the Extraordinary Voyages' four voyages along its empty walls, built for real with three.js.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const ROOM={key:'verne',cx:220,cz:70,w:28,d:24};
function build(extra={}){const window={ATHENAEUM_LAND:[[[0,0],[10,0],[10,10]]]},document={createElement:()=>({width:0,height:0,getContext:()=>pen})},notices=[];vm.runInNewContext(fs.readFileSync('verne-voyages.js','utf8'),{window,document,Math,Object,Array,String,Number,JSON});
  const scene=new THREE.Scene(),interactables=[],colliders=[],chairs=[],cards=[],opened=[];
  const v=window.createVerneVoyages({THREE,scene,MAT:{},interactables,canvasTexture:draw=>{draw(pen,512,512);return new THREE.Texture()},
    collider:(x,z,w,d,name)=>colliders.push({x,z,w,d,name}),chair:(x,z,rot,o)=>chairs.push({x,z,rot,o}),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),room:ROOM,showNotice:n=>notices.push(n),...extra});
  scene.updateMatrixWorld(true);return {window,v,notices,scene,interactables,colliders,chairs,cards,opened}}
const text=id=>{const plain=`texts/pg${id}.txt`,gz=`texts/bundled-gzip/pg${id}.txt.gz`;return fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8')};
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');

test('every passage a card opens at is in its book',()=>{
  const {window}=build(),{PASSAGES,CARDS}=window.createVerneVoyages;
  for(const [key,[id,passage]] of Object.entries(PASSAGES)){assert.ok(CARDS[key],`${key} has a card`);assert.ok(letters(text(id)).includes(letters(passage)),`${key}: “${passage}” is in pg${id}`)}
});

test('the cards keep to their books: names and figures are in the text',()=>{
  const {window}=build(),{CARDS,BOOKS}=window.createVerneVoyages;
  const must={route:[BOOKS.eighty,['Brindisi','Mont Cenis','2nd of October','21st of December','a quarter before nine','Reform Club']],
    whist:[BOOKS.eighty,['Andrew Stuart','John Sullivan','Samuel Fallentin','Thomas Flanagan','Gauthier Ralph']],
    bag:[BOOKS.eighty,['Bank of England notes','Saville Row','half of his fortune']],
    columbiad:[BOOKS.moon,['Stones Hill','nine hundred feet','nine feet','six feet']],
    projectile:[BOOKS.moon,['Breadwill and Co.','Albany','Nicholl','Michel Ardan','lenticular glass']],
    nautilus:[BOOKS.leagues,['232 feet','twenty-six feet','conical ends']],
    diving:[BOOKS.leagues,['Rouquayrol','fifty atmospheres','ball of copper','soldier’s knapsack','Ruhmkorff']],
    waydown:[BOOKS.centre,['Hardwigg','Hans','Sneffels','Stromboli','Iceland']],
    raft:[BOOKS.centre,['fossil wood','mineralized','The very next evening']],
    tablet:[BOOKS.centre,['Arne Saknussemm','alchemist','sixteenth','Icelandic','granite']],
    balloon:[BOOKS.balloon,['Ferguson','Kennedy','Joe','Zanzibar','Two hundred pounds of ballast','fifty bags','within arm’s-reach']],
    wire:[BOOKS.secret,['Lincoln Island','along the ground']],kit:[BOOKS.centre,['Boissonnas','Hamburg','manometer','night glass','Ruhmkorff coils','voltaic battery']]};
  for(const [key,[id,words]] of Object.entries(must)){const book=letters(text(id));for(const w of words){assert.ok(letters(CARDS[key].text+CARDS[key].title).includes(letters(w)),`${key}'s card says ${w}`);assert.ok(book.includes(letters(w)),`${w} is in pg${id}`)}}
  // This English translation names the Professor Hardwigg and his nephew Harry; the card says so and names no Axel.
  assert.doesNotMatch(Object.values(CARDS).map(c=>c.text).join(' '),/Axel/);
  // No quotation marks: the cards tell, they do not quote.
  for(const [key,c] of Object.entries(CARDS))assert.doesNotMatch(c.text,/[“”"]/,`${key} quotes nobody`);
});

test('the voyages stand against the walls, clear of the door, the model and the middle of the room',()=>{
  const {v,colliders,chairs,interactables}=build();
  const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2;
  for(const c of colliders){assert.ok(c.x-c.w/2>x0&&c.x+c.w/2<x1&&c.z-c.d/2>z0&&c.z+c.d/2<z1,`${c.name} is inside the room`);
    // clear of the way in (the door at z 70 in the west wall), of the middle, and of the two cases of books
    assert.ok(!(c.x-c.w/2<213&&Math.abs(c.z-ROOM.cz)<c.d/2+1.9),`${c.name} leaves the way in clear`);
    assert.ok(Math.abs(c.x-ROOM.cx)>6||Math.abs(c.z-ROOM.cz)>5,`${c.name} is off the middle`);
    for(const sx of [-8.8,8.8])assert.ok(Math.abs(c.x-ROOM.cx-sx)>2.3+c.w/2-.01||c.z+c.d/2<z1-2.2,`${c.name} leaves the shelves clear`)}
  for(const [i,a] of colliders.entries())for(const b of colliders.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2-.01||Math.abs(a.z-b.z)>=(a.d+b.d)/2-.01,`${a.name} and ${b.name}`);
  for(const ch of chairs){assert.ok(ch.z<z0+6);assert.deepEqual(JSON.parse(JSON.stringify(ch.o.bookIds)),[103],'the whist chairs open Around the World in Eighty Days')}
  assert.equal(chairs.length,2);
  // every pick is found by its own position near where it stands
  const p=new THREE.Vector3();for(const m of v.picks){m.getWorldPosition(p);assert.ok(p.x>x0&&p.x<x1&&p.z>z0&&p.z<z1,`${m.userData.key} pick is in the room`)}
  assert.ok(interactables.length>=v.picks.length);
});

test('a card for each thing, and its button opens the book at the place; what can be set going goes first',()=>{
  const {v,cards,opened,window}=build();const {PASSAGES}=window.createVerneVoyages;const seen=new Set(),WORKS=['route','columbiad','balloon'];let t=1;v.update(t,.05);
  for(const m of [...v.picks]){const key=m.userData.key;if(seen.has(key)||key==='drawer'||key==='wire')continue;seen.add(key);assert.equal(m.userData.type,'verne-voyages');
    if(WORKS.includes(key)){const had=cards.length;assert.notEqual(m.userData.action,'LOOK');v.interact(m);assert.equal(cards.length,had,`${key} works before it explains`);for(let i=0;i<450;i++)v.update(t+=.05,.05);assert.deepEqual([...v.busy()],[]);assert.equal(m.userData.action,'LOOK')}
    assert.ok(v.interact(m));const card=cards.at(-1);assert.ok(card.title&&card.text);
    if(PASSAGES[key]){card.go();assert.deepEqual(JSON.parse(JSON.stringify(opened.at(-1))),JSON.parse(JSON.stringify(PASSAGES[key])));assert.match(card.label,/^Read /)}else assert.equal(card.go,undefined)}
  assert.deepEqual([...seen].sort(),['bag','balloon','columbiad','diving','hetzel','kit','nautilus','projectile','raft','route','tablet','waydown','whist']);
  for(let i=0;i<30;i++)v.update(t+=1,.05);assert.equal(v.picks.find(m=>m.userData.key==='route').userData.action,'SET OUT','it can be set going again');
  assert.equal(v.interact({userData:{type:'book'}}),false);
});

test('Mr Fogg’s legs are his itinerary’s, and come to eighty days',()=>{
  const {LEGS,BOOKS}=build().window.createVerneVoyages;assert.equal(LEGS.reduce((n,l)=>n+l[3],0),80);
  const book=text(BOOKS.eighty),plan=book.slice(book.indexOf('From London to Suez'),book.indexOf('80 days.”'));assert.deepEqual([...plan.matchAll(/\.{3,} *(\d+)/g)].map(m=>+m[1]).slice(0,8),[...LEGS.map(l=>l[3])]);
  assert.ok(letters(book).includes(letters('seventy-nine')));
});

test('the telegraph: twice listened to, the new wire leads to the drawer, for good',()=>{
  const kept={},storage={getItem:k=>kept[k]||null,setItem:(k,x)=>{kept[k]=x}},b=build({storage}),{v}=b,key=k=>v.picks.find(m=>m.userData.key===k),run=n=>{for(let i=0;i<n*20;i++)v.update(t+=.05,.05)};let t=0;
  assert.equal(key('found'),undefined);v.interact(key('drawer'));assert.match(b.notices.at(-1),/shut/);
  const wire=v.root.getObjectByName('new-wire');assert.equal(wire.visible,false);
  v.interact(key('wire'));run(5);assert.equal(v.stage(),1);assert.equal(wire.visible,false);assert.equal(key('wire').userData.action,'LISTEN');
  v.interact(key('wire'));run(10);assert.equal(v.stage(),3);assert.ok(wire.visible);assert.ok(key('found'));assert.equal(kept['athenaeum-verne-wire'],'1');
  v.interact(key('found'));assert.equal(b.opened.at(-1)[0],21489);
  const words=letters(text(21489));for(const n of b.notices)for(const m of n.matchAll(/“([^”]+)”/g))assert.ok(words.includes(letters(m[1])),m[1]);
  assert.equal(build({storage}).v.stage(),3,'and it stays found');assert.equal(build({shown:true}).v.stage(),3);
  // with less motion everything still comes to an end
  const c=build({calm:()=>true});for(const k of ['route','columbiad','balloon','wire'])c.v.press(k);for(let i=0;i<900;i++)c.v.update(i*.05,.05);assert.deepEqual([...c.v.busy()],[]);
});

test('game.js builds it with the room and lets it answer before the rest',()=>{
  const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
  assert.match(game,/plinth\.userData\.verneDisplay=true;[^\n]*verneVoyages=window\.createVerneVoyages\?\.\(/);
  // ticked by where the room is: its own group stands at the origin, where nobody is ever near
  assert.match(game,/middle\.position\.set\(room\.cx,0,room\.cz\);[^\n]*hiddenDoorTicks\.push\(\{group:middle,tick:\(t,dt\)=>verneVoyages\.update/);
  assert.match(game,/verneVoyages\?\.interact\(focus\)/);
  assert.match(html,/startupScript\('verne-voyages\.js'\)/);
  // no light of its own
  assert.doesNotMatch(fs.readFileSync('verne-voyages.js','utf8'),/PointLight|SpotLight|DirectionalLight|AmbientLight/);
});
