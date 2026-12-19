// The chair reserved for an absent reader: moved off the floor east of the rug (19 December 2026, the owner's wish: that
// corner was cluttered) and its translucent ghost taken out; the reader shows only by the book turning its own pages.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
test('the reserved chair stands against the west wall, clear of the round door and the toy cupboard',()=>{
  const m=game.match(/const RESERVED=\{x:(-?[\d.]+),z:(-?[\d.]+),rot:/);assert(m,'RESERVED is declared');
  const [x,z]=[+m[1],+m[2]];assert(x-1.2>-18.7&&x<-15.5,'against the west wall');assert(z+1.1<21.5,'clear of the round door at z 22.9');
  assert(z-1.85-.45>16.4,'its side table clear of the toy cupboard at z 15.1-16.3');
  assert.match(game,/chair\(RESERVED\.x,RESERVED\.z,RESERVED\.rot,\{model:'armchair'/);
});
test('no ghost: nothing translucent sits in the chair, and the book turns its pages only near the reader',()=>{
  assert.doesNotMatch(game,/invisibleReader|ghostMat|ghostBody/);
  const block=game.slice(game.indexOf('const reservedBook='),game.indexOf('function updateSeating'));
  assert.doesNotMatch(block.slice(0,4000),/Light\(/,'no light');
  assert.match(game,/function updateSeating\(t,dt\)\{reservedBook\.update\(t,dt,camera\.position\.distanceToSquared\(reservedBook\.group\.position\)<22\*22\);/);
});
