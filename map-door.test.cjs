const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

// map-door.js: the unfolding Mercator on the Grand Hall's west wall, built for real with three.js.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const window={};vm.runInNewContext(fs.readFileSync('map-door.js','utf8'),{window,Math,Object,Float32Array});
const D=window.createMapDoor,near=(a,b,e=1e-6)=>Math.abs(a-b)<e;
function build({still=false,fail=false}={}){
  const scene=new THREE.Scene(),interactables=[],loads=[],log=[],player={pos:new THREE.Vector3(0,0,24),yaw:0};
  const d=D({THREE,scene,interactables,player,canvasTexture:()=>new THREE.Texture(),playSample:n=>log.push(n),reducedMotion:()=>still,
    loadTexture:(url,ok,bad)=>{loads.push(url);fail?bad():ok(new THREE.Texture())},enter:()=>log.push('enter'),look:k=>log.push('look '+k)});
  const run=s=>{for(let t=0;t<s;t+=.05)d.update(.05)};return {d,scene,interactables,loads,log,player,run};
}

test('it hangs flat and whole when open, and folds to one sheet’s size without tearing a sheet',()=>{
  const flat=D.foldsAt(1),shut=D.foldsAt(0);for(const k in flat){assert.equal(flat[k],0);assert.equal(shut[k],1)}
  for(let r=0;r<3;r++)for(let c=0;c<6;c++){const at=D.place(D.X[c],D.Y[r],c,r,flat);assert(near(at[0],D.X[c])&&near(at[1],D.Y[r])&&near(at[2],0))}
  const widest=Math.max(...D.X.slice(1).map((x,i)=>x-D.X[i])),tallest=Math.max(...D.Y.slice(1).map((y,i)=>D.Y[i]-y));
  const xs=[],ys=[],zs=[];
  for(const p of [0,.1,.2,.3,.45,.55,.7,.85,1])for(let r=0;r<3;r++)for(let c=0;c<6;c++){
    const f=D.foldsAt(p),q=[[0,0],[1,0],[0,1],[1,1]].map(([u,v])=>D.place(D.X[c+u],D.Y[r+v],c,r,f)),len=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
    assert(near(len(q[0],q[1]),D.X[c+1]-D.X[c],.01)&&near(len(q[0],q[2]),D.Y[r]-D.Y[r+1],.01),`sheet ${c},${r} keeps its size at ${p}`);
    for(const a of q)assert(a[2]>-1e-6,'nothing goes into the wall');
    if(p===0)for(const a of q){xs.push(a[0]);ys.push(a[1]);zs.push(a[2])}}
  const span=a=>Math.max(...a)-Math.min(...a);assert(span(xs)<widest+.25&&span(ys)<tallest+.05&&span(zs)<.2,'a neat packet');
});

test('it hangs between the west wing’s door and the Room of the Day, clear of both, and a reader fits its doorway',()=>{
  const {AT,W,H,DOORWAY}=D;assert(near(AT.x,-18.7)&&AT.z+W/2<-4.4&&AT.z-W/2>-13);
  assert(DOORWAY.x1-DOORWAY.x0>1.7&&DOORWAY.y1>2.4&&DOORWAY.y0<.15);
  const lamps={};vm.runInNewContext(fs.readFileSync('door-lamps.js','utf8'),{window:lamps,Math,Object});const l=lamps.DOOR_LAMPS.find(d=>d[0]==='map-hall');
  assert.equal(l[2],AT.z);assert(l[7].lamps>W/2+.15);assert(l[7].y-.58-.06-.32>.08+H+.1,'its name is over the map');
  assert.match(fs.readFileSync('exploration.js','utf8'),new RegExp(`\\['map-room',-18\\.7,${AT.z},`));assert.match(fs.readFileSync('hall-ceiling.js','utf8'),new RegExp(`\\['map-room',-17\\.8,${AT.z},`));
});

test('it fetches nothing from the rug, unfolds as the reader nears, opens closer still, and folds again once they have gone',()=>{
  const {d,loads,player,run,log,scene}=build();run(2);assert.equal(d.open,0);assert.equal(loads.length,0);
  player.pos.set(-12,0,4);run(1);assert.deepEqual(loads,['assets/maps/mercator-hall.jpg','assets/maps/hall-glimpse.jpg']);for(const f of loads)assert(fs.statSync(f).size<7e5,f);
  assert.equal(d.open,0);player.pos.set(-5,0,-8);run(5);assert.equal(d.open,0,'not from the far side of the bookcase');
  player.pos.set(-12.4,0,-8.2);run(5);assert.equal(d.open,1);assert.equal(d.door,0);assert(!d.view.visible&&d.mapPick.visible);
  player.pos.set(-15,0,-8.2);run(2);assert(d.door>1.7&&d.view.visible);assert(!log.includes('enter'),'it waits to be asked');
  player.pos.set(0,0,20);run(9);assert.equal(d.open,0);assert.equal(d.door,0);assert(!d.mapPick.visible);
  let lights=0;scene.traverse(o=>{if(o.isLight)lights++});assert.equal(lights,0);
});

test('E or a walk into the doorway goes in, once; the map itself can be looked at closely',()=>{
  const {d,player,run,log}=build();player.pos.set(-15,0,-8.2);assert(d.interact(d.doorPick));run(8);assert.equal(log.filter(x=>x==='enter').length,1,'asked early, it goes in when it has opened');
  assert(d.interact(d.mapPick));assert(log.includes('look mercator'));assert(!d.interact({userData:{type:'book'}}));
  const s=d.leave();player.pos.set(s.x,0,s.z);player.yaw=s.yaw;run(2);assert.equal(log.filter(x=>x==='enter').length,1,'coming out does not send the reader back');
  player.yaw=Math.PI/2;player.pos.set(-18,0,-8.2);run(.2);player.pos.set(-18,0,-8.2);assert.equal(log.filter(x=>x==='enter').length,2);
});

test('it is there at once for a reader who asks for less motion, and still opens if its picture fails',()=>{
  const a=build({still:true});a.player.pos.set(-15,0,-8.2);a.run(.2);assert.equal(a.d.open,1);
  const b=build({fail:true});b.player.pos.set(-15,0,-8.2);b.run(8);assert(b.d.door>1.7);
});

test('the room’s way out goes back by the door the reader came in by, and the old map is gone from the hall',()=>{
  const room=fs.readFileSync('map-room.js','utf8'),game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
  assert.match(room,/enter\('wing'\)/);assert.match(room,/enter\('hall'\)/);assert.match(room,/label:'THE GRAND HALL'/);assert.doesNotMatch(room,/buildHallMap|HALL_MAP/);
  assert.match(game,/reducedMotion:\(\)=>reducedMotion,\n\s+onViewerOpen/);
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(m=>m[1]);assert(order.indexOf('map-door.js')>=0&&order.indexOf('map-door.js')<order.indexOf('map-room.js'));
});
