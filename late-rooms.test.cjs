const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// late-rooms.js: the Room of Chance, the Lost Property Office, the Periodicals Room and the Evening Room, each built by its
// own module with three.js itself, and furnished.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),game=read('game.js'),source=read('late-rooms.js');
const levels=(()=>{const c={window:{}};vm.runInNewContext(read('data/learner-levels.js'),c);return c.window.ATHENAEUM_LEARNER_LEVELS})();
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const cache={},text=id=>cache[id]||=(()=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const ROOMS={chance:['chance-room.js','createChanceRoom'],lost:['book-lift.js','createBookLift'],periodicals:['periodicals-room.js','createPeriodicalsRoom'],evening:['evening-room.js','createEveningRoom']};
function build(key,{kept={},shown={},calm=false,day={is:'Thu'}}={}){
  const warned=[],window={localStorage:null},ctx={window,console:{warn:(...a)=>warned.push(a.join(' '))},Math,Date,setTimeout:f=>f()};vm.createContext(ctx);vm.runInContext(source,ctx);vm.runInContext(read(ROOMS[key][0]),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],player={pos:new THREE.Vector3(),radius:.42,yaw:0},M=()=>new THREE.MeshStandardMaterial(),MAT=Object.fromEntries(['wood','wood2','darkWood','stone','brass','paper','fabric'].map(k=>[k,M()]));
  const canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},bookMaterial=M,findBook=(id,record)=>({id,title:'Book '+id,author:'Author '+id,...record});
  const late=window.createLateRooms({THREE,MAT,interactables,canvasTexture,showNotice:n=>notices.push(n),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),bookMaterial,findBook,calm:()=>calm,storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},shown,today:()=>day.is});
  const common={THREE,scene,MAT,player,camera:new THREE.PerspectiveCamera(),interactables,canvasTexture,bookMaterial,findBook,showNotice:n=>notices.push(n),move:(x,z,yaw)=>{player.pos.set(x,0,z);player.yaw=yaw},furnish:c=>late.furnish(key,c),levels,storage:null,
    registerSeat:()=>({}),arrivals:key==='lost'?Array.from({length:36},(_,i)=>1000+i):key==='periodicals'?()=>Array.from({length:22},(_,i)=>2000+i):{}};
  const r=window[ROOMS[key][1]](common);r.enter();scene.updateMatrixWorld(true);const w=late.rooms[key];
  const o={window,late,r,w,scene,interactables,notices,cards,opened,kept,player,warned,t:0,run(s,dt=.05){for(let i=0;i<s;i+=dt){o.t+=dt;r.update(o.t,dt)}scene.updateMatrixWorld(true)},pick:k=>w.picks.find(p=>p.key===k),use(k){const m=interactables.find(x=>x.userData.key===k);assert.ok(m,k);assert.equal(late.interact(m),true);return notices.at(-1)}};
  return o}
const S=build('chance').window.createLateRooms;

test('every quotation is in its book',()=>{
  for(const [k,[id,q]] of Object.entries(S.QUOTES)){assert.ok(S.CARDS[k]&&S.SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}”`)}
  for(const [k,[,words]] of Object.entries(S.CARDS))for(const m of words.replace('%',S.QUOTES[k][1]).matchAll(/“([^”]+)”/g))assert.ok(text(S.QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  for(const [id,q] of [...S.STARTS,...S.ENDS]){assert.ok(S.TITLES[id],id);assert.ok(text(id).includes(letters(q)),q)}
  for(const [id,,,,passage,by] of S.NEWS){assert.ok(text(id).includes(letters(passage)),passage);assert.match(by,/, /)}
  let at=-1;for(const [name,first,last] of S.HOUND){const h=text(2852),a=h.indexOf(letters(first),at+1),b=h.indexOf(letters(last),a);assert.ok(a>at&&b>a,`${name}, in order`);assert.ok(h.includes(letters(name)));at=b}
});

test('what the cards, claims and news say is in the books',()=>{
  const must={2591:['the third','hazel','gold'],11:['the Duchess','larger'.slice(0,5)],14838:['gooseberry net','scare-crow','blackbirds','sieve'],103:['eastward','three shillings and sixpence','playing whist'.slice(8),'Reform Club'],16:['drawer','soap','sewn'],2701:['dismasted off Japan','shipped another mast without coming home for it','jaw'],
    11757:['Skin Horse','loved off','strange markings under his fur'],41:['bridge','pumpkin'],14522:['three hundred years','small bottle'],345:['immense dog','all sails set'],36:['Ogilvy','sand-pits','hollow'],1661:['Encyclopædia Britannica'.replace('æ',''),'Wilson'].slice(1),164:['Brooklyn','phosphorescent'],74:['gallery','rustle'],46:['cab']};
  for(const [id,words] of Object.entries(must))for(const x of words)assert.ok(text(id).includes(letters(x)),`“${x}” is in pg${id}`);
});

test('the Room of Chance: the wheel picks a book, and the dice send every book to another place and lose none',()=>{
  const o=build('chance'),shelved=()=>o.interactables.filter(m=>m.userData.chance);o.use('wheel');o.run(5);const id=o.w.uses.chosen();assert.ok(id);assert.match(o.notices.at(-1),new RegExp(`Book ${id},`));
  const b=shelved().find(m=>m.userData.book.id===id);o.run(1);assert.ok(b.position.z<b.userData.home.position.z-.3,'it comes forward');o.run(23);assert.equal(o.w.uses.chosen(),0);assert.equal(b.position.z,b.userData.home.position.z);
  const where=()=>new Map(shelved().map(m=>[m.userData.book.id,m.userData.home])),before=where();o.use('dice');o.run(1.6);assert.equal(o.w.uses.flying(),true);assert.ok(!shelved().some(m=>m.userData.type==='book'),'a flying book cannot be taken');o.run(6);assert.equal(o.w.uses.flying(),false);const after=where();
  assert.equal(after.size,42);assert.equal(new Set(after.values()).size,42,'one to a place');assert.ok([...after].filter(([k,h])=>before.get(k)!==h).length>30);for(const m of shelved()){assert.equal(m.userData.type,'book');assert.equal(m.parent,m.userData.home.parent);assert.ok(m.position.distanceTo(m.userData.home.position)<1e-6)}
  // leaving in the middle of it
  o.use('dice');o.run(1.8);assert.equal(o.w.uses.flying(),true);o.r.leave();o.run(40);assert.equal(o.r.built,false,'freed all the same');assert.ok(!o.interactables.some(m=>m.userData.chance||m.userData.key));
});

test('two halves always make a sentence, and the coin stands on its edge by the seventh toss, for good',()=>{
  const o=build('chance');for(let i=0;i<30;i++){const l=o.use('halves');assert.ok(l);if(o.pick('halves').looking){o.use('halves');assert.match(o.cards.at(-1).text,/The first half opens .+\. The second/);o.run(26,.5)}}
  let n=0;while(!o.w.uses.edge()&&n<8){o.use('coin');o.run(1.6);n++}assert.ok(n<=7);assert.equal(o.kept['athenaeum-chance-edge'],'1');const luck=o.interactables.find(m=>m.userData.book?.id===6373);assert.ok(luck);assert.ok(fs.existsSync('texts/bundled-gzip/pg6373.txt.gz'));
  assert.ok(build('chance',{kept:{'athenaeum-chance-edge':'1'}}).w.uses.luck());
});

test('Lost Property: seven claims, each matched with one thing, and then the parcel',()=>{
  const o=build('lost');assert.equal(S.CLAIMS.length,7);assert.match(o.use('parcel'),/tray of claims/);assert.equal(o.w.uses.open(),false);
  const seen=new Set();for(let i=0;i<7;i++){assert.match(o.use('claims'),/^“.+” Find it/);const k=o.w.uses.claim();assert.ok(!seen.has(k));seen.add(k);const other=S.CLAIMS.map(c=>c[0]).find(x=>x!==k&&!seen.has(x));if(other){o.use(other);assert.equal(o.w.uses.done(),i,'the wrong thing is not handed over')}o.run(.1);assert.equal(o.pick(k).data.action,'IS IT THIS?');o.use(k);assert.equal(o.w.uses.done(),i+1);o.run(.1);assert.equal(o.pick(k).data.action,'LOOK');o.use(k);assert.ok(o.cards.at(-1).title);o.run(26,.5)}
  assert.match(o.use('claims'),/tray is empty/);o.run(.1);assert.equal(o.pick('parcel').data.action,'UNDO THE STRING');o.use('parcel');assert.equal(o.w.uses.open(),true);assert.equal(o.kept['athenaeum-lost-paradise'],'1');o.use('parcel');assert.match(o.cards.at(-1).title,/Paradise/);o.cards.at(-1).go();assert.equal(o.opened.at(-1)[0],26);
  const half=build('lost',{kept:{'athenaeum-lost-claims':'day,grin,nonsense'}});assert.equal(half.w.uses.done(),2);assert.equal(build('lost',{kept:o.kept}).w.uses.open(),true);
  // with no claim in hand, each thing does what it does and gives its card
  const p=build('lost');for(const [k] of S.CLAIMS){const said=p.notices.length;p.use(k);assert.ok(p.notices.length>said);p.run(2);p.use(k);assert.equal(p.cards.at(-1).title,S.CARDS[k][0]);p.run(10,.1)}assert.equal(p.w.uses.done(),0);
});

test('the Periodicals Room: the news goes round, and the Hound comes a chapter a night',()=>{
  const o=build('periodicals'),seen=new Set();for(let i=0;i<120;i++){seen.add(o.w.uses.headline());o.run(1,.1)}assert.equal(seen.size,S.NEWS.length,'every headline goes by');o.use('news');o.cards.at(-1).go();assert.ok(S.NEWS.some(n=>n[0]===o.opened.at(-1)[0]&&n[4]===o.opened.at(-1)[1]));
  const kept={},day={is:'1'};const a=build('periodicals',{kept,day});a.use('serial');a.use('serial');assert.equal(a.w.uses.part(),1,'one a night');assert.match(a.cards.at(-1).text,/not out until tomorrow/);a.cards.at(-1).go();assert.deepEqual([...a.opened.at(-1)],[2852,S.HOUND[0][1]]);
  for(let d=2;d<=17;d++){day.is=String(d);const b=build('periodicals',{kept,day});b.use('serial');assert.equal(b.w.uses.part(),Math.min(15,d));if(d>=15)assert.match(b.cards.at(-1).text,/all of it/)}
  o.use('dart');o.run(3);assert.ok(o.w.uses.dart()>0);o.run(8);assert.equal(o.w.uses.dart(),-1);
});

test('the Evening Room: the glass lights books by their reading time, the theatre plays four tales, the rabbit becomes Real',()=>{
  const o=build('evening'),all=Array.from(o.r.books).map(b=>[b.userData.book.id,b.userData.words/250]);const lit=new Set();for(let i=0;i<S.TIMES.length;i++){o.use('glass');const T=S.TIMES.find(t=>t[0]===o.w.uses.minutes()),ids=Array.from(o.w.uses.lit()).sort(),want=all.filter(([,m])=>m>=T[1]&&m<T[2]).map(x=>x[0]).sort();assert.ok(ids.length>0);assert.deepEqual(ids,want);ids.forEach(x=>lit.add(x))}assert.equal(lit.size,new Set(all.map(x=>x[0])).size,'every book has its time');o.run(26);assert.equal(o.w.uses.lit().length,0);
  const plays=new Set();for(let i=0;i<4;i++){o.use('theatre');plays.add(o.w.uses.play());o.run(5);o.use('theatre');assert.match(o.cards.at(-1).title,/^Shadows/);o.run(8);assert.equal(o.pick('theatre').data.action,'THE NEXT TALE')}assert.equal(plays.size,4);
  for(const id of [151,41,14522,14838])assert.ok(all.some(x=>x[0]===id),`${id} is on these walls`);
  o.use('toy');o.use('toy');assert.equal(o.w.uses.real(),false);assert.equal(o.kept['athenaeum-evening-love'],'2');const again=build('evening',{kept:o.kept});again.use('toy');assert.equal(again.w.uses.real(),true);assert.equal(o.kept['athenaeum-evening-real'],'1');
  // he hops about the hearthrug without going through a chair or the fire
  const R=again.r.room,h=again.interactables.find(m=>m.userData.key==='rabbit'),v=new THREE.Vector3(),p={x0:1e9,x1:-1e9};again.player.pos.set(R.cx,0,R.cz+4.5);for(let i=0;i<900;i++){again.run(.1,.1);h.getWorldPosition(v);if(v.y<0)continue;p.x0=Math.min(p.x0,v.x);p.x1=Math.max(p.x1,v.x);const r=again.player.radius;again.player.radius=.12;assert.ok(again.r.allowed(v.x,v.z),`the rabbit at ${(v.x-R.cx).toFixed(1)}, ${(v.z-R.cz).toFixed(1)}`);again.player.radius=r}assert.ok(p.x1-p.x0>1.5);
});

test('everything can be reached, the way in and the doors are clear, and nothing goes astray',()=>{
  for(const key of Object.keys(ROOMS)){const o=build(key),R=o.r.room,start=[o.player.pos.x,o.player.pos.z];assert.deepEqual(o.warned,[],key);assert.ok(o.w,key);
    const seen=new Set(),queue=[start];while(queue.length){const [x,z]=queue.pop(),k=`${x.toFixed(2)},${z.toFixed(2)}`;if(seen.has(k)||!o.r.allowed(x,z))continue;seen.add(k);queue.push([x+.2,z],[x-.2,z],[x,z+.2],[x,z-.2])}
    const spots=[...seen].map(k=>k.split(',').map(Number)),reach=(x,z)=>Math.min(...spots.map(([a,b])=>Math.hypot(a-x,b-z))),v=new THREE.Vector3();assert.ok(spots.length>200,key);
    for(const m of o.interactables){if(m.userData.type!=='late-room')continue;m.getWorldPosition(v);if(v.y<-5)continue;assert.ok(reach(v.x,v.z)<(m.userData.reach||3.2)-.2,`${key}: ${m.userData.title} (${reach(v.x,v.z).toFixed(1)} m)`)}
    // game.js looks for things within reach of a click: a shelf across the counter must be inside it
    const door={chance:[8,5.5],lost:[6,-4.5],periodicals:[7,4.5],evening:[4,5]}[key];assert.ok(reach(R.cx+door[0],R.cz+door[1])<.8,`${key}: the back way is clear`);
    for(const b of o.interactables.filter(m=>m.userData.type==='book'&&m.position.y<3)){b.getWorldPosition(v);assert.ok(reach(v.x,v.z)<2.2,`${key}: ${b.userData.book.id} can be reached`)}
    o.run(4);o.scene.traverse(m=>{for(const n of [m.position.x,m.position.y,m.position.z,m.rotation.x,m.rotation.y,m.scale.x])assert.ok(Number.isFinite(n),`${key}: a part has gone astray`)});let lights=0;o.w.root.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,0)}
});

test('a glance meets no sprite, less motion is respected, and the rooms are wired in',()=>{
  for(const key of Object.keys(ROOMS)){const o=build(key,{calm:true}),R=o.r.room,ray=new THREE.Raycaster();for(let a=0;a<6.28;a+=.15)for(const y of [-.4,0,.4]){ray.set(new THREE.Vector3(R.cx,1.7,R.cz+2),new THREE.Vector3(Math.cos(a),y,Math.sin(a)).normalize());assert.ok(ray.intersectObjects(o.scene.children,true).every(h=>!h.object.isSprite))}
    for(const p of [...o.w.picks]){o.late.interact({userData:p.data});o.run(.6)}}
  assert.doesNotMatch(source,/PointLight|SpotLight|fetch\(/);assert.match(read('index.html'),/startupScript\('late-rooms\.js'\)/);for(const k of Object.keys(ROOMS))assert.ok(game.includes(`furnishLate('${k}')`),k);assert.match(game,/lateRooms\?\.interact\(focus\)/);
});
