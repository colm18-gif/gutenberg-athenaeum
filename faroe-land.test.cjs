// The south of Streymoy (faroe-land.js, faroe-islands.js), built with the library's own three.js from the ground that is
// really shipped: every place on the signposts can be walked to from the house, nothing in it is broken, and what is said is so.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/faroe/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
async function island({fail=false,land=true,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js',...land?['island-land.js','norfolk-land.js','st-helena-land.js','faroe-land.js']:[],'faroe-islands.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],notices=[],cards=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,.013);
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(){}}:t[k]});
  const r=context.window.createFaroeIslands({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,figure:()=>null,move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),tone(){},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:async()=>{if(fail)throw Error('no line');return buffer()},arrivals:{islands:[1,2,3],sagas:[4,5],neighbours:[6,7,8],seal:[51429]},registerSeat(){}});
  r.enter();await new Promise(f=>setTimeout(f,5));for(let t=.1;t<4.5;t+=.1)r.update(t);scene.updateMatrixWorld(true);return {r,scene,player,interactables,notices,cards,store}}
const {cx,cz}={cx:9000,cz:-15000};

test('the island comes round the farmhouse, and the painted view is put away',async()=>{
  const h=await island();assert.ok(h.r.landed);let outside=null,lights=0;const names=new Set();h.scene.traverse(o=>{names.add(o.name);if(o.name==='faroe-outside')outside=o;if(o.isLight)lights++;if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  assert.equal(outside.visible,false);for(const n of ['faroe-behind','faroe-roof-behind','faroe-gate',...['cathedral','cathedral-trim','bell','graves','likhus','cave','islet','dais','kongavardi','cairns','tower','smack','boat','cannon','great-gun','lighthouse','oystercatchers','gulls'].map(n=>'faroe-land-'+n)])assert.ok(names.has(n),n);assert.equal(lights,2,'no light but the fire and the night');
  assert.equal(h.r.floorAt(cx,cz),h.r.lift);assert.equal(h.r.land.data.info.square,h.r.lift,'the house stands where the ground was laid for it');assert.ok(h.r.sight(cx,cz)>2500);
  h.player.pos.set(0,0,0);h.r.update(90);assert.ok(!h.r.built&&!h.r.landed);assert.equal(h.scene.children.length,0);assert.ok(!h.interactables.length,'all given back');
  h.r.enter();h.r.update(90.1);for(let t=90.2;t<95;t+=.1)h.r.update(t);assert.ok(h.r.landed,'and it comes again')});
test('without its ground the house is still there, with its painted view and its whole wall',async()=>{
  for(const o of [{fail:true},{land:false}]){const h=await island(o);assert.ok(h.r.built&&!h.r.landed);assert.ok(h.r.allowed(cx,cz+1.6)&&h.r.allowed(cx,cz+4.4));assert.ok(!h.r.allowed(cx,cz+6.1),'the wall is whole');assert.ok(!h.r.allowed(cx+30,cz));assert.equal(h.r.sight(cx,cz),0);let v=null;h.scene.traverse(q=>{if(q.name==='faroe-outside')v=q});assert.ok(v.visible);assert.ok(!h.interactables.some(o=>o.userData.type==='faroe-gate'),'no gate to a painting')}});
test('every place can be walked to from the hearth, at a slope a reader can take, and is told once',async()=>{
  const h=await island(),L=h.r.land,step=.5,key=(i,j)=>(i+3000)*8192+j+3000,seen=new Set([key(0,3)]),queue=[[0,3]];
  while(queue.length){const [i,j]=queue.pop(),y=h.r.floorAt(cx+i*step,cz+j*step);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q);if(seen.has(k)||!h.r.allowed(cx+p*step,cz+q*step))continue;if(Math.abs(h.r.floorAt(cx+p*step,cz+q*step)-y)>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>380000,`${seen.size*step*step} square metres`);
  for(const k of L.names){const [x,z]=L.data.info.spots[k];let near=false;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))near=true;assert.ok(near,k)}
  for(const [i,k] of L.names.entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(cx+x,0,cz+z);h.r.update(5+i);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+1)}
  assert.match(h.notices.at(-1),/every place/);assert.equal(JSON.parse(h.store.get('athenaeum-faroe-places')).length,15);
  for(const k of L.names)assert.ok(L.data.info.signs.some(s=>s[2].some(a=>a[1].some(w=>w[0]===k))),`${k} is on a signpost`);
  // The nave can be stood in, by its door; its walls cannot be walked through, nor the house's, nor the yard's.
  const [ax,az]=L.data.info.cathedral;assert.ok(seen.has(key(Math.round(ax/step),Math.round(az/step))),'the nave');
  for(const [x,z] of [[-4.2,0],[4.2,0],[0,-2.9],[-3,2.9],[-3,6],[3,6],[-4.7,4.5],[4.7,4.5]])assert.ok(!h.r.allowed(cx+x,cz+z),`${x}, ${z}`)});
test('the way out is plain: the reader arrives looking through the door at the gate, and can walk straight to the road',async()=>{
  const h=await island(),L=h.r.land;assert.match(read('faroe-islands.js'),/move\(ROOM\.cx,ROOM\.cz\+1\.6,Math\.PI\)/);
  for(let z=1.6;z<14;z+=.1)assert.ok(h.r.allowed(cx,cz+z),z.toFixed(1));const post=L.data.info.signs[0];
  // the sill of sight through the door, and then through the gate
  assert.ok(post[1]>8&&post[1]<18);const at=z=>post[0]*(z-1.6)/(post[1]-1.6);assert.ok(Math.abs(at(2.75))<.8&&Math.abs(at(5.95))<h.r.gate-.1,'the signpost is seen through the door and the gate');assert.equal(new Set(post[2].flatMap(a=>a[1].map(w=>w[0]))).size,15,'every place is one way or another from it');
  assert.equal(h.interactables.filter(o=>o.userData.type==='faroe-gate').length,2);const chart=h.interactables.find(o=>o.userData.type==='faroe-chart').getWorldPosition(new THREE.Vector3());assert.ok(chart.x-cx<-2&&chart.z-cz>6.2,'the chart is beside the way')});
test('the chest still opens empty, and the seal looks back out of the real fjord',async()=>{
  const h=await island(),L=h.r.land;h.player.pos.set(cx-2.6,h.r.lift,cz-1.2);h.r.interact(h.interactables.find(o=>o.userData.type==='faroe-chest'));let seal=null;h.scene.traverse(o=>{if(o.name==='faroe-seal')seal=o});assert.ok(seal.visible&&h.r.found);
  h.scene.updateMatrixWorld(true);const p=seal.getWorldPosition(new THREE.Vector3());assert.ok(p.y>-1.2&&p.y<1.6,'at the water');assert.ok(L.heightAt(p.x-cx,p.z-cz)<-.3,'in the sea');
  // she can be seen from the yard: nothing of the ground, and no house, is between
  const e=[0,h.r.lift+1.72,4.2];for(let t=.05;t<.95;t+=.02){const x=e[0]+(p.x-cx-e[0])*t,z=e[2]+(p.z-cz-e[2])*t,y=e[1]+(p.y-e[1])*t;assert.ok(L.heightAt(x,z)<y+.05,`the ground at ${t}`);assert.ok(!L.data.info.houses.some(q=>Math.hypot(q[0]-x,q[1]-z)<Math.max(q[2],q[3])/2),`a house at ${t}`)}
  for(let t=5;t<16;t+=.1)h.r.update(t);assert.ok(seal.visible,'long enough to go out and look');for(let t=16;t<48;t+=.1)h.r.update(t);assert.ok(!seal.visible)});
test('light enough for a phone: nine hundred houses, and only the near ones drawn in full',async()=>{
  const h=await island({low:true}),L=h.r.land,faces={};let near=0,far=0;assert.ok(L.data.info.houses.length>800);
  for(const [x,z] of [[0,10],[-16,-1030]]){h.player.pos.set(cx+x,h.r.floorAt(cx+x,cz+z),cz+z);for(let t=0;t<2;t+=.1)h.r.update(200+x+t);for(const k in faces)delete faces[k];near=0;far=0;h.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('faroe-land-'))return;const g=o.geometry;faces[o.name]=(faces[o.name]||0)+(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:g.instanceCount<1e9?g.instanceCount:1);if(o.name==='faroe-land-houses')near+=o.count||1;if(o.name==='faroe-land-houses-far')far+=o.count});
    const all=Object.values(faces).reduce((a,b)=>a+b);if(process.env.SHOW)console.log(all,near,far,faces);assert.ok(all<300000,`${all} ${JSON.stringify(faces)}`)}
  assert.ok(near>20,'in Tórshavn they are in full');for(const f of ['ground.jpg','sky.jpg','land.bin.gz'])assert.ok(fs.statSync('assets/faroe/'+f).size<500000,f)});
test('what is said of the places is in Symington, and the maps are credited',async()=>{
  const h=await island(),L=h.r.land,source=read('faroe-land.js'),book=letters(zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg71936.txt.gz')).toString('utf8'));
  for(const [k,v] of Object.entries(L.quotes))assert.ok(book.includes(letters(v)),`${k}: ${v}`);const said=t=>[...String(t).matchAll(/“([^”]+)”/g)].map(m=>m[1]);
  for(const [k,p] of Object.entries(L.places))for(const s of said(p[2]))assert.ok(book.includes(letters(s)),`${k}: ${s}`);for(const o of h.interactables)if(o.userData.type==='faroe-card2')for(const s of said(o.userData.author))assert.ok(book.includes(letters(s)),s);
  h.r.interact(h.interactables.find(o=>o.userData.type==='faroe-chart'));assert.match(h.cards.at(-1).text,/OpenStreetMap contributors/);assert.match(h.cards.at(-1).text,/COPERNICUS/);assert.match(h.cards.at(-1).text,/seventh of its size/);assert.match(h.cards.at(-1).text,/drawn larger/);
  for(const k of L.names)assert.ok(h.interactables.some(o=>o.userData.place===k),`${k} has something to look at`);h.r.interact(h.interactables.find(o=>o.userData.place==='library'));assert.equal(h.cards.at(-1).id,71936);
  assert.match(L.places.skansin[2],/HMS Clio/);assert.match(L.places.cathedral[2],/roofed, and used, for a time/);assert.doesNotMatch(read('faroe-islands.js'),/never finished;|that was never finished/);assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,0)});
test('nothing stands in the way of the roads, and nothing on the grass is in the air',async()=>{
  const h=await island(),L=h.r.land,I=L.data.info;let shut=0,all=0;for(const t of I.tracks)for(const [x,z] of t[2]){if(Math.hypot(x,z)<10)continue;all++;if(!h.r.allowed(cx+x,cz+z))shut++}if(process.env.SHOW)console.log(shut,all);assert.ok(shut<all*.04,`${shut} of ${all}`);
  for(const n of ['sheep','oystercatcher','cairn','boat']){const a=h.interactables.filter(o=>o.name==='faroe-land-'+n);assert.ok(a.length>=(n==='sheep'?0:5),`${a.length} ${n}`);for(const c of a)assert.ok(Math.abs(c.position.y-L.heightAt(c.position.x,c.position.z))<1.2,n)}});
