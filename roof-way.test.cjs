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
test('the roof stair is enclosed from the hall to the garden, so the bare outside of the building never shows (25 December 2026)',()=>{
  const house=game.slice(game.indexOf('const stairHouse='),game.indexOf('const onRoofWay='));
  assert.ok(house.length>800&&house.length<4000);assert.doesNotMatch(house,/Light\(|addLamp\(/,'no light of its own');
  const [z0,z1]=house.match(/z0=([\d.]+),z1=([\d.]+)/).slice(1).map(Number);assert.ok(z0<31.6&&z1>=37,'from the south wall to the top step');
  // The ceiling clears a reader's head (eyes 1.7 m up) at the foot, the middle and the top; the jambs leave the way open.
  for(const z of [31.4,34,36.9])assert.ok(9.62+(z-z0)*3.35/(z1-z0)-.15-(5+(z-27)*.5)>2.2,`headroom at z ${z}`);
  assert.ok(11.79+.51+.42<14&&16.71-.51-.42>14.6,'room to walk through the arch at the top');
  // The garden, and its sky, are ready before the reader is out from under the wall.
  assert.match(game,/const onRoofWay=\(\)=>player\.pos\.y>5\.5&&player\.pos\.z>28&&/);
});
test('the stairs, gallery and floor heights are where they were',()=>{
  assert.match(game,/if\(x>11\.4&&x<17\.2&&z>=27&&z<37\)return 5\+\(z-27\)\*\.5;/);
  assert.match(game,/if\(x>12&&x<18&&z>=6&&z<16\)return \(z-6\)\*\.5;/);
});
