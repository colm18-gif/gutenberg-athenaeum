// The way up to the roof garden announces itself (29 November 2026): new readers arrive facing north and never saw the
// stairs. Nothing moved: signs, lanterns, wisteria over the gallery rail and the sky in the arch, all without lights.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const game=fs.readFileSync('game.js','utf8'),block=game.slice(game.indexOf('const roofWay=(()=>{'),game.indexOf('let roofBuilt=false'));
test('the roof garden is signed from the hall and the stair is dressed, with no new lights',()=>{
  assert.ok(block.length>1000);
  assert.match(block,/'THE ROOF GARDEN'/);assert.match(block,/'THE GALLERY & THE ROOF GARDEN'/);
  assert.doesNotMatch(block,/new THREE\.(Point|Spot|Directional)Light|addLamp\(/,'no lights of their own');
  assert.match(block,/new THREE\.InstancedMesh/,'lanterns and leaves are instanced');
});
test('the stairs, gallery and floor heights are where they were',()=>{
  assert.match(game,/if\(x>11\.4&&x<17\.2&&z>=27&&z<37\)return 5\+\(z-27\)\*\.5;/);
  assert.match(game,/if\(x>12&&x<18&&z>=6&&z<16\)return \(z-6\)\*\.5;/);
});
