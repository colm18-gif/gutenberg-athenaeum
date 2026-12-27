// The whole of Pitcairn (pitcairn-land.js, pitcairn-island.js), built with the library's own three.js from the ground that is really
// shipped: every place on the signposts can be walked to from the square, nothing in it is broken, and what is said is so.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/pitcairn/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
async function island({fail=false,land=true,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js',...land?['island-land.js','pitcairn-land.js']:[],'pitcairn-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],notices=[],cards=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,.013);
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(){}}:t[k]});
  const r=context.window.createPitcairnIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,move:(x,z)=>player.pos.set(x,0,z),bookMaterial:m,findBook:id=>({id,title:'Book '+id}),tone(){},
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:async()=>{if(fail)throw Error('no line');return buffer()},arrivals:{island:[1,2],bounty:[3,4,5],seas:[6,7],bell:[8]},registerSeat(){}});
  r.enter();await new Promise(f=>setTimeout(f,5));for(let t=.1;t<3.5;t+=.1)r.update(t);scene.updateMatrixWorld(true);return {r,scene,player,interactables,notices,cards,store}}
const {cx,cz}={cx:9000,cz:-3000};

test('the island comes round the square, and the painted view is put away',async()=>{
  const h=await island();assert.ok(h.r.landed);let outside=null,lights=0;h.scene.traverse(o=>{if(o.name==='pitcairn-outside')outside=o;if(o.isLight)lights++;if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  assert.equal(outside.visible,false);assert.equal(lights,1,'no light but the square’s sun');
  assert.equal(h.r.floorAt(cx,cz),h.r.lift);assert.equal(h.r.land.data.info.square,h.r.lift,'the square stands where the survey puts it');assert.ok(h.r.sight(cx,cz)>1300);
  h.player.pos.set(0,0,0);h.r.update(90);assert.ok(!h.r.built&&!h.r.landed);assert.equal(h.scene.children.length,0);assert.ok(!h.interactables.length,'all given back');
  h.r.enter();h.r.update(90.1);for(let t=90.2;t<94;t+=.1)h.r.update(t);assert.ok(h.r.landed,'and it comes again')});
test('without its ground the square is still there to be walked, with its painted view',async()=>{
  for(const o of [{fail:true},{land:false}]){const h=await island(o);assert.ok(h.r.built&&!h.r.landed);assert.ok(h.r.allowed(cx,cz+1.6));assert.ok(!h.r.allowed(cx+30,cz));assert.equal(h.r.sight(cx,cz),0);let v=null;h.scene.traverse(q=>{if(q.name==='pitcairn-outside')v=q});assert.ok(v.visible)}});
test('every place can be walked to from the square, at a slope a reader can take, and is told once',async()=>{
  const h=await island(),L=h.r.land,step=.5,key=(i,j)=>i*4096+j,seen=new Set([key(0,3)]),queue=[[0,3]];
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q);if(seen.has(k)||!h.r.allowed(cx+p*step,cz+q*step))continue;if(Math.abs(h.r.floorAt(cx+p*step,cz+q*step)-h.r.floorAt(cx+i*step,cz+j*step))>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>120000,`${seen.size*step*step} square metres`);
  for(const k of L.names){const [x,z]=L.data.info.spots[k];let near=false;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))near=true;assert.ok(near,k)}
  for(const [i,k] of L.names.entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(cx+x,0,cz+z);h.r.update(5+i);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+1)}
  assert.match(h.notices.at(-1),/every place/);assert.equal(JSON.parse(h.store.get('athenaeum-pitcairn-places')).length,11);
  for(const k of L.names){assert.ok(L.data.info.signs.some(s=>s[2].some(a=>a[1].some(w=>w[0]===k))),`${k} is on a signpost`)}
  assert.ok(h.r.floorAt(cx-126,cz-36)>.5)});
test('the way out is plain: from the hall the reader looks through a gate at the road, and can walk straight to its signpost',async()=>{
  const h=await island(),L=h.r.land,[px,pz]=[h.player.pos.x-cx,h.player.pos.z-cz];assert.equal(px,0);assert.ok(pz<-.9,'in the hall');assert.match(read('pitcairn-island.js'),/move\(SQ\.cx,SQ\.cz-1\.3,Math\.PI\)/);
  for(let z=pz;z<22;z+=.1)for(const x of [-.6,0,.6])assert.ok(h.r.allowed(cx+x,cz+z),`${x}, ${z.toFixed(1)}`);assert.ok(!h.r.allowed(cx+3,cz+6.2)&&!h.r.allowed(cx-3,cz+6.2),'the wall either side');
  // The road goes by outside, both ways, without a break.
  for(const [n,to] of [['Bounty Bay',-24],['the west',21]]){let seen=new Set(['0,19']),q=[[0,19]],ok=false;while(q.length){const [i,j]=q.pop();if(Math.abs(i/2-to)<.6){ok=true;break}for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const k=(i+a)+','+(j+b);if(!seen.has(k)&&(j+b)/2>-1&&(j+b)/2<12&&h.r.allowed(cx+(i+a)/2,cz+(j+b)/2)){seen.add(k);q.push([i+a,j+b])}}}assert.ok(ok,n)}
  const post=L.data.info.signs[0];assert.ok(Math.hypot(post[0],post[1]-9.6)<4);assert.equal(new Set(post[2].flatMap(a=>a[1].map(w=>w[0]))).size,11,'every place is one way or another from it');
  assert.equal(h.interactables.filter(o=>o.userData.type==='pitcairn-gate').length,2);let gap=null;h.scene.traverse(o=>{if(o.name==='pitcairn-wall-gap')gap=o});assert.equal(gap.parent.visible,false,'the stones are out of it');
  const f=await island({fail:true});assert.ok(!f.r.allowed(cx,cz+6.2));assert.ok(!f.interactables.some(o=>o.userData.type==='pitcairn-gate'),'no gate to a painting')});
test('the ground underfoot is the ground that is drawn',async()=>{
  const h=await island();let small=null,wide=[];h.player.pos.set(cx+60,0,cz-80);h.r.update(9);h.scene.traverse(o=>{if(o.name==='pitcairn-land-underfoot')small=o;if(o.name==='pitcairn-land-ground')wide.push(o)});
  const p=small.geometry.attributes.position;for(let i=0;i<p.count;i+=7)assert.ok(Math.abs(p.getY(i)-h.r.land.heightAt(p.getX(i)+small.position.x,p.getZ(i)+small.position.z))<.02);
  const holes=()=>wide.reduce((n,o)=>{const a=o.geometry.index.array;for(let i=0;i<a.length;i+=6)if(a[i]===a[i+1]&&a[i]===a[i+5])n++;return n},0);assert.equal(holes(),16,'sixteen wide squares folded away');h.player.pos.x+=40;h.r.update(9.1);assert.equal(holes(),16,'and laid out again behind the reader')});
test('light enough for a phone: what grows is set out only near the reader',async()=>{
  const h=await island({low:true}),faces={};let calls=0;h.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('pitcairn-land-'))return;calls++;const g=o.geometry;faces[o.name]=(faces[o.name]||0)+(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:g.instanceCount<1e9?g.instanceCount:1)});
  const all=Object.values(faces).reduce((a,b)=>a+b);if(process.env.SHOW)console.log(all,calls,faces);assert.ok(all<240000,`${all} ${JSON.stringify(faces)}`);for(const f of ['ground.jpg','sky.jpg','land.bin.gz'])assert.ok(fs.statSync('assets/pitcairn/'+f).size<400000,f)});
test('what is said of the places is in Rosalind Young’s book, and the maps are credited',async()=>{
  const h=await island(),L=h.r.land,young=letters(zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg69363.txt.gz')).toString('utf8')),source=read('pitcairn-land.js');
  for(const [k,v] of Object.entries(L.quotes))assert.ok(young.includes(letters(v)),`${k}: ${v}`);
  for(const [k,p] of Object.entries(L.places))for(const [,said] of p[2].matchAll(/“([^”]+)”/g))assert.ok(young.includes(letters(said)),`${k}: ${said}`);
  h.r.interact(h.interactables.find(o=>o.userData.type==='pitcairn-chart'));assert.match(h.cards.at(-1).text,/OpenStreetMap contributors/);assert.match(h.cards.at(-1).text,/COPERNICUS/);assert.match(h.cards.at(-1).text,/quarter of its size/);
  for(const k of L.names)assert.ok(h.interactables.some(o=>o.userData.place===k),`${k} has something to look at`);
  h.r.interact(h.interactables.find(o=>o.userData.type==='pitcairn-swing'));assert.ok(L.swinging);assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,0)});
