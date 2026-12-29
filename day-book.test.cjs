// The library's days (day-book.js, data/day-book.js): sixty of them, each whole, each running on into the next, laid out for
// real with three.js clear of the doors and the ways across the hall, and the librarian going about them.
const test=require('node:test'),assert=require('node:assert'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console,performance};ctx.self=ctx.window=ctx.globalThis=ctx;vm.runInNewContext(fs.readFileSync(path.join(__dirname,'vendor/three@0.160.1/build/three.min.js'),'utf8'),ctx);return exports})();
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),game=read('game.js');
const pen=new Proxy({},{get:(t,k)=>k==='measureText'?s=>({width:s.length*10}):k in t?t[k]:/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):()=>{},set:(t,k,v)=>(t[k]=v,true)});
const w={};vm.runInNewContext(read('data/day-book.js')+read('island-camp.js')+read('day-book.js'),{window:w,THREE,Math,Date,URLSearchParams,Set,Map,console,Float32Array,Float64Array});
const DAYS=w.ATHENAEUM_DAYS,D=w.createDayBook;
function make(over={}){const scene=new THREE.Scene(),interactables=[],blocks=[],said=[],cards=[],went=[],kept=new Map();
  const book=D({THREE,scene,interactables,canvasTexture:(draw,W,H)=>{draw(pen,W,H);return new THREE.Texture()},collider:(x,z,W,d,name)=>{const c={minX:x-W/2,maxX:x+W/2,minZ:z-d/2,maxZ:z+d/2,name,inactive:false};blocks.push(c);return c},
    showNotice:s=>said.push(s),showCard:c=>cards.push(c),openBook(){},roomLink:key=>()=>went.push(key),storage:{getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v)},...over});
  return {book,scene,interactables,blocks,said,cards,went,kept}}

test('there are sixty days, each with its entries, a thing left behind and a job in hand',()=>{assert.equal(DAYS.length,60);const seen=new Set();
  DAYS.forEach((d,i)=>{assert(d.n.length>=3,`day ${i+1}`);for(const s of d.n){assert(s.length<190&&/[.?!]$/.test(s),s);assert(!seen.has(s),s);seen.add(s)}assert.equal(d.l.length,5);assert.equal(d.w.length,3);assert(d.w[1].length<130,d.w[1]);
    assert(D.SPOTS[d.l[4]],d.l[4]);assert.notEqual(d.l[4],DAYS[(i+1)%60].l[4],`day ${i+1} and the next leave their things in one place`)});
  assert(DAYS.filter(d=>d.e).length>=8,'and now and then an evening just over')});
test('no day is tied to a weekday, a month or a season, and the librarian and the porter are never he or she',()=>{const all=JSON.stringify(DAYS);
  assert(!/\b(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day\b/.test(all.replace('The Man Who Was Thursday','')));assert(!/\b(January|February|April|June|July|August|September|October|November|December|Christmas|snow(ed|ing))\b/.test(all));
  for(const d of DAYS)for(const s of [...d.n,d.w[1]])assert(!/(librarian|porter)[^.]*\b(he|she|his|her|him)\b/i.test(s),s);assert(!/AI Journal|Tolstoy|Dosto|Chekhov|Pushkin/.test(all))});
test('every thing goes back to a room the library can take a reader to, and every evening’s book is on the shelves',()=>{
  for(const d of DAYS)assert(new RegExp(`(?<![\\w-])'?${d.l[1]}'?:`).test(game),`${d.l[1]} is not a room`);const ids=DAYS.map(d=>d.e?.[2]).filter(Boolean);assert(ids.length>4);for(const id of ids)assert(fs.existsSync(path.join(__dirname,`texts/pg${id}.txt`))||fs.existsSync(path.join(__dirname,`texts/bundled-gzip/pg${id}.txt.gz`)),String(id))});
test('a day begins at six in the morning and the round comes back after sixty',()=>{const at=(...a)=>D.dayOf(new Date(...a));assert.equal(at(2026,11,30,12),0);assert.equal(at(2026,11,31,5,59),0);assert.equal(at(2026,11,31,6,1),1);
  assert.match(D.dateOf(0),/^Wednesday,? 30 December$/);const {book}=make({search:'?day=3'});assert.equal(book.day,2);assert.equal(book.entry(62),DAYS[2]);assert.equal(book.entry(-1),DAYS[59])});
test('every day can be laid out: nothing it asks for is missing or broken, no lights, and little to draw',()=>{const {book,scene}=make({search:'?day=1'}),src=read('day-book.js');
  for(const d of DAYS){for(const s of [...d.w[2],...(d.e?.[4]||[])])assert(s.startsWith('sign:')||new RegExp(`(^|[ ,}])${s}\\(k`,'m').test(src),`no ${s}`);assert(new RegExp(`(^|[ ,}])${d.l[0]}\\(k`,'m').test(src.slice(src.indexOf('const LEFT='))),`no ${d.l[0]}`)}
  for(let i=0;i<60;i++){book.begin(i);let faces=0,meshes=0;book.root.traverse(o=>{assert(!o.isLight);if(o.isMesh&&o.material.visible){meshes++;const p=o.geometry.attributes.position,g=o.geometry;faces+=(g.index?g.index.count:p.count)/3;for(let j=0;j<p.array.length;j++)if(!Number.isFinite(p.array[j]))assert.fail(`day ${i+1}: a broken shape`)}});
    assert(meshes<=12,`day ${i+1}: ${meshes} meshes`);assert(faces<34000,`day ${i+1}: ${faces} triangles`);assert.equal(scene.children.filter(o=>o.name==='the-day').length,1)}});
test('nothing stands in the doors’ way or on the ways the hall needs, and yesterday’s things do not block today',()=>{const {book,blocks}=make({search:'?day=1'});
  const doors=[[-8.3,29.1],[-4.5,29.1],[0,29.1],[8.6,29.1],[-17.4,12.9],[-17.4,-14.5],[-17.4,-8.2],[17.4,-24.25],[-17,0],[17,0],[-17.2,22.5],[-17.2,26.3],[0,24],[-12,28.4]];
  for(let i=0;i<60;i++){book.begin(i);const live=blocks.filter(b=>!b.inactive);assert(live.length<=9);for(const b of live){for(const [x,z] of doors)assert(!(x>b.minX-.8&&x<b.maxX+.8&&z>b.minZ-.8&&z<b.maxZ+.8),`day ${i+1}: ${b.name} by ${x}, ${z}`);
      assert(!(b.minX<5.5&&b.maxX>-5.5&&b.maxZ>1),`${b.name} is on the rug`)}
    for(const a of live)for(const b of live)if(a!==b&&a.name==='the job in hand')assert(a.maxX<b.minX||b.maxX<a.minX||a.maxZ<b.minZ||b.maxZ<a.minZ,`day ${i+1}: the job stands in the chairs`);
    // Christmas's tree, when it is up, and its skirt
    const job=live.find(b=>b.name==='the job in hand');if(job){const dx=Math.max(job.minX+13,0,-13-job.maxX),dz=Math.max(job.minZ-13.5,0);assert(Math.hypot(dx,dz)>1.6,`day ${i+1}: the job is in the tree`)}}});
test('the day book reads as last night, turns back a page, and says so when a thing has gone back',()=>{const t=make({search:'?day=12'}),{book,cards,went,interactables,kept}=t;
  const find=id=>interactables.find(o=>o.userData.id===id);assert.equal(book.interact(find('day-book')),true);assert.match(cards[0].text,new RegExp(DAYS[11].n[0].slice(0,20)));cards[0].go();assert.match(cards[1].kicker,/BACK/);assert.match(cards[1].text,new RegExp(DAYS[10].n[0].slice(0,20)));
  book.interact(find('lost'));const c=cards.at(-1);assert.equal(c.title,DAYS[11].l[2]);c.go();assert.deepEqual(went,[DAYS[11].l[1]]);assert(!find('lost'));assert.equal(kept.get('athenaeum-day-returned'),'11');book.openPage(11);assert.match(cards.at(-1).text,/gone back where it came from/);assert.match(cards.at(-1).text,/\(returned\)/);
  book.begin(12);assert(find('lost'),'a new day, a new thing');assert.equal(book.interact({userData:{type:'cat'}}),false);assert.match(book.tell(),/day book/)});
test('the librarian goes to the job, attends to it, and is caught asleep late at night',()=>{const player={pos:new THREE.Vector3(0,0,-20)};let hour=14;const t=make({search:'?day=2',player,random:()=>.4,routeTo:(a,b,x,z)=>[[a,b],[x,z]],now:()=>new Date(2026,11,31,hour)}),{book,said}=t,who=new THREE.Group();who.position.set(0,0,18);
  assert.equal(book.librarian(who,.1),false,'at first they walk their round');for(let i=0;i<900&&book.life.mode!=='there';i++)book.librarian(who,.1);assert.equal(book.life.mode,'there');book.librarian(who,.1);assert(Math.hypot(who.position.x+8.1,who.position.z-18.2)<.3);assert.equal(who.userData.pose,'up','the ladder is up, and so is the leak');
  player.pos.set(-7,0,19.5);book.librarian(who,.1);assert.equal(who.userData.pose,null,'they look at a reader who comes up');
  player.pos.set(0,0,-20);hour=2;book.life.mode='stroll';book.life.left=0;book.life.turn=0;for(let i=0;i<900&&book.life.mode!=='there';i++)book.librarian(who,.1);book.librarian(who,.1);assert.equal(who.userData.pose,'nod');player.pos.set(7.6,0,11.5);for(let i=0;i<30;i++)book.librarian(who,.1);assert.match(said.at(-1),/opens one eye/);assert.notEqual(who.userData.pose,'nod')});
test('game.js builds it, asks it first, and lets it lead the librarian unless a reader needs them',()=>{assert.match(game,/window\.createDayBook\?\.\(/);assert.match(game,/dayBook\.interact\(focus\)/);assert.match(game,/!librarianGuideTarget\)\{if\(dayBook\.librarian\(librarian,dt\)\)return\}/);assert.match(game,/What happened last night\?/);
  assert.match(read('residents.js'),/group\.userData\.pose/);const index=read('index.html');for(const f of ['data/day-book.js','day-book.js'])assert(index.includes(`startupScript('${f}')`));assert(index.indexOf("'island-camp.js'")<index.indexOf("'day-book.js'"))});
