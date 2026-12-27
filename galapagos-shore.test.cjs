// The Galápagos made by hand (galapagos-island.js; island-camp.js's kit), built with the library's own three.js: the beach, the
// lava and what lies on it, the shelter, the post office, and the painted view round them all.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island(){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','galapagos-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(9000,0,-17999.4),radius:.42},interactables=[],seats=[],figures=[],loaded=[],m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src){loaded.push(src)}}:t[k]});
  const r=context.window.createGalapagosIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),
    arrivals:{beagle:[1,2,3],whalers:[4],encantadas:[15859]},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data}),figure:(kind,group,about)=>{const f={kind,group,about,ticks:0,tick(){f.ticks++},dispose(){f.gone=true}};figures.push(f);return f}});
  const t=performance.now();r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,figures,loaded,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name===name)f=o});return f};

test('the beach is made, not boxed: sand, lava, crabs, prickly pears, scrub and a thatched shelter, light enough for a phone',()=>{
  const h=island();for(const n of ['sand','lava','rocks','pebbles','crabs','foam','scrub','shelter','thatch','shelf','table','chest','post-office','bench','pear','pads','sea'])assert.ok(find(h.scene,'galapagos-'+n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  assert.equal(lights,2);assert.ok(faces<190000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<160,`${calls} meshes`);if(process.env.SHOW)console.log(faces,calls,h.took,by);
  for(const n of ['galapagos-sand','galapagos-lava']){const a=find(h.scene,n).geometry.attributes.normal;let up=0;for(let i=0;i<a.count;i++)up+=a.getY(i)>0;assert.ok(up>a.count*.97,`${n} faces the sky`)}
});
test('the sand lies level where the reader walks, and the lava stays beyond the beach',()=>{
  const h=island(),{cx,cz,d}=h.r.room,z1=cz+d/2,s=find(h.scene,'galapagos-sand'),p=s.geometry.attributes.position;
  for(let i=0;i<p.count;i++){const z=p.getZ(i)+s.position.z;if(z>z1&&z<z1+8)assert.ok(Math.abs(p.getY(i))<.03)}
  const m=new THREE.Matrix4(),v=new THREE.Vector3();for(const n of ['rocks','scrub','crabs']){const o=find(h.scene,'galapagos-'+n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(!h.r.allowed(v.x,v.z),`${n} at ${v.x-cx}, ${v.z-z1}`)}}
});
test('the tortoise, the sea lion and the iguanas are sculpted, the iguanas lying on the rock',()=>{
  const h=island();assert.deepEqual(h.figures.map(f=>f.kind).sort(),['iguanas','sealion','tortoise']);const t=h.figures.find(f=>f.kind==='tortoise');assert.equal(t.about.saddle,true);assert.equal(t.about.now(),'grazing');h.player.pos.set(h.r.tortoise.x+1.2,0,h.r.tortoise.z-2);assert.equal(t.about.now(),'arrived');
  const {list}=h.figures.find(f=>f.kind==='iguanas').about;assert.ok(list.length>=6);for(const [,y] of list)assert.ok(y>.2&&y<.42,`${y}`);
  for(const key of ['tortoise','sealion','iguanas','cactus'])assert.ok(h.interactables.some(o=>o.userData.key===key),key);
});
test('everything goes when the reader does, and the view is fetched once',()=>{
  const h=island();assert.equal(h.loaded.filter(s=>s.endsWith('galapagos-view.jpg')).length,1);const b=fs.readFileSync('assets/pictures/galapagos-view.jpg');assert.ok(b.length>150000&&b.length<450000);
  h.r.update(1);h.r.update(1.1);assert.ok(h.figures.every(f=>f.ticks));h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.ok(h.figures.every(f=>f.gone));assert.equal(h.scene.children.length,0);assert.match(read('scripts/galapagos-view.py'),/galapagos-view\.jpg/);
  h.r.enter();assert.ok(h.r.built,'and it can be built again');
});
