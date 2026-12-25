// The Grand Hall and the Restricted Catalogue made lighter (25 December 2026): still pieces in neighbouring groups are merged, and what
// is behind a shut wing door is not drawn. The batcher is run for real here, on three.js itself.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const game=fs.readFileSync('game.js','utf8');

function library({unseen,exclusions}={}){
  let now=0;const window={},scene=new THREE.Scene();let stamp=0;
  vm.runInNewContext(fs.readFileSync('static-batching.js','utf8'),{window,THREE,performance:{now:()=>now},Set,Map,WeakSet,Float32Array,Uint16Array,Uint32Array,Infinity});
  const batcher=window.createStaticBatcher({THREE,scene,exclusions:exclusions||(()=>[]),changeStamp:()=>stamp,shared:()=>true,unseen});
  const frames=(n=1)=>{for(let i=0;i<n;i++){now+=100;scene.updateMatrixWorld();batcher.update(.1)}};
  return {scene,batcher,frames,settle(){stamp++;frames(90)},batches:()=>{const out=[];scene.traverse(o=>{if(o.name==='static-batch')out.push(o)});return out}};
}
const brass=new THREE.MeshStandardMaterial();
function knob(scene,x,data){const g=new THREE.Group(),m=new THREE.Mesh(new THREE.BoxGeometry(1,1,1),brass);g.position.set(x,0,1);g.rotation.y=x;m.position.y=2;Object.assign(m.userData,data);g.add(m);scene.add(g);return {g,m}}
const drawn=o=>!(o.boundingSphere&&o.boundingSphere.center.y<-1e8);

test('still pieces in neighbouring groups become one, where they stood',()=>{
  const l=library(),a=knob(l.scene,1),b=knob(l.scene,5),c=knob(l.scene,9);l.settle();
  const [batch,...more]=l.batches();assert.ok(batch);assert.equal(more.length,0);assert.equal(batch.geometry.attributes.position.count,72);
  assert.ok(![a,b,c].some(k=>drawn(k.m)),'the originals are not drawn as well');
  const box=new THREE.Box3().setFromObject(batch),want=new THREE.Box3();for(const k of [a,b,c])want.union(new THREE.Box3().setFromObject(k.m,true));
  assert.ok(box.min.distanceTo(want.min)<1e-4&&box.max.distanceTo(want.max)<1e-4);
});

test('a group that moves, hides or leaves gets its piece back in the same frame',()=>{
  for(const act of [g=>{g.position.y=3},g=>{g.rotation.y+=.5},g=>{g.visible=false},g=>g.removeFromParent()]){
    const l=library(),a=knob(l.scene,1);knob(l.scene,5);knob(l.scene,9);l.settle();assert.ok(!drawn(a.m));
    act(a.g);l.frames(1);assert.ok(drawn(a.m));assert.equal(l.batches()[0].geometry.attributes.position.count,48,'and it is no longer in the batch');
    l.settle();assert.ok(drawn(a.m),'it is not merged with its neighbours again')}
});

test('mirrored groups, books and things that say they move are left as they are',()=>{
  const list=[],l=library({exclusions:()=>list}),odd=[knob(l.scene,1,{type:'book'}),knob(l.scene,2,{type:'x',turns:true}),knob(l.scene,3,{type:'x',performanceDynamic:true}),knob(l.scene,4)];odd[3].g.scale.x=-1;
  const card=knob(l.scene,5,{type:'card'}),plain=knob(l.scene,6);list.push(...odd.slice(0,3).map(k=>k.m),card.m);l.settle();
  for(const k of odd)assert.ok(drawn(k.m));assert.ok(!drawn(card.m)&&!drawn(plain.m),'a thing with a card that stands still is merged');
  l.scene.updateMatrixWorld();const ray=new THREE.Raycaster(new THREE.Vector3(5,2,20),new THREE.Vector3(0,0,-1));assert.equal(ray.intersectObject(card.m).length>0,true,'and can still be looked at');
});

test('what is behind a shut door is not drawn, and comes back in the frame it opens',()=>{
  let shut=null;const l=library({unseen:()=>shut}),camera=new THREE.PerspectiveCamera(),eye=new THREE.Vector3(30,2,0);
  const many=new THREE.InstancedMesh(new THREE.BoxGeometry(),brass,2),near=new THREE.Mesh(new THREE.BoxGeometry(),new THREE.MeshBasicMaterial());
  for(let i=0;i<2;i++)many.setMatrixAt(i,new THREE.Matrix4().makeTranslation(-i,0,0));many.computeBoundingSphere();const own=many.boundingSphere;near.position.x=28;l.scene.add(many,near);l.scene.updateMatrixWorld();
  const look=()=>l.batcher.updateDetail(camera,eye);look();look();assert.ok(drawn(many));
  shut=ball=>ball.center.x+ball.radius<18;for(let i=0;i<4;i++)look();assert.ok(!drawn(many)&&drawn(near));
  l.scene.onBeforeRender(null,l.scene,new THREE.PerspectiveCamera());assert.equal(many.boundingSphere,own,'other cameras see it');l.scene.onAfterRender();assert.ok(!drawn(many));
  shut=null;look();assert.equal(many.boundingSphere,own);
});

test('the hall and the wings hide one another only while the great books are shut',()=>{
  const src=game.slice(game.indexOf('    const WALL=19,shutBehind='),game.indexOf('    const staticBatcher=new URL'));
  const from=(x,y,z,west,east)=>vm.runInNewContext(`const wingDoors=[{opening:${west}},{opening:${east}}];${src};unseenFrom({x:${x},y:${y},z:${z}})`,{Math});
  const at=(x,r=1,y=2)=>({center:{x,y,z:0},radius:r});
  const cat=from(47,1.7,0,0,0);assert.ok(cat(at(0))&&!cat(at(18.5))&&!cat(at(25))&&!cat(at(0,90)));
  assert.equal(from(47,1.7,0,0,.3),null);assert.equal(from(19,1.7,0,0,0),null,'not in the doorway');assert.equal(from(0,11,45,0,0),null,'not from the roof');assert.equal(from(0,-5,0,0,0),null);
  const hall=from(0,1.7,0,0,0);assert.ok(hall(at(28))&&hall(at(-28))&&!hall(at(0))&&!hall(at(28,1,12)));
  const half=from(0,1.7,0,.9,0);assert.ok(half(at(28))&&!half(at(-28)));
});
