const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8'),source=fs.readFileSync('irish-room.js','utf8');
const arrivals=(()=>{const c={window:{}};vm.runInNewContext(fs.readFileSync('data/new-books.js','utf8'),c);return c.window.ATHENAEUM_NEW_BOOKS})();
class V{constructor(){this.x=0;this.y=0;this.z=0}set(x,y,z){Object.assign(this,{x,y,z});return this}clone(){return new V().set(this.x,this.y,this.z)}}
class O{constructor(){this.children=[];this.parent=null;this.position=new V();this.scale=new V().set(1,1,1);this.rotation={x:0,y:0,z:0,order:'XYZ',set(x,y,z){Object.assign(this,{x,y,z})}};this.quaternion={clone:()=>({})};this.userData={}}
  add(...m){for(const c of m){c.parent=this;this.children.push(c)}}removeFromParent(){if(this.parent)this.parent.children.splice(this.parent.children.indexOf(this),1);this.parent=null}traverse(fn){fn(this);this.children.forEach(c=>c.traverse(fn))}}
class Mesh extends O{constructor(g,m){super();this.geometry=g;this.material=m}}
let disposed=0;const G=class{dispose(){disposed++}},M=class{constructor(p){Object.assign(this,p)}dispose(){disposed++}};
const THREE={Group:O,Mesh,Vector3:V,BoxGeometry:G,CylinderGeometry:G,SphereGeometry:G,PlaneGeometry:G,ConeGeometry:G,MeshStandardMaterial:M,MeshBasicMaterial:M,PointLight:class extends O{constructor(c,i){super();this.isPointLight=true;this.intensity=i}}};
const byRoom=room=>arrivals.filter(e=>e[4]===room);
function room(){
  const context={window:{},Math};vm.runInNewContext(source,context);
  const scene=new O(),interactables=[],notices=[],player={pos:new V(),radius:.42};
  const r=context.window.createIrishRoom({THREE,scene,MAT:{wood:new M({}),darkWood:new M({}),brass:new M({})},player,interactables,canvasTexture:()=>({dispose(){disposed++}}),bookMaterial:()=>new M({}),
    findBook:id=>({id,title:'Book '+id,author:'A'}),arrivals:{myth:byRoom('irish-myth').map(e=>e[0]),revival:byRoom('irish-revival').map(e=>e[0]),writers:byRoom('irish-writers').map(e=>e[0]),gaeilge:byRoom('irish-gaeilge').map(e=>e[0]),scealta:byRoom('irish-scealta').map(e=>e[0]),foghlaim:byRoom('irish-foghlaim').map(e=>e[0])},
    showNotice:t=>notices.push(t),playSample:()=>{},move:(x,z)=>player.pos.set(x,0,z)});
  return {r,scene,interactables,notices,player};
}

test('the Irish Room loads before the game, is wired in, and its books in Irish are checked as Irish',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert(order.indexOf('irish-room.js')>=0&&order.indexOf('irish-room.js')<order.indexOf('game.js'));
  assert.match(game,/const irishRoom=window\.createIrishRoom\?\.\(/);assert.match(game,/\['irish-room','The Irish room'\]/);assert.match(game,/irish:'irish-room'/);
  assert.match(game,/'irish-gaeilge':'ga'/);assert.match(fs.readFileSync('scripts/new-books.mjs','utf8'),/'irish-gaeilge':'ga'/);assert.match(fs.readFileSync('scripts/daily-room.mjs','utf8'),/ga:'Irish'/);
  for(const key of ['irish-myth','irish-revival','irish-writers','irish-gaeilge','irish-scealta','irish-foghlaim'])assert.match(fs.readFileSync('scripts/new-books.mjs','utf8'),new RegExp(`'${key}'`));
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/'irish-room':\{/);
});

test('every book on its shelves has a note of three sentences, and each shelf fits',()=>{
  const irish=arrivals.filter(e=>/^irish-/.test(e[4]));assert(irish.length>=25);
  for(const [id,title,,,shelf,note] of irish){assert(Number.isInteger(id)||/^ia:[a-z0-9]+(#.*)?$/.test(id)||/^ws:\S/.test(id),`${title}: a Gutenberg number, an Internet Archive scan or a Wikisource page`);assert.equal(note.split(/(?<=[a-z0-9”’)I][.!?])\s+(?=[A-ZÁÉÍÓÚŒ“])/).length,3,`${title}: three sentences`)}
  assert(byRoom('irish-myth').length<=10&&byRoom('irish-revival').length<=10&&byRoom('irish-gaeilge').length<=9&&byRoom('irish-scealta').length<=9&&byRoom('irish-foghlaim').length<=3);
  const {r}=room(),writers=r.groups.find(g=>g.key==='writers');assert(writers.ids.length+byRoom('irish-writers').length<=12);
  for(const id of writers.ids)assert(fs.readdirSync('book').some(f=>f.startsWith(id+'-')),`${id} is already in the library`);
});

test('the door is on the Grand Hall’s south wall, clear of its neighbours, and the room is well away from the others',()=>{
  const {r}=room();assert.equal(r.door.z,30.45);
  for(const x of [-12.9,-4.5,0,8.6])assert(Math.abs(r.door.x-x)>=3.5,`clear of the door at x ${x}`);
  for(const [x,z] of [[-330,20],[-330,-60],[-330,100],[-330,-140],[-326,180]])assert(Math.hypot(r.room.cx-x,r.room.cz-z)>40);
});

test('the room builds on approach, shows its shelves, and is freed after',()=>{
  const {r,scene,interactables,notices,player}=room();const doorOnly=scene.children.length;
  player.pos.set(r.door.x,0,r.door.z-3);r.update(1,.1);assert.equal(r.built,true);
  let lights=0;scene.traverse(o=>{if(o.isPointLight)lights++});assert(lights<=2,'the fire and one lamp');
  const shelves=new Set(r.books.map(b=>b.userData.shelf));assert.deepEqual([...shelves].sort(),['foghlaim','gaeilge','myth','revival','scealta','writers']);
  for(const title of ['A St Brigid’s cross','A harp','An ogham stone','A turf fire'])assert(interactables.some(o=>o.userData.title===title),title);
  assert.match(interactables.find(o=>o.userData.title==='An ogham stone').userData.author,/Waterford/);
  r.interact(interactables.find(o=>o.userData.type==='irish-door'));assert(r.contains(player.pos.x,player.pos.z));assert.match(notices.at(-1),/^Seomra na hÉireann/);assert(r.allowed(player.pos.x,player.pos.z));
  r.interact(interactables.find(o=>o.userData.type==='irish-exit'));player.pos.set(0,0,0);disposed=0;r.update(40,.1);
  assert.equal(r.built,false);assert.equal(scene.children.length,doorOnly);assert(disposed>40);assert(interactables.some(o=>o.userData.type==='irish-door'));
});

test('Clio is sometimes found asleep in the rooms behind doors, as the same cat, and goes home with the reader',()=>{
  const block=game.slice(game.indexOf("// Clio's haunts"),game.indexOf("// Clio's errands"));
  for(const zone of ['irish-room','poe-room','international-wing','ancient-kitchen','attic'])assert(block.includes(`zone==='${zone}'`),zone);
  assert.match(block,/home=cat\.position\.clone\(\)/);assert.match(block,/cat\.position\.copy\(home\)/,'back to the Grand Hall afterwards');
  assert.match(block,/!catGuideTarget/,'never while leading the reader');assert.doesNotMatch(block,/new THREE\.|PointLight/,'nothing new is built');
  assert(block.includes("['clio','quill'].some(k=>new URLSearchParams(location.search).has(k))"),'?clio (or the old ?quill) shows Clio every time, for checking');
});

test('with the kittens: Clio is sometimes asleep in the attic or the children’s room, and the kitten curls up against her',()=>{
  const block=game.slice(game.indexOf("// Clio's haunts"),game.indexOf("// Clio's errands"));
  assert.match(block,/kitten:\(\)=>curiousDoors\.attic/,'Marmalade in the attic');assert.match(block,/kitten:\(\)=>internationalWing\.kitten/,'the grey kitten in the children’s room');
  assert.match(block,/kitten\.meet\(/,'the kitten comes over when the reader does');assert.match(block,/groom\(0\)/,'her head goes back when she goes home');
});

test('now and then the White Rabbit runs close by Clio and she chases it to the west wing door, never catching it',()=>{
  const block=game.slice(game.indexOf("// Clio's errands"),game.indexOf('// ---- First visit'));
  assert.match(block,/kind:'rabbit'/);assert.match(block,/if\(rabbitActive\)\{bunny=null;return\}/,'the midnight rabbit comes first');
  assert.match(block,/!catGuideTarget&&petTime<=0/,'never while she is showing the reader something');assert.match(block,/readerInHall\(\)&&near\(16\)/,'only where a reader can see it');
  // She stops on the hall side of the wing door (x ±19, a door 7.4 m wide about z 0), and the rabbit's last steps go through it.
  const pts=JSON.parse(/const CHASE=(\[\[.*?\]\])\.map/.exec(block)[1]),stop=Number(/CHASE_STOP=(\d+)/.exec(block)[1]);
  assert(Math.abs(pts[stop][0])<19&&Math.abs(pts[stop][1])<3.6,'Clio stops in the hall, at the wing door');
  for(const [x,z] of pts.slice(stop+1))if(Math.abs(x)<19.5)assert(Math.abs(z)<3.6,'through the doorway, not the wall');
  assert(fs.readFileSync('analytics.js','utf8').includes("'Clio Chases Rabbit'"));
});

test('the Grand Hall side of every room behind a door has the room’s name gilded on the glass, in the room’s colour',()=>{
  // Walnut until 18 December 2026; since then painted in the colour door-lamps.js gives the room, if it gives one.
  const kit=fs.readFileSync('library-doors.js','utf8');assert.match(kit,/const readingRoom=\(title,sub=''\)=>\(\{style:'walnut',color:window\.LIBRARY_DOOR_COLOURS\?\.\[title\]\?\?null/);assert.match(kit,/if\(label&&!gilt\)/,'no brass plate over the gilding');
  for(const [file,name] of [['irish-room.js','IRELAND & SCOTLAND'],['periodicals-room.js','THE PERIODICALS ROOM'],['crusoe-island.js','THE BOATHOUSE'],['evening-room.js','THE EVENING ROOM'],['learners-room.js','THE ENGLISH\\nREADING ROOM'],['international-wing.js','THE INTERNATIONAL WING']])
    assert(fs.readFileSync(file,'utf8').includes(`readingRoom?.('${name}'`),file);
});

test('the doors to the wings are a two-volume set of giant books, drawn cheaply',()=>{
  const fn=game.slice(game.indexOf('function wingVolume('),game.indexOf('const wingDoors=[]'));
  assert.match(fn,/InstancedMesh/,'the spine bands in one instanced mesh per volume');
  for(const shared of ['textures','leathers','gilt','endpaper','page','edge'])assert.match(fn,new RegExp(`wingVolume\\.${shared}\\|\\|`),`${shared}, drawn once and shared`);
  // Each wing's set has its own leather (west green, east oxblood), shared by its two volumes.
  assert.match(fn,/side<0\?'#1f3a2a':'#5a1e18'/,'the west wing in green, the east in oxblood');
  assert.match(fn,/leathers\[side\]\|\|/,'one leather per wing');
  assert.match(fn,/Volume the First/);assert.match(fn,/Volume the Second/);assert.match(fn,/WEST WING/);assert.match(fn,/EAST WING/);
  assert.doesNotMatch(fn,/PointLight|URLSearchParams/);assert.match(game,/const volume=wingVolume\(side,direction\)/);
  assert.match(game,/for\(const volume of door\.panels\)volume\.userData\.open\(door\.opening\)/);
  // A cover is half the doorway wide, so its swing into the wing stays well clear of the reading tables (x ±25.5 and beyond).
  const width=Number(fn.match(/CW=([\d.]+)/)[1]),hinge=Number(fn.match(/hingeZ=direction\*([\d.]+)/)[1]);
  assert(width<=3.9&&19+width<25.5-1,'the covers clear the wing tables');assert(hinge-width>=0,'the two covers do not overlap when shut');
});

test('a Library Ireland Week poster hangs by the door in that week only and opens the week’s site',()=>{
  assert.match(source,/libraryirelandweek\.ie/);assert.match(game,/createIrishRoom\?\.\(\{doorKit:getDoorKit\(\),openLink:openLinkCard/);
  const week=(y,m,d)=>{const start=new Date(y,10,29);start.setDate(29+(7-start.getDay())%7);const end=new Date(start);end.setDate(start.getDate()+7);const t=new Date(y,m,d);return t>=start&&t<end};
  assert(week(2026,10,29)&&week(2026,11,5)&&!week(2026,10,28)&&!week(2026,11,6));
  assert(week(2025,10,30)&&week(2025,11,6)&&week(2024,11,1)&&week(2024,11,7));
  const m=source.match(/const liwWeek=[^\n]+/)[0];assert(m.includes('start.setDate(29+(7-start.getDay())%7)'));
});
