const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// time-laboratory.js: the Time Machine and the window it sends through the ages, built for real with three.js.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const game=fs.readFileSync('game.js','utf8'),source=fs.readFileSync('time-laboratory.js','utf8');
const ROOM={key:'wells',cx:220,cz:110,w:28,d:20};
const load=()=>{const window={};vm.runInNewContext(source,{window,Math,Object,Array,String,Number,JSON,Float32Array});return window.createTimeLaboratory};
function build(extra={}){const create=load(),scene=new THREE.Scene(),interactables=[],colliders=[],cards=[],opened=[],notices=[],kept={},player={pos:new THREE.Vector3(220,0,103)},lamp=new THREE.PointLight(0xffffff,19);
  const lab=create({THREE,scene,interactables,player,lamp,canvasTexture:draw=>{draw(pen,512,256);return new THREE.Texture()},collider:(x,z,w,d,name)=>colliders.push({x,z,w,d,name}),
    showNotice:n=>notices.push(n),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),room:ROOM,storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},...extra});
  scene.updateMatrixWorld(true);return {create,lab,scene,interactables,colliders,cards,opened,notices,kept,player,lamp}}
const text=id=>{const plain=`texts/pg${id}.txt`,gz=`texts/bundled-gzip/pg${id}.txt.gz`;return fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8')};
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const run=(lab,seconds,dt=.05)=>{for(let t=0;t<seconds;t+=dt)lab.update(t,dt)};
const use=(o,key,action)=>{const m=o.interactables.find(i=>i.userData.key===key&&(!action||i.userData.action===action));assert.ok(m,`${key} can be used`);assert.equal(o.lab.interact(m),true)};

test('every quotation, on a card or as the window goes by, is in its book',()=>{
  const {QUOTES,CARDS,STAGES,SOURCE}=load(),known=new Set(Object.values(QUOTES).map(q=>letters(q[1])));
  for(const [key,[id,q]] of Object.entries(QUOTES)){assert.ok(CARDS[key]&&SOURCE[id],key);assert.ok(letters(text(id)).includes(letters(q)),`${key}: “${q}” is in pg${id}`)}
  for(const [,id,q] of STAGES)assert.ok(letters(text(id)).includes(letters(q)),`“${q}” is in pg${id}`);
  // anything else between quotation marks on a card must be in that card's own book
  for(const [key,[,words]] of Object.entries(CARDS))for(const m of words.replace('%',QUOTES[key][1]).matchAll(/“([^”]+)”/g))assert.ok(letters(text(QUOTES[key][0])).includes(letters(m[1])),`${key}: “${m[1]}”`);
  assert.ok(known.size>=14);
});

test('names and figures on the cards are in the books',()=>{
  const must={35:['Weena','Filby','Psychologist','Medical Man','octagonal','Green Porcelain','Morlocks','paraffin wax','Eight Hundred and Two Thousand Seven Hundred and One','natural order','thirty million years'],5230:['Cuss','Bunting','Coach and Horses','Iping','Port Stowe','blue spectacles','dressing-gown','three'],36:['Ogilvy','Horsell Common','thirty yards'],27365:['Cave','Seven Dials'],1013:['Cavor','Cavorite','blinds'],1743:['Gibberne','the Leas','bee'],3691:['spring']};
  for(const [id,words] of Object.entries(must)){const book=letters(text(id));for(const w of words)assert.ok(book.includes(letters(w)),`${w} is in pg${id}`)}
});

test('the window goes out through the ages and comes home, and never blinks fast',()=>{
  const {pose,cycles,T}=load();
  for(const calm of [false,true])for(let t=0;t<=T.home;t+=.05){const p=pose(t,calm);for(const [k,v] of Object.entries(p))if(typeof v==='number')assert.ok(Number.isFinite(v),`${k} at ${t}`);for(const k of ['now','garden','beach','rush','stars','moon','crabs','flakes','snow','sunA','band','room'])assert.ok(p[k]>=0&&p[k]<=1,`${k} at ${t}: ${p[k]}`)}
  assert.equal(pose(0).label,'TONIGHT');assert.equal(pose(T.home).label,'TONIGHT');assert.equal(pose(22).label,'A.D. 802,701');
  assert.ok(pose(22).garden>.99&&pose(42).beach>.99&&pose(42).crabs>.9&&pose(59).eclipse>.95);
  assert.deepEqual([pose(0).now,pose(T.home).now],[1,1],'tonight at both ends');
  // no more than about 1.6 days a second: well under three flashes a second
  for(let t=0;t<20;t+=.5)assert.ok(cycles(t+1)-cycles(t)<=1.65,`days at ${t}`);
  // the brightness of the sky never jumps
  const lum=p=>(p.low[0]+p.low[1]+p.low[2])/3;for(let t=0;t<T.home;t+=1/60)assert.ok(Math.abs(lum(pose(t+1/60))-lum(pose(t)))<.08,`a jump at ${t.toFixed(2)}`);
  // for a reader who asks for less motion there are no days and nights to blink at all
  let turns=0,last=0;for(let t=0;t<12;t+=.05){const d=Math.sign(+(lum(pose(t+.05,true))-lum(pose(t,true))).toFixed(5));if(d&&last&&d!==last)turns++;if(d)last=d}assert.ok(turns<=1,`${turns} turns`);
});

test('the lever sends the window, the other brings it home, and the flowers are found by going far enough',()=>{
  const o=build();assert.equal(o.lab.found,false);assert.ok(!o.interactables.some(i=>i.userData.key==='flowers'),'nothing on the bench at first');
  use(o,'machine','PRESS');assert.ok(o.lab.clock>=0);run(o.lab,8);use(o,'machine','PULL');run(o.lab,12);
  assert.equal(o.lab.clock,-1);assert.equal(o.lab.found,false,'turning back before 802,701 finds nothing');assert.equal(o.lamp.intensity,19,'the lamp is as it was');
  use(o,'machine','PRESS');run(o.lab,74);assert.equal(o.lab.clock,-1);assert.equal(o.lab.found,true);assert.equal(o.kept['athenaeum-time-flowers'],'1');assert.ok(Math.abs(o.lamp.intensity-19)<1e-6);
  use(o,'flowers');assert.match(o.cards.at(-1).text,/gratitude and a mutual tenderness/);o.cards.at(-1).go();assert.equal(o.opened[0][0],35);
  const again=build({storage:{getItem:()=>'1',setItem(){}}});assert.ok(again.interactables.some(i=>i.userData.key==='flowers'),'found for good');
  // leaving the room ends the journey, and the lamp comes back
  use(again,'machine','PRESS');run(again.lab,30);again.player.pos.set(0,0,0);again.lab.update(0,.05);assert.equal(again.lab.clock,-1);assert.equal(again.lamp.intensity,19);
});

test('the things on the benches work',()=>{
  const o=build();
  use(o,'model');run(o.lab,3);assert.equal(o.lab.root.getObjectByProperty('visible',false)?.visible,false);run(o.lab,26);
  use(o,'accelerator');run(o.lab,1);use(o,'accelerator');assert.match(o.cards.at(-1).title,/New Accelerator/);run(o.lab,11);
  use(o,'sphere','OPEN THE BLIND');run(o.lab,3);use(o,'sphere','CLOSE THE BLIND');run(o.lab,3);
  for(let i=0;i<20;i++){use(o,'littlewars','FIRE');run(o.lab,.6)}assert.ok(o.notices.some(n=>/down|hit/.test(n)));
  for(const key of ['cylinder','redweed','egg','invisible','cypher','bars','camphor','dials','machine']){const before=o.cards.length;use(o,key,key==='egg'?'LOOK INTO IT':'LOOK');assert.equal(o.cards.length,before+1,key)}
});

test('everything stands inside the room, clear of the way in, the bookcases and the reader’s walk',()=>{
  const {colliders,interactables}=build(),R=.45;
  const x0=ROOM.cx-ROOM.w/2,x1=ROOM.cx+ROOM.w/2,z0=ROOM.cz-ROOM.d/2,z1=ROOM.cz+ROOM.d/2;
  for(const c of colliders)assert.ok(c.x-c.w/2>x0&&c.x+c.w/2<x1&&c.z-c.d/2>z0&&c.z+c.d/2<z1,`${c.name} is inside the room`);
  // the shelves, the reading chair, the open book's table and the record's stand are game.js's
  const others=[[ROOM.cx-8.8,z1-.575,4.6,.7],[ROOM.cx+8.8,z1-.575,4.6,.7],[x0+.575,ROOM.cz+5.4,.7,4.6],[ROOM.cx-5.4,ROOM.cz+6.6,1.5,1.4],[x0+2.4,ROOM.cz+1.1,2.4,1.2]].map(([x,z,w,d])=>({x,z,w,d,name:'game.js'}));
  const all=[...colliders,...others],hit=(x,z)=>all.find(c=>Math.abs(x-c.x)<c.w/2+R&&Math.abs(z-c.z)<c.d/2+R);
  colliders.forEach((a,i)=>{for(const b of all.slice(i+1))assert.ok(Math.abs(a.x-b.x)>=(a.w+b.w)/2-.01||Math.abs(a.z-b.z)>=(a.d+b.d)/2-.01,`${a.name} and ${b.name} do not overlap`)});
  // a reader can walk from the door to within reach of everything
  const seen=new Set(),queue=[[220,103]],ok=(x,z)=>x>x0+.7&&x<x1-.7&&z>z0+.7&&z<z1-.7&&!hit(x,z);assert.ok(ok(220,103),'the arrival is clear');
  while(queue.length){const [x,z]=queue.pop(),k=`${x.toFixed(2)},${z.toFixed(2)}`;if(seen.has(k)||!ok(x,z))continue;seen.add(k);queue.push([x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25])}
  const spots=[...seen].map(k=>k.split(',').map(Number)),p=new THREE.Vector3();
  for(const m of interactables){m.getWorldPosition(p);const near=Math.min(...spots.map(([x,z])=>Math.hypot(x-p.x,z-p.z)));assert.ok(near<2.8,`${m.userData.title} can be reached (${near.toFixed(1)} m)`)}
  assert.ok(!hit(220,117.5),'a reader can stand at the window');
});

test('the room is wired in, has no light of its own, and is kept to its size',()=>{
  assert.doesNotMatch(source,/PointLight|SpotLight|fetch\(/);
  assert.match(game,/key:'wells',cx:220,cz:110,w:28,d:20/);assert.match(game,/timeLaboratoryDetails\(room,roomLamp\)/);assert.match(game,/'time-machine':'wells'/);
  const {scene}=build();let lights=0;scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,0);
});

test('the four small reading rooms are entered from the door, facing the shelves',()=>{
  for(const [key,x,z] of [['gothic',95,19.4],['inquiry',120,19.4],['drawing',95,51.4],['garden',145,51.4]])
    assert.ok(game.includes(`destination:'${key}',spawn:[${x},0,${z}],yaw:0,`),key);
});
