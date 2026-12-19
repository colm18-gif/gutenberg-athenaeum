// The chair reserved for an absent reader: moved off the floor east of the rug (19 December 2026, the owner's wish: that
// corner was cluttered) and its translucent ghost taken out; the reader shows only by the book turning its own pages.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
test('the reserved chair stands in the letter corner, where the fund box was, and the box in the corner by the stair',()=>{
  const m=game.match(/const RESERVED=\{x:([\d.]+),z:([\d.]+),rot:Math\.PI\/2\}/);assert(m,'RESERVED is declared, facing west');
  const [x,z]=[+m[1],+m[2]];assert(x+1.2<18.7,'in front of the east wall');assert(z-1.85-.45>23,'its side table clear of the portrait\'s swing');
  assert(z+1.1<27.3,'clear of the pigeonholes');
  assert.match(game,/chair\(RESERVED\.x,RESERVED\.z,RESERVED\.rot,\{model:'armchair',ground:true,/,'on the hall floor, not the gallery over it');
  // the box: back to the stair's masonry (z 15.95), front clear of the secret portrait's open leaf (z 17 and beyond)
  const b=game.match(/supportBox\.position\.set\(([\d.]+),0,([\d.]+)\);supportBox\.rotation\.y=0;supportBox\.scale\.setScalar\(([\d.]+)\)/);assert(b);
  const [bz,sc]=[+b[2],+b[3]];assert(bz-.63*sc>15.95,'not into the masonry');assert(bz+.63*sc<17.1,'clear of the portrait');
});
test('no ghost: nothing translucent sits in the chair, and the book turns its pages only near the reader',()=>{
  assert.doesNotMatch(game,/invisibleReader|ghostMat|ghostBody/);
  const block=game.slice(game.indexOf('const reservedBook='),game.indexOf('function updateSeating'));
  assert.doesNotMatch(block.slice(0,4000),/Light\(/,'no light');
  assert.match(game,/function updateSeating\(t,dt\)\{reservedBook\.update\(t,dt,camera\.position\.distanceToSquared\(reservedBook\.group\.position\)<22\*22\);/);
});
