// Pitcairn made by hand (pitcairn-island.js; island-camp.js's kit), built with the library's own three.js: the square at Adamstown,
// its hall, church, bell and anchor, what grows round it, and the painted view beyond.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island({bay=null}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','pitcairn-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],seats=[],loaded=[],m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src){loaded.push(src)}}:t[k]});
  const r=context.window.createPitcairnIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),tone(){},
    bottles:bay&&{bay,add(){}},arrivals:{island:[1,2],bounty:[3,4,5],seas:[6,7],bell:[8]},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data})});
  const t=performance.now();r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,loaded,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name==='pitcairn-'+name)f=o});return f};

test('the square is made, not boxed, with one light, and is light enough for a phone',()=>{
  const h=island();for(const n of ['ground','bank','wall','hall','posts','roof','stores','fish','shelf','table','bench','church','church-roof','bible','bible-stand','bell-frame','bell','rope','plinth','anchor','palms','fronds','bananas','hibiscus','flowers','scrub','grass','view'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  if(process.env.SHOW)console.log(faces,calls,h.took,by);assert.equal(lights,1);assert.ok(faces<230000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<130,`${calls} meshes`)});
test('nothing that grows stands where a reader walks, and the ground there is level',()=>{
  const h=island(),m=new THREE.Matrix4(),v=new THREE.Vector3();for(const n of ['scrub','hibiscus','bananas']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(!h.r.allowed(v.x,v.z),`${n} at ${v.x-9000}, ${v.z+3000}`)}}
  const g=find(h.scene,'ground');assert.equal(g.position.y,0);const b=new THREE.Box3().setFromObject(find(h.scene,'bank'));assert.ok(b.min.y<12.25&&b.max.x-b.min.x>47,'the bank goes out and down to the painting')});
test('the bank is the one the view was painted from',()=>{
  const js=read('pitcairn-island.js'),py=read('scripts/pitcairn-view.py');assert.ok(js.includes('-smooth(6.6,7.4,d)*(.345*d-1.72)+.15*m*m/(m+2)-.1*e*e/(e+3)'));assert.ok(py.includes('-smooth(6.6,7.4,d)*(.345*d-1.72)+.15*n*n/(n+2)-.1*e*e/(e+3)'));assert.match(py,/pitcairn-view\.jpg/)});
test('the wall, the church, the Bible, the bell and the anchor answer the reader, each from where it stands',()=>{
  const h=island();for(const [name,key] of [['wall','edge'],['church','church'],['bible','bible'],['bell',null],['anchor','anchor']]){const o=find(h.scene,name);assert.ok(h.interactables.includes(o),name);if(key)assert.equal(o.userData.key,key);else assert.equal(o.userData.type,'pitcairn-bell');assert.ok(!Object.hasOwn(o,'raycast'),`${name} can be looked at`);const at=o.getWorldPosition(new THREE.Vector3());assert.ok(at.y-16.25>=.3&&at.y-16.25<2.6&&Math.hypot(at.x-9000,at.z+3000)<10,`${name} ${at.toArray()}`)}
  assert.equal(h.seats.length,2)});
test('the ship comes up over the edge of the sea, masts first; and everything goes when the reader does',()=>{
  const h=island(),js=read('pitcairn-island.js');h.r.interact(h.interactables.find(o=>o.userData.type==='pitcairn-bell'));assert.ok(h.r.sailing);let ship=null;h.scene.traverse(o=>{if(o.userData.map)ship=o});const start=ship.userData.map.offset.y;assert.ok(start>.9);for(let t=.1;t<8;t+=.1)h.r.update(t);assert.ok(Math.abs(ship.userData.map.offset.y)<1e-6);assert.match(js,/offset\.y=\(1-sail/);
  assert.equal(h.loaded.filter(s=>s.endsWith('pitcairn-view.jpg')).length,1);const b=fs.readFileSync('assets/pictures/pitcairn-view.jpg');assert.ok(b.length>150000&&b.length<480000);
  h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.equal(h.scene.children.length,0);h.r.enter();assert.ok(h.r.built,'and it can be built again')});
test('at the shelf it is made a piece a frame, and stepping in finishes it',()=>{
  const h=island();h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);
  const again=(steps,enter)=>{const g=island({bay:{x:0,z:0}});g.player.pos.set(500,0,500);g.r.update(100);assert.equal(g.r.built,false);g.player.pos.set(1,0,1);for(let i=0;i<steps;i++)g.r.update(100+i*.02);if(enter)g.r.enter();return g};
  assert.equal(again(3).r.built,false);assert.equal(again(3).scene.children.length,0,'nothing half made is shown');const done=again(20);assert.ok(done.r.built);assert.equal(done.scene.children.length,1);
  const early=again(3,true);assert.ok(early.r.built);assert.equal(early.scene.children.length,1);assert.equal(early.seats.length,4,'two when first built and two now')});
