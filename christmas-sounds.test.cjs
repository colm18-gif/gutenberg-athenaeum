const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const ctx3={console,performance,self:{},navigator:{userAgent:'node'}};vm.createContext(ctx3);vm.runInContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx3);const THREE=ctx3.THREE||ctx3.self.THREE;

// christmas-sounds.js: singers, a sleigh and bells outside the Grand Hall, and a stand of old Christmas records.
const src=fs.readFileSync('christmas-sounds.js','utf8');
const tickOver=()=>new Promise(r=>setImmediate(()=>setImmediate(r)));
function setup({date=new Date(2026,11,20),search='',...over}={}){
  const param=()=>({value:0,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},linearRampToValueAtTime(){},cancelScheduledValues(){}});
  const node=()=>({gain:param(),frequency:param(),pan:param(),connect(n){return n},disconnect(){},start(){this.started=true},stop(){this.stopped=true}});
  const sources=[],ctx={state:'running',currentTime:0,createGain:node,createBiquadFilter:node,createStereoPanner:node,createMediaElementSource:node,createBufferSource(){const n=node();sources.push(n);return n},decodeAudioData:async()=>({duration:60})};
  const store=new Map(),window={sessionStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),removeItem:k=>store.delete(k)}};
  const sandbox={window,location:{search:''},URLSearchParams,Math,Date,JSON,Set,Map,Number,String,Array,Object,Promise,Error,setTimeout:f=>f(),fetch:null,Audio:null};
  vm.createContext(sandbox);vm.runInContext(fs.readFileSync('christmas.js','utf8'),sandbox);vm.runInContext(src,sandbox);
  const world={place:'main-library',covered:false,reading:false,listening:false,low:false,muted:false},fetched=[],notices=[],colliders=[],interactables=[];
  const disc={plays:0,paused:true,handlers:{},addEventListener(k,f){this.handlers[k]=f},play(){this.plays++;this.paused=false;return Promise.resolve()},pause(){this.paused=true}};
  const player={pos:new THREE.Vector3(0,0,24)},scene=new THREE.Scene();
  const sounds=window.createChristmasSounds({THREE,scene,MAT:{},canvasTexture:()=>new THREE.Texture(),interactables,collider:(...a)=>colliders.push(a),player,showNotice:t=>notices.push(t),
    audio:()=>({ctx,master:node(),level:.13}),place:()=>world.place,covered:()=>world.covered,reading:()=>world.reading,listening:()=>world.listening,lowBandwidth:()=>world.low,muted:()=>world.muted,
    quietBook:()=>{world.listening=false},search,now:()=>date,random:()=>.5,fetcher:async url=>{fetched.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(8)}},makeAudio:()=>disc,...over});
  const run=async seconds=>{for(let i=0;i<seconds;i++){ctx.currentTime+=1;sounds.tick();await tickOver()}};
  const use=type=>sounds.interact({userData:{type}});
  return {window,sounds,world,fetched,notices,colliders,interactables,disc,player,scene,ctx,sources,run,use,api:window.ATHENAEUM_CHRISTMAS_SOUNDS};
}

test('the sounds come with the season and go with it',()=>{
  assert.ok(setup({date:new Date(2026,11,24)}).sounds);assert.ok(setup({date:new Date(2027,0,6)}).sounds);
  assert.equal(setup({date:new Date(2027,0,7)}).sounds,null);assert.equal(setup({date:new Date(2026,10,30)}).sounds,null);
  assert.ok(setup({date:new Date(2026,6,1),search:'?christmas'}).sounds);
  const off=setup({date:new Date(2026,6,1)});assert.equal(off.scene.children.length,0);
});

test('every recording is on disk, free to use and credited',()=>{
  const {api}=setup(),credits=fs.readFileSync('assets/audio/CREDITS.md','utf8'),manifest=JSON.parse(fs.readFileSync('assets/audio/sounds.json','utf8'));
  const keys=[...api.CAROLS,...api.RECORDS].map(x=>x.key).concat('christmas-sleigh','scrooge-bells');
  for(const key of keys){assert.ok(fs.existsSync(`assets/audio/${key}.ogg`),key);assert.ok(credits.includes(`${key}.ogg`),`${key} is credited`);assert.match(manifest[key].licence,/public domain|cc0|cc by (?!sa)/i,key)}
});

test('one thing is heard at a time, with a long gap after it, and clearer near the windows',async()=>{
  const s=setup();await s.run(40);assert.equal(s.sources.length,1);assert.equal(s.sounds.outside.kind,'carol');assert.match(s.notices[0],/singing outside/);
  const far=s.sounds.outside.gain.gain.value,dull=s.sounds.outside.filter.frequency.value;
  s.player.pos.z=-26;await s.run(1);assert.ok(s.sounds.outside.gain.gain.value>far*2);assert.ok(s.sounds.outside.filter.frequency.value>dull*2);
  s.sources[0].onended();assert.equal(s.sounds.outside,null);await s.run(85);assert.equal(s.sources.length,1,'a gap of a minute and a half at least');
  await s.run(90);assert.equal(s.sources.length,2);assert.equal(s.sounds.outside.kind,'sleigh');assert.equal(s.notices.length,1,'said once');
});

test('Christmas Eve begins with Silent Night, Christmas Day with the bells, and no carol comes round twice before the rest',()=>{
  const {api}=setup(),eve=api.programme(new Date(2026,11,24)),day=api.programme(new Date(2026,11,25)),any=api.programme(new Date(2026,11,12));
  assert.equal(eve.next().key,'carol-silent-night');assert.equal(day.next().kind,'bells');
  const sung=[];while(sung.length<api.CAROLS.length){const x=any.next();if(x.kind==='carol')sung.push(x.key)}assert.equal(new Set(sung).size,api.CAROLS.length);
});

test('nothing is fetched on its own in low-bandwidth mode, with the sound off, over a book read aloud, or in another room',async()=>{
  for(const change of [{low:true},{muted:true},{listening:true},{covered:true},{place:'poe-room'}]){const s=setup();Object.assign(s.world,change);await s.run(60);assert.deepEqual(s.fetched,[],JSON.stringify(change))}
});

test('knocking asks for a carol; the pies send the singers home, and a fresh plate brings them back',async()=>{
  const s=setup();s.use('christmas-pies');await tickOver();assert.equal(s.sounds.outside.kind,'carol');
  const pie=s.interactables.find(o=>o.userData.type==='christmas-pies').userData;assert.equal(pie.action,'GIVE THEM THE PIES');
  s.use('christmas-pies');assert.ok(s.sources[0].stopped);s.sources[0].onended();assert.equal(s.sounds.home,true);await s.run(400);assert.equal(s.sources.length,1,'they stay home');
  s.use('christmas-pies');assert.equal(s.sounds.home,false);await s.run(15);assert.equal(s.sources.length,2);
});

test('the records play one after another through the gramophone, and the singers, a book and leaving the hall each give way properly',async()=>{
  const s=setup();s.use('christmas-pies');await tickOver();
  s.use('christmas-records');assert.ok(s.sources[0].stopped,'the singers stop');assert.equal(s.sounds.playing.key,'record-god-rest');assert.match(s.disc.src,/record-god-rest\.ogg$/);
  s.sources[0].onended();await s.run(200);assert.equal(s.sources.length,1,'nobody sings over a record');
  s.use('christmas-records');assert.equal(s.sounds.playing,null);assert.ok(s.disc.paused);
  s.use('christmas-records');assert.equal(s.sounds.playing.key,'record-stille-nacht');
  s.world.listening=true;await s.run(1);assert.equal(s.sounds.playing,null,'a book read aloud stops the record');
  s.use('christmas-records');assert.equal(s.world.listening,false,'and a record pauses the book');s.world.place='west-wing';await s.run(1);assert.ok(s.sounds.playing,'heard from the wing');
  s.world.place='irish-room';await s.run(1);assert.equal(s.sounds.playing,null);
});

test('it is wired into the library, adds no light, and both things stand clear of their neighbours',()=>{
  const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8'),s=setup();
  assert.match(html,/startupScript\('christmas\.js'\);startupScript\('christmas-sounds\.js'\)/);assert.match(game,/christmasSounds\.tick\(\)/);assert.match(game,/christmasSounds\.interact\(focus\)/);
  s.scene.traverse(o=>assert.ok(!o.isLight));assert.equal(s.colliders.length,2);
  const [x,z,w,d]=s.colliders[0];assert.ok(z-d/2>10+.65,'clear of the gramophone');assert.ok(z+d/2<12.9-.95,'clear of the Austen Room’s door');assert.ok(x-w/2>-18.72);
  const [px,,pw]=s.colliders[1];assert.ok(px+pw/2<2.3,'clear of the window seat');
});
