// The Fighting School (combat-room.js, messer-book.js): built for real with Three.js and late-rooms.js's workshop. Its door
// and sign-post in the Long Corridor's north branch, its five lessons and what is under the cloth, the helmets, the two
// figures, a reader's walk to everything there, the fight book's pages, and every quotation in the book it is given to.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):k===Symbol.toPrimitive?()=>0:pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),game=read('game.js'),letters=s=>s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g,'');
const cache={},text=id=>cache[id]||=(()=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(read(file),c);return c.window[name]};
const S=load('combat-room.js','ATHENAEUM_COMBAT_FURNISHINGS'),arrivals=load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),listed=k=>arrivals.filter(e=>e[4]===k).map(e=>e[0]);
const DOOR={x:1694,z:-12.17,yaw:Math.PI},near=THREE.TextureLoader;
function build({kept={},shown={},calm=false}={}){
  const warned=[],window={},store={getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},ctx={window,console:{warn:(...a)=>warned.push(a.join(' '))},Math,Date,Float32Array,setTimeout:()=>0};vm.createContext(ctx);for(const f of ['period-finish.js','combat-figures.js','combat-room.js','late-rooms.js'])vm.runInContext(read(f),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],seats=[],pictures=[],M=()=>new THREE.MeshStandardMaterial(),player={pos:new THREE.Vector3(),radius:.42,yaw:0},canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},showNotice=n=>notices.push(n),findBook=id=>({id,title:'Book '+id,author:'Somebody'});
  const late=window.createLateRooms({THREE,MAT:{darkWood:M()},interactables,canvasTexture,showNotice,findBook,bookMaterial:M,showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),calm:()=>calm,storage:store,shown});
  const T=Object.assign(Object.create(null),THREE,{TextureLoader:function(){return {load(){}}}}),fight=[];
  const r=window.createCombatRoom({THREE:T,scene,MAT:{},player,interactables,canvasTexture,bookMaterial:M,findBook,showNotice,move:(x,z,yaw)=>{player.pos.set(x,0,z);player.yaw=yaw},corridor:{combatDoor:DOOR,combatPost:{x:1698.2,z:-13.5},standBefore:d=>({x:d.x,z:d.z-2.2,yaw:0})},registerSeat:(p,g,at,yaw,d)=>seats.push({p,d}),showPicture:p=>pictures.push(p),furnish:c=>late.furnish('combat',c),book:{open:()=>fight.push(1)},eye:()=>new THREE.Vector3(player.pos.x,1.7,player.pos.z),
    arrivals:Object.fromEntries(['arms','sword','chronicles','tales'].map(k=>['combat-'+k,listed('combat-'+k)]))});
  r.enter();assert.deepEqual(warned,[]);scene.updateMatrixWorld(true);let t=1;const w=late.rooms.combat;assert.ok(w);
  return {r,w,late,scene,interactables,notices,cards,opened,seats,pictures,fight,kept,player,run(s,dt=.05){for(let i=0;i<s-1e-9;i+=dt){t+=dt;r.update(t)}scene.updateMatrixWorld(true)},use(k){const m=interactables.find(x=>x.userData.key===k&&x.userData.type==='late-room');assert.ok(m,k);assert.equal(late.interact(m),true);return notices.at(-1)},book:id=>interactables.find(m=>m.userData.type==='book'&&m.userData.book.id===id)}}

test('every quotation is in its book, and every “quotation” on a card is too',()=>{
  for(const [k,[id,q]] of Object.entries(S.QUOTES)){assert.ok(S.CARDS[k]&&S.SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}”`);assert.ok(S.CARDS[k][1].includes('%'),k)}
  for(const [k,[,words]] of Object.entries(S.CARDS))for(const m of words.replaceAll('%','').matchAll(/“([^”]+)”/g))assert.ok(!letters(m[1])||text(S.QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  assert.ok(text(996).includes(letters('Here knights eat and sleep, and die in their beds')),'and Tirant is the book the priest saves');
});

test('its shelves are full of books the library has, and its door, sign-post and links are wired',()=>{
  const o=build();for(const g of o.r.catalogue()){assert.ok(g.books.length>=3,g.name);assert.equal(new Set(g.books.map(b=>b.id)).size,g.books.length)}
  for(const id of [...['arms','sword','chronicles','tales','challenge'].flatMap(k=>listed('combat-'+k)),...Object.values(o.r.own).flat()])assert.ok(fs.existsSync(`texts/bundled-gzip/pg${id}.txt.gz`)||fs.existsSync(`texts/pg${id}.txt`),`${id} is bundled`);
  assert.deepEqual([...listed('combat-challenge')],[378]);const c=read('long-corridor.js');assert.match(c,/COMBAT_DOOR=\{x:branchBays\('south'\)\[1\]/);assert.match(c,/if\(x===COMBAT_DOOR\.x/);assert.match(c,/works\(COMBAT_POST\.x,COMBAT_POST\.z/);
  const order=[...read('index.html').matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert.ok(order.indexOf('combat-figures.js')<order.indexOf('combat-room.js')&&order.indexOf('combat-room.js')<order.indexOf('late-rooms.js')&&order.indexOf('messer-book.js')>order.indexOf('fine-books.js'));
  for(const s of ["'combat-room':combatRoom&&(()=>combatRoom.enter())","['combat-room','The Fighting School']","return 'combat-room'","messerBook?.isOpen","combat:'combat-room'"])assert.ok(game.includes(s),s);
  assert.ok(read('room-ambience.js').includes("'combat-room':{beds:"));assert.ok(read('exploration.js').includes("'combat-room':['"));
});

test('a reader can walk to everything in it, and it has two lights',()=>{
  const o=build(),{cx,cz,w:W,d:D}=o.r.room;let lights=0;o.scene.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,2);
  const step=.25,seen=new Set(),queue=[[0,D/2-1.3]];assert.ok(o.r.allowed(cx,cz+D/2-1.3));while(queue.length){const [x,z]=queue.pop(),k=Math.round(x/step)+','+Math.round(z/step);if(seen.has(k)||!o.r.allowed(cx+x,cz+z))continue;seen.add(k);for(const [a,b] of [[step,0],[-step,0],[0,step],[0,-step]])queue.push([x+a,z+b])}
  const spots=[...seen].map(k=>k.split(',').map(n=>n*step)),p=new THREE.Vector3();assert.ok(spots.length>1200,String(spots.length));
  for(const m of o.interactables){m.getWorldPosition(p);if(Math.abs(p.x-cx)>W/2||Math.abs(p.z-cz)>D/2)continue;const d=Math.min(...spots.map(([a,b])=>Math.hypot(a-p.x+cx,b-p.z+cz)));assert.ok(d<3.4,`${m.userData.key||m.userData.title||m.userData.book?.title} ${d.toFixed(2)}`)}
  assert.equal(o.seats.length,2);o.r.unload();assert.equal(o.r.built,false);assert.ok(o.interactables.every(m=>m.userData.type==='combat-door'));
});

test('the scholars go through four guards and a parry, and their hands go where the pose says',()=>{
  const o=build();assert.deepEqual([...S.GUARDS].map(g=>g[0]),['luginsland','pastei','stier','eber','cut']);let high;for(let i=0;i<4;i++){o.use('guards');o.run(1.5);if(i===0)high=o.w.uses.figures()[0].y;if(i===1)assert.ok(high-o.w.uses.figures()[0].y>.4,'the watch-tower is high and the bastion low')}
  assert.equal(o.w.uses.lessons(),0);assert.match(o.use('guards'),/Entrüsthaw/);assert.equal(o.w.uses.lessons(),1);o.run(6);o.use('guards');assert.equal(o.fight.length,1,'then LOOK opens the book')});

// combat-figures.js: shaped plates and carved wood in place of tubes and balls, and light enough for a phone.
test('the figures: every piece of the harness is sound, sits on the man, and none is heavy',()=>{
  const F=load('combat-figures.js','createCombatFigures')({THREE}),faces=g=>g.index.count/3,sum=o=>Object.values(o).reduce((n,g)=>n+faces(g),0),box=new THREE.Box3();
  assert.deepEqual([...F.PIECES],['feet','shins','thighs','mail','breast','arms','hands','helm']);
  const sound=(g,name)=>{for(const k of ['position','normal','uv','color'])assert.ok(g.attributes[k]&&[...g.attributes[k].array].every(Number.isFinite),`${name} ${k}`);assert.ok(g.index.array.every(i=>i<g.attributes.position.count),name)};
  for(const pose of [F.STAND,F.HOLD]){const all=[F.dummy(pose),...Object.values(F.harness(pose))];for(const o of all)for(const [k,g] of Object.entries(o))sound(g,k);assert.ok(all.reduce((n,o)=>n+sum(o),0)<66000);
    const one=F.merge(all);assert.deepEqual(Object.keys(one).sort(),['mail','plain','steel','wood']);for(const [k,g] of Object.entries(one))sound(g,'merged '+k);one.steel.computeBoundingBox();box.copy(one.steel.boundingBox);assert.ok(box.min.y>-.01&&box.max.y>1.76&&box.max.y<1.86,'he stands on the ground and is a man’s height');assert.ok(Math.abs(box.min.x+box.max.x)<.02,'the same on both sides')}
  const S=F.scholar();let n=0;for(const [k,g] of Object.entries(S)){sound(g,k);n+=faces(g)}assert.ok(n<17000,String(n));for(const k of ['thigh','shin','upper','lower']){S[k].computeBoundingBox();const b=S[k].boundingBox;assert.ok(Math.abs(b.min.y+.5)<.03&&Math.abs(b.max.y-.5)<.03,k+' is one unit long, to be stretched')}
});

test('the suit of armour in the corridor is made when a reader comes in, in a few pieces, behind its board',()=>{
  const o=build(),post=o.scene.getObjectByName('combat-post'),worn=()=>post.children.filter(m=>m.name==='armour');assert.equal(worn().length,0,'nobody is in the corridor');
  o.player.pos.set(1700,0,8);o.run(1);assert.equal(worn().length,4);o.run(1);assert.equal(worn().length,4,'once');assert.ok(o.interactables.some(m=>m.parent===post&&m.userData.type==='combat-door'));let lights=0;post.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,0)});

test('the harness goes on in one order, the axe outweighs the book, and the bag comes round',()=>{
  const o=build();for(let i=1;i<=8;i++){o.use('harness');assert.equal(o.w.uses.worn(),i)}assert.equal(o.w.uses.lessons(),1);
  for(let i=0;i<3;i++){o.use('weigh');o.run(4);assert.ok(o.w.uses.tilt()<0,'the book is heavier')}o.use('weigh');o.run(4);assert.ok(o.w.uses.tilt()>0);assert.equal(o.w.uses.lessons(),2);
  o.use('quintain');o.run(3);assert.equal(o.w.uses.lessons(),2,'nobody learns by standing there');assert.match(o.notices.at(-1),/duck/);o.use('quintain');o.run(.3);o.use('quintain');o.run(2);assert.equal(o.w.uses.lessons(),3)});

test('a helmet narrows the view, and comes off again',()=>{
  const o=build();for(const [k,,,[lo,hi]] of S.HELMETS){assert.ok(lo<hi);o.use('helmet-'+k);assert.equal(o.w.uses.inside(),k);o.run(1);o.use('helmet-'+k);assert.equal(o.w.uses.inside(),null)}o.use('helmet-great');o.run(13);assert.equal(o.w.uses.inside(),null,'and by itself');o.use('helmet-great');o.r.leave();o.run(.2);assert.equal(o.w.uses.inside(),null,'and at the door')});

test('after five lessons the cloth falls from a barber’s basin, for good',()=>{
  const o=build();assert.match(o.use('cloth'),/Five lessons/);assert.equal(o.cards.length,0);for(let i=0;i<5;i++){o.use('guards');o.run(1)}for(let i=0;i<8;i++)o.use('harness');for(let i=0;i<4;i++)o.use('weigh');o.use('quintain');o.run(.2);o.use('quintain');o.run(2);assert.match(o.use('cloth'),/One lesson/);for(let i=0;i<3;i++){o.use('bow');o.run(1.4)}assert.equal(o.w.uses.arrows(),3);assert.equal(o.w.uses.lessons(),5);assert.equal(o.w.uses.given(),false);o.run(9);assert.equal(o.w.uses.given(),true);assert.ok(o.book(378));
  o.use('cloth');o.use('cloth');assert.equal(o.cards.at(-1).title,S.CARDS.basin[0]);assert.ok(build({kept:o.kept}).book(378));assert.ok(build({shown:{tirant:true}}).book(378));assert.ok(!build().book(378))});

test('the fight book: twelve pages as real openings, each in the repository, and the whole of it a button away',()=>{
  const B=load('messer-book.js','MESSER_BOOK'),pages=B.FACES.filter(k=>/^\d/.test(k)),credits=JSON.parse(read('assets/fight/fight.json'));assert.equal(pages.length,12);
  for(const k of pages){assert.ok(B.FOLIOS[k],k);assert.ok(fs.existsSync(`assets/fight/${k}.jpg`),k);assert.ok(credits[k].scanPage===B.whole.pageFor(k),k);assert.match(credits[k].licence,/Public domain/)}
  for(let i=0;i<pages.length;i+=2){assert.match(pages[i],/v$/);assert.equal(Number(pages[i+1].slice(0,3)),Number(pages[i].slice(0,3))+1);assert.equal(B.FACES.indexOf(pages[i])%2,1,'a verso on the left')}
  for(const k of ['001v','002r'])assert.ok(fs.existsSync(`assets/fight/${k}-case.jpg`));for(const [,n] of B.whole.marks)assert.ok(n>=1&&n<=B.whole.pages);
  const o=build();for(const [k,p] of Object.entries(o.r.pictures)){assert.ok(fs.existsSync(`assets/talhoffer/${k}.jpg`)&&fs.existsSync(`assets/talhoffer/${k}-case.jpg`),k);assert.ok(Math.abs(p.x)>1.9)}o.r.interact(o.interactables.find(m=>m.userData.type==='combat-picture'));assert.equal(o.pictures.length,1)});
