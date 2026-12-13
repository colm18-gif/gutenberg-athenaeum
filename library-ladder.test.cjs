const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// library-ladder.js: the rolling ladder on the long bookcase's rail, ridden end to end.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
function build(extra={}){const window={};vm.runInNewContext(fs.readFileSync('library-ladder.js','utf8'),{window,Math,Date,JSON,Object,Array,String,Number,setTimeout:f=>f()});
  const scene=new THREE.Scene(),interactables=[],sounds=[],notices=[],camera=new THREE.PerspectiveCamera();
  const player={pos:new THREE.Vector3(-3.65,0,-13),vel:new THREE.Vector3(),yaw:.4,pitch:0};
  const ladder=window.createLibraryLadder({THREE,scene,interactables,sound:f=>sounds.push(f),showNotice:t=>notices.push(t),player,camera,...extra});
  return {ladder,interactables,sounds,notices,player,camera,window}}

test('the rail runs the long bookcase, in front of its books, and the ladder leans on it',()=>{
  const {window}=build(),{RAIL,FOOT_Z,zAt}=window.ATHENAEUM_LADDER;
  assert.ok(RAIL.x0>-10.9&&RAIL.x1<10.9,'within the three cases (x −10.9 to 10.9)');
  assert.ok(RAIL.z>-16.41,'in front of the books’ covers (z −16.41)');assert.ok(RAIL.y<7.8,'below the cases’ tops');
  assert.ok(FOOT_Z>-16&&FOOT_Z<-14,'its feet a step out from the shelves');assert.equal(zAt(RAIL.y),RAIL.z);
});

test('riding it climbs, rolls to the far end, squeals and sets the reader down there',()=>{
  const {ladder,interactables,sounds,notices,player,camera}=build();
  const rung=interactables.find(o=>o.userData.type==='library-ladder');assert.equal(rung.userData.action,'RIDE THE LADDER');
  assert.ok(ladder.blocks(-3.65,-15.5),'its feet are solid');assert.ok(!ladder.blocks(-3.65,-13.5));
  assert.ok(ladder.interact(rung));assert.ok(ladder.travelling);let top=0;
  for(let t=0;t<20&&ladder.travelling;t+=1/30){ladder.update(t,1/30);top=Math.max(top,camera.position.y)}
  assert.ok(!ladder.travelling);assert.ok(top>4,'up the ladder');assert.ok(Math.abs(ladder.x-10.55)<1e-6,'to the far (east) end');
  assert.ok(sounds.some(f=>f>1800),'a brass squeal');assert.equal(player.pos.y,0);assert.ok(Math.abs(player.pos.x-10.55)<1e-6);
  assert.ok(!ladder.blocks(player.pos.x,player.pos.z),'set down clear of its feet');assert.match(notices.at(-1),/east end/);
  ladder.interact(rung);for(let t=0;t<20&&ladder.travelling;t+=1/30)ladder.update(t,1/30);assert.ok(Math.abs(ladder.x+10.55)<1e-6,'and back the other way');
});

test('with its recordings loaded, the ride and the squeal are the recordings, credited, and the roll stops at the squeal',()=>{
  const played=[],stopped=[];const {ladder,interactables,sounds}=build({sample:(name,volume,rate)=>{played.push(name);return true},stopSample:name=>stopped.push(name)});
  const rung=interactables.find(o=>o.userData.type==='library-ladder');ladder.interact(rung);
  for(let t=0;t<20&&ladder.travelling;t+=1/30)ladder.update(t,1/30);
  assert.deepEqual(played,['ladderRoll','ladderSqueal']);assert.ok(stopped.includes('ladderRoll'));
  assert.ok(!sounds.some(f=>f<200||f>1800),'no synthesised rumble or squeal over them');
  const game=fs.readFileSync('game.js','utf8'),credits=fs.readFileSync('assets/audio/CREDITS.md','utf8'),manifest=JSON.parse(fs.readFileSync('assets/audio/sounds.json','utf8'));
  for(const [name,file] of [['ladderRoll','ladder-roll.ogg'],['ladderSqueal','ladder-squeal.ogg']]){
    assert.match(game,new RegExp(`${name}:\\{src:'assets/audio/${file}'[^}]*lazy:true`));assert.ok(fs.existsSync('assets/audio/'+file));assert.ok(credits.includes(file));
    assert.match(manifest[file.replace('.ogg','')].licence,/Public domain|CC BY 4\.0/)}
});
