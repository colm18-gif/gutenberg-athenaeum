const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// small-rooms.js: the Gothic Parlour, Inquiry Room, Drawing Room and Garden Room, built for real with three.js.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const game=fs.readFileSync('game.js','utf8'),source=fs.readFileSync('small-rooms.js','utf8');
const KEYS=['gothic','inquiry','drawing','garden'];
const roomOf=key=>{const m=game.match(new RegExp(`\\{key:'${key}',cx:(\\d+),cz:(\\d+),w:(\\d+),d:(\\d+)\\}`));return {key,cx:+m[1],cz:+m[2],w:+m[3],d:+m[4]}};
const shelfOf=key=>JSON.parse(game.match(new RegExp(`\\{key:'${key}',wall:.*?books:(\\[[^\\]]+\\])`))[1]);
const load=()=>{const window={};vm.runInNewContext(source,{window,Math,Object,Array,String,Number,JSON,Float32Array,Set,Date,setTimeout(){}});return window.createSmallRoom};
function build(key,extra={}){const create=load(),scene=new THREE.Scene(),interactables=[],colliders=[],cards=[],opened=[],notices=[],kept={},room=roomOf(key),player={pos:new THREE.Vector3(room.cx,0,room.cz+5.4)};let homes=0;
  const r=create({THREE,scene,interactables,player,canvasTexture:draw=>{draw(pen,512,256);return new THREE.Texture()},collider:(x,z,w,d,name)=>colliders.push({x,z,w,d,name}),showNotice:n=>notices.push(n),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),
    home:()=>homes++,room,storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},...extra});
  scene.updateMatrixWorld(true);return {create,r,scene,room,interactables,colliders,cards,opened,notices,kept,player,get homes(){return homes}}}
const cache={},text=id=>cache[id]||=(()=>{const plain=`texts/pg${id}.txt`,gz=`texts/bundled-gzip/pg${id}.txt.gz`;return letters(fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8'))})();
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const run=(o,seconds,dt=.05)=>{for(let t=0;t<seconds;t+=dt)o.r.update(t,dt)};
const use=(o,key,action)=>{const m=o.interactables.find(i=>i.userData.key===key&&(!action||i.userData.action===action));assert.ok(m,`${key} ${action||''} can be used`);assert.equal(o.r.interact(m),true)};

test('every quotation is in its book, and every book is on the shelves of the room it is quoted in',()=>{
  const {QUOTES,CARDS,SOURCE,FLOWERS}=load();
  for(const [k,[id,q]] of Object.entries(QUOTES)){assert.ok(CARDS[k]&&SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}” is in pg${id}`)}
  for(const [k,[,words]] of Object.entries(CARDS))for(const m of words.replace('%',QUOTES[k][1]).matchAll(/“([^”]+)”/g))assert.ok(text(QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  for(const [,q] of FLOWERS)assert.ok(text(12).includes(letters(q)),q);
  for(const key of KEYS)for(const p of build(key).r.picks)if(QUOTES[p.key])assert.ok(shelfOf(key).includes(QUOTES[p.key][0]),`${p.key}’s book is in ${key}`);
});

test('names and facts on the cards are in the books',()=>{
  const must={768:['Lockwood','fir'],345:['fifty in all'],3268:['St. Aubert'],175:['Japanese bronze'],43:['Lanyon','red tincture'],41:['Van Tassel'],834:['Silver Blaze','Gregory','1891'],204:['Valentin','Flambeau','brown paper parcels'],863:['Hastings','Inglethorp'],2852:['Northumberland'],1155:['May 7, 1915','Tuppence'],135:['forks and spoons','to me they are gold','chimney-piece'],514:['slippers','opened his study door'],1342:['Rosings','written quite through'],1023:['larks, linnets, and goldfinches','Hope, Joy, Youth','Gammon, and Spinach'],599:['Becky Puppet','Amelia Doll','Dobbin Figure'],766:['Memorial','plenty of string'],113:['Dickon','wick as you or me','ten years','rusty iron or brass'],11:['busily painting them red'],16:['Many clapped','few beasts hissed','poison'],1597:['simple in character','light as a cobweb'],1322:['full hands','flag of my disposition','handkerchief']};
  for(const [id,words] of Object.entries(must))for(const w of words)assert.ok(text(id).includes(letters(w)),`${w} is in pg${id}`);
});

test('everything can be used, then looked at, and opens its book at the passage',()=>{
  for(const key of KEYS){const o=build(key),{QUOTES}=o.create;run(o,1);
    for(const p of [...o.r.picks]){if(!QUOTES[p.key]||['board','door'].includes(p.key))continue;const said=o.notices.length,m=p.meshes[0];
      if(p.use)for(let i=0;i<14&&p.ready;i++){o.r.interact(m);run(o,.6)}if(p.use){assert.ok(o.notices.length>said,`${p.key} says something`);assert.equal(m.userData.action,'LOOK',p.key)}
      const before=o.cards.length;o.r.interact(m);assert.equal(o.cards.length,before+1,`${p.key} has a card`);assert.doesNotMatch(o.cards.at(-1).text,/%|undefined/);o.cards.at(-1).go();assert.deepEqual(Array.from(o.opened.at(-1)),Array.from(QUOTES[p.key]));
      if(p.use){run(o,27);assert.equal(m.userData.action,p.action,`${p.key} can be used again`)}}
    o.scene.traverse(m=>{for(const v of [m.position.x,m.position.y,m.position.z,m.rotation.x,m.scale.x])assert.ok(Number.isFinite(v),`${key}: a part has gone astray`)})}
});

test('the case: five clues, then the board, then the right book on the right shelf',()=>{
  const o=build('inquiry'),clues=Object.keys(o.create.CLUES);assert.equal(clues.length,5);
  use(o,'board');assert.match(o.notices.at(-1),/every one is blank/);
  clues.forEach((k,i)=>{use(o,k);assert.equal(o.r.found,i+1);use(o,k);assert.equal(o.r.found,i+1,'a clue counts once')});assert.equal(o.r.solved,false);
  use(o,'board');assert.equal(o.r.solved,true);assert.equal(o.kept['athenaeum-inquiry-case'],'1');run(o,3);use(o,'board','THE SOLUTION');assert.match(o.cards[0].text,/Memoirs of Sherlock Holmes/);
  assert.equal(shelfOf('inquiry').indexOf(834),5,'the first book of the right-hand case, where the thread ends');assert.ok(Math.abs(o.r.BOOK.x-(4.6-3.5))<.01);
  // the last story really opens on the evening of 24 April, and is of 1891
  const story=text(834).slice(text(834).lastIndexOf('itiswithaheavyheart'));assert.ok(story.length>1000&&story.includes('eveningofthe24thofapril')&&story.includes('1891'));
  const again=build('inquiry',{storage:{getItem:k=>k.endsWith('case')?'1':clues.join(),setItem(){}}});assert.equal(again.r.solved,true);use(again,'board','THE SOLUTION');assert.equal(again.cards.length,1);
});

test('the garden: the door is locked until the robin shows the key, and then everything comes up for good',()=>{
  const o=build('garden');use(o,'door','TRY THE DOOR');assert.match(o.notices.at(-1),/locked/);assert.ok(!o.interactables.some(m=>m.userData.key==='key'),'no key yet');
  use(o,'robin');use(o,'key');assert.equal(o.r.keyFound,true);assert.ok(!o.interactables.some(m=>m.userData.key==='key'));assert.equal(o.r.grown,0);
  use(o,'door','TURN THE KEY');run(o,8);assert.equal(o.r.grown,1);assert.equal(o.kept['athenaeum-garden-bloom'],'1');use(o,'door','LOOK IN');assert.equal(o.cards.at(-1).title,'The door in the ivy');
  assert.equal(build('garden',{storage:{getItem:()=>'1',setItem(){}}}).r.grown,1);
  for(let i=0;i<2;i++)use(o,'shoes');assert.equal(o.homes,0);use(o,'shoes');assert.equal(o.homes,1,'three knocks go home');
});

test('everything stands inside its room, clear of the shelves, the doors and the reader’s walk',()=>{
  for(const key of KEYS){const {colliders,interactables,room}=build(key),R=.45,x0=room.cx-room.w/2,x1=room.cx+room.w/2,z0=room.cz-room.d/2,z1=room.cz+room.d/2;
    for(const c of colliders)assert.ok(c.x-c.w/2>x0&&c.x+c.w/2<x1&&c.z-c.d/2>z0&&c.z+c.d/2<z1,`${key}: ${c.name} is inside the room`);
    const o=(x,z,w,d,name)=>({x:room.cx+x,z:room.cz+z,w,d,name});
    // game.js's own: the two cases, the reading chair, the open book's table, the record's stand and the prop
    const others=[o(-4.6,-7.45,9,.8,'the left case'),o(4.6,-7.45,9,.8,'the right case'),o(-5.4,2.4,1.75,1.65,'the reading chair'),o(-7.6,1.1,1.4,1.1,'the reading table'),o(-8.85,key==='garden'?-3.6:-1.1,1.6,1.15,'the record'),...(key==='inquiry'?[]:[o(7,-2,key==='gothic'?1.5:.9,1,'the prop')])];
    const all=[...colliders,...others],at=(x,z)=>all.find(c=>Math.abs(x-c.x)<c.w/2+R&&Math.abs(z-c.z)<c.d/2+R);
    all.forEach((a,i)=>{for(const b of all.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2-.01||Math.abs(a.z-b.z)>=(a.d+b.d)/2-.01,`${key}: ${a.name} and ${b.name} do not overlap`)});
    const seen=new Set(),queue=[[room.cx,room.cz+5.4]],ok=(x,z)=>x>x0+.7&&x<x1-.7&&z>z0+.7&&z<z1-.7&&!at(x,z);assert.ok(ok(...queue[0]),key+': the arrival is clear');
    while(queue.length){const [x,z]=queue.pop(),k=`${x.toFixed(2)},${z.toFixed(2)}`;if(seen.has(k)||!ok(x,z))continue;seen.add(k);queue.push([x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25])}
    const spots=[...seen].map(k=>k.split(',').map(Number)),reach=(x,z)=>Math.min(...spots.map(([a,b])=>Math.hypot(a-x,b-z))),p=new THREE.Vector3();
    for(const m of interactables){m.getWorldPosition(p);assert.ok(reach(p.x,p.z)<2.6,`${key}: ${m.userData.title} can be reached (${reach(p.x,p.z).toFixed(1)} m)`)}
    for(const x of [-8,-4.6,-1.2,1.2,4.6,8])assert.ok(reach(room.cx+x,room.cz-5.9)<.6,`${key}: a reader can stand at the shelves (${x})`);
    if(key==='gothic')assert.ok(reach(101,20)<.4&&!colliders.some(c=>Math.abs(c.x-101)<c.w/2+1.6&&c.z+c.d/2>19.6),'the cold hearth into the Cinder Room is clear');if(key==='gothic')assert.ok(reach(room.cx-8.6,room.cz-3.4)<.5,'and at the Poe Room’s door');if(key==='garden')assert.ok(reach(room.cx-8.7,room.cz)<.5,'and at the window on the wood');}
});

test('a glance across any of the rooms meets no sprite, and does not throw',()=>{
  for(const key of KEYS){const {scene,room}=build(key),ray=new THREE.Raycaster();for(let a=0;a<6.28;a+=.1)for(const y of [-.4,-.1,.2,.5]){ray.set(new THREE.Vector3(room.cx,1.7,room.cz),new THREE.Vector3(Math.cos(a),y,Math.sin(a)).normalize());assert.ok(ray.intersectObjects(scene.children,true).every(h=>!h.object.isSprite))}}
});

test('the hearth into the Cinder Room is where this room leaves space for it',()=>{assert.match(fs.readFileSync('cinder-archive.js','utf8'),/entrance=\{x:101,z:21\.55/)});

test('the rooms are wired in, with no light and no file of their own',()=>{
  assert.doesNotMatch(source,/PointLight|SpotLight|fetch\(/);assert.match(game,/SMALL_ROOMS\.has\(def\.key\)\)smallRoomDetails\(room\)/);assert.match(game,/focus\.userData\?\.type==='small-room'/);
  for(const key of KEYS){const {scene}=build(key);let lights=0;scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,0)}
});
