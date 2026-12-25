const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),zlib=require('node:zlib');
// The foot of the Verne descent: the stream, the shore of the Liedenbrock Sea, the raft and the way home by Stromboli.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>/^create.*Gradient$/.test(String(k))?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
const read=f=>fs.readFileSync(f,'utf8'),game=read('game.js'),source=read('verne-underworld.js'),letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),text=letters(read('texts/pg3748.txt'));
function build({kept={},search='',calm=false,holding=false}={}){
  const window={},ctx={window,console,Math};vm.createContext(ctx);vm.runInContext(source,ctx);vm.runInContext(read('verne-descent.js'),ctx);
  const scene=new THREE.Scene(),wing=new THREE.Group(),wall=new THREE.Mesh(new THREE.BoxGeometry(18,8,.5));wall.position.set(28,4,10);wing.add(wall);scene.add(wing);
  const colliders=[],interactables=[],notices=[],cards=[],opened=[],tracked=[],fades=[],log={home:0,boom:0};
  const collider=(x,z,w,d,name='',minY=-Infinity,maxY=Infinity)=>{const c={minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2,name,minY,maxY,inactive:false};colliders.push(c);return c};collider(28,10,18,.5);
  const canvasTexture=(draw,w=512,h=256)=>{draw(pen,w,h);return new THREE.Texture()},player={pos:new THREE.Vector3(34,0,8),radius:.42},camera=new THREE.PerspectiveCamera(),M=()=>new THREE.MeshStandardMaterial();
  const shore=window.createVerneUnderworld({THREE,canvasTexture,player,camera,interactables,notice:n=>notices.push(n),card:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),boom:()=>log.boom++,search,arrivals:{shore:[1,2,3,4],dagger:[5]},findBook:id=>({id,title:'B'+id}),
    storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},fade:v=>fades.push(v),home:()=>log.home++,isHolding:()=>holding,track:(n,d)=>tracked.push([n,d])});
  const descent=window.createVerneDescent({THREE,scene,MAT:{stone:M(),wood:M(),wood2:M(),darkWood:M(),brass:M(),green:M()},collider,colliders,interactables,canvasTexture,wrapText(){},player,camera,book:{id:3748},performanceZones:{eastWing:{group:wing}},rememberLights(){},shore});
  descent.open();scene.updateMatrixWorld(true);
  const run=(s,dt=.05,t0=0)=>{for(let i=0;i<s;i+=dt)descent.update(t0+i,dt,calm,()=>{})};
  const pick=k=>interactables.find(m=>m.userData.type==='verne-sea'&&m.userData.key===k),use=k=>{assert.ok(pick(k),k);assert.equal(descent.interact(pick(k)),true)};
  const walk=(x,z)=>{const r=player.radius,y=descent.floorAt(x,z);if(y===null)return false;for(let a=0;a<8;a++)if(!descent.contains(x+r*Math.cos(a*Math.PI/4),z+r*Math.sin(a*Math.PI/4)))return false;return !colliders.some(c=>!c.inactive&&y>=c.minY&&y<=c.maxY&&x+r>c.minX&&x-r<c.maxX&&z+r>c.minZ&&z-r<c.maxZ)};
  return {window,descent,sea:descent.sea,player,camera,interactables,notices,cards,opened,tracked,fades,kept,log,run,use,pick,walk,colliders};
}
const S=(()=>{const c={window:{}};vm.runInNewContext(source,c);return c.window.createVerneUnderworld})();

test('every quotation is in the book',()=>{
  for(const [k,q] of Object.entries(S.Q))assert.ok(text.includes(letters(q)),`${k}: ${q}`);
  for(const [k,[,words]] of Object.entries(S.CARDS)){assert.ok(S.Q[k],k);for(const m of words.replace('%',S.Q[k]).matchAll(/“([^”]+)”/g))assert.ok(text.includes(letters(m[1])),`${k}: ${m[1]}`)}
  for(const [,w] of S.WHISPER)for(const m of w.matchAll(/“([^”]+)”/g))assert.ok(text.includes(letters(m[1])),m[1]);
  // what is said aboard, and on the shore
  for(const m of source.slice(source.indexOf('const SAY='),source.indexOf('return {update,interact')).matchAll(/“([^”$]+)”/g))assert.ok(text.includes(letters(m[1])),m[1]);
});
test('from the last stair a reader can walk through the grotto and along the whole shore to everything on it',()=>{
  const o=build(),start=[37,232],key=(x,z)=>x+','+z,seen=new Set([key(...start)]),queue=[start];assert.ok(o.walk(...start));
  while(queue.length){const [x,z]=queue.pop();for(const [a,b] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const X=x+a,Z=z+b;if(!seen.has(key(X,Z))&&Z>230&&o.walk(X,Z)){seen.add(key(X,Z));queue.push([X,Z])}}}
  const near=(x,z,d)=>[...seen].some(k=>{const [a,b]=k.split(',').map(Number);return Math.hypot(a-x,b-z)<d});
  for(const k of ['mushrooms','bones','dagger','slab','raft']){const p=new THREE.Vector3();o.pick(k).getWorldPosition(p);assert.ok(near(p.x,p.z,2.2),`${k} can be reached`)}
  for(const b of o.sea.books){assert.ok(near(b.position.x,b.position.z,2),'each book can be reached')}
  assert.ok(near(11,246,2)&&near(63,248,2),'both ends of the strand');
  assert.ok(o.walk(37.4,240.6),'where a link arrives');for(const k of seen){const [,z]=k.split(',').map(Number);assert.ok(z<253,'nobody walks on the sea')}
  assert.equal(o.descent.floorAt(40,250),-57.6);
});
test('the mushrooms are the height Axel gives, with caps as wide, and nothing here is a light',()=>{
  const o=build(),caps=[];o.sea.root.traverse(m=>{if(m.isInstancedMesh&&m.geometry.type==='LatheGeometry')caps.push(m)});assert.equal(caps.length,2);
  let tall=0;const m=new THREE.Matrix4(),s=new THREE.Vector3(),p=new THREE.Vector3(),q=new THREE.Quaternion();for(let i=0;i<caps[1].count;i++){caps[1].getMatrixAt(i,m);m.decompose(p,q,s);if(s.x>9){tall++;assert.ok(s.x>=9.1&&s.x<=12.2,'thirty to forty feet')}}assert.ok(tall>=10);
  o.sea.root.traverse(x=>assert.ok(!x.isLight));assert.doesNotMatch(source,/new THREE\.\w*Light\(/);
});
test('the dagger fits the letters, and the book is there for good',()=>{
  const o=build();assert.equal(o.sea.found,false);assert.equal(o.sea.books.length,4);o.use('slab');assert.equal(o.cards.length,1);assert.equal(o.sea.found,false);
  o.use('dagger');o.use('slab');assert.equal(o.sea.found,true);assert.equal(o.kept['athenaeum-verne-dagger'],'1');assert.equal(o.sea.books.at(-1).userData.book.id,5);assert.deepEqual(JSON.parse(JSON.stringify(o.tracked.at(-1))),['Secret Found',{secret:'verne-dagger'}]);
  o.use('slab');assert.equal(o.sea.books.length,5);o.cards.at(-1).go();assert.equal(o.opened.at(-1)[0],3748);
  assert.equal(build({kept:{'athenaeum-verne-dagger':'1'}}).sea.books.length,5);assert.equal(build({search:'?saknussemm'}).sea.found,true);
});
test('the wall answers, after a while',()=>{
  const o=build();o.player.pos.set(33,-52.8,210);o.use('whisper');o.run(1);assert.match(o.notices.at(-1),/My uncle!/);o.run(6,.05,1);assert.match(o.notices.at(-1),/My boy!/);o.run(12,.05,7);assert.equal(o.pick('whisper').userData.action,'LOOK');
});
test('the raft goes home by Stromboli, once, and puts everything back',()=>{
  const o=build();o.player.pos.set(46,-57.6,251.5);o.use('raft');assert.ok(o.descent.travelling);o.run(12);assert.equal(o.camera.position.z>270,true);o.run(57,.05,12);
  assert.equal(o.descent.travelling,false);assert.equal(o.log.home,1);assert.equal(o.log.boom,1);assert.equal(o.fades.at(-1),0);assert.ok(o.sea.raft.parent===o.sea.root);assert.ok(o.notices.some(n=>/STROMBOLI/.test(n)));assert.ok(o.fades.includes(1));
  const c=build({calm:true});c.player.pos.set(46,-57.6,251.5);c.use('raft');c.run(3);for(let i=0;i<10;i++){c.sea.skip();c.run(.3)}c.run(2);assert.equal(c.log.home,1,'it can be hurried');
  const r=build();r.use('raft');r.run(5);r.sea.cancel();assert.equal(r.descent.travelling,false);assert.equal(r.log.home,0);assert.equal(r.fades.at(-1),0);
  const h=build({holding:true});h.use('raft');assert.equal(h.descent.travelling,false);
  for(let t=0;t<S.T.end;t+=.1){const p=S.pose(t,true);assert.equal(p.roll===0||t>S.T.chimney&&t<S.T.day,true);assert.ok(p.veil>=0&&p.veil<=1)}
});
test('it is loaded, linked, in the journal, heard, and its books are bundled with a note each',()=>{
  const html=read('index.html');assert.ok(html.indexOf("startupScript('verne-underworld.js')")>0&&html.indexOf("startupScript('verne-underworld.js')")<html.indexOf("startupScript('game.js')"));
  for(const t of ["shore:window.createVerneUnderworld?.(","'verne-sea':()=>{verneDescent.open()","['verne-sea','The Liedenbrock Sea']","!verneDescent.travelling&&libraryGameActive()","'centre-of-the-earth':'verne-descent'","verneDescent.sea?.cancel()"])assert.ok(game.includes(t),t);
  assert.ok(read('room-ambience.js').includes("'verne-sea':{beds:"));
  const w={window:{}};vm.runInNewContext(read('data/new-books.js'),w);const list=(w.window.ATHENAEUM_NEW_BOOKS||[]).filter(b=>/^descent-/.test(b[4]));assert.equal(list.length,5);for(const b of list){assert.ok(fs.existsSync(`texts/bundled-gzip/pg${b[0]}.txt.gz`),b[1]);assert.equal(b[5].split(/(?<=[.?!’”])\s+(?=[A-Z])/).length>=3,true,b[1])}
});
test('the battle comes to an end, and a click to look round does not throw the reader out of it',()=>{
  const T=S.T;for(const [a,b] of [['fight','dive'],['dive','death'],['death','turn'],['turn','blast'],['blast','dark']])assert.ok(T[b]-T[a]>=2.4,`${a} has time to be seen`);
  const at=t=>S.pose(t);assert.ok(at(T.dive-.1).lizard===1&&at(T.dive-.1).swan===1);assert.ok(at(T.death-.1).lizard===0&&at(T.death-.1).swan===0&&at(T.death-.1).whirl>0,'both go under, and leave a whirlpool');
  assert.ok(at(T.death+1).swan===1&&at(T.death+1).lizard===0,'one comes up');assert.equal(at(T.death+6).droop,1,'and lies still before the raft turns');assert.ok(T.death+5.4<T.turn);
  assert.ok(at(T.blast+.5).rush===0&&at(T.dark).rush===1,'the raft goes in after the sea');
  assert.doesNotMatch(game,/renderer\.domElement,\$\('#touchInteract'\)\]\)el\?\.addEventListener\('click',\(\)=>\{if\(verneDescent/);
});
