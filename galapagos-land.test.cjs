// Floreana round Post Office Bay (galapagos-land.js, galapagos-island.js), built with the library's own three.js from the ground that is
// really shipped: every place on the signposts can be walked to from the shelter, nothing in it is broken, and what is said is so.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),letters=s=>s.toLowerCase().replace(/[^a-z]/g,'');
const LAND=zlib.gunzipSync(fs.readFileSync('assets/galapagos/land.bin.gz')),buffer=()=>LAND.buffer.slice(LAND.byteOffset,LAND.byteOffset+LAND.length);
async function island({fail=false,land=true,low=false}={}){
  const context={window:{},Math,Object,Array,Number,String,Set,Date,Map,Float32Array,Float64Array,Int16Array,Uint16Array,Uint8Array,DataView,TextDecoder,JSON,Promise,console:{warn(){},log(){}}};vm.createContext(context);
  for(const f of ['island-camp.js',...land?['island-land.js','norfolk-land.js','st-helena-land.js','galapagos-land.js']:[],'galapagos-island.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene(),player={pos:new THREE.Vector3(),radius:.42},interactables=[],notices=[],cards=[],figures=[],store=new Map(),m=()=>new THREE.MeshStandardMaterial();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,.013);
  const three=new Proxy(THREE,{get:(t,k)=>k==='TextureLoader'?class{load(){}}:t[k]});
  const r=context.window.createGalapagosIsland({THREE:three,scene,MAT:{darkWood:m()},player,interactables,canvasTexture:()=>new THREE.Texture(),showNotice:t=>notices.push(t),openCard:c=>cards.push(c),low:()=>low,figure:(kind,group,about)=>{const f={kind,group,about,tick(){},dispose(){f.gone=true}};figures.push(f);return f},move:(x,z,yaw)=>{player.pos.set(x,0,z);player.yaw=yaw},bookMaterial:m,findBook:id=>({id,title:'Book '+id}),
    storage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},loadLand:async()=>{if(fail)throw Error('no line');return buffer()},arrivals:{beagle:[1,2,3],whalers:[4],encantadas:[15859]},registerSeat(){}});
  r.enter();await new Promise(f=>setTimeout(f,5));for(let t=.1;t<4.5;t+=.1)r.update(t);scene.updateMatrixWorld(true);return {r,scene,player,interactables,notices,cards,figures,store}}
const cx=9000,cz=-18000;

test('the island comes round the shelter, and the painted view is put away',async()=>{
  const h=await island();assert.ok(h.r.landed);let outside=null,lights=0;const names=new Set();h.scene.traverse(o=>{names.add(o.name);if(o.name==='galapagos-outside')outside=o;if(o.isLight)lights++;if(o.isMesh&&!o.isInstancedMesh)assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),o.name);if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),o.name)});
  assert.equal(outside.visible,false);for(const n of ['galapagos-gate','galapagos-chart-board',...['cannery','tube','cave','lookout','flamingos','lagoon','nests','crown','stumps','spring','garden','bananas','bell','flag','boat','whaler','iguana-rock','frigatebirds'].map(n=>'galapagos-land-'+n)])assert.ok(names.has(n),n);assert.equal(lights,2,'no light but the sun and the lantern');
  assert.equal(h.r.floorAt(cx,cz),h.r.lift);assert.equal(h.r.land.data.info.square,h.r.lift,'the shelter stands where the ground was laid for it');assert.ok(h.r.sight(cx,cz)>2500);
  h.player.pos.set(0,0,0);h.r.update(90);assert.ok(!h.r.built&&!h.r.landed);assert.equal(h.scene.children.length,0);assert.ok(!h.interactables.length,'all given back');assert.ok(h.figures.every(f=>f.gone),'the animals too');
  h.r.enter();h.r.update(90.1);for(let t=90.2;t<95;t+=.1)h.r.update(t);assert.ok(h.r.landed,'and it comes again')});
test('without its ground the shelter is still there, with its painted view and nowhere further to go',async()=>{
  for(const o of [{fail:true},{land:false}]){const h=await island(o);assert.ok(h.r.built&&!h.r.landed);assert.ok(h.r.allowed(cx,cz+1)&&h.r.allowed(cx,cz+6));assert.ok(!h.r.allowed(cx,cz-6)&&!h.r.allowed(cx-30,cz+8));assert.equal(h.r.sight(cx,cz),0);let v=null;h.scene.traverse(q=>{if(q.name==='galapagos-outside')v=q});assert.ok(v.visible);assert.ok(!h.interactables.some(o=>o.userData.type==='galapagos-gate'),'no gate to a painting')}});
test('every place can be walked to from the shelter, at a slope a reader can take, and is told once',async()=>{
  const h=await island(),L=h.r.land,step=.5,key=(i,j)=>(i+4000)*8192+j+4000,seen=new Set([key(1,3)]),queue=[[1,3]];
  while(queue.length){const [i,j]=queue.pop(),y=h.r.floorAt(cx+i*step,cz+j*step);for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const p=i+a,q=j+b,k=key(p,q);if(seen.has(k)||!h.r.allowed(cx+p*step,cz+q*step))continue;if(Math.abs(h.r.floorAt(cx+p*step,cz+q*step)-y)>1.3)continue;seen.add(k);queue.push([p,q])}}
  assert.ok(seen.size*step*step>600000,`${seen.size*step*step} square metres`);
  for(const k of L.names){const [x,z]=L.data.info.spots[k];let near=false;for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++)if(seen.has(key(Math.round(x/step)+i,Math.round(z/step)+j)))near=true;assert.ok(near,k);assert.ok(h.r.allowed(cx+x,cz+z),`${k} can be stood on`)}
  for(const [i,k] of L.names.entries()){const [x,z]=L.data.info.spots[k];h.player.pos.set(cx+x,0,cz+z);h.r.update(5+i);assert.ok(h.notices.at(-1).includes(L.places[k][1]),k);assert.equal(L.found.length,i+1)}
  assert.match(h.notices.at(-1),/every place/);assert.equal(JSON.parse(h.store.get('athenaeum-galapagos-places')).length,15);
  for(const k of L.names)assert.ok(L.data.info.signs.some(s=>s[2].some(a=>a[1].some(w=>w[0]===k))),`${k} is on a signpost`);
  // The shelter's walls cannot be walked through, from within or from behind.
  for(const [x,z] of [[-4,0],[4,0],[0,-2],[0,-2.3],[-4.3,0],[-6.6-.55,7.3-1.3]])assert.ok(!h.r.allowed(cx+x,cz+z),`${x}, ${z}`)});
test('the way out is plain: the reader arrives looking at the gate, and can walk straight through it to the signpost',async()=>{
  const h=await island();h.r.enter();const L=h.r.land,g=h.r.gate,x0=h.player.pos.x-cx,z0=h.player.pos.z-cz,yaw=h.player.yaw,to=[g.x-x0,g.z-z0],d=Math.hypot(...to);
  assert.ok((-Math.sin(yaw)*to[0]-Math.cos(yaw)*to[1])/d>Math.cos(.12),'the gate is before them');const off=Math.abs(to[0]*Math.cos(g.yaw)-to[1]*Math.sin(g.yaw));assert.ok(off<d*.75,'and is seen from the front');
  for(let t=0;t<=1;t+=.02)assert.ok(h.r.allowed(cx+x0+to[0]*t,cz+z0+to[1]*t),`${t}`);const post=L.data.info.signs[0];assert.ok(Math.hypot(post[0]-g.x,post[1]-g.z)<6);
  const s=Math.sin(g.yaw),c=Math.cos(g.yaw);for(let t=0;t<2.5;t+=.1)assert.ok(h.r.allowed(cx+g.x+s*t,cz+g.z+c*t)||h.r.allowed(cx+g.x-s*t,cz+g.z-c*t),'on through it');
  assert.equal(new Set(post[2].flatMap(a=>a[1].map(w=>w[0]))).size,15,'every place is one way or another from it');
  const signs=h.interactables.filter(o=>o.userData.type==='galapagos-gate');assert.equal(signs.length,2);h.scene.updateMatrixWorld(true);const out=signs.find(o=>/rest of the island/.test(o.userData.title)),n=new THREE.Vector3(0,0,1).transformDirection(out.matrixWorld);assert.ok(n.x*-to[0]+n.z*-to[1]>0,'the board to the island faces the shelter');
  assert.ok(h.interactables.some(o=>o.userData.type==='galapagos-chart'))});
test('the barrel still gives up its book, and the shelter is not drawn from the hills, but is there again on coming back',async()=>{
  const h=await island(),L=h.r.land,find=n=>{let f=null;h.scene.traverse(o=>{if(o.name===n)f=o});return f};h.r.interact(h.interactables.find(o=>o.userData.type==='galapagos-barrel'));assert.ok(h.r.found);
  const shown=o=>{for(;o;o=o.parent)if(!o.visible)return false;return true},shelter=find('galapagos-shelter');assert.ok(shown(shelter));const [x,z]=L.data.info.spots.pajas;h.player.pos.set(cx+x,0,cz+z);h.r.update(9);assert.ok(!shown(shelter));let sun=0;h.scene.traverse(o=>{if(o.isDirectionalLight&&shown(o))sun++});assert.equal(sun,1,'the sun stays');
  h.player.pos.set(cx,0,cz+1);h.r.update(9.1);assert.ok(shown(shelter));assert.ok(!shown(find('galapagos-outside')),'and not the painting');assert.ok(h.r.books.filter(b=>b.userData.shelf==='secret').every(shown))});
test('light enough for a phone, and the animals stand on the ground, on land, out of the way',async()=>{
  const h=await island({low:true}),L=h.r.land,faces={};
  for(const [x,z] of [[0,4],[64,-1080],[592,-520]]){h.player.pos.set(cx+x,h.r.floorAt(cx+x,cz+z),cz+z);for(let t=0;t<2;t+=.1)h.r.update(200+x+t);for(const k in faces)delete faces[k];h.scene.traverse(o=>{if(!o.isMesh||!o.name.startsWith('galapagos-land-'))return;const g=o.geometry;faces[o.name]=(faces[o.name]||0)+(g.index?g.index.count:g.attributes.position.count)/3*(o.isInstancedMesh?o.count:g.instanceCount<1e9?g.instanceCount:1)});
    const all=Object.values(faces).reduce((a,b)=>a+b);if(process.env.SHOW)console.log(all,faces);assert.ok(all<300000,`${all} ${JSON.stringify(faces)}`)}
  for(const f of ['ground.jpg','sky.jpg','land.bin.gz'])assert.ok(fs.statSync('assets/galapagos/'+f).size<500000,f);
  const full=await island(),kinds=full.figures.map(f=>f.kind);for(const k of ['tortoise','sealion','iguanas','flock'])assert.ok(kinds.includes(k),k);assert.ok(h.figures.length<full.figures.length,'fewer on a phone');
  for(const o of full.interactables)if(['tortoise','sealion','boat','cow'].some(n=>o.name==='galapagos-land-'+n)){assert.ok(Math.abs(o.position.y-L.heightAt(o.position.x,o.position.z))<1.2,o.name);assert.ok(L.heightAt(o.position.x,o.position.z)>.02,`${o.name} is on land`)}
  const ship=full.interactables.find(o=>o.name==='galapagos-land-whaler');assert.ok(L.heightAt(ship.position.x,ship.position.z)<-.3,'the ship is afloat');assert.ok(Math.hypot(ship.position.x,ship.position.z-9.5)<ship.userData.reach,'and near enough to be read from the beach')});
test('what is said of the places is in the books, and the maps are credited',async()=>{
  const h=await island(),L=h.r.land,source=read('galapagos-land.js'),text=id=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))},book={79486:text(79486),944:text(944),15859:text(15859)},from=Object.fromEntries([...source.match(/SOURCES=\{([^}]+)\}/)[1].matchAll(/(\w+):(FITZROY|DARWIN|MELVILLE)/g)].map(m=>[m[1],{FITZROY:79486,DARWIN:944,MELVILLE:15859}[m[2]]]));
  for(const [k,v] of Object.entries(L.quotes))assert.ok(book[from[k]]?.includes(letters(v)),`${k}: ${v}`);const said=t=>[...String(t).matchAll(/“([^”]+)”/g)].map(m=>letters(m[1])),mine=Object.values(L.quotes).map(letters);
  for(const [k,p] of Object.entries(L.places))for(const s of said(p[2]))assert.ok(mine.includes(s),`${k}: ${s}`);for(const o of h.interactables)if(o.userData.type==='galapagos-card2')for(const s of said(o.userData.author))assert.ok(mine.includes(s),s);
  h.r.interact(h.interactables.find(o=>o.userData.type==='galapagos-chart'));const t=h.cards.at(-1).text;assert.match(t,/OpenStreetMap contributors/);assert.match(t,/COPERNICUS/);assert.match(t,/ninth of its size/);assert.match(t,/drawn larger/);assert.match(t,/library’s own/);
  for(const k of L.names)assert.ok(h.interactables.some(o=>o.userData.place===k),`${k} has something to look at`);h.r.interact(h.interactables.find(o=>o.userData.place==='village'));assert.equal(h.cards.at(-1).id,15859);h.r.interact(h.interactables.find(o=>o.userData.place==='asilo'));assert.equal(h.cards.at(-1).id,79486);
  assert.match(L.places.baroness[2],/nobody has ever found out/);assert.match(L.places.cormorant[2],/one comes here by boat/);assert.doesNotMatch(read('galapagos-island.js'),/black beach|facing south/i);assert.equal((source.match(/new THREE\.(Point|Directional|Spot)Light/g)||[]).length,0)});
test('nothing stands in the way of the trails',async()=>{
  const h=await island(),I=h.r.land.data.info;let shut=0,all=0;for(const t of I.tracks)for(const [x,z] of t[2]){if(Math.hypot(x,z)<10)continue;all++;if(!h.r.allowed(cx+x,cz+z))shut++}if(process.env.SHOW)console.log(shut,all);assert.ok(shut<all*.04,`${shut} of ${all}`)});
