const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8');
const game=fs.readFileSync('game.js','utf8');
const source=fs.readFileSync('room-ambience.js','utf8');
const RECORDINGS=Object.fromEntries([...source.slice(source.indexOf('const RECORDINGS={'),source.indexOf('};',source.indexOf('const RECORDINGS={'))).matchAll(/'?([a-z0-9-]+)'?:'(assets\/audio\/[a-z0-9\/-]+\.ogg)'/g)].map(m=>[m[1],m[2]]));

function stub(){const target=function(){};return new Proxy(target,{get(t,k){if(k in t)return t[k];if(k===Symbol.toPrimitive)return()=>0;if(k==='then'||k===Symbol.iterator)return undefined;t[k]=stub();return t[k]},apply(){return stub()},construct(){return stub()},set(t,k,v){t[k]=v;return true}})}
function recipes(){const context={window:{},Math,fetch};vm.runInNewContext(source,context);return context.window.createRoomAmbience({audioCtx:stub(),master:stub()}).recipes}

test('room ambience loads before the game and runs on its own timer, so clocks keep ticking while reading',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(match=>match[1]);
  assert.ok(order.indexOf('room-ambience.js')>-1&&order.indexOf('room-ambience.js')<order.indexOf('game.js'));
  assert.match(game,/roomAmbience=window\.createRoomAmbience\?\.\(\{audioCtx,master\},\(\)=>!lowBandwidth\)/);
  assert.match(game,/roomAmbience\.update\(\{place:analyticsRoom\(\),covered:worldIsCovered\(\)&&!reading,reading,listening:!!audiobooks\?\.playing,height:player\.pos\.y,leak:reading\?null:exploration\?\.doorLeak\(\)\}\)\},250\)/);
  assert.match(source,/RECORDINGS\[kind\]&&allowExternalSounds\(\)/,'recorded beds respect the low-bandwidth preference');
  assert.match(source,/RECORDINGS\[type\]\?\(allowExternalSounds\(\)\?recordedBuffer\(type\):null\)/,'recorded events respect it too');
});

test('every charted room has its own ambience',()=>{
  const all=recipes(),register=game.slice(game.indexOf('const PLACE_GROUPS=['),game.indexOf('const PLACE_INFO=')),places=[...register.matchAll(/\['([a-z-]+)','[^']+'\]/g)].map(m=>m[1]);
  const themeKeys=[...game.matchAll(/\{key:'([a-z]+)',wall:/g)].map(m=>m[1]);
  assert.ok(places.length>25&&themeKeys.length>=10);
  for(const id of [...places,...themeKeys,'contested'])assert.ok(all[id],`no ambience for ${id}`);
});

test('recipes only use sounds the module can make',()=>{
  const all=recipes(),events=new Set([...source.matchAll(/^\s{6}([a-z]+):\(\)=>buffer\(/gm)].map(m=>m[1]).concat('chimes','steps',Object.keys(RECORDINGS))),beds=new Set([...source.matchAll(/kind==='([a-z-]+)'/g)].map(m=>m[1]).concat(Object.keys(RECORDINGS)));
  for(const [id,recipe] of Object.entries(all)){
    for(const [kind] of recipe.beds||[])assert.ok(beds.has(kind),`${id} bed ${kind}`);
    for(const [type] of recipe.events||[])assert.ok(events.has(type),`${id} event ${type}`);
    for(const [interval,type] of recipe.ticks||[]){assert.ok(events.has(type),`${id} tick ${type}`);assert.ok(interval>=.25,`${id} tick interval`)}
  }
});

test('the Burns Room alone has the quiet rain recording and the fetch waits for entry',()=>{
  const context={window:{},Math,fetch:()=>{throw new Error('must remain lazy')}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx:stub(),master:stub()}),all=ambience.recipes;
  assert.deepEqual(Array.from(all['burns-room'].beds,bed=>bed[0]),['fire','window-rain']);
  for(const [id,recipe] of Object.entries(all))if(id!=='burns-room')assert.ok(!(recipe.beds||[]).some(([kind])=>kind==='window-rain'),id);
  assert.equal(ambience.active,0);
});

test('low-bandwidth mode requests no recording',()=>{
  let requests=0;const context={window:{},Math,fetch:()=>{requests++;throw new Error('not allowed')}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx:stub(),master:stub()},()=>false);
  for(const place of ['burns-room','pitcairn','galapagos','walden','walden-house'])ambience.update({place});
  assert.equal(requests,0);
});

test('the recordings are few, on disk, credited, and each used where it belongs',()=>{
  assert.deepEqual(Object.keys(RECORDINGS).sort(),['chair','churchbells','cicadas','cowbells','dictionary','fountainrec','kookaburra','loons','morepork','nightingale','oystercatcher','pages','pebbles','pencil','readingroom','robin','sealions','steam','step0','step1','step2','surf','tawnyowl','ute','whale','whippoorwills','whistle','window-rain']);
  const credits=fs.readFileSync('assets/audio/CREDITS.md','utf8');
  for(const file of Object.values(RECORDINGS)){assert.ok(fs.existsSync(file),file);assert.ok(credits.includes(file.split('/').pop()),`${file} is credited`)}
  const all=recipes(),uses={};
  for(const [id,recipe] of Object.entries(all))for(const [kind] of [...(recipe.beds||[]),...(recipe.events||[])])if(RECORDINGS[kind])(uses[kind]||=new Set()).add(id);
  assert.deepEqual([...uses.surf].sort(),['pitcairn','tahiti','verne-sea']);
  assert.deepEqual([...uses.sealions],['galapagos']);
  assert.deepEqual([...uses.whistle].sort(),['walden','walden-house']);
  const where={loons:['canada-room'],whippoorwills:['walden','walden-house'],tawnyowl:['forest'],nightingale:['roof-garden'],robin:['dickinson-room'],whale:['nemo-room'],oystercatcher:['faroe'],kookaburra:['australian-room'],morepork:['new-zealand-room'],steam:['railway-platform'],churchbells:['scrooge-room'],cicadas:['celsus-court'],cowbells:['mountain'],fountainrec:['nights-courtyard'],pebbles:['crusoe-island'],ute:['tahiti']};
  for(const [name,rooms] of Object.entries(where))assert.deepEqual([...uses[name]].sort(),rooms,name);
  // A recording that stands in for a synthesised call names it, so low-bandwidth readers still hear one.
  for(const recipe of Object.values(all))for(const [type,,,options] of recipe.events||[])if(options?.fallback)assert.ok(!RECORDINGS[options.fallback[0]],type);
  assert.ok(all['arctic-room'].events.some(([type])=>type==='icegroan')&&all['arctic-room'].events.some(([type])=>type==='icecrack'));
});

test('a recorded event is fetched once on entering its room and skipped until it has loaded',async()=>{
  let requests=0;const sources=[],decoded={length:48000,seals:true};
  const node=()=>({gain:{value:0,setTargetAtTime(){}},frequency:{value:0,setTargetAtTime(){}},Q:{value:0},pan:{value:0},playbackRate:{value:1},connect(){return this},disconnect(){},start(){this.started=true},stop(){}});
  const audioCtx={sampleRate:8000,currentTime:0,state:'running',createGain:node,createBiquadFilter:node,createStereoPanner:node,createOscillator:node,createBufferSource(){const source=node();sources.push(source);return source},createBuffer(c,l){return {length:l,getChannelData:()=>new Float32Array(l)}},decodeAudioData:async()=>decoded};
  const context={window:{},Math,fetch:async url=>{requests++;assert.equal(url,'assets/audio/galapagos-sea-lion.ogg');return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx,master:node()});
  ambience.update({place:'galapagos'});
  assert.equal(requests,1);
  await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
  for(let t=0;t<600;t++){audioCtx.currentTime=t;ambience.update({place:'galapagos'})}
  assert.equal(requests,1);
  assert.ok(sources.some(item=>item.buffer===decoded&&item.started),'the seals are heard once loaded');
});

test('entering the Burns Room fetches the rain once and starts it as a loop',async()=>{
  let requests=0;const loaded={rain:true},sources=[];
  const node=()=>({gain:{value:0,setTargetAtTime(){}},frequency:{value:0,setTargetAtTime(){}},Q:{value:0},playbackRate:{value:1},connect(){return this},disconnect(){},start(){this.started=true},stop(){}});
  const audioCtx={sampleRate:24000,currentTime:0,state:'running',createGain:node,createBiquadFilter:node,createBufferSource(){const source=node();sources.push(source);return source},createBuffer(){return {getChannelData:()=>new Float32Array(2)}},decodeAudioData:async()=>loaded};
  const context={window:{},Math,fetch:async()=>{requests++;return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx,master:node()});
  assert.equal(requests,0);
  ambience.update({place:'burns-room'});
  assert.equal(requests,1);
  await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
  assert.equal(requests,1);
  const rain=sources.find(item=>item.buffer===loaded);
  assert.ok(rain,'the decoded rain recording becomes the room bed');
  assert.equal(rain.loop,true);
  assert.equal(rain.started,true);
});

test('rooms left behind are torn down once silent, and menus soften the sound',()=>{
  assert.match(source,/if\(now-room\.silentSince>6\)teardown\(room\)/);
  assert.match(source,/const target=state\.covered\?\.25:state\.listening\?\.5:state\.reading\?\.7:1/);
});

test('the Grand Hall and gallery hear only other readers, footsteps overhead and the clock, and the horologist and Wells rooms do not tick',()=>{
  const all=recipes(),people=new Set(['pages','chair','pencil','dictionary','steps']);
  for(const id of ['main-library','upper-floor']){
    assert.equal(all[id].beds.map(([kind])=>kind).join(),'readingroom',id);
    assert.ok(!(all[id].ticks||[]).length,id);
    for(const [type,,gain,options] of all[id].events){assert.ok(people.has(type),`${id}: ${type}`);assert.ok(gain<=.12,`${id}: ${type} stays quiet`);assert.ok(type==='steps'||options?.lowpass,`${id}: ${type} is heard from a distance`)}
    assert.ok(all[id].strikes,`${id} hears the clock`);
  }
  assert.ok(!all['upper-floor'].events.some(([type])=>type==='steps'),'nobody walks overhead on the gallery itself');
  for(const id of ['curious-horologist','wells'])assert.ok(!(all[id].ticks||[]).length,`${id} has no ticking clock`);
});

test('there is no background drone',()=>{
  assert.doesNotMatch(game,/ambientPadGain|padFilter|\[73\.42,'sine'/);
});

test('there is no continuous rain hiss',()=>{
  assert.doesNotMatch(game,/soundscape\.makeRainSource\(\)|src\.connect\(filter\)\.connect\(noiseGain\)/);
});

test('room sounds are built in the background, a few milliseconds at a time',()=>{
  assert.match(source,/function warmUp\(deadline\)/);
  assert.match(source,/if\(\(i&16383\)===0\)yield;/,'long buffers pause regularly while being built');
  assert.match(source,/const job=jobs\.get\(key\);if\(job\)\{for\(const _ of job\.steps\);/,'a room entered early still gets its sound, finishing the build on the spot');
});

test('decoded recordings are let go once their rooms are gone, all but the last few',async()=>{
  const node=()=>({gain:{value:0,setTargetAtTime(){}},frequency:{value:0,setTargetAtTime(){}},Q:{value:0},pan:{value:0},playbackRate:{value:1},connect(){return this},disconnect(){},start(){},stop(){}});
  const audioCtx={sampleRate:8000,currentTime:0,state:'running',createGain:node,createBiquadFilter:node,createStereoPanner:node,createOscillator:node,createBufferSource:node,createBuffer(c,l){return {length:l,getChannelData:()=>new Float32Array(l)}},decodeAudioData:async()=>({length:1})};
  const fetched=[];const context={window:{},Math,fetch:async url=>{fetched.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx,master:node()});
  const places=['canada-room','forest','roof-garden','dickinson-room','nemo-room','faroe','canada-room'];
  for(const place of places){
    ambience.update({place});await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
    for(let t=0;t<120;t++){audioCtx.currentTime+=1;ambience.update({place})}
  }
  // The loons were let go after four other rooms, so going back fetches them again (from the browser's cache).
  assert.equal(fetched.filter(url=>url.endsWith('canada-loon.ogg')).length,2);
});

function fakeAudio(){
  const started=[];const node=()=>({gain:{value:0,setTargetAtTime(){}},frequency:{value:0,setTargetAtTime(){}},Q:{value:0},pan:{value:0},playbackRate:{value:1},connect(){return this},disconnect(){},start(at){started.push({node:this,at})},stop(){}});
  const audioCtx={sampleRate:8000,currentTime:0,state:'running',createGain:node,createBiquadFilter:node,createStereoPanner:node,createOscillator:node,createBufferSource:node,createBuffer(c,l){return {length:l,getChannelData:()=>new Float32Array(l)}},decodeAudioData:async()=>({length:1})};
  return {audioCtx,node,started};
}

test('the hall clock strikes the hour once, as many times as the hour, and not at other minutes',()=>{
  const {audioCtx,node,started}=fakeAudio();let now=new Date(2026,11,11,14,59,30);
  class FakeDate extends Date{constructor(...a){super(...(a.length?a:[now.getTime()]))}}
  const context={window:{},Math,Date:FakeDate,fetch:async()=>({ok:true,arrayBuffer:async()=>new ArrayBuffer(4)})};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx,master:node()});
  const strikes=()=>started.filter(item=>item.node.playbackRate.value===.5).length;
  ambience.update({place:'main-library'});assert.equal(strikes(),0);
  now=new Date(2026,11,11,15,0,5);audioCtx.currentTime=30;ambience.update({place:'main-library'});assert.equal(strikes(),3);
  audioCtx.currentTime=40;ambience.update({place:'main-library'});assert.equal(strikes(),3,'once an hour');
  now=new Date(2026,11,11,0,0,5);audioCtx.currentTime=50;ambience.update({place:'main-library'});assert.equal(strikes(),15,'midnight strikes twelve');
});

test('footsteps overhead walk across the room, muffled, once their recordings have loaded',async()=>{
  const {audioCtx,node,started}=fakeAudio();const fetched=[];
  const context={window:{},Math,fetch:async url=>{fetched.push(url);return {ok:true,arrayBuffer:async()=>new ArrayBuffer(4)}}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx,master:node()});
  ambience.update({place:'main-library'});
  for(const n of [0,1,2])assert.ok(fetched.includes(`assets/audio/footsteps/wood-00${n}.ogg`));
  await new Promise(resolve=>setImmediate(resolve));await new Promise(resolve=>setImmediate(resolve));
  for(let t=0;t<1200;t++){audioCtx.currentTime=t;ambience.update({place:'main-library'})}
  assert.ok(started.length>20,'other readers and footsteps are heard over twenty minutes');
});
