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
  // Spread out, not bunched (5 December 2026): the calendar stands against the south wall between the Time Machine's
  // door and the Irish Room's, and from the arrival on the rug the tree hides neither the botanist's portrait nor the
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
