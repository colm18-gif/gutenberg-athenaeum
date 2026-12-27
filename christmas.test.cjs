const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const zlib=require('node:zlib');
const vm=require('node:vm');

// christmas.js: the tree and the Advent calendar in the Grand Hall.
const load=()=>{const window={};vm.runInNewContext(fs.readFileSync('christmas.js','utf8'),{window,location:{search:''},URLSearchParams,Math,Date,JSON,Set,Map,Number,String,Array,Object});return window};
const text=id=>{const a=`texts/pg${id}.txt`,b=`texts/bundled-gzip/pg${id}.txt.gz`;
  if(fs.existsSync(a))return fs.readFileSync(a,'utf8');if(fs.existsSync(b))return zlib.gunzipSync(fs.readFileSync(b)).toString('utf8');return null};
const flat=s=>s.replace(/\s+/g,' ').trim();

test('the Advent calendar has twenty-four doors, one a day, each a passage really in its book',()=>{
  const {ATHENAEUM_ADVENT:days}=load();
  assert.equal(days.length,24);assert.deepEqual([...days.map(d=>d.day)],Array.from({length:24},(_,i)=>i+1));
  assert.equal(new Set(days.map(d=>d.passage)).size,24,'no passage twice');
  for(const d of days){const t=text(d.id);assert.ok(t,`${d.title} (${d.id}) has a bundled text`);
    assert.ok(flat(t).includes(flat(d.passage)),`${d.day} December: the passage is in ${d.title} as written`);
    assert.match(d.passage,/\S/);assert.ok(d.motif,`${d.day} December has a picture`)}
});

test('every Advent book is one the library always has on its shelves, so the door can open it',()=>{
  const {ATHENAEUM_ADVENT:days}=load();
  const game=fs.readFileSync('game.js','utf8'),curious=fs.readFileSync('data/curious-rooms-books.js','utf8');
  const resolved={};vm.runInNewContext(fs.readFileSync('data/new-books-resolved.js','utf8'),{window:resolved});
  const arrivals=new Set(Object.values(resolved.ATHENAEUM_NEW_BOOKS_RESOLVED.books).map(b=>b.id));
  for(const d of days){const id=d.id;
    assert.ok(new RegExp(`\\[${id},\\s*['"]`).test(game)||arrivals.has(id)||new RegExp(`id:${id},`).test(curious),`${d.title} (${id}) is always loaded`)}
});

test('Christmas comes on 1 December and goes after Twelfth Night; a door opens from its own day',()=>{
  const {christmasSeason:s}=load();
  assert.equal(s.inSeason(new Date(2026,10,30)),false);assert.equal(s.inSeason(new Date(2026,11,1)),true);
  assert.equal(s.inSeason(new Date(2027,0,6)),true);assert.equal(s.inSeason(new Date(2027,0,7)),false);
  assert.equal(s.seasonYear(new Date(2027,0,3)),2026,'January keeps December’s doors');
  assert.equal(s.doorsDue(new Date(2026,11,4)),4);assert.equal(s.doorsDue(new Date(2026,11,31)),24);assert.equal(s.doorsDue(new Date(2027,0,2)),24);
});

test('the tree and calendar are wired into the hall, Clio climbs the tree, and ?room=christmas finds them',()=>{
  const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8'),src=fs.readFileSync('christmas.js','utf8');
  assert.match(html,/startupScript\('christmas\.js'\)/);
  assert.match(game,/window\.createChristmas\?\.\(/);assert.match(game,/openBook:openBookAt/);
  assert.match(game,/christmas:christmas&&\(\(\)=>moveReaderTo\(christmas\.view/);
  assert.match(game,/kind==='tree'\|\|kind==='skirt'/,'Clio has errands to the tree and the skirt');
  assert.match(fs.readFileSync('analytics.js','utf8'),/'Advent Door Opened'/);
  assert.doesNotMatch(src,/new THREE\.(Point|Spot|Directional)Light/,'no lights of its own');
  // Clear of the return table, the support box and the Kipling case, and inside the hall.
  const tree=src.match(/const TREE=\{x:(-?[\d.]+),z:(-?[\d.]+)/).slice(1).map(Number),cal=src.match(/const CALENDAR=\{x:(-?[\d.]+),z:(-?[\d.]+)/).slice(1).map(Number);
  for(const [x,z] of [tree,cal]){assert.ok(Math.abs(x)<17&&z<30.3,'inside the hall');assert.ok(Math.hypot(x+7,z-22)>2.5,'clear of the support box');assert.ok(z>8.5,'south of the return tables')}
  assert.ok(Math.hypot(tree[0]-cal[0],tree[1]-cal[1])>2.6,'the tree and the calendar do not touch');
  // Moved on 19 December 2026: it stood before the Time Laboratory's door (x -14 on the south wall) and hid it.
  assert.ok(Math.abs(tree[0]+14)>3||tree[1]<26,'the tree stands clear of the Time Laboratory’s door');
  // Spread out, not bunched (5 December 2026): the calendar stands against the south wall between the Time Machine's
  // door and the Irish Room's, and from the arrival on the rug the tree hides neither Spitzweg's Bookworm nor the
  // round door. (The hall's west wall is at x -18.75; the portrait spans z 17.3 to 20.8, the round door 21.1 to 24.7.)
  assert.ok(cal[1]>29.9&&cal[0]>-12&&cal[0]<-10.4,'the calendar is against the south wall, between the two doors');
  const az=(x,z)=>Math.atan2(24-z,-x),half=1.65/Math.hypot(tree[0],tree[1]-24),t=az(...tree);
  for(const [name,z0,z1] of [['portrait',17.3,20.8],['round door',21.1,24.7]]){const a0=az(-18.75,z1),a1=az(-18.75,z0);
    assert.ok(t+half<a0||t-half>a1,`from the rug the tree stands clear of the ${name}`)}
});

test('a door’s passage is read whole in a card, and the gold plate stands clear of its brass mount',()=>{
  const src=fs.readFileSync('christmas.js','utf8'),game=fs.readFileSync('game.js','utf8');
  assert.match(game,/showCard:openLinkCard/);assert.match(game,/function openLinkCard\(\{[^}]*go=null/);
  assert.match(src,/function showPassage\(a\)\{[\s\S]*?showCard\(\{[\s\S]*?text:a\.passage/,'the passage goes in the card');
  const plate=src.match(/PlaneGeometry\(\.92,\.215\)[^;]*?h-\.12,front\+([\d.]+)/),mount=src.match(/BoxGeometry\(\.98,\.26,(\.\d+)\),brass,0,h-\.12,front\+([\d.]+)/);
  assert.ok(Number(plate[1])>Number(mount[2])+Number(mount[1])/2+.005,'the plate is in front of the mount’s face, not on it');
});

// Built for real with a stand-in for Three.js, on a given day.
function build({date,search='',stored={},callCat=null}){
  const any=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:any,apply:()=>any,construct:()=>any});
  const thing=()=>{const o={children:[],position:{x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}},rotation:{x:0,y:0,z:0,set(){}},scale:{set(){}},userData:{},visible:true,add(...c){o.children.push(...c)}};
    return new Proxy(o,{get:(t,k)=>k in t?t[k]:typeof k==='symbol'?undefined:any,set:(t,k,v)=>{t[k]=v;return true}})};
  const THREE=new Proxy({},{get:(t,k)=>k==='Vector3'?class{constructor(x=0,y=0,z=0){Object.assign(this,{x,y,z})}clone(){return {...this}}}:k==='Vector2'?class{constructor(x,y){this.x=x;this.y=y}normalize(){const l=Math.hypot(this.x,this.y);this.x/=l;this.y/=l;return this}}:function(){return thing()}});
  const window={};vm.runInNewContext(fs.readFileSync('christmas.js','utf8'),{window,location:{search:''},URLSearchParams,Math,Date,JSON,Set,Map,Number,String,Array,Object});
  const interactables=[],notices=[],store={...stored},scene=thing();
  const c=window.createChristmas({THREE,scene,MAT:{},interactables,canvasTexture:()=>thing(),showNotice:t=>notices.push(t),collider(){},player:{pos:{x:0,y:0,z:0}},
    storage:{getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}},search,now:()=>date,callCat});
  return {c,interactables,notices,store};
}

test('Clio’s stocking hangs on the chimney breast all season, and on Christmas morning there are treats in its toe, once',()=>{
  const game=fs.readFileSync('game.js','utf8'),src=fs.readFileSync('christmas.js','utf8');
  // Beside the hall's fire, on its stone face, clear of the opening, low enough for a cat.
  assert.match(game,/for\(const x of \[-16\.05,-9\.95\]\)box\(1\.9,5,1\.2,hallWall,x,2\.5,-28\.8\)/,'the breast is where the stocking expects it');
  assert.match(game,/box\(\.64,\.3,\.4,paleStone,-13\+s\*2\.35,/,'and so is the stone frame, whose foot reaches to -15.67');
  const [x,y,z]=src.match(/const STOCKING=\{x:(-?[\d.]+),y:(-?[\d.]+),z:(-?[\d.]+)\}/).slice(1).map(Number);
  assert.ok(x<-15.67-.25&&x>-17+.2,'on the stone, west of the frame');assert.ok(Math.abs(z-(-28.2))<.08,'against the stone face');assert.ok(y<1.6,'low enough for Clio');
  const early=build({date:new Date(2026,11,5)});assert.ok(!early.c.stocking.full&&!early.c.stocking.waiting,'empty until Christmas morning');
  const part=h=>h.interactables.find(o=>o.userData.type==='christmas-stocking');assert.ok(part(early));
  early.c.interact(part(early));assert.match(early.notices.at(-1),/empty until Christmas morning/);
  let called=0;const day=build({date:new Date(2026,11,25),callCat:()=>++called});assert.ok(day.c.stocking.waiting);
  assert.equal(part(day).userData.action,'CALL CLIO');day.c.interact(part(day));assert.equal(called,1,'shaking it calls Clio');
  assert.ok(day.c.stocking.give());assert.ok(!day.c.stocking.waiting);assert.ok(!day.c.stocking.give(),'once');assert.equal(day.store['athenaeum-clio-stocking-2026'],'true');
  assert.ok(!build({date:new Date(2027,0,3),stored:day.store}).c.stocking.waiting,'kept for the season');
  assert.ok(build({date:new Date(2027,0,3)}).c.stocking.waiting,'still waiting till Twelfth Night if she has not had it');
  assert.ok(build({date:new Date(2026,11,5),search:'?christmas&stocking'}).c.stocking.waiting,'?stocking fills it');
  // Clio's errand to it, and its treats.
  assert.match(game,/kind==='stocking'\|\|kind==='inspect'\?christmas\?\.stocking&&start\(kind,christmas\.stocking\.cat\.clone\(\)/);
  assert.match(game,/christmas\?\.stocking\?\.waiting&&Math\.random\(\)<\.6\?'stocking'/,'she goes for it herself');
  assert.match(game,/if\(christmas\.stocking\.give\(\)\)/);assert.match(game,/callCat:\(\)=>\{/);
  // Where she sits for it is open floor in front of the hearth, not in the fire's collider (x −17 to −9, z −29 to −27).
  const s=day.c.stocking.cat;assert.ok(s.z>-27+.35&&Math.abs(s.x-x)<.01);
});

test('frost grows in from the edges of the hall’s north windows through December, and stays till Twelfth Night',()=>{
  const game=fs.readFileSync('game.js','utf8'),src=fs.readFileSync('christmas.js','utf8');
  assert.match(game,/for\(const x of \[-12,-4,4,12\]\)\{const frame=box\(5,5\.8,\.18,MAT\.glass,x,5\.2,-30\.62,false\)/,'the windows are where the frost expects them');
  assert.match(src,/HALL_WINDOWS=\{xs:\[-12,-4,4,12\],y:5\.2,z:-30\.5,/);
  const amount=date=>build({date}).c.frost.amount;
  const d1=amount(new Date(2026,11,1)),d12=amount(new Date(2026,11,12)),d25=amount(new Date(2026,11,25));
  assert.ok(d1>0&&d1<d12&&d12<d25,'a little more each day');assert.equal(d25,1);assert.equal(amount(new Date(2027,0,5)),1);
  assert.equal(build({date:new Date(2026,11,25),search:'?advent=3'}).c.frost.day,3,'?advent=N shows N December’s');
  assert.equal(build({date:new Date(2026,11,5)}).c.frost.panes.length,4);
  assert.match(src,/pane\.raycast=\(\)=>\{\}/,'it is never in the way of anything');
});
