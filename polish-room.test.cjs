const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// polish-room.js: the Polish Reading Room, built for real with three.js inside the International Wing.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:40}):pen,apply:()=>pen,set:()=>true});
const load=(file,name)=>{const c={window:{}};vm.runInNewContext(fs.readFileSync(file,'utf8'),c);return c.window[name]};
const shelves=[...load('data/new-books.js','ATHENAEUM_NEW_BOOKS'),...load('data/new-books-wing.js','ATHENAEUM_NEW_BOOKS_WING')],resolved=load('data/new-books-resolved.js','ATHENAEUM_NEW_BOOKS_RESOLVED').books;
const mine=shelves.filter(e=>/^polish/.test(e[4])),found=e=>resolved[e[4]==='polish-english'?e[1]:`${e[1]} [pl]`];
const books=mine.filter(found).map(e=>({id:found(e).id,title:e[1],author:e[2],room:e[4]})),idsOf=room=>books.filter(b=>b.room===room).map(b=>b.id);
const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8'),P=load('polish-room.js','ATHENAEUM_POLISH_ROOM'),pictures=JSON.parse(fs.readFileSync('assets/pictures/pictures.json','utf8'));
function build({kept={},spider=false,calm=false}={}){const window={localStorage:{getItem:()=>null}},warned=[],ctx={window,Math,Date,JSON,Set,Map,Object,Array,Number,String,Float32Array,location:{search:''},setTimeout:()=>0,console:{warn:(...a)=>warned.push(a.map(String).join(' '))}};
  for(const f of ['polish-room.js','language-rooms.js','international-wing.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],shown=[],tones=[],player={pos:new THREE.Vector3(),radius:.42},mat=()=>new THREE.MeshStandardMaterial();
  const wing=window.createInternationalWing({THREE,scene,MAT:{wood:mat(),darkWood:mat(),brass:mat()},player,interactables,canvasTexture:(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},bookMaterial:mat,showNotice:t=>notices.push(t),tone:(...a)=>tones.push(a),
    findBook:id=>books.find(b=>b.id===id),arrivals:idsOf,move:(x,z)=>player.pos.set(x,0,z),registerSeat:(parts,g,eye,yaw,o)=>o,storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},
    furnishing:{sound(){},showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),calm:()=>calm,spider,showPicture:p=>shown.push(p),playSample:()=>false}});
  let t=1;wing.update(t);wing.enter('polish');wing.update(t);scene.updateMatrixWorld(true);assert.deepEqual(warned,[]);
  const room=wing.usesOf('polish'),run=s=>{for(let i=0;i<s*20;i++)wing.update(t+=.05)},thing=k=>{const m=interactables.find(o=>o.userData.key===k&&o.userData.type==='intl-room');assert.ok(m,k);return m},use=k=>assert.equal(wing.interact(thing(k)),true);
  return {wing,scene,interactables,notices,cards,opened,shown,tones,player,kept,room,run,thing,use,state:k=>room.uses[k](),bookOf:title=>interactables.find(o=>o.userData.type==='book'&&o.userData.book.title===title)}}
const letters=s=>s.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
const textOf=id=>{const plain=`texts/pg${id}.txt`;return letters(fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))};

test('every book found its text, each on its shelf, and every quotation is in its book',()=>{
  for(const e of mine)assert.ok(found(e)?.id,`${e[1]} has a text`);
  assert.ok(idsOf('polish').length>=28&&idsOf('polish').length<=37,`${idsOf('polish').length} on the racks (36, and one on the lectern)`);assert.equal(idsOf('polish-irish').length,6);assert.equal(idsOf('polish-short').length,6);assert.equal(idsOf('polish-english').length,6);assert.equal(idsOf('polish-moon').length,1);
  for(const [k,[id,q]] of Object.entries(P.QUOTES)){const n=Number.isInteger(id)?id:books.find(b=>b.title===id)?.id;assert.ok(textOf(n).includes(letters(q)),`${k}: “${q}”`)}
  for(const [k,c] of Object.entries(P.CARDS)){for(const m of c[1].matchAll(/„([^”]+)”/g))assert.ok(Object.values(P.QUOTES).some(([,q])=>q===m[1]),`${k}: „${m[1]}”`);assert.ok(P.QUOTES[c[3]],k)}
  for(const [k,[title]] of Object.entries(P.TITLED))assert.ok(books.some(b=>b.title===title),`${k} opens ${title}`);
});
test('the notes are Polish, with an English one for each, and say what the texts are',()=>{
  const en=load('data/new-books-wing.js','ATHENAEUM_NOTES_EN');
  for(const [,title,,,room,note] of mine){assert.ok(note.split(/[.!?][”»)]?\s+(?=[A-ZĄĆĘŁŃÓŚŹŻ„“])/).length>=3,`${title}: three sentences`);if(room!=='polish-english'){assert.match(note,/[ąćęłńóśźż]/,title);assert.ok(en[title],title)}}
  assert.ok(mine.every(([,title,author])=>!/Dostoj|Tołst|Puszkin|Gogol/.test(title+author)),'no Russian literature');
});
test('the window opens on the trumpet call, and shuts itself afterwards',()=>{
  const o=build();o.use('window');o.run(4);assert.ok(o.state('window')>.9);assert.ok(o.tones.length>=8,'played on the synthesiser when there is no recording');assert.match(o.notices.at(-1),/1928/);o.run(45);assert.ok(o.state('window')<.05);
  assert.ok(fs.existsSync('assets/audio/polish-hejnal.ogg'));assert.match(game,/polishHejnal:\{src:'assets\/audio\/polish-hejnal\.ogg'[^}]*lazy:true/);
});
test('the devil is given three tasks and flees; then the spider comes, and Twardowski’s book with it, for good',()=>{
  const o=build();assert.equal(o.state('spider'),5.5);assert.ok(!o.bookOf('Pan Twardowski'));
  for(let i=1;i<=5;i++){o.use('mirror');if(o.cards.length){o.cards.length=0;o.use('mirror')}assert.equal(o.state('mirror'),i);assert.equal(o.state('fled'),i===5);o.run(26)}
  o.run(8);assert.ok(Math.abs(o.state('spider')-1.75)<.05,'within reach');o.use('spider');assert.equal(o.kept['athenaeum-polish-moon'],'1');assert.ok(o.bookOf('Pan Twardowski'));assert.match(o.notices.at(-1),/Księżyc/);o.run(8);assert.ok(o.state('spider')>5.4,'and up again');
  assert.ok(build({kept:{'athenaeum-polish-moon':'1'}}).bookOf('Pan Twardowski'));assert.ok(build({spider:true}).bookOf('Pan Twardowski'));assert.match(game,/has\('spider'\)/);
});
test('Copernicus: with the Sun in the middle the planets’ paths are circles, and with the Earth they are not',()=>{
  const o=build(),lines=[];o.scene.traverse(m=>{if(m.isLine)lines.push(m)});assert.equal(lines.length,4);
  const round=l=>{const p=l.geometry.attributes.position.array;let lo=9,hi=0;for(let i=0;i<p.length;i+=3){const r=Math.hypot(p[i],p[i+2]);lo=Math.min(lo,r);hi=Math.max(hi,r)}return [lo,hi]};
  for(const l of lines.slice(0,3)){const [lo,hi]=round(l);assert.ok(hi-lo>.1,'a rosette');assert.ok(hi<.8,'on the table')}
  o.use('copernicus');o.run(5);assert.equal(o.state('sun'),1);for(const l of lines){const [lo,hi]=round(l);assert.ok(hi-lo<1e-5,'a circle')}
});
test('seven pins for Ireland and Poland, each with its source, and the pictures are the ones fetched',()=>{
  const o=build();assert.equal(P.PINS.length,7);
  for(const p of P.PINS){o.use('pin-'+p.key);const c=o.cards.at(-1);assert.ok(c.text.includes(p.text)&&c.text.includes(p.en),'in Polish, then in English');assert.ok(c.url?.startsWith('https://en.wikipedia.org/')||p.book===27057,p.key);assert.ok([p.from,p.to].some(([x])=>x<-5.5)&&[p.from,p.to].some(([x])=>x>14),`${p.key} joins the two countries`)}
  assert.equal(o.state('pins'),7);
  const keys=o.interactables.map(m=>m.userData.key).filter(k=>/^picture-/.test(k));assert.equal(new Set(keys).size,7);for(const k of keys){const n=k.slice(8);assert.ok(pictures[n],n);assert.match(pictures[n].licence,/public domain/i);assert.ok(fs.existsSync(`assets/pictures/${n}-wall.jpg`));o.use(k);assert.ok(fs.existsSync(o.shown.at(-1).src))}
});
test('everything can be used again and again, with less motion too, and no light was added',()=>{
  for(const calm of [false,true]){const o=build({calm});let lights=0;o.scene.getObjectByName('language-room-polish').traverse(m=>{if(m.isLight)lights++});assert.equal(lights,0);
    for(const k of ['window','mirror','copernicus','chochol','szopka','piano','pajak'])for(let i=0;i<3;i++){const n=o.notices.length+o.cards.length;o.use(k);o.run(i?27:16);assert.ok(o.notices.length+o.cards.length>n,k)}}
});
test('a reader can walk to everything, and the way in is in the lobby, between the Spanish and Ukrainian doors',()=>{
  const o=build(),{cx,cz}=o.wing.rooms.polish,key=(x,z)=>`${Math.round(x*5)},${Math.round(z*5)}`,start=[cx,cz+5.8],seen=new Map([[key(...start),start]]),queue=[start];assert.equal(o.wing.allowed(...start),true);
  while(queue.length){const [x,z]=queue.pop();for(const [dx,dz] of [[.2,0],[-.2,0],[0,.2],[0,-.2]]){const n=[x+dx,z+dz],k=key(...n);if(!seen.has(k)&&Math.abs(n[0]-cx)<12&&Math.abs(n[1]-cz)<7.5&&o.wing.allowed(...n)){seen.set(k,n);queue.push(n)}}}
  const v=new THREE.Vector3(),spots=[...seen.values()],near=(m,r)=>{m.getWorldPosition(v);return spots.some(([x,z])=>Math.hypot(x-v.x,z-v.z)<r)};
  for(const m of o.interactables.filter(m=>m.userData.type==='intl-room'))assert.ok(near(m,2.3),`${m.userData.key} can be reached`);
  for(const m of o.interactables.filter(m=>m.userData.type==='book'&&m.userData.wingRoom?.startsWith('polish')))assert.ok(near(m,1.9),`${m.userData.book.title} can be reached`);
  const wing=fs.readFileSync('international-wing.js','utf8');assert.match(wing,/polish:\{x:HUB\.cx-4\.3,z:NORTH,yaw:Math\.PI,wall:'north'\}/);assert.match(game,/pl:'polish-room'/);assert.match(html,/\|pl\|polish\|/);
  assert.ok(html.indexOf("'polish-room.js'")<html.indexOf("'language-rooms.js'"));
  const page=fs.readFileSync('pl/index.html','utf8');assert.match(page,/<html lang="pl">/);assert.match(page,/href="\/\?room=polish-room"/);
});
