// The cottage on Tristan da Cunha made by hand (tristan-island.js; island-camp.js's kit), built with the library's own three.js: stone,
// thatch and hearth, the yard with its longboat, the ships the telescope finds, and the painted view beyond.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island({bay=null}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','tristan-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],seats=[],loaded=[],m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src,then){loaded.push(src);if(src.endsWith('tristan-view.jpg'))then(new THREE.Texture())}}:t[k]});
  const r=context.window.createTristanIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),
    bottles:bay&&{bay,add(){}},arrivals:{island:[1],ships:[2,3],atlantic:[4,5]},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data})});
  const t=performance.now();if(!bay)r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,loaded,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name==='tristan-'+name)f=o});return f};

test('the cottage is made, not boxed, with two lights, and is light enough for a phone',()=>{
  const h=island();for(const n of ['yard','bank','tussock','flax','wall','front','thatch','eaves','ridge','turf','chimney','room','limewash','beams','window','jambs','door','shelf','hearth','embers','driftwood','table','cloth','chair','wheel','potatoes','chest','telescope','longboat','trestles','gear','view','south','sash'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  if(process.env.SHOW)console.log(faces,calls,h.took,by);assert.equal(lights,2);assert.ok(faces<230000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<150,`${calls} meshes`)});
test('nothing that grows stands where a reader walks, and there is a way from the table to the yard',()=>{
  const h=island(),m=new THREE.Matrix4(),v=new THREE.Vector3(),{cx,cz}=h.r.room,z0=cz-h.r.room.d/2;for(const n of ['tussock','flax']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(!h.r.allowed(v.x,v.z),`${n} at ${v.x-cx}, ${v.z-z0}`)}}
  const key=(x,z)=>`${Math.round(x*10)},${Math.round(z*10)}`,seen=new Set(),queue=[[cx+.4,cz+1.6]];while(queue.length){const [x,z]=queue.pop();if(seen.has(key(x,z))||!h.r.allowed(x,z))continue;seen.add(key(x,z));for(const [a,b] of [[.1,0],[-.1,0],[0,.1],[0,-.1]])queue.push([x+a,z+b])}
  for(const [x,z,why] of [[cx+2.6,z0-2.2,'the yard'],[cx-1.3,z0-3.6,'behind the longboat'],[cx-2.6,cz,'the ships that called'],[cx+2.3,cz+1.6,'the South Atlantic'],[cx-.6,z0+.9,'the window']])assert.ok(seen.has(key(x,z)),why)});
test('the ground beyond the wall is the one the view was painted from',()=>{
  const js=read('tristan-island.js'),py=read('scripts/tristan-view.py');assert.ok(js.includes('-.1*Math.max(n-5,0)+.09*Math.max(-n-6.2,0)-.02*Math.max(Math.abs(x)-5,0)'));assert.ok(py.includes('-.1*np.maximum(y-5,0)+.09*np.maximum(-y-6.2,0)-.02*np.maximum(np.abs(x)-5,0)'));assert.match(py,/tristan-view\.jpg/)});
test('each thing answers the reader from where it stands',()=>{
  const h=island(),{cx,cz}=h.r.room;for(const [name,key] of [['longboat','longboat'],['wheel','wheel'],['potatoes','potatoes'],['hearth','hearth'],['beams','beams'],['south','south'],['telescope',null]]){const o=find(h.scene,name);assert.ok(h.interactables.includes(o),name);if(key)assert.equal(o.userData.key,key);else assert.equal(o.userData.type,'tristan-telescope');assert.ok(!Object.hasOwn(o,'raycast'),`${name} can be looked at`);const at=o.getWorldPosition(new THREE.Vector3());assert.ok(at.y-h.r.lift>=.25&&at.y-h.r.lift<2.8&&Math.abs(at.x-cx)<4.1&&Math.abs(at.z-cz)<7.5,`${name} ${at.toArray()}`)}
  assert.equal(h.interactables.filter(o=>o.userData.key==='edge').length,3,'the yard wall, on its three sides');assert.equal(h.seats.length,2);for(const s of h.seats)for(const p of s.parts)assert.ok(!Object.hasOwn(p,'raycast'))});
test('the telescope brings a ship to the horizon; the picture is fetched once, and everything goes when the reader does',()=>{
  const h=island(),scope=h.interactables.find(o=>o.userData.type==='tristan-telescope');h.r.interact(scope);const ships=[];h.scene.traverse(o=>{if('rise' in o.userData)ships.push(o)});assert.equal(ships.length,3);const seen=ships.filter(s=>s.visible);assert.equal(seen.length,1);for(let t=.1;t<6;t+=.1)h.r.update(t);assert.equal(seen[0].material.opacity,1);
  assert.equal(h.loaded.filter(s=>s.endsWith('tristan-view.jpg')).length,1);const b=fs.readFileSync('assets/pictures/tristan-view.jpg');assert.ok(b.length>150000&&b.length<480000);
  h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.equal(h.scene.children.length,0);h.r.enter();assert.ok(h.r.built,'and it can be built again')});
test('at the shelf it is made a piece a frame, and stepping in finishes it',()=>{
  const again=(steps,enter)=>{const g=island({bay:{x:0,z:0}});g.player.pos.set(1,0,1);for(let i=0;i<steps;i++)g.r.update(100+i*.02);if(enter)g.r.enter();return g};
  const part=again(3);assert.equal(part.r.built,false);assert.equal(part.scene.children.length,0,'nothing half made is shown');const done=again(20);assert.ok(done.r.built);assert.equal(done.scene.children.length,1);const early=again(3,true);assert.ok(early.r.built);assert.equal(early.scene.children.length,1);assert.equal(early.seats.length,2)});
