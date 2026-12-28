// Crusoe's whole island (crusoe-land.js, crusoe-island.js), built with the library's own three.js from the ground that is really shipped:
// the boat comes to it, every place on the signposts can be walked to, nothing in it is broken, and what is quoted is in the book.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/crusoe/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
const BIG={x:9000,z:-21000};
async function island({fail=false,slow=0,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,setTimeout:()=>0,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js','island-land.js','crusoe-land.js','crusoe-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(0,0,20),radius:.42,yaw:0,pitch:0},interactables=[],notices=[],cards=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial(),moon=new THREE.DirectionalLight(0xaabbcc,.6),ambient=new THREE.HemisphereLight(0x445566,0x221100,.5),renderer={toneMappingExposure:2},faded=[];
  moon.position.set(3,4,5);scene.background=new THREE.Color(0x123456);scene.fog=new THREE.FogExp2(0,.013);let r=null;
  r=context.window.createCrusoeIsland({THREE,scene,MAT:new Proxy({},{get:(t,k)=>t[k]??=m()}),player,camera:new THREE.PerspectiveCamera(),interactables,canvasTexture:()=>new THREE.Texture(),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,
    move:(x,z,yaw)=>{player.pos.set(x,r.floorAt(x,z)||0,z);player.yaw=yaw},fade:v=>faded.push(v),renderer,moon,ambient,storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:()=>new Promise((yes,no)=>{const go=()=>fail?no(Error('no line')):yes(buffer());slow?setTimeout(go,slow):go()})});
  r.enter();if(!slow)await new Promise(f=>setTimeout(f,5));return {r,scene,player,interactables,notices,cards,store,moon,ambient,renderer,faded}}
function cross(h,from=1,step=.1){let t=from;h.r.startCrossing();while(h.r.travelling&&t<from+90)h.r.update(t+=step,step);h.r.update(t+=step,step);h.scene.updateMatrixWorld(true);return t}
const at=(h,x,z)=>[BIG.x+x,BIG.z+z];

test('the boat comes to the big island, and home again leaves the library as it was',async()=>{
  const h=await island(),was=[h.moon.position.clone(),h.moon.color.clone(),h.ambient.color.clone()],t=cross(h);assert.ok(h.r.wide&&h.r.landed&&h.r.islandBuilt);
  assert.equal(h.r.zoneAt(h.player.pos.x,h.player.pos.z),'crusoe-island');assert.ok(h.r.allowed(h.player.pos.x,h.player.pos.z),'ashore where one can stand');assert.ok(h.r.sight(h.player.pos.x,h.player.pos.z)>1000);assert.equal(h.faded.at(-1),0);assert.ok(Math.max(...h.faded)>.9,'the row is broken by the dark');
  h.scene.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  h.r.interact({userData:{type:'isle-return'}});for(let i=1;i<30;i++)h.r.update(t+i*.1,.1);assert.equal(h.r.zoneAt(h.player.pos.x,h.player.pos.z),'boathouse');
  h.player.pos.set(0,0,0);h.r.update(t+90,.1);assert.ok(!h.r.built&&!h.r.wide);assert.ok(h.moon.position.equals(was[0])&&h.moon.color.equals(was[1])&&h.ambient.color.equals(was[2]),'the light put back');assert.equal(h.scene.children.length,1,'only the hall’s door left');assert.equal(h.r.land.built,false);
  h.r.enter();cross(h,t+200);assert.ok(h.r.wide&&h.r.landed,'and it comes again')});
test('without its ground, or if it is very slow, the small island is still there',async()=>{
  for(const o of [{fail:true},{slow:3000}]){const h=await island(o);cross(h);assert.ok(!h.r.wide&&h.r.landed);assert.equal(h.r.zoneAt(h.player.pos.x,h.player.pos.z),'crusoe-island');assert.ok(h.player.pos.x<0);assert.equal(h.r.sight(h.player.pos.x,h.player.pos.z),0)}});
test('every place can be walked to from the landing, at a slope a reader can take, and is told once',async()=>{
  const h=await island();let t=cross(h);const L=h.r.land,step=.5,key=(i,j)=>(i+4096)*8192+j+4096,s0=[Math.round((h.player.pos.x-BIG.x)/step),Math.round((h.player.pos.z-BIG.z)/step)],seen=new Set([key(...s0)]),queue=[s0];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q),w=at(h,p*step,q*step);if(seen.has(k)||!h.r.allowed(...w))continue;if(Math.abs(h.r.floorAt(...w)-h.r.floorAt(...at(h,i*step,j*step)))>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>150000,`${seen.size*step*step} square metres`);const reach=(x,z,n=4)=>{for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))return true;return false};
  for(const k of L.names)assert.ok(reach(...L.data.info.spots[k]),k);for(const k of ['calendar','boat','chart','glass','print','dig','canoe'])assert.ok(reach(...h.r.about[k],7),k);
  assert.ok(reach(-4,0.5),'inside the stockade');
  for(const [i,k] of L.names.filter(k=>k!=='landing').entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(BIG.x+x,0,BIG.z+z);h.r.update(t+=.1,.1);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+2)}
  const told=new Set(L.data.info.signs.flatMap(s=>s[2].flatMap(a=>a[1].map(p=>p[0]))));for(const k of L.names)assert.ok(told.has(k),k+' is on a signpost')});
test('the grotto is crept into and out of',async()=>{
  const h=await island();let t=cross(h);const go=o=>{assert.ok(h.r.interact(o));for(let i=0;i<30;i++)h.r.update(t+=.1,.1)};const door=h.interactables.find(o=>o.userData.type==='crusoe-grotto');assert.ok(door);
  go(door);const p=h.player.pos;assert.equal(h.r.zoneAt(p.x,p.z),'crusoe-grotto');assert.ok(h.r.allowed(p.x,p.z));assert.ok(h.r.hollow.group.visible);assert.ok(h.interactables.some(o=>o.userData.type==='book'&&o.userData.book.id===15675));
  go(h.interactables.find(o=>o.userData.type==='isle-way-out'));assert.equal(h.r.zoneAt(p.x,p.z),'crusoe-island');assert.ok(h.r.allowed(p.x,p.z))});
test('the camp stands on its plain, and the small things on their own ground',async()=>{
  const h=await island();cross(h);const w=new THREE.Vector3();for(const o of h.interactables){const p=o.getWorldPosition(w),x=p.x-BIG.x,z=p.z-BIG.z;if(Math.abs(x)>500||!/isle-|book/.test(o.userData.type)||Math.abs(x)>700)continue;let y=h.r.land.heightAt(x,z);if(y<0)continue;assert.ok(p.y>y-1.3&&p.y<y+4.2,`${o.userData.type} ${o.userData.title||''} ${p.y.toFixed(2)} over ${y.toFixed(2)}`)}
  for(const c of ['isle-robinson','isle-poll','isle-journal','isle-calendar','isle-footprint','isle-dig','isle-spyglass','isle-return','isle-chart','isle-fire','isle-map'])assert.ok(h.interactables.some(o=>o.userData.type===c),c);
  h.r.interact({userData:{type:'isle-chart'}});assert.match(h.cards.at(-1).text,/from his own words/)});
test('what is quoted is in the book, and Friday is spoken of as a man',()=>{
  const book=letters(read('texts/pg521.txt')),src=read('crusoe-land.js'),context={window:{},Math,Object};context.window.createIslandLand=spec=>spec;vm.runInNewContext(src,context);const spec=context.window.createCrusoeLand({});
  for(const [k,v] of Object.entries(spec.quotes))assert.ok(book.includes(letters(v)),k);
  for(const [k,[n,line,text]] of Object.entries(spec.places)){for(const q of text.match(/“[^”]+”/g)||[])assert.ok(book.includes(letters(q)),`${k}: ${q}`);assert.ok(text.length<620,k);assert.ok(n&&line)}
  assert.doesNotMatch(JSON.stringify(spec.places).replace(/“[^”]+”/g,''),/savage/i)});
test('light enough for a phone',async()=>{
  for(const f of ['land.bin.gz','ground.jpg','sky.jpg'])assert.ok(fs.statSync('assets/crusoe/'+f).size<400000,f);
  const h=await island({low:true});cross(h);let faces=0,lights=0,meshes=0;h.r.land.root.traverseVisible(o=>{if(o.isLight)lights++;if(!o.isMesh||o.material.visible===false)return;meshes++;const g=o.geometry,n=(g.index?g.index.count:g.attributes.position.count)/3;faces+=n*(o.isInstancedMesh?o.count:1)});
  assert.equal(lights,0);assert.ok(faces<260000,`${faces} faces`);assert.ok(meshes<190,`${meshes} meshes`)});
