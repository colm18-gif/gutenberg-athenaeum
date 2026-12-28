const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),source=read('serendipity-machine.js'),game=read('game.js');
const window={};new Function('window',source)(window);const S=window.ATHENAEUM_SERENDIPITY;

test('the machine runs the full width of the long bookcase, back and forth, and never uphill on its rails',()=>{
  const us=S.TUBE.map(p=>p[0]);assert.ok(Math.max(...us)>9.5&&Math.min(...us)<-9.5);
  for(const [u,y] of S.TUBE){assert.ok(Math.abs(u)<=10.9-.19,'on the bookcase');assert.ok(y+.22<7.8,'under its top')}
  for(const [key,[u0,y0,u1,y1]] of Object.entries(S.TRACKS)){assert.ok(y1<y0,`${key} runs downhill`);assert.ok(Math.abs(u0)<10.9&&Math.abs(u1)<10.9)}
  // each part hands the ball on to the next, a little lower
  assert.ok(S.TRACKS.bells[3]>S.TRACKS.back[1]&&S.TRACKS.back[3]>S.TRACKS.low[1]);
});

test('the archway through the bookcase stays clear',()=>{
  const at=([u0,y0,u1,y1],u)=>y0+(y1-y0)*(u-u0)/(u1-u0);
  for(const u of [-1.45,0,1.45])assert.ok(at(S.TRACKS.arch,u)-.35>3.9,'the track and its brackets pass over the arch');
  for(const [,[u0,,u1]] of Object.entries(S.TRACKS).filter(([k])=>k!=='arch'))assert.ok(Math.max(u0,u1)<-1.6||Math.min(u0,u1)>1.6);
  for(const m of source.matchAll(/collider\?\.\((-?[\d.]+),WALL_Z-\.2,([\d.]+)/g)){const x=+m[1],w=+m[2];assert.ok(x-w/2>1.6||x+w/2<-1.6,'no collider in the archway')}
});

test('one run is eight to ten seconds, its stages follow on, and an erratum ends sooner',()=>{
  const T=S.TIMES,seconds=T.end/S.RATE;assert.ok(seconds>=8&&seconds<=10,`${seconds}`);
  const order=['tube','bells','scale','back','wheel','low','screw','arch','funnel'];
  for(let i=1;i<order.length;i++)assert.equal(T[order[i]][0],T[order[i-1]][1],order[i]);
  assert.equal(S.ERRATA.drop[0],T.wheel[1],'it goes wrong at the wheel');assert.ok(S.ERRATA.end<T.end);
});

test('odd books are in the core list, and the machine names every stage',()=>{
  const core=game.slice(game.indexOf('const books=['),game.indexOf('const books=[')+200000);
  for(const id of S.ODD)assert.match(core,new RegExp(`\\[${id},\\s*['"]`),`${id}`);
  assert.equal(S.PLATES.length,10);assert.ok(S.PLATES.includes('ERRATA'));
});

test('pulling again skips to the book, and a reader who asks for less motion gets it at once',()=>{
  assert.match(game,/function pullMachine\(d\)\{if\(serendipity\?\.running\)\{serendipity\.skip\(\);return\}/);
  assert.match(game,/isReducedMotion:\(\)=>reducedMotion,forceErrata/);assert.match(source,/if\(run\|\|isReducedMotion\(\)\)return false/);
  assert.match(game,/The empty tray begins to glow…',2\.5\);setTimeout\(give,1300\)/,'the short pull is still there');
  assert.match(source,/if\(!inHall\)\{finish\(\);return\}/,'leaving the hall finishes it');
  assert.match(source,/pulls>1&&/,'never an erratum on the first pull');
});

test('it adds no lights, and is not drawn from the far side of the bookcase',()=>{
  assert.doesNotMatch(source,/new THREE\.\w*Light\(/);assert.match(source,/root\.visible=!inHall\|\|p\.z<WALL_Z/);
});

test('books on the long bookcase cannot be taken through its back',()=>{
  assert.match(game,/for\(const c of longCases\)c\.userData\.booksFace=\[0,1\]/);assert.match(game,/object\.userData\?\.facing\|\|object\.parent\?\.userData\?\.booksFace/);
});

test('a second book in the tray is found though as many things can be picked as before',()=>{
  const game=require('node:fs').readFileSync(require('node:path').join(__dirname,'game.js'),'utf8'),src=game.match(/function collectActiveInteractables\(\)\{.*\n/)[0];
  const run=new Function(`let built=0,indexedInteractableCount=-1,indexedLast=null;const interactables=['lever','first book'],focusCandidates=[],dynamicInteractables=[],interactableCells=new Map(),camera={position:{x:0,z:0}},SPATIAL_CELL_SIZE=10;
    function rebuildInteractableIndex(){built++;indexedInteractableCount=interactables.length}
    ${src}
    collectActiveInteractables();collectActiveInteractables();const before=built;interactables.splice(1,1);interactables.push('second book');collectActiveInteractables();collectActiveInteractables();return [before,built]`);
  assert.deepEqual(run(),[1,2]);
});
