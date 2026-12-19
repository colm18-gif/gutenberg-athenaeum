// The Chart Room furnished (19 December 2026) and the Time Laboratory door's clockwork.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
test('every book on the Chart Room’s second case is always loaded',()=>{
  const ids=JSON.parse(game.match(/const CHART_SHELF=(\[[^\]]+\])/)[1]);
  const resolved=fs.readFileSync(__dirname+'/data/new-books-resolved.js','utf8');
  for(const id of ids)assert.ok(new RegExp(`\\[${id},'`).test(game)||new RegExp(`"id": ${id}[,\\s]`).test(resolved),`book ${id} is in the core list or resolved`);
  assert.strictEqual(new Set(ids).size,ids.length,'no book twice');
});
test('the Chart Room is furnished when it is built, with no light of its own',()=>{
  assert.match(game,/else if\(def\.key==='chart'\)chartRoomDetails\(room\)/);
  const body=game.slice(game.indexOf('function chartRoomDetails'),game.indexOf("interact=function(){if(focus?.userData?.type==='chart-room')"));
  assert.doesNotMatch(body,/PointLight|SpotLight/,'the lanterns only glow');
  for(const thing of ['ship’s wheel','sextant','barometer','porthole','lifebuoy','telescope','lantern','Signal flags','Glass floats'])assert.ok(body.includes(thing),thing);
});
test('the Time Laboratory door shows a movement, not a violet swirl',()=>{
  const door=game.slice(game.indexOf("}else if(style==='time'){"),game.indexOf("}else if(style==='chart'){"));
  assert.doesNotMatch(door,/9b6ad8|swirl=/);
  assert.match(door,/balance/);assert.match(door,/escape/);
});
