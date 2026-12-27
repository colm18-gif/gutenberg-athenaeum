// The Moon's own sky and crater (high-staircase.js, moon-outpost.js), built with the library's own three.js and the hall ceiling's real stars: nothing
// that is not on the Moon can be seen from it.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const THREE=require('./vendor/three@0.160.1/build/three.min.js');
const read=f=>fs.readFileSync(f,'utf8');
const MX=340,MZ=30;
function moon(){
  const any=()=>new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>0:k in t?t[k]:(t[k]=any()),apply:()=>any()});
  const context={window:{},Math,Object,Array,Number,Date,Map,Set,console,localStorage:{getItem:()=>'1',setItem(){}},document:{getElementById:()=>null,createElement:()=>any(),body:any()}};vm.createContext(context);for(const f of ['hall-ceiling.js','island-camp.js','moon-outpost.js','high-staircase.js'])vm.runInContext(read(f),context);
  const scene=new THREE.Scene();scene.background=new THREE.Color();scene.fog=new THREE.FogExp2(0,0);const m=()=>new THREE.MeshStandardMaterial(),player={pos:new THREE.Vector3(MX,0,MZ+6),vel:new THREE.Vector3(),yaw:0,pitch:0,radius:.42};
  const canvasTexture=()=>{const t=new THREE.Texture();t.image={getContext:()=>any()};return t};
  const s=context.window.createHighStaircase({THREE,scene,MAT:{wood:m(),wood2:m(),darkWood:m(),brass:m(),green:m()},player,camera:new THREE.PerspectiveCamera(),interactables:[],books:[26,35,4552].map(id=>({id,title:''+id})),coverTexture:()=>new THREE.Texture(),canvasTexture,showNotice(){},sound(){},playSample:()=>true,lastSafePosition:new THREE.Vector3()});
  s.allowed(MX,MZ);s.update(1,.016);scene.updateMatrixWorld(true);
  const find=n=>{let f=null;scene.traverse(o=>{if(o.name===n)f=o});return f};return {s,scene,player,find}}

test('from anywhere a reader can stand on the Moon, the stair and the rocket’s cabin are behind its sky',()=>{
  const h=moon(),dome=h.find('moon-sky-dome'),R=dome.geometry.parameters.radius;assert.ok(h.find('moon-sky').visible);assert.equal(dome.material.transparent,false);assert.equal(dome.material.fog,false);
  assert.ok(R<40-3.1,'nearer than the cabin');assert.ok(R<116-14,'and than the stair');
  const earth=h.find('moon-earth');assert.ok(earth.position.distanceTo(dome.position)+2.15<R,'the Earth is in it');
  const ray=new THREE.Raycaster();for(const [x,z] of [[0,0],[16.9,0],[-16.9,0],[0,16.9],[0,-16.9]])for(const [tx,ty,tz] of [[224,15,31.3],[224,34,31.3],[380,2,30.7],[380,4,30.7]]){const eye=new THREE.Vector3(MX+x,1.72,MZ+z),to=new THREE.Vector3(tx,ty,tz).sub(eye).normalize();ray.set(eye,to);assert.ok(ray.intersectObject(dome).length,`${x},${z} to ${tx}`)}
  assert.match(read('game.js'),/Math\.hypot\(x-340,z-30\)<18\.4\)return (\d+)/);const far=+RegExp.$1;assert.ok(far>=R+17,'and the camera sees as far as the sky')});
test('its stars are the hall ceiling’s, the right way round, with no light of their own',()=>{
  const h=moon(),at=[];let points=0;h.scene.traverse(o=>{if(o.name==='moon-stars'){points++;const p=o.geometry.attributes.position;assert.ok(p.array.every(Number.isFinite));for(let i=0;i<p.count;i++){const v=new THREE.Vector3().fromBufferAttribute(p,i).sub(new THREE.Vector3(MX,0,MZ));assert.ok(v.y>-1&&v.length()<36);at.push(v)}}});
  assert.equal(points,4);assert.ok(at.length>2000);
  const dir=(ra,dec)=>{const a=ra*Math.PI/12,d=dec*Math.PI/180;return new THREE.Vector3(Math.cos(d)*Math.cos(a),Math.sin(d),-Math.cos(d)*Math.sin(a)).multiplyScalar(35)},there=(ra,dec)=>assert.ok(at.some(v=>v.distanceTo(dir(ra,dec))<.01),`${ra}, ${dec}`);
  there(18.616,38.784);there(5.919,7.407);
  // Seen from the ground with north up, right ascension runs to the left: Deneb is left of Vega.
  const vega=dir(18.616,38.784),deneb=dir(20.690,45.280),right=vega.clone().cross(new THREE.Vector3(0,1,0));assert.ok(deneb.dot(right)<0)});
test('the ground goes on into a crater wall, level where they meet, and the reader keeps to the floor',()=>{
  const h=moon(),wall=h.find('moon-crater'),p=wall.geometry.attributes.position;let high=0;for(let i=0;i<p.count;i++){const r=Math.hypot(p.getX(i)-MX,p.getZ(i)-MZ),y=p.getY(i);assert.ok(Number.isFinite(y)&&r>17.9&&r<36);if(r<18)assert.ok(Math.abs(y)<.01);high=Math.max(high,y);assert.ok(y>-.1&&y<6)}assert.ok(high>3);
  const floor=h.find('moon-floor').geometry.attributes.position;let edge=0;for(let i=0;i<floor.count;i++)if(Math.hypot(floor.getX(i)-MX,floor.getZ(i)-MZ)>17.9){edge++;assert.ok(Math.abs(floor.getY(i))<.01)}assert.ok(edge>100);
  assert.ok(wall.geometry.attributes.normal.getY(200)>0,'it faces up');assert.ok(h.s.allowed(MX+16.5,MZ-1));assert.ok(!h.s.allowed(MX+17.5,MZ))});
test('the sky is drawn only from the Moon and through the telescope, and is freed with it',()=>{
  const h=moon(),sky=h.find('moon-sky');h.player.pos.set(236,0,31);h.s.update(2,.016);assert.equal(sky.visible,false);h.s.preview();assert.equal(sky.visible,true);h.s.update(3,.016);assert.equal(sky.visible,false);
  h.player.pos.set(0,0,0);h.s.update(60,.016);assert.equal(h.s.built,false);assert.equal(h.find('moon-sky'),null)});
