const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

const src=fs.readFileSync('after-dark-expansion.js','utf8');
const load=(file,name)=>{const context={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),context);return context.window[name]};
const list=load('data/new-books.js','ATHENAEUM_NEW_BOOKS');
const text=id=>fs.existsSync(`texts/pg${id}.txt`)?fs.readFileSync(`texts/pg${id}.txt`,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8');
const departures=src.slice(src.indexOf('const DEPARTURE_CASES'),src.indexOf('    function build(room){'));

test('the Departures hall shelves its cases by part of the world, from new arrivals listed in the catalogue',async()=>{
  const {ROOMS}=await import('./scripts/new-books.mjs');
  const keys=[...departures.matchAll(/key:'(departures-[a-z]+)'/g)].map(m=>m[1]);
  assert.deepEqual(keys,['departures-europe','departures-east','departures-africa','departures-americas','departures-world']);
  for(const key of [...keys,'departures-trunk']){assert.ok(ROOMS.includes(key),key);assert.ok(list.some(entry=>entry[4]===key),key)}
  for(const key of keys)assert.ok(list.filter(entry=>entry[4]===key).length>=4,`${key} has a case to fill`);
  assert.equal(list.filter(entry=>entry[4]==='departures-trunk').length,1,'one book in the trunk');
  assert.match(fs.readFileSync('game.js','utf8'),/createAfterDarkExpansion\(\{[^\n]*arrivals:room=>newArrivals\.list\(room\),findBook:id=>books\.find\(b=>b\.id===id\),registerSeat/);
});

test('the hall adds no light, keeps its twelve books and the luggage label of the paper trail',()=>{
  assert.equal((departures.match(/new THREE\.PointLight/g)||[]).length,1,'only the lantern that was already here');
  assert.match(departures,/book\.room==='departures'/);
  assert.match(departures,/trailEvent:'departures-label'/);
  assert.match(departures,/registerSeat\?\.\(parts,g,/);
});

test('every sailing on the board is in a book on the hall’s shelves',()=>{
  const rows=[...departures.slice(departures.indexOf('const SAILINGS'),departures.indexOf('];',departures.indexOf('const SAILINGS'))).matchAll(/\['([^']+)','([^']+)','([^']+)','([^']+)'/g)];
  const books={PILGRIM:2055,BEAGLE:3704,'QUAKER CITY':3176,FRAM:34120,SPRAY:6317,'TERRA NOVA':14363,ENDURANCE:5199,'JANE GUY':51060};
  assert.equal(rows.length,Object.keys(books).length);
  for(const [,vessel,from,,year] of rows){const t=text(books[vessel]);assert.ok(new RegExp(vessel,'i').test(t),vessel);assert.ok(t.includes(from),`${vessel} from ${from}`);if(year!=='—')assert.ok(t.includes(year),`${vessel} ${year}`)}
});

test('the unclaimed trunk is found once and for good',()=>{
  assert.match(departures,/TRUNK_KEY='athenaeum-departures-trunk'/);
  assert.match(departures,/\[\?&\]trunk\\b/);
  assert.match(departures,/arrivals\('departures-trunk'\)/);
  assert.match(src,/data\?\.type==='departures-trunk'\)\{openTrunk/);
  const note=list.find(entry=>entry[4]==='departures-trunk')[5];
  assert.match(note,/1790/);assert.match(note,/forty-two days/);
});
