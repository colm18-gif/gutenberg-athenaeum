// The House of Wisdom (house-of-wisdom.js): built for real with a stand-in for Three.js. The carved screen at the far end
// of the Long Corridor, straight ahead through the arch, whose leaves fold back on Baghdad; the room with its books in
// Arabic (read right to left), the translators' desks, and the abandoned desk whose pen finishes Euclid's definitions.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('house-of-wisdom.js','utf8');
const game=fs.readFileSync('game.js','utf8'),index=fs.readFileSync('index.html','utf8'),ambience=fs.readFileSync('room-ambience.js','utf8'),
  exploration=fs.readFileSync('exploration.js','utf8'),newBooks=fs.readFileSync('scripts/new-books.mjs','utf8'),wikisource=fs.readFileSync('scripts/wikisource.mjs','utf8'),
  read=fs.readFileSync('read.html','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS');

class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V().set(this.x,this.y,this.z)}copy(v){return this.set(v.x,v.y,v.z)}}
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
function thing(){
  let self;const scale=Object.assign(function(){return self},{x:1,y:1,z:1,set(){return scale}});
  const t={children:[],parent:null,visible:true,position:new V(),scale,userData:{},rotation:{x:0,y:0,z:0,set(){return this}},quaternion:{clone:()=>({})},material:{opacity:.7},
    add(...c){for(const x of c){x.parent=self;t.children.push(x)}return self},removeFromParent(){if(t.parent)t.parent.children.splice(t.parent.children.indexOf(self),1);t.parent=null},
    traverse(fn){fn(self);for(const c of t.children)c.traverse?.(fn)}};
  return self=new Proxy(t,{get:(o,k)=>k in o?o[k]:typeof k==='symbol'?undefined:any,set:(o,k,v)=>{o[k]=v;return true}});
}
const THREE=new Proxy({},{get:()=>function(){return thing()}});
const KEYS=['wisdom-arabic','wisdom-translated','wisdom-history','wisdom-mahjar','wisdom-euclid'];
const listed=room=>arrivals.filter(e=>e[4]===room).map(e=>typeof e[0]==='number'?e[0]:90000+arrivals.indexOf(e));
const corridorSource=fs.readFileSync('long-corridor.js','utf8');
function room({stored=[],search=''}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,setTimeout:fn=>fn()};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],scene=thing(),store=new Map(stored.map(k=>[k,'1'])),tracked=[],moves=[];
  // The Long Corridor's real north branch: x 1688–1712, z −17 to −12; the corridor itself z −12 to 12, its door at z 12.
  const branch={cx:1700,cz:-14.5,w:24,d:5},corridor={branch,wisdomScreen:{x:1700,z:-17+.15+.02,yaw:0,side:'north'},activated:0,
    activate(){corridor.activated++},standBefore(door,back=2.2){corridor.activate();return {x:door.x+Math.sin(door.yaw)*back,z:door.z+Math.cos(door.yaw)*back,yaw:door.yaw+Math.PI}}};
  const r=context.window.createHouseOfWisdom({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},
    move:(x,z,yaw)=>{player.pos.set(x,0,z);moves.push(yaw)},corridor,bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id}),registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),
    arrivals:Object.fromEntries(KEYS.map(k=>[k,listed(k)])),analytics:{track:(e,p)=>tracked.push([e,p])},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search});
  return {r,player,interactables,notices,seats,store,tracked,moves,corridor,scene};
}
const find=(interactables,type)=>interactables.find(o=>o.userData.type===type);

test('it loads before game.js and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert.ok(order.indexOf('house-of-wisdom.js')>order.indexOf('long-corridor.js')&&order.indexOf('house-of-wisdom.js')<order.indexOf('game.js'));
  for(const term of ['houseOfWisdom.floorAt','houseOfWisdom.allowed','houseOfWisdom.interact','houseOfWisdom.update','corridor:longCorridor',
    "if(houseOfWisdom?.contains(x,z))return 'house-of-wisdom'","'house-of-wisdom':houseOfWisdom&&(()=>houseOfWisdom.enter())","baghdad:'house-of-wisdom'","['house-of-wisdom','The House of Wisdom']"])
    assert.ok(game.includes(term),term);
  for(const key of KEYS)assert.ok(game.includes(`'${key}'`),key);
  assert.ok(ambience.includes("'house-of-wisdom':{beds:"),'it has an ambience');
  assert.ok(exploration.includes("'house-of-wisdom':["),'the despatch tube has a hint for it');
});

test('its books in Arabic come from Arabic Wikisource and are marked as Arabic, read right to left',()=>{
  assert.match(wikisource,/ar:\{name:'Arabic',host:'ar\.wikisource\.org',author:'مؤلف'/);
  assert.match(newBooks,/'wisdom-arabic':'ar'/);assert.match(game,/'wisdom-arabic':'ar','wisdom-euclid':'ar'\}/);assert.match(newBooks,/'wisdom-euclid':'ar'/);
  for(const key of KEYS)assert.match(newBooks,new RegExp(`'${key}'`),key);
  const arabic=arrivals.filter(e=>e[4]==='wisdom-arabic');
  assert.ok(arabic.length>=8,'a shelf of books in Arabic');
  for(const [id,title,author,,,note] of arabic){assert.ok(String(id).startsWith('ws:'),title);assert.match(title,/\p{Script=Arabic}/u,title);assert.match(author,/\p{Script=Arabic}.*\([A-Za-z]/u,`${title}: the author in Arabic, then in Latin letters`);assert.ok(note.split(/(?<=[.!?])\s/).length>=3,title)}
  // The reader runs an Arabic book's pages right to left, first page on the right; the plain text page too.
  assert.match(game,/const rtl=selected\?\.userData\?\.book\?\.language==='ar'/);assert.match(game,/page\.dir=rtl\?'rtl':''/);
  assert.match(read,/Arabic:'ar'/);assert.match(read,/if\(lang==='ar'\)root\.dir='rtl'/);
  for(const key of KEYS)assert.ok(arrivals.some(e=>e[4]===key),`${key} has books`);
  // Every shelf the room lists is one with books, and every shelf with books has a place in the room.
  for(const key of KEYS.slice(0,4))assert.match(source,new RegExp(`\\{key:'${key}'`),`${key} is one of the room's shelves`);
});

test('the way in is a carved screen straight ahead from the Long Corridor’s door, through the arch, hung from the start',()=>{
  const {r,interactables,scene}=room();
  const screen=find(interactables,'wisdom-screen');assert.ok(screen,'hung at once, before anything is built');assert.equal(screen.userData.action,'OPEN THE SCREEN');
  assert.equal(r.built,false);assert.ok(scene.children.length>=1,'in the scene, not in the room');
  // The corridor hands over its place: the middle of the branch's north wall, facing south into the branch.
  assert.match(corridorSource,/WISDOM_SCREEN=\{x:BRANCH\.cx,z:BRANCH\.cz-BRANCH\.d\/2\+WALL\/2\+\.02,yaw:0/);assert.match(corridorSource,/wisdomScreen:WISDOM_SCREEN/);
  assert.equal(r.screen.x,1700);assert.equal(r.screen.yaw,0);
  // Straight ahead from the corridor's door (x 1700, z 12): in line with the arch (3 m wide) and under its head (3.8 m).
  assert.ok(Math.abs(r.screen.x-1700)<.01&&r.screen.z<-16.5&&12-r.screen.z<30,'24 m and more up the corridor, dead ahead');
  assert.ok(r.screen.w<3+.01&&r.screen.h<3.8,'framed by the arch from the door');
  // The corridor leaves its place clear: no raised panel or pilaster behind it, and the works moved away from it.
  assert.match(corridorSource,/if\(x===BASQUE_DOOR\.x\|\|behindScreen\(x\)\)continue;/);assert.match(corridorSource,/if\(x===WISDOM_SCREEN\.x\)\{/);
  const works=corridorSource.slice(corridorSource.indexOf('function buildWorks'),corridorSource.indexOf('const blockedByWorks'));
  assert.doesNotMatch(works,/const nx=cx\+1\.9/,'the easel no longer stands before it');
  assert.match(works,/scaffold\(x0\+3\.2,x0\+7\.4,z0,1\)/,'the scaffold stops short of it');
  assert.match(corridorSource,/Straight ahead, beyond the arch, a carved screen glows/,'the corridor’s welcome points to it');
  assert.doesNotMatch(game+corridorSource+exploration+fs.readFileSync('celsus-room.js','utf8'),/astrolabe in the court|great astrolabe/,'no astrolabe left');
});

test('its leaves fold back and the reader stands in Baghdad; the room’s side of it folds back on the corridor',()=>{
  const {r,interactables,notices,player,moves,tracked,corridor}=room();
  const screen=find(interactables,'wisdom-screen');
  // The stand-in runs timers at once; the leaves have been asked to open and to fold shut behind the reader.
  assert.ok(r.interact(screen));
  assert.ok(r.built,'the room is built');assert.ok(r.contains(player.pos.x,player.pos.z));assert.ok(r.allowed(player.pos.x,player.pos.z),'the arrival is open floor');
  assert.equal(moves.at(-1),-Math.PI/2,'facing east, down the hall');
  assert.match(notices.at(-1),/carved screen in the wall behind you is the way back to the Long Corridor/);
  assert.ok(tracked.some(([e,p])=>e==='Room Explored'&&p.room==='house-of-wisdom'));
  // The way back is the screen's other side, in the west wall right behind the arrival, under a plate for the corridor.
  assert.ok(r.back.x<r.room.cx-r.room.w/2+.5,'in the west wall');assert.ok(Math.hypot(r.arrive.x-r.back.x,r.arrive.z-r.back.z)<3,'just behind the arrival');
  assert.ok(r.allowed(r.back.x+1,r.back.z));
  // Its posts and tiles keep inside the wall's length (z −306 to −294).
  assert.ok(r.back.z-(r.screen.w/2+.22)>r.room.cz-r.room.d/2&&r.back.z+(r.screen.w/2+.22)<r.room.cz+r.room.d/2);
  const back=find(interactables,'wisdom-exit');assert.equal(back.userData.action,'OPEN THE SCREEN');
  r.interact(back);assert.ok(corridor.activated>0,'the corridor is built for the way back');
  // Set down in the branch in front of the screen, facing away from it towards the arch, inside the branch.
  assert.ok(Math.abs(player.pos.x-1700)<.01&&Math.abs(player.pos.z-(r.screen.z+2.2))<.01);assert.ok(Math.abs(moves.at(-1)-Math.PI)<1e-9);
  assert.ok(player.pos.z>-17+.5&&player.pos.z<-12-.5);assert.match(notices.at(-1),/screen folding shut behind you/);
  // Found or not, the screen always opens.
  const again=room({stored:['athenaeum-wisdom-euclid']});again.r.interact(find(again.interactables,'wisdom-screen'));assert.ok(again.r.built);
});

test('the room: its shelves, desks with seats, a way back to the corridor, all clear of one another and of other rooms',()=>{
  const {r,interactables,seats,player,notices,moves}=room();r.enter();
  const {cx,cz,w,d}=r.room;
  // Far from every other room out here (the Basque Room at x 4200, the Railway Room at 3900, the Christmas parlour at 3600).
  for(const [x,z,hw,hd] of [[4200,-300,5.5,4.5],[3900,-300,6,4.5],[3600,0,8,8]])assert.ok(Math.abs(cx-x)>w/2+hw+20||Math.abs(cz-z)>d/2+hd+20);
  assert.equal(seats.length,4,'a cushion at each desk is a seat');assert.ok(seats.every(s=>Array.isArray(s.bookIds)));
  assert.ok(r.seatBooks.length>0&&r.books.length===r.seatBooks.length,'the shelves are filled and the seats draw from them');
  assert.equal(r.desks.map(d=>d.key).join(),'galen,ptolemy,aristotle,euclid');
  // The way back is on the west wall, right behind the reader's arrival, and reachable: open floor before it.
  assert.ok(r.back.x<cx-w/2+.5,'in the west wall');assert.ok(Math.hypot(r.arrive.x-r.back.x,r.arrive.z-r.back.z)<3,'just behind the arrival');
  assert.ok(r.allowed(r.back.x+1,r.back.z));
  // The middle of the hall, between the desks and the arcade, is open; the walls are not.
  player.pos.set(cx,0,cz);assert.ok(r.allowed(cx,cz+2.2));assert.ok(!r.allowed(cx,cz+d/2-.1),'the arcade’s parapet');assert.ok(!r.allowed(cx-w/2+.1,cz));
  r.update(1);r.update(40);assert.ok(r.built,'kept while the reader is inside');
  player.pos.set(0,0,0);r.update(80);assert.equal(r.built,false,'freed after the reader leaves');
});

test('the abandoned desk: the pen finishes Euclid’s first definitions and leaves the book kept only in Arabic, found for good',()=>{
  const {r,interactables,notices,store,tracked}=room();r.enter();
  const desk=find(interactables,'wisdom-euclid');assert.equal(desk.userData.action,'TAKE UP THE PEN');assert.equal(r.found,false);
  r.interact(desk);assert.equal(store.get('athenaeum-wisdom-euclid'),'1');assert.ok(r.found);
  assert.ok(tracked.some(([e,p])=>e==='Secret Found'&&p.secret==='wisdom-euclid'));
  assert.match(notices.at(-1),/A point is that which has no part\. A line is breadthless length\. The ends of a line are points\./);
  assert.match(notices.at(-1),/Van Dyck/);
  assert.ok(r.books.some(b=>b.userData.shelf==='wisdom-euclid'),'the book is on the desk');
  assert.equal(listed('wisdom-euclid').length,1);
  const [id,title]=arrivals.find(e=>e[4]==='wisdom-euclid');assert.equal(id,'ws:كتاب في الأصول الهندسية');assert.match(title,/الأصول الهندسية/);
  // ?euclid shows it at once.
  const shown=room({search:'?euclid'});shown.r.enter();assert.ok(shown.r.found);
});

test('the definitions on the desk: three lines each of Greek, Arabic and English, and the Arabic said to be the library’s own',()=>{
  const {r}=room();const e=r.euclid;
  assert.equal(e.greek.length,3);assert.equal(e.arabic.length,3);assert.equal(e.english.length,3);
  assert.equal(e.greek[0],'Σημεῖόν ἐστιν, οὗ μέρος οὐθέν.');assert.ok(e.arabic[0].startsWith(e.stopped),'the translator stopped inside the first line');
  for(const line of e.arabic)assert.match(line,/^[\p{Script=Arabic}\s.]+$/u);
  assert.match(source,/the Arabic is the\s+\/\/ library's own rendering|The Arabic is the library's own rendering/);
  assert.match(r.cards.euclidDone[1],/the library’s own rendering/);
  // Cards say only what is well attested, and admit what is argued over.
  assert.match(r.cards.sign[1],/historians differ/);
  assert.doesNotMatch(Object.values(r.cards).map(c=>c[1]).join(' '),/ran black with ink|thousand scholars/i);
});
