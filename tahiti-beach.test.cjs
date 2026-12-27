// Matavai Bay made by hand (tahiti-island.js; island-camp.js's kit), built with the library's own three.js: the plaited fare, the beach with
// its breadfruit, palms and canoe, the telescope and what is seen through it, and the painted view beyond.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island({bay=null,stored=[]}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','tahiti-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],seats=[],loaded=[],store=new Map(stored.map(k=>[k,'1'])),m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src,then){loaded.push(src);if(src.endsWith('tahiti-view.jpg'))then(new THREE.Texture())}}:t[k]});
  const r=context.window.createTahitiIsland({THREE:three,scene,MAT:{darkWood:m(),brass:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    bottles:bay&&{bay,add(){}},arrivals:{ancient:[1,2,3],ships:[4,5],writers:[6,7,8,9,10,11,12],francais:[13,14,15,16],venus:[17]},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data})});
  const t=performance.now();if(!bay)r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,loaded,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name==='tahiti-'+name)f=o});return f};

test('the place is made, not boxed, with two lights, and is light enough for a phone',()=>{
  const h=island();for(const n of ['sand','pebbles','leaves','nuts','foam','wall','fare','rafters','roof','thatch','eaves','mats','stores','shelf','table','stool','boards','plate','sign','stand','telescope','camp-table','breadfruit','breadfruit-leaves','breadfruits','palm','fronds','canoe','tiare','tiare-leaves','flowers','bench','bushes','grass','bananas','view','sea','lens'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  if(process.env.SHOW)console.log(faces,calls,h.took,by);assert.equal(lights,2);assert.ok(faces<230000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<150,`${calls} meshes`)});
test('nothing that grows stands where a reader walks, and there is a way from the table to every part of the beach',()=>{
  const h=island(),m=new THREE.Matrix4(),v=new THREE.Vector3(),{cx,cz,d}=h.r.room,z1=cz+d/2;for(const n of ['bushes','grass','bananas']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(!h.r.allowed(v.x,v.z),`${n} at ${v.x-cx}, ${v.z-z1}`)}}
  const key=(x,z)=>`${Math.round(x*10)},${Math.round(z*10)}`,seen=new Set(),queue=[[cx-.9,cz+1.4]];while(queue.length){const [x,z]=queue.pop();if(seen.has(key(x,z))||!h.r.allowed(x,z))continue;seen.add(key(x,z));for(const [a,b] of [[.1,0],[-.1,0],[0,.1],[0,-.1]])queue.push([x+a,z+b])}
  for(const [x,z,why] of [[cx,cz-.9,'behind the table'],[cx-3.4,cz-.2,'the old books'],[cx+3.4,cz-.2,'the writers'],[cx-5.2,z1+2.35,'the telescope'],[cx+5,z1+2.8,'the breadfruit'],[cx+3.4,z1+5.6,'the canoe'],[cx,z1+8.3,'the water']])assert.ok(seen.has(key(x,z)),why)});
test('the picture’s sun, eye and sea are the room’s',()=>{
  const js=read('tahiti-island.js'),py=read('scripts/tahiti-view.py');assert.match(js,/SUN=\{az:1\.12,up:1\.6,r:24\}/);assert.match(py,/SUN=math\.pi\+1\.12;UP=1\.6\/24/);assert.match(js,/EYE=1\.72,HORIZON=\.6/);assert.match(py,/EYE=1\.72/);assert.match(py,/HZ=\.6\*H/);assert.match(js,/SEA=-\.25/);assert.match(py,/SEA=-\.25/)});
test('each thing answers the reader from where it stands',()=>{
  const h=island(),{cx,cz}=h.r.room;for(const [name,key] of [['breadfruit','breadfruit'],['palm','palm'],['canoe','canoe'],['telescope',null],['stand',null]]){const o=find(h.scene,name);assert.ok(h.interactables.includes(o),name);if(key)assert.equal(o.userData.key,key);else assert.equal(o.userData.type,'tahiti-telescope');assert.ok(!Object.hasOwn(o,'raycast'),`${name} can be looked at`);const at=o.getWorldPosition(new THREE.Vector3());assert.ok(at.y>=.25&&at.y<2.5,`${name} ${at.toArray()}`)}
  assert.equal(h.interactables.filter(o=>o.name==='tahiti-plate').length,8);assert.equal(h.interactables.filter(o=>o.userData.key==='tiare').length,2);assert.equal(h.interactables.filter(o=>o.userData.key==='palm').length,5);assert.equal(h.seats.length,2);for(const s of h.seats)for(const p of s.parts)assert.ok(!Object.hasOwn(p,'raycast'));
  // no shelf label stands behind a post
  const posts=[cx-4.5-.13,cx+4.5+.13];for(const o of h.interactables.filter(o=>o.name==='tahiti-sign'))assert.ok(posts.every(x=>Math.abs(o.position.x-x)>.15),o.userData.key)});
test('the telescope shows its own glass: Venus goes across the sun, before whatever is looking, and then it is put down',()=>{
  const h=island(),lens=find(h.scene,'lens'),scope=find(h.scene,'telescope'),eye=new THREE.PerspectiveCamera(),at=new THREE.Vector3();h.r.update(1);assert.equal(lens.visible,false);h.r.interact(scope);assert.ok(lens.visible);
  const spot=lens.children.find(m=>m.renderOrder===992),xs=[];for(const t of [1.5,3,6,9,10.8]){h.r.update(t);xs.push(spot.position.x);assert.ok(Math.hypot(spot.position.x,spot.position.y)<.44)}assert.ok(xs.every((x,i)=>!i||x>xs[i-1]),'one way across');
  eye.position.set(2595,1.7,2704);eye.rotation.set(0,2.6,0);eye.updateMatrixWorld();for(const m of lens.children){m.onBeforeRender(null,null,eye);at.setFromMatrixPosition(m.matrixWorld).applyMatrix4(eye.matrixWorldInverse);assert.ok(Math.abs(at.z+1)<1e-6,'a metre before the eye');assert.equal(m.material.depthTest,false)}
  h.r.update(12);assert.equal(lens.visible,false);const book=h.r.books.at(-1);assert.equal(book.userData.book.id,17);assert.equal(book.userData.shelf,'secret')});
test('the picture is fetched once, and everything goes when the reader does',()=>{
  const h=island();assert.equal(h.loaded.filter(s=>s.endsWith('tahiti-view.jpg')).length,1);const b=fs.readFileSync('assets/pictures/tahiti-view.jpg');assert.ok(b.length>150000&&b.length<600000,`${b.length}`);
  h.r.update(1);h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.equal(h.scene.children.length,0);h.r.enter();assert.ok(h.r.built,'and it can be built again')});
test('at the shelf it is made a piece a frame, and stepping in finishes it',()=>{
  const again=(steps,enter)=>{const g=island({bay:{x:0,z:0}});g.player.pos.set(1,0,1);for(let i=0;i<steps;i++)g.r.update(100+i*.02);if(enter)g.r.enter();return g};
  const part=again(3);assert.equal(part.r.built,false);assert.equal(part.scene.children.length,0,'nothing half made is shown');const done=again(20);assert.ok(done.r.built);assert.equal(done.scene.children.length,1);const early=again(3,true);assert.ok(early.r.built);assert.equal(early.scene.children.length,1);assert.equal(early.seats.length,2)});
