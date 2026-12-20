const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),vm=require('node:vm');
const game=fs.readFileSync('game.js','utf8');
const cut=(a,b)=>{const i=game.indexOf(a);assert.ok(i>=0,a);return game.slice(i,game.indexOf(b,i))};
const text=id=>fs.existsSync(`texts/pg${id}.txt`)?fs.readFileSync(`texts/pg${id}.txt`,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8');
const squash=s=>s.toLowerCase().replace(/[’']/g,"'").replace(/[^a-z0-9]/g,'');

test('the Lost Kingdoms is a room’s size, entered facing in, with its way back on the north wall',()=>{
  assert.match(game,/\{key:'haggard',cx:120,cz:72,w:24,d:18\}/);
  assert.match(game,/destination:'haggard',spawn:\[120,0,66\],yaw:Math\.PI,/);
  assert.match(game,/haggard:\(\)=>visibleAuthorReturnDoor\(120,63\.45,/);
  assert.match(game,/def\.key==='doyle'\|\|def\.key==='haggard'\)doyleShelves/);
});

test('every relic’s quotation is in its book, and every card has one',()=>{
  const ctx={};vm.runInNewContext(cut('const HAGGARD_QUOTES','{const preHaggardRelic')+';this.Q=HAGGARD_QUOTES;this.R=HAGGARD_RELICS;',ctx);
  assert.deepEqual(Object.keys(ctx.Q).sort(),Object.keys(ctx.R).sort());
  for(const [key,[id,quote]] of Object.entries(ctx.Q)){assert.ok(squash(text(id)).includes(squash(quote)),`${key}: ${quote}`);assert.ok(ctx.R[key][2].includes('“%”'),key)}
  const details=cut('function haggardRoomDetails(room){','\n    }\n');
  for(const key of Object.keys(ctx.Q))assert.ok(details.includes(`'${key}')`),`${key} is in the room`);
  assert.doesNotMatch(details,/Light\(/,'no light added');
});

test('the road map names only places the book names',()=>{
  const details=cut('function haggardRoomDetails(room){','\n    }\n'),book=squash(text(2166));
  for(const name of ['Sitanda','Lukanga','pan bad water','Sheba\'s Breasts','Solomon\'s Great Road','Loo','Silent Ones'])assert.ok(book.includes(squash(name)),name);
  assert.match(details,/THE ROAD TO KUKUANALAND/);
});
