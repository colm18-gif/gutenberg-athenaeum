const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// language-rooms.js: the six language rooms of the International Wing, built for real with three.js inside the wing itself.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:40}):pen,apply:()=>pen,set:()=>true});
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const shelves=[...load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),...load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING')],resolved=load('data/new-books-resolved.js','ATHENAEUM_NEW_BOOKS_RESOLVED').books;
const LANG={spanish:'es',portuguese:'pt',french:'fr',italian:'it',latin:'la',chinese:'zh'},KEYS=Object.keys(LANG);
const idOf=e=>resolved[`${e[1]} [${LANG[e[4]]}]`]?.id??resolved[e[1]]?.id??e[0],idsOf=room=>shelves.filter(e=>e[4]===room).map(idOf).filter(Number.isInteger);
const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
function build(key,{kept={},shown=false,calm=false}={}){const window={localStorage:{getItem:()=>null}},warned=[],ctx={window,Math,Date,JSON,Set,Map,Object,Array,Number,String,Float32Array,location:{search:''},setTimeout:()=>0,console:{warn:(...a)=>warned.push(a.map(String).join(' '))}};
  for(const f of ['language-rooms.js','international-wing.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],seats=[],player={pos:new THREE.Vector3(),radius:.42},mat=()=>new THREE.MeshStandardMaterial();
  const wing=window.createInternationalWing({THREE,scene,MAT:{wood:mat(),darkWood:mat(),brass:mat()},player,interactables,canvasTexture:(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},bookMaterial:mat,showNotice:t=>notices.push(t),tone(){},
    findBook:id=>({id,title:'Book '+id,author:'A'}),arrivals:idsOf,move:(x,z)=>player.pos.set(x,0,z),registerSeat:(parts,g,eye,yaw,o)=>{seats.push(o);return o},
    storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},furnishing:{sound(){},showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),calm:()=>calm,shown}});
  let t=1;wing.update(t);wing.enter(key);wing.update(t);scene.updateMatrixWorld(true);assert.deepEqual(warned,[]);
  const room=wing.usesOf(key),run=s=>{for(let i=0;i<s*20;i++)wing.update(t+=.05)},thing=k=>{const m=interactables.find(o=>o.userData.key===k&&o.userData.type==='intl-room');assert.ok(m,k);return m},use=k=>assert.equal(wing.interact(thing(k)),true);
  return {make:window.createLanguageRooms,wing,scene,interactables,notices,cards,opened,seats,player,kept,room,run,thing,use,state:k=>room.uses[k](),far:()=>{player.pos.set(0,0,0);run(40)}}}
const letters=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,''),cache={};
const text=id=>cache[id]||=(()=>{const plain=`texts/pg${id}.txt`;return letters(fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const has=(id,q)=>assert.ok(text(id).includes(letters(q)),`“${q}” is in pg${id}`);

test('every quotation is in its book, and every book is on its room’s own shelves',()=>{
  const {QUOTES,CARDS,BEGINNINGS,LOTS,CHARACTERS}=build('latin').make,all=new Set(KEYS.flatMap(idsOf)),pt=new Set(idsOf('portuguese'));
  for(const [k,[id,q]] of Object.entries(QUOTES)){has(id,q);assert.ok(all.has(id),`${k}: ${id} is in the wing`)}
  for(const [k,[,said,,q]] of Object.entries(CARDS)){assert.ok(QUOTES[q],k);for(const m of said.matchAll(/“([^”]+)”/g))for(const part of m[1].split('…'))assert.ok(Object.values(QUOTES).some(([,w])=>letters(w).includes(letters(part))),`${k}: ${m[1]}`)}
  for(const [id,q,title] of BEGINNINGS){has(id,q);assert.ok(pt.has(id),title);const at=text(id).indexOf(letters(q));assert.ok(at/text(id).length<.12,`${title} begins with it (${at})`)}
  assert.ok(idsOf('latin').includes(227));for(const [l] of LOTS)has(227,l);
  has(23912,CHARACTERS.map(c=>c[0]).join(''));
});

test('each room is made to look like nowhere else, and adds no light of its own',()=>{
  const {LOOKS}=build('french').make;for(const part of ['wall','wood','floor','ceiling','seat'])assert.equal(new Set(KEYS.map(k=>String(LOOKS[k][part]))).size,6,part);
  for(const key of KEYS){const o=build(key);let lights=0;o.room.root.traverse(m=>{if(m.isLight)lights++});assert.ok(o.room.picks.length>=2,key);assert.equal(lights,0,`${key}: only the wing’s own two lamps`)}
  assert.match(game,/has\('barcarrota'\)/);assert.ok(html.indexOf("'language-rooms.js'")<html.indexOf("'international-wing.js'"));
});

test('everything in every room can be used, and a card opens its book at words that are in it',()=>{
  for(const key of KEYS)for(const calm of [false,true]){const o=build(key,{calm});for(const p of [...o.room.picks]){for(let i=0;i<4;i++){const said=o.notices.length+o.cards.length;o.use(p.key);o.run(i%2?4:30);assert.ok(o.notices.length+o.cards.length>=said,p.key)}assert.ok(o.notices.length+o.cards.length>0)}
    for(const c of o.cards)c.go();for(const [id,q] of o.opened)has(id,q);const here=new Set(idsOf(key));for(const [id] of o.opened)assert.ok(here.has(id),`${key} ${id}`)}
});

test('what the things do: giants, tiles, a town, a nose, a lot and a character',()=>{
  let o=build('spanish');o.use('molinos');assert.equal(o.state('giants'),true);o.run(16);assert.equal(o.state('giants'),false);
  o=build('portuguese');o.use('azulejos');o.run(4);assert.equal(o.state('tiles'),1);o.use('louro');assert.match(o.notices.at(-1),/Que livro é\?/);o.use('louro');assert.equal(o.cards.at(-1).title,'Os Lusíadas');assert.ok(o.seats.some(s=>/rede/.test(s.title)));
  o=build('french');o.use('madeleine');o.run(8);assert.ok(o.state('town')>.95);o.run(26);assert.ok(o.state('town')<.05);o.use('corbeau');o.run(1);assert.equal(o.state('cheese'),'fox');o.run(25);assert.equal(o.state('cheese'),'crow','the crow has found another');
  o=build('italian');for(const [,,,lie] of o.make.LIES){const was=o.state('nose');o.use('pinocchio');assert.ok(lie?o.state('nose')>was:o.state('nose')<was)}
  o=build('latin');o.use('sortes');o.run(2);const l=o.make.LOTS[o.state('lot')];assert.ok(o.notices.at(-1).includes(l[0])&&o.notices.at(-1).includes(l[1]));
  o=build('chinese');for(const [l] of o.make.CHARACTERS){o.use('brush');assert.equal(o.state('character'),l);o.run(3)}assert.match(o.notices.at(-1),/天地玄黃/);
});

test('the secret: the third knock finds Lazarillo behind the wall, for good',()=>{
  const o=build('spanish');o.use('pared');o.use('pared');assert.equal(o.kept['athenaeum-spanish-wall'],undefined);o.use('pared');assert.equal(o.kept['athenaeum-spanish-wall'],'1');assert.equal(o.state('wall'),true);
  o.use('pared');o.cards.at(-1).go();assert.equal(o.opened.at(-1)[0],320);assert.equal(build('spanish',{kept:o.kept}).state('wall'),true);assert.equal(build('spanish',{shown:true}).state('wall'),true);
});

test('a reader can walk to everything and to every door, and a room leaves nothing behind',()=>{
  const places={spanish:[[9.5,0],[4.3,5.8]],portuguese:[[9.5,.5],[-7.2,4],[7.6,-1.8]],french:[[-8,6],[-4.2,-.4],[10.4,0]],italian:[[9.5,0],[-5.2,1.2],[5,6]],latin:[[10.6,0],[10.6,-4.4],[-8,3],[-6,1.2],[0,3.5]],chinese:[[9.5,0],[-5.2,1.4]]};
  for(const key of KEYS){const o=build(key),{cx,cz}=o.wing.rooms[key],k=(x,z)=>`${Math.round(x*5)},${Math.round(z*5)}`,start=[cx,cz+5.8],seen=new Set([k(...start)]),queue=[start];assert.equal(o.wing.allowed(...start),true,key);
    while(queue.length){const [x,z]=queue.shift();for(const [dx,dz] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){const n=k(x+dx,z+dz);if(!seen.has(n)&&o.wing.allowed(x+dx,z+dz)){seen.add(n);queue.push([x+dx,z+dz])}}}
    for(const [x,z] of [...places[key],[0,-5.8],[-10,-3]])assert.ok(seen.has(k(cx+x,cz+z)),`${key} ${x},${z}`);
    o.far();assert.equal(o.wing.isBuilt(key),false);assert.ok(!o.interactables.some(m=>m.userData.type==='intl-room'))}
});
