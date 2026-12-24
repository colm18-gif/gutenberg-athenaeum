// The grand staircase (24 December 2026): the gallery stair's sweep, balustrade, runner, lamps and bookcases.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib'),vm=require('node:vm');
const source=fs.readFileSync('grand-staircase.js','utf8'),game=fs.readFileSync('game.js','utf8');
const box={window:{},Math,Map,URLSearchParams,setTimeout:()=>0,Float32Array,console};box.window.window=box.window;vm.createContext(box);
vm.runInContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),Object.assign(box,{self:box,globalThis:box}));vm.runInContext(source,box);
const S=box.window.ATHENAEUM_GRAND_STAIR,THREE=box.THREE,R=.35;
const base=(x,z)=>x>12&&x<18&&z>=6&&z<16?(z-6)*.5:x>11&&x<19&&z>=16?5:0,floor=(x,z)=>x>9.5&&x<19&&z>=6&&z<16?S.sweepFloor(x,z)??base(x,z):base(x,z);
const solid=(x,z)=>S.BLOCKS.some(([cx,cz,w,d])=>Math.abs(x-cx)<w/2+R&&Math.abs(z-cz)<d/2+R);
const text=id=>{const p=[`texts/pg${id}.txt`,`texts/bundled-gzip/pg${id}.txt.gz`].find(f=>fs.existsSync(f));assert.ok(p,`a bundled text for ${id}`);const b=fs.readFileSync(p);return (p.endsWith('.gz')?zlib.gunzipSync(b):b).toString('utf8')};
const plain=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();

test('every quotation is in its book',()=>{
  const texts=new Map(),has=(id,q)=>{if(!texts.has(id))texts.set(id,plain(text(id)));assert.ok(texts.get(id).includes(plain(q)),`${id}: ${q}`)};
  assert.equal(new Set(S.LINES.map(l=>l[0])).size,12);for(const [id,q] of S.LINES)has(id,q);has(S.HOLMES.id,S.HOLMES.first);has(S.HOLMES.id,S.HOLMES.then);
});
test('there are thirteen steps, as the book says',()=>{
  assert.equal(S.STEPS+1,13);assert.ok(Math.abs(S.RISE*13-5.19)<1e-9);assert.match(source,/title:'Thirteen'/);
});
test('a reader walks up from the front and round the sweep without a jolt, and not through its side',()=>{
  const walk=points=>{let last=null;for(let i=1;i<points.length;i++){const [a,b]=points[i-1],[c,d]=points[i],n=Math.ceil(Math.hypot(c-a,d-b)/.05);for(let k=0;k<=n;k++){const x=a+(c-a)*k/n,z=b+(d-b)*k/n,y=floor(x,z);assert.ok(!solid(x,z),`open at ${x.toFixed(2)}, ${z.toFixed(2)}`);if(last!==null)assert.ok(Math.abs(y-last)<.1,`no jolt at ${x.toFixed(2)}, ${z.toFixed(2)}`);last=y}}return last};
  assert.equal(walk([[15,2],[15,17]]),5);assert.equal(walk([[9.7,9],[10.6,7.6],[13,7.7],[15,10],[15,17]]),5);assert.equal(walk([[17.6,4],[17.6,17]]),5);
  for(let z=9.7;z<15.9;z+=.2)assert.ok(solid(11.9,z),`the side is solid at ${z.toFixed(1)}`);
  assert.equal(floor(10.8,12),0,'the floor before the books is the hall’s');
});
test('the sweep is clear of the armchair and the wing’s door, and the books stay under the stair',()=>{
  for(let x=9.4;x<=11.3;x+=.1)for(let z=4.2;z<=6.2;z+=.1)assert.ok(floor(x,z)<.12,'level under the chair, or as good as');
  for(let x=12;x<19;x+=.5)assert.equal(floor(x,4.5),0);
  S.BAYS.forEach(b=>{const top=.46+.92*b.rows,i=Math.floor((b.a-S.Z0)/S.GOING);assert.ok(top<S.treadY(i)-.07,`bay ${b.rows} fits under its tread`)});
});
test('it builds with one mesh a material and no lights; the drawer opens only for a reader who has been up',()=>{
  const store=new Map(),storage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},mat=()=>new THREE.MeshStandardMaterial(),scene=new THREE.Scene(),interactables=[],notices=[],cards=[],player={pos:new THREE.Vector3(9,0,12)};
  const stair=box.window.createGrandStaircase({THREE,scene,MAT:{wood:mat(),wood2:mat(),darkWood:mat(),brass:mat()},interactables,collider(){},canvasTexture:()=>new THREE.Texture(),showNotice:n=>notices.push(n),findBook:id=>({id,title:'Book '+id}),
    bookMaterial:mat,shelvedBookGeometry:new THREE.BoxGeometry(1.25,1.65,.22),settleBook(){},fillGaps(){},openCard:c=>cards.push(c),openBook(){},player,wallMaterial:mat(),storage});
  let meshes=0,lights=0;scene.traverse(o=>{if(o.isLight)lights++;if(o.isMesh)meshes++;if(o.geometry?.attributes?.position)for(const v of o.geometry.attributes.position.array)assert.ok(Number.isFinite(v))});
  assert.equal(lights,0);assert.ok(meshes<50,`${meshes} meshes`);assert.equal(stair.shelved.length,12);
  stair.interact(stair.thin);assert.equal(cards.length,0);assert.match(notices[0],/You see, but you do not observe/);assert.equal(stair.found,false);
  player.pos.set(15,5,17);stair.update(0,.1);assert.equal(stair.climbed,true);
  stair.interact(stair.thin);assert.equal(cards[0].title,'Thirteen');for(let i=0;i<30;i++)stair.update(i*.1,.1);assert.ok(stair.drawer.position.x<-.45);assert.ok(interactables.includes(stair.prize));assert.equal(store.get('athenaeum-stair-counted'),'1');
  /* the book lies inside the drawer */scene.updateMatrixWorld(true);const at=new THREE.Box3().setFromObject(stair.prize),x=stair.drawer.position.x;assert.ok(at.min.x>11.66+x&&at.max.x<12.14+x&&at.min.z>11.27&&at.max.z<12.55);
});
test('the hall hands it over in the right order, and leaves its books on their shelves',()=>{
  assert.ok(game.indexOf('window.createGrandStaircase?.(')<game.indexOf('const publicFinish=('),'built before the hall’s woods are handed out');
  assert.match(game,/!grandStaircase\?\.shelved\.includes\(o\)/);
});
