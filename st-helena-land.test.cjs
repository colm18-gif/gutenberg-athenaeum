// The middle of St Helena (st-helena-land.js, st-helena.js), built with the library's own three.js from the ground that is
// really shipped: every place on the signposts can be walked to from the house, nothing in it is broken, and what is said is so.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/st-helena/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
async function island({fail=false,land=true,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js',...land?['island-land.js','norfolk-land.js','st-helena-land.js']:[],'st-helena.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],notices=[],cards=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,.013);
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(){}}:t[k]});
  const r=context.window.createStHelena({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,figure:()=>null,move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),tone(){},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:async()=>{if(fail)throw Error('no line');return buffer()},arrivals:{captive:[1,2],jonathan:[22475]},registerSeat(){}});
  r.enter();await new Promise(f=>setTimeout(f,5));for(let t=.1;t<3.5;t+=.1)r.update(t);scene.updateMatrixWorld(true);return {r,scene,player,interactables,notices,cards,store}}
const {cx,cz}={cx:9000,cz:-12000};

test('the island comes round the lawn, and the painted view is put away',async()=>{
  const h=await island();assert.ok(h.r.landed);let outside=null,lights=0;const names=new Set();h.scene.traverse(o=>{names.add(o.name);if(o.name==='st-helena-outside')outside=o;if(o.isLight)lights++;if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  assert.equal(outside.visible,false);for(const n of ['st-helena-outside-walls','st-helena-roof','st-helena-gate','st-helena-land-ladder','st-helena-land-arch','st-helena-land-waterfall','st-helena-land-tomb','st-helena-land-graves','st-helena-land-mills','st-helena-land-spray'])assert.ok(names.has(n),n);assert.equal(lights,2,'no light but the sun and the lamp');
  assert.equal(h.r.floorAt(cx,cz),h.r.lift);assert.equal(h.r.land.data.info.square,h.r.lift,'the garden room stands where the survey puts it');assert.ok(h.r.sight(cx,cz)>2500);
  h.player.pos.set(0,0,0);h.r.update(90);assert.ok(!h.r.built&&!h.r.landed);assert.equal(h.scene.children.length,0);assert.ok(!h.interactables.length,'all given back');
  h.r.enter();h.r.update(90.1);for(let t=90.2;t<94;t+=.1)h.r.update(t);assert.ok(h.r.landed,'and it comes again')});
test('without its ground the lawn is still there, with its painted view and its whole wall',async()=>{
  for(const o of [{fail:true},{land:false}]){const h=await island(o);assert.ok(h.r.built&&!h.r.landed);assert.ok(h.r.allowed(cx,cz-.7));assert.ok(!h.r.allowed(cx,cz-14.2),'the wall is whole');assert.ok(!h.r.allowed(cx+30,cz));assert.equal(h.r.sight(cx,cz),0);let v=null;h.scene.traverse(q=>{if(q.name==='st-helena-outside')v=q});assert.ok(v.visible);assert.ok(!h.interactables.some(o=>o.userData.type==='sthelena-gate'),'no gate to a painting')}});
test('every place can be walked to from the lawn, at a slope a reader can take, and is told once',async()=>{
  const h=await island(),L=h.r.land,step=.5,key=(i,j)=>(i+3000)*8192+j+3000,seen=new Set([key(0,-4)]),queue=[[0,-4]];
  while(queue.length){const [i,j]=queue.pop(),y=h.r.floorAt(cx+i*step,cz+j*step);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q);if(seen.has(k)||!h.r.allowed(cx+p*step,cz+q*step))continue;if(Math.abs(h.r.floorAt(cx+p*step,cz+q*step)-y)>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>380000,`${seen.size*step*step} square metres`);
  for(const k of L.names){const [x,z]=L.data.info.spots[k];let near=false;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))near=true;assert.ok(near,k)}
  for(const [i,k] of L.names.entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(cx+x,0,cz+z);h.r.update(5+i);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+1)}
  assert.match(h.notices.at(-1),/every place/);assert.equal(JSON.parse(h.store.get('athenaeum-sthelena-places')).length,14);
  for(const k of L.names)assert.ok(L.data.info.signs.some(s=>s[2].some(a=>a[1].some(w=>w[0]===k))),`${k} is on a signpost`);
  // Nobody can get through the garden room's walls from outside, or over the lawn's.
  for(const [x,z] of [[-3.6,0],[3.6,0],[0,2.3],[-9,-8],[9,-8],[-5,-14.2],[5,-14.2],[-6,-2.2]])assert.ok(!h.r.allowed(cx+x,cz+z),`${x}, ${z}`)});
test('the way out is plain: the reader arrives looking over the lawn at the gate, and can walk straight to the signpost',async()=>{
  const h=await island(),L=h.r.land;assert.match(read('st-helena.js'),/move\(ROOM\.cx,ROOM\.cz-\.7,0\)/);
  for(let z=-.7;z>-20;z-=.1)assert.ok(h.r.allowed(cx,cz+z),z.toFixed(1));const post=L.data.info.signs[0];assert.ok(Math.abs(post[0])<1&&post[1]<-18&&post[1]>-25,'the signpost is seen through the gate');assert.equal(new Set(post[2].flatMap(a=>a[1].map(w=>w[0]))).size,14,'every place is one way or another from it');
  assert.equal(h.interactables.filter(o=>o.userData.type==='sthelena-gate').length,2);
  // The chart stands beside the way, and the tortoises are not in it.
  const chart=h.interactables.find(o=>o.userData.type==='sthelena-chart').getWorldPosition(new THREE.Vector3());assert.ok(chart.x-cx>2.2&&chart.z-cz<-10)});
test('Jacob’s Ladder goes from Ladder Hill to the town, and can be gone down',async()=>{
  const h=await island(),[a,b,ya,yb]=h.r.land.data.info.ladder;assert.ok(ya-yb>18);let y=h.r.floorAt(cx+a[0],cz+a[1]);assert.ok(Math.abs(y-ya)<.6);
  for(let i=0;i<=120;i++){const t=i/120,x=cx+a[0]+(b[0]-a[0])*t,z=cz+a[1]+(b[1]-a[1])*t;assert.ok(h.r.allowed(x,z),`step ${i}`);const f=h.r.floorAt(x,z);assert.ok(f<y+.15&&f>y-.6);y=f}assert.ok(Math.abs(y-yb)<1.3);
  const [n,k]=[(b[1]-a[1]),-(b[0]-a[0])].map(v=>v/Math.hypot(b[0]-a[0],b[1]-a[1])),m=[(a[0]+b[0])/2,(a[1]+b[1])/2];for(const s of [-1,1])assert.ok(!h.r.allowed(cx+m[0]+n*s*1.2,cz+m[1]+k*s*1.2),'and has rails')});
test('Jonathan still comes to a reader who stands still, with the island all round',async()=>{
  const h=await island(),jon=h.r.jonathan,x=jon.x-3,z=jon.z+4;h.player.pos.set(x,h.r.lift,z);for(let t=5;t<70;t+=1/30)h.r.update(t);assert.equal(jon.mode,'arrived');assert.ok(h.r.found);assert.ok(h.interactables.some(o=>o.userData.type==='book'&&o.userData.book.id===22475))});
test('light enough for a phone: five hundred houses, and only the near ones drawn in full',async()=>{
  const h=await island({low:true}),L=h.r.land,faces={};let near=null,far=0;assert.ok(L.data.info.houses.length>450);
  for(const [x,z] of [[0,-10],[110,-502]]){h.player.pos.set(cx+x,h.r.floorAt(cx+x,cz+z),cz+z);for(let t=0;t<2;t+=.1)h.r.update(200+x+t);for(const k in faces)delete faces[k];near=0;far=0;h.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('st-helena-land-'))return;const g=o.geometry;faces[o.name]=(faces[o.name]||0)+(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:g.instanceCount<1e9?g.instanceCount:1);if(o.name==='st-helena-land-houses')near+=o.count||1;if(o.name==='st-helena-land-houses-far')far+=o.count});
    const all=Object.values(faces).reduce((a,b)=>a+b);if(process.env.SHOW)console.log(all,near,far,faces);assert.ok(all<330000,`${all} ${JSON.stringify(faces)}`);assert.ok(near<=5*26+6)}
  assert.equal(far,L.data.info.houses.filter(q=>[0,1,2,9,10].includes(q[6])).length);assert.ok(near>20,'in Jamestown they are in full');
  for(const f of ['ground.jpg','sky.jpg','land.bin.gz'])assert.ok(fs.statSync('assets/st-helena/'+f).size<500000,f)});
test('what is said of the places is in Darwin, Las Cases and Slocum, and the maps are credited',async()=>{
  const h=await island(),L=h.r.land,source=read('st-helena-land.js'),text=id=>letters(zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8')),books={944:text(944),6317:text(6317),53967:text(53967)},from=new Function('window',source+';return window.createStHelenaLand.sources')({});
  for(const [k,v] of Object.entries(L.quotes))assert.ok(books[from[k]].includes(letters(v)),`${k}: ${v}`);const said=t=>[...String(t).matchAll(/“([^”]+)”/g)].map(m=>m[1]),ok=t=>Object.values(books).some(b=>b.includes(letters(t)));
  for(const [k,p] of Object.entries(L.places))for(const s of said(p[2]))assert.ok(ok(s),`${k}: ${s}`);for(const o of h.interactables)if(o.userData.type==='st-helena-card2')for(const s of said(o.userData.author))assert.ok(ok(s),s);
  h.r.interact(h.interactables.find(o=>o.userData.type==='sthelena-chart'));assert.match(h.cards.at(-1).text,/OpenStreetMap contributors/);assert.match(h.cards.at(-1).text,/COPERNICUS/);assert.match(h.cards.at(-1).text,/sixth of its size/);
  for(const k of L.names)assert.ok(h.interactables.some(o=>o.userData.place===k),`${k} has something to look at`);
  for(const [k,id] of [['plantation',6317],['castle',944],['briars',53967]]){h.r.interact(h.interactables.find(o=>o.userData.place===k));assert.equal(h.cards.at(-1).id,id,k)}
  assert.match(L.places.ruperts[2],/five thousand/);assert.match(L.places.tomb[2],/9 May 1821/);assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,0)});
test('nothing stands in the way of the roads, and nothing on the grass is in the air',async()=>{
  const h=await island(),L=h.r.land,I=L.data.info;let shut=0,all=0;for(const t of I.tracks)for(const [x,z] of t[2]){if(Math.hypot(x,z)<16)continue;all++;if(!h.r.allowed(cx+x,cz+z))shut++}if(process.env.SHOW)console.log(shut,all);assert.ok(shut<all*.04,`${shut} of ${all}`);
  for(const n of ['cow','wirebird','mill']){const a=h.interactables.filter(o=>o.name==='st-helena-land-'+n);assert.ok(a.length>=5||n==='cow',`${a.length} ${n}`);for(const c of a)assert.ok(Math.abs(c.position.y-L.heightAt(c.position.x,c.position.z))<3.1,n)}});
