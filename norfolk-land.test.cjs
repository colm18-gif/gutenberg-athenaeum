// Kingston on Norfolk Island (norfolk-land.js, norfolk-island.js), built with the library's own three.js from the ground that is
// really shipped: every place on the signposts can be walked to from the house, nothing in it is broken, and what is said is so.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/norfolk/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
async function island({fail=false,land=true,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js',...land?['island-land.js','norfolk-land.js']:[],'norfolk-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],notices=[],cards=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,.013);
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(){}}:t[k]});
  const r=context.window.createNorfolkIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,figure:()=>null,move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),tone(){},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:async()=>{if(fail)throw Error('no line');return buffer()},arrivals:{first:[1,2],sirius:[3534]},registerSeat(){}});
  r.enter();await new Promise(f=>setTimeout(f,5));for(let t=.1;t<3.5;t+=.1)r.update(t);scene.updateMatrixWorld(true);return {r,scene,player,interactables,notices,cards,store}}
const {cx,cz}={cx:9000,cz:-9000};

test('Kingston comes round the house, and the painted view is put away',async()=>{
  const h=await island();assert.ok(h.r.landed);let outside=null,lights=0,back=null;h.scene.traverse(o=>{if(o.name==='norfolk-outside')outside=o;if(o.name==='norfolk-sides')back=o;if(o.isLight)lights++;if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  assert.equal(outside.visible,false);assert.ok(back,'the house has its other sides');assert.equal(lights,2,'no light but the sun and the lamp');
  assert.equal(h.r.floorAt(cx,cz),h.r.lift);assert.equal(h.r.land.data.info.square,h.r.lift,'the house stands where the survey puts it');assert.ok(h.r.sight(cx,cz)>2500);
  h.player.pos.set(0,0,0);h.r.update(90);assert.ok(!h.r.built&&!h.r.landed);assert.equal(h.scene.children.length,0);assert.ok(!h.interactables.length,'all given back');
  h.r.enter();h.r.update(90.1);for(let t=90.2;t<94;t+=.1)h.r.update(t);assert.ok(h.r.landed,'and it comes again')});
test('without its ground the house and its verandah are still there, with their painted view',async()=>{
  for(const o of [{fail:true},{land:false}]){const h=await island(o);assert.ok(h.r.built&&!h.r.landed);assert.ok(h.r.allowed(cx,cz+.9));assert.ok(!h.r.allowed(cx,cz+5.9),'the rail is whole');assert.ok(!h.r.allowed(cx+30,cz));assert.equal(h.r.sight(cx,cz),0);let v=null;h.scene.traverse(q=>{if(q.name==='norfolk-outside')v=q});assert.ok(v.visible);assert.ok(!h.interactables.some(o=>o.userData.type==='norfolk-gate'),'no gate to a painting')}});
test('every place can be walked to from the house, at a slope a reader can take, and is told once',async()=>{
  const h=await island(),L=h.r.land,step=.5,key=(i,j)=>(i+3000)*8192+j+3000,seen=new Set([key(3,2)]),queue=[[3,2]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q);if(seen.has(k)||!h.r.allowed(cx+p*step,cz+q*step))continue;if(Math.abs(h.r.floorAt(cx+p*step,cz+q*step)-h.r.floorAt(cx+i*step,cz+j*step))>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>270000,`${seen.size*step*step} square metres`);
  for(const k of L.names){const [x,z]=L.data.info.spots[k];let near=false;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))near=true;assert.ok(near,k)}
  for(const [i,k] of L.names.entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(cx+x,0,cz+z);h.r.update(5+i);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+1)}
  assert.match(h.notices.at(-1),/every place/);assert.equal(JSON.parse(h.store.get('athenaeum-norfolk-places')).length,13);
  for(const k of L.names){assert.ok(L.data.info.signs.some(s=>s[2].some(a=>a[1].some(w=>w[0]===k))),`${k} is on a signpost`)}
  // Nobody can get through the house's walls from outside.
  for(const [x,z] of [[-4.6,0],[4.6,0],[0,-3.2],[-3,12.5]])assert.ok(!h.r.allowed(cx+x,cz+z),`${x}, ${z}`)});
test('the way out is plain: the reader arrives looking through the door and the gate, and can walk straight to the signpost',async()=>{
  const h=await island(),L=h.r.land,px=h.player.pos.x-cx,pz=h.player.pos.z-cz;assert.ok(pz<2,'in the house');assert.match(read('norfolk-island.js'),/move\(ROOM\.cx,ROOM\.cz\+\.9,Math\.PI\)/);
  for(let z=pz;z<20;z+=.1)assert.ok(h.r.allowed(cx+px,cz+z),z.toFixed(1));const post=L.data.info.signs[0];assert.ok(Math.hypot(post[0]-px,post[1]-14)<9,'the signpost is just past the gate');assert.equal(new Set(post[2].flatMap(a=>a[1].map(w=>w[0]))).size,13,'every place is one way or another from it');
  let gap=null;h.scene.traverse(o=>{if(o.name==='norfolk-gap')gap=o});assert.equal(gap.parent.visible,false,'the rail is out of the way');assert.equal(h.interactables.filter(o=>o.userData.type==='norfolk-gate').length,2)});
test('the ground underfoot is the ground that is drawn',async()=>{
  const h=await island();let small=null,wide=[];h.player.pos.set(cx-60,0,cz+90);h.r.update(9);h.scene.traverse(o=>{if(o.name==='norfolk-land-underfoot')small=o;if(o.name==='norfolk-land-ground')wide.push(o)});
  const p=small.geometry.attributes.position;for(let i=0;i<p.count;i+=7)assert.ok(Math.abs(p.getY(i)-h.r.land.heightAt(p.getX(i)+small.position.x,p.getZ(i)+small.position.z))<.02);
  const holes=()=>wide.reduce((n,o)=>{const a=o.geometry.index.array;for(let i=0;i<a.length;i+=6)if(a[i]===a[i+1]&&a[i]===a[i+5])n++;return n},0);assert.equal(holes(),16,'sixteen wide squares folded away');h.player.pos.x+=40;h.r.update(9.1);assert.equal(holes(),16,'and laid out again behind the reader')});
test('light enough for a phone: what grows is set out only near the reader',async()=>{
  const h=await island({low:true}),faces={};let calls=0;h.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('norfolk-land-'))return;calls++;const g=o.geometry;faces[o.name]=(faces[o.name]||0)+(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:g.instanceCount<1e9?g.instanceCount:1)});
  const all=Object.values(faces).reduce((a,b)=>a+b);if(process.env.SHOW)console.log(all,calls,faces);assert.ok(all<300000,`${all} ${JSON.stringify(faces)}`);for(const f of ['ground.jpg','sky.jpg','land.bin.gz'])assert.ok(fs.statSync('assets/norfolk/'+f).size<500000,f)});
test('what is said of the places is in Rosalind Young’s book and King’s journal, and the maps are credited',async()=>{
  const h=await island(),L=h.r.land,source=read('norfolk-land.js'),text=id=>letters(zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8')),books={15662:text(15662),69363:text(69363)},from=new Function('window',source+';return window.createNorfolkLand.sources')({});
  for(const [k,v] of Object.entries(L.quotes))assert.ok(books[from[k]].includes(letters(v)),`${k}: ${v}`);
  for(const [k,p] of Object.entries(L.places))for(const [,said] of p[2].matchAll(/“([^”]+)”/g))assert.ok(Object.values(books).some(b=>b.includes(letters(said))),`${k}: ${said}`);
  for(const o of h.interactables)for(const [,said] of String(o.userData.type==='norfolk-card2'?o.userData.author:'').matchAll(/“([^”]+)”/g))assert.ok(Object.values(books).some(b=>b.includes(letters(said))),said);
  h.r.interact(h.interactables.find(o=>o.userData.type==='norfolk-chart'));assert.match(h.cards.at(-1).text,/OpenStreetMap contributors/);assert.match(h.cards.at(-1).text,/COPERNICUS/);assert.match(h.cards.at(-1).text,/third of their size/);
  for(const k of L.names)assert.ok(h.interactables.some(o=>o.userData.place===k),`${k} has something to look at`);
  h.r.interact(h.interactables.find(o=>o.userData.place==='vale'));assert.equal(h.cards.at(-1).id,15662);h.r.interact(h.interactables.find(o=>o.userData.place==='church'));assert.equal(h.cards.at(-1).id,69363);
  assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,0)});
test('the Sirius is on the reef where the register has her, and is looked at from the beach',async()=>{
  const h=await island(),L=h.r.land,[x,z]=L.data.info.spots.sirius,reef=()=>h.interactables.find(o=>o.userData.type==='norfolk-reef'),[wx,wz]=L.wreck;h.player.pos.set(cx,8,cz+1);h.r.update(9);assert.ok(!reef().visible,'not from the house: the town is between');
  h.player.pos.set(cx+x,h.r.floorAt(cx+x,cz+z),cz+z);h.r.update(45);h.scene.updateMatrixWorld(true);assert.ok(reef().visible);assert.ok(h.r.tideLow(45));
  const eye=h.player.pos.clone();eye.y+=1.72;const ray=new THREE.Raycaster(eye,new THREE.Vector3(cx+wx,1,cz+wz).sub(eye).normalize());assert.ok(ray.intersectObject(reef()).length,'looking at the reef finds it');
  h.r.interact(reef());assert.match(h.notices.at(-1),/on the stone above the beach/);let ship=null;h.scene.traverse(o=>{if(o.name==='norfolk-sirius')ship=o});assert.ok(ship.visible);const at=ship.getWorldPosition(new THREE.Vector3());assert.ok(Math.hypot(at.x-cx-wx,at.z-cz-wz)<1);
  const book=h.interactables.find(o=>o.userData.type==='book'&&o.userData.book.id===3534),b=book.getWorldPosition(new THREE.Vector3());assert.ok(Math.hypot(b.x-cx-x,b.z-cz-z)<5&&b.y>.5&&b.y<4);
  h.r.enter();h.player.pos.set(0,0,0);h.r.update(200);h.r.enter();for(let t=200;t<204;t+=.1)h.r.update(t);const again=h.interactables.find(o=>o.userData.type==='book'&&o.userData.book.id===3534);h.scene.updateMatrixWorld(true);assert.ok(Math.hypot(again.getWorldPosition(b).x-cx-x)<5,'and it is still there another day')});
test('nothing stands in the way of the paths, and the cattle keep to the grass',async()=>{
  const h=await island(),L=h.r.land,I=L.data.info;let shut=0,all=0;for(const t of I.tracks)for(const [x,z] of t[2]){if(Math.hypot(x,z)<8)continue;all++;if(!h.r.allowed(cx+x,cz+z))shut++}if(process.env.SHOW)console.log(shut,all);assert.ok(shut<all*.03,`${shut} of ${all}`);
  const cows=h.interactables.filter(o=>o.name==='norfolk-land-cow');assert.ok(cows.length>=5);for(const c of cows)assert.ok(L.heightAt(c.position.x,c.position.z)>.8)});
