const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');

const html=fs.readFileSync('index.html','utf8');
const game=fs.readFileSync('game.js','utf8');
const css=fs.readFileSync('styles.css','utf8');

test('doors, moving paintings and rockets use distinct recorded effects',()=>{
  assert.match(game,/picturePassage:\{src:'assets\/audio\/painting-passage\.ogg'/);
  assert.match(game,/rocketLaunch:\{src:'assets\/audio\/rocket-launch\.ogg'/);
  assert.match(game,/passageSound:'doorOpen'/);
  assert.match(game,/passageSound:'picturePassage'/);
  assert.match(game,/playSample\(hp\.passageSound\|\|'secretDoor'/);
  for(const asset of ['assets/audio/painting-passage.ogg','assets/audio/rocket-launch.ogg'])assert(fs.statSync(asset).size>5000,`${asset} should contain recorded audio`);
});

test('movement audio is quiet, varied, surface-aware and stops with the visitor',()=>{
  for(const surface of ['wood','concrete','carpet'])for(let i=0;i<3;i++)assert(fs.statSync(`assets/audio/footsteps/${surface}-00${i}.ogg`).size>4000);
  assert.match(game,/const footstepNames=\['woodStep0'/);
  assert.match(game,/function footstepSurface\(\)/);
  const surfaceFn=game.match(/function footstepSurface\(\)\{.*\}/)[0];
  assert.doesNotMatch(surfaceFn,/nightRailway/,'the trains and platforms use the library\'s ordinary footsteps');
  assert.match(surfaceFn,/stationSubway\?\.contains\(x,z\)\)return'stone'/,'the subway keeps its stone footsteps');
  assert.match(game,/function stopFootsteps\(\)/);
  assert.match(game,/const cadence=clamp\(\.54-speed\*\.055,\.27,\.48\)/);
  assert.match(game,/if\(surface==='wood'\)/);
  assert.match(game,/playSample\('floorboardCreak'/);
  assert.match(game,/updateFootsteps\(dt\)/);
});

test("the librarian's office is loaded, explorable and full of inspectable records",()=>{
  const office=fs.readFileSync('librarian-office.js','utf8');
  assert.match(html,/startupScript\('librarian-office\.js'\)/);
  assert.match(game,/window\.createLibrarianOffice/);
  assert.match(game,/librarianOffice\.floorAt/);
  assert.match(game,/librarianOffice\.allowed/);
  assert.match(office,/THE LIBRARIAN'S OFFICE/);
  for(const detail of ['appointments ledger','unsent letter','drawer marked LOST KEYS','Plans of the library','office clock'])assert.match(office,new RegExp(detail,'i'));
  assert.match(office,/type:'book',book,loaded:true/);
  assert.match(office,/type:'librarian-office-exit'/);
});

test('the librarian discusses the railway, staircase, Moon, office and recent additions',()=>{
  for(const topic of ['Tell me about the night train','What is at the top of the spiral stair','Why is there a rocket','May I see your office','What have you added lately'])assert.match(game,new RegExp(topic.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  assert.match(game,/Collections Depot/);
  assert.match(game,/Selenite reading outpost/);
  for(const topic of ['Where are the new rooms?','Something I can finish tonight?','I am learning English','Should I sign the visitors’ book?','What is in tonight’s paper?'])assert.ok(game.includes(`['${topic}',`),topic);
  assert.match(game,/turn the course dial on the navigation desk from MOON to MARS/);
});

test('entry offers comfort settings and a recoverable WebGL failure',()=>{
  for(const id of ['entryVolume','entryReducedMotion','entryLowBandwidth','entryHighContrast','entryLargeText'])assert.match(html,new RegExp(`id="${id}"`));
  assert.match(html,/webglAvailable/);
  assert.match(html,/Retry opening/);
  assert.match(html,/cdn\.jsdelivr\.net[\s\S]*unpkg\.com/);
  assert.match(html,/reloadOnRetry/);
});

test('Three.js is served from the site, with the CDNs only as fallbacks',()=>{
  const fs=require('fs'),path=require('path'),game=fs.readFileSync(path.join(__dirname,'game.js'),'utf8');
  const sources=html.match(/THREE_SOURCES=\[([^\]]*)\]/)[1];
  assert.match(sources,/^'vendor\/three@0\.160\.1\/build\/three\.min\.js'/);
  const V=path.join(__dirname,'vendor/three@0.160.1');
  for(const f of ['build/three.min.js','three-global.js','examples/jsm/loaders/GLTFLoader.js','examples/jsm/loaders/KTX2Loader.js','examples/jsm/utils/BufferGeometryUtils.js','examples/jsm/utils/WorkerPool.js','examples/jsm/libs/ktx-parse.module.js','examples/jsm/libs/zstddec.module.js','examples/jsm/libs/basis/basis_transcoder.js','examples/jsm/libs/basis/basis_transcoder.wasm'])assert.ok(fs.existsSync(path.join(V,f)),f);
  // Every relative import in the vendored add-ons must resolve, and none may ask for a bare 'three'.
  const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
  for(const f of walk(path.join(V,'examples')).filter(f=>f.endsWith('.js')&&!f.includes('basis_transcoder'))){
    const src=fs.readFileSync(f,'utf8');assert.doesNotMatch(src,/from ['"]three['"]/,f);
    for(const [,spec] of src.matchAll(/from ['"](\.[^'"]+)['"]/g))assert.ok(fs.existsSync(path.resolve(path.dirname(f),spec)),f+' imports '+spec);
  }
  assert.match(game,/THREE_LOCAL=new URL\('vendor\/three@0\.160\.1\/examples\/jsm\/'/);
  assert.doesNotMatch(game,/import\('https:\/\/cdn\.jsdelivr/);
});

test('exploration remains prompted and discovery-led',()=>{
  assert.match(html,/id="exploreNudge"/);
  assert.match(game,/athenaeum-exploration-prompt-seen/);
  assert.match(html,/id="journalMap"/);
  assert.match(game,/athenaeum-explored-rooms/);
  assert.match(css,/\.map-place\.unknown/);
});

test('books warm their editions without presenting a catalogue',()=>{
  assert.match(game,/caches\.open\('athenaeum-editions-v1'\)/);
  assert.match(game,/queueFocusedPrefetch/);
  assert.match(game,/prefetchBook\(bm\.userData\.book\)/);
  assert.doesNotMatch(html,/id="(?:catalogue|catalog|bookSearch|searchBooks)"/i);
});

test('leave at desk persists a central-stand copy and has a working control',()=>{
  assert.match(game,/let deskBooks=new Set\(\)/);
  assert.match(game,/localStorage\.setItem\('athenaeum-desk-books'/);
  assert.match(game,/function leaveSelectedAtDesk\(\)/);
  assert.match(game,/deskBooks\.has\(id\)\|\|b\.progress>\.02/);
  assert.match(game,/\$\('#leaveBook'\)\.addEventListener\('click',leaveSelectedAtDesk\)/);
});

test('librarian and Clio can physically guide a visitor',()=>{
  assert.match(game,/function guideLibrarian/);
  assert.match(game,/librarianGuideTarget/);
  assert.match(game,/Walk with me/);
  assert.match(game,/catGuideTarget\?1\.45/);
  assert.match(game,/looks directly at you/);
});

test('Clio only meows after direct interaction',()=>{
  const catUpdate=game.match(/function updateCat\([\s\S]*?function updateLibrarian/)?.[0]||'';
  assert.doesNotMatch(catUpdate,/meow\(\)/);
  assert.match(game,/function petCat\([\s\S]*?meow\(\)/);
});

test('Clio has a corner by the fire: a bed she sleeps in, a saucer of milk she drinks, a scratching post and a tin of treats',()=>{
  assert.doesNotMatch(game,/\bQuill\b/,'the cat is called Clio now');
  for(const type of ['clio-bed','clio-bowl','clio-post','clio-treats'])assert(game.includes(`type:'${type}'`),type);
  const block=game.slice(game.indexOf("// Clio's errands"),game.indexOf("// ---- First visit"));
  assert.match(block,/c\.curl\(true\)/,'she sleeps curled up in her basket');
  assert.match(block,/c\.milk=Math\.max\(0,c\.milk-dt/,'drinking empties the saucer');
  assert.match(block,/start\('treat',to,2\.3/,'the tin brings her at a run');
  assert.match(block,/treats\.length>=3/,'three treats, and then she has had enough');
  assert.match(block,/if\(catGuideTarget\)\{stop\(\);return preErrandCat\(dt\)\}/,'showing the reader something comes first');
  assert.match(fs.readFileSync('analytics.js','utf8'),/'Cat Treat'/);
});

test('Clio purrs: when petted, after a treat, and softly in her basket to a reader close by, with no sound file',()=>{
  const purr=game.match(/function purr\([\s\S]*?\n/)?.[0]||'';
  assert.match(purr,/createBuffer/);assert.doesNotMatch(purr,/playSample/);
  assert.match(game,/function petCat\([^\n]*purr\(/);
  const block=game.slice(game.indexOf("// Clio's errands"),game.indexOf("// ---- First visit"));
  assert.match(block,/meow\(\);paperNoise\([^)]*\);setTimeout\(\(\)=>purr\(/,'after a treat');
  assert.match(block,/if\(by<3&&now>soundAt\)\{soundAt=now\+3200;purr\(/,'asleep, to a reader close by');
});

test('neglected rooms progressively disorder their books',()=>{
  assert.match(game,/function curatedShelf\(ids,x,z,rot=0,neglect=0\)/);
  assert.match(game,/fallen=neglect>=2/);
  assert.match(game,/quiet[^;]*,0,1\)/);
  assert.match(game,/unread[^;]*,0,2\)/);
  assert.match(game,/function repositoryRack[\s\S]*fallen=i>=7/);
  assert.match(game,/if\(fallen\)bm\.position\.y=\.14/);
});

test('held books stay fully visible above world geometry',()=>{
  assert.match(game,/function setHeldBookRendering/);
  assert.match(game,/material\.depthTest=false/);
  assert.match(game,/material\.depthWrite=false/);
  assert.match(game,/renderOrder=1000/);
  assert.match(game,/tmpVector\.set\(sway,-\.075\+bob,-1\.95\)/);
  assert.match(game,/tmpVector2\.set\(\.98,\.98,\.98\)/);
  assert.doesNotMatch(html,/startupScript\('held-book-fix\.js'\)/);
});

test('Jules Verne has a concealed author-only voyages room',()=>{
  const context={window:{}};
  vm.runInNewContext(fs.readFileSync('data/verne-catalog.js','utf8'),context);
  const verneBooks=context.window.ATHENAEUM_VERNE_BOOKS;
  assert.equal(verneBooks.length,53);
  assert.equal(new Set(verneBooks.map(([id])=>id)).size,53);
  assert(verneBooks.every(([,title])=>!/\((?:French|Dutch|German|Portuguese|Finnish|Icelandic|Danish|Hungarian|Italian|Modern Greek)/.test(title)));
  assert.match(game,/function vernePortalTexture/);
  assert.match(game,/destination:'verne',spawn:\[210\.4,0,70\]/);
  assert.match(game,/key:'verne',cx:220,cz:70,w:28,d:24/);
  assert.match(game,/themeRoomKeys=new Set\([^\n]*'verne'/);
  assert.match(game,/def\.books=verneCatalog\.map\(record=>record\[0\]\)/);
  assert.match(game,/if\(def\.key==='verne'\|\|def\.key==='wells'[^\n]*doyleShelves\(room,def\.books\)/);
  assert.match(html,/startupScript\('data\/verne-catalog\.js'\)/);
  assert.match(game,/function verneRoomDetails/);
  assert.match(game,/A model of the Nautilus/);
  assert.match(game,/memoryDoor\(206\.45,70,'mainhall'/);
  assert.match(game,/An old engraving of impossible voyages/);
  assert.match(game,/nineteenth-century steel engraving/);
});

test('Haggard and Conan Doyle have concealed author rooms with distinct period entrances',()=>{
  const haggardContext={window:{}};
  vm.runInNewContext(fs.readFileSync('data/haggard-catalog.js','utf8'),haggardContext);
  vm.runInNewContext(fs.readFileSync('data/haggard-notes.js','utf8'),haggardContext);
  const haggardBooks=haggardContext.window.ATHENAEUM_HAGGARD_BOOKS;
  assert.equal(haggardBooks.length,65);
  assert.equal(new Set(haggardBooks.map(([id])=>id)).size,65);
  assert(haggardBooks.every(([,title])=>!/\((?:Portuguese|Dutch|French|Finnish)\)$/.test(title)));
  assert(haggardBooks.every(([id])=>haggardContext.window.ATHENAEUM_EXTRA_NOTES[id]?.length>80));
  assert.match(html,/startupScript\('data\/haggard-catalog\.js'\)/);
  assert.match(html,/startupScript\('data\/haggard-notes\.js'\)/);
  const doyleContext={window:{}};
  vm.runInNewContext(fs.readFileSync('data/doyle-catalog.js','utf8'),doyleContext);
  vm.runInNewContext(fs.readFileSync('data/doyle-notes.js','utf8'),doyleContext);
  const doyleBooks=doyleContext.window.ATHENAEUM_DOYLE_BOOKS;
  assert.equal(doyleBooks.length,89);
  assert.equal(new Set(doyleBooks.map(([id])=>id)).size,89);
  assert(doyleBooks.every(([,title])=>!/\((?:Finnish|French|Dutch|Danish|German|Polish|Spanish|Interlingua)/.test(title)));
  assert(doyleBooks.every(([id])=>doyleContext.window.ATHENAEUM_EXTRA_NOTES[id]?.length>80));
  assert.match(html,/startupScript\('data\/doyle-catalog\.js'\)/);
  assert.match(html,/startupScript\('data\/doyle-notes\.js'\)/);
  assert.match(game,/function haggardPortalTexture/);
  assert.match(game,/action:'TRACE ROUTE'/);
  assert.match(game,/image:'assets\/painting-haggard-lost-kingdom\.jpg'/);
  assert.match(game,/function hiddenEvidenceCase/);
  assert.match(game,/action:'ALIGN CLUES'/);
  assert.match(game,/hiddenEvidenceCase\(20,4,-13\.65,0,/);
  assert.doesNotMatch(game,/hiddenEvidenceCase\(36\.65,4,-1,/);
  assert.match(game,/image:'assets\/pictures\/paget-holmes-portrait\.jpg'/);
  for(const asset of ['assets/painting-haggard-lost-kingdom.jpg'])assert(fs.statSync(asset).size>100000,`${asset} should be a detailed oil painting`);
  assert.match(game,/destination:'haggard',spawn:\[120,0,66\],yaw:Math\.PI,/);
  assert.match(game,/destination:'doyle',spawn:\[140,0,95\]/);
  assert.match(game,/key:'haggard',cx:120,cz:72,w:24,d:18/);
  assert.match(game,/key:'doyle',cx:140,cz:100,w:24,d:18/);
  assert.match(game,/authorRooms=\{haggard:'H\. Rider Haggard'\}/);
  assert.match(game,/def\.books=doyleCatalog\.map\(record=>record\[0\]\)/);
  assert.match(game,/function doyleShelves/);
  assert.match(game,/function haggardRoomDetails/);
  assert.match(game,/function doyleRoomDetails/);
  assert.match(game,/def\.books=haggardCatalog\.map\(record=>record\[0\]\)/);
  assert.match(game,/haggard:\(\)=>visibleAuthorReturnDoor\(120,63\.45,\[-34\.5,0,5\],-Math\.PI\/2,/);
  assert.match(game,/memoryDoor\(140,91,'mainhall'/);
  for(const id of [3155,2166,711,5228,6769,1207,2769,2721,5746,2841])assert.match(game,new RegExp('\\['+id+',[^\\r\\n]*H\\. Rider Haggard'));
  for(const id of [1661,244,2097,221,2852,834,139,126,439,1638])assert.match(game,new RegExp('\\['+id+',[^\\r\\n]*Arthur Conan Doyle'));
});

test('local startup files are build-versioned so room updates cannot mix with cached scripts',()=>{
  assert.match(html,/const BUILD='[^']+'/);
  assert.match(html,/const versionedSource=src=>\/\^https\?:/);
  assert.match(html,/script\.src=versionedSource\(src\)/);
});

test('startup files download together, run in order, and are fetched only once',()=>{
  assert.doesNotMatch(html,/<link rel="preload" href="game\.js"/,'a bare preload of game.js misses the versioned address and downloads it twice');
  assert.doesNotMatch(html,/rel="preconnect"[^>]+crossorigin/,'scripts are fetched without CORS, so a crossorigin preconnect is never used');
  assert.match(html,/const warm=\(src,quiet\)=>\{const href=versionedSource\(src\)/,'early downloads must use the same versioned address as the real request');
  assert.match(html,/script\.async=false;script\.src=versionedSource\(src\)/,'ordered execution is what makes parallel download safe');
  assert.match(html,/STARTUP\.forEach\(warm\);await loadFirst\(THREE_SOURCES\);await Promise\.all\(STARTUP\.map\(src=>loadScript\(src,30000\)\)\)/);
  const order=[...html.matchAll(/startupScript\('([^']+)'\)/g)].map(match=>match[1]);
  // 61 including telescope-view.js and data/new-books-wing.js, which is only listed for links that may lead into the International Wing.
  assert.equal(order.length,175);assert.equal(order.at(-1),'game.js','game.js must run last, after everything it depends on');
  assert.equal(new Set(order).size,order.length);for(const file of order)assert(fs.existsSync(file),`${file} is listed for startup but missing`);
});

test('H. G. Wells has a complete English-only Project Gutenberg room with librarian notes',()=>{
  const wellsContext={window:{}};
  vm.runInNewContext(fs.readFileSync('data/wells-catalog.js','utf8'),wellsContext);
  vm.runInNewContext(fs.readFileSync('data/wells-notes.js','utf8'),wellsContext);
  const wellsBooks=wellsContext.window.ATHENAEUM_WELLS_BOOKS;
  assert.equal(wellsBooks.length,82);
  assert.equal(new Set(wellsBooks.map(([id])=>id)).size,82);
  assert(wellsBooks.every(([,title])=>!/\((?:Dutch|Finnish|French|Hungarian)\)$/.test(title)));
  assert(wellsBooks.every(([id])=>wellsContext.window.ATHENAEUM_EXTRA_NOTES[id]?.length>80));
  assert.match(html,/startupScript\('data\/wells-catalog\.js'\)/);
  assert.match(html,/startupScript\('data\/wells-notes\.js'\)/);
  assert.match(game,/destination:'wells',spawn:\[220,0,103\],yaw:Math\.PI,instantEnter:true/);
  assert.match(game,/key:'wells',cx:220,cz:110,w:28,d:20/);
  assert.match(game,/def\.books=wellsCatalog\.map\(record=>record\[0\]\)/);
    assert.match(game,/if\(hp\.instantEnter\)\{enterHiddenRoom\(hp\);return\}/);
  assert.match(game,/wells:\(\)=>visibleAuthorReturnDoor\(220,100\.45,\[-14,0,27\],Math\.PI,/);
  assert.match(game,/function visibleAuthorReturnDoor\(x,z,spawn,yaw,title,author\)\{const door=memoryDoor\(x,z,'mainhall',spawn,yaw,title,author,1\.9,-Math\.PI\/2,true\)/);
  assert.match(game,/exits\[destination\]\?\.\(\)/);
  assert.doesNotMatch(game,/themeExitsBuilt/);
});

test('hidden doors preserve the configured arrival yaw',()=>{
  assert.match(game,/const hp=\{progress:0,destination:opts\.destination,spawn:opts\.spawn,yaw:opts\.yaw,(?:instantEnter:opts\.instantEnter===true,)?passageSound:'doorOpen',apply:p=>\{panel\.rotation\.y/);
  assert.doesNotMatch(game,/yaw:opts\.y,/);
});

test('themed-room exits face clear south walls and return beside their discoveries',()=>{
  assert.match(game,/function memoryDoor\([^\n]+rot=0,themeExit=false,look=null\)[^\n]+group\.rotation\.y=rot/);
  const exits=[
    ['gothic',95,22,0,-27],['inquiry',120,22,14,-27],['chart',145,22,-33,9],
    ['drawing',95,54,-33,-8],['study',120,54,30,-10.5],['garden',145,54,33,-9],
    ['doyle',140,91,20,-10.5]
  ];
  for(const [name,x,z,sx,sz] of exits){
    assert.match(game,new RegExp(`memoryDoor\\(${x},${z},'mainhall',\\[${sx},0,${sz}\\][^;]+Math\\.PI/2,true\\)`),`${name} exit should be aligned with its south wall`);
  }
  assert.match(game,/memoryDoor\(206\.45,70,'mainhall',\[34\.5,0,5\][^;]+1\.9,0,true\)/,'verne exit should sit in its clear west wall');
  for(const oldCall of ["memoryDoor(95,20,'mainhall'","memoryDoor(95,40,'mainhall'","memoryDoor(170,39,'mainhall'","memoryDoor(108,63,'mainhall'","memoryDoor(138,63,'mainhall'"])assert.doesNotMatch(game,new RegExp(oldCall.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')));
  assert.match(game,/memoryDoor\(140,91,'mainhall',\[20,0,-10\.5\]/);
});

test('reading-room seats face their shelves and benches use Gothic upholstery',()=>{
  // Seats face their shelves from one side, off the centre line, so the exit door stays in view.
  assert.match(game,/chair\(room\.cx\+\(def\.key==='verne'\?7\.6:-5\.4\),room\.cz\+\(def\.key==='verne'\?-3\.6:def\.key==='wells'\?6\.6:2\.4\),\.35,Object\.assign/);
  assert.match(game,/chair\(contested\.cx-5\.4,contested\.cz\+2\.4,\.35,/);
  assert.match(game,/options\.model\|\|'sofa'/);
  assert.doesNotMatch(game,/bench\([^;\n]*model:'paintedSofa'/);
});

test('visual repair pass keeps library materials and wayfinding legible',()=>{
  assert.doesNotMatch(game,/stairMasonry/);assert.match(game,/box\(5\.55,fillTop,\.76,hallWall/);
  assert.match(game,/fillTop=\.36\+i\*\.4/);
  assert.match(game,/themeExitDoorMaterial/);
  assert.match(game,/fillText\('RETURN'/);
  assert.match(game,/returnRunnerMaterial/);
  assert.match(game,/createHearthFire/);
  assert.match(game,/realisticFlames/);
  assert.match(game,/LIGHT ANOTHER LAMP/);
  assert.match(game,/kind==='evidence-board'[^\n]+BOOT PRINT[^\n]+POCKET WATCH/);
  assert.match(game,/box\(5\.74,6\.55,\.72,hallWall,14\.25,3\.275,31\.06/);
  assert.match(game,/for\(let i=0;i<14;i\+\+\)[^\n]+27\.15\+i\*\.72/);
  assert.match(game,/galleryPicture\(-51\.68,3\.5,-7\.15/);
  assert.match(game,/supportBox\.position\.set\(16\.9,0,16\.55\);supportBox\.rotation\.y=0;/,'the donation box stands in the corner by the gallery stair, facing the hall');
  assert.match(game,/\[\[-\.38,\.26,true\],\[0,\.2,true\],\[\.38,\.24,false\]\]/,'two candles burning on it and one not');
  assert.match(game,/const whiteVolumeTex=canvasTexture/);
  assert.match(game,/fillText\('THE WHITE'/);
  assert.match(game,/whiteVolumeGroup\.position\.y=THREE\.MathUtils\.damp/);
  assert.match(game,/picturePassage:\{src:'assets\/audio\/painting-passage\.ogg'/);
  assert.match(game,/if\(\/Clio\/i\.test\(t\)&&!inMainLibrary&&!clioCorner\.away\)return/,'Clio’s news stays in the hall, unless she is asleep in the reader’s room');
  assert.match(game,/new THREE\.AmbientLight\(0xd0a879,atmosphericFill\?1\.5:1\.75\)/);
  assert.match(game,/ambient\.intensity=1\.68\+daylight\*\.68/);
  assert.match(game,/toneMappingExposure=1\.95\+daylight\*\.32/);
  assert.match(game,/ambient\.intensity\*=1-depth\*\.62/);
  assert.match(game,/readerLantern\.intensity=selected\?6\.4:6\.4\*\(1-depth\*\.45\)/);
  assert.match(game,/scene\.fog\.density=depot\?\.014:\.032/);
  assert.match(game,/ambient\.intensity=depot\?1\.12:\.58/);
});

test('a quick tap or click on a book takes it, as E and the round button do; a drag only looks',()=>{
  const game=fs.readFileSync('game.js','utf8');
  assert.match(game,/function interactAt\(clientX,clientY\)\{/);
  assert.match(game,/screenCentre\.set\(\(clientX-r\.left\)\/r\.width\*2-1,-\(\(clientY-r\.top\)\/r\.height\)\*2\+1\);focusCheckTimer=0;\s*try\{updateFocus\(0\)\}finally\{screenCentre\.set\(0,0\);focusCheckTimer=0\}/,'the ring in the middle of the view is put back');
  assert.match(game,/if\(locked\)\{const r=renderer\.domElement\.getBoundingClientRect\(\);interactAt\(r\.left\+r\.width\/2,r\.top\+r\.height\/2\)\}else interactAt\(e\.clientX,e\.clientY\)/,'a click: under the ring when the pointer is locked (walking there if it is far), else under the pointer');
  assert.match(game,/Math\.hypot\(e\.clientX-s\.x,e\.clientY-s\.y\)>6\)return/,'a mouse drag is not a click');
  assert.match(game,/performance\.now\(\)-s\.t<450&&Math\.hypot\(e\.clientX-s\.x,e\.clientY-s\.y\)<12\)interactAt\(e\.clientX,e\.clientY\)/,'a touch drag is not a tap');
});

test('a click on a book across the room walks the reader to it and takes it; the left and right arrows turn',()=>{
  const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
  assert.match(game,/if\(focus\)\{approach=null;interact\(\);return true\}\s*return approachAt\(clientX,clientY\);/,'out of reach: walk there instead');
  assert.match(game,/const far=raycaster\.far;raycaster\.far=24;[\s\S]{0,400}finally\{raycaster\.far=far\}/,'the long look is put back to the library’s reach');
  assert.match(game,/if\(dist<=reach\)\{approach=null;player\.vel\.set\(0,0,0\);focus=a\.target;interact\(\);return 0\}/,'and takes the book on arrival');
  assert.match(game,/showNotice\('Something is in the way\. Walk round it with the arrow keys, or W, A, S and D\.',6\)/,'a blocked walk says so');
  assert.match(game,/const turn=\(keys\.ArrowLeft\?1:0\)-\(keys\.ArrowRight\?1:0\);if\(turn\)\{player\.yaw\+=turn\*1\.9\*dt/,'the side arrows turn');
  assert.match(game,/keySide=\(keys\.KeyD\?1:0\)-\(keys\.KeyA\?1:0\)/,'A and D still step sideways');
  assert.match(html,/<div id="hint">↑ ↓ walk · ← → turn · move the mouse to look<br>Click a book to take it/);
});

test('the number-pad arrows (8, 4, 6, 2) walk and turn, with Num Lock on or off, except while typing',()=>{
  const game=fs.readFileSync('game.js','utf8');
  assert.match(game,/const ARROW_CODES=\{Numpad8:'ArrowUp',Numpad2:'ArrowDown',Numpad4:'ArrowLeft',Numpad6:'ArrowRight'\};/);
  assert.match(game,/\/\^\(INPUT\|TEXTAREA\|SELECT\)\$\/\.test\(e\.target\?\.tagName\|\|''\)/,'not while typing');
  assert.match(game,/document\.addEventListener\('keyup',e=>\{const arrow=arrowFor\(e\);if\(arrow\)keys\[arrow\]=false\}\);/,'and they let go');
});

test('moving the mouse looks around unless the reader chooses, in Settings, to keep the arrow and drag',()=>{
  const game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8');
  assert.match(game,/function requestLookLock\(quiet=false\)\{renderer\.domElement\.focus\(\);if\(touchMode\|\|!mouseLook\)return;/,'pointer lock unless the arrow is chosen');
  assert.match(game,/mouseLook=localStorage\.getItem\('athenaeum-mouse-arrow'\)!=='1'/,'mouse-look by default');assert.match(game,/localStorage\.setItem\('athenaeum-mouse-arrow',mouseLook\?'0':'1'\)/);
  assert.match(html,/<input id="mouseLook" type="checkbox">/);
  assert.match(game,/c\.style\.cursor=gameActive\(\)&&pickAt\(e\.clientX,e\.clientY\)\?'pointer':''/,'a hand over what a click would take');
  assert.match(game,/text:key\(mouseLook\?'Something fell\. Go and see: look with the mouse, walk with the arrow keys, and click the book\.':'Something fell\. Go and see: drag to look/,'and the first-visit tour says so');
});

test('the space under the gallery is the hall floor for a reader on the ground, with a cupboard under the stairs in its corner',()=>{
  const game=fs.readFileSync('game.js','utf8');
  const source=game.match(/function floorHeight\(x,z\)\{[^\n]*?return 0\}/)[0];
  const at=(y,x,z)=>vm.runInNewContext(`(()=>{const basementFloorY=-6,galleryReaderY=${y};${source};return floorHeight(${x},${z})})()`);
  assert.equal(at(0,15,22),0,'on the ground under the gallery');assert.match(game,/galleryReaderY=5\b/,'things built at startup stand on the gallery as before');assert.equal(at(5,15,22),5,'up on the gallery');assert.equal(at(5,14,28),5.5,'on the roof stair');
  assert.match(game,/collider\(15,15\.6,6\.3,\.7,'under the stair',-1,2\.5\)/,'the ground stops at the stair masonry');
  assert.match(game,/collider\(18\.05,31,1\.9,\.6,'south wall',2\.5\)/,'the wall above the cupboard still holds the gallery');
  assert.match(game,/type:'stair-cupboard'/);assert.match(game,/doorWay\.inactive=open>\.55/,'the open door lets the reader in');
  assert.doesNotMatch(game,/publicDado\(18\.05,30\.58,1\.65\)/,'no stray panel that looks like a door');
});

test("the librarian's office keeps its humour and its STAFF ONLY cupboard",()=>{
  const office=fs.readFileSync('librarian-office.js','utf8'),ctx={window:{}};
  for(const thing of ['SHAKE IT ALL ABOUT','OVERDUE','The librarians of this library','How to Open This Bookcase','A blue biscuit tin','RESERVED','A speaking tube','CATALOGUING RULES'])assert.ok(office.includes(thing),thing);
  // the key is in a cardigan, and opens the cupboard; found for good
  assert.match(office,/type==='librarian-office-coats'[^]*?put\(KEY_KEY,'1'\)/);
  assert.match(office,/else if\(hasKey\(\)\)openCupboard\(true\)/);
  assert.match(office,/KEY_KEY='athenaeum-office-key',CUPBOARD_KEY='athenaeum-office-cupboard',ENEMIES=1302/);
  assert.match(game,/\[1302,'The Enemies of Books','William Blades'/,'the book in the cupboard is always on the shelves');
  // every word given to Blades is his
  const text=fs.readFileSync('texts/pg1302.txt','utf8').replace(/\s+/g,' ');
  const blades=office.match(/const BLADES=\[([^\]]+)\]/)[1].match(/'([^']+)'/g).map(q=>q.slice(1,-1));
  assert.equal(blades.length,2);for(const q of blades)assert.ok(text.includes(q),q);
  const cards=[...office.matchAll(/Enemies of Books: “([^”]+)”/g)];assert.ok(cards.length>=1);for(const q of cards)assert.ok(blades.includes(q[1]),q[1]);
});

test('the Grand Hall’s side walls are whole, and the secret portrait hangs and opens on the gallery only',()=>{
  // Each run of wall beside a wing door meets the door's jamb, the next piece of wall and the lintel over it.
  const pieces=[...game.matchAll(/addBox\(\.5,7\.9,([\d.]+),hallWall,x,3\.95,(-?[\d.]+)\)/g)].map(m=>[+m[2]-m[1]/2,+m[2]+m[1]/2]);
  assert.equal(pieces.length,2);assert(pieces[0][0]<=-9&&pieces[0][1]>=-4&&pieces[1][0]<=4&&pieces[1][1]>=10);
  const [,y,z,w,h]=game.match(/secretPortrait=painting\(18\.65,([\d.]+),([\d.]+),([\d.]+),([\d.]+)/).map(Number);
  assert(y-h/2-.23>5.15,'its frame stands above the gallery floor');assert(y+h/2+.23<9.4,'and under the ceiling');
  assert(z-.23<18.9&&z+w+.23>21.1,'it covers the opening behind it');
  assert.match(game,/collider\(x,20,\.5,2\.2,'wall under the gallery',-Infinity,2\.5\)/);
});

test('the donation box stands in painted shadow lit by its candles, with no light of its own and none for high contrast',()=>{
  const corner=game.match(/const supportCorner=\(\(\)=>\{[\s\S]+?return g\}\)\(\);/)[0];
  assert.doesNotMatch(corner,/PointLight|SpotLight/);assert.match(corner,/shadow\.visible=!highContrast/);
  assert.match(corner,/s\.raycast=\(\)=>\{\}/,'the halos are not looked at: a sprite breaks the focus ray');
  assert.match(corner,/reducedMotion\?1:/,'and hold still for a reader who asks for less motion');
});
