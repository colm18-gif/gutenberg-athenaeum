// Keys & controls, full screen and controllers (29 November 2026): the card lists what the handlers really do.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8'),css=fs.readFileSync('styles.css','utf8');
const all=fs.readdirSync('.').filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(f,'utf8')).join('\n');
const card=html.slice(html.indexOf('<div id="controls"'),html.indexOf('<div id="settings"'));

test('the keys and controls card opens from the pause menu, from Settings and with ?',()=>{
  assert.ok(card.length>500,'the card is in the page');
  for(const id of ['pauseControls','settingsControls','closeControls'])assert.match(html,new RegExp(`id="${id}"`));
  assert.match(game,/e\.key==='\?'&&started/);
  assert.match(game,/function gameActive\(\)\{return [^}]*!controlsOpen/,'walking stops while it is open');
  assert.match(css,/#controls\{/);
});

test('every key the card names does something',()=>{
  const keyboard=card.slice(card.indexOf('Keyboard and mouse'),card.indexOf('On a phone'));
  for(const [,k] of keyboard.matchAll(/<kbd>([A-Z])<\/kbd>/g))if(!'WASD'.includes(k))assert.ok(all.includes(`code==='Key${k}'`),`Key${k} is handled somewhere`);
  for(const k of ['KeyW','KeyA','KeyS','KeyD','ShiftLeft'])assert.ok(game.includes(`keys.${k}`),k);
  assert.ok(all.includes('keys.Space'),'Space leaps');
});

test('full screen is offered only where the browser allows it',()=>{
  assert.match(html,/id="pauseFullscreen"[^>]*>Full screen/);assert.match(html,/class="ghost hidden" id="pauseFullscreen"/);
  assert.match(game,/requestFullscreen\|\|fsRoot\.webkitRequestFullscreen/);
  assert.match(game,/e\.code==='KeyF'/);
});

test('a controller walks, looks and steers the menus',()=>{
  assert.match(game,/navigator\.getGamepads/);assert.match(game,/gamepadconnected/);
  assert.match(game,/forward=clamp\(keyForward\+touchMoveY\+padMoveY/,'the left stick walks as the touch stick does');
  assert.match(game,/padSprint\)\?1\.45:1/);
  assert.match(game,/touchMoveX\|\|touchMoveY\|\|padMoveX\|\|padMoveY\|\|!gameActive\(\)\)\{approach=null/,'a stick stops a walk to a book');
  // Polled only while one is plugged in.
  assert.match(game,/if\(!pad\)\{padMoveX=padMoveY=0;padSprint=false;padFrame=0;return\}/);
});
