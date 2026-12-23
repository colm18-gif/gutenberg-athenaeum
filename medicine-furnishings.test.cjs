const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// medicine-furnishings.js: what there is to do in the Medicine Room, built for real with three.js inside the room itself.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
THREE.TextureLoader=undefined;
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):pen,apply:()=>pen,set:()=>true});
const game=fs.readFileSync('game.js','utf8'),arrivals=(()=>{const c={window:{}};vm.runInNewContext(fs.readFileSync('data/new-books.js','utf8'),c);return c.window.ATHENAEUM_NEW_BOOKS})();
const ids=key=>arrivals.filter(e=>e[4]===key).map(e=>e[0]);
function build(extra={},kept={}){const window={},warned=[],ctx={window,Math,Object,Array,String,Number,JSON,Float32Array,Set,console:{warn:(...a)=>warned.push(a)}};
  for(const f of ['medicine-furnishings.js','medicine-room.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],sounds=[],fabrica=[],player={pos:new THREE.Vector3(),radius:.42},mat=()=>new THREE.MeshStandardMaterial();
  const r=window.createMedicineRoom({THREE:{...THREE,TextureLoader:undefined},scene,MAT:{wood:mat(),darkWood:mat(),brass:mat()},player,interactables,canvasTexture:draw=>{draw(pen,512,256);return new THREE.Texture()},bookMaterial:mat,
    findBook:id=>({id,title:'Book '+id,author:'A'}),arrivals:{physic:ids('medicine-physic'),discovery:ids('medicine-discovery'),healers:ids('medicine-healers')},showNotice:t=>notices.push(t),move:(x,z)=>player.pos.set(x,0,z),registerSeat:()=>({}),vesalius:{open:()=>fabrica.push(1),folios:{}},
    furnishing:{sound:(...a)=>sounds.push(a),tone:(...a)=>sounds.push(a),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},...extra}});
  let t=1;r.update(t);r.enter();scene.updateMatrixWorld(true);assert.deepEqual(warned,[]);assert.ok(r.furnished);
  const run=s=>{for(let i=0;i<s*20;i++)r.update(t+=.05)},thing=(key,action)=>{const m=interactables.find(o=>o.userData.key===key&&(!action||o.userData.action===action));assert.ok(m,`${key} ${action||''}`);return m},use=(key,action)=>assert.equal(r.interact(thing(key,action)),true);
  return {make:window.createMedicineFurnishings,r,scene,interactables,notices,cards,opened,sounds,fabrica,player,kept,run,thing,use,at:(x,z)=>player.pos.set(r.room.cx+x,0,r.room.cz+z)}}
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),cache={};
const text=id=>cache[id]||=(()=>{const plain=`texts/pg${id}.txt`;return letters(fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();

test('every quotation is in its book, and every book is on the room’s shelves',()=>{
  const o=build(),{QUOTES,CARDS,SOURCE,AILMENTS,OWNERS,SLIDES,HERBS}=o.make,here=new Set(o.r.books.map(b=>b.userData.book.id));
  const says=(id,q)=>{assert.ok(text(id).includes(letters(q)),`“${q}” is in pg${id}`);assert.ok(here.has(id)&&SOURCE[id],`${id} is in the room`)};
  for(const [k,[id,q]] of Object.entries(QUOTES)){says(id,q);assert.ok(CARDS[k][1].includes('%'),k);for(const m of CARDS[k][1].replace('%',q).matchAll(/“([^”]+)”/g))says(id,m[1])}
  for(const [,answers] of AILMENTS){assert.equal(answers.length,2);for(const [id,q] of answers)says(id,q)}
  for(const [,q] of OWNERS)says(53557,q);for(const [,line,[id,q]] of SLIDES)for(const m of line.replace('%',q).matchAll(/“([^”]+)”/g))says(id,m[1]);
  for(const h of HERBS)assert.ok(text(49513).includes(letters(h)),`${h} is in Culpeper`);
});

test('the facts on the cards and notices are in the books',()=>{
  const must={67065:['half an hour','Galen'],72894:['Thursday, 7th September','Hampstead','flight of the population'],77842:['Delft','daughter'],12439:['is as nothing'],423:['two in the morning','flannel petticoat'],65496:['copied on parchment','October 20, 1847'],24886:['1775','old woman in Shropshire','twenty or more different herbs'],53557:['The arms of these celebrated Physicians are engraved on the head']};
  for(const [id,all] of Object.entries(must))for(const w of all)assert.ok(text(id).includes(letters(w)),`${w}: pg${id}`);
});

test('the board gives Dr Snow’s own figures, day by day',()=>{
  const {ATTACKS,HANDLE}=build().make,s=zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg72894.txt.gz')).toString('utf8'),table=s.slice(s.indexOf('TABLE I.'),s.indexOf('Date unknown')).split('\n').map(l=>l.match(/(\d+)\D+(\d+)\D+(\d+)\D*$/)).filter(Boolean).map(m=>[+m[1],+m[2]]),from=table.findIndex(([d])=>d===29);
  assert.deepEqual(Array.from(ATTACKS),table.slice(from,from+ATTACKS.length).map(r=>r[1]));assert.equal(table[from+HANDLE][0],8,'the handle came off on the 8th');
});

test('everything can be used, then looked at, and opens its book',()=>{
  const o=build(),{QUOTES}=o.make;
  for(const [k,x,z] of [['heart',5,-4],['window',-5,-4],['lamp',1.8,5]]){o.at(x,z);const n=o.notices.length;o.use(k);assert.equal(o.notices.length,n+1);assert.equal(o.thing(k).userData.action,'LOOK');o.run(2);o.use(k);assert.equal(o.cards.at(-1).text.includes('%'),false);o.cards.at(-1).go();assert.deepEqual(Array.from(o.opened.at(-1)),Array.from(QUOTES[k]))}
  assert.ok(o.r.furnished.state().heart.flow>0);assert.ok(o.r.furnished.state().window>.5);o.run(48);assert.equal(o.thing('heart').userData.action,'START THE HEART');assert.ok(o.r.furnished.state().window<.05,'the window comes down again');
  for(const k of ['letter','foxglove']){o.use(k);o.cards.at(-1).go();assert.equal(o.opened.at(-1)[0],QUOTES[k][0])}
  o.use('bones');o.cards.at(-1).go();assert.equal(o.fabrica.length,1);
  for(let i=0;i<13;i++){o.use('dial');o.run(1);assert.equal(o.r.furnished.state().dial,i%6);assert.match(o.cards.at(-1).text,/None of this is advice/)}
  const seen=new Set();for(let i=0;i<3;i++){o.use('lens');o.run(2);seen.add(o.r.furnished.state().lens)}assert.equal(seen.size,3);
  o.scene.traverse(m=>{for(const v of [m.position.x,m.position.y,m.position.z,m.rotation.x,m.scale.x])assert.ok(Number.isFinite(v))});
});

test('the pump: twice pumped, then the handle, then the rest of the count, and it is put back',()=>{
  const o=build();o.at(3,-.3);o.use('pump','PUMP');o.run(3);o.use('pump','PUMP');o.run(3);assert.equal(o.r.furnished.state().pump.grown,o.make.HANDLE);
  o.use('pump','TAKE OFF THE HANDLE');o.run(8);assert.ok(o.r.furnished.state().pump.grown>=o.make.ATTACKS.length);o.run(55);assert.equal(o.r.furnished.state().pump.grown,o.make.HANDLE);o.thing('pump','PUMP');
});

test('the closet raps three times, and three knocks open it for good',()=>{
  const o=build();o.at(5.6,4.6);const before=o.sounds.length;o.run(12);assert.equal(o.sounds.length,before+3,'three raps');assert.equal(o.thing('cane').visible,false);
  for(let i=0;i<3;i++){assert.equal(o.r.furnished.state().closet,false);o.use('closet')}
  assert.equal(o.r.furnished.state().closet,true);assert.equal(o.kept['athenaeum-medicine-cane'],'1');assert.equal(o.thing('cane').visible,true);
  for(const [who] of o.make.OWNERS){o.use('cane');assert.ok(o.notices.at(-1).includes(who))}o.use('cane');o.cards.at(-1).go();assert.equal(o.opened.at(-1)[0],53557);
  assert.equal(build({},{'athenaeum-medicine-cane':'1'}).r.furnished.state().closet,true);assert.equal(build({shown:true}).r.furnished.state().closet,true);
});

test('a reader can walk from the door to everything, to both other doors, and to every shelf; and all of it is freed',()=>{
  const o=build(),{r}=o,{cx,cz}=r.room,seen=new Set(),todo=[[0,56]];while(todo.length){const [x,z]=todo.pop(),k=x+','+z;if(seen.has(k)||!r.allowed(cx+x/10,cz+z/10))continue;seen.add(k);todo.push([x+1,z],[x-1,z],[x,z+1],[x,z-1])}
  const reach=(x,z,d,what)=>assert.ok([...seen].some(k=>{const [a,b]=k.split(',').map(v=>v/10);return Math.hypot(a-x,b-z)<d}),what);
  for(const p of r.furnished.picks){const v=p.meshes[0].getWorldPosition(new THREE.Vector3());reach(v.x-cx,v.z-cz,1.9,p.key)}
  reach(-7,3,.8,'the Naturalist’s Cabinet');reach(6,6.1,.6,'the Long Gallery');for(const b of r.books)reach(b.position.x-cx,b.position.z-cz,1.6,'a book');
  let lights=0;o.scene.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,1,'no light added');
  o.player.pos.set(0,0,0);for(let t=1000;t<1002;t++)r.update(t);assert.equal(r.built,false);assert.equal(o.interactables.some(i=>i.userData.type==='medicine-use'),false);
});

test('it is loaded, wired in, and written down',()=>{
  const html=fs.readFileSync('index.html','utf8');assert.ok(html.indexOf("startupScript('medicine-furnishings.js')")>0&&html.indexOf("startupScript('medicine-furnishings.js')")<html.indexOf("startupScript('medicine-room.js')"));
  assert.match(game,/has\('cane'\)/);assert.match(fs.readFileSync('CLAUDE.md','utf8'),/medicine-furnishings\.js/);
});
