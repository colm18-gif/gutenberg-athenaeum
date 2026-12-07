// The Basque Room (basque-room.js): built for real with a stand-in for Three.js, its door in the fifth bay of the Long
// Corridor's north branch (where the works were cleared for it), its shelves filled from the catalogue, the chest that
// says GERO twice before it opens, and every quotation read against the texts from Wikiteka.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');
const source=fs.readFileSync('basque-room.js','utf8');
const game=fs.readFileSync('game.js','utf8'),index=fs.readFileSync('index.html','utf8'),ambience=fs.readFileSync('room-ambience.js','utf8'),exploration=fs.readFileSync('exploration.js','utf8'),corridorSource=fs.readFileSync('long-corridor.js','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),resolved=load('data/new-books-resolved.js','ATHENAEUM_NEW_BOOKS_RESOLVED').books;
const squash=s=>s.normalize('NFC').replace(/\s+/g,' ');
const text=id=>squash(zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'));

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
const listed=room=>arrivals.filter(e=>e[4]===room).map((e,i)=>typeof e[0]==='number'?e[0]:90000+arrivals.indexOf(e));
const BRANCH={cx:1700,cz:-14.5,w:24,d:5};
const KEYS=['basque-euskara','basque-country','basque-erdaraz','basque-frantsesez','basque-etxepare'];
function room({stored=[],search='',showPicture=null,openLink=null}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,setTimeout:()=>0};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],scene=thing(),store=new Map(stored.map(k=>[k,'1'])),tracked=[],moves=[];
  const door={x:1706,z:-16.83,yaw:0};
  const corridor={basqueDoor:door,standBefore:(d,back=2.2)=>({x:d.x+Math.sin(d.yaw)*back,z:d.z+Math.cos(d.yaw)*back,yaw:d.yaw+Math.PI})};
  const r=context.window.createBasqueRoom({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},sound(){},
    move:(x,z,yaw)=>{player.pos.set(x,0,z);moves.push(yaw)},corridor,bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id}),registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),
    arrivals:Object.fromEntries(KEYS.map(k=>[k,listed(k)])),analytics:{track:(e,p)=>tracked.push([e,p])},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search,showPicture,openLink});
  return {r,player,interactables,notices,seats,store,tracked,door,moves};
}

test('it loads before game.js and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.indexOf('basque-room.js')>order.indexOf('long-corridor.js')&&order.indexOf('basque-room.js')<order.indexOf('game.js'));
  for(const term of ['basqueRoom.floorAt','basqueRoom.allowed','basqueRoom.interact','basqueRoom.update',"if(basqueRoom?.contains(x,z))return 'basque-room'","'basque-room':basqueRoom&&(()=>basqueRoom.enter())","basque:'basque-room'","['basque-room','The Basque Room']","corridor:longCorridor"])
    assert.ok(game.includes(term),term);
  for(const key of KEYS)assert.ok(game.includes(`'${key}'`),key);
  assert.match(game,/'basque-euskara':'eu','basque-etxepare':'eu'/,'its books in Basque are marked as Basque');
  assert.ok(ambience.includes("'basque-room':{beds:"),'it has an ambience');
  assert.ok(exploration.includes("'basque-room':["),'the despatch tube has a hint for it');
});

test('its door is the fifth bay of the branch’s north wall, where the works were cleared, and faces into the branch',()=>{
  assert.match(corridorSource,/BASQUE_DOOR=\{x:branchBays\('north'\)\[4\],z:BRANCH\.cz-BRANCH\.d\/2\+WALL\/2\+\.02,yaw:0/);
  assert.match(corridorSource,/if\(x===BASQUE_DOOR\.x(\|\|[^)]+\))?\)continue;/,'no raised panel behind the door');
  assert.doesNotMatch(corridorSource,/drape\(x0\+18,/,'the dust sheet is gone from its bay');
  assert.match(corridorSource,/basqueDoor:BASQUE_DOOR/);
  const x=BRANCH.cx-BRANCH.w/2+2+4*4;assert.equal(x,1706);
  // What stands on the branch floor near the north wall: the scaffold to x 1695.6, the ladder at 1696.1, the House of
  // Wisdom's screen (1698.2–1701.8, its tiles to 1702.5) and the trestles from 1709.5: the door's 1.4 m and the floor in
  // front of it are clear.
  for(const [from,to] of [[1691,1695.8],[1695.7,1696.5],[1697.5,1702.5],[1709.5,1712]])assert.ok(to<x-1||from>x+1,`clear of ${from}–${to}`);
  const {r,player,interactables,moves}=room();assert.ok(interactables.some(o=>o.userData.type==='basque-door'),'the door is hung at once');
  r.enter();r.leave();assert.ok(Math.abs(player.pos.x-1706)<.01&&Math.abs(player.pos.z-(-16.83+2.2))<.01,'set down in the branch before the door');assert.ok(Math.abs(moves.at(-1)-Math.PI)<1e-9,'facing away from it');
  assert.ok(player.pos.z>BRANCH.cz-BRANCH.d/2+.5&&player.pos.z<BRANCH.cz+BRANCH.d/2-.5,'inside the branch');
});

test('the reader goes in, walks clear, finds every shelf filled and two seats, and comes back out',()=>{
  const {r,player,interactables,seats}=room();
  r.interact(interactables.find(o=>o.userData.type==='basque-door'));assert.ok(r.built&&r.contains(player.pos.x,player.pos.z));assert.ok(r.allowed(player.pos.x,player.pos.z),'standing where it is allowed');
  const {cx,cz}=r.room;for(let z=player.pos.z;z>cz-2.5;z-=.1)assert.ok([-3,-2.2,2.2,3].some(dx=>r.allowed(cx+dx,z)),`a way up the room at ${z.toFixed(1)}`);
  const shelves=new Set(r.books.map(b=>b.userData.shelf));for(const key of KEYS.slice(0,4))assert.ok(shelves.has(key),key);
  assert.ok(!shelves.has('basque-etxepare'),'Etxepare is in the chest, not on a shelf');
  assert.equal(seats.length,2);assert.ok(seats.every(s=>s.bookIds.length>=10),'the benches open the room’s books');
  for(const b of r.books)assert.ok(r.contains(b.position.x,b.position.z),'books inside the room');
  assert.equal(new Set(r.books.map(b=>`${b.position.x.toFixed(2)},${b.position.y.toFixed(2)},${b.position.z.toFixed(2)}`)).size,r.books.length,'no two books in one place');
  r.interact(interactables.find(o=>o.userData.type==='basque-exit'));assert.ok(!r.contains(player.pos.x,player.pos.z),'back out in the corridor');
});

test('the chest says GERO twice, opens the third time on Etxepare’s book, and stays open for good',()=>{
  const {r,interactables,notices,store,tracked}=room();r.enter();r.update(1);
  const chest=()=>interactables.find(o=>o.userData.key==='kutxa');
  r.interact(chest());assert.equal(r.found,false);assert.match(notices.at(-1),/GERO/);
  r.interact(chest());assert.equal(r.found,false);assert.match(notices.at(-1),/Later/);
  r.interact(chest());assert.ok(r.found);assert.equal(store.get('athenaeum-basque-etxepare'),'1');
  assert.ok(r.books.some(b=>b.userData.shelf==='basque-etxepare'),'the book is in the chest');assert.ok(notices.at(-1).includes(r.quotes.square));
  assert.equal(JSON.stringify(tracked.at(-1)),JSON.stringify(['Secret Found',{secret:'basque-etxepare'}]));
  const again=room({stored:['athenaeum-basque-etxepare']});again.r.activate();assert.ok(again.r.books.some(b=>b.userData.shelf==='basque-etxepare'),'found for good');
  const asked=room({search:'?etxepare'});asked.r.activate();assert.ok(asked.r.found);
});

test('every quotation is in its book as Wikiteka gives it, and every “quotation” on a card is one of them',()=>{
  const gero=text(resolved['Gero [eu]'].id),etxepare=text(resolved['Linguae vasconum primitiae [eu]'].id);
  const {r}=room();assert.ok(gero.includes(squash(r.quotes.gero)),'Gero');
  for(const key of ['out','square','dance','motto'])assert.ok(etxepare.includes(squash(r.quotes[key])),key);
  const words=Object.values(r.quotes);
  for(const [title,body] of Object.values(r.cards))for(const m of body.matchAll(/“([^”]+)”/g))assert.ok(words.includes(m[1]),`an unchecked quotation on ${title}: ${m[1]}`);
  for(const m of source.matchAll(/“([^”$]+)”/g))assert.ok(words.includes(m[1]),`an unchecked quotation in the room: ${m[1]}`);
});

test('its books are listed with notes and resolved, and the Basque ones come from Wikiteka',()=>{
  const ours=arrivals.filter(e=>KEYS.includes(e[4]));assert.ok(ours.length>=12);
  for(const [,title,,,,note] of ours)assert.ok(note&&note.split(/[.!?](\s|$)/).filter(s=>s&&s.trim()).length>=3,`${title} has a librarian’s note`);
  for(const [id,title,,,room] of ours.filter(e=>e[4]==='basque-euskara'||e[4]==='basque-etxepare')){assert.match(String(id),/^ws:/,title);assert.equal(resolved[`${title} [eu]`]?.source,'wikisource',title)}
  assert.equal(ours.filter(e=>e[4]==='basque-etxepare').length,1);
});

test('the pelota pictures are public domain, fetched and kept (the family photograph excepted), hang on free wall, and open large with their credit',()=>{
  const shown=[],{r,interactables}=room({showPicture:p=>shown.push(p)});r.activate();
  const manifest=JSON.parse(fs.readFileSync('assets/pictures/pictures.json','utf8')),fetcher=fs.readFileSync('scripts/fetch-maps.mjs','utf8');
  const {cx,cz,w,d}=r.room;assert.ok(Object.keys(r.pictures).length>=5);
  for(const [key,p] of Object.entries(r.pictures)){
    for(const f of [`${p.file}.jpg`,`${p.file}-wall.jpg`])assert.ok(fs.existsSync(`assets/pictures/${f}`),f);
    // The family photograph is the owner's own, given by him (6 December 2026); every other picture is public domain from Commons.
    if(p.family)assert.match(p.credit,/Tyrone in 2005/,`${key} has its own credit`);
    else{assert.match(manifest[p.file]?.licence||'',/public domain|cc0/i,`${key} is public domain`);assert.ok(fetcher.includes(`key: '${p.file}'`),`${key} is fetched by the script`)}
    assert.ok(p.credit&&r.pictureCards[key],`${key} has a card and a credit`);
    // On its wall, clear of the corner posts, with nothing else of the room's hung on that stretch.
    const half=p.width/2+.06,span=p.wall==='south'?w:d;assert.ok(Math.abs(p.along)+half<span/2-.42,`${key} clear of the corners`);
    if(p.wall==='west')for(const g of r.groups.filter(g=>g.wall==='west')){const n=r.books.filter(b=>b.userData.shelf===g.key).length,len=Math.max(1.8,Math.ceil(n>6?n/2:n)*.72+.6);assert.ok(Math.abs(p.along-g.along)-half>len/2,`${key} clear of the ${g.name} shelf`)}
    if(p.wall==='south'){for(const g of r.groups.filter(g=>g.wall==='south'))assert.ok(Math.abs(p.along-g.along)-half>g.length/2,`${key} clear of the ${g.name} shelf`);assert.ok(Math.abs(p.along+1.7)-half>.35+.05,`${key} clear of Etxepare’s title page`);assert.ok(p.along+half<-.75-.05,`${key} clear of the door`)}
    if(p.wall==='east'){assert.ok(Math.abs(p.along+1.7)-half>1.35,`${key} clear of the window and its shutters`)}
    const sheet=interactables.find(o=>o.userData.type==='basque-picture'&&o.userData.picture===key);assert.ok(sheet,key);
    r.interact(sheet);const last=shown.at(-1);assert.equal(last.src,`assets/pictures/${p.file}.jpg`);assert.equal(last.credit,p.credit);assert.equal(last.title,r.pictureCards[key][0]);
  }
  for(const m of fs.readFileSync('basque-room.js','utf8').matchAll(/basque-[a-z-]+(?=-wall\.jpg|\.jpg|')/g))if(/^basque-(chistera|arruty|partie|saint-jean|neuilly)$/.test(m[0]))assert.ok(manifest[m[0]],m[0]);
  assert.ok(game.includes('showPicture:showRoomPicture,pictures:\'assets/pictures/\''),'game.js hands over the picture card');
});

test('Éire · Euskadi: the panel on the east wall tells handball and pelota from 1932 to 2012 and opens Tom O’Connor’s history',()=>{
  const opened=[],{r,interactables}=room({openLink:p=>opened.push(p)});r.activate();
  const panel=interactables.find(o=>o.userData.type==='basque-link');assert.ok(panel,'the panel is hung');
  const {cx,cz,w}=r.room;assert.ok(Math.abs(panel.parent.position.x-(cx+w/2-.17))<.01,'on the east wall');
  const z=panel.parent.position.z-cz;assert.ok(z+.4<-1.7-1.35&&z-.4>-4.5+.4,'between the corner post and the window’s shutter');
  r.interact(panel);assert.equal(opened.at(-1).url,'https://www.ushandball.org/about/history-of-handball/');assert.equal(opened.at(-1).text,r.ireland.text,'the card tells the whole story');assert.ok(panel.userData.author.length<120,'a short line while looked at');
  const text=r.ireland.text;for(const fact of ['1932','José Aramendi','Manuel Urcelay','2002','International Officer, Tom O’Connor','Azkoitia in 2004','Roscommon in 2005','Segura in 2006','In 2012 the Basque Pelota Federation came to Ireland','1527'])assert.ok(text.includes(fact),fact);
  assert.ok(!/[“”"]/.test(text),'it quotes nobody');
  assert.ok(game.includes('openLink:openLinkCard,'),'game.js hands over the link card');
});
