// The Alchemist's Laboratory (alchemist-room.js, splendor-book.js): built for real with Three.js and late-rooms.js's workshop.
// Its door in the Long Corridor's north branch, its five works and who comes when they are done, the recipe and what happens
// to anyone who does not read it, a reader's walk to everything, Splendor Solis, and every quotation in its book.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):k===Symbol.toPrimitive?()=>0:pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),game=read('game.js'),letters=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const has=id=>fs.existsSync(`texts/bundled-gzip/pg${id}.txt.gz`)||fs.existsSync(`texts/pg${id}.txt`);
const cache={},text=id=>cache[id]||=(()=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(read(file),c);return c.window[name]};
const S=load('alchemist-room.js','ATHENAEUM_ALCHEMY_FURNISHINGS'),arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),listed=k=>arrivals.filter(e=>e[4]===k).map(e=>e[0]);
function build({kept={},shown={},calm=false}={}){
  const warned=[],window={},store={getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},ctx={window,console:{warn:(...a)=>warned.push(a.join(' '))},Math,Date,Float32Array,setTimeout:()=>0};vm.createContext(ctx);for(const f of ['period-finish.js','alchemist-room.js','late-rooms.js'])vm.runInContext(read(f),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],seats=[],pictures=[],M=()=>new THREE.MeshStandardMaterial(),player={pos:new THREE.Vector3(),radius:.42,yaw:0},canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},showNotice=n=>notices.push(n),findBook=id=>({id,title:'Book '+id,author:'Somebody'});
  const late=window.createLateRooms({THREE,MAT:{darkWood:M()},interactables,canvasTexture,showNotice,findBook,bookMaterial:M,showCard:c=>cards.push(c),openBook(){},calm:()=>calm,storage:store,shown});
  const T=Object.assign(Object.create(null),THREE,{TextureLoader:function(){return {load(){}}}}),opened=[];
  const r=window.createAlchemistRoom({THREE:T,scene,MAT:{},player,interactables,canvasTexture,bookMaterial:M,findBook,showNotice,move:(x,z,yaw)=>{player.pos.set(x,0,z);player.yaw=yaw},corridor:{alchemistDoor:{x:1706,z:-12.17,yaw:Math.PI},standBefore:d=>({x:d.x,z:d.z-2.2,yaw:0})},registerSeat:(p,g,at,yaw,d)=>seats.push(d),showPicture:p=>pictures.push(p),furnish:c=>late.furnish('alchemy',c),book:{open:()=>opened.push(1)},
    arrivals:Object.fromEntries(['old','history','tales'].map(k=>['alchemy-'+k,listed('alchemy-'+k)]))});
  r.enter();assert.deepEqual(warned,[]);scene.updateMatrixWorld(true);let t=1;const w=late.rooms.alchemy;assert.ok(w);
  return {r,w,scene,interactables,notices,cards,opened,seats,pictures,kept,player,run(s,dt=.05){for(let i=0;i<s-1e-9;i+=dt){t+=dt;r.update(t)}scene.updateMatrixWorld(true)},use(k){const m=interactables.find(x=>x.userData.key===k&&x.userData.type==='late-room');assert.ok(m,k);assert.equal(late.interact(m),true);return notices.at(-1)},book:id=>interactables.find(m=>m.userData.type==='book'&&m.userData.book.id===id)}}

test('every quotation is in its book, and every “quotation” on a card is too',()=>{
  for(const [k,[id,q]] of Object.entries(S.QUOTES)){assert.ok(S.CARDS[k]&&S.SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}”`);assert.ok(S.CARDS[k][1].includes('%'),k)}
  for(const [k,[,words]] of Object.entries(S.CARDS))for(const m of words.replaceAll('%','').matchAll(/“([^”]+)”/g))assert.ok(!letters(m[1])||text(S.QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  assert.ok(text(14641).includes(letters('27 December 1666'))||/27\D{0,12}December/i.test(zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg14641.txt.gz')).toString('utf8').replace(/\s+/g,' ')),'the day the stranger came');
  assert.ok(text(14218).includes(letters('the young ones of the crow will go back to the nest')));
});

test('its shelves are full of books the library has, and its door and links are wired',()=>{
  const o=build();for(const g of o.r.catalogue()){assert.ok(g.books.length>=6,g.name);assert.equal(new Set(g.books.map(b=>b.id)).size,g.books.length)}
  for(const id of [...['old','history','tales','calf'].flatMap(k=>listed('alchemy-'+k)),...Object.values(o.r.own).flat()])assert.ok(has(id),`${id} is bundled`);assert.deepEqual([...listed('alchemy-calf')],[14641]);
  const c=read('long-corridor.js');assert.match(c,/ALCHEMIST_DOOR=\{x:branchBays\('south'\)\[2\]/);assert.match(c,/x===COMBAT_DOOR\.x\|\|x===ALCHEMIST_DOOR\.x\)continue/);assert.doesNotMatch(c,/\bex\b/,'nothing stands before it');
  const order=[...read('index.html').matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.indexOf('alchemist-room.js')>0&&order.indexOf('alchemist-room.js')<order.indexOf('late-rooms.js')&&order.indexOf('splendor-book.js')>order.indexOf('fine-books.js'));
  for(const s of ["'alchemist-room':alchemistRoom&&(()=>alchemistRoom.enter())","['alchemist-room','The Alchemist’s Laboratory']","return 'alchemist-room'",'splendorBook?.isOpen',"alchemy:'alchemist-room'"])assert.ok(game.includes(s),s);
  assert.ok(read('room-ambience.js').includes("'alchemist-room':{beds:"));assert.ok(read('exploration.js').includes("'alchemist-room':['"));
});

test('a reader can walk to everything in it, and it has two lights',()=>{
  const o=build(),{cx,cz,w:W,d:D}=o.r.room;let lights=0;o.scene.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,2);
  const step=.25,seen=new Set(),queue=[[0,D/2-1.3]];assert.ok(o.r.allowed(cx,cz+D/2-1.3));while(queue.length){const [x,z]=queue.pop(),k=Math.round(x/step)+','+Math.round(z/step);if(seen.has(k)||!o.r.allowed(cx+x,cz+z))continue;seen.add(k);for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]])queue.push([x+a,z+b])}
  const spots=[...seen].map(k=>k.split(',').map(n=>n*step)),p=new THREE.Vector3();assert.ok(spots.length>1200,String(spots.length));
  for(const m of o.interactables){m.getWorldPosition(p);if(Math.abs(p.x-cx)>W/2||Math.abs(p.z-cz)>D/2)continue;const d=Math.min(...spots.map(([a,b])=>Math.hypot(a-p.x+cx,b-p.z+cz)));assert.ok(d<2.6,`${m.userData.key||m.userData.title||m.userData.book?.title} ${d.toFixed(2)}`)}
  assert.equal(o.seats.length,2);o.r.unload();assert.equal(o.r.built,false);assert.ok(o.interactables.every(m=>m.userData.type==='alchemy-door'));
});

test('the great work goes by the recipe, and back to the crow for anyone who does not follow it',()=>{
  const o=build(),key={king:'al-king',fire:'al-bellows',wait:'al-glass'};assert.equal(S.STAGES.length,7);assert.deepEqual(new Set(S.STAGES.map(s=>s[1])).size,3);
  assert.match(o.use('al-bellows'),/fountain first/);assert.equal(o.w.uses.at(),0);for(let i=0;i<5;i++)o.use(key[S.STAGES[i][1]]);assert.equal(o.w.uses.at(),5);assert.match(o.use('al-glass'),/back to the nest/);assert.equal(o.w.uses.at(),2,'black again');assert.match(o.use('al-work'),new RegExp(S.STAGES[2][2].slice(0,20)));
  for(let i=2;i<7;i++){assert.equal(o.w.uses.done(),0);o.use(key[S.STAGES[i][1]])}assert.equal(o.w.uses.at(),7);assert.equal(o.w.uses.done(),1);assert.match(o.notices.at(-1),/one gold ring/);o.use('al-work');assert.equal(o.cards.at(-1).title,S.CARDS['al-work'][0]);o.use('al-king');assert.equal(o.w.uses.at(),1,'and it can be begun again')});

test('the letter is read by its signs, the tree grows, the scroll winds down, and the still goes off',()=>{
  const o=build();for(const [name] of S.METALS)assert.ok(S.LETTER.join(' ').includes(`{${name}}`),name);assert.match(o.use('al-letter'),/Seven signs/);for(const [name] of S.METALS)o.use('al-'+name);assert.equal(o.w.uses.read(),7);assert.equal(o.w.uses.done(),1);
  assert.ok(o.w.uses.twigs>60&&o.w.uses.twigs<2500,String(o.w.uses.twigs));o.use('al-tree');o.run(4);assert.ok(o.w.uses.tree()>.3&&o.w.uses.tree()<.7);o.run(6);assert.equal(o.w.uses.tree(),1);assert.equal(o.w.uses.done(),2);
  for(let i=0;i<3;i++)o.use('al-scroll');assert.equal(o.w.uses.stop(),3);assert.equal(o.w.uses.done(),3);o.use('al-scroll');assert.match(o.pictures.at(-1).src,/ripley/);
  o.use('al-still');o.run(2);assert.equal(o.w.uses.burst(),false);o.run(2);assert.equal(o.w.uses.burst(),true);assert.match(o.notices.at(-1),/BANG/);assert.equal(o.w.uses.done(),4);assert.equal(o.w.uses.given(),false);assert.match(o.use('al-calf'),/One sign /)});

test('after five, three knocks and an ivory box, for good',()=>{
  const all=S.WORKS.join(','),o=build();for(const [name] of S.METALS)o.use('al-'+name);for(let i=0;i<3;i++)o.use('al-scroll');o.use('al-tree');o.run(10);o.use('al-still');o.run(9);const key={king:'al-king',fire:'al-bellows',wait:'al-glass'};for(const s of S.STAGES)o.use(key[s[1]]);assert.equal(o.w.uses.given(),false);o.run(10);assert.equal(o.w.uses.given(),true);assert.match(o.notices.at(-1),/Three knocks/);assert.ok(o.book(14641));
  o.use('al-calf');o.use('al-calf');assert.equal(o.cards.at(-1).title,S.CARDS['al-calf'][0]);assert.equal(o.kept['athenaeum-alchemy-works'].split(',').length,all.split(',').length);assert.ok(build({kept:o.kept}).book(14641));assert.ok(build({shown:{calf:true}}).book(14641));assert.ok(!build().book(14641))});

test('Splendor Solis: all twenty-two paintings, each facing a page that says what is in it, and the pictures on the walls',()=>{
  const B=load('splendor-book.js','SPLENDOR_BOOK'),pages=B.FACES.filter(k=>/^\d/.test(k)),credits=JSON.parse(read('assets/splendor/splendor.json'));assert.equal(pages.length,22);
  for(const k of pages){assert.ok(B.FOLIOS[k]&&B.DRAWN['about-'+k],k);assert.ok(fs.existsSync(`assets/splendor/${k}.jpg`),k);assert.match(credits[k].file,/Harley 3469/);assert.match(credits[k].licence,/Public domain/);assert.equal(B.FACES.indexOf('about-'+k),B.FACES.indexOf(k)-1);assert.equal(B.FACES.indexOf(k)%2,0,'the painting on the right')}
  for(const k of ['002r','023r'])assert.ok(fs.existsSync(`assets/splendor/${k}-case.jpg`));const o=build();for(const k of [...Object.keys(o.r.pictures),'ripley'])for(const e of ['','-wall'])assert.ok(fs.existsSync(`assets/pictures/alchemy-${k}${e}.jpg`),k);
  o.r.interact(o.interactables.find(m=>m.userData.type==='alchemy-picture'));assert.equal(o.pictures.length,1);o.r.interact(o.interactables.find(m=>m.userData.type==='alchemy-book'));assert.equal(o.opened.length,1)});
