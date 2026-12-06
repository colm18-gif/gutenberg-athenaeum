// The House of Wisdom (house-of-wisdom.js): built for real with a stand-in for Three.js. The astrolabe that stands in the
// court at Ephesus while the court is built, its rete turned to the bright star, the room in Baghdad with its books in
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
function room({stored=[],search='',celsusBuilt=true}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,setTimeout:fn=>fn()};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],scene=thing(),store=new Map(stored.map(k=>[k,'1'])),tracked=[],moves=[];
  const celsus={court:{cx:2500,cz:12,w:22,d:22},built:celsusBuilt,activate(){celsus.built=true}};
  const r=context.window.createHouseOfWisdom({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},
    move:(x,z,yaw)=>{player.pos.set(x,0,z);moves.push(yaw)},celsus,bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id}),registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),
    arrivals:Object.fromEntries(KEYS.map(k=>[k,listed(k)])),analytics:{track:(e,p)=>tracked.push([e,p])},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search});
  return {r,player,interactables,notices,seats,store,tracked,moves,celsus};
}
const find=(interactables,type)=>interactables.find(o=>o.userData.type===type);

test('it loads before game.js and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);
  assert.ok(order.indexOf('house-of-wisdom.js')>order.indexOf('celsus-room.js')&&order.indexOf('house-of-wisdom.js')<order.indexOf('game.js'));
  for(const term of ['houseOfWisdom.floorAt','houseOfWisdom.allowed','houseOfWisdom.blocks','houseOfWisdom.interact','houseOfWisdom.update','celsus:celsusRoom',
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

test('the astrolabe stands in the court at Ephesus only while the court is built, clear of the court’s own things',()=>{
  const {r,interactables,celsus,player}=room({celsusBuilt:false});
  r.update(1);assert.equal(r.porchBuilt,false);assert.ok(!find(interactables,'wisdom-porch'));
  celsus.built=true;r.update(2);assert.equal(r.porchBuilt,true);assert.ok(find(interactables,'wisdom-porch'));
  // A great astrolabe on a dais west of the way in, clear of the bench (cx+4.2, cz+1.2), the torches (cx±2.6, cz+2.6),
  // the cypresses (cx±9.9 at cz−6.5, −2.1, 2.3, 6.7), the Stoa's door (cx−10.8, cz+.1) and the west doorway (cx−5.4, z 1.8).
  assert.ok(r.porch.x<2500&&r.porch.z>12,'west of the way in, in the south half of the court');
  for(const [x,z] of [[2504.2,13.2],[2497.4,14.6],[2502.6,14.6],[2490.1,14.3],[2490.1,18.7],[2490.1,9.9],[2489.2,12.1],[2494.6,1.8]])
    assert.ok(Math.hypot(x-r.porch.x,z-r.porch.z)>r.porch.r+.8,`clear of ${x},${z}`);
  // Its face is turned to the reader coming in from the corridor (cx, cz+9.4), a few steps away.
  const toArrival=Math.atan2(2500-r.porch.x,21.4-r.porch.z);assert.ok(Math.abs(r.porch.yaw-toArrival)<.01);
  // In plain view from there: under 12 m, and within 35° of straight ahead (the reader arrives facing north).
  assert.ok(Math.hypot(2500-r.porch.x,21.4-r.porch.z)<12);assert.ok(Math.atan2(2500-r.porch.x,21.4-r.porch.z)<35*Math.PI/180);
  // The way in and the walk from it to the front's middle doorway are not blocked; the dais is solid.
  for(let z=21.4;z>=2;z-=.5)assert.equal(r.blocks(2500,z),false,`the way to the front at z ${z}`);
  assert.equal(r.blocks(r.porch.x,r.porch.z),true);assert.equal(r.blocks(r.porch.x+r.porch.r,r.porch.z),true);
  assert.ok(r.star.z<12-10&&r.star.x<2500,'the star is over the front, in the north-west');
  celsus.built=false;r.update(3);assert.equal(r.porchBuilt,false);assert.ok(!find(interactables,'wisdom-porch'),'freed with the court');
});

test('turning the rete twice names two other stars; the third time it sights Vega and the reader stands in Baghdad',()=>{
  const {r,interactables,notices,player,moves,tracked}=room();r.update(1);
  const astrolabe=find(interactables,'wisdom-porch');
  assert.ok(r.interact(astrolabe));assert.match(notices.at(-1),/الدبران.*Aldebaran.*not the star/);assert.equal(r.built,false);
  assert.ok(r.interact(astrolabe));assert.match(notices.at(-1),/النسر الطائر.*Altair/);
  assert.ok(r.interact(astrolabe));assert.match(notices.at(-2),/النسر الواقع.*Vega/);
  assert.ok(r.built,'the room is built');assert.ok(r.contains(player.pos.x,player.pos.z));assert.ok(r.allowed(player.pos.x,player.pos.z),'the arrival is open floor');
  assert.equal(moves.at(-1),-Math.PI/2,'facing east, down the hall');
  assert.ok(tracked.some(([e,p])=>e==='Room Explored'&&p.room==='house-of-wisdom'));
  // Once found, the astrolabe goes straight there.
  const again=room({stored:['athenaeum-wisdom-euclid']});again.r.update(1);again.r.interact(find(again.interactables,'wisdom-porch'));assert.ok(again.r.built);
});

test('the room: its shelves, desks with seats, a way back to Ephesus, all clear of one another and of other rooms',()=>{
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
  const back=find(interactables,'wisdom-exit');assert.equal(back.userData.action,'SIGHT THE STAR');
  r.interact(back);const dist=Math.hypot(player.pos.x-r.porch.x,player.pos.z-r.porch.z);assert.ok(dist>r.porch.r+.4&&dist<r.porch.r+2,'back before the great astrolabe in the court');
  // Facing it (a yaw of 0 faces −z).
  const yaw=moves.at(-1);assert.ok((-Math.sin(yaw))*(r.porch.x-player.pos.x)+(-Math.cos(yaw))*(r.porch.z-player.pos.z)>dist*.99,'facing the astrolabe');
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
