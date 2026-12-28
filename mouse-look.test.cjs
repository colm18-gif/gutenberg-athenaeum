const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
const window={};vm.runInNewContext(fs.readFileSync('mouse-look.js','utf8'),{window,Math,Number});
const FRAME=1/60;
function run(look,moves,held=true,from=1000){let now=from,yaw=0,worst=0;const frame=()=>{const t=look.take(FRAME,now,yaw);yaw+=t.yaw;worst=Math.max(worst,Math.abs(t.yaw))};
  frame();for(const [x,y] of moves){now+=1000/60;look.move(x,y,1,held,now);frame()}for(let i=0;i<60;i++){now+=1000/60;frame()}return {yaw,worst}}
test('an ordinary movement turns the view all the way, and gently',()=>{
  const r=run(window.createMouseLook(),Array(30).fill([20,0]));
  assert.ok(Math.abs(r.yaw+600*.0013)<.002,`turned ${r.yaw}`);
});
test('a quick flick is kept, so long as it gathers speed',()=>{
  const r=run(window.createMouseLook(),[[20,0],[60,0],[70,0],[60,0],[20,0]]);assert.ok(Math.abs(r.yaw+230*.0013)<.002);
});
test('a false jump, alone or there and back, turns nothing',()=>{
  const still=run(window.createMouseLook(),Array(20).fill([5,0])).yaw;
  const steady=Array(20).fill([5,0]);
  for(const jump of [[[900,0]],[[-900,40]],[[900,0],[-900,0]]]){
    const r=run(window.createMouseLook(),[...steady.slice(0,10),...jump,...steady.slice(10)]);
    assert.ok(Math.abs(r.yaw-still)<.002,`${JSON.stringify(jump)} turned ${r.yaw-still}`);
  }
});
test('the first reports as the pointer is taken are let go',()=>{
  const look=window.createMouseLook();look.taken(1000);assert.equal(look.move(100,0,1,true,1040),false);assert.equal(look.move(10,0,1,true,1200),true);
});
test('what was moved while the library stalled does not whip the view round',()=>{
  const look=window.createMouseLook();look.take(FRAME,1000,0);for(let i=0;i<30;i++)look.move(100,0,1,true,1010+i*20);
  let yaw=0,now=1700;for(let i=0;i<60;i++){yaw+=look.take(FRAME,now,yaw).yaw;now+=17}
  assert.ok(Math.abs(yaw)<=.121,`turned ${yaw}`);
});
test('a reader stood somewhere else is not turned from it',()=>{
  const look=window.createMouseLook();look.take(FRAME,1000,0);look.move(150,0,1,false,1005);assert.equal(look.take(FRAME,1016,3).yaw,0);
});
test('the speed is the reader’s to set, and is kept',()=>{
  const s=window.ATHENAEUM_LOOK_SPEED;assert.equal(s.read(null),1);assert.equal(s.read('50'),.5);assert.equal(s.read('9999'),2.5);assert.equal(s.read('x'),1);
  assert.match(html,new RegExp(`<input id="lookSpeed" type="range" min="${s.least}" max="${s.most}" step="5" value="${s.ordinary}">`));
  assert.match(game,/localStorage\.setItem\('athenaeum-look-speed'/);assert.match(game,/\$\('#lookSpeed'\)\.addEventListener\('input'/);
  assert.match(game,/dx\*\.0034\*lookSpeed/,'touch too');assert.match(game,/rx\*2\.4\*dt\*lookSpeed/,'and a controller');
});
test('a drag let go of outside the window is over',()=>{assert.match(game,/if\(!locked&&!\(e\.buttons&1\)\)\{dragging=false;return\}/)});
test('nobody need click before the mouse turns the view',()=>{
  assert.match(game,/const mayFollow=\(\)=>mouseLook&&!touchMode&&!locked&&gameActive\(\)&&!antipodes\?\.aboard/);
  assert.match(game,/if\(!following\)\{following=true;return\}/,'the arrow coming back over the view does not whip it round');
  assert.match(game,/!mayFollow\(\)\)return;requestLookLock\(true\)/,'the first walking key takes the pointer');
  assert.doesNotMatch(html,/click the view first/);assert.doesNotMatch(game,/[Cc]lick the view, look/);
});
