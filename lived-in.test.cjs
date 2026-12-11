const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// lived-in.js: signs that other people use the Grand Hall, built for real with three.js and a stand-in canvas.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
function build({random=Math.random,date=new Date(2026,11,11,22,0),stored={}}={}){
  const scene=new THREE.Scene(),interactables=[],colliders=[],cards=[],notices=[],rooms=[],opened=[];
  const chair=(title,x,z,yaw=0,y=0)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=yaw;scene.add(g);
    const seat=new THREE.Mesh(new THREE.BoxGeometry(1.8,.2,1.7));seat.position.y=.75;const cushion=new THREE.Mesh(new THREE.BoxGeometry(1.5,.1,1.4));cushion.position.y=.88;g.add(cushion);const back=new THREE.Mesh(new THREE.BoxGeometry(1.5,1.4,.2));back.position.set(0,1.7,.65);g.add(seat,back);
    return {type:'seat',title,group:g,yaw}};
  const seats=[chair('A worn catalogue chair',-28,-.9),chair('A plain reading chair',28,-.9),chair('A fireside Victorian armchair',-16.6,-24.2,-1.19),
    chair('A rain-window seat',4,-28.65),chair('A rain-window seat',12,-28.65),chair('The librarian’s Gothic chair',14,22,1.57,5)];
  // Shelved books: in a bookcase group, standing at the shelf front (local z .48).
  const shelfBooks=[];for(let i=0;i<40;i++){const g=new THREE.Group();g.position.set(-12+(i%8)*3,0,-16);scene.add(g);
    const bm=new THREE.Mesh(new THREE.BoxGeometry(1.08,1.44,.31));bm.position.set(-2.65+(i%4)*1.72,1.14+Math.floor(i/10)*1.85,.48);g.add(bm);
    bm.userData={type:'book',book:{id:1000+i,title:`Book ${i}`,author:'A. N. Author'},home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:g}};interactables.push(bm);shelfBooks.push(bm)}
  const books=[{id:155,title:'The Moonstone',author:'Wilkie Collins'},{id:1342,title:'Pride and Prejudice',author:'Jane Austen'},{id:11,title:'Alice’s Adventures in Wonderland',author:'Lewis Carroll'}];
  const storage={getItem:k=>stored[k]??null,setItem:(k,v)=>{stored[k]=String(v)},removeItem:k=>{delete stored[k]}};
  const window={};vm.runInNewContext(fs.readFileSync('lived-in.js','utf8'),{window,Math,Date,JSON,Object,Array,String,Number});
  const lived=window.createLivedIn({THREE,scene,interactables,books,seats,shelfBooks:()=>shelfBooks,storage,random,now:()=>date,
    canvasTexture:draw=>{draw(pen,256,256);return new THREE.Texture()},bookMaterial:()=>new THREE.MeshStandardMaterial(),
    collider:(x,z,w,d,name)=>colliders.push({x,z,w,d,name}),showNotice:t=>notices.push(t),showCard:c=>cards.push(c),
    openBook:id=>{opened.push(id);return true},roomLink:key=>{rooms.push(key);return ()=>key},sound:()=>{}});
  return {lived,scene,interactables,colliders,cards,notices,rooms,opened,seats,shelfBooks,stored};
}
const ofLived=i=>i.filter(o=>o.userData?.type==='lived-in');

test('it adds no light, and everything it puts in the hall can be looked at or is part of something that can',()=>{
  const {scene,interactables}=build();let lights=0;scene.traverse(o=>{if(o.isLight)lights++});
  assert.equal(lights,0,'no new light: the lamp left on is a lit shade and a pool');
  assert.ok(ofLived(interactables).length>20);
  for(const o of ofLived(interactables))assert.ok(o.userData.title&&o.userData.author,`${o.userData.title} has a card`);
});

test('three places are left a moment ago, each at a different seat, with a real book that READ opens',()=>{
  for(let k=0;k<6;k++){const {lived,interactables,opened}=build();
    assert.equal(lived.places.length,3);assert.equal(new Set(lived.places).size,3);
    const left=ofLived(interactables).filter(o=>o.userData.action==='READ'&&/face down/.test(o.userData.author));
    assert.ok(left.length>=3*4,'each open book is two boards and two blocks of pages, all of them answer');
    left[0].userData.act();assert.equal(opened.length,1);
    // On the cushion (top .93), not sunk to the wider frame beneath it (top .85).
    const tents=new Set(left.map(o=>o.parent));assert.equal(tents.size,3);for(const g of tents)assert.ok(Math.abs(g.position.y-.935)<.01,`book at ${g.position.y}`)}
});

test('books out of place: spines pulled, a pile to be reshelved, a gap with a slip, and each still goes home',()=>{
  const {lived}=build();
  assert.equal(lived.pulled.length,12);assert.equal(lived.moved.length,3);assert.ok(lived.gapped);
  for(const bm of lived.pulled){assert.ok(bm.position.z>.48+.2,'pulled out');assert.ok(bm.position.equals(bm.userData.home.position),'and its home moved with it, so it goes back as it was found')}
  for(const bm of lived.moved){assert.equal(bm.userData.home.parent.type,'Scene');assert.ok(bm.position.equals(bm.userData.home.position))}
  assert.equal(lived.gapped.visible,false,'the book being read is not on the shelf');
});

test('the trolley has a route for the night, the same all night, and stands in the wing it starts in',()=>{
  const a=build({date:new Date(2026,11,11,22,0)}).lived,b=build({date:new Date(2026,11,12,2,30)}).lived,c=build({date:new Date(2026,11,12,22,0)}).lived;
  assert.deepEqual([...a.route],[...b.route],'after midnight is still the same night');
  assert.notDeepEqual([...a.route],[...c.route],'the next night has another plan');
  for(const l of [a,c]){assert.equal(l.route.length,3);assert.equal(Math.sign(l.trolley.x),l.route[0]==='EAST WING'?1:-1)}
});

test('the notice board: every notice opens a book or a room the library has, and the chess problem is mate in one',()=>{
  const {lived,interactables,cards,notices,rooms}=build({date:new Date(2026,0,10)});
  const game=fs.readFileSync('game.js','utf8'),links=game.slice(game.indexOf('function roomLink(key)'),game.indexOf('function goToLinkedRoom'));
  for(const n of lived.notices){const sheet=ofLived(interactables).find(o=>o.userData.title===n.card.title);assert.ok(sheet,n.key);sheet.userData.act()}
  for(const key of rooms)assert.ok(links.includes(`'${key}':`)||links.includes(`,${key}:`),`${key} is a room roomLink knows`);
  assert.ok(rooms.includes('burns-room'),'in January the seasonal notice is Burns Night');
  assert.ok(cards.length>=4&&notices.length>=1);
  const chess=lived.notices.find(n=>n.chess);
  assert.match(chess.card.text,/White: king on g1, rook on d1\. Black: king on g8, pawns on f7, g7 and h7\./);
  assert.match(chess.card.note,/rook to d8, mate/);
  // Rd8: the rook covers the eighth rank; g8's king has f8 and h8 on that rank and f7, g7, h7 filled by its own pawns.
  const flights=['f8','h8','f7','g7','h7'],blocked=new Set(['f7','g7','h7']);for(const sq of flights)assert.ok(blocked.has(sq)||sq[1]==='8',`${sq} is no escape`);
  const seasons=[[new Date(2026,11,3),'christmas'],[new Date(2026,2,1),'irish-room'],[new Date(2026,5,1),null]];
  for(const [date,room] of seasons){const r=build({date});const s=r.lived.notices.find(n=>n.key==='season');if(room)assert.equal(s.card.go?.(),room);else assert.ok(!s.card.go)}
});

test('the lamp left on can be switched off, and stays off for the rest of the night',()=>{
  const stored={};const {interactables}=build({stored});
  const lamp=ofLived(interactables).find(o=>/reading lamp/.test(o.userData.title));assert.equal(lamp.userData.action,'SWITCH OFF');
  lamp.userData.act();assert.equal(lamp.userData.action,'SWITCH ON');assert.ok(stored['athenaeum-lamp-left-on']);
  const again=build({stored}).interactables;assert.equal(ofLived(again).find(o=>/reading lamp/.test(o.userData.title)).userData.action,'SWITCH ON');
});

test('the staff: the calendar and the date stamp show today, and the trolley and lamp stand in the way of nobody',()=>{
  const {interactables,colliders}=build({date:new Date(2026,11,11,22,0)});
  const cal=ofLived(interactables).find(o=>o.userData.title==='The desk calendar');assert.match(cal.userData.author,/Friday 11 December/);
  assert.match(ofLived(interactables).find(o=>o.userData.title==='The date stamp').userData.author,/11 December/);
  assert.ok(colliders.some(c=>c.name==='reshelving trolley')&&colliders.some(c=>c.name==='reading lamp'));
});

test('it is a startup script before game.js, and game.js wires it in',()=>{
  const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8');
  assert.ok(html.indexOf("startupScript('lived-in.js')")<html.indexOf("startupScript('game.js')"));
  assert.match(game,/createLivedIn\?\.\(/);assert.match(game,/livedIn\.interact\(focus\)/);assert.match(game,/livedIn\.update\(t,dt\)/);
});
