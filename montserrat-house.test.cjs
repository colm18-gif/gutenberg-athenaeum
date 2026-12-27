// The house on Montserrat made by hand (montserrat-room.js; island-camp.js's kit), built with the library's own three.js: the boarded house,
// its fretwork and furniture, the frog among the ferns, and the painted night beyond the rail.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
function island({bay=null,stored=[]}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float64Array,console};vm.createContext(context);for(const f of ['island-camp.js','montserrat-room.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],seats=[],loaded=[],figures=[],store=new Map(stored.map(k=>[k,'1'])),m=()=>new THREE.MeshStandardMaterial();
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(src,then){loaded.push(src);if(/montserrat-(view|glow)\.jpg$/.test(src))then(new THREE.Texture())}}:t[k]});
  const r=context.window.createMontserratRoom({THREE:three,scene,MAT:{darkWood:m(),brass:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice(){},move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},
    figure:(kind,group)=>{const f={kind,group,ticks:0,tick(){f.ticks++},dispose(){f.gone=true}};figures.push(f);return f},
    bottles:bay&&{bay,add(){}},arrivals:{voices:[1,2,3,4],islands:[5,6,7,8],travellers:[9,10,11]},registerSeat:(parts,g,at,yaw,data)=>seats.push({parts,data})});
  const t=performance.now();if(!bay)r.enter();scene.updateMatrixWorld(true);return {r,scene,player,interactables,seats,loaded,figures,store,took:performance.now()-t}}
const find=(scene,name)=>{let f=null;scene.traverse(o=>{if(o.name==='montserrat-'+name)f=o});return f};

test('the house is made, not boxed, with one light, and is light enough for a phone',()=>{
  const h=island();for(const n of ['bank','boards','frame','roof','posts','rail','splats','brackets','drops','floor','mat','case','table','cloth','pot','bowls','chair','rocker','pot-of-fern','ferns','grass','bananas','palm','fronds','hibiscus','blooms','view','glow'])assert.ok(find(h.scene,n),n);
  let faces=0,lights=0,calls=0;const by={};h.scene.traverse(o=>{if(o.isLight)lights++;if(!o.isMesh)return;calls++;const g=o.geometry,p=g.attributes.position;assert.ok(p.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name);const f=(g.index?g.index.count:p.count)/3*(o.count||1);by[o.name]=(by[o.name]||0)+f;faces+=f});
  if(process.env.SHOW)console.log(faces,calls,h.took,by);assert.equal(lights,1);assert.ok(faces<150000,`${faces} faces ${JSON.stringify(by)}`);assert.ok(calls<130,`${calls} meshes`)});
test('nothing grows where a reader walks, and there is a way from the table to every part of the house',()=>{
  const h=island(),m=new THREE.Matrix4(),v=new THREE.Vector3(),{cx,cz}=h.r.room;for(const n of ['grass','bananas','fronds','hibiscus']){const o=find(h.scene,n);for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(!h.r.allowed(v.x,v.z),`${n} at ${v.x-cx}, ${v.z-cz}`)}}
  const key=(x,z)=>`${Math.round(x*10)},${Math.round(z*10)}`,seen=new Set(),queue=[[cx-.6,cz+1.9]];while(queue.length){const [x,z]=queue.pop();if(seen.has(key(x,z))||!h.r.allowed(x,z))continue;seen.add(key(x,z));for(const [a,b] of [[.1,0],[-.1,0],[0,.1],[0,-.1]])queue.push([x+a,z+b])}
  for(const [x,z,why] of [[cx-.8,cz-2.5,'the chart'],[cx-3.1,cz-2.5,'the deed'],[cx-3.8,cz,'the voices'],[cx+3.8,cz-1.5,'the islands'],[cx+3.8,cz+1.8,'the visitors'],[cx,cz+5.6,'the rail'],[cx-3.2,cz+4.6,'the ferns'],[cx+3.8,cz+5.4,'past the rocking chair'],[2596.55,597.4,'the bottle for Ireland']])assert.ok(seen.has(key(x,z)),why)});
test('the picture’s ground, eye and glow are the room’s',()=>{
  const js=read('montserrat-room.js'),py=read('scripts/montserrat-view.py');assert.match(js,/EYE=1\.72,HORIZON=\.6,VIEW=\[72,288\],GLOW=\[164,202,300,560\]/);assert.match(py,/HZ=\.6\*H/);assert.match(py,/A0,A1=72,288;GLOW=\(164,202,300,560\);EYE=1\.72/);
  assert.match(js,/-\.7-\.07\*Math\.max\(-n-1,0\)-\.13\*Math\.max\(-n-9,0\)-\.03\*Math\.max\(Math\.abs\(x\)-6,0\)/);assert.match(py,/-\.7-\.07\*np\.maximum\(-y-1,0\)-\.13\*np\.maximum\(-y-9,0\)-\.03\*np\.maximum\(np\.abs\(x\)-6,0\)/)});
test('the dome is seen under the eaves from where a reader arrives, and nothing but a post’s width stands before it',()=>{
  const h=island(),{cx,cz}=h.r.room,eye=new THREE.Vector3(cx-.6,1.72,cz+1.9),zEnd=cz+6.5;const top=new THREE.Vector3(cx,1.72+.2*24,zEnd+24),ray=new THREE.Raycaster(eye,top.clone().sub(eye).normalize(),0,20),solid=[];h.scene.traverse(o=>{if(o.isMesh&&['montserrat-roof','montserrat-posts','montserrat-drops','montserrat-brackets','montserrat-little-brackets','montserrat-fronds','montserrat-bananas'].includes(o.name)){delete o.raycast;solid.push(o)}});assert.deepEqual(ray.intersectObjects(solid,false).map(x=>x.object.name),[])});
test('each thing answers the reader from where it stands',()=>{
  const h=island();for(const [name,key] of [['rail','view'],['cloth','patrick'],['pot','goat']]){const o=find(h.scene,name);assert.ok(h.interactables.includes(o),name);assert.equal(o.userData.key,key);assert.ok(!Object.hasOwn(o,'raycast'),`${name} can be looked at`);const at=o.getWorldPosition(new THREE.Vector3());assert.ok(at.y>=.25&&at.y<2.5,`${name} ${at.toArray()}`)}
  assert.equal(h.interactables.filter(o=>o.name==='montserrat-case').length,3);assert.equal(h.interactables.filter(o=>o.name==='montserrat-pot-of-fern').length,4);assert.ok(h.interactables.some(o=>o.userData.type==='montserrat-exit'));assert.equal(h.seats.length,3);for(const s of h.seats)for(const p of s.parts)assert.ok(!Object.hasOwn(p,'raycast'))});
test('the frog is the sculpted one, hidden until the ferns are looked into, and sits on open floor in reach',()=>{
  const h=island(),f=h.figures[0],{cx,cz}=h.r.room;assert.equal(h.figures.length,1);assert.equal(f.kind,'frog');assert.equal(f.group.visible,false);h.r.interact(find(h.scene,'pot-of-fern'));assert.equal(f.group.visible,true);assert.equal(h.store.get('athenaeum-montserrat-mountain-chicken'),'1');
  assert.ok(h.r.allowed(f.group.position.x+.1,f.group.position.z-.1));h.r.update(1);assert.ok(f.ticks);const m=new THREE.Matrix4(),v=new THREE.Vector3(),o=find(h.scene,'ferns');for(let i=0;i<o.count;i++){o.getMatrixAt(i,m);v.setFromMatrixPosition(m);assert.ok(Math.hypot(v.x-f.group.position.x,v.z-f.group.position.z)>.7,'clear of the fronds')}
  assert.equal(island({stored:['athenaeum-montserrat-mountain-chicken']}).figures[0].group.visible,true);assert.match(read('game.js'),/createMontserratRoom\?\.\(\{bottles:shipsInBottles,figure:isleFigure/)});
test('each picture is fetched once, the glow breathes, and everything goes when the reader does',()=>{
  const h=island();for(const [n,lo,hi] of [['view',150000,480000],['glow',2000,40000]]){assert.equal(h.loaded.filter(s=>s.endsWith(`montserrat-${n}.jpg`)).length,1);const b=fs.readFileSync(`assets/pictures/montserrat-${n}.jpg`).length;assert.ok(b>lo&&b<hi,`${n} ${b}`)}
  const glow=find(h.scene,'glow'),seen=[];for(let t=1;t<14;t++){h.r.update(t);seen.push(glow.material.opacity)}assert.ok(Math.min(...seen)>.15&&Math.max(...seen)<.85&&Math.max(...seen)-Math.min(...seen)>.2);
  h.player.pos.set(0,0,0);h.r.update(60);assert.equal(h.r.built,false);assert.equal(h.scene.children.length,0);assert.ok(h.figures[0].gone);h.r.enter();assert.ok(h.r.built,'and it can be built again')});
test('at the shelf it is made a piece a frame, and stepping in finishes it',()=>{
  const again=(steps,enter)=>{const g=island({bay:{x:0,z:0}});g.player.pos.set(1,0,1);for(let i=0;i<steps;i++)g.r.update(100+i*.02);if(enter)g.r.enter();return g};
  const part=again(3);assert.equal(part.r.built,false);assert.equal(part.scene.children.length,0,'nothing half made is shown');const done=again(20);assert.ok(done.r.built);assert.equal(done.scene.children.length,1);const early=again(3,true);assert.ok(early.r.built);assert.equal(early.scene.children.length,1);assert.equal(early.seats.length,3)});
