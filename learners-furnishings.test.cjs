const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// learners-furnishings.js: the odd ways of English, built for real with three.js inside the English Reading Room itself.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:40}):pen,apply:()=>pen,set:()=>true});
const room=fs.readFileSync('learners-room.js','utf8'),game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
function build(extra={},kept={}){const window={},warned=[],ctx={window,Math,Date,Object,Array,String,Number,JSON,Set,Map,console:{warn:(...a)=>warned.push(a)}};
  for(const f of ['learners-furnishings.js','learners-room.js'])vm.runInNewContext(fs.readFileSync(f,'utf8'),ctx);
  const scene=new THREE.Scene(),interactables=[],notices=[],cards=[],opened=[],spoken=[],seats=[],player={pos:new THREE.Vector3(),radius:.42},mat=()=>new THREE.MeshStandardMaterial();
  const r=window.createLearnersRoom({THREE,scene,MAT:{wood:mat(),darkWood:mat(),brass:mat()},player,interactables,canvasTexture:draw=>{draw(pen,512,256);return new THREE.Texture()},bookMaterial:mat,levels:{},
    findBook:id=>({id,title:'Book '+id,author:'A'}),wordHelp:{notebook:()=>[],speak:(w,rate)=>{spoken.push([w,rate]);return true}},showNotice:t=>notices.push(t),move:(x,z)=>player.pos.set(x,0,z),registerSeat:(parts,group,eye,yaw,o)=>{const d={type:'seat',...o};seats.push(d);for(const p of parts){p.userData=d;interactables.push(p)}return d},
    furnishing:{sound(){},tone(){},showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),storage:{getItem:k=>kept[k]??null,setItem:(k,v)=>{kept[k]=v}},...extra}});
  let t=1;r.update(t,.05);r.enter();r.update(t,.05);scene.updateMatrixWorld(true);assert.deepEqual(warned,[]);assert.ok(r.furnished);
  const run=s=>{for(let i=0;i<s*20;i++)r.update(t+=.05,.05)},thing=key=>{const m=interactables.find(o=>o.userData.key===key);assert.ok(m,key);return m},use=key=>assert.equal(r.interact(thing(key)),true);
  return {make:window.createLearnersFurnishings,r,scene,interactables,notices,cards,opened,spoken,seats,player,kept,run,thing,use,state:()=>r.furnished.state()}}
const letters=s=>s.toLowerCase().replace(/[^a-z0-9]/g,''),cache={};
const text=id=>cache[id]||=(()=>{const plain=`texts/pg${id}.txt`;return letters(fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(`texts/bundled-gzip/pg${id}.txt.gz`)).toString('utf8'))})();

test('the picture alphabet has every letter, drawn, and every quotation is in its book',()=>{
  const {ALPHABET,PICTURES,TITLES,PORTMANTEAU}=build().make;assert.equal(ALPHABET.map(e=>e[0]).join(''),'ABCDEFGHIJKLMNOPQRSTUVWXYZ');
  const chosen=[...room.match(/const SHELVES=\[([\s\S]*?)\];/)[1].replace(/\/\/.*/g,'').matchAll(/\d+/g),...room.match(/const SHORT=\[(.*?)\]/)[1].matchAll(/\d+/g)].map(m=>+m[0]);
  for(const [l,word,id,q] of ALPHABET){assert.equal(typeof PICTURES[word],'function',word);assert.ok(l==='X'?word.endsWith('x'):word.startsWith(l.toLowerCase()),word);assert.ok(text(id).includes(letters(q)),`“${q}” is in pg${id}`);assert.ok(chosen.includes(id)&&TITLES[id],`${id} is a book of this room`)}
  const [id,q]=PORTMANTEAU.quote;assert.equal(id,12);assert.ok(text(12).includes(letters(q)));for(const w of PORTMANTEAU.words)assert.ok(text(12).includes(letters(w[3])),w[0]);
});

test('a letter is read aloud, and a second press opens its book at the words',()=>{
  const o=build();o.use('alphabet');assert.deepEqual(o.spoken.at(-1),['apple',undefined]);assert.match(o.notices.at(-1),/^A is for apple/);assert.equal(o.opened.length,0);
  o.use('alphabet');assert.equal(o.opened[0][0],2591);assert.ok(o.thing('alphabet').userData.reach>7.6,'it hangs high, so it answers from further off');
});

test('every saying comes true behind the blind, with its meaning and a use',()=>{
  const o=build(),{SAYINGS}=o.make,seen=[];
  for(let i=0;i<SAYINGS.length;i++){o.use('window');o.run(2);seen.push(o.state().saying);assert.match(o.notices.at(-1),/It means: .+ Say it like this: .+/)}
  assert.deepEqual(seen,[...SAYINGS.map(s=>s[1])]);o.run(10);
});

test('the sentence mill always makes a sentence, and its drums stop at the words it says',()=>{
  const o=build(),{MILL,sentence}=o.make;assert.equal(sentence([0,0,0,0]),'A curious teapot sings quietly.');assert.equal(sentence([4,1,0,1]),'An enormous librarian sings on Tuesdays.');
  assert.ok(MILL.every(l=>l.length===10&&new Set(l).size===10));
  for(let k=0;k<4;k++){o.use('mill');o.run(6);const s=o.state();assert.ok(o.notices.at(-1).startsWith(`“${s.sentence}”`));
    const at=s.drums.map(a=>Math.round(a/(Math.PI/5)));s.drums.forEach((a,i)=>assert.ok(Math.abs(a-at[i]*Math.PI/5)<.01,'a face is square to the front'));assert.equal(sentence(at.map(n=>((n%10)+10)%10)),s.sentence)}
});

test('silent letters stay silent, and the gramophone gets faster',()=>{
  const o=build(),{SILENT}=o.make;for(const [l,words] of SILENT){assert.equal(words.length,3);for(const w of words)assert.ok(w.includes(l.toLowerCase()),w)}
  o.use('silent');assert.equal(o.state().silent,'K');assert.ok(!/^K/.test(o.spoken.at(-1)[0]));
  for(let i=0;i<3;i++)o.use('gramophone');const said=o.spoken.slice(-3);assert.equal(new Set(said.map(s=>s[0])).size,1);assert.ok(said[0][1]<said[1][1]&&said[1][1]<said[2][1]);
  o.use('gramophone');assert.notEqual(o.spoken.at(-1)[0],said[0][0]);
});

test('the secret: the third time the portmanteau is opened, the Looking-Glass is in it, for good',()=>{
  const o=build();assert.equal(o.state().portmanteau.found,false);o.use('portmanteau');assert.match(o.notices.at(-1),/lithe.*slimy.*slithy/);o.run(10);o.use('portmanteau');assert.match(o.notices.at(-1),/flimsy.*miserable.*mimsy/);o.run(10);
  assert.equal(o.kept['athenaeum-learners-portmanteau'],undefined);o.use('portmanteau');assert.equal(o.kept['athenaeum-learners-portmanteau'],'1');o.run(3);assert.ok(o.state().portmanteau.open>.95);
  o.use('looking-glass');assert.equal(o.cards.length,1);o.cards[0].go();assert.equal(o.opened.at(-1)[0],12);
  assert.equal(build({},o.kept).state().portmanteau.found,true);assert.equal(build({shown:true}).state().portmanteau.found,true);assert.match(game,/has\('portmanteau'\)/);
});

test('a reader can walk from the door to everything, and the room adds no light and leaves nothing behind',()=>{
  const o=build(),{cx,cz}=o.r.room,key=(x,z)=>`${Math.round(x*4)},${Math.round(z*4)}`,start=[cx-3.4,cz+5.4],seen=new Set([key(...start)]),queue=[start];assert.equal(o.r.allowed(...start),true);
  while(queue.length){const [x,z]=queue.shift();for(const [dx,dz] of [[.25,0],[-.25,0],[0,.25],[0,-.25]]){const k=key(x+dx,z+dz);if(!seen.has(k)&&o.r.allowed(x+dx,z+dz)){seen.add(k);queue.push([x+dx,z+dz])}}}
  for(const [name,x,z] of [['the window and mill',2.3,-5.2],['the portmanteau',.4,-5.3],['the silent letters',-3.9,-3.5],['the gramophone',-.75,5],['the passage north',5.6,-5.9],['the passage west',-6.9,5.3],['the Set Texts Room',6.7,5.1]])assert.ok(seen.has(key(cx+x,cz+z)),name);
  let lights=0;o.scene.traverse(m=>{if(m.isLight)lights++});assert.equal(lights,4,'the door’s glow and the room’s own three');
  assert.equal(o.seats.length,6);assert.ok(o.seats.every(s=>s.bookIds.length>10));
  const before=o.interactables.length;o.player.pos.set(0,0,0);for(let t=2000;t<2004;t++)o.r.update(t,.1);assert.equal(o.r.built,false);assert.ok(o.interactables.length<before&&o.interactables.every(m=>['learners-door','learners-word'].includes(m.userData.type)));
  assert.ok(html.indexOf('learners-furnishings.js')<html.indexOf("startupScript('game.js')"));
});
