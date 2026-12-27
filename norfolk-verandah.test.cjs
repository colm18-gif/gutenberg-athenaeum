// The house on Norfolk Island made by hand (norfolk-island.js; island-camp.js's kit), built with the library's own three.js: the room, its
// verandah and garden, the painted view with its two tides, and the reef, which a reader must really be able to look at.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island({bay=null}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','norfolk-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],seats=[],loaded=[],notices=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src,then){loaded.push(src);if(/norfolk-(view|tide)\.jpg/.test(src))then(new THREE.Texture())}}:t[k]});
  const r=context.window.createNorfolkIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),
    bottles:bay&&{bay,add(){}},arrivals:{first:[1,2],sirius:[3]},storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data})});
  const t=performance.now();if(!bay)r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,loaded,notices,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name==='norfolk-'+name)f=o});return f};

test('the house is made, not boxed, with two lights, and is light enough for a phone',()=>{
  const h=island();for(const n of ['bank','wall','front','flags','verandah','plaster','room','sashes','floor','mat','case','drawers','table','chair','tripod','cane','pots','fern','grass','flax','masts','pines','view','tide','reef','sirius'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  if(process.env.SHOW)console.log(faces,calls,h.took,by);assert.equal(lights,2);assert.ok(faces<230000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<150,`${calls} meshes`)});
test('a reader can walk from the bottle to every shelf and all along the verandah, and nothing grows in the way',()=>{
  const h=island(),{cx,cz,d}=h.r.room,z1=cz+d/2,key=(x,z)=>`${Math.round((x-cx)*10)},${Math.round((z-cz)*10)}`,seen=new Set(),queue=[[0,9]];while(queue.length){const [i,j]=queue.pop();if(seen.has(`${i},${j}`)||!h.r.allowed(cx+i/10,cz+j/10))continue;seen.add(`${i},${j}`);queue.push([i+1,j],[i-1,j],[i,j+1],[i,j-1])}
  for(const [x,z,why] of [[cx-2.6,cz,'the Pitcairners'],[cx+2.6,cz,'the settlements'],[cx,cz-1.4,'the bottle for Australia'],[cx,z1+1.4,'the verandah'],[cx-3.6,z1+1.4,'its west end'],[cx+3.6,z1+1.0,'its east end'],[cx,z1+2.4,'the rail']])assert.ok(seen.has(key(x,z)),why);
  const m=new THREE.Matrix4(),v=new THREE.Vector3();for(const n of ['grass','flax','fern','wall']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m).add(o.position);assert.ok(!h.r.allowed(v.x,v.z),`${n} at ${v.x-cx}, ${v.z-z1}`)}}});
test('the reef can be seen and looked at from the verandah: at low water the Sirius is on it, and the book on the table',()=>{
  const h=island(),{cx,cz,d}=h.r.room,z1=cz+d/2,reef=find(h.scene,'reef');assert.ok(h.interactables.includes(reef));
  // As game.js looks: only at what stands within its reach of the reader, then as far as the thing itself allows.
  for(const [x,z] of [[cx,z1+2.4],[cx-3.4,z1+1.6],[cx+3.2,z1+2.4]]){const eye=new THREE.Vector3(x,h.r.lift+1.72,z);assert.ok(reef.getWorldPosition(new THREE.Vector3()).distanceToSquared(eye)<58,'near enough to be asked');
    const to=find(h.scene,'sirius').getWorldPosition(new THREE.Vector3());to.y=h.r.lift+1.72-.12*to.distanceTo(eye);const ray=new THREE.Raycaster(eye,to.clone().sub(eye).normalize()),hit=ray.intersectObject(reef,false)[0];assert.ok(hit&&hit.distance<=reef.userData.reach,`from ${x-cx}`);
    const first=ray.intersectObjects(h.interactables,false)[0];assert.equal(first.object,reef,'nothing stands before it')}
  h.player.pos.set(cx,0,cz);h.r.update(1);assert.equal(reef.visible,false,'not through the walls');h.player.pos.set(cx,0,z1+2);h.r.update(2);assert.ok(reef.visible);
  const tide=find(h.scene,'tide'),ship=find(h.scene,'sirius');h.r.update(.01);assert.ok(tide.material.opacity>.95,'the tide is in');h.r.interact(reef);assert.equal(ship.visible,false);assert.match(h.notices.at(-1),/tide is in/);
  h.r.update(h.r.tide/2);assert.ok(tide.material.opacity<.05,'the reef is bare');h.r.interact(reef);assert.ok(ship.visible);assert.ok(h.r.found);assert.ok(h.r.books.some(b=>b.userData.shelf==='secret'));for(let t=0;t<3;t+=.1)h.r.update(h.r.tide/2+t);assert.equal(ship.material.opacity,1)});
test('the library looks as far as a thing asks to be looked at from',()=>{
  // Until 27 December 2026 the look stopped at 6.5 m whatever a thing's reach, and the reef, like the signs on the hall's ceiling, never answered.
  const [,far]=read('game.js').match(/raycaster\.far=(\d+);[^;]*const hits=raycaster\.intersectObjects\(focusCandidates/);let most=0;for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.js')))for(const [,n] of read(f).matchAll(/\breach[:=](\d+(?:\.\d+)?)/g))most=Math.max(most,+n);assert.ok(most>=40&&+far>=most,`${far} for ${most}`)});
test('the ground and the tide are laid where the view was painted for them',()=>{
  const js=read('norfolk-island.js'),py=read('scripts/norfolk-view.py');assert.ok(js.includes('-.38-.05*Math.max(-n-4,0)-.2*Math.max(-n-12,0)+.05*Math.max(n-4,0)'));assert.ok(py.includes('-.38-.05*np.maximum(-y-4,0)-.2*np.maximum(-y-12,0)+.05*np.maximum(y-4,0)'));
  const [a,b,t,f]=py.match(/TA,TB,TT,TF=(\d+),(\d+),(\d+),(\d+)/).slice(1);assert.ok(js.includes(`TIDE_AT={a:${a},b:${b},t:${t},f:${f}}`))});
test('each thing answers from where it stands, and the pictures are fetched once and let go',()=>{
  const h=island(),{cx,cz}=h.r.room;for(const [name,key] of [['verandah','verandah'],['case','shelf_first']]){const o=find(h.scene,name);assert.ok(h.interactables.includes(o),name);assert.equal(o.userData.key,key);assert.ok(!Object.hasOwn(o,'raycast'));const at=o.getWorldPosition(new THREE.Vector3());assert.ok(at.y-h.r.lift>.25&&at.y-h.r.lift<2.8&&Math.abs(at.x-cx)<4.5&&Math.abs(at.z-cz)<6,name)}
  assert.equal(h.seats.length,3);for(const s of h.seats){assert.equal(s.parts.length,1);for(const p of s.parts)assert.ok(!Object.hasOwn(p,'raycast'))}
  for(const [file,lo,hi] of [['norfolk-view.jpg',150000,480000],['norfolk-tide.jpg',20000,120000]]){assert.equal(h.loaded.filter(s=>s.endsWith(file)).length,1);const b=fs.readFileSync('assets/pictures/'+file);assert.ok(b.length>lo&&b.length<hi,`${file} ${b.length}`)}
  h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.equal(h.scene.children.length,0);h.r.enter();assert.ok(h.r.built,'and it can be built again')});
test('at the shelf it is made a piece a frame, and stepping in finishes it',()=>{
  const again=(steps,enter)=>{const g=island({bay:{x:0,z:0}});g.player.pos.set(1,0,1);for(let i=0;i<steps;i++)g.r.update(100+i*.02);if(enter)g.r.enter();return g};
  const part=again(3);assert.equal(part.r.built,false);assert.equal(part.scene.children.length,0,'nothing half made is shown');const done=again(20);assert.ok(done.r.built);assert.equal(done.scene.children.length,1);const early=again(3,true);assert.ok(early.r.built);assert.equal(early.scene.children.length,1);assert.equal(early.seats.length,3)});
