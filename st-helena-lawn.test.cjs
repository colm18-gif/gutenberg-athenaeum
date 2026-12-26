// Jonathan's lawn (st-helena.js, `growLawn`; island-camp.js's kit), built with the library's own three.js: what grows there,
// that it faces the sky, keeps out of the reader's way and goes with the island, and the painted view round it.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island(){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','st-helena.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(2600,0,1499),radius:.42},interactables=[],seats=[],figures=[],m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src){loaded.push(src)}}:t[k]}),loaded=[];
  const r=context.window.createStHelena({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),
    registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data}),figure:(kind,group)=>{const f={ticks:0,tick(){f.ticks++},dispose(){f.gone=true}};figures.push(f);return f}});
  const t=performance.now();r.enter();return {r,scene,player,interactables,seats,figures,loaded,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name===name)f=o});return f};

test('the lawn is grown, not boxed: grass, wall, flax, flowers and pines, light enough for a phone',()=>{
  const h=island();for(const n of ['st-helena-lawn','st-helena-grass','st-helena-long-grass','st-helena-flax','st-helena-agapanthus','st-helena-flowers','st-helena-pines','st-helena-bench'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);faces+=(g.index?g.index.count:p.count)/3*(o.count||1)});
  assert.equal(lights,2);assert.ok(faces<190000,`${faces} faces`);assert.ok(calls<160,`${calls} meshes`);
  // The grass faces the sky: laid the other way up, it is not drawn at all.
  for(const name of ['st-helena-lawn']){const n=find(h.scene,name).geometry.attributes.normal;for(let i=0;i<n.count;i++)assert.ok(n.getY(i)>.9)}
  let field=null;h.scene.traverse(o=>{if(o.isMesh&&o.material?.isMeshBasicMaterial&&o.material.vertexColors&&!o.material.transparent)field=o});const p=field.geometry.attributes.position,ix=field.geometry.index,v=i=>new THREE.Vector3().fromBufferAttribute(p,ix.getX(i));
  for(let i=ix.count/2|0,k=0;k<30;k++,i+=3)if(i%3===0){const a=v(i),n=v(i+1).sub(a).cross(v(i+2).sub(a));assert.ok(n.y>=0,'the pasture faces up')}
});
test('nothing that grows stands in the reader’s way, and the wall answers with the house’s card',()=>{
  const h=island(),{cx}=h.r.room,m=new THREE.Matrix4(),p=new THREE.Vector3();for(const n of ['st-helena-flax','st-helena-flowers','st-helena-pines']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);p.setFromMatrixPosition(m);assert.ok(!h.r.allowed(p.x,p.z),`${n} at ${p.x-cx}, ${p.z}`)}}
  const walls=h.interactables.filter(o=>o.userData.key==='plantation'&&o.position.y<.5);assert.equal(walls.length,3);assert.equal(h.seats.length,3);assert.ok(h.seats.some(s=>s.parts.some(o=>o.name==='st-helena-bench')));
});
test('the painted view is all round, fetched once with the island, and all of it goes when the reader does',()=>{
  const h=island();assert.equal(h.loaded.filter(s=>s.endsWith('sthelena-view.jpg')).length,1);const b=fs.readFileSync('assets/pictures/sthelena-view.jpg');assert.ok(b.length>150000&&b.length<450000);
  assert.equal(h.figures.length,3);h.r.update(1);h.r.update(1.1);assert.ok(h.figures.every(f=>f.ticks));h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.ok(h.figures.every(f=>f.gone));assert.equal(h.scene.children.length,0);
  assert.match(read('scripts/st-helena-view.py'),/sthelena-view\.jpg/);
});
