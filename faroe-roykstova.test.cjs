// The roykstova at Kirkjubøur made by hand (faroe-islands.js; island-camp.js's kit), built with the library's own three.js: the room of
// Klein's photograph, the walled yard with its drying-shed and flag, the sea chest and the seal, and the painted view beyond.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island({bay=null,stored=[]}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','faroe-islands.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],seats=[],loaded=[],store=new Map(stored.map(k=>[k,'1'])),m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src,then){loaded.push(src);if(src.endsWith('faroe-view.jpg'))then(new THREE.Texture())}}:t[k]});
  const r=context.window.createFaroeIslands({THREE:three,scene,MAT:{darkWood:m(),brass:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    bottles:bay&&{bay,add(){}},arrivals:{islands:[1,2,3],sagas:[4,5],neighbours:[6,7,8],seal:[9]},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data})});
  const t=performance.now();if(!bay)r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,loaded,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name==='faroe-'+name)f=o});return f};

test('the house is made, not boxed, with two lights, and is light enough for a phone',()=>{
  const h=island();for(const n of ['yard','bank','grass','marigolds','wall','turf','front','doors','roof','boards','rafters','beams','floor','hearth','peats','stack','stool','wool','shelf','table','chair','chest','lid','hjallur','bench','pole','flag','gear','plate','sign','view','seal','sky'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  if(process.env.SHOW)console.log(faces,calls,h.took,by);assert.equal(lights,2);assert.ok(faces<230000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<150,`${calls} meshes`)});
test('nothing that grows stands where a reader walks, and there is a way from the table to every part of the yard',()=>{
  const h=island(),m=new THREE.Matrix4(),v=new THREE.Vector3(),{cx,cz,d}=h.r.room,z1=cz+d/2;for(const n of ['grass','marigolds']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(v.y>2||!h.r.allowed(v.x,v.z),`${n} at ${v.x-cx}, ${v.z-z1}`)}}
  const key=(x,z)=>`${Math.round(x*10)},${Math.round(z*10)}`,seen=new Set(),queue=[[cx,cz+1.6]];while(queue.length){const [x,z]=queue.pop();if(seen.has(key(x,z))||!h.r.allowed(x,z))continue;seen.add(key(x,z));for(const [a,b] of [[.1,0],[-.1,0],[0,.1],[0,-.1]])queue.push([x+a,z+b])}
  for(const [x,z,why] of [[cx,z1+1.6,'the yard'],[cx-1.8,z1+2.5,'the hjallur'],[cx+3.4,z1+2.4,'the flag'],[cx-2.8,cz,'the islands'],[cx+2.8,cz,'the sagas'],[h.r.chestAt.x+.5,h.r.chestAt.z+1.0,'the chest'],[cx,cz-d/2+1.8,'the hearth']])assert.ok(seen.has(key(x,z)),why)});
test('the ground beyond the wall is the one the view was painted from',()=>{
  const js=read('faroe-islands.js'),py=read('scripts/faroe-view.py');assert.ok(js.includes('-.235*Math.max(-n-4.5,0)+.1*Math.max(n-7,0)-.02*Math.max(Math.abs(x)-6,0)'));assert.ok(py.includes('-.235*np.maximum(-y-4.5,0)+.1*np.maximum(y-7,0)-.02*np.maximum(np.abs(x)-6,0)'));assert.match(py,/faroe-view\.jpg/)});
test('each thing answers the reader from where it stands',()=>{
  const h=island(),{cx,cz}=h.r.room;for(const [name,key] of [['hearth','hearth'],['stool','roykstova'],['roof','roof'],['sky','smoke'],['hjallur','hjallur'],['pole','flag'],['flag','flag'],['chest',null],['lid',null]]){const o=find(h.scene,name);assert.ok(h.interactables.includes(o),name);if(key)assert.equal(o.userData.key,key);else assert.equal(o.userData.type,'faroe-chest');assert.ok(!Object.hasOwn(o,'raycast'),`${name} can be looked at`);const at=o.getWorldPosition(new THREE.Vector3());assert.ok(at.y-h.r.lift>=.25&&at.y-h.r.lift<4.6&&Math.abs(at.x-cx)<4.7&&Math.abs(at.z-cz)<7,`${name} ${at.toArray()}`)}
  assert.equal(h.interactables.filter(o=>o.userData.key==='yard').length,5,'the yard wall, on its three sides, in two lengths and a gate');assert.equal(h.interactables.filter(o=>o.name==='faroe-plate').length,5);assert.equal(h.seats.length,3);for(const s of h.seats)for(const p of s.parts)assert.ok(!Object.hasOwn(p,'raycast'))});
test('the chest opens empty, and the book is on its lid when it is down again',()=>{
  const h=island(),chest=h.interactables.find(o=>o.userData.type==='faroe-chest'),lid=find(h.scene,'lid').parent;let t=1;const run=s=>{for(const end=t+s;t<end;t+=.05)h.r.update(t)};run(.1);h.r.interact(chest);const book=h.r.books.at(-1);assert.equal(book.userData.book.id,9);assert.equal(book.parent,lid);assert.equal(book.visible,false,'not floating over the open chest');
  run(1.4);assert.ok(lid.rotation.x<-1);assert.ok(find(h.scene,'seal').visible);run(8);assert.ok(book.visible);assert.ok(lid.rotation.x>-.05);h.r.interact(chest);run(2);assert.ok(lid.rotation.x>-.35&&lid.rotation.x<-.2,'with a book on it the lid is only lifted a little');
  const again=island({stored:['athenaeum-faroe-seal']});assert.ok(again.r.books.at(-1).visible)});
test('the picture is fetched once, and everything goes when the reader does',()=>{
  const h=island();assert.equal(h.loaded.filter(s=>s.endsWith('faroe-view.jpg')).length,1);const b=fs.readFileSync('assets/pictures/faroe-view.jpg');assert.ok(b.length>150000&&b.length<480000);
  h.r.update(1);h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.equal(h.scene.children.length,0);h.r.enter();assert.ok(h.r.built,'and it can be built again')});
test('at the shelf it is made a piece a frame, and stepping in finishes it',()=>{
  const again=(steps,enter)=>{const g=island({bay:{x:0,z:0}});g.player.pos.set(1,0,1);for(let i=0;i<steps;i++)g.r.update(100+i*.02);if(enter)g.r.enter();return g};
  const part=again(3);assert.equal(part.r.built,false);assert.equal(part.scene.children.length,0,'nothing half made is shown');const done=again(20);assert.ok(done.r.built);assert.equal(done.scene.children.length,1);const early=again(3,true);assert.ok(early.r.built);assert.equal(early.scene.children.length,1);assert.equal(early.seats.length,3)});
