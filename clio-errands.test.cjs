// Clio guards a door, brings a present, and gives a slow blink (6 December 2026, the owner's wish).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync('game.js','utf8'),exploration=fs.readFileSync('exploration.js','utf8');

test('Clio guards a door of the hall the reader has not yet taken, and leaves once they have been through',()=>{
  global.window={};eval(exploration);const {DOORS,HINTS}=window.createExploration;
  const inHall=DOORS.filter(([,,,ax,az])=>Math.abs(ax)<18.6&&Math.abs(az)<30.6);
  assert.ok(inHall.length>=8,'there are doors in the hall for her to guard');
  const labels=new Set([...game.matchAll(/\['([a-z-]+)',\s*'[^']+'/g)].map(m=>m[1]));
  for(const [place] of inHall)assert.ok(labels.has(place),`${place} has a name in the journal for her notice`);
  assert.match(game,/const guardDoors=\(\)=>\(exploration\?\.doors\|\|\[\]\)\.filter\(\(\[place,,,ax,az\]\)=>!placeKnown\(place\)/,'only doors not yet taken');
  assert.match(game,/if\(placeKnown\(errand\.place\)\)\{errand\.t=0\}/,'she goes once the reader has been through');
  assert.match(game,/DOOR_WHAT=\{'within-room':'the card catalogue','mountain':'the moonlit painting','map-room':'the great folded map','station-subway':'the steps down to the trains'\}/,'the hall ways that are not doors are named for what they are');
  assert.ok(HINTS,'hints exist');
});

test('Clio brings a present: a felt mouse, a ribbon, or one of the stacks’ slips',()=>{
  assert.match(exploration,/function takeHint\(\)\{const options=Object\.keys\(HINTS\)\.filter\(k=>reachable\(k\)&&!despatch\.given\.has\(k\)\)/,'her slips share the tube’s list and never repeat one it sent');
  assert.match(exploration,/takeHint,routeTo,/);
  assert.match(game,/if\(k==='clio-gift'\)\{const kind=focus\.userData\.kind;tidyGift\(\)/,'the present can be picked up');
  assert.match(game,/performanceDynamic:true/,'it moves, so the focus index keeps it among the dynamic things');
  assert.match(game,/const dropped=\(\)=>\{if\(errand\?\.kind==='gift'&&!gift\.lying\)/,'called away mid-trot, she takes it with her');
  assert.match(game,/now-gift\.at>240000/,'an unclaimed present is tidied away');
});

test('Clio answers a long look with a slow blink, and only when the reader is still',()=>{
  assert.match(game,/function slowBlink\(dt\)/);
  assert.match(game,/playerIsMoving\(\)\|\|now<blink\.next\)\{blink\.gaze=0;return\}/,'standing still');
  assert.match(game,/blink\.gaze\+=dt;if\(blink\.gaze<2\.4\)return;/,'a few seconds’ look');
  assert.match(game,/for\(const e of eyes\)e\.scale\.y=sy/,'her eyes close and open');
  assert.match(game,/it means that she trusts you/);
  assert.match(game,/slowBlink\(dt\);/,'it is looked for every frame');
});

test('Clio climbs: the long bookcase, the gallery rail and, at the full moon, the north window’s ledge',()=>{
  assert.match(game,/const HIGH=\[-7\.3,0,7\.3\]\.map\(x=>\(\{x,y:7\.71,z:-17,/,'on the three long bookcases, at their measured top');
  assert.match(game,/const SILL=\{x:-3\.55,y:2\.35,z:-30\.38,/,'on the ledge by the one window with open floor before it');
  assert.match(game,/const RAIL=\{x:11\.5,y:7\.02,z0:16\.2,z1:28\.2,/,'along the gallery handrail');
  assert.match(game,/u<\.26&&fullMoon\(\)\?'sill'/,'the window only at the full moon');
  assert.match(game,/localStorage\.setItem\('athenaeum-clio-heights'/,'catching her up high is counted');
  assert.match(game,/petTime>0&&errand\.kind!=='bed'&&errand\.kind!=='skirt'&&!\(UP\.has\(errand\.kind\)&&errand\.at\)/,'a stroke does not pull her down');
});

test('The secret: Clio asleep on top of the great globe, with Kipling’s cat',()=>{
  assert.match(game,/const GLOBE=\{x:0,y:2\.77,z:-9\.6,/);
  assert.match(game,/localStorage\.setItem\('athenaeum-clio-globe','1'\)/,'found for good');
  assert.match(game,/openBookAt\(2781,'HEAR and attend and listen; for this befell and behappened'\)/,'it opens the tale');
  const text=fs.readFileSync('texts/pg2781.txt','utf8').replace(/\s+/g,' ');
  assert.ok(text.includes('HEAR and attend and listen; for this befell and behappened'));
  const card=game.match(/Kipling knew the kind: “([^”]+)”/);assert.ok(card,'the card quotes the tale');
  assert.ok(text.includes(card[1]),'the quotation is in the tale');
  assert.match(game,/has\('clioglobe'\)/);
});

test('Clio inspects her stocking now and then all season, and pats it so it swings',()=>{
  const fs=require('fs'),game=fs.readFileSync(__dirname+'/game.js','utf8'),xmas=fs.readFileSync(__dirname+'/christmas.js','utf8');
  assert.match(game,/christmas\?\.stocking&&Math\.random\(\)<\.12\?'inspect'/,'chosen now and then while the stocking is up');
  assert.match(game,/kind==='stocking'\|\|kind==='inspect'\?christmas\?\.stocking&&start\(kind,christmas\.stocking\.cat\.clone\(\)/,'she goes to the hearth under it');
  assert.match(game,/if\(christmas\.stocking\.waiting\)\{errand\.kind='stocking'/,'with treats in it she has them instead');
  assert.match(game,/christmas\.stocking\.nudge\?\.\(\)/);assert.match(xmas,/nudge\(\)\{stockingSway=/);
  assert.ok(xmas.indexOf('stockingGroup.rotation.z=Math.sin')<xmas.indexOf('if(!near())return;',xmas.indexOf('function update')),'it swings wherever the reader is');
});

test('the serendipity machine is dressed, and its hand and gears turn',()=>{
  const game=require('fs').readFileSync(__dirname+'/game.js','utf8');
  assert.match(game,/machine\.userData\.hand=hand;machine\.userData\.gears=gears/);
  assert.match(game,/md\.hand\.rotation\.z-=dt\*spin/);
  assert.match(game,/blade\.userData\.turns=tip\.userData\.turns=true/,'turning parts are kept out of the static batches');
});
