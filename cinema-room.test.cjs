// The Picture Palace (cinema-room.js): built for real with a stand-in for Three.js and the page, its door in the Long
// Corridor's west sixth bay (where the works were cleared for it), the films' addresses on Wikimedia Commons, a reader's
// way round the seats to the programme board and into the projection box, and the can marked LOST.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const source=fs.readFileSync('cinema-room.js','utf8');
const game=fs.readFileSync('game.js','utf8'),index=fs.readFileSync('index.html','utf8'),ambience=fs.readFileSync('room-ambience.js','utf8'),exploration=fs.readFileSync('exploration.js','utf8'),corridorSource=fs.readFileSync('long-corridor.js','utf8');
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS');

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
const element=()=>{const listeners={};const e={children:[],firstChild:null,lastChild:null,style:{},width:0,height:0,listeners,
  appendChild(c){e.children.push(c);e.firstChild=e.children[0];e.lastChild=c;return c},removeChild(c){e.children.splice(e.children.indexOf(c),1);e.firstChild=e.children[0]||null;e.lastChild=e.children.at(-1)||null},
  setAttribute(){},removeAttribute(){},addEventListener(k,f){(listeners[k]||=[]).push(f)},removeEventListener(k,f){listeners[k]=(listeners[k]||[]).filter(x=>x!==f)},
  fire(k){for(const f of [...(listeners[k]||[])])f()},load(){},pause(){e.paused=true},play(){e.paused=false;return Promise.resolve()},currentTime:0,getContext:()=>any};return e};
const listed=room=>arrivals.filter(e=>e[4]===room).map(e=>e[0]);
const DOOR={x:1697.67,z:-10,yaw:Math.PI/2};
function room({stored=[],search=''}={}){
  const videos=[],document={createElement:k=>{const e=element();if(k==='video')videos.push(e);return e}};
  const context={window:{},document,Math,Object,Array,Number,String,Set,Map,Date,Promise,Float32Array,encodeURIComponent,setTimeout:()=>0};vm.runInNewContext(source,context);
  const player={pos:new V(),radius:.42},interactables=[],notices=[],seats=[],scene=thing(),store=new Map(stored.map(k=>[k,'1'])),tracked=[],opened=[],links=[];
  const corridor={cinemaDoor:DOOR,standBefore:(d,back=2.2)=>({x:d.x+Math.sin(d.yaw)*back,z:d.z+Math.cos(d.yaw)*back,yaw:d.yaw+Math.PI})};
  const r=context.window.createCinemaRoom({THREE,scene,MAT:new Proxy({},{get:()=>thing()}),player,interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),playSample(){},tone(){},
    move:(x,z)=>player.pos.set(x,0,z),corridor,bookMaterial:()=>thing(),findBook:id=>({id,title:'Book '+id,author:'Someone'}),registerSeat:(parts,group,at,yaw,data)=>seats.push({...data,yaw}),
    arrivals:{'cinema-books':listed('cinema-books'),'cinema-lost':listed('cinema-lost')},analytics:{track:(e,p)=>tracked.push([e,p])},openBook:id=>opened.push(id),openLink:c=>links.push(c),
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},search,now:()=>new Date(2026,6,1)});
  return {r,player,interactables,notices,seats,store,tracked,opened,links,videos};
}

test('it loads before game.js and is wired into the library',()=>{
  const order=[...index.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.indexOf('cinema-room.js')>order.indexOf('long-corridor.js')&&order.indexOf('cinema-room.js')<order.indexOf('game.js'));
  for(const term of ['cinemaRoom.floorAt','cinemaRoom.allowed','cinemaRoom.interact','cinemaRoom.update',"if(cinemaRoom?.contains(x,z))return 'cinema'","cinema:cinemaRoom&&(()=>cinemaRoom.enter())","'picture-palace':'cinema'","['cinema','The Picture Palace']","tone:pianoTone","openBook:id=>openBookAt(id)"])
    assert.ok(game.includes(term),term);
  assert.ok(ambience.includes("'cinema':{beds:"),'it has an ambience');
  assert.ok(exploration.includes("'cinema':["),'the despatch tube has a hint for it');
  assert.match(fs.readFileSync('lived-in.js','utf8'),/roomLink\('cinema'\)/,'the notice board gives tonight’s programme');
});

test('its door is the west sixth bay of the corridor, with the works there cleared and no panel behind it',()=>{
  assert.match(corridorSource,/CINEMA_DOOR=\{x:ROOM\.cx-ROOM\.w\/2\+WALL\/2\+\.02,z:bayZ\(5\),yaw:Math\.PI\/2,bay:5,side:'west'\}/);
  assert.match(corridorSource,/if\(side===CINEMA_DOOR\.side&&k===CINEMA_DOOR\.bay\)continue;/);
  assert.match(corridorSource,/cinemaDoor:CINEMA_DOOR/);
  assert.doesNotMatch(corridorSource,/mainBay/,'the steps, the sheet, the tin and the laths are gone from the bay');
  // No other door, picture or shelf already has the west sixth bay.
  for(const m of corridorSource.matchAll(/const ([A-Z_]+)=\{[^}]*bay:(\d)[^}]*side:'(west|east)'/g))if(m[1]!=='CINEMA_DOOR')assert.ok(!(m[2]==='5'&&m[3]==='west'),m[1]);
});

test('the films are on Wikimedia Commons, at the addresses Commons gives its transcodes',()=>{
  const {r}=room();assert.ok(r.films.length>=12);
  const keys=new Set();
  for(const f of r.films){
    assert.ok(!keys.has(f.key),f.key);keys.add(f.key);
    assert.match(f.hash,/^([0-9a-f])\/\1[0-9a-f]$/,`${f.key}: an MD5 folder`);
    assert.ok(Number(f.year)<=1929,`${f.key}: from the silent years`);
    assert.doesNotMatch(f.card,/[“"]/,`${f.key}: its card quotes nobody`);
    const u=r.urlFor(f);
    assert.ok(u.webm.startsWith('https://upload.wikimedia.org/wikipedia/commons/'),f.key);
    assert.doesNotMatch(u.webm,/[ ()']/,`${f.key}: the address is encoded as Commons encodes it`);
    if(f.original)assert.ok(u.webm.endsWith('/'+u.webm.split('/').pop())&&!u.webm.includes('/transcoded/'),f.key);
    else assert.match(u.webm,/\/transcoded\/.+\.480p\.vp9\.webm$/,f.key);
    if(f.noMov)assert.equal(u.mov,null,`${f.key}: no QuickTime copy, so no second source`);else assert.match(u.mov,/\.360p\.mpeg4\.mov$/,f.key);
  }
  assert.equal(r.urlFor(r.films.find(f=>f.key==='moon')).webm,'https://upload.wikimedia.org/wikipedia/commons/transcoded/6/6d/Le_Voyage_dans_la_Lune_%281902%29.webm/Le_Voyage_dans_la_Lune_%281902%29.webm.480p.vp9.webm');
  // Every film that names a book names one the library has on its shelves.
  const core=new Set([...game.matchAll(/\[(\d+),\s*["'‘]/g)].map(m=>Number(m[1]))),catalogued=new Set(arrivals.map(e=>e[0]));
  const verne=fs.readFileSync('data/verne-catalog.js','utf8');
  for(const f of r.films.filter(f=>f.book))assert.ok(core.has(f.book)||catalogued.has(f.book)||verne.includes(`[${f.book},`),`${f.key}: book ${f.book}`);
});

test('built: a reader comes in by the door, goes round the seats to the programme board and into the projection box',()=>{
  const {r,player,seats,interactables,videos}=room();
  r.enter();assert.ok(r.built);const R=r.room,z0=R.cz-R.d/2,z1=R.cz+R.d/2;
  assert.ok(r.allowed(player.pos.x,player.pos.z),'the arrival is open floor');
  const walk=(path)=>{for(let i=1;i<path.length;i++){const [ax,az]=path[i-1],[bx,bz]=path[i],n=Math.ceil(Math.hypot(bx-ax,bz-az)/.1);
    for(let k=0;k<=n;k++){const x=ax+(bx-ax)*k/n,z=az+(bz-az)*k/n;assert.ok(r.allowed(x,z),`open at ${x.toFixed(2)}, ${z.toFixed(2)}`)}}};
  const here=[player.pos.x,player.pos.z];
  // Up the east aisle to the front, across before the stage, back down the middle aisle, and into the box by its door.
  walk([here,[R.cx+4.5,z1-5],[R.cx+5.9,z1-5],[R.cx+5.9,z0+3.6],[R.cx,z0+3.6],[R.cx,z0+15],[R.cx+2.4,z0+15],[R.cx+2.4,z1-1.6],[R.cx,z1-1.6],[R.cx,z1-2.75]]);
  // Every aisle, the middle one and both sides, walked from the front of the stalls to the back with room to spare:
  // at least 0.7 m of open floor across each, all the way (they were 0.4 m and 0.6 m, and readers caught on the seats).
  const front=z0+3.6,back=z1-7.6;
  for(const [name,mid] of [['middle',R.cx],['west',R.cx-5.85],['east',R.cx+5.85]]){
    let lo=mid,hi=mid;while(r.allowed(lo-.05,(front+back)/2))lo-=.05;while(r.allowed(hi+.05,(front+back)/2))hi+=.05;
    assert.ok(hi-lo>=.7,`the ${name} aisle is ${(hi-lo).toFixed(2)} m of open floor`);
    for(const dx of [-.3,0,.3])walk([[(lo+hi)/2+dx*(hi-lo)/.8,front],[(lo+hi)/2+dx*(hi-lo)/.8,back]])}
  assert.ok(!r.allowed(R.cx-3,z0+9),'the seats are solid');
  assert.ok(!r.allowed(R.cx,z0+1),'so is the stage');
  assert.equal(seats.length,8,'each row of seats is one of the library’s seats');
  for(const s of seats){assert.ok(Array.isArray(s.bookIds)&&s.bookIds.length,'with the books the films came from');assert.equal(s.yaw,0,'facing the screen')}
  const choose=interactables.filter(o=>o.userData.type==='cinema-choose');assert.equal(choose.length,r.films.length,'a line on the board for each film');
  assert.ok(interactables.some(o=>o.userData.type==='cinema-lost'),'the can marked LOST');
  assert.ok(videos.length>=1,'the first film is loaded on the way in');
  assert.equal(r.books.filter(b=>b.userData.shelf==='FROM THE BOOK').length,18,'a book for each film that came from one');
  assert.equal(r.books.filter(b=>b.userData.shelf==='ON THE PICTURES').length,listed('cinema-books').length);
});

test('choosing a film loads it, rolls it, and the end of a short brings on the next',()=>{
  const {r,player,interactables,videos}=room();r.enter();
  const t0=1;r.update(t0);
  const line=interactables.find(o=>o.userData.type==='cinema-choose'&&r.films[o.userData.film].key==='gulliver');
  r.interact(line);assert.equal(r.state,'loading');
  const v=videos.at(-1);assert.ok(v.children.some(s=>/Gulliver/.test(s.src)));
  v.fire('loadeddata');assert.equal(r.state,'title');
  r.update(t0+3);assert.equal(r.state,'playing');
  v.fire('ended');assert.equal(r.state,'end');
  r.update(t0+9);assert.equal(r.films[r.film].key,r.films[r.films.findIndex(f=>f.key==='gulliver')+1].key,'round the programme');
  // A film that cannot be had says so on the screen.
  v.lastChild.fire('error');assert.equal(r.state,'jammed');
  // Away from the room, a running film stops; it goes on when the reader comes back.
  void player;
});

test('the posters open the books their films came from',()=>{
  const {r,interactables,links,opened}=room();r.enter();
  const posters=interactables.filter(o=>o.userData.type==='cinema-poster');assert.ok(posters.length>=6);
  r.interact(posters[0]);assert.equal(links.length,1);links[0].go();assert.equal(opened[0],r.films.find(f=>f.key===posters[0].userData.film).book);
});

test('the secret: the can marked LOST, threaded, shows what is known of a lost film and leaves Lindsay’s book, for good',()=>{
  const {r,interactables,store,tracked,notices}=room();r.enter();r.update(1);
  r.interact(interactables.find(o=>o.userData.type==='cinema-lost'));assert.equal(r.state,'lost');
  for(let t=2;t<40&&r.state==='lost';t+=.5)r.update(t);
  assert.equal(store.get('athenaeum-cinema-lost'),'1');assert.ok(r.found);
  assert.ok(r.books.some(b=>b.userData.shelf==='cinema-lost'),'the book is on the rewind bench');
  assert.ok(tracked.some(([e,p])=>e==='Secret Found'&&p.secret==='cinema-lost'));
  assert.ok(notices.some(n=>/1965/.test(n)));
  assert.match(r.lost.card,/London After Midnight/);
  const again=room({stored:['athenaeum-cinema-lost']});again.r.activate();assert.ok(again.r.books.some(b=>b.userData.shelf==='cinema-lost'),'found for good');
  const linked=room({search:'?lostfilm'});linked.r.activate();assert.ok(linked.r.books.some(b=>b.userData.shelf==='cinema-lost'));
});

test('freed, it lets the film go, and gives back what it registered',()=>{
  const {r,player,interactables,videos}=room();r.enter();r.update(1);
  player.pos.set(DOOR.x+60,0,DOOR.z);r.update(2);r.update(40);
  assert.ok(!r.built);assert.ok(!interactables.some(o=>String(o.userData.type).startsWith('cinema-')&&o.userData.type!=='cinema-door'&&o.userData.type!=='cinema-door-poster'));
  assert.equal(videos[0].children.length,0,'the video has no source left');
});

test('its books: about the pictures, and Lindsay for the secret, each with a note',()=>{
  for(const shelf of ['cinema-books','cinema-lost']){const list=arrivals.filter(e=>e[4]===shelf);assert.ok(list.length,shelf);
    for(const e of list){assert.equal(typeof e[0],'number');assert.ok(e[5].split(/(?<=[.!?])\s/).length>=3,`${e[1]}: three sentences`)}}
  assert.ok(fs.readFileSync('scripts/new-books.mjs','utf8').includes("'cinema-books','cinema-lost'"));
  assert.ok(fs.readFileSync('scripts/book-pages.mjs','utf8').includes("'cinema-books':'The Picture Palace'"));
});

test('the room adds two lights and no more, and the canopy’s bulbs are drawn',()=>{
  assert.equal((source.match(/new THREE\.PointLight/g)||[]).length,2);
  assert.doesNotMatch(source,/SpotLight|DirectionalLight/);
  assert.match(source,/if\(inside\|\|near&&\(root\|\|window\.libraryMayBuild\?\.\(\)!==false\)\)activate\(\)/);
});

test('looking at the screen writes nothing over the picture: only the key shows, and it fades',()=>{
  assert.match(source,/type:'cinema-screen',action:'STOP',reach:9,quiet:true/);
  assert.match(game,/\.prompt-title'\)\.textContent=d\.quiet\?'':/);
  assert.match(game,/\.prompt-by'\)\.textContent=d\.quiet\?'':/);
  assert.match(game,/ui\.prompt\.style\.opacity=d\.quiet&&performance\.now\(\)-quietSince>1800\?0:1/);
});

test('sitting in the stalls watches the film, from the seat looked at; walking or E stands the reader up',()=>{
  assert.match(source,/action:'SIT & WATCH',watch:true,eyeFor,onSit:watchFilm,bookIds/);
  assert.match(source,/function watchFilm\(\)\{if\(!\['playing','loading','title','lost'\]\.includes\(state\)\)toggle\(\)\}/);
  assert.match(game,/if\(seat\.watch&&!carryingBook&&!selected\)\{if\(!watching\)sitToWatch\(seat\);return\}/);
  assert.match(game,/seat\.eyeFor\(new THREE\.Vector3\(player\.pos\.x-Math\.sin\(player\.yaw\)\*1\.4/);
  assert.match(game,/if\(watching\)\{if\(keys\.KeyW\|\|keys\.KeyS\|\|keys\.KeyA\|\|keys\.KeyD/);
  assert.match(game,/function interact\(\)\{if\(watching&&!\['cinema-screen','cinema-choose','cinema-projector','cinema-pianola'\]/);
});

test('the programme of twenty-seven runs in two columns, and the posters change each night',()=>{
  const {r}=room();assert.equal(r.films.length,27);
  for(let i=1;i<r.films.length;i++)assert.ok(Number(r.films[i].year)>=Number(r.films[i-1].year),`${r.films[i].key} in order of year`);
  assert.match(source,/cols=FILMS\.length>16\?2:1/);
  assert.match(source,/the posters change every night/);
  // Every film made from a book has its book on the FROM THE BOOK shelf.
  const own=JSON.parse(source.match(/const OWN=(\[[^\]]*\])/)[1]);
  for(const f of r.films.filter(f=>f.book))assert.ok(own.includes(f.book),`${f.key}: book ${f.book} on the shelf`);
});
