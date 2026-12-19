// Clio and the pen, and the mouse's reading room (5 December 2026).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync('game.js','utf8'),norm=s=>s.replace(/[_\s]+/g,' ').replace(/[“”]/g,'"').trim();

test('Clio has an errand to the correspondence desk, where she pushes its pen off onto the chair',()=>{
  assert.match(fs.readFileSync('correspondence-desk.js','utf8'),/return \{pen:\{pen,feather\}/,'the desk hands over its pen');
  assert.match(game,/c\.run=\(kind,speed=\.78\)=>[^\n]*kind==='pen'\?goPen\(\)/);
  assert.match(game,/k='pen';[^\n]*c\.next=null;if\(k\)c\.run\(k\)/,'the errand is chosen now and then, with a reader near the desk');
  assert.match(game,/if\(k==='pen'\)\{cat\.position\.copy\(DESK_PEN\.up\);cat\.rotation\.y=DESK_PEN\.face;/,'she is up on the desk');
  assert.match(game,/Someone puts it back, once nobody is watching/);
});

test('the mouse reads Alice, at the Mouse’s own tale, and the words are in the library’s text',()=>{
  const tale=game.match(/const MOUSE_TALE='([^']+)'/)[1];
  assert.ok(norm(fs.readFileSync('texts/pg11.txt','utf8')).includes(norm(tale)),'the quotation is in pg11');
  assert.match(game,/go:\(\)=>openBookAt\(11,MOUSE_TALE\)/,'its card opens Alice at the page');
  assert.match(game,/\[11,"Alice’s Adventures in Wonderland"/,'Alice is in the core list');
  // In the skirting of the west wall, between the round door (z 21.1 to 24.7) and the Kipling case (from 27.9).
  const [,x,z]=game.match(/const mouseHole=\(\(\)=>\{const g=new THREE\.Group\(\);g\.position\.set\((-?[\d.]+),0,(-?[\d.]+)\)/).map(Number);
  assert.ok(x<-18.7&&z>25&&z<27.4);
  assert.doesNotMatch(game.slice(game.indexOf('const mouseHole='),game.indexOf('// ---- First visit')),/new THREE\.(Point|Spot|Directional)Light/,'no light of its own');
});
