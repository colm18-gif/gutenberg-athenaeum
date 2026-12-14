const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// verne-voyages.js: the Extraordinary Voyages' four voyages along its empty walls, built for real with three.js.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const ROOM={key:'verne',cx:220,cz:70,w:72,d:48};
function build(){const window={ATHENAEUM_LAND:[[[0,0],[10,0],[10,10]]]};vm.runInNewContext(fs.readFileSync('verne-voyages.js','utf8'),{window,Math,Object,Array,String,Number,JSON});
  const scene=new THREE.Scene(),interactables=[],colliders=[],chairs=[],cards=[],opened=[];
  const v=window.createVerneVoyages({THREE,scene,MAT:{},interactables,canvasTexture:draw=>{draw(pen,512,512);return new THREE.Texture()},
    collider:(x,z,w,d,name)=>colliders.push({x,z,w,d,name}),chair:(x,z,rot,o)=>chairs.push({x,z,rot,o}),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),room:ROOM});
  scene.updateMatrixWorld(true);return {window,v,scene,interactables,colliders,chairs,cards,opened}}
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
    kit:[BOOKS.centre,['Boissonnas','Hamburg','manometer','night glass','Ruhmkorff coils','voltaic battery']]};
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
    assert.ok(c.z+c.d/2<z0+7||c.z-c.d/2>z1-7,`${c.name} stands within 7 m of the north or south wall`);
    // the shelves run to x 215.5 on both long walls
    assert.ok(c.x-c.w/2>215.5,`${c.name} is east of the shelves`)}
  for(const ch of chairs){assert.ok(ch.z<z0+7);assert.deepEqual(JSON.parse(JSON.stringify(ch.o.bookIds)),[103],'the whist chairs open Around the World in Eighty Days')}
  assert.equal(chairs.length,2);
  // the model Nautilus (4.2 by 1.95 at the centre) and the hatch's landing just south of it stay clear
  for(const c of colliders)assert.ok(Math.abs(c.z-ROOM.cz)>12,`${c.name} is well away from the model`);
  // every pick is found by its own position near where it stands
  const p=new THREE.Vector3();for(const m of v.picks){m.getWorldPosition(p);assert.ok(p.x>215&&p.x<x1&&p.z>z0&&p.z<z1,`${m.userData.key} pick is in the east of the room`)}
  assert.ok(interactables.length>=v.picks.length);
});

test('a card for each thing, and its button opens the book at the place',()=>{
  const {v,cards,opened,window}=build();const {PASSAGES}=window.createVerneVoyages;const seen=new Set();
  for(const m of v.picks){if(seen.has(m.userData.key))continue;seen.add(m.userData.key);assert.equal(m.userData.type,'verne-voyages');assert.ok(v.interact(m));const card=cards.at(-1);assert.ok(card.title&&card.text);
    if(PASSAGES[m.userData.key]){card.go();assert.deepEqual(JSON.parse(JSON.stringify(opened.at(-1))),JSON.parse(JSON.stringify(PASSAGES[m.userData.key])));assert.match(card.label,/^Read /)}else assert.equal(card.go,undefined)}
  assert.deepEqual([...seen].sort(),['bag','columbiad','diving','hetzel','kit','nautilus','projectile','raft','route','tablet','waydown','whist']);
  assert.equal(v.interact({userData:{type:'book'}}),false);
});

test('game.js builds it with the room and lets it answer before the rest',()=>{
  const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
  assert.match(game,/plinth\.userData\.verneDisplay=true;[^\n]*verneVoyages=window\.createVerneVoyages\?\.\(/);
  assert.match(game,/verneVoyages\?\.interact\(focus\)/);
  assert.match(html,/startupScript\('verne-voyages\.js'\)/);
  // no light of its own
  assert.doesNotMatch(fs.readFileSync('verne-voyages.js','utf8'),/PointLight|SpotLight|DirectionalLight|AmbientLight/);
});
