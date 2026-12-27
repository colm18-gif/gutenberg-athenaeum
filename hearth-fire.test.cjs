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

test('the Grand Hall burns a larger one, whole within its opening, with no cones',()=>{
  const game=fs.readFileSync('game.js','utf8'),line=game.split('\n').find(l=>l.includes('mainHearth=window.createHearthFire(')),n=k=>+line.match(new RegExp(`createHearthFire\\(\\{[^}]*\\b${k}:(-?[\\d.]+)`))[1];
  const o=Object.fromEntries(['x','y','z','width','height','depth','scale'].map(k=>[k,n(k)])),{parent}=fire(o);parent.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(parent);
  assert.ok(Math.abs(b.max.x-b.min.x-4.2)<.02,'as wide as the opening');assert.ok(b.max.y<2.9,'under the lintel: above it, the bare stone showed');assert.ok(b.min.z>-29.4,'inside the breast');assert.ok(b.max.z<-28.1);
  assert.match(line,/collider\(-13,-28,8,2\)/,'and nobody walks into it');assert.match(game,/mainHearth\.update\(t,reducedMotion\)/);
});

test('the Consulting Room burns coal in a grate, inside its opening, clear of the wall behind',()=>{
  const game=fs.readFileSync('game.js','utf8'),from=game.indexOf('function doyleFireplace('),part=game.slice(from,game.indexOf('// The Chart Room furnished',from));assert.ok(from>0);
  const call=part.match(/createHearthFire\(\{([^}]*)\}/)[1],n=k=>+call.match(new RegExp(`\\b${k}:([\\d.]+)`))[1];assert.match(call,/coal:true/);
  const {parent}=fire({width:n('width'),height:n('height'),depth:n('depth'),scale:n('scale'),coal:true});parent.updateMatrixWorld(true);const b=new THREE.Box3().setFromObject(parent);
  assert.ok(b.max.x-b.min.x<=1.53&&b.max.x-b.min.x>1.5,'fills the opening between the tiles');assert.ok(.862-b.max.z>.8);assert.ok(.862+b.min.z>.225,'the wall is not showing at the back');assert.ok(b.min.y>=-.001);
  let faces=0,lights=0;parent.traverse(o=>{if(o.isLight)lights++;if(o.isMesh){faces+=o.geometry.index.count/3;for(const k of Object.keys(o.geometry.attributes))assert.ok(o.geometry.attributes[k].array.every(Number.isFinite),k)}});assert.equal(lights,0);assert.ok(faces<20000,`${faces} faces`);
  assert.equal((part.match(/PointLight/g)||[]).length,1,'one light, as before');assert.match(part,/hearth\.update\(t,reducedMotion\)/);assert.doesNotMatch(game,/function createHearthFire\(/,'the old cones are gone');
});
