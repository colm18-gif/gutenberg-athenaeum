// The librarian's snug, behind the east bookcase in the Librarian's Office (14 December 2026).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),zlib=require('zlib');
const office=fs.readFileSync('librarian-office.js','utf8'),game=fs.readFileSync('game.js','utf8');
test('every word given to Amanda McKittrick Ros is in Irene Iddesleigh',()=>{
  const ctx={window:{}};new Function('window','location',office)(ctx.window,{search:''});
  const text=zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg34181.txt.gz')).toString('utf8').replace(/\s+/g,' ');
  const ros=office.match(/const ROS=\[([^\]]*)\]/)[1].match(/'([^']*)'/g).map(s=>s.slice(1,-1));
  assert.ok(ros.length);for(const line of ros)assert.ok(text.includes(line),line);
});
test('the book is shelved for the snug and the room is wired in',()=>{
  assert.match(fs.readFileSync('data/new-books.js','utf8'),/\[34181,'Irene Iddesleigh','Amanda McKittrick Ros','Novel','office-snug'/);
  assert.match(fs.readFileSync('scripts/new-books.mjs','utf8'),/'office-snug'/);
  assert.match(office,/IRENE=34181/);assert.match(office,/athenaeum-office-snug/);assert.match(office,/athenaeum-office-irene/);
  assert.match(game,/librarianOffice\.inSnug\(x,z\)\)return 'librarian-snug'/);
  assert.match(game,/\['librarian-snug','The librarian’s snug'\]/);
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/'librarian-snug':\{/);
  assert.match(game,/createLibrarianOffice\(\{[^}]*registerSeat/);
});
class V{constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V(this.x,this.y,this.z)}setScalar(v){return this.set(v,v,v)}}
class O{constructor(){this.children=[];this.visible=true;this.position=new V();this.scale=new V(1,1,1);this.rotation={x:0,y:0,z:0,set(x,y,z){Object.assign(this,{x,y,z})}};this.quaternion={clone:()=>({})};this.userData={}}add(c){this.children.push(c);return this}}
class Mesh extends O{constructor(g,m){super();this.geometry=g;this.material=m}}
const G=class{constructor(){this.attributes={uv:{count:0,getX:()=>0,getY:()=>0,setXY(){}}}}},M=class{constructor(p){Object.assign(this,p)}};
const THREE={Group:O,Mesh,Vector3:V,BoxGeometry:G,CylinderGeometry:G,PlaneGeometry:G,SphereGeometry:G,CircleGeometry:G,MeshStandardMaterial:M,DoubleSide:2,RepeatWrapping:1,AdditiveBlending:2,
  PointLight:class extends O{},InstancedMesh:class extends Mesh{setMatrixAt(){}},Matrix4:class{compose(){return this}},Quaternion:class{setFromEuler(){return this}},Euler:class{set(){return this}}};
test('the bookcase uncovers a doorway a reader can walk through, and nothing else',()=>{
  const win={};new Function('window','location',office)(win,{search:''});
  const canvasTexture=()=>({repeat:new V()}),interactables=[],seats=[];
  const MAT={wood:new M({}),wood2:new M({}),darkWood:new M({}),brass:new M({})};
  const store={},storage={getItem:k=>store[k]??null,setItem:(k,v)=>{store[k]=v}};
  const player={radius:.42},moves=[];
  const o=win.createLibrarianOffice({THREE,scene:new O(),MAT,publicStone:MAT.wood,publicParquet:MAT.wood,player,interactables,books:[{id:34181,title:'Irene Iddesleigh',author:'Amanda McKittrick Ros'}],coverTexture:()=>({}),canvasTexture,showNotice:()=>{},move:(...a)=>moves.push(a),playSample:()=>{},registerSeat:(parts,group,eye,yaw,opts)=>seats.push(opts),storage,search:'',analytics:null});
  globalThis.requestAnimationFrame=globalThis.requestAnimationFrame||(f=>setTimeout(f,0));
  o.build();const {door0,door1,x0,x1,z0,z1}=o.snug,mid=(door0+door1)/2;
  assert.equal(o.snugOpen,false);
  assert.equal(o.allowed(mid,z0+1),false,'the snug is shut until the Minutes are pulled');
  assert.equal(seats.length,1);
  const lever=interactables.find(m=>m.userData.type==='librarian-snug-lever');assert.ok(lever);
  o.interact(lever);assert.equal(o.snugOpen,true);assert.equal(store['athenaeum-office-snug'],'1');
  // A walk from the office, through the doorway, to the middle of the snug, with no step refused.
  for(let z=z0-1.6;z<=z0+.7;z+=.05)assert.ok(o.allowed(mid,z),'blocked at z '+z.toFixed(2));
  assert.ok(o.inSnug(mid,z0+.7));assert.ok(!o.inSnug(mid,z0-1));
  assert.equal(o.allowed(door0-.3,z0+.1),false,'the wall beside the doorway is solid');
  assert.equal(o.allowed(mid,z1+.1),false);
  const jacket=interactables.find(m=>m.userData.type==='librarian-snug-jacket');o.interact(jacket);
  assert.equal(store['athenaeum-office-irene'],'1');
  assert.ok(interactables.some(m=>m.userData.type==='book'&&m.userData.book.id===34181));
  assert.ok(seats[0].bookIds.includes(34181));
});
