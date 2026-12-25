const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// memory-rooms.js: Names in the Dust, The Longer Silence, St—ll W—ting and What Was Kept, furnished with late-rooms.js's
// workshop, here on floors of their own size with game.js's furniture where it stands.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),source=read('memory-rooms.js'),game=read('game.js');
const letters=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const cache={},text=id=>cache[id]||=(()=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const S=(()=>{const c={window:{}};vm.runInNewContext(source,c);return c.window.ATHENAEUM_MEMORY_ROOMS})();
const arrivals=(()=>{const c={window:{}};vm.runInNewContext(read('data/new-books.js'),c);return c.window.ATHENAEUM_NEW_BOOKS})();
const ZONES=Object.fromEntries([...game.match(/memoryZones=\[[^\]]+\]/)[0].matchAll(/key:'(\w+)',cx:(-?\d+),cz:(-?\d+),w:(\d+),d:(\d+)/g)].map(([,key,cx,cz,w,d])=>[key,{key,cx:+cx,cz:+cz,w:+w,d:+d,h:6}]));
// What game.js puts on each floor: centre x and z, across, deep.
const FURNITURE={returning:[[-4.6,-8.45,9,1.1],[4.6,-8.45,9,1.1],[0,2,3.6,3.2],[5,5,1.8,1.6]],quiet:[[-4.6,-8.45,9,1.1],[4.6,-8.45,9,1.1],[0,2,3.9,3.2],[3,5,1.8,1.6]],unread:[[-5.4,-10.45,9,1.1],[5.4,-10.45,9,1.1],[0,2,2,2],[0,-1,2,1.4],[5,7,1.8,1.6]],repository:[[-6,-9,8,1],[4,-9,8,1],[-6,-3.4,8,1],[4,-3.4,8,1],[0,10,3.2,1.8]]};
function build(key,{kept={},shown={},calm=false,books=[]}={}){
  const warned=[],window={},ctx={window,console:{warn:(...a)=>warned.push(a.join(' '))},Math,Date,setTimeout:f=>f()};vm.createContext(ctx);for(const f of ['period-finish.js','memory-rooms.js','late-rooms.js'])vm.runInContext(read(f),ctx);
  const scene=new THREE.Scene(),room=ZONES[key],interactables=[],notices=[],cards=[],opened=[],M=()=>new THREE.MeshStandardMaterial(),blocks=FURNITURE[key].map(([x,z,a,b])=>[room.cx+x,room.cz+z,a,b]),player={pos:new THREE.Vector3(room.cx-room.w/2+1.6,0,room.cz),radius:.42,yaw:0};
  const canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()};
  const late=window.createLateRooms({THREE,MAT:{darkWood:M()},interactables,canvasTexture,showNotice:n=>notices.push(n),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),calm:()=>calm,storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},shown});
  const mesh=(a,b,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),M());m.position.set(room.cx+x,y,room.cz+z);scene.add(m);return m},{w:W,d:D,h:H}=room;
  const w=late.furnish(key,{root:scene,room,own:o=>o,mark:(m,d)=>{m.userData=d;interactables.push(m);return m},block:(x,z,a,b)=>blocks.push([x,z,a,b]),books:()=>books,player,walls:[mesh(W,H,.3,0,H/2,-D/2),mesh(.3,H,D,W/2,H/2,0)],floor:mesh(W,.3,D,0,-.15,0),ceiling:mesh(W,.3,D,0,H+.15,0),dado:[mesh(W,1,.05,0,.5,D/2-.2)],sign:mesh(6,1,.05,0,4.45,-D/2+.24),bookMaterial:M,findBook:id=>({id,title:'Book '+id,author:'Somebody'})});
  assert.deepEqual(warned,[]);scene.updateMatrixWorld(true);const allowed=(x,z,r=player.radius)=>Math.abs(x)+r<W/2-.22&&Math.abs(z)+r<D/2-.22&&!blocks.some(([a,b,c,d])=>Math.abs(room.cx+x-a)<c/2+r&&Math.abs(room.cz+z-b)<d/2+r);
  let t=0;return {late,w,room,scene,interactables,notices,cards,opened,kept,player,blocks,allowed,run(s,dt=.05){for(let i=0;i<s-1e-9;i+=dt)w.update(t+=dt,dt);scene.updateMatrixWorld(true)},stand(x,z){player.pos.set(room.cx+x,0,room.cz+z)},use(k){const m=interactables.find(x=>x.userData.key===k);assert.ok(m,k);assert.equal(late.interact(m),true);return notices.at(-1)},book:id=>interactables.find(m=>m.userData.type==='book'&&m.userData.book.id===id)};
}
const shelf=n=>[...Array(n)].map((_,i)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(1,1.4,.4));m.position.set(0,1+(i%3),0);new THREE.Group().add(m);m.userData={type:'book',book:{id:1000+i,title:'Shelved '+i,author:'A'},home:{position:m.position.clone(),parent:m.parent}};return m});

test('every quotation is in its book, and the waiting room’s years are the books’ own',()=>{
  for(const [k,[id,q]] of Object.entries(S.QUOTES)){assert.ok(S.CARDS[k]&&S.SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}”`);assert.ok(S.CARDS[k][1].includes('%'),k)}
  for(const [k,[,words]] of Object.entries(S.CARDS))for(const m of words.replaceAll('%','').matchAll(/“([^”]+)”/g))assert.ok(text(S.QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  for(const word of ['ovid','quintuscicero','britain'])assert.ok(text(39962).includes(word),word);
  const waiting=arrivals.filter(b=>b[4]==='unread');assert.equal(Object.keys(S.YEARS).length,10);for(const [id,y] of Object.entries(S.YEARS)){const b=waiting.find(b=>b[0]===+id);assert.ok(b,'on the room’s own shelves: '+id);const said=b[5].match(/\b1[89]\d\d\b/g);if(said)assert.ok(said.includes(String(y)),`${b[1]}: ${y}, not ${said}`)}
  for(const room of ['memory-names','memory-waiting','memory-kept'])assert.equal(arrivals.filter(b=>b[4]===room).length,1,room);
});

test('no lights are added, everything stands inside its room, and the way from door to door stays clear',()=>{
  assert.equal(Object.keys(ZONES).length,4);for(const key of Object.keys(ZONES)){const o=build(key),{w:W,d:D,cx,cz}=o.room;let lights=0;o.scene.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,0,key);
    for(const [x,z,a,b] of o.blocks.slice(FURNITURE[key].length))assert.ok(Math.abs(x-cx)+a/2<=W/2+.05&&Math.abs(z-cz)+b/2<=D/2+.05,`${key}: a block at ${(x-cx).toFixed(1)}, ${(z-cz).toFixed(1)}`);
    // From the west door, everything there is to use can be come up to, and so can the east door.
    const step=.25,seen=new Set(),queue=[[-W/2+1.6,0]];while(queue.length){const [x,z]=queue.pop(),k=Math.round(x/step)+','+Math.round(z/step);if(seen.has(k)||!o.allowed(x,z))continue;seen.add(k);for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]])queue.push([x+a,z+b])}
    const spots=[...seen].map(k=>k.split(',').map(n=>n*step)),near=(x,z)=>Math.min(...spots.map(([a,b])=>Math.hypot(a-x,b-z)));assert.ok(near(W/2-1.6,0)<.4,key+': the east door');
    const p=new THREE.Vector3();for(const m of o.interactables){m.getWorldPosition(p);assert.ok(near(p.x-cx,p.z-cz)<(m.userData.reach||4),`${key}: ${m.userData.key||'a book'}`)}}
});

test('Names in the Dust: nine plates wiped, the tenth clears itself and leaves Harriet Jacobs',()=>{
  const o=build('returning');assert.match(o.use('plate-jacobs'),/will not come off\. Nine/);assert.equal(o.w.uses.found(),false);o.run(3);assert.ok(o.w.uses.word(),'the dust spells a name');
  for(const k of S.PLATES.slice(0,9)){o.use('plate-'+k);o.run(1.3)}assert.equal(o.w.uses.found(),false);o.run(4);assert.equal(o.w.uses.found(),true);assert.match(o.notices.at(-1),/Harriet Jacobs/);assert.ok(o.book(11030));
  o.use('plate-jacobs');assert.equal(o.cards.at(-1).title,S.CARDS.jacobs[0]);o.cards.at(-1).go();assert.equal(o.opened.at(-1)[0],11030);
  assert.ok(build('returning',{kept:o.kept}).book(11030),'kept');assert.ok(build('returning',{shown:{names:true}}).book(11030));
});

test('The Longer Silence: standing still fills the room, and moving empties it',()=>{
  const o=build('quiet');o.stand(-4,-3);o.run(10);assert.ok(o.w.uses.still()>9);assert.equal(o.w.uses.found(),false);for(let i=0;i<20;i++){o.stand(-4+i*.12,-3);o.run(.05)}assert.ok(o.w.uses.still()<.2,'moving undoes it');
  o.run(S.STILL.book+2);assert.equal(o.w.uses.found(),true);assert.ok(o.book(2148));assert.match(o.notices.at(-1),/Silence/);assert.ok(build('quiet',{kept:o.kept}).book(2148));
  assert.ok(S.STILL.candle<S.STILL.rock&&S.STILL.rock<S.STILL.steps&&S.STILL.steps<S.STILL.sitters&&S.STILL.sitters<S.STILL.book);for(const [x,z] of S.STEPS)assert.ok(o.allowed(x,z,.1),`a footprint at ${x}, ${z}`);
  o.use('porthole');o.run(3);assert.ok(o.w.uses.port()>.9);o.run(9);assert.ok(o.w.uses.port()<.1);assert.match(o.notices.at(-1),/comes open/);o.use('pentacle');o.run(5);assert.ok(o.w.uses.pentacle()>.7);o.run(35);assert.ok(o.w.uses.pentacle()<.05);
  const empty=build('quiet');empty.player.pos.set(0,0,0);empty.run(40);assert.equal(empty.w.uses.found(),false,'only while somebody is there');
});

test('Still Waiting: three letters, a bell that calls a book forward, and books that move up',()=>{
  const books=shelf(10),o=build('unread',{books});assert.match(o.use('bell'),/^Number 1! Shelved 0/);assert.equal(o.w.uses.number(),'1');o.run(3);assert.ok(books[0].position.z>.3);o.run(20);assert.ok(Math.abs(books[0].position.z)<1e-6,'and goes back');
  o.use('bench');o.run(3);assert.ok(o.w.uses.shuffled()>.9);o.run(16);assert.ok(o.w.uses.shuffled()<.05);
  assert.match(o.use('sign'),/Three letters/);o.use('letter-0');o.use('letter-1');assert.equal(o.w.uses.given(),false);assert.match(o.use('letter-2'),/STILL WAITING/);assert.ok(o.book(1093));o.run(2);o.use('sign');assert.equal(o.cards.at(-1).title,S.CARDS.beast[0]);assert.ok(build('unread',{kept:o.kept}).book(1093));
  for(const k of ['venus','rome','wapping','nikola']){o.use('poster-'+k);assert.equal(o.cards.at(-1).title,S.CARDS[k][0])}
  const taken=shelf(1);const p=build('unread',{books:taken});p.use('bell');p.run(1);const elsewhere=new THREE.Group();elsewhere.add(taken[0]);taken[0].position.set(5,5,5);p.run(20);assert.equal(taken[0].position.x,5,'a book the reader has taken is left alone');
});

test('What Was Kept: six trays, then the seventh; and the railway keeps to its track',()=>{
  const books=shelf(12),o=build('repository',{books});assert.match(o.use('tray-clausum'),/It sticks.*all six/);for(const k of S.TRAYS.slice(0,6)){o.use('tray-'+k);o.run(2);assert.ok(o.w.uses.open(k)>.9,k);o.use('tray-'+k);assert.equal(o.cards.at(-1).title,S.CARDS[k][0]);o.run(26)}
  assert.equal(o.w.uses.given(),false);assert.match(o.use('tray-clausum'),/seventh tray/);assert.ok(o.book(39962));assert.ok(build('repository',{kept:o.kept}).book(39962));
  const {way,length}=o.w.uses,L=length();let was=way(0);for(let d=.1;d<=L+.1;d+=.1){const p=way(d);assert.ok(Math.hypot(p[0]-was[0],p[1]-was[1])<.11,`no jump at ${d.toFixed(1)}`);assert.ok(Math.abs(p[0])<=12.56&&Math.abs(p[1])<=10.76);const fx=Math.cos(p[2]),fz=-Math.sin(p[2]);assert.ok(((p[0]-was[0])*fx+(p[1]-was[1])*fz)/.1>.98,`the trucks face the way they go, at ${d.toFixed(1)}`);was=p}
  o.run(2);const slow=o.w.uses.speed();o.use('request');o.run(3);assert.ok(o.w.uses.speed()>slow*3);assert.ok(o.w.uses.called());const still=build('repository',{calm:true,books});still.run(5);const at=still.w.uses.train().join();still.run(5);assert.equal(still.w.uses.train().join(),at,'less motion: it waits');
});

test('the four rooms are furnished as they are built, ticked only where the reader is, and can be linked to',()=>{
  assert.match(game,/furnishLate\(room\.key\)\(\{root:scene,room/);assert.match(game,/lateRooms\?\.rooms\[zone\.key\]\?\.update\(t,dt\)/);const index=read('index.html');assert.ok(index.indexOf("'memory-rooms.js'")>0&&index.indexOf("'memory-rooms.js'")<index.indexOf("'late-rooms.js'"));
  for(const k of ['names-in-the-dust','longer-silence','still-waiting','what-was-kept'])assert.ok(game.includes(`'${k}':()=>enterMemoryRoom(`),k);
  assert.ok(!/repositoryRack\(1\d7,-20,/.test(game),'no rack stands across the way in');
});
