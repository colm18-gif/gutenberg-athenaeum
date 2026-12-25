// The nineteen back ways of 25 December 2026 (passages.js): rooms that had no way on but the way in.
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const read=f=>fs.readFileSync(f,'utf8');
const game=read('game.js'),source=read('passages.js'),ambience=read('room-ambience.js');

class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){Object.assign(this,{x,y,z});return this}}
class O{constructor(){this.children=[];this.parent=null;this.position=new V();this.scale=new V().set(1,1,1);this.rotation={x:0,y:0,z:0};this.userData={}}
  add(c){if(c.parent)c.parent.remove(c);c.parent=this;this.children.push(c);return this}remove(c){const i=this.children.indexOf(c);if(i>=0)this.children.splice(i,1);c.parent=null;return this}
  removeFromParent(){if(this.parent)this.parent.remove(this);return this}traverse(fn){fn(this);for(const c of this.children)c.traverse(fn)}}
class Mesh extends O{constructor(g,m){super();this.geometry=g;this.material=m;this.isMesh=true}}
class Instanced extends Mesh{constructor(g,m,n){super(g,m);this.count=n;this.instanceMatrix={}}setMatrixAt(){}dispose(){}}
const G=class{dispose(){}},M=class{constructor(p){Object.assign(this,p)}dispose(){}};
const THREE={Group:O,Mesh,InstancedMesh:Instanced,Vector3:V,Quaternion:class{},Matrix4:class{compose(){return this}},BoxGeometry:G,PlaneGeometry:G,SphereGeometry:G,MeshStandardMaterial:M,RepeatWrapping:1000,
  PointLight:class extends O{constructor(){super();this.isLight=true}}};

const sized=(text,re)=>{const m=text.match(re);assert(m,String(re));return {cx:+m[1],cz:+m[2],w:+m[3],d:+m[4]}};
const N='(-?[\\d.]+)',BOX=`cx:${N},cz:${N},w:${N},d:${N}`;
const FILES={poe:'poe-room',irish:'irish-room',learners:'learners-room',medicine:'medicine-room',austen:'austen-room',burns:'burns-room',within:'within-room',evening:'evening-room',setTexts:'set-texts-room',periodicals:'periodicals-room',
  chance:'chance-room',lostProperty:'book-lift',canada:'canada-room',dickinson:'dickinson-room',scrooge:'scrooge-room',arctic:'arctic-room',waterford:'waterford-room',uncatalogued:'uncatalogued-room',bindery:'bindery-room',
  wisdom:'house-of-wisdom',alchemist:'alchemist-room',dinosaur:'dinosaur-room',food:'food-history-wing',india:'india-room',clio:'clio-gallery',combat:'combat-room',cinema:'cinema-room'};
const PLAN={};
for(const [key,file] of Object.entries(FILES))PLAN[key]=sized(read(file+'.js'),new RegExp(`ROOM=\\{${BOX}`));
for(const key of ['gothic','inquiry','chart','drawing','study','garden','verne','wells','haggard','doyle','contested'])PLAN[key]=sized(game,new RegExp(`\\{key:'${key}',${BOX}\\}`));
for(const key of ['horologist','conservatory','parlour','attic'])PLAN[key]=sized(read('curious-doors.js'),new RegExp(`${key}:\\{key:'${key}',${BOX}`));
PLAN.departures=sized(read('after-dark-expansion.js'),new RegExp(`departures:\\{key:'departures',${BOX}`));
PLAN.office=sized(read('librarian-office.js'),new RegExp(`cx=${N},cz=${N},w=${N},d=${N}`));

function world(){
  const context={window:{},Math,JSON};vm.runInNewContext(source,context);
  const scene=new O(),interactables=[],notices=[],player={pos:new V(),radius:.42},rooms={};
  for(const [key,room] of Object.entries(PLAN))rooms[key]={room,built:false,activate(){this.built=true},contains:(x,z)=>Math.abs(x-room.cx)<room.w/2&&Math.abs(z-room.cz)<room.d/2};
  const passages=context.window.createPassages({THREE,scene,MAT:{wood:new M({}),darkWood:new M({}),brass:new M({}),stone:new M({})},player,interactables,
    canvasTexture:()=>({repeat:{set(){}},dispose(){}}),showNotice:t=>notices.push(t),playSample:()=>{},analytics:{track:()=>{}},rooms,storage:{getItem:()=>null,setItem(){}},move:(x,z,yaw,y=0)=>player.pos.set(x,y,z)});
  return {passages,scene,interactables,notices,player,rooms};
}
const NEW=world().passages.passages.slice(13);

test('nineteen more back ways, in the journal, with an ambience, and only between rooms that may have one',()=>{
  assert.equal(NEW.length,19);
  for(const p of NEW){assert(game.includes(`['${p.key}','`),`${p.key} is in the journal`);assert(ambience.includes(`'${p.key}':{`),`${p.key} has an ambience`);assert.equal(p.ends.length,2)}
  const joined=new Set(NEW.flatMap(p=>p.ends.map(e=>e.room)));
  for(const room of ['nights','african','crusoe','boathouse','moon','mars','rocket','antipodes','forest','nemo','lilliput','map'])assert(!joined.has(room),room);
  // What was asked for: the mountain and the Uncatalogued first.
  assert(joined.has('mountain'));assert.equal(NEW.filter(p=>p.ends.some(e=>e.room==='uncatalogued')).length,2);
  // Every room they join is handed over by game.js.
  const more=game.slice(game.indexOf('function moreBackWays()'),game.indexOf('const passages=window.createPassages'));
  for(const room of joined)if(!['within','india'].includes(room))assert(new RegExp(`\\b${room}\\b`).test(more),`${room} is wired`);
});

test('each door has a wall to stand on, clear of the corners, of other back ways and of the way in',()=>{
  const seen={};
  for(const p of world().passages.passages)for(const end of p.ends){
    if(!end.wall||!PLAN[end.room])continue;const room=PLAN[end.room],len=end.wall==='north'||end.wall==='south'?room.w:room.d,half=(end.look?.width||1.5)/2+.25;
    assert(Math.abs(end.at)+half<len/2-.25,`${p.key} at ${end.room} ${end.wall} is clear of the corner`);
    const key=end.room+' '+end.wall;for(const other of seen[key]||[])assert(Math.abs(other-end.at)>2.6,`${p.key}: apart on the ${key} wall`);(seen[key]||=[]).push(end.at);
    // (The Picture Palace's own door is at the east end of its south wall, past the projection box.)
    const own={cinema:4.5}[end.room]||0;if(end.wall==='south'&&end.room!=='lostProperty')assert(Math.abs(end.at-own)-half>.95,`${p.key} keeps clear of ${end.room}'s own door`);
  }
});

test('they can be walked from end to end, and out into either room',()=>{
  const {passages,player,rooms,interactables,scene}=world();
  for(const p of passages.passages.slice(13)){
    const a=passages.passageDoor(p,0),b=passages.passageDoor(p,1);passages.enterPassage(p,0);let prev=null;
    for(let k=0;k<=100;k++){const t=k/100,x=a.out.x,z=a.out.z+(b.out.z-a.out.z)*t;assert(passages.allowed(x,z),`${p.key} at ${t}`);const f=passages.floorAt(x,z);if(prev!=null)assert(Math.abs(f-prev)<.2);prev=f}
    p.ends.forEach((end,i)=>{if(!end.wall)return;rooms[end.room].built=false;passages.leavePassage(p,i);assert(rooms[end.room].built);assert(rooms[end.room].contains(player.pos.x,player.pos.z),`${p.key} into ${end.room}`)});
  }
  passages.update(1);for(const p of NEW)p.ends.forEach((end,i)=>{if(end.wall)assert(interactables.some(o=>o.userData.type==='passage-door'&&o.userData.passage===p.key&&o.userData.end===i),`${p.key}'s door in ${end.room}`)});
  let lights=0;scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,1,'the one lamp the passages have always had');
});

test('the Seventeen Steps are seventeen',()=>{
  const p=NEW.find(x=>x.key==='seventeen-steps');assert.equal(Math.round(p.rise/.18),17);
  assert.match(read('texts/pg1661.txt').replace(/\s+/g,' '),/there are seventeen steps/);
});

test('the doors that stand in no wall are kept by their places, solid behind, and turned inwards',()=>{
  assert.match(read('mountain.js'),/polonyna:POLONYNA/);assert.match(read('carpathians.js'),/mountainDoor:MOUNTAIN_DOOR,volynDoor:VOLYN_DOOR/);
  assert.match(read('forest-song.js'),/pathDoor:PATH_DOOR/);assert.match(read('boullee-library.js'),/withinDoor:WITHIN_DOOR/);assert.match(read('camera-obscura.js'),/palaceDoor:PALACE_DOOR/);
  // The polonyna needs the wing's books, so they are fetched on the way there.
  assert.match(game,/zoneAt\(x,z\)==='shepherds-path'\|\|mountain\?\.contains\(x,z\)\)this\.load\(\)/);
});

test('the cards quote nobody',()=>{
  for(const p of NEW)for(const c of [...p.prints||[],...p.posts||[]]){assert(!/[“”]/.test(c.text),`${p.key}: ${c.title}`);assert(c.text.length>30)}
  for(const p of NEW)for(const c of p.prints||[])assert(new RegExp(`\\n      ${c.motif}\\(c,w,h\\)`).test(source),`${c.motif} is drawn`);
});

test('the mountain is made ready a little at a time while a reader is near the painting, and is not shown until whole',()=>{
  const m=read('mountain.js');
  assert.match(m,/else if\(near\)\{lastNeeded=t;if\(!whole\(\)&&window\.libraryMayBuild\?\.\(\)!==false\)prepare\(\)\}/);
  assert.match(m,/if\(piece>=PIECES\.length&&!root\.parent\)scene\.add\(root\)/);assert.match(m,/get built\(\)\{return whole\(\)\}/);
  assert.match(m,/function build\(\)\{while\(!whole\(\)\)buildNext\(\)\}/);
});
