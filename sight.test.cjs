const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// game.js's fitSight: in a shut room within sight of the Grand Hall the camera looks no further than the room.
const game=fs.readFileSync('game.js','utf8');
test('a shut room is drawn whole, and the Grand Hall is not drawn through its wall',()=>{
  const line=name=>game.split('\n').find(l=>l.includes(name)),ctx={camera:{far:130,updateProjectionMatrix(){ctx.fits++}},player:{pos:{x:0,y:0,z:24}},fits:0,Math};
  vm.runInNewContext([line('const themeZones=['),'const memoryZones='+game.match(/memoryZones=(\[[^\]]*\])/)[1]+';',line('function memoryZoneAt('),line('function themeZoneAt('),line('const OPEN_SIGHT='),line('function sightFor('),line('function fitSight(')].join('\n')+';Object.assign(this,{themeZones,memoryZones,sightFor,fitSight})',ctx);
  assert.equal(ctx.sightFor(0,0,24),130,'the hall keeps its long view');assert.equal(ctx.sightFor(95,-40,14),130,'and so does what lies under the rooms');
  for(const r of ctx.themeZones){const far=ctx.sightFor(r.cx,0,r.cz);assert.ok(far>=Math.hypot(r.w,r.d),`${r.key} can be seen from corner to corner`);assert.ok(far<60,r.key);
    assert.ok(r.cx-r.w/2+.3+far*.0>37.5,'none of them is part of the hall')}
  ctx.player.pos.x=95;ctx.player.pos.z=14;ctx.fitSight();assert.ok(ctx.camera.far<40);ctx.fitSight();assert.equal(ctx.fits,1,'only when it changes');
  ctx.player.pos.x=0;ctx.player.pos.z=0;ctx.fitSight();assert.equal(ctx.camera.far,130);
  assert.match(game,/function updatePerformanceVisibility\(dt\)\{fitSight\(\);/);
});

test('the memory rooms are furnished a room at a time, the one being entered first',()=>{
  assert.match(game,/furnishMemory\(entering\);memoryNext=performance\.now\(\)\+1500/);assert.match(game,/buildMemoryRooms\(key\);furnishMemory\(key\);moveReaderTo/);
  const pick=name=>game.split('\n').find(l=>l.includes(name)),done=[];let now=0,may=true;
  const ctx={memoryZones:['returning','quiet','unread','repository'].map(key=>({key})),performance:{now:()=>now},window:{libraryMayBuild:()=>may}};
  vm.runInNewContext([pick('var memoryFurnish=null'),pick('function furnishMemory('),pick('function furnishNextMemory(')].join('\n'),ctx);
  ctx.memoryFurnish=r=>done.push(r.key);ctx.memoryToFurnish=ctx.memoryZones.map(z=>z.key);
  ctx.furnishMemory('quiet');ctx.furnishNextMemory({key:'unread'});assert.deepEqual(done,['quiet','unread'],'a room the reader walks into is never bare');
  may=false;now=5000;ctx.furnishNextMemory({key:'unread'});assert.equal(done.length,2);may=true;for(let i=0;i<20;i++){now+=100;ctx.furnishNextMemory({key:'unread'})}
  assert.deepEqual([...done].sort(),['quiet','repository','returning','unread']);assert.equal(ctx.memoryToFurnish.length,0);
});
