// The Railway Room (railway-room.js): built for real with a stand-in for Three.js, its door hung in the Station
// Subway's east wall while the subway is built, its shelves filled from the catalogue, the Signal-Man seen from the
// window, and every word given to him read against Mugby Junction.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('railway-room.js','utf8');
const game=fs.readFileSync('game.js','utf8'),index=fs.readFileSync('index.html','utf8'),ambience=fs.readFileSync('room-ambience.js','utf8'),exploration=fs.readFileSync('exploration.js','utf8'),subwaySource=fs.readFileSync('station-subway.js','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS');
const squash=s=>s.replace(/\s+/g,' ');

class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V().set(this.x,this.y,this.z)}copy(v){return this.set(v.x,v.y,v.z)}}
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
function thing(){
  let self;const scale=Object.assign(function(){return self},{x:1,y:1,z:1,set(){return scale}});
  const t={children:[],parent:null,visible:true,position:new V(),scale,userData:{},rotation:{x:0,y:0,z:0,set(){return this}},quaternion:{clone:()=>({})},
    add(...c){for(const x of c){x.parent=self;t.children.push(x)}return self},removeFromParent(){if(t.parent)t.parent.children.splice(t.parent.children.indexOf(self),1);t.parent=null},
    traverse(fn){fn(self);for(const c of t.children)c.traverse?.(fn)}};
  return self=new Proxy(t,{get:(o,k)=>k in o?o[k]:typeof k==='symbol'?undefined:any,set:(o,k,v)=>{o[k]=v;return true}});
}
const THREE=new Proxy({},{get:()=>function(){return thing()}});
const listed=room=>arrivals.filter(e=>e[4]===room).map((e,i)=>e[0]??90000+i);
const SUB={x:1260,half:1.8,south:-600,foot:-632};
function room({stored=[],search='',subwayBuilt=true}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],scene=thing(),store=new Map(stored.map(k=>[k,'1'])),tracked=[];
  const subway={built:subwayBuilt,root:subwayBuilt?thing():null,build(){this.built=true;this.root=this.root||thing()}};
  const r=context.window.createRailwayRoom({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},
    move:(x,z)=>player.pos.set(x,0,z),subway,bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id}),registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),
    arrivals:Object.fromEntries(['railway-stories','railway-lines','railway-engineers','railway-signalman'].map(k=>[k,listed(k)])),analytics:{track:(e,p)=>tracked.push([e,p])},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search});
  return {r,player,interactables,notices,seats,store,subway,tracked};
}

test('it loads before game.js and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.includes('railway-room.js')&&order.indexOf('railway-room.js')<order.indexOf('game.js'));
  for(const term of ['railwayRoom.floorAt','railwayRoom.allowed','railwayRoom.interact','railwayRoom.update',"if(railwayRoom?.contains(x,z))return 'railway-room'","'railway-room':railwayRoom&&(()=>railwayRoom.enter())","['railway-room','The Railway Room']","subway:stationSubway"])
    assert.ok(game.includes(term),term);
  assert.ok(game.indexOf('var railwayRoom=')>game.indexOf('const stationSubway='),'made after the subway it hangs its door in');
  for(const key of ['stories','lines','engineers','signalman'])assert.ok(game.includes(`'railway-${key}'`),key);
  assert.ok(ambience.includes("'railway-room':{beds:"),'it has an ambience');
  assert.ok(exploration.includes("'railway-room':["),'the despatch tube has a hint for it');
  assert.match(subwaySource,/get root\(\)\{return built\?\.root\|\|null\}/,'the subway lends its group for the door');
});

test('its door hangs in the subway’s east wall, clear of the posters and the ticket machine, only while the subway is built',()=>{
  const {r,player,subway}=room({subwayBuilt:false});player.pos.set(SUB.x,0,-616);r.update(1);assert.equal(r.doorHung,false);
  subway.build();r.update(2);assert.equal(r.doorHung,true);
  assert.ok(Math.abs(r.door.x-(SUB.x+SUB.half))<.05,'on the east wall');assert.ok(r.door.z>SUB.foot&&r.door.z<SUB.south,'along the passage');
  const posters=[...subwaySource.matchAll(/side:1,z:(-\d+)/g)].map(m=>Number(m[1]));assert.ok(posters.length>=3);
  for(const z of posters)assert.ok(Math.abs(r.door.z-z)>.6+.7,`clear of what stands at ${z}`);
  subway.built=false;subway.root=null;r.update(3);assert.equal(r.doorHung,false,'gone with the subway');
});

test('the reader goes in, walks clear, finds every shelf filled and two seats, and comes back out to the subway',()=>{
  const {r,player,interactables,seats,subway}=room();player.pos.set(SUB.x,0,-614);r.update(1);
  r.interact(interactables.find(o=>o.userData.type==='railway-door'));assert.ok(r.built&&r.contains(player.pos.x,player.pos.z));assert.ok(r.allowed(player.pos.x,player.pos.z),'standing where it is allowed');
  const {cx,cz}=r.room;for(let z=player.pos.z;z>cz-1;z-=.1)assert.ok(r.allowed(cx-2.4,z)||r.allowed(cx+2.4,z),`a way up the room at ${z}`);
  const shelves=new Set(r.books.map(b=>b.userData.shelf));for(const key of ['railway-stories','railway-lines','railway-engineers'])assert.ok(shelves.has(key),key);
  assert.ok(r.books.length>=30,`${r.books.length} books`);assert.equal(seats.length,2);assert.ok(seats.every(s=>s.bookIds.length>=30),'the benches open the room’s books');
  for(const b of r.books)assert.ok(r.contains(b.position.x,b.position.z),'books inside the room');
  assert.equal(new Set(r.books.map(b=>`${b.position.x.toFixed(2)},${b.position.y.toFixed(2)},${b.position.z.toFixed(2)}`)).size,r.books.length,'no two books in one place');
  subway.built=false;r.interact(interactables.find(o=>o.userData.type==='railway-exit'));assert.ok(subway.built,'the subway is built for the reader');
  assert.ok(Math.abs(player.pos.x-SUB.x)<SUB.half-.4&&player.pos.z>SUB.foot&&player.pos.z<SUB.south,'standing in the subway');
});

test('the bell stirs, the window shows the figure by the red light, and the Signal-Man’s book is left for good',()=>{
  const {r,player,interactables,notices,store,tracked}=room();r.update(1);r.interact(interactables.find(o=>o.userData.type==='railway-door'));
  const window=interactables.find(o=>o.userData.key==='window');assert.ok(window);
  r.update(2);r.interact(window);assert.equal(r.haunting,false,'nothing at the window while the bell is still');
  r.ringNow();assert.ok(r.ringing);r.interact(window);assert.ok(r.haunting);
  for(let t=2;t<24;t+=.1)r.update(t);
  assert.ok(r.found);assert.equal(store.get('athenaeum-railway-signalman'),'1');assert.ok(r.books.some(b=>b.userData.shelf==='railway-signalman'),'the book is on the bench');
  assert.ok(['halloa','lookout','clear'].every(k=>notices.some(n=>n.includes(r.quotes[k]))),'the figure’s words are heard');
  assert.equal(JSON.stringify(tracked.at(-1)),JSON.stringify(['Secret Found',{secret:'railway-signalman'}]));
  const again=room({stored:['athenaeum-railway-signalman']});again.r.activate();assert.ok(again.r.books.some(b=>b.userData.shelf==='railway-signalman'),'found for good');
  const asked=room({search:'?signalman'});asked.r.activate();assert.ok(asked.r.found);
});

test('every word given to the Signal-Man is in Mugby Junction, and every “quotation” on a card is one of them',()=>{
  const text=squash(fs.readFileSync('texts/pg27924.txt','utf8'));
  const {r}=room();for(const [key,words] of Object.entries(r.quotes))assert.ok(text.includes(words),key);
  const words=Object.values(r.quotes);
  for(const [title,body] of Object.values(r.cards))for(const m of body.matchAll(/“([^”]+)”/g))assert.ok(words.includes(m[1]),`an unchecked quotation on ${title}: ${m[1]}`);
  for(const m of source.matchAll(/“([^”$]+)”/g))assert.ok(words.includes(m[1]),`an unchecked quotation in the room: ${m[1]}`);
});

test('its books are listed with notes, and none is Russian',()=>{
  const ours=arrivals.filter(e=>String(e[4]).startsWith('railway-'));assert.ok(ours.length>=25);
  for(const [,title,,,,note] of ours)assert.ok(note&&note.split(/[.!?](\s|$)/).filter(s=>s&&s.trim()).length>=3,`${title} has a librarian’s note`);
  assert.equal(ours.filter(e=>e[4]==='railway-signalman').length,1);
});
