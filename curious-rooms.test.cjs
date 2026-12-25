const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// curious-rooms.js: the Horologist's Study, the Night Conservatory and the Ghost-Story Parlour, furnished with late-rooms.js's
// workshop on top of what curious-doors.js really builds.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),game=read('game.js');
const letters=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const cache={},text=id=>cache[id]||=(()=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const own=(()=>{const c={window:{}};vm.runInNewContext(read('data/curious-rooms-books.js'),c);return c.window.ATHENAEUM_CURIOUS_BOOKS})();
const S=(()=>{const c={window:{}};vm.runInNewContext(read('curious-rooms.js'),c);return c.window.ATHENAEUM_CURIOUS_FURNISHINGS})();
const GIFT={horologist:86,conservatory:12750,parlour:209};
function build(key,{kept={},shown={},calm=false}={}){
  const warned=[],window={ATHENAEUM_CURIOUS_BOOKS:own},store={getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},ctx={window,console:{warn:(...a)=>warned.push(a.join(' '))},Math,Date,Float32Array,localStorage:store,setTimeout:()=>0};vm.createContext(ctx);for(const f of ['period-finish.js','curious-rooms.js','late-rooms.js','curious-doors.js'])vm.runInContext(read(f),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],M=()=>new THREE.MeshStandardMaterial(),player={pos:new THREE.Vector3(),radius:.42,yaw:0},canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},showNotice=n=>notices.push(n);
  const late=window.createLateRooms({THREE,MAT:{darkWood:M()},interactables,canvasTexture,showNotice,showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),calm:()=>calm,storage:store,shown});
  const books=[...own,...Object.values(GIFT).map(id=>({id,title:'Book '+id,author:'Somebody'}))],doors=window.createCuriousDoors({furnish:k=>c=>late.furnish(k,c),THREE,scene,MAT:{darkWood:M(),brass:M(),wood:M(),stone:M(),black:M(),gold:M()},player,camera:{},interactables,books,bookMaterial:M,canvasTexture,showNotice,move:(x,z)=>player.pos.set(x,0,z)});
  doors.enter(key);assert.deepEqual(warned,[]);scene.updateMatrixWorld(true);const room=doors.rooms[key],w=late.rooms['curious-'+key];let t=1;
  return {late,doors,w,room,scene,interactables,notices,cards,opened,kept,player,run(s,dt=.05){for(let i=0;i<s-1e-9;i+=dt){t+=dt;doors.update(t,dt);w.update(t,dt)}scene.updateMatrixWorld(true)},stand(x,z){player.pos.set(room.cx+x,0,room.cz+z)},use(k){const m=interactables.find(x=>x.userData.key===k&&x.userData.type==='late-room');assert.ok(m,k);assert.equal(late.interact(m),true);return notices.at(-1)},book:id=>interactables.find(m=>m.userData.type==='book'&&m.userData.book.id===id)};
}

test('every quotation is in its book, and what there is to try comes from the rooms’ own shelves',()=>{
  for(const [k,[id,q]] of Object.entries(S.QUOTES)){assert.ok(S.CARDS[k]&&S.SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}”`);assert.ok(S.CARDS[k][1].includes('%'),k)}
  for(const [k,[,words]] of Object.entries(S.CARDS))for(const m of words.replaceAll('%','').matchAll(/“([^”]+)”/g))assert.ok(text(S.QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  for(const [room,list] of [['horologist',S.HOURS],['conservatory',S.PETALS],['parlour',S.TALES]]){assert.equal(list.length,5);for(const k of list)assert.ok(own.some(b=>b.room===room&&b.id===S.QUOTES[k][0]),k)}
  for(const n of S.NAMES)assert.equal([...n].sort().join(''),[...S.NAMES[0]].sort().join(''),'an anagram');for(const id of Object.values(GIFT))assert.ok(fs.existsSync(`texts/pg${id}.txt`)||fs.existsSync(`texts/bundled-gzip/pg${id}.txt.gz`));
  const keys=['more-rooms.js','memory-rooms.js','curious-rooms.js'].flatMap(f=>{const c={window:{}};vm.runInNewContext(read(f),c);return Object.values(c.window).filter(v=>v.QUOTES).flatMap(v=>Object.keys(v.QUOTES))});assert.equal(new Set(keys).size,keys.length,'no two rooms share a key');
});

test('the rooms keep their south walls, add no lights to the furnishings, and everything can be walked up to',()=>{
  assert.match(game,/sibling\.userData\?\.wall\)continue/);
  for(const key of Object.keys(GIFT)){const o=build(key),{w:W,d:D,cx,cz}=o.room;assert.equal(o.room.shell.walls[3].userData.wall,true);let lights=0;o.w.root.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,0);
    const step=.25,seen=new Set(),queue=[[0,D/2-1.8]];assert.ok(o.doors.allowed(cx,cz+D/2-1.8),key+': the way in');while(queue.length){const [x,z]=queue.pop(),k=Math.round(x/step)+','+Math.round(z/step);if(seen.has(k)||!o.doors.allowed(cx+x,cz+z))continue;seen.add(k);for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]])queue.push([x+a,z+b])}
    const spots=[...seen].map(k=>k.split(',').map(n=>n*step)),p=new THREE.Vector3();assert.ok(spots.length>400,`${key}: ${spots.length}`);for(const m of o.interactables){m.getWorldPosition(p);if(Math.abs(p.x-cx)>W/2||Math.abs(p.z-cz)>D/2)continue;const near=Math.min(...spots.map(([a,b])=>Math.hypot(a-p.x+cx,b-p.z+cz)));assert.ok(near<3.2,`${key}: ${m.userData.key||m.userData.title||m.userData.book?.title} ${near.toFixed(1)}`)}}
});

test('the Horologist: five things tried, and the clocks agree once, at three minutes past noon',()=>{
  const o=build('horologist');o.use('flatland');o.run(1);assert.equal(o.w.uses.circle()<.001,true);o.run(4);assert.ok(o.w.uses.circle()>.15,'the circle has grown');o.run(5);assert.ok(o.w.uses.circle()<.001);o.run(6);assert.equal(o.w.uses.sphere(),false);
  assert.match(o.use('rip'),new RegExp(String(new Date().getFullYear()+20)));o.use('music');o.use('amulet');o.run(4);assert.ok(o.w.uses.arch()>.9);assert.match(o.use('stand'),/one things? in the room still/);o.use('lastman');o.run(4.5);assert.equal(o.w.uses.year(),2100);assert.equal(o.w.uses.given(),false);
  o.run(7);assert.ok(o.w.uses.eclipse()>.9);const c=o.w.uses.hour();assert.equal(Math.round(c*60)%720,3,'three minutes past twelve');o.run(10);assert.equal(o.w.uses.given(),true);assert.equal(o.w.uses.hour(),null);assert.ok(o.w.uses.eclipse()<.01);assert.ok(o.book(86));
  o.use('stand');assert.equal(o.cards.at(-1).title,S.CARDS.eclipse[0]);assert.ok(build('horologist',{kept:o.kept}).book(86));assert.ok(build('horologist',{shown:{noon:true}}).book(86));
});

test('the Conservatory: a petal for each, a snail that arrives, and a voice that moves away',()=>{
  const o=build('conservatory');const [x,z]=o.w.uses.voice();o.use('rima');o.run(4);o.run(26);assert.notDeepEqual([...o.w.uses.voice()],[x,z]);assert.equal(o.w.uses.petals(),1);for(let i=0;i<4;i++){o.use('snail');o.run(26)}assert.ok(o.w.uses.snail()>.99);
  o.use('rappaccini');o.use('lilies');o.run(4);assert.ok(o.w.uses.lilies()>.9);assert.equal(o.w.uses.petals(),4);assert.equal(o.w.uses.given(),false);o.use('wistaria');o.run(10);assert.ok(o.w.uses.wistaria()>.99);assert.equal(o.w.uses.petals(),5);assert.ok(o.book(12750));assert.ok(build('conservatory',{kept:o.kept}).book(12750));
});

test('the Parlour: a candle out for each story, then a third chair',()=>{
  const o=build('parlour');assert.equal(o.w.uses.candles(),5);o.use('whistle');o.run(8);assert.ok(o.w.uses.sheet()>.95);o.run(12);assert.equal(o.w.uses.sheet(),0);assert.equal(o.w.uses.candles(),4);
  o.use('stain');o.run(3);assert.ok(o.w.uses.stained()<.01);o.run(10);assert.equal(o.w.uses.stain(),1);assert.ok(o.w.uses.stained()>.99);const names=new Set();for(let i=0;i<3;i++){o.use('letters');o.run(28);names.add(o.w.uses.name())}assert.deepEqual([...names].sort(),[...S.NAMES].sort());o.use('room14');o.run(2);assert.equal(o.w.uses.plate(),'13 A');
  o.stand(-1,-2);o.player.yaw=0;o.run(1);const s=o.w.uses.stage();o.run(30);assert.equal(o.w.uses.stage(),s,'it does not move while it is watched');o.player.yaw=Math.PI;for(let i=0;i<200&&o.w.uses.stage()!==3;i++)o.run(.5);assert.equal(o.w.uses.stage(),3);assert.equal(o.w.uses.candles(),1);assert.match(o.use('third'),/1|one candle /);o.use('mezzotint');assert.equal(o.w.uses.candles(),0);o.run(12);assert.equal(o.w.uses.given(),true);assert.ok(o.book(209));
  o.use('third');assert.equal(o.cards.at(-1).title,S.CARDS.screw[0]);assert.ok(build('parlour',{kept:o.kept}).book(209));assert.equal(build('parlour',{shown:{chair:true}}).w.uses.candles(),0);
});

test('they are loaded, ticked where the reader is, and can be linked to',()=>{
  const index=read('index.html');assert.ok(index.indexOf("'curious-rooms.js'")>0&&index.indexOf("'curious-rooms.js'")<index.indexOf("'late-rooms.js'"));assert.match(game,/lateRooms\?\.rooms\['curious-'\+curious\.key\]\?\.update\(t,dt\)/);for(const k of Object.keys(GIFT))assert.ok(game.includes(`'curious-${k}':()=>curiousDoors?.enter('${k}')`),k);
});
