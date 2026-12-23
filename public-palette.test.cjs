// The Grand Hall and wings: dusty blue walls, inky rugs, walnut boards (23 December 2026).
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
test('the wings\' slabs lie below their parquet and rugs',()=>{
  const slabs=[...game.matchAll(/addBox\(18,(\.\d+),24,MAT\.wood,-?28,(-\.\d+),-2,false\)/g)];assert.equal(slabs.length,2);
  for(const m of slabs)assert(+m[2]+m[1]/2<0,'top below the floor at .006');
  for(const x of ['-28','28'])assert(game.includes(`parquetFloor.material,${x},.006,-2,false)`));
});
test('all four public rugs are the inky blue, and other rooms keep the warm boards',()=>{
  assert.equal([...game.matchAll(/[; ]rug\([^()]*,PUBLIC_RUG\)/g)].length,4);
  assert.match(game,/parquetFloor=mesh\(new THREE\.PlaneGeometry\(37\.8,61\.8\),walnutParquet/);
  assert.equal(game.split('publicParquet:warmParquet').length-1,2);assert.match(game,/warmParquet\.clone\(\)\)/);
});
