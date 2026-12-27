// Holmes's chemical corner in the Consulting Room (chemistry-bench.js): what stands on the table stands on it, and the retort drips where it should.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const c={window:{},Math,Float32Array,Uint32Array,Object};vm.runInNewContext(fs.readFileSync('chemistry-bench.js','utf8'),c);const make=o=>c.window.createChemistryBench({THREE,...o});
test('the bench is whole, a few meshes and no light, within its own size',()=>{const {group,parts,TOP}=make();let faces=0,meshes=0;
  group.traverse(o=>{assert.ok(!o.isLight);if(!o.isMesh)return;meshes++;faces+=o.geometry.index.count/3*(o.isInstancedMesh?o.count:1);for(const k of ['position','normal'])assert.ok(o.geometry.attributes[k].array.every(Number.isFinite),o.name+' '+k)});
  assert.ok(meshes<=8,'meshes '+meshes);assert.ok(faces<90000,'faces '+faces);assert.equal(parts.length,4);
  const b=new THREE.Box3();for(const p of parts)b.expandByObject(p);assert.ok(b.min.y>-.01&&b.min.y<.01,'its feet: '+b.min.y);assert.ok(b.min.x>-1.85&&b.max.x<1.85&&b.min.z>=-.56&&b.max.z<1.06,JSON.stringify(b));assert.ok(b.max.y<TOP+1.2,'the tallest bottle: '+b.max.y)});
test('the beak of the retort is over the measure, and a drop falls into it from there',()=>{const {group,tick,tip,measure,TOP}=make(),drop=group.getObjectByName('bench-drop');
  assert.ok(Math.hypot(tip[0]-measure[0],tip[2]-measure[2])<.04&&tip[1]>measure[1]&&tip[1]<measure[1]+.08);let low=9,high=0;for(let t=0;t<6;t+=.01){tick(t);if(!drop.visible)continue;low=Math.min(low,drop.position.y);high=Math.max(high,drop.position.y)}
  assert.ok(high<=tip[1]&&low>TOP+.09&&low<TOP+.14,`${low} ${high}`)});
test('with less motion nothing moves',()=>{const {group,tick}=make({still:true}),drop=group.getObjectByName('bench-drop'),flame=group.getObjectByName('bench-flame'),at=[drop.position.y,flame.scale.y];tick(5.3);assert.deepEqual([drop.position.y,flame.scale.y],at)});
test('it stands in the room by its own colliders, and opens The Naval Treaty',()=>{const game=fs.readFileSync('game.js','utf8');assert.match(game,/window\.createChemistryBench\(\{THREE,texture:releasedTexture,still:reducedMotion\}\)/);assert.match(game,/for\(const part of chem\.parts\)relic\(part,'retort'\)/);
  assert.match(fs.readFileSync('index.html','utf8'),/startupScript\('chemistry-bench\.js'\)/)});
