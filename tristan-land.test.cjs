// The Settlement plain of Tristan da Cunha (tristan-land.js, tristan-island.js), built with the library's own three.js from the ground that is
// really shipped: every place on the signposts can be walked to from the cottage, nothing in it is broken, and what is said is so.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/tristan/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
async function island({fail=false,land=true,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js',...land?['island-land.js','tristan-land.js']:[],'tristan-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],notices=[],cards=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,.013);
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(){}}:t[k]});
  const r=context.window.createTristanIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),tone(){},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:async()=>{if(fail)throw Error('no line');return buffer()},arrivals:{island:[1,2],ships:[3,4,5],atlantic:[6,7]},registerSeat(){}});
  r.enter();await new Promise(f=>setTimeout(f,5));for(let t=.1;t<3.5;t+=.1)r.update(t);scene.updateMatrixWorld(true);return {r,scene,player,interactables,notices,cards,store}}
const {cx,cz}={cx:9000,cz:-6000};

test('the plain comes round the cottage, and the painted view is put away',async()=>{
  const h=await island();assert.ok(h.r.landed);let outside=null,lights=0,back=null;h.scene.traverse(o=>{if(o.name==='tristan-outside')outside=o;if(o.name==='tristan-back')back=o;if(o.isLight)lights++;if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  assert.equal(outside.visible,false);assert.ok(back,'the cottage has a back');assert.equal(lights,2,'no light but the sun and the fire');
  assert.equal(h.r.floorAt(cx,cz),h.r.lift);assert.equal(h.r.land.data.info.square,h.r.lift,'the cottage stands where the survey puts it');assert.ok(h.r.sight(cx,cz)>2500);
  h.player.pos.set(0,0,0);h.r.update(90);assert.ok(!h.r.built&&!h.r.landed);assert.equal(h.scene.children.length,0);assert.ok(!h.interactables.length,'all given back');
  h.r.enter();h.r.update(90.1);for(let t=90.2;t<94;t+=.1)h.r.update(t);assert.ok(h.r.landed,'and it comes again')});
test('without its ground the cottage and its yard are still there, with their painted view',async()=>{
  for(const o of [{fail:true},{land:false}]){const h=await island(o);assert.ok(h.r.built&&!h.r.landed);assert.ok(h.r.allowed(cx+1.45,cz+1.35));assert.ok(!h.r.allowed(cx+1.45,cz-7.3),'the wall is whole');assert.ok(!h.r.allowed(cx+30,cz));assert.equal(h.r.sight(cx,cz),0);let v=null;h.scene.traverse(q=>{if(q.name==='tristan-outside')v=q});assert.ok(v.visible);assert.ok(!h.interactables.some(o=>o.userData.type==='tristan-gate'),'no gate to a painting')}});
test('every place can be walked to from the cottage, at a slope a reader can take, and is told once',async()=>{
  const h=await island(),L=h.r.land,step=.5,key=(i,j)=>(i+3000)*8192+j+3000,seen=new Set([key(3,2)]),queue=[[3,2]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q);if(seen.has(k)||!h.r.allowed(cx+p*step,cz+q*step))continue;if(Math.abs(h.r.floorAt(cx+p*step,cz+q*step)-h.r.floorAt(cx+i*step,cz+j*step))>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>300000,`${seen.size*step*step} square metres`);
  for(const k of L.names){const [x,z]=L.data.info.spots[k];let near=false;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))near=true;assert.ok(near,k)}
  for(const [i,k] of L.names.entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(cx+x,0,cz+z);h.r.update(5+i);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+1)}
  assert.match(h.notices.at(-1),/every place/);assert.equal(JSON.parse(h.store.get('athenaeum-tristan-places')).length,10);
  for(const k of L.names){assert.ok(L.data.info.signs.some(s=>s[2].some(a=>a[1].some(w=>w[0]===k))),`${k} is on a signpost`)}
  // Nobody can get through the cottage's walls from outside.
  for(const [x,z] of [[-4.6,0],[4.6,0],[0,3.3],[-3,-7.4]])assert.ok(!h.r.allowed(cx+x,cz+z),`${x}, ${z}`)});
test('the way out is plain: the reader arrives looking through the door and the gate, and can walk straight to the signpost',async()=>{
  const h=await island(),L=h.r.land,px=h.player.pos.x-cx,pz=h.player.pos.z-cz;assert.ok(pz>0,'in the cottage');assert.match(read('tristan-island.js'),/move\(DOOR\.x,ROOM\.cz\+1\.35,0\)/);
  for(let z=pz;z>-17;z-=.1)assert.ok(h.r.allowed(cx+px,cz+z),z.toFixed(1));const post=L.data.info.signs[0];assert.ok(Math.hypot(post[0]-px,post[1]+15)<9,'the signpost is just past the gate');assert.equal(new Set(post[2].flatMap(a=>a[1].map(w=>w[0]))).size,10,'every place is one way or another from it');
  let gap=null;h.scene.traverse(o=>{if(o.name==='tristan-wall-gap')gap=o});assert.equal(gap.parent.visible,false,'the stones are out of it');assert.equal(h.interactables.filter(o=>o.userData.type==='tristan-gate').length,2)});
test('the ground underfoot is the ground that is drawn',async()=>{
  const h=await island();let small=null,wide=[];h.player.pos.set(cx-140,0,cz+60);h.r.update(9);h.scene.traverse(o=>{if(o.name==='tristan-land-underfoot')small=o;if(o.name==='tristan-land-ground')wide.push(o)});
  const p=small.geometry.attributes.position;for(let i=0;i<p.count;i+=7)assert.ok(Math.abs(p.getY(i)-h.r.land.heightAt(p.getX(i)+small.position.x,p.getZ(i)+small.position.z))<.02);
  const holes=()=>wide.reduce((n,o)=>{const a=o.geometry.index.array;for(let i=0;i<a.length;i+=6)if(a[i]===a[i+1]&&a[i]===a[i+5])n++;return n},0);assert.equal(holes(),16,'sixteen wide squares folded away');h.player.pos.x+=40;h.r.update(9.1);assert.equal(holes(),16,'and laid out again behind the reader')});
test('light enough for a phone: what grows is set out only near the reader',async()=>{
  const h=await island({low:true}),faces={};let calls=0;h.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('tristan-land-'))return;calls++;const g=o.geometry;faces[o.name]=(faces[o.name]||0)+(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:g.instanceCount<1e9?g.instanceCount:1)});
  const all=Object.values(faces).reduce((a,b)=>a+b);if(process.env.SHOW)console.log(all,calls,faces);assert.ok(all<300000,`${all} ${JSON.stringify(faces)}`);for(const f of ['ground.jpg','sky.jpg','land.bin.gz'])assert.ok(fs.statSync('assets/tristan/'+f).size<500000,f)});
test('what is said of the places is in Katherine Barrow’s book, and the maps are credited',async()=>{
  const h=await island(),L=h.r.land,book=letters(zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg8213.txt.gz')).toString('utf8')),source=read('tristan-land.js');
  for(const [k,v] of Object.entries(L.quotes))assert.ok(book.includes(letters(v)),`${k}: ${v}`);
  for(const [k,p] of Object.entries(L.places))for(const [,said] of p[2].matchAll(/“([^”]+)”/g))assert.ok(book.includes(letters(said)),`${k}: ${said}`);
  h.r.interact(h.interactables.find(o=>o.userData.type==='tristan-chart'));assert.match(h.cards.at(-1).text,/OpenStreetMap contributors/);assert.match(h.cards.at(-1).text,/COPERNICUS/);assert.match(h.cards.at(-1).text,/quarter of its size/);
  for(const k of L.names)assert.ok(h.interactables.some(o=>o.userData.place===k),`${k} has something to look at`);
  h.r.interact(h.interactables.find(o=>o.userData.place==='patches'));assert.equal(h.cards.at(-1).id,8213);
  assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,0)});
