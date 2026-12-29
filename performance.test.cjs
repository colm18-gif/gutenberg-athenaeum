const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');

const game=fs.readFileSync('game.js','utf8');
const stair=fs.readFileSync('high-staircase.js','utf8');
const train=fs.readFileSync('night-train.js','utf8');
const html=fs.readFileSync('index.html','utf8');
test('real cover art is requested individually, visibly and only while stationary',()=>{
  assert.doesNotMatch(html,/cover-shard-map/);
  assert.match(game,/function requestRealCover\(book\)/);
  assert.match(game,/fetch\(`covers\/books\/\$\{encodeURIComponent\(id\)\}\.jpg`/);
  assert.doesNotMatch(game,/covers\/shard_/);
  assert.match(game,/tmpWorldPosition\.distanceToSquared\(camera\.position\)<144/);
  assert.match(game,/coverFrustum\.containsPoint\(tmpWorldPosition\)/);
  assert.match(game,/requestIdleCallback/);
  assert.match(game,/playerIsMoving\(\)/);
  assert.match(game,/noteCoverMotion\(\)/);
  assert.match(game,/realCoverController\.abort\(\)/);
  assert.match(game,/queueCoverMesh\(bm\)/);
});

test('individual cover assets exist for every former shard entry',()=>{
  const ids=new Set();
  for(const name of fs.readdirSync('covers').filter(name=>/^shard_\d+\.json$/.test(name))){
    const shard=JSON.parse(fs.readFileSync(`covers/${name}`,'utf8'));
    for(const id of Object.keys(shard))ids.add(id);
  }
  assert.ok(ids.size>100);
  for(const id of ids)assert.ok(fs.statSync(`covers/books/${id}.jpg`).size>100,`missing cover ${id}`);
});

test('lightweight illustrated covers remain visible before detailed covers load',()=>{
  assert.match(game,/function lightweightCoverTexture\(book\)/);
  assert.match(game,/\},128,188\)/);
  assert.match(game,/new THREE\.MeshStandardMaterial\(\{map:lightweightCoverTexture\(book\),color:0xffffff,roughness\}\)/);
  assert.match(game,/if\(lowBandwidth\)data\.loaded=true;else requestRealCover\(data\.book\)/);
});

test('Arm Chair 01 replaces reading-chair visuals while keeping interaction and a fallback',()=>{
  assert.match(game,/ArmChair_01\/ArmChair_01_1k\.gltf/);
  assert.match(game,/if\(!\['armchair','sofa','feature'\]\.includes\(modelKey\)\|\|lowBandwidth\|\|lowPowerDevice\|\|phoneScreen&&modelKey==='feature'\)return/);
  assert.match(game,/seatTemplate\(asset\)\.then\(template=>/);
  assert.match(game,/node\.userData=data;interactables\.push\(node\)/);
  assert.match(game,/group\.add\(model\);\s*parts\.forEach\(part=>\{part\.visible=false\}\)/);
  assert.match(game,/\}\)\.catch\(\(\)=>\{\}\)/);
  assert.match(game,/const seat=new THREE\.Mesh\(new THREE\.BoxGeometry\(2\.1,\.55,1\.9\),MAT\.fabric\)/);
});

test('movement and interaction use nearby spatial cells instead of whole-library scans',()=>{
  assert.match(game,/const SPATIAL_CELL_SIZE=12,colliderCells=new Map\(\)/);
  assert.match(game,/for\(const c of nearbyColliders\(x,z\)\)/);
  assert.match(train,/nearbyColliders\(x,z\)\.some/);
  assert.match(game,/function collectActiveInteractables\(\)/);
  assert.match(game,/focusCheckTimer=\.065/);
  assert.match(game,/raycaster\.intersectObjects\(focusCandidates,false\)/);
});

test('closed rooms are independently detached and remote rooms build only when entered',()=>{
  assert.match(game,/registerRoomPerformanceZones\('theme-'\+destination/);
  assert.match(game,/buildThemeRooms\(hp\.destination\)/);
  assert.match(game,/themeRoomDefs\.filter\(def=>def\.key===destination\)/);
  assert.match(game,/registerRoomPerformanceZones\('memory'/);
  assert.match(game,/if\(focus\?\.userData\?\.type==='basement-hatch'\)buildBasement\(\)/);
  assert.match(game,/else if\(themeRoomKeys\.has\(d\.destination\)\)buildThemeRooms\(d\.destination\)/);
  assert.match(game,/if\(!roofBuilt&&onRoofWay\(\)\)buildRoofGarden\(\)/);
  assert.doesNotMatch(game,/const openingWarmupTasks=/);
});

test('a hidden frame-time monitor reports long frames on demand',()=>{
  assert.match(game,/performanceMonitor\.id='performanceMonitor'/);
  assert.match(game,/event\.code!=='F3'/);
  assert.match(game,/frame spikes >40 ms/);
  assert.match(game,/renderInfo\.calls/);
  assert.match(game,/function updateAdaptiveQuality/);
  assert.match(game,/adaptiveRenderScale/);
});

test('the night-room chandelier uses one real light for its decorative flames',()=>{
  assert.match(game,/const chandelierGlow=new THREE\.PointLight/);
  assert.match(game,/const flame=new THREE\.Mesh\(new THREE\.SphereGeometry\(\.13,8,6\),lampShadeMaterial\)/);
  assert.doesNotMatch(game,/const flame=new THREE\.PointLight\(0xf1c787,3\.2,13,2\)/);
});

test('the impossible stair batches its repeated structure',()=>{
  assert.match(stair,/new THREE\.InstancedMesh\(new THREE\.BoxGeometry\(1\.42,\.24,1\.62\)/);
  assert.match(stair,/new THREE\.InstancedMesh\(new THREE\.CylinderGeometry\(\.055,\.07,1\.05,8\)/);
  assert.match(stair,/treads\.setMatrixAt/);
  assert.match(stair,/posts\.setMatrixAt/);
  assert.match(stair,/rails\.setMatrixAt/);
});

test('distant animation systems pause outside their zones',()=>{
  assert.match(game,/const mainActive=/);
  assert.match(game,/if\(roofActive\)\{roofClouds\.forEach/);
  assert.match(game,/if\(mainActive\|\|catGuideTarget\|\|librarianGuideTarget\|\|chatOpen\)/);
  assert.match(stair,/const active=contains\(player\.pos\.x,player\.pos\.z\)\|\|rocketTrip;if\(!active\)return/);
  assert.match(train,/if\(!zone\)return false/);
});

test('shaders are compiled behind the entrance veil before the first frame is drawn',()=>{
  assert.match(game,/async function warmShaders\(progress,\{roots=\[scene\],chunkSize=3,pause=0,whenIdle=false\}=\{\}\)/);
  assert.match(game,/renderer\.compile\(\{traverse:visit=>\{for\(const object of live\)visit\(object\)\},traverseVisible\(\)\{\}\},camera,scene\)/,'one compile a piece, so the scene is walked for its lamps once a piece, not once an object');
  assert.match(game,/\{chunkSize:16\}/,'behind the loading bar the pieces are larger');
  assert.match(game,/renderer\.properties\.get\(material\)\.currentProgram\?\.getUniforms\(\)/,'without parallel compile, linking is finished during warm-up');
  assert.match(game,/warmShaders\([^)]*\)[^;]*\.finally\(\(\)=>\{shadersWarm=true;animate\(\);if\(window\.__ATHENAEUM_ENTERED__\)enterLibrary\(\);/);
  assert.doesNotMatch(game,/\n    animate\(\);\n/,'the render loop must not start before warm-up');
  assert.match(game,/ui\.enter\.addEventListener\('click',\(\)=>\{if\(shadersWarm\)enterLibrary\(\)\}\)/);
  assert.match(fs.readFileSync('visual-quality.js','utf8'),/function bindSceneTarget\(\)/);
});

test('static pieces are batched per material without breaking collision rays or animation',()=>{
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(match=>match[1]);
  assert.ok(order.indexOf('static-batching.js')>-1&&order.indexOf('static-batching.js')<order.indexOf('game.js'));
  const batching=fs.readFileSync('static-batching.js','utf8');
  new (require('node:vm').Script)(batching);
  assert.match(game,/window\.createStaticBatcher\?\.\(\{THREE,scene,exclusions:\(\)=>interactables,changeStamp:sceneStamp,shared:/);
  assert.match(batching,/if\(stamp===undefined\|\|stamp!==lastStamp\)\{lastStamp=stamp;scansLeft=3\}if\(scansLeft>0\)\{scansLeft--;startScan\(\);/,'the scene is only walked after it changes');
  assert.match(game,/if\(warmingShaders\|\|stamp===warmedStamp\)return;/,'shader warm-up also waits for a change');
  assert.match(game,/staticBatcher\?\.update\(dt,heavyWorkWaits\(\)\);if\(detailCulling\)staticBatcher\?\.updateDetail\(camera,camera\.getWorldPosition\(detailEye\)\);const lent=lendMoon\(\);if\(visual\)/,'the batch check runs right before rendering, so a moved piece is never drawn stale');
  // Originals must stay raycastable: hide them from the camera only, never via layers or visibility.
  assert.match(batching,/function hide\(mesh\)\{mesh\.boundingSphere=hiddenSphere;mesh\.updateMatrix\(\);mesh\.matrixAutoUpdate=false\}/);
  assert.doesNotMatch(batching,/layers\.mask=|\.visible=false/);
  for(const rule of [/material\.transparent/,/excluded\.has\(mesh\)/,/excluded\.has\(mesh\)\?!settled\(mesh\.userData\)/,/material\.stencilWrite/])assert.match(batching,rule);
  // A piece with a draw order (door leaves, 1002) joins only a batch of the same order, and the batch keeps it.
  assert.match(batching,/\$\{mesh\.material\.id\}:\$\{mesh\.renderOrder\}:/,'batched per draw order');
  assert.match(batching,/mesh\.renderOrder=first\.renderOrder/,'a batch is drawn in its pieces\' order');
  assert.match(batching,/if\(mesh\.boundingSphere!==hiddenSphere\|\|!mesh\.frustumCulled\|\|mesh\.layers\.mask!==1\|\|!unchanged\(mesh,record\.state\)\)release\(mesh\)/);
});

test('photographic textures ship GPU-compressed copies with the originals kept as fallback',()=>{
  const path=require('node:path');
  for(const set of ['smoked_walnut_veneer','leather_red_02'])for(const map of ['diffuse','normal','roughness'])assert.ok(fs.statSync(`assets/polyhaven/materials/${set}/${map}.ktx2`).size>1000,`${set} ${map}.ktx2`);
  assert.match(game,/compressedTextureFormats=\[/);
  assert.match(game,/new Promise\(resolve=>setTimeout\(\(\)=>resolve\(null\),8000\)\)/,'a missing decoder falls back to JPG instead of leaving surfaces bare');
  assert.match(game,/if\(ktx2\)loader\.setKTX2Loader\(ktx2\)/);
  const gltfs=[];const walk=dir=>{for(const entry of fs.readdirSync(dir,{withFileTypes:true})){const full=path.join(dir,entry.name);if(entry.isDirectory())walk(full);else if(entry.name.endsWith('.gltf'))gltfs.push(full)}};walk('assets/polyhaven/models');walk('assets/models');
  for(const file of gltfs){
    const gltf=JSON.parse(fs.readFileSync(file,'utf8'));
    assert.ok(!(gltf.extensionsRequired||[]).includes('KHR_texture_basisu'),`${file} must stay loadable without KTX2`);
    for(const texture of gltf.textures||[]){
      assert.ok(/\.(jpe?g|png)$/i.test(gltf.images[texture.source].uri),`${file} keeps a JPG/PNG fallback`);
      const ktx=texture.extensions?.KHR_texture_basisu;assert.ok(ktx,`${file} texture has a KTX2 copy`);
      assert.ok(fs.existsSync(path.join(path.dirname(file),decodeURIComponent(gltf.images[ktx.source].uri))),`${file} KTX2 image exists`);
    }
  }
});

test('rooms and wings are compiled before the reader reaches them',()=>{
  const curious=fs.readFileSync('curious-doors.js','utf8'),daily=fs.readFileSync('daily-room.js','utf8');
  // Areas built but not yet in the scene are compiled in the background after entering, with their own lamps off.
  assert.match(game,/const detachedAreas=\(\)=>Object\.values\(performanceZones\)\.filter\(zone=>!zone\.active&&zone\.group\)/);
  assert.match(game,/roots=parallel\?detachedAreas\(\):detachedAreas\(\)\.filter\(group=>areaNear\(group,45\)\)/);
  assert.match(game,/chunkSize:parallel\?2:1,pause:parallel\?16:40,whenIdle:!parallel/,'where compiling blocks the page it happens only while standing still');
  assert.match(game,/while\(whenIdle&&\(playerIsMoving\(\)\|\|document\.hidden\)\|\|heavyWorkWaits\(\)\)await/);
  assert.match(game,/setTimeout\(warmUnvisitedAreas,4000\);setInterval\(warmUnvisitedAreas,6000\)/);
  // An area's lamps are only switched off for the moment its pieces compile.
  assert.match(game,/try\{const live=batch\.filter\(object=>!detached\.length\|\|object\.parent\);if\(live\.length\)renderer\.compile\([^;]*camera,scene\)\}finally\{for\(const light of hidden\)light\.visible=true\}/);
  assert.match(game,/hideLamps=\(\)=>\{const hidden=\[\];for\(const root of detached\)root\.traverse\(object=>\{if\(object\.isLight&&object\.visible\)\{object\.visible=false;hidden\.push\(object\)\}\}\);return hidden\}/);
  assert.match(game,/refreshBudgetLights\.stamp=null;budgetRefreshTimer=0;applyLightBudget\(\);/,'warming uses the light count that will be drawn');
  // Door rooms are built as the reader approaches, so the regular warm-up catches them before they are seen.
  assert.match(curious,/if\(inside\|\|near&&\(room\.active\|\|window\.libraryMayBuild\?\.\(\)!==false\)\)\{activate\(room\)\}/);
  assert.match(daily,/if\(inside\|\|near&&\(active\|\|window\.libraryMayBuild\?\.\(\)!==false\)\)activate\(\)/);
});

test('a tap is answered before heavy work: one room built ahead of the reader per frame, none just after a tap',()=>{
  // Cloudflare's field data (November 2026): slow taps on phones, mostly waiting for the next frame to be drawn.
  assert.match(game,/function markInput\(e\)\{if\(e\.type==='keydown'&&\(e\.repeat\|\|/,'held movement keys do not count as taps');
  assert.match(game,/window\.libraryMayBuild=\(\)=>\{if\(buildSlotTaken\|\|heavyWorkWaits\(\)\|\|passingAlongCorridor\(\)\)return false;buildSlotTaken=true;return true\}/);
  // Nor while the reader walks down the Long Corridor looking along it: its doors come every few metres.
  assert.match(game,/const passingAlongCorridor=\(\)=>!!longCorridor\?\.contains\(player\.pos\.x,player\.pos\.z\)&&playerIsMoving\(\)&&Math\.abs\(Math\.cos\(player\.yaw\)\)>\.8;/);
  assert.match(game,/buildSlotTaken=false;updateWorld\(t,dt\);/,'the slot frees once a frame, even after a frame that threw');
  // Every room built ahead of the reader asks first; a room the reader is already inside is built at once.
  const ask=/if\(inside\|\|near&&\((?:root|active|room\.active)\|\|window\.libraryMayBuild\?\.\(\)!==false\)\)/;
  for(const file of fs.readdirSync('.').filter(name=>name.endsWith('.js')&&name!=='game.js')){
    const source=fs.readFileSync(file,'utf8');
    assert.doesNotMatch(source,/if\(inside\|\|near\)activate\(\)|if\(near\|\|inside\)\{activate/,file+' builds ahead of the reader without asking');
    // The mountain is made a small piece at a time, and asks before each piece.
    if(file==='mountain.js'){assert.match(source,/if\(inside\)activate\(\);\s*else if\(near\)\{lastNeeded=t;if\(!whole\(\)&&window\.libraryMayBuild\?\.\(\)!==false\)prepare\(\)\}/);continue}
    if(/libraryMayBuild/.test(source))assert.match(source,ask,file);
  }
  // The batcher merges a few milliseconds a frame, and only rebuilds a batch at once when a piece has left it.
  const batching=fs.readFileSync('static-batching.js','utf8');
  assert.match(batching,/function update\(dt,defer=false\)/);
  assert.match(batching,/if\(urgent\.size\)\{for\(const batch of urgent\)\{dirty\.delete\(batch\);rebuild\(batch\)\}urgent\.clear\(\)\}\s*if\(defer\)return;/);
  assert.match(batching,/for\(const piece of pieces\)\{const record=members\.get\(piece\);if\(record\?\.pending\)\{record\.pending=false;hide\(piece\)\}\}/,'a piece is hidden only once its batch is drawn');
  // The ambience builds a whole event sound only in real idle time.
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/if\(next\.whole&&\(wholeDone\|\|deadline\?\.didTimeout\|\|/);
});

test('paintings and plates download when the reader comes near, not all at entry',()=>{
  assert.match(game,/else if\(imageUrl\)pendingPaintings\.push\(\{group,load:/);
  assert.match(game,/const PAINTING_LOAD_DISTANCE=30/);
  assert.match(game,/loadNearbyCovers\(t\);loadNearbyPaintings\(t\);/);
  assert.match(game,/let requested=false;t\.onUpdate=\(\)=>\{if\(requested\)return;requested=true;const img=new Image\(\)/,'plates wait until first drawn');
});

test('the leather fallback textures are compressed sensibly',()=>{
  // Most devices use the .ktx2 versions; these JPEGs are the fallback and were 1.8 MB together.
  const total=['diffuse','normal','roughness'].reduce((sum,map)=>sum+fs.statSync(`assets/polyhaven/materials/leather_red_02/${map}.jpg`).size,0);
  assert(total<1.1*1024*1024,`leather JPEGs are ${Math.round(total/1024)} KB`);
});

test('shader error checks, which stall the first frames, run only with ?debug',()=>{
  const game=require('node:fs').readFileSync(require('node:path').join(__dirname,'game.js'),'utf8');
  assert.match(game,/renderer\.debug\.checkShaderErrors=new URLSearchParams\(location\.search\)\.has\('debug'\)/);
});

test('a lamp added anywhere is budgeted before the next frame, so the lamp count never jumps',()=>{
  assert.match(game,/THREE\.Object3D\.prototype\.add=function\(\.\.\.objects\)\{if\(!lampsAdded&&objects\.some\(holdsLight\)\)lampsAdded=true;return add\.apply\(this,objects\)\}/);
  assert.match(game,/if\(lampsAdded\)\{lampsAdded=false;refreshBudgetLights\.stamp=null;budgetRefreshTimer=0;applyLightBudget\(\)\}staticBatcher\?\.update\(dt,heavyWorkWaits\(\)\);if\(detailCulling\)staticBatcher\?\.updateDetail\(camera,camera\.getWorldPosition\(detailEye\)\);const lent=lendMoon\(\);if\(visual\)/);
});

test('shared wood and leather keep one shader while their textures load',()=>{
  assert.match(game,/material\.map=standInTexture\(\[255,255,255\],THREE\.SRGBColorSpace\);if\(normal\)material\.normalMap=standInTexture\(\[128,128,255\]\);if\(roughness\)material\.roughnessMap=standInTexture\(\[255,255,255\]\);material\.bumpMap=null/);
  assert.match(game,/if\(m\.normalMap\)\{if\(m\.map\?\.userData\.standIn\)m\.map=grain;continue\}/,'walnut takes its grain from the normal map, not an extra bump map');
});

test('no material needs the physical shader or a transmission pass',()=>{
  for(const file of fs.readdirSync('.').filter(name=>name.endsWith('.js')&&name!=='static-batching.js'))assert.doesNotMatch(fs.readFileSync(file,'utf8'),/MeshPhysicalMaterial|transmission:/,file);
});

test('the descent rumbles, echoes and shows its depth without new lamps',()=>{
  const sound=fs.readFileSync('soundscape.js','utf8'),descent=fs.readFileSync('verne-descent.js','utf8');
  assert.match(sound,/deep:\{wet:1\.2,send:\.8,echo:\.34\}/);assert.match(sound,/function setDepth\(depth\)\{\s*if\(!rumble\)\{if\(depth<=0\)return;/,'the rumble is only built once someone goes down');
  assert.match(sound,/return \{preload,play,stop,stopAll,setMuted,setSpace,update,setDepth,tremor,/);
  assert.match(game,/if\(room==='verne-descent'\)return verneDescent\.metres>2\?'deep':'cellar';/);
  assert.match(game,/updateDeep\(t,dt,verneDescent\.metres\);/);
  assert.match(game,/if\(!reducedMotion\)camera\.userData\.shake=1\.5;/,'the view only trembles when motion is allowed');
  assert.match(game,/depthGauge\.className='depth-gauge'/);assert.match(fs.readFileSync('styles.css','utf8'),/@media \(prefers-reduced-motion:reduce\)\{\.depth-gauge\.shiver svg\{animation:none\}\}/);
  // The layers, markers and shaft add no lights of their own.
  const additions=descent.slice(descent.indexOf('// ---------- The layers of the earth'),descent.indexOf('    function build(){'));assert.doesNotMatch(additions,/PointLight/);
});

test('deep down the view narrows and opens again on the shore, and the sea is heard, all without lamps',()=>{
  assert.match(game,/const baseFov=67-\(camera\.userData\.pressing\|\|0\)/);assert.match(game,/camera\.userData\.pressing=7\*clamp\(metres\/58,0,1\)\*\(1-verneDescent\.shore\);/);
  assert.match(fs.readFileSync('soundscape.js','utf8'),/function setSea\(level\)\{\s*if\(!sea\)\{if\(level<=0\)return;/);
  assert.doesNotMatch(fs.readFileSync('verne-underworld.js','utf8'),/(Point|Spot|Directional|Ambient|Hemisphere)Light/);
});

test('the basement and the roof garden are freed a while after the reader leaves, and give back what they registered',()=>{
  assert.match(game,/function buildBasement\(\)\{if\(basementBuilt\)return;basementBuilt=true;const existing=new Set\(scene\.children\),freeMark=beginFreeable\('basement'\)/);
  assert.match(game,/registerPerformanceZoneObjects\('basement',existing\);endFreeable\(freeMark,\(\)=>\{basementBuilt=false;/);
  assert.match(game,/function buildRoofGarden\(\)\{if\(roofBuilt\)return;roofBuilt=true;const existing=new Set\(scene\.children\),freeMark=beginFreeable\('roof'\)/);
  assert.match(game,/registerPerformanceZoneObjects\('roof',existing\);endFreeable\(freeMark,\(\)=>\{roofBuilt=false;vaneArrow=null;windChimes\.length=0;roofNight=null\}\)/);
  const free=game.slice(game.indexOf('function freeBuild('),game.indexOf('function freeIdleBuilds('));
  for(const list of ['interactables','coverQueue','pendingPaintings','colliders','seats','flickerLights','lampSpots'])assert.match(free,new RegExp(`drop\\(${list},`),list+' is given back');
  assert.match(free,/for\(const cell of colliderCells\.values\(\)\)drop\(cell,gone\)/,'and the colliders leave the spatial index');
  assert.match(free,/if\(b===selected\)return false/,'a book in the reader’s hands keeps the room');
  assert.match(free,/b\.parent!==home\?\.parent\|\|b\.position\.distanceToSquared\(home\.position\)>1e-6\)return false/,'so does one put down elsewhere');
  assert.match(free,/o\.userData\.freed=true/,'its lamps leave the light budget');
  assert.match(game,/performanceLights\[i\]\.userData\.freed\)performanceLights\.splice\(i,1\)/);
  assert.match(game,/freeIdleBuilds\(\);lightVisibilityTimer/);
  assert.match(game,/const FREE_AFTER=25/);
});

test('a phone downloads colour textures only for the shared wood and leather and the seat models',()=>{
  assert.match(game,/phoneScreen=touchMode&&Math\.min\(screen\.width\|\|9999,screen\.height\|\|9999\)<820/);
  assert.match(game,/applySharedMaterial=\(material,base,normal,roughness,repeat=\[3,3\]\)=>\{if\(phoneScreen\)normal=roughness=null;/);
  // The glTF's fine maps are dropped before it is parsed, so they are never fetched.
  const vm=require('node:vm'),start=game.indexOf('function colourOnlyGltf'),end=game.indexOf('\n',start);
  const colourOnlyGltf=vm.runInNewContext(`(${game.slice(start,end)})`);
  const json=colourOnlyGltf({materials:[{normalTexture:{index:1},occlusionTexture:{index:2},pbrMetallicRoughness:{baseColorTexture:{index:0},metallicRoughnessTexture:{index:2}}}]});
  assert.deepEqual(JSON.parse(JSON.stringify(json.materials[0])),{pbrMetallicRoughness:{baseColorTexture:{index:0}}});
  assert.match(game,/phoneScreen\?fetch\(asset\.url\)[\s\S]{0,200}loader\.parse\(JSON\.stringify\(colourOnlyGltf\(json\)\)/);
});

test('small things far away are not drawn, and come back before they could be seen',()=>{
  const batching=fs.readFileSync('static-batching.js','utf8');
  const ratio=+batching.match(/const RATIO=([\d.]+)/)[1],back=+batching.match(/RATIO_BACK=([\d.]+)/)[1];
  assert.ok(ratio<=.006&&back>ratio,'only a few pixels tall, and shown again a little nearer, so nothing flickers at the edge');
  assert.match(batching,/function cullable\(o\)\{[^]*members\.has\(o\)/,'a batched original is the batcher\'s, never culled here');
  assert.match(batching,/m\.blending!==THREE\.NormalBlending\)return false/,'glows and flames stay');
  assert.match(batching,/mesh\.boundingSphere!==undefined&&mesh\.boundingSphere!==cullSphere/,'a culled piece can still be batched');
  assert.match(batching,/scene\.onBeforeRender=\(renderer,s,cam\)=>\{if\(cam===mainCamera/,'other cameras (the camera obscura, a headset) see everything');
  assert.match(game,/beforeRender:view=>\{staticBatcher\?\.restoreDetail\(\);/,'the telescope sees everything');
  assert.match(game,/has\('nocull'\)/,'?nocull turns it off');
});

test('a drawing that never changes is not kept twice, and is drawn again whenever it is needed',()=>{
  const start=game.indexOf('function canvasTexture('),end=game.indexOf('const releasedTexture=');assert.ok(start>0&&end>start);
  let draws=0;const timers=[];
  class Source{constructor(data){this.data=data;this.version=0}set needsUpdate(v){if(v)this.version++}}
  class CanvasTexture{constructor(c){this.source=new Source(c);this.version=0;this.userData={};this.needsUpdate=true}get image(){return this.source.data}set image(v){this.source.data=v}set needsUpdate(v){if(v===true){this.version++;this.source.needsUpdate=true}}}
  const document={createElement:()=>{const c={width:0,height:0};const ctx={canvas:c};c.getContext=()=>ctx;return c}};
  const make=new Function('THREE','document','setTimeout',game.slice(start,end)+';return canvasTexture');
  const canvasTexture=make({CanvasTexture,SRGBColorSpace:'srgb'},document,(f,ms)=>timers.push(f));
  const upload=t=>{const w=t.image.width;t.onUpdate?.(t);return w};// what three.js does: read image, upload, onUpdate
  const t=canvasTexture.release(canvasTexture(()=>draws++,512,256));
  assert.equal(draws,1);assert.equal(upload(t),512,'the first upload has the whole drawing');
  assert.equal(t.source.data.width,1,'then the canvas is let go');assert.ok(canvasTexture.released.has(t));
  assert.equal(upload(t),512,'uploaded again (after a dispose), it is drawn again first');assert.equal(draws,2);assert.equal(t.source.data.width,1);
  t.image.getContext('2d');assert.equal(t.source.data.width,512,'drawing on it brings it back');assert.ok(t.userData.dynamic);
  upload(t);assert.equal(t.source.data.width,512,'and a drawing that changes is never let go again');
  const unseen=canvasTexture.release(canvasTexture(()=>draws++,256,256));timers.forEach(f=>f());
  assert.equal(unseen.source.data.width,1,'one never shown is let go after a while');assert.equal(upload(unseen),256,'and drawn when first shown');
  const flagged=canvasTexture.release(canvasTexture(()=>{},64,64));upload(flagged);flagged.needsUpdate=true;assert.equal(flagged.source.data.width,64,'needsUpdate brings it back');
  // Only for drawings no code draws on again later with a context of its own; the tuning pass leaves them alone.
  assert.match(fs.readFileSync('visual-quality.js','utf8'),/if\(texture\.userData\?\.releasable\)continue;/);
  for(const m of ['createDoorKit','createDoorLamps','createChristmas','createHallCeiling'])assert.match(game,new RegExp(`window\\.${m}\\?\\.\\(\\{[^}]*canvasTexture:releasedTexture`),m);
});

test('the library is fetched while the reader looks at the cover, unless they are saving data',()=>{
  const page=require('node:fs').readFileSync(require('node:path').join(__dirname,'index.html'),'utf8');
  assert.match(page,/const fetchAhead=\(\)=>\{[^\n]*loading\|\|line\?\.saveData[^\n]*athenaeum-low-bandwidth[^\n]*return;STARTUP\.forEach\(src=>warm\(src,true\)\)\}/);
  assert.match(page,/addEventListener\('load',afterCover,\{once:true\}\)/,'only once the cover itself has loaded');
  assert.match(page,/if\(quiet===true\)link\.fetchPriority='low'/);
});
