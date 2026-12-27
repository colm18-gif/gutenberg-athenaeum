const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
function fire(options={}){const c={window:{},Math};vm.runInNewContext(fs.readFileSync('hearth-fire.js','utf8'),c);const parent=new THREE.Group(),owned=[];return {parent,owned,made:c.window.createHearthFire({THREE,own:v=>{owned.push(v);return v},parent,...options})}}

test('the fire stays inside its opening, stands on the floor and is freed whole',()=>{
  const width=1.8,height=1.51,depth=.56,{parent,owned}=fire({width,height,depth,x:3,y:.02,z:-2});parent.updateMatrixWorld(true);
  const b=new THREE.Box3().setFromObject(parent),near=(a,c,m)=>assert.ok(Math.abs(a-c)<.01,`${m}: ${a}`);
  near(b.min.x,3-width/2,'left');near(b.max.x,3+width/2,'right');near(b.max.y,.02+height,'top');assert.ok(b.min.y>=0);near(b.min.z,-2-depth,'back');assert.ok(b.max.z<=-2+.04,'nothing stands out on the hearthstone');
  let meshes=0,lights=0,faces=0;parent.traverse(o=>{if(o.isLight)lights++;if(o.isMesh){meshes++;faces+=o.geometry.index.count/3;assert.ok(owned.includes(o.geometry)&&owned.includes(o.material),'handed over to be freed')}});
  assert.equal(lights,0);assert.equal(meshes,4);assert.ok(faces<16000,`${faces} faces`);
  parent.traverse(o=>{if(o.isMesh)for(const name of Object.keys(o.geometry.attributes))assert.ok(o.geometry.attributes[name].array.every(Number.isFinite),name)});
});

test('it moves, and holds still for a reader who asks for less motion',()=>{
  const {made,parent}=fire(),time=()=>{let v;parent.traverse(o=>{if(o.material)v=o.material.uniforms.uTime.value});return v};
  made.update(10);const a=time();made.update(11);assert.notEqual(time(),a);made.update(20,true);const still=time();made.update(25,true);assert.equal(time(),still);
});

test('the Evening Room burns it, clear of the rail on the wall behind, and has no cones for flames',()=>{
  const room=fs.readFileSync('evening-room.js','utf8'),game=fs.readFileSync('game.js','utf8');assert.match(game,/createEveningRoom\?\.\([^\n]*hearthFire:window\.createHearthFire/);
  const depth=+room.match(/hearthFire\?\.\(\{[^}]*depth:([\d.]+)/)[1];/* the breast's face is .8 m from the wall's middle, the rail's .215 */assert.ok(depth<.8-.215-.01);
  assert.doesNotMatch(room.slice(room.indexOf('function buildRoom')),/ConeGeometry/);
});
