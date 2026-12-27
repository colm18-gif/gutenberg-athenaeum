// What the Moon is made of (moon-outpost.js), built with the library's own three.js: the ground a reader walks on is the ground
// that is drawn, everything there can be reached, and the projectile keeps clear of the slide.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k in t?t[k]:(t[k]=any()),apply:()=>any()});
const context={window:{},Math,Object,Array,Number,Map,Set,console};vm.createContext(context);for(const f of ['island-camp.js','moon-outpost.js'])vm.runInContext(fs.readFileSync(f,'utf8'),context);
let drawn=0;const canvasTexture=draw=>{const seen=[];draw(new Proxy({},{get:(t,k)=>k in t?t[k]:/Gradient/.test(k)?()=>({addColorStop(at,colour){assert.ok(at>=0&&at<=1);assert.match(colour,/^(#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})|rgba?\([\d., ]+\))$/)}}):(...a)=>{for(const v of a)if(typeof v==='number')assert.ok(Number.isFinite(v),k);seen.push(k)}}),256,256);drawn++;return new THREE.Texture()};
const PLINTHS=Array.from({length:11},(_,i)=>[-4.5+i%4*3,-3.8-Math.floor(i/4)*2.8]),SIGN=[0,2.6,-10.6,4.9,.7];
const moon=context.window.createMoonOutpost({THREE,canvasTexture,at:[340,30],plinths:PLINTHS,sign:SIGN}),pieces=(()=>{let n=1;while(moon.next())n++;return n})(),find=n=>moon.group.children.find(o=>o.name===n);moon.group.updateMatrixWorld(true);
const tris=g=>(g.index?.count||g.attributes.position.count)/3;

test('it is all there, sound, light enough for a phone, and adds no lamp',()=>{
  for(const n of ['moon-floor','moon-crater','moon-stones','moon-ribs','moon-glass','moon-lantern','moon-furniture','moon-telescope','moon-earth','moon-shadows'])assert.ok(find(n),n);
  let total=0,meshes=0;moon.group.traverse(o=>{assert.ok(!o.isLight);if(!o.geometry)return;meshes++;total+=tris(o.geometry);for(const a of ['position','normal','color'])if(o.geometry.attributes[a])assert.ok(o.geometry.attributes[a].array.every(Number.isFinite),o.name+' '+a)});
  assert.ok(pieces>=30,'and made a piece at a time');assert.ok(meshes<=14,`${meshes} meshes`);assert.ok(total<125000,`${total} triangles`)});
test('the reader’s floor is the ground that is drawn',()=>{
  const floor=find('moon-floor');floor.material.side=THREE.DoubleSide;const ray=new THREE.Raycaster();for(let i=0;i<60;i++){const a=i*2.4,r=1+i*.26,x=Math.cos(a)*r,z=Math.sin(a)*r;ray.set(new THREE.Vector3(340+x,5,30+z),new THREE.Vector3(0,-1,0));const hit=ray.intersectObject(floor)[0];assert.ok(Math.abs(hit.point.y-moon.heightAt(x,z))<.05,`${x}, ${z}: ${hit.point.y}`)}
  let deep=0;for(const [x,z] of context.window.createMoonOutpost.HOLLOWS)deep=Math.min(deep,moon.heightAt(x,z));assert.ok(deep<-.4&&deep>-1);
  for(const [x,z] of [...PLINTHS,[0,6],[0,10],[0,4.6]])assert.ok(Math.abs(moon.heightAt(x,z))<.06,'the outpost and the landing place are level')});
test('from where the rocket sets a reader down, the door, every book, the telescope and every hollow can be walked to',()=>{
  const step=.2,key=(i,j)=>i+','+j,seen=new Set([key(0,30)]),queue=[[0,30]];assert.ok(moon.clear(0,6));
  while(queue.length){const [i,j]=queue.pop();for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){const n=[i+a,j+b],x=n[0]*step,z=n[1]*step;if(seen.has(key(...n))||Math.hypot(x,z)>=17||!moon.clear(x,z))continue;seen.add(key(...n));queue.push(n)}}
  const near=(x,z)=>{let best=9;for(const k of seen){const [i,j]=k.split(',').map(Number);best=Math.min(best,Math.hypot(i*step-x,j*step-z))}return best};
  for(const [x,z] of PLINTHS)assert.ok(near(x,z+1)<.25,`in front of the book at ${x}, ${z}`);
  assert.ok(near(-5.6,.4)<1.1);assert.ok(near(0,8.4)<.3,'the ladder');for(const [x,z,r] of context.window.createMoonOutpost.HOLLOWS)assert.ok(near(x,z)<Math.max(.3,r*.6),`the hollow at ${x}, ${z}`);
  assert.ok(!moon.clear(9.4,-4),'nobody walks through the glass');assert.ok(!moon.clear(0,10),'nor the rocket')});
test('each book rests on the board of its lectern, and the sign hangs inside the glass',()=>{
  const wood=find('moon-furniture'),ray=new THREE.Raycaster();for(const [x,z] of PLINTHS){const n=new THREE.Vector3(0,Math.sin(.35),Math.cos(.35)),middle=new THREE.Vector3(340+x,1.2,30+z);ray.set(middle,n.clone().negate());const hit=ray.intersectObject(wood)[0];assert.ok(hit&&hit.distance>.05&&hit.distance<.12,`${hit?.distance}`)}
  const {z:c,r,h}=context.window.createMoonOutpost.DOME;for(const s of [-1,1])assert.ok(((s*(SIGN[3]/2+.2))/r)**2+((SIGN[2]-c)/r)**2+((SIGN[1]+.6)/h)**2<1)});
test('the Earth turns under a shadow that keeps to the sun',()=>{
  const earth=find('moon-earth');earth.updateMatrixWorld(true);const N=earth.geometry.attributes.normal,C=earth.geometry.attributes.color,sun=new THREE.Vector3(...moon.sun);let day=0,night=0;
  for(let i=0;i<N.count;i++){const s=new THREE.Vector3().fromBufferAttribute(N,i).applyQuaternion(earth.quaternion).dot(sun);if(s>.8){day++;assert.ok(C.getY(i)>.8)}if(s<-.15){night++;assert.ok(C.getY(i)<.05)}}assert.ok(day>50&&night>50);
  const was=earth.material.map.offset.x;moon.update(100);assert.notEqual(earth.material.map.offset.x,was)});
test('the projectile stands on its feet, keeps within 1.35 m of its middle, and shows its outside',()=>{
  const parts=context.window.createLunarProjectile({THREE,canvasTexture}),g=new THREE.Group();g.add(...parts,parts.rivets);g.updateMatrixWorld(true);let low=9,far=0,high=0,total=0;
  for(const m of parts){const p=m.geometry.attributes.position;total+=tris(m.geometry);for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).add(m.position);low=Math.min(low,v.y);high=Math.max(high,v.y);far=Math.max(far,Math.hypot(v.x,v.z))}}
  assert.ok(low>=0&&low<.06,`${low}`);assert.ok(far<=1.35,`${far}`);assert.ok(high>5&&high<5.45);assert.ok(total<14000,`${total}`);
  const ray=new THREE.Raycaster(new THREE.Vector3(4,1.9,.3),new THREE.Vector3(-1,0,0));assert.ok(ray.intersectObject(parts[0])[0].point.x>0,'the near side is the one drawn')});
test('nothing here is hidden from a library without it: it is loaded before the stair is built',()=>{
  const html=fs.readFileSync('index.html','utf8');assert.ok(html.indexOf("startupScript('island-camp.js')")<html.indexOf("startupScript('moon-outpost.js')"));assert.ok(html.indexOf("startupScript('moon-outpost.js')")<html.indexOf("startupScript('game.js')"));assert.ok(drawn>=6)});
