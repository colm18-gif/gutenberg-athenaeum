// What is not in the picture is not drawn, and the number of suns never changes (27 December 2026: phones were slow in the
// Grand Hall, at the bottles' shelf and on the islands).
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8'),game=read('game.js');

test('only the island whose bottle is looked at is made ahead, and only after a moment',()=>{
  const window={};vm.runInNewContext(read('ships-in-bottles.js'),{window,Math,performance});
  let looked=null,now=0;const shelf=window.createShipsInBottles({THREE,scene:new THREE.Scene(),MAT:{},interactables:[],canvasTexture:()=>new THREE.Texture(),showNotice(){},focused:()=>looked,now:()=>now});
  const all=['montserrat','pitcairn','tristan'],wanted=()=>all.filter(k=>shelf.wants(k));
  assert.deepEqual(wanted(),[]);looked={type:'bottle',key:'pitcairn'};assert.deepEqual(wanted(),[],'a passing glance builds nothing');
  now=400;assert.deepEqual(wanted(),['pitcairn']);looked={type:'bottle',key:'tristan'};assert.deepEqual(wanted(),[]);now=800;assert.deepEqual(wanted(),['tristan']);looked={type:'bottle-card'};assert.deepEqual(wanted(),[]);
  for(const [file,key] of Object.entries({'montserrat-room':'montserrat','pitcairn-island':'pitcairn','tristan-island':'tristan','st-helena':'st-helena','norfolk-island':'norfolk','faroe-islands':'faroe','galapagos-island':'galapagos','tahiti-island':'tahiti'}))
    {const s=read(file+'.js');assert.ok(s.includes(`bottles.wants?.('${key}')!==false`),file);assert.ok(s.includes(`bottles?.add({key:'${key}'`),file)}
  assert.match(game,/createShipsInBottles\?\.\(\{corridor:longCorridor,focused:\(\)=>focus\?\.userData,/)});

// The library's moon stands in for whichever sun the reader is under.
function sky(){
  const from=game.indexOf('const suns=[],sunAt'),to=game.indexOf('// Conversations keep the visitor',from);assert.ok(from>0&&to>from);
  const scene=new THREE.Scene(),moon=new THREE.DirectionalLight(0xb6d3ef,1.65),player={pos:new THREE.Vector3()};moon.position.set(-8,18,-20);scene.add(moon);
  const box={THREE,scene,moon,player,Math};vm.runInNewContext(game.slice(from,to)+';out={gatherSuns,lendMoon,returnMoon,suns}',box);
  const isle=(x,z,shines)=>{const root=new THREE.Group(),sun=new THREE.DirectionalLight(0xffd2a0,1.3);sun.position.set(x+26,8,z+19);sun.target.position.set(x,0,z);if(shines)sun.userData.shines=shines;root.add(sun,sun.target);scene.add(root);scene.updateMatrixWorld(true);box.out.gatherSuns(scene);return sun};
  const lit=()=>{let n=0;scene.traverseVisible(o=>{if(o.isDirectionalLight)n++});return n};return {...box.out,scene,moon,player,isle,lit}}

test('however many islands are built, one sun lights the library, and the count never changes',()=>{
  const s=sky(),first=s.isle(2600,900);s.isle(2600,1200);
  assert.equal(s.lendMoon(),false);assert.equal(s.lit(),1);
  const before=[s.moon.position.toArray(),s.moon.color.getHex(),s.moon.intensity],up=new THREE.Vector3(.4,.9,.2).normalize();
  const old=before[2]*new THREE.Vector3(...before[0]).normalize().dot(up)+1.3*new THREE.Vector3(26,8,19).normalize().dot(up);
  s.player.pos.set(2600,0,900);assert.equal(s.lendMoon(),true);assert.equal(s.lit(),1);
  assert.ok(Math.abs(s.moon.intensity*s.moon.position.clone().normalize().dot(up)-old)<1e-6,'as bright as the two were on what faces both');
  s.returnMoon();assert.deepEqual([s.moon.position.toArray(),s.moon.color.getHex(),s.moon.intensity],before);
  first.userData.freed=true;assert.equal(s.lendMoon(),false);assert.equal(s.suns.length,1);
  let there=false;const stair=s.isle(340,30,()=>there);s.player.pos.set(340,0,30);assert.equal(s.lendMoon(),false);there=true;assert.equal(s.lendMoon(),true);s.returnMoon();assert.equal(stair.visible,false)});

test('no figure is drawn out of the picture, and its coat is settled as it is drawn',()=>{
  const s=read('residents.js');assert.doesNotMatch(s,/frustumCulled=false/);assert.match(s,/mesh\.onBeforeRender=\(renderer,scene,camera\)=>\{shed\(camera\)\}/)});

test('pieces are merged by where they are, not by where they are measured from',async()=>{
  const window={},scene=new THREE.Scene();let clock=0;vm.runInNewContext(read('static-batching.js'),{window,THREE,Math,Map,Set,WeakMap,Float32Array,Uint16Array,Uint32Array,Object,Array,Number,performance:{now:()=>clock},location:{search:''},URLSearchParams,console});
  const material=new THREE.MeshStandardMaterial();for(const x of [0,3,2600,2603]){const g=new THREE.BoxGeometry(1,1,1);g.translate(x,0,0);scene.add(new THREE.Mesh(g,material))}
  const make=Object.values(window).find(v=>typeof v==='function'),b=make({THREE,scene,interactables:[],exclusions:()=>[]});scene.updateMatrixWorld(true);
  for(let i=0;i<200;i++){clock+=500;b.update(.5)}
  const merged=[];scene.traverse(o=>{if(o.name==='static-batch')merged.push(o.geometry.boundingSphere.radius)});assert.equal(merged.length,2);assert.ok(merged.every(r=>r<10),`${merged}`)});
