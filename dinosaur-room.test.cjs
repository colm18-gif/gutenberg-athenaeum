// The Dinosaur Gallery (dinosaur-room.js): built for real with a stand-in for Three.js, its door in the Long Corridor's
// north branch, its three mistakes and the dinner they lead to, a reader's walk to every shelf and table, and every
// quotation checked against the book it is given to.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const read=f=>fs.readFileSync(f,'utf8'),source=read('dinosaur-room.js'),game=read('game.js'),corridorSource=read('long-corridor.js');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(read(file),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),listed=room=>arrivals.filter(e=>e[4]===room).map(e=>e[0]);

class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V(this.x,this.y,this.z)}copy(v){return this.set(v.x,v.y,v.z)}
  lerp(v,t){return this.set(this.x+(v.x-this.x)*t,this.y+(v.y-this.y)*t,this.z+(v.z-this.z)*t)}distanceTo(v){return Math.hypot(v.x-this.x,v.y-this.y,v.z-this.z)}}
const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
function thing(){
  let self;const scale=Object.assign(function(){return self},{x:1,y:1,z:1,set(){return scale},setScalar(){return scale}});
  const t={children:[],parent:null,visible:true,position:new V(),scale,userData:{},rotation:{x:0,y:0,z:0,set(){return this}},quaternion:{clone:()=>({})},
    add(...c){for(const x of c){x.parent=self;t.children.push(x)}return self},removeFromParent(){if(t.parent)t.parent.children.splice(t.parent.children.indexOf(self),1);t.parent=null},
    traverse(fn){fn(self);for(const c of t.children)c.traverse?.(fn)}};
  return self=new Proxy(t,{get:(o,k)=>k in o?o[k]:typeof k==='symbol'?undefined:any,set:(o,k,v)=>{o[k]=v;return true}});
}
const THREE=new Proxy({},{get:(o,k)=>k==='Vector3'?V:function(){return thing()}});
const ROOMS=['early','monsters','hunters','tales','dinner'].map(k=>'dinosaur-'+k);
function room({stored=[],search='',date=new Date(2026,6,1),reduced=true}={}){
  const timers=[],context={window:{},Math,Object,Array,Number,String,Set,Map,Date,Float32Array,setTimeout:f=>{timers.push(f);return 0}};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],store=new Map(stored.map(k=>[k,'1'])),tracked=[],links=[],shown=[],scene=thing();
  const r=context.window.createDinosaurRoom({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},sound(){},tone(){},
    move:(x,z)=>player.pos.set(x,0,z),corridor:{dinosaurDoor:{x:1710,z:-16.8,yaw:0},standBefore:d=>({x:d.x,z:d.z+2.2,yaw:Math.PI})},bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id,author:'Someone'}),
    registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),arrivals:Object.fromEntries(ROOMS.map(k=>[k,listed(k)])),analytics:{track:(e,p)=>tracked.push([e,p])},openBook(){},openLink:c=>links.push(c),showPicture:p=>shown.push(p),
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search,now:()=>date,isReduced:()=>reduced});
  const flush=()=>{for(const f of timers.splice(0))f()};
  return {r,player,interactables,notices,seats,store,tracked,links,shown,scene,flush,find:f=>interactables.find(o=>f(o.userData))};
}

test('it loads before game.js and is wired into the library',()=>{
  const order=[...read('index.html').matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.indexOf('dinosaur-room.js')>order.indexOf('long-corridor.js')&&order.indexOf('dinosaur-room.js')<order.indexOf('game.js'));
  for(const term of ['dinosaurRoom.floorAt','dinosaurRoom.allowed','dinosaurRoom.interact','dinosaurRoom.update','dinosaurRoom?.zoneAt(x,z)','dinosaur:dinosaurRoom&&(()=>dinosaurRoom.enter())',"iguanodon:'dinosaur'","['dinosaur','The Dinosaur Gallery']","['dinosaur-dinner','Inside the Iguanodon']"])assert.ok(game.includes(term),term);
  for(const k of ["'dinosaur':{beds:","'dinosaur-dinner':{beds:"])assert.ok(read('room-ambience.js').includes(k),k);
  assert.ok(read('exploration.js').includes("dinosaur:['"),'the despatch tube has a hint for it');
});

test('its door is the branch’s sixth north bay, with the sheet, the trestles and the panel gone from it',()=>{
  assert.match(corridorSource,/DINOSAUR_DOOR=\{x:branchBays\('north'\)\[5\]/);assert.match(corridorSource,/if\(x===DINOSAUR_DOOR\.x\)continue;/);assert.match(corridorSource,/dinosaurDoor:DINOSAUR_DOOR/);
  assert.doesNotMatch(corridorSource,/drape\(x0\+22/);assert.doesNotMatch(corridorSource,/const ex=x1-5\.9/,'and the trestles have gone, for the laboratory opposite');
});

test('every quotation is in its book, and every “quotation” on a card is one of them',()=>{
  const {r}=room(),text=id=>zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'),flat=s=>s.replace(/_/g,'').replace(/[‘’]/g,"'").replace(/\s+/g,' ');
  const quotes=Object.values(r.quotes);assert.ok(quotes.length>=6);
  for(const x of quotes)assert.ok(flat(text(x.book)).includes(flat(x.text)),x.text);
  for(const [title,body] of [...Object.values(r.cards),...Object.values(r.dinner),...Object.values(r.pictures).map(p=>[p.title,p.text])])for(const m of body.matchAll(/“([^”]*)”/g))assert.ok(quotes.some(x=>x.text===m[1]),`${title}: ${m[1]}`);
});

test('its shelves hold what they should, each book bundled or the library’s own, and all of them loaded at startup',()=>{
  const {r}=room();r.activate();const {groups,found}=r.catalogue();assert.equal(groups.length,4);
  for(const g of groups){assert.ok(g.books.length>=6,g.name);assert.equal(new Set(g.books.map(b=>b.id)).size,g.books.length)}
  assert.equal(found.id,62414);assert.equal(r.books.length,groups.reduce((n,g)=>n+g.books.length,1));
  const resolved=read('data/new-books-resolved.js');for(const k of ROOMS)for(const id of listed(k))assert.ok(resolved.includes(String(id))&&(fs.existsSync(`texts/bundled-gzip/pg${id}.txt.gz`)||fs.existsSync(`texts/pg${id}.txt`)),`${id} is bundled`);
  const everywhere=game+read('data/new-books.js')+read('data/wells-catalog.js');for(const id of Object.values(r.own).flat())assert.ok(new RegExp(`\\b${id}\\b`).test(everywhere),`${id} is always loaded`);
});

test('its pictures are in the repository and hang between the iron ribs, apart from one another and the shelves',()=>{
  const {r}=room(),on={west:[],east:[]};
  for(const p of Object.values(r.pictures)){assert.ok(fs.existsSync(`assets/pictures/${p.file}.jpg`)&&fs.existsSync(`assets/pictures/${p.file}-wall.jpg`),p.file);assert.match(p.credit,/Wikimedia Commons/);on[p.wall]?.push([p.along-p.width/2-.09,p.along+p.width/2+.09,p.title])}
  for(const g of r.catalogue().groups){const l=Math.ceil(g.books.length/2)*.66+.7;on[g.wall].push([g.along-l/2,g.along+l/2,g.name])}
  const ribs=Array.from({length:6},(_,i)=>-10.8+i*4.32);
  for(const list of Object.values(on)){list.sort((a,b)=>a[0]-b[0]);for(let i=1;i<list.length;i++)assert.ok(list[i][0]>=list[i-1][1],`${list[i-1][2]} and ${list[i][2]}`);
    for(const [a,b,name] of list)for(const z of ribs)assert.ok(z+.12<a||z-.12>b,`${name} is clear of the rib at ${z}`)}
});

test('a reader can walk from the door to everything, and right round the dinner table',()=>{
  const {r}=room();r.activate();const {cx,cz,d}=r.room;
  const reach=(start,ok)=>{const seen=new Set(),key=(x,z)=>`${Math.round(x*5)},${Math.round(z*5)}`,q=[start];seen.add(key(...start));while(q.length){const [x,z]=q.pop();for(const [a,b] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){const n=[x+a,z+b],k=key(...n);if(!seen.has(k)&&ok(...n)){seen.add(k);q.push(n)}}}return (x,z,r=.25)=>[...seen].some(k=>{const [a,b]=k.split(',').map(Number);return Math.hypot(a/5-x,b/5-z)<=r})};
  assert.ok(r.allowed(cx,cz+d/2-1.3),'the way in is clear');
  const at=reach([cx,cz+d/2-1.3],r.allowed);
  for(const [name,x,z] of [['the steps',cx-.95,cz-1.1],['the skeleton',cx+3,cz-1],['the case',cx,cz-d/2+2.6],['the cord',cx+2.6,cz-8.8],['the block',cx-6.5,cz+9.6],['the crate',cx+6.7,cz+9.6],['the early shelf',cx-8.4,cz-8.6],['the monsters',cx-8.4,cz+4.3],['the hunters',cx+8.4,cz-8.6],['the tales',cx+8.4,cz+4.3],['the studio',cx-8.4,cz-4.3],['the fight',cx+8.4,cz]])assert.ok(at(x,z,.4),name);
  const I=r.inner,inside=reach([I.cx+1.75,I.cz+I.d/2-1.35],r.allowed);assert.ok(r.allowed(I.cx+1.75,I.cz+I.d/2-1.35),'the way in by the plate is clear');
  assert.ok(inside(I.cx+1.8,I.cz-1.5),'down one side of the table');assert.ok(!r.allowed(I.cx,I.cz),'the table is solid');
});

test('the horn, the head and the block are put right, and only then does the plate open on the dinner',()=>{
  const {r,interactables,notices,store,tracked,flush,find}=room();r.activate();const use=k=>r.interact(find(d=>d.type==='dinosaur-use'&&d.key===k));
  use('hatch');assert.match(notices.at(-1),/still arguing about where the horn goes, which end of the sea-lizard is the front and what is in the block/);
  use('horn');assert.ok(r.puts.horn);use('head');assert.ok(r.puts.head);flush();assert.equal(r.lit,false);
  use('hatch');assert.match(notices.at(-1),/arguing about what is in the block from Lyme\./);
  for(let i=0;i<5;i++)use('stone');assert.equal(r.puts.stone,5);assert.match(notices.at(-1),/Mary Anning/);flush();assert.equal(r.lit,true);
  use('hatch');assert.equal(store.get('athenaeum-dinosaur-dinner'),'1');assert.deepEqual(JSON.parse(JSON.stringify(tracked.at(-1))),['Secret Found',{secret:'dinosaur-dinner'}]);assert.match(notices.at(-1),/twenty-one gentlemen/);
  use('toast');assert.match(notices.at(-1),/To the Iguanodon/);flush();assert.match(notices.at(-1),/has dined/);
});

test('on New Year’s Eve, or once found, the plate is already lit',()=>{
  for(const [o,lit] of [[{},false],[{date:new Date(2026,11,31)},true],[{date:new Date(2026,11,30)},false],[{stored:['athenaeum-dinosaur-dinner']},true],[{search:'?iguanodon'},true]]){const {r}=room(o);r.activate();assert.equal(r.lit,lit,JSON.stringify(o))}
});

test('the seats open the room’s own books, and leaving frees it all but the door',()=>{
  const {r,interactables,player,seats}=room(),before=interactables.length;r.enter();r.update(1,0);assert.equal(seats.length,6);assert.ok(seats[0].bookIds.length>20);
  assert.ok(interactables.length>before);r.leave();player.pos.set(0,0,0);r.update(2,0);assert.ok(r.built);r.update(40,0);assert.equal(r.built,false);assert.equal(interactables.length,before);
  assert.match(source,/near&&\(root\|\|window\.libraryMayBuild\?\.\(\)!==false\)/);assert.equal((source.match(/new THREE\.PointLight/g)||[]).length,2,'one kind of lamp in the hall and one in the beast');
});

test('it stands clear of every other room out here',()=>{
  const {r}=room();for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.js')&&f!=='dinosaur-room.js'))for(const m of read(f).matchAll(/cx:(\d{4}),cz:(-?\d+)/g))for(const R of [r.room,r.inner])assert.ok(Math.hypot(m[1]-R.cx,m[2]-R.cz)>60,`${f} ${m[0]}`);
});
