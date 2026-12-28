// About the library (28 December 2026): the card in the pause menu, and the sound switch that moved to Settings for it.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('index.html','utf8'),game=fs.readFileSync('game.js','utf8'),css=fs.readFileSync('styles.css','utf8');
const card=html.slice(html.indexOf('<div id="about"'),html.indexOf('<div id="settings"'));

test('the pause menu opens the card, and the card says what is so',()=>{
  const pause=html.slice(html.indexOf('<div id="pause"'),html.indexOf('<div id="controls"'));
  assert.match(pause,/id="pauseAbout"[^>]*>About the library<\/button><button[^>]*id="pauseSupport"/);
  const count=fs.readFileSync('book/index.html','utf8').match(/Dark, (\d+) in all/)[1];
  assert.equal(card.match(/id="aboutBooks">([\d,]+)</)[1].replace(',',''),count,'the number of books is the catalogue\u2019s');
  assert.match(card,/made by an Irish librarian/);
  assert.match(card,/OpenStreetMap/);assert.match(card,/Copernicus/);
  assert.doesNotMatch(card,/AI Journal/i);
});
test('it holds the reader still, and Escape, a controller and the buttons all work',()=>{
  assert.match(game,/function gameActive\(\)\{return [^}]*!aboutOpen/);
  assert.match(game,/if\(aboutOpen\)\{if\(e\.code==='Escape'\)/);
  assert.match(game,/PANELS=\[[^\]]*'#about'/);assert.match(game,/PAD\.B\)\{if\(aboutOpen\)closeAbout/);
  for(const id of ['closeAbout','aboutWrite','aboutSupport','aboutCredits']){assert.ok(card.includes(`id="${id}"`),id);assert.ok(game.includes(`$('#${id}').addEventListener`),id)}
  assert.match(css,/#about\.hidden/);
  assert.match(css,/\.settings-card button\.ghost\{color:#3a2a17/,'its buttons can be read on the cream card');
});
test('the switch in Settings presses the sound button and shows how things stand',()=>{
  assert.match(game,/syncSettingsForm\(\)\{\$\('#soundOn'\)\.checked=!muted/);
  assert.match(game,/\$\('#soundOn'\)\.addEventListener\('change',e=>\{if\(e\.target\.checked===muted\)ui\.mute\.click\(\)/);
});
