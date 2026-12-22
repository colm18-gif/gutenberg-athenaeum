// The correspondence desk's corner under the gallery (19 December 2026): the fund box stood here, then went to the
// corner by the gallery stair, and the reserved chair took its place.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync('game.js','utf8');
test('the correspondence desk faces the reserved chair, clear of the portrait and the cupboard door',()=>{
  const [,x,z]=game.match(/const LETTER_DESK=\{x:([\d.]+),z:([\d.]+),rot:-Math\.PI\/2\}/).map(Number);
  const [,bx,bz]=game.match(/const RESERVED=\{x:([\d.]+),z:([\d.]+),rot:/).map(Number);
  assert.ok(Math.abs(z-bz)<1&&bx-x>2.5&&bx-x<4,'the chair across from it');
  // turned a quarter, the desk is 3.2 m across x and 3.6 m along z
  assert.ok(z-1.8>23,'clear of the floor the secret portrait swings over');
  assert.ok(x+1.6<=bx-1.2,'the desk and the chair do not overlap');
  assert.match(game,/const correspondenceFurniture=writingDesk\(LETTER_DESK\.x,LETTER_DESK\.z,false,LETTER_DESK\.rot\)/);
  assert.match(game,/collider\(x,z,across\?d:w,across\?w:d,/,'its collider turns with it');
  assert.match(game,/registerSeat\(\[writingChair,writingBack\],g,new THREE\.Vector3\(0,1\.32,\.92\),rot,/,'and so does the seat');
  // the pigeonholes stop short of the cupboard door's swing (z 29.24 to 30.74)
  const [,cz]=game.match(/collider\(18\.38,([\d.]+),D\+\.1,W\+\.1,'pigeonholes'\)/).map(Number);
  assert.ok(cz+.85<29.2&&cz-.85>26.6);
  const corner=game.slice(game.indexOf('const letterCorner='),game.indexOf('return {group:g,rug,cabinet:cab}'));
  assert.doesNotMatch(corner,/new THREE\.(Point|Spot|Directional)Light/,'no light of its own');
  assert.match(fs.readFileSync('other-readers.js','utf8'),/\{x:14\.85,y:1\.43,z:24\.3,yaw:-1\.37\}/,'other readers leave things on it where it is now');
});
test('the letters, the open book and the desk papers are written on, not blank (22 December 2026)',()=>{
  const paper=game.slice(game.indexOf('const writtenPaper='),game.indexOf('const returnDeskGroups='));
  assert.match(paper,/page:make/);assert.match(paper,/letter:make/);assert.match(paper,/envelopes:\[make/);assert.doesNotMatch(paper,/fillText/,'strokes that spell nothing');
  const corner=game.slice(game.indexOf('const letterCorner='),game.indexOf('return {group:g,rug,cabinet:cab}'));
  assert.match(corner,/writtenPaper\.envelopes/);assert.doesNotMatch(corner,/MAT\.paper/);
  const book=game.slice(game.indexOf('const reservedBook='),game.indexOf('let next=4'));assert.match(book,/writtenPaper\.page/);assert.doesNotMatch(book,/MAT\.paper/);
});
