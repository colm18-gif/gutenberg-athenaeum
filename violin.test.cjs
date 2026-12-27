const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const c={window:{},Math};vm.runInNewContext(fs.readFileSync('violin.js','utf8'),c);
const near=(a,b,d,m)=>assert.ok(Math.abs(a-b)<d,`${m}: ${a}`);

test('the violin and bow are the size of real ones, and whole',()=>{
  const owned=[],{violin,bow,rest}=c.window.createViolin({THREE,own:v=>{owned.push(v);return v}}),b=new THREE.Box3().setFromObject(violin),q=new THREE.Box3().setFromObject(bow);
  near(b.max.z-b.min.z,.59,.012,'length');near(b.max.x-b.min.x,.21,.006,'width');near(-b.min.y,rest,.004,'it rests on its back');near(q.max.z-q.min.z,.76,.02,'the bow');
  let faces=0;for(const g of [violin,bow])g.traverse(o=>{assert.ok(!o.isLight);if(!o.isMesh)return;faces+=o.geometry.index.count/3;assert.ok(owned.includes(o.geometry)&&owned.includes(o.material));for(const k of Object.keys(o.geometry.attributes))assert.ok(o.geometry.attributes[k].array.every(Number.isFinite),k)});assert.ok(faces<22000,`${faces} faces`);
});

test('it lies on the table by Holmes’s chair, on the wood and not in it, and keeps its card',()=>{
  const game=fs.readFileSync('game.js','utf8'),line=game.split('\n').find(l=>l.includes('window.createViolin({')),size=+line.match(/SIZE=([\d.]+)/)[1];
  assert.match(line,/\[strad\.violin,-?[\d.]+,strad\.rest\*SIZE,/);assert.match(line,/laid\.position\.set\(tx,\.752,fz\)/);assert.match(line,/relic\(part,'violin'\)/);
  // The bow is laid over on its side: its lowest point is on the table, or a hair above it.
  const {bow}=c.window.createViolin({THREE}),y=+line.match(/\[strad\.bow,[\d.]+,([\d.]+),/)[1],tilt=+line.match(/bow\.rotation\.z=(-?[\d.]+)/)[1];bow.scale.setScalar(size);bow.position.y=y;bow.rotation.z=tilt;bow.updateMatrixWorld(true);
  const v=new THREE.Vector3();let low=9;bow.traverse(o=>{if(o.isMesh){const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++)low=Math.min(low,v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld).y)}});assert.ok(low>-.002&&low<.004,`the bow: ${low}`);
});
