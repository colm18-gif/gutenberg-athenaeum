const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8');
const game=fs.readFileSync('game.js','utf8');
const source=fs.readFileSync('room-ambience.js','utf8');

function stub(){const target=function(){};return new Proxy(target,{get(t,k){if(k in t)return t[k];if(k===Symbol.toPrimitive)return()=>0;if(k==='then'||k===Symbol.iterator)return undefined;t[k]=stub();return t[k]},apply(){return stub()},construct(){return stub()},set(t,k,v){t[k]=v;return true}})}
function recipes(){const context={window:{},Math,fetch};vm.runInNewContext(source,context);return context.window.createRoomAmbience({audioCtx:stub(),master:stub()}).recipes}

test('room ambience loads before the game and runs on its own timer, so clocks keep ticking while reading',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(match=>match[1]);
  assert.ok(order.indexOf('room-ambience.js')>-1&&order.indexOf('room-ambience.js')<order.indexOf('game.js'));
  assert.match(game,/roomAmbience=window\.createRoomAmbience\?\.\(\{audioCtx,master\},\(\)=>!lowBandwidth\)/);
  assert.match(game,/roomAmbience\.update\(\{place:analyticsRoom\(\),covered:worldIsCovered\(\)&&!reading,reading,listening:!!audiobooks\?\.playing,height:player\.pos\.y,leak:reading\?null:exploration\?\.doorLeak\(\)\}\)\},250\)/);
  assert.match(source,/fetch\('assets\/audio\/rain-window\.ogg'\)/,'the sole external sound is the Burns Room rain');
  assert.match(source,/kind==='window-rain'&&allowExternalSounds\(\)/,'the external bed respects the low-bandwidth preference');
});

test('every charted room has its own ambience',()=>{
  const all=recipes(),register=game.slice(game.indexOf('const PLACE_GROUPS=['),game.indexOf('const PLACE_INFO=')),places=[...register.matchAll(/\['([a-z-]+)','[^']+'\]/g)].map(m=>m[1]);
  const themeKeys=[...game.matchAll(/\{key:'([a-z]+)',wall:/g)].map(m=>m[1]);
  assert.ok(places.length>25&&themeKeys.length>=10);
  for(const id of [...places,...themeKeys,'contested'])assert.ok(all[id],`no ambience for ${id}`);
});

test('recipes only use sounds the module can make',()=>{
  const all=recipes(),events=new Set([...source.matchAll(/^\s{6}([a-z]+):\(\)=>buffer\(/gm)].map(m=>m[1]).concat('chimes')),beds=new Set([...source.matchAll(/kind==='([a-z-]+)'/g)].map(m=>m[1]));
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

test('low-bandwidth mode does not request the external rain recording',()=>{
  let requests=0;const context={window:{},Math,fetch:()=>{requests++;throw new Error('not allowed')}};vm.runInNewContext(source,context);
  const ambience=context.window.createRoomAmbience({audioCtx:stub(),master:stub()},()=>false);
  ambience.update({place:'burns-room'});
  assert.equal(requests,0);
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

test('the Grand Hall and gallery add nothing, and the horologist and Wells rooms do not tick',()=>{
  const all=recipes();
  for(const id of ['main-library','upper-floor'])assert.equal((all[id].events||[]).length+(all[id].ticks||[]).length+all[id].beds.length,0,id);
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
