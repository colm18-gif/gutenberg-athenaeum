// The fallen book: a new reader's first seconds begin with a book falling onto the rug ahead (game.js, `fallenBook`).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync('game.js','utf8'),explore=fs.readFileSync('exploration.js','utf8'),analytics=fs.readFileSync('analytics.js','utf8');
const block=game.slice(game.indexOf('const fallenBook=(()=>{'),game.indexOf("const tour=(()=>{const box=$('#tour')"));

test('the tour begins with the fallen book, and falls back on Clio leading to a shelf',()=>{
  assert.ok(block.length>500,'fallenBook is built just before the tour');
  assert.match(game,/text:key\(mouseLook\?'Something fell\. Go and see/);
  assert.match(game,/done:\(\)=>!!selected,start:\(\)=>\{if\(!fallenBook\.drop\(\)\)leadToShelf\(\)\}/);
});

test('it lands on the rug, clear of the visitors\' book and the return tables, where the reader can walk',()=>{
  const [,x,z]=block.match(/const AT=\{x:([\d.-]+),z:([\d.-]+)\}/).map(Number);
  assert.ok(Math.abs(x)<5.5&&z>1&&z<21,'on the entrance rug (x ±5.5, z 1 to 21)');
  assert.ok(z>8,'north of nothing but south of the return tables (z 3.1 to 7.7)');
  assert.ok(Math.hypot(x-0,z-24)>8,'a few steps ahead of where readers arrive');
});

test('every lure points to a room off the Grand Hall, in words the tour shows in its own box',()=>{
  const lures=[...block.matchAll(/\[(\d+|\/[^/]+\/),'([^']+)'\]/g)];
  assert.ok(lures.length>=3);
  for(const [,,note] of lures)assert.match(note,/this hall|by the fire/,note);
  assert.match(game,/if\(!tour\?\.aside\(line\)\)setTimeout\(\(\)=>showNotice\(line,12\),900\)/);
  assert.match(explore,/if\(!book\|\|d\.pencilled\)return;/,'the marginalia leave it alone');
});

test('no light of its own, and the first book opened is counted',()=>{
  assert.doesNotMatch(block,/PointLight|SpotLight|DirectionalLight/);
  assert.match(analytics,/'First Book Opened'/);
  assert.match(analytics,/when: value => \['under-30s', 'under-1m', 'under-2m', 'under-5m', 'later'\]/);
  assert.match(game,/track\('First Book Opened',\{book:book\.id,when:/);
});
