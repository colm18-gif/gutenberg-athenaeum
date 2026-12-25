// The Consulting Room (19 December 2026): a sitting-room at 221B, its things from the stories, every quotation checked.
const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),zlib=require('zlib');
const game=fs.readFileSync('game.js','utf8');
const text=id=>{const plain=`texts/pg${id}.txt`,gz=`texts/bundled-gzip/pg${id}.txt.gz`;return fs.existsSync(plain)?fs.readFileSync(plain,'utf8'):zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8')};
const norm=s=>s.replace(/[“”"‘’']/g,'').replace(/_/g,'').replace(/\s+/g,' ');
const block=name=>{const start=game.indexOf(`const ${name}={`);assert(start>0,name);let depth=0,i=game.indexOf('{',start);for(;i<game.length;i++){if(game[i]==='{')depth++;else if(game[i]==='}'&&--depth===0)break}return game.slice(start,i+1)};
const QUOTES=Function(`${block('DOYLE_QUOTES')};return DOYLE_QUOTES`)(),RELICS=Function(`${block('DOYLE_RELICS')};return DOYLE_RELICS`)();

test('every quotation in the Consulting Room is in its story',()=>{
  for(const [key,[id,quote]] of Object.entries(QUOTES))assert(norm(text(id)).includes(norm(quote)),`${key}: “${quote}” is not in pg${id}`);
});

test('every relic has a card, a quotation and a place in the room',()=>{
  assert.deepEqual(Object.keys(RELICS).sort(),Object.keys(QUOTES).sort());
  for(const [key,[kicker,title,body,note]] of Object.entries(RELICS)){
    assert(kicker&&title&&note,key);assert.equal((body.match(/%/g)||[]).length,1,`${key} takes its quotation once`);
    assert(game.includes(`'${key}'`)&&new RegExp(`relic\\([^)]*'${key}'`).test(game),`${key} stands in the room`);
  }
});

test('the room is a sitting-room, not a hall, and adds no light',()=>{
  assert.match(game,/\{key:'doyle',cx:140,cz:100,w:24,d:18\}/);
  const cut=(a,b)=>{const from=game.indexOf(a),to=game.indexOf(b,from);assert(from>0&&to>from,a);return game.slice(from,to)};
  const code=cut('function doyleCase(','function verneRoomDetails')+cut('const DOYLE_QUOTES','doyleRoomDecor(room,{fx')+cut('function doyleRoomDecor(','let themeRoomsBuilt');
  assert.doesNotMatch(code,/PointLight|SpotLight/);
  // three cases of thirty hold all eighty-nine books
  assert.match(game,/const ids=bookIds\.slice\(index\*30,index\*30\+30\);if\(ids\.length\)doyleCase\(ids,/);
  assert.match(game,/destination:'doyle',spawn:\[140,0,95\],yaw:Math\.PI,/);
});

test('the picture into the room is Paget’s Holmes, lit like its neighbours, with a sound of its own',()=>{
  assert.match(game,/function evidenceCaseSound\(\)\{[^\n]*pianoTone\([^\n]*'fiddle'\)/);
  assert.match(game,/passageSound:evidenceCaseSound,/);
  assert.match(game,/if\(typeof hp\.passageSound==='function'\)hp\.passageSound\(\)/);
  assert.match(game,/art\.panel\.material\.emissiveIntensity=\.2/);assert.match(game,/image:'assets\/pictures\/paget-holmes-portrait\.jpg'/);assert.ok(fs.statSync('assets/pictures/paget-holmes-portrait.jpg').size>50000);
});
