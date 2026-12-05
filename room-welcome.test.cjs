// A reader sent by a ?room= link (how most letters bring people in) is welcomed in the room, and the first-visit
// tour is kept for when they reach the Grand Hall's entrance, not switched off for good (5 December 2026).
const test=require('node:test'),assert=require('node:assert'),fs=require('fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8');
const tour=game.slice(game.indexOf("const tour=(()=>{const box=$('#tour')"),game.indexOf('// ---- Continue reading:'));

test('a room link welcomes a new reader instead of ending the tour',()=>{
  assert.match(game,/go=roomLink\(key\);if\(!go\)return false;if\(resumingPlace\)tour\?\.finish\?\.\(\);else tour\?\.welcome\?\.\(\);/);
  assert.match(tour,/function welcome\(\)\{if\(!pending\)\{finish\(\);return\}if\(localStorage\.getItem\(WELCOME_KEY\)\)\{hallLater=true;return\}steps=WELCOME;/);
});

test('the welcome has three steps: how to move, that things have cards, and the way on',()=>{
  const block=tour.slice(tour.indexOf('const WELCOME=['),tour.indexOf("const WELCOME_KEY="));
  assert.equal((block.match(/\{text:/g)||[]).length,3);
  assert.match(block,/Press \? for every key/);
  assert.match(block,/stick in the bottom-left corner/,'touch readers get their own words');
  assert.match(block,/Most rooms keep a secret/);
  assert.match(block,/R, or ⌂, takes you to the Grand Hall/);
  assert.doesNotMatch(block,/gutenberg\.org|read\.html/i,'it sends readers round the room, not to plain text');
});

test('finishing the welcome keeps the tour for the Grand Hall; skipping it skips both',()=>{
  assert.match(tour,/if\(steps===WELCOME\)\{localStorage\.setItem\(WELCOME_KEY,'1'\);steps=STEPS;step=-1;hallLater=pending;return\}/);
  assert.match(tour,/if\(hallLater&&step<0&&started&&gameActive\(\)&&player\.pos\.y<3&&Math\.hypot\(player\.pos\.x,player\.pos\.z-20\)<9\)\{hallLater=false;show\(0\);return\}/);
  assert.match(tour,/skips the tour too \*\/steps=STEPS;finish\(\);/);
  assert.match(tour,/aside\(line\)\{if\(step<0\|\|step>=steps\.length\|\|steps!==STEPS\)return false;/,'the fallen book’s pencilled line belongs to the tour');
});

test('using anything counts, whichever room handles it',()=>{
  const at=game.indexOf("{const preWelcomeInteract=interact;interact=function(){if(focus&&!selected)tour?.used?.();return preWelcomeInteract()}}");
  assert.ok(at>0);
  assert.equal(game.slice(at+60).search(/\binteract=function/),-1,'the counter wraps interact last, so no room handles a use before it');
});
