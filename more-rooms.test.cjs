const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// more-rooms.js: Books Within Books, the Australian and New Zealand Rooms, the Set Texts Room and the explorers' anteroom,
// furnished with late-rooms.js's workshop. Two are built by their own modules here, the rest on a floor of their size.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),source=read('more-rooms.js'),game=read('game.js');
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'');
const cache={},text=id=>cache[id]||=(()=>{const p=`texts/pg${id}.txt`;return letters(fs.existsSync(p)?read(p):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();
const SIZE={within:{cx:500,cz:-440,w:16,d:14,h:5},australia:{cx:-345,cz:-290,w:18,d:14,h:5.4},newzealand:{cx:-315,cz:-290,w:18,d:14,h:5.4},settexts:{cx:-330,cz:60,w:14,d:12,h:5},anteroom:{cx:1320,cz:320,w:12,d:9,h:5}};
const START={within:[-1.2,4.8],australia:[7.6,0],newzealand:[-7.6,0],settexts:[0,4.6],anteroom:[-4.4,0]};
// What the rooms' own modules put on the floor: centre x and z, across, deep.
const FURNITURE={within:[[0,-.8,.9,.8],[0,3.4,2.4,1.2],[-1.5,3.4,.7,.7],[1.5,3.4,.7,.7],[-7.65,-3.3,.7,5.8],[-7.65,3.3,.7,5.8],[7.65,-3.3,.7,5.8],[7.65,3.3,.7,5.8],[0,6.7,1.8,.6],[.27,6.15,.4,1.2]],
  australia:[[-8.15,0,1.7,3.4],[-7.7,2.1,.5,1.2],[-5.85,0,.7,2.4],[0,-6.6,9.8,.6],[-3.8,6.6,3.2,.6],[3.5,6.6,2.5,.6]],newzealand:[[6.6,3.2,1.2,1.2],[8,-5.8,.9,.9],[5.8,-1.6,.6,.6],[0,6.4,1.8,.9],[0,-6.6,9.8,.6],[-3.7,6.6,3.1,.6],[3.7,6.6,3.1,.6]],
  settexts:[[0,-5.5,6.8,.7],[-6.5,0,.7,4.4],[6.05,3.2,.8,.9],[0,1.2,5.4,1.6],[-1.5,-.05,.9,.9],[1.5,-.05,.9,.9],[-1.5,2.45,.9,.9],[1.5,2.45,.9,.9],[0,-2.6,1.7,1.4]],anteroom:[[-2,.6,3,1.1],[3.9,1.8,.8,.8],[0,3.95,9,.8],[2.4,-1.4,1,1],[-5.5,0,1,1.4]]};
const WORLD=(()=>{const w={};vm.runInNewContext(read('antipodes.js'),{window:w,document:{},location:{search:''}});return w.ATHENAEUM_LAND})();
const DEPARTURES=(()=>{const w={};vm.runInNewContext(read('exploration.js'),{window:w,location:{search:''}});return w.createExploration.DEPARTURES})();
function build(key,{kept={},shown={},calm=false}={}){
  const warned=[],window={ATHENAEUM_LAND:WORLD},ctx={window,console:{warn:(...a)=>warned.push(a.join(' '))},Math,Date,setTimeout:f=>f()};vm.createContext(ctx);vm.runInContext(source,ctx);vm.runInContext(read('late-rooms.js'),ctx);
  const scene=new THREE.Scene(),room=SIZE[key],interactables=[],notices=[],cards=[],opened=[],blocks=FURNITURE[key].map(([x,z,a,b])=>[room.cx+x,room.cz+z,a,b]),M=()=>new THREE.MeshStandardMaterial(),player={pos:new THREE.Vector3(room.cx+START[key][0],0,room.cz+START[key][1]),radius:.42,yaw:0};
  const canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()};
  const late=window.createLateRooms({THREE,MAT:{darkWood:M()},interactables,canvasTexture,showNotice:n=>notices.push(n),showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),calm:()=>calm,storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},shown});
  const mesh=(a,b,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(a,b,c),M());m.position.set(room.cx+x,y,room.cz+z);scene.add(m);return m},{w:W,d:D,h:H}=room;
  const w=late.furnish(key,{root:scene,room,own:o=>o,mark:(m,d)=>{m.userData=d;interactables.push(m);return m},block:(x,z,a,b)=>blocks.push([x,z,a,b]),books:[],player,walls:[mesh(W,H,.3,0,H/2,-D/2),mesh(.3,H,D,W/2,H/2,0)],floor:mesh(W,.3,D,0,-.15,0),ceiling:mesh(W,.3,D,0,H+.15,0),dado:[mesh(W,1,.05,0,.5,-D/2+.2)],rug:mesh(4,.02,3,0,.01,0),chart:key==='anteroom'?mesh(.02,2.2,3.3,W/2-.17,2.55,-.6):null,departures:DEPARTURES});
  scene.updateMatrixWorld(true);const allowed=(x,z,r=player.radius)=>Math.abs(x-room.cx)+r<W/2-.3&&Math.abs(z-room.cz)+r<D/2-.3&&!blocks.some(([a,b,c,d])=>Math.abs(x-a)<c/2+r&&Math.abs(z-b)<d/2+r);
  const o={window,late,w,room,scene,interactables,notices,cards,opened,kept,player,warned,allowed,run(s,dt=.05){for(let i=0;i<s;i+=dt)w.update(i,dt);scene.updateMatrixWorld(true)},stand(x,z,yaw=0){player.pos.set(room.cx+x,0,room.cz+z);player.yaw=yaw},pick:k=>w.picks.find(p=>p.key===k),use(k){const m=interactables.find(x=>x.userData.key===k);assert.ok(m,k);assert.equal(late.interact(m),true);return notices.at(-1)}};
  return o}
const S=(()=>{const c={window:{}};vm.runInNewContext(source,c);return c.window.ATHENAEUM_MORE_ROOMS})();

test('every quotation is in its book, and no card says more than the book',()=>{
  for(const [k,[id,q]] of Object.entries(S.QUOTES)){assert.ok(S.CARDS[k]&&S.SOURCE[id],k);assert.ok(text(id).includes(letters(q)),`${k}: “${q}”`)}
  for(const [k,[,words]] of Object.entries(S.CARDS))for(const m of words.replace('%',S.QUOTES[k][1]).matchAll(/“([^”]+)”/g))assert.ok(text(S.QUOTES[k][0]).includes(letters(m[1])),`${k}: “${m[1]}”`);
  for(const [id,cue,next] of S.PROMPTS){const at=text(id).indexOf(letters(cue));assert.ok(at>=0&&text(id).slice(at+letters(cue).length).slice(0,letters(next).length+12).includes(letters(next)),`${cue} ${next}`)}// Mr Utterson “had thought” between his two halves
  for(const p of S.PAGES.flat())for(const m of p.matchAll(/“([^”]+)”/g))assert.ok(text(12).includes(letters(m[1])),m[1]);
  const must={66871:['dark, oily, spinach green, picked out with bright yellow','an exquisite little amber lamp with a white globe','the whole house-front swung back'],1906:['They were ten in number','all seated, but two had fallen'],23625:['a pair of extremely thin legs','Albert'],213:['small and weedy beast','till their sides were white with foam'],1515:['Who chooseth me shall gain what many men desire','Who chooseth me shall get as much as he deserves','who chooseth me must give and hazard all he hath'],1533:['A little water clears us of this deed','marshall’st me the way that I was going'],11620:['Pheasant Gap']};
  for(const [id,words] of Object.entries(must))for(const x of words)assert.ok(text(id).includes(letters(x)),`“${x}” is in pg${id}`);
});

test('Books Within Books: the model has the reader in it, the book is about the reader, and the king puts everything out',()=>{
  const o=build('within');o.stand(3,-2);o.run(.1);assert.deepEqual([...o.w.uses.figure()],[3,-2]);o.use('model');o.run(3);assert.equal(o.w.uses.eye(),true);o.run(9);assert.equal(o.w.uses.eye(),false,'the eye goes away');
  const b=build('within');for(const [x,z] of [[-1.2,4.8],[0,.4],[-3.9,-3.4],[-5.9,-3.3],[-5.9,3.3]]){for(let i=0;i<8;i++){const p=b.player.pos;b.player.pos.x+=(b.room.cx+x-p.x)*.4;b.player.pos.z+=(b.room.cz+z-p.z)*.4;b.run(.1)}b.run(2)}assert.ok(b.w.uses.lines()>=4,'it says where the reader has been');assert.ok(b.w.uses.walked()>10);assert.match(b.use('reader'),/^“.*Reader.*” There is nobody else/);b.use('reader');assert.equal(b.cards.at(-1).title,S.CARDS.reader[0]);b.cards.at(-1).go();assert.equal(b.opened.at(-1)[0],996);
  o.use('king');o.run(1);assert.equal(o.w.uses.dark(),true);o.run(4);assert.equal(o.w.uses.dark(),false);assert.match(o.notices.at(-1),/only turned over/);
});

test('Australia: three slices and the Puddin’ runs for it, clear of the furniture, and comes back',()=>{
  const o=build('australia');for(let i=0;i<3;i++){o.use('pudding');if(i<2)assert.equal(o.w.uses.running(),false)}assert.equal(o.w.uses.running(),true);let moved=0;const [px,,pz]=o.w.uses.pudding();
  for(let i=0;i<900&&o.w.uses.running();i++){o.run(.05);const [x,y,z]=o.w.uses.pudding();moved=Math.max(moved,Math.hypot(x-px,z-pz));if(y<.52)assert.ok(o.allowed(o.room.cx+x,o.room.cz+z,.18),`the Puddin’ at ${x.toFixed(1)}, ${z.toFixed(1)}`)}
  assert.ok(moved>5);assert.equal(o.w.uses.running(),false);o.run(.1);assert.deepEqual([...o.w.uses.pudding()],[px,.86,pz]);o.use('snowy');o.run(9);assert.equal(o.w.uses.ride(),1);assert.match(o.notices.at(-1),/alone/);o.use('lyrebird');o.run(3);assert.ok(o.w.uses.tail()>.9);o.run(8);assert.ok(o.w.uses.tail()<.1);
});

test('New Zealand: the lamp lights, the statues sit in the cloud, and ten sheep go over',()=>{
  const o=build('newzealand');o.stand(-4.6,-.6);o.use('house');o.run(7);assert.ok(o.w.uses.lamp()>.9);o.stand(6,0);o.run(8);assert.ok(o.w.uses.lamp()<.05,'it is shut again when nobody is there');o.use('statues');o.run(8);assert.equal(o.w.uses.statues(),true);o.run(12);assert.equal(o.w.uses.statues(),false);
  o.use('sheep');let n=0;for(let i=0;i<400;i++){o.run(.05);assert.ok(o.w.uses.count()>=n&&o.w.uses.count()<=n+1);n=o.w.uses.count()}assert.equal(n,10);assert.equal(o.w.uses.sleepy(),false);assert.match(o.notices.at(-1),/resting your eyes/);
});

test('Set Texts: the wood moves only when nobody is looking; the dagger, the spot, the caskets and the prompter',()=>{
  const o=build('settexts');o.stand(3,-4);o.player.yaw=-Math.PI/2;o.run(20);assert.equal(o.w.uses.march(),0,'watched, it stays');o.player.yaw=Math.PI/2;o.run(10);const m=o.w.uses.march();assert.ok(m>.1&&m<.4);o.player.yaw=-Math.PI/2;o.run(10);assert.equal(o.w.uses.march(),m);o.player.yaw=Math.PI/2;o.run(50);assert.equal(o.w.uses.arrived(),true);assert.match(o.notices.at(-1),/drum/);o.use('wood');assert.equal(o.w.uses.arrived(),false);
  const seen=new Set();for(let i=0;i<4;i++){const [x,z]=o.w.uses.dagger();assert.ok(o.allowed(o.room.cx+x,o.room.cz+z,.05),'the dagger hangs over open floor');seen.add(x);o.use('dagger');o.run(4);if(o.pick('dagger').looking)o.run(26)}assert.equal(seen.size,4);
  const spots=new Set();for(let i=0;i<6;i++){const [x,z]=o.w.uses.spot();spots.add(x);assert.ok(o.allowed(o.room.cx+x,o.room.cz+z,.2),`the spot at ${x}, ${z}`);o.use('spot');o.run(8);if(o.pick('spot').looking)o.run(26)}assert.equal(spots.size,6);assert.equal(o.w.uses.washed(),6);
  for(const k of ['gold','silver','lead']){o.use(k);assert.ok(o.w.uses.caskets().includes(k));o.use(k);assert.equal(o.cards.at(-1).title,S.CARDS[k][0])}o.run(16);assert.equal(o.w.uses.caskets().length,0);
  for(let i=0;i<S.PROMPTS.length;i++){assert.match(o.use('prompter'),/And then\?$/);assert.ok(o.use('prompter').includes(S.PROMPTS[i][2]))}
});

test('the anteroom: every voyage in the ledger, four weathers, and a penguin who keeps to the floor',()=>{
  assert.equal(S.ROUTES.length,DEPARTURES.length);const near=(i,j,lon,lat)=>{const p=S.ROUTES[i].at(j);assert.ok(Math.hypot(p[0]-lon,p[1]-lat)<4,`voyage ${i}`)};near(0,0,-6.4,36.8);near(0,-1,-6.4,36.8);near(1,0,-90.1,38.8);near(2,0,-4.1,50.4);near(3,0,16.4,48.2);near(4,0,-71,42.4);near(5,0,-74,40.7);near(6,0,-3.2,51.5);for(const r of S.ROUTES)for(const [a,b] of r)assert.ok(Math.abs(a)<=180&&Math.abs(b)<=89);
  const o=build('anteroom');for(let i=0;i<7;i++){o.use('chart');assert.equal(o.w.uses.trip(),i);assert.ok(o.notices.at(-1).startsWith(DEPARTURES[i][0]));o.run(9);assert.equal(o.w.uses.sailing(),false);if(o.pick('chart').looking)o.run(26)}
  for(const w of S.WEATHERS){o.use('glass');o.run(2);assert.equal(o.w.uses.weather(),w)}o.run(40);assert.equal(o.w.uses.weather(),'');
  assert.equal(o.w.uses.out(),false);o.use('crate');assert.equal(o.kept['athenaeum-anteroom-stowaway'],'1');o.run(2);const been=new Set();for(let i=0;i<3000;i++){o.run(.1,.1);const [x,z]=o.w.uses.penguin();been.add(Math.round(x));if(i>5)assert.ok(o.allowed(o.room.cx+x,o.room.cz+z,.2),`the penguin at ${x.toFixed(1)}, ${z.toFixed(1)}`)}assert.ok(been.size>5);
  o.stand(2,2.2);const d=()=>{const [x,z]=o.w.uses.penguin();return Math.hypot(x-2,z-2.2)};let best=99;for(let i=0;i<5&&best>2.6;i++){o.use('penguin');if(!o.w.uses.singing())o.use('penguin');for(let j=0;j<90;j++){o.run(.1,.1);best=Math.min(best,d())}o.run(26)}assert.ok(best<=2.7,`it comes when sung to (${best.toFixed(1)})`);
  assert.equal(build('anteroom',{kept:o.kept}).w.uses.out(),true);
});

test('everything can be reached, the back doors are clear, and nothing goes astray or adds a light',()=>{
  const DOORS={within:[[-4,6.1]],australia:[[-6.6,-5.5],[7.6,0]],newzealand:[[-6.8,6],[-7.6,0]],settexts:[[4,5],[0,4.6]],anteroom:[[-4.4,0],[4.6,-3.4]]};
  for(const key of Object.keys(SIZE)){const o=build(key),R=o.room;assert.deepEqual(o.warned,[],key);assert.ok(o.w,key);const seen=new Set(),queue=[[o.player.pos.x,o.player.pos.z]];while(queue.length){const [x,z]=queue.pop(),k=`${x.toFixed(2)},${z.toFixed(2)}`;if(seen.has(k)||!o.allowed(x,z))continue;seen.add(k);queue.push([x+.2,z],[x-.2,z],[x,z+.2],[x,z-.2])}
    const spots=[...seen].map(k=>k.split(',').map(Number)),reach=(x,z)=>Math.min(...spots.map(([a,b])=>Math.hypot(a-x,b-z))),v=new THREE.Vector3();assert.ok(spots.length>300,key);
    for(const m of o.interactables){m.getWorldPosition(v);if(v.y<-5)continue;assert.ok(reach(v.x,v.z)<2.8,`${key}: ${m.userData.title} (${reach(v.x,v.z).toFixed(1)} m)`)}for(const [x,z] of DOORS[key])assert.ok(reach(R.cx+x,R.cz+z)<.5,`${key}: the way at ${x}, ${z}`);
    for(const p of [...o.w.picks])o.late.interact({userData:p.data});o.run(12);o.scene.traverse(m=>{assert.ok(!m.isLight);for(const n of [m.position.x,m.position.y,m.position.z,m.rotation.x,m.rotation.y,m.scale.x])assert.ok(Number.isFinite(n),`${key}: a part has gone astray`)});
    const ray=new THREE.Raycaster();for(let a=0;a<6.28;a+=.2)for(const y of [-.4,0,.6]){ray.set(new THREE.Vector3(R.cx+START[key][0],1.7,R.cz+START[key][1]),new THREE.Vector3(Math.cos(a),y,Math.sin(a)).normalize());assert.ok(ray.intersectObjects(o.scene.children,true).every(h=>!h.object.isSprite))}
    const c=build(key,{calm:true});for(const p of [...c.w.picks])c.late.interact({userData:p.data});c.run(20)}
});

test('the rooms are wired in',()=>{
  assert.doesNotMatch(source,/PointLight|SpotLight|fetch\(/);const html=read('index.html');assert.ok(html.indexOf("startupScript('more-rooms.js')")<html.indexOf("startupScript('late-rooms.js')"));assert.ok(html.includes("startupScript('more-rooms.js')"));for(const k of Object.keys(SIZE))assert.ok(game.includes(`furnishLate('${k}')`),k);
  assert.match(read('within-room.js'),/furnishing=furnish\?\.\(/);assert.match(read('set-texts-room.js'),/furnishing=furnish\?\.\(/);assert.match(read('antipodes.js'),/dress\('AUS','australia',AUS\)/);assert.match(read('exploration.js'),/ante\.furnishing=furnish\?\.\(/);
});
