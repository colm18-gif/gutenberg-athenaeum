const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// A hidden door that stuck open, and could not be gone through, because its room threw while it was being built (27 December 2026).
const game=fs.readFileSync('game.js','utf8'),line=s=>{const l=game.split('\n').find(l=>l.includes(s));assert(l,s);return l};
const point=()=>({x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})},copy(v){Object.assign(this,{x:v.x,y:v.y,z:v.z})}});
test('a room that fails while it is being furnished still lets the reader in, and its door shuts',()=>{
  const errors=[],ctx={themeRoomKeys:new Set(['gothic']),themeArrivals:{},buildThemeRooms(){throw new Error('a sprite in the way')},console:{error:(...a)=>errors.push(a)},showNotice(){},sound(){},lastSafePosition:point(),player:{pos:point(),vel:point(),yaw:0},Math,dt:1};
  vm.runInNewContext(line('function enterHiddenRoom(hp)').replace('const hiddenPassages','var hiddenPassages'),ctx);
  let open=0;const hp={progress:.5,destination:'gothic',spawn:[95,0,19.4],yaw:0,apply:v=>{open=v}};ctx.hiddenPassages.push(hp);
  vm.runInNewContext(line('for(const hp of hiddenPassages){if(hp.progress>0'),ctx);
  assert.equal(hp.progress,0);assert.equal(open,0,'the door is shut again');assert.equal(ctx.player.pos.x,95,'and the reader is in the room');assert.equal(errors.length,1,'and the fault is told');
});
test('a ray with no camera passes a sprite by',()=>{
  let cast=0;class Sprite{raycast(){cast++}}const ctx={THREE:{Sprite}};vm.runInNewContext(line('const cast=THREE.Sprite.prototype.raycast'),ctx);
  const s=new Sprite();s.raycast({camera:null},[]);assert.equal(cast,0);s.raycast({camera:{}},[]);assert.equal(cast,1);
});
