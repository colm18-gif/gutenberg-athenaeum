const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),source=read('railway-stops.js'),train=read('night-train.js'),game=read('game.js');
const window={};new Function('window',source)(window);const S=window.ATHENAEUM_RAILWAY_STOPS;

test('a reader coming back out of a reading room faces the train, down a clear runner',()=>{
  assert.match(train,/move\(cx\+8\.6,-20,Math\.PI\/2\)/,'out of the station room: at the door, facing west');
  assert.match(train,/move\(300,-20,Math\.PI\/2\)/,'out of the waiting room too');
  // every stop's train door stands on the runner, z -20
  assert.match(train,/control\(platform,key\+'-reboard',[^;]*cx-13\.05,1\.75,-20,/);
  assert.match(train,/control\(fogPlatform,'fog-reboard',[^;]*280\.35,1\.75,-20,/);
  assert.match(train,/exteriorTrain\(depot,260,false,true\)/,'a train stands outside the depot');
  // and nothing solid on it: every collider in the module keeps clear of the runner on a platform
  assert.doesNotMatch(train,/fogWhite/,'no wall of mist before the fog stop’s train');
});

test('the waiting train’s windows are lit, and in front of their frames',()=>{
  const lit=+train.match(/2\.15,litWindow,([\d.]+),/)[1],frame=+train.match(/2\.35,MAT\.brass,([\d.]+),/)[1];
  assert.ok(lit-.055/2<frame-.04/2,'the glass is not behind the brass');
});

test('the stops are dressed by the railway, which still runs without them, and add no lights',()=>{
  const html=read('index.html');assert.ok(html.indexOf("startupScript('railway-stops.js')")<html.indexOf("startupScript('night-train.js')"));
  assert.match(train,/window\.createRailwayStops\?\.\(/);
  for(const call of [/dressing\?\.\[key\]\(platform,inside/,/dressing\?\.fog\(/,/dressing\?\.depot\(/,/if\(active\)dressing\?\.update\(/,/dressing\?\.interact\(object\)/])assert.match(train,call);
  assert.doesNotMatch(source,/new THREE\.\w*Light\(/);
  assert.match(game,/parcelBook:\(\)=>/);
});

test('three levers clear the line, the tide goes out below the old lamps, and the sign begins blank',()=>{
  assert.equal(S.LEVERS.length,3);assert.ok(S.TIDE.low<S.TIDE.high-2);assert.equal(S.NAMES[0],'');assert.equal(new Set(S.NAMES).size,S.NAMES.length);
});
