// Tahiti (tahiti-island.js), the eighth ship in a bottle and the second on the shelf's lower tier: built for real with a
// stand-in for Three.js; its bottle, the fare at Matavai Bay and its beach, its shelves filled from the catalogue, every
// quotation read against the library's own texts, and the telescope.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');
const source=fs.readFileSync('tahiti-island.js','utf8');
const others=['long-corridor.js','ships-in-bottles.js','montserrat-room.js','pitcairn-island.js','tristan-island.js','st-helena.js','norfolk-island.js','faroe-islands.js','galapagos-island.js'].map(f=>fs.readFileSync(f,'utf8'));
const game=fs.readFileSync('game.js','utf8'),index=fs.readFileSync('index.html','utf8'),ambience=fs.readFileSync('room-ambience.js','utf8'),bottlesSource=fs.readFileSync('island-bottles.js','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS');
const byRoom=room=>arrivals.filter(e=>e[4]===room).map(e=>e[0]);
const hasText=id=>fs.existsSync(`texts/pg${id}.txt`)||fs.existsSync(`texts/bundled-gzip/pg${id}.txt.gz`);
const text=id=>{const plain=`texts/pg${id}.txt`;return fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8')};
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');

class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V().set(this.x,this.y,this.z)}copy(v){return this.set(v.x,v.y,v.z)}}
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
function thing(){
  let self;const scale=Object.assign(function(){return self},{x:1,y:1,z:1,set(){return scale}});
  const t={children:[],parent:null,visible:true,position:new V(),scale,userData:{},rotation:{x:0,y:0,z:0,set(){return this}},quaternion:{clone:()=>({})},material:{opacity:1},
    add(...c){for(const x of c){x.parent=self;t.children.push(x)}return self},removeFromParent(){if(t.parent)t.parent.children.splice(t.parent.children.indexOf(self),1);t.parent=null},
    traverse(fn){fn(self);for(const c of t.children)c.traverse?.(fn)}};
  return self=new Proxy(t,{get:(o,k)=>k in o?o[k]:typeof k==='symbol'?undefined:any});
}
const THREE=new Proxy({},{get:()=>function(){return thing()}});
function island({stored=[],search=''}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date};for(const s of [...others,source])vm.runInNewContext(s,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],shown=[],scene=thing(),store=new Map(stored.map(k=>[k,'1']));
  const shared={THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id})};
  const corridor=context.window.createLongCorridor(shared),bottles=context.window.createShipsInBottles({...shared,corridor});
  for(const make of ['createMontserratRoom','createPitcairnIsland','createTristanIsland','createStHelena','createNorfolkIsland','createFaroeIslands','createGalapagosIsland'])context.window[make]({...shared,bottles});
  const r=context.window.createTahitiIsland({...shared,bottles,registerSeat:(parts,group,at,yaw,data)=>seats.push(data),showPicture:p=>shown.push(p),
    arrivals:{ancient:byRoom('tahiti-ancient'),ships:byRoom('tahiti-ships'),writers:byRoom('tahiti-writers'),francais:byRoom('tahiti-francais'),venus:byRoom('tahiti-venus')},storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search});
  return {r,corridor,bottles,player,interactables,notices,seats,shown,store,find:(type,key)=>interactables.find(o=>o.userData.type===type&&(key==null||o.userData.key===key))};
}


test('it loads after the Galápagos, before game.js, and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]),at=f=>order.indexOf(f);
  assert.ok(at('galapagos-island.js')<at('tahiti-island.js')&&at('tahiti-island.js')<at('island-bottles.js')&&at('island-bottles.js')<at('game.js'),'Tahiti takes the eighth slot');
  for(const term of ['tahitiIsland.floorAt','tahitiIsland.allowed','tahitiIsland.interact','tahitiIsland.update',"if(tahitiIsland?.contains(x,z))return 'tahiti'",
    "tahiti:tahitiIsland&&(()=>tahitiIsland.enter())","matavai:'tahiti'","otaheite:'tahiti'","['tahiti','Tahiti']","naturalist:naturalistRoom,tahiti:tahitiIsland,","'tahiti-francais':'fr'"])assert.ok(game.includes(term),term);
  for(const key of ['ancient','ships','writers','francais','venus'])assert.ok(game.includes(`arrivalIds('tahiti-${key}')`),key);
  assert.ok(ambience.includes('tahiti:{beds:'),'it has an ambience');
  assert.match(source,/if\(inside\|\|near&&\(root\|\|window\.libraryMayBuild\?\.\(\)!==false\)\)activate\(\)/,'it asks before building ahead of the reader');
  assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,2,'two lights, the sun and the lamp');
  assert.ok(!/destinations:\[[^\n]*'tahiti'/.test(game),'the Wandering Door does not open on the island');
  assert.match(bottlesSource,/key:'tahiti-pitcairn'/,'a bottle joins it to Pitcairn, the Bounty’s other island');
});

test('its bottle is the eighth, the second on the shelf’s lower tier, and looking in goes to the bay and back',()=>{
  const h=island();assert.deepEqual(Array.from(h.bottles.bottles,b=>b.key),['montserrat','pitcairn','tristan','st-helena','norfolk','faroe','galapagos','tahiti']);
  assert.equal(h.bottles.slotY(7),h.bottles.slotY(6),'on the lower tier');assert.equal(h.bottles.slotX(7),h.bottles.slotX(1),'second along it');
  const bottle=h.find('bottle','tahiti');assert.ok(bottle);h.bottles.interact(bottle);
  assert.ok(h.r.built);assert.equal(h.r.zoneAt(h.player.pos.x,h.player.pos.z),'tahiti');assert.ok(h.r.allowed(h.player.pos.x,h.player.pos.z),'the reader arrives on open floor');
  assert.match(h.notices.at(-1),/Tahiti, at sunset/);
  h.r.interact(h.find('tahiti-exit'));const p=h.player.pos;assert.ok(h.corridor.contains(p.x,p.z)&&h.corridor.allowed(p.x,p.z));
  assert.ok(Math.abs(p.z-(h.bottles.bay.z+h.bottles.slotX(7)))<1e-9,'in front of its own bottle');
  h.r.update(1);h.player.pos.set(0,0,0);h.r.update(40);assert.ok(!h.r.built,'freed after the reader has gone');assert.ok(!h.interactables.some(o=>o.userData.tahiti||String(o.userData.type).startsWith('tahiti-')));
  assert.ok(h.find('bottle','tahiti'),'its bottle stays on the shelf');
});

test('the beach can be walked from the fare to the telescope, the bench, the canoe and the breadfruit, and not into the sea or through the walls',()=>{
  const h=island();h.r.enter();const {cx,cz,w,d}=h.r.room,z1=cz+d/2,t=h.r.telescope;
  const walk=(a,b)=>{for(let i=0;i<=80;i++){const f=i/80,x=a[0]+(b[0]-a[0])*f,z=a[1]+(b[1]-a[1])*f;if(!h.r.allowed(x,z))return [x,z]}return null};
  const start=[h.player.pos.x,h.player.pos.z];assert.ok(h.r.allowed(...start));
  for(const [name,to] of [['the telescope',[t.x+.2,t.z-.8]],['the beach',[cx,z1+4]],['the bench',[cx-1.2,z1+4.9]],['the canoe',[cx+3.4,z1+5.6]],['the breadfruit',[cx+5.1,z1+2.8]]]){
    const blocked=walk(start,[cx,z1+1])||walk([cx,z1+1],[cx,z1+2.6])||walk([cx,z1+2.6],to);assert.equal(blocked,null,`to ${name}: blocked at ${blocked}`)}
  assert.ok(!h.r.allowed(cx,z1+h.r.beach+.5),'not out into the sea');
  assert.ok(!h.r.allowed(cx-w/2-.3,cz),'not through the west wall');assert.ok(!h.r.allowed(cx,cz-d/2+.2),'not through the back wall');
  // The table's second bottle, for Pitcairn: the reader it brings arrives on open floor.
  const stand={x:2599.58,z:2701.35};assert.ok(h.r.allowed(stand.x,stand.z),'a reader from Pitcairn arrives clear of the table');
});

test('the shelves hold the island’s traditions, the ships, the writers and the French books, every book always loaded and every note in three sentences',()=>{
  const h=island();h.r.enter();const {groups}=h.r.catalogue(),ids=k=>Array.from(groups.find(g=>g.key===k).books,b=>b.id);
  assert.equal(ids('ancient')[0],'ia:30081001140304','Teuira Henry’s Ancient Tahiti heads the island’s own');
  assert.equal(ids('ships')[0],8106,'Cook’s journal heads the ships');
  for(const g of groups){assert.ok(g.books.length>=1,g.key);assert.ok(g.books.length<=g.max,`${g.key} fits its shelf`)}
  for(const id of Object.values(h.r.own).flat())assert.ok(game.includes(`[${id},`)||game.includes(`id:${id},`)||arrivals.some(e=>e[0]===id),`${id} is always loaded`);
  for(const row of arrivals.filter(e=>String(e[4]).startsWith('tahiti-'))){assert.ok(row[5].split(/(?<=[.!?])\s+/).length>=3,`${row[1]} has a three-sentence note`);
    if(String(row[0]).startsWith('ia:'))assert.match(row[5],/read by machine/,`${row[1]} says it was read from a scan`)}
  assert.deepEqual(Array.from(byRoom('tahiti-venus')),[73429],'Bougainville’s Voyage waits by the telescope');
  for(const room of ['tahiti-ancient','tahiti-ships','tahiti-writers','tahiti-francais','tahiti-venus'])assert.ok(byRoom(room).length,room);
  const shelved=h.r.books.map(b=>b.userData.shelf);for(const k of ['ships','writers'])assert.ok(shelved.includes(k),k);assert.ok(!shelved.includes('secret'),'nothing by the telescope yet');
  assert.ok(h.seats.length>=2,'the stool and the bench are seats');
});

test('every quotation is in its book, and every card quotes only them',()=>{
  const h=island();
  for(const [key,quote] of Object.entries(h.r.quotes)){const id=h.r.sources[key];assert.ok(id,key);assert.ok(hasText(id),`${id} is bundled`);assert.ok(letters(text(id)).includes(letters(quote)),`${key} is in ${id}`)}
  const allowed=Object.values(h.r.quotes);
  for(const [title,body] of Object.values(h.r.cards))for(const m of body.matchAll(/“([^”]+)”/g))assert.ok(allowed.includes(m[1]),`${title}: “${m[1]}” is one of the quotations`);
  for(const p of Object.values(h.r.pictures))assert.ok(!/“/.test(p.text),`${p.title} quotes nobody`);
});

test('its pictures are on disk, and open large',()=>{
  const h=island();for(const p of Object.values(h.r.pictures))for(const suffix of ['','-wall'])assert.ok(fs.existsSync(`assets/pictures/${p.file}${suffix}.jpg`),`${p.file}${suffix}.jpg`);
  h.r.enter();const hodges=h.interactables.find(o=>o.userData.type==='tahiti-picture'&&o.userData.picture==='hodges');assert.ok(hodges);
  assert.ok(h.r.interact(hodges));assert.match(h.shown[0].src,/tahiti-hodges\.jpg$/);assert.match(h.shown[0].credit,/Public domain/);
});

test('looking through the telescope shows Venus crossing the sun, and then Bougainville’s Voyage is on the table, found for good',()=>{
  const h=island();h.r.enter();h.r.update(1);const scope=h.find('tahiti-telescope');assert.ok(scope);assert.equal(scope.userData.action,'LOOK THROUGH');
  assert.ok(h.r.interact(scope));assert.ok(h.r.transiting,'Venus is on the sun');assert.match(h.notices.at(-1),/Dusky shade/);
  assert.ok(!h.r.books.some(b=>b.userData.shelf==='secret'),'not until she has crossed');
  h.r.update(6);h.r.update(12);assert.ok(!h.r.transiting);assert.match(h.notices.at(-1),/New Cythera/);assert.equal(h.store.get('athenaeum-tahiti-venus'),'1');
  assert.ok(h.r.books.some(b=>b.userData.shelf==='secret'&&b.userData.book.id===73429),'the book is on the little table');
  h.r.interact(scope);h.r.update(30);assert.equal(h.r.books.filter(b=>b.userData.shelf==='secret').length,1,'and only once');
  const again=island({stored:['athenaeum-tahiti-venus']});again.r.enter();assert.ok(again.r.books.some(b=>b.userData.shelf==='secret'),'found for good');
  const linked=island({search:'?venus'});linked.r.enter();assert.ok(linked.r.found);
});

test('the cards say only what is so',()=>{
  const h=island(),all=Object.values(h.r.cards).map(c=>c.join(' ')).join(' ');
  for(const fact of ['June 1767','13 April 1769','26 October 1788','March 1797','1842','1880','Raiatea','Batavia in 1770'])assert.ok(all.includes(fact),fact);
  assert.doesNotMatch(all,/paradise/i,'the cards leave the paradise to the novels');
});
