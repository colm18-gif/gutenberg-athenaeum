const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const c={window:{},Math};vm.runInNewContext(fs.readFileSync('leather-chair.js','utf8'),c);

test('each chair stands on the floor, within the space kept for it, facing the way the seat does',()=>{
  for(const high of [false,true]){const owned=[],{leather,frame}=c.window.createLeatherChair({THREE,high,own:v=>{owned.push(v);return v}}),g=new THREE.Group();g.add(leather,frame);g.updateMatrixWorld(true);
    const b=new THREE.Box3().setFromObject(g);assert.ok(b.min.y>=-.002&&b.min.y<.01,`on the floor: ${b.min.y}`);assert.ok(b.max.y>1.25&&b.max.y<1.66);assert.ok(Math.max(-b.min.z,b.max.z)<.65&&b.min.x>-.65&&b.max.x<.65,'inside its 1.3 m collider');
    // The back is at -x: high up, all of the chair is behind its middle.
    const p=leather.geometry.attributes.position,v=new THREE.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).applyMatrix4(leather.matrixWorld);if(v.y>1.1)assert.ok(v.x<0)}
    let faces=0;for(const m of [leather,frame]){faces+=m.geometry.index.count/3;assert.ok(owned.includes(m.geometry)&&owned.includes(m.material));for(const k of Object.keys(m.geometry.attributes))assert.ok(m.geometry.attributes[k].array.every(Number.isFinite),k);
      const n=m.geometry.attributes.normal;for(let i=0;i<n.count;i++)assert.ok(Math.abs(Math.hypot(n.getX(i),n.getY(i),n.getZ(i))-1)<.01,'no black specks where a surface comes to a point')}
    assert.ok(faces<45000,`${faces} faces`)}
});

test('they are Watson’s and Holmes’s, seats both, and Holmes has the wings',()=>{
  const game=fs.readFileSync('game.js','utf8');assert.match(game,/const \{leather,frame\}=window\.createLeatherChair\(/);assert.match(game,/registerSeat\(\[leather,frame\],g,/);
  assert.match(game,/seed:3\},'Watson’s chair'/);assert.match(game,/high:true\},'Holmes’s chair'/);
});
