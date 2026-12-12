const test=require('node:test'),assert=require('node:assert'),fs=require('fs'),vm=require('vm');
const src=fs.readFileSync('bindery-room.js','utf8'),game=fs.readFileSync('game.js','utf8'),html=fs.readFileSync('index.html','utf8'),periodicals=fs.readFileSync('periodicals-room.js','utf8');
test('the bindery opens off the Periodicals Room, behind the press, and is wired like the other rooms',()=>{
  assert.match(html,/startupScript\('bindery-room\.js'\)/);
  assert.match(periodicals,/for\(const hook of doorHooks\)hook\(root,/,'the Periodicals Room hangs other rooms’ doors while it is built');
  assert.match(src,/const DOOR=\{x:P\.cx-5\.6,z:P\.cz\+P\.d\/2-\.2,yaw:Math\.PI\}/,'the door is in the south wall, behind the press at cx-5.6');
  assert.match(src,/periodicals\?\.addDoorHook\?\.\(hangDoor\)/);
  assert.match(game,/bindery:binderyRoom&&\(\(\)=>binderyRoom\.enter\(\)\)/);
  assert.match(game,/\['bindery','The bindery'\]/);
  assert.match(game,/'periodicals-room','bindery',/,'the Wandering Door can open on it');
  assert.match(fs.readFileSync('room-ambience.js','utf8'),/bindery:\{beds:/);
  // its exit plate names the room it opens on, and the way on
  assert.match(src,/label:'THE PERIODICALS ROOM',onward:'towards the Grand Hall'/);
});
test('a book is bound in five steps, in order, and its shelves come from the new books',()=>{
  const ctx={window:{}};vm.runInNewContext(src,ctx);
  const steps=src.match(/const STEPS=\[([\s\S]*?)\n  \];/)[1].match(/\{key:'/g);assert.equal(steps.length,5);
  for(const key of ['fold','sew','round','cover','tool'])assert.match(src,new RegExp(`key:'${key}'`));
  assert.match(src,/if\(i>stage\)\{showNotice\(`\$\{step\.title\} comes later/,'a later step must wait');
  const nb=fs.readFileSync('data/new-books.js','utf8');
  assert((nb.match(/'bindery-books'/g)||[]).length>=10,'the binding shelf');
  assert.match(nb,/\[28540,'Bibliomania','Thomas Frognall Dibdin','Archive','bindery-fore-edge'/);
  assert.match(fs.readFileSync('scripts/new-books.mjs','utf8'),/'bindery-books','bindery-fore-edge'/);
});
test('the case of famous bindings shows six public-domain photographs, each with its card and credit',()=>{
  const ctx={window:{}};vm.runInNewContext(src,ctx);
  const keys=[...src.matchAll(/\{key:'(\w+)',w:(\d+),h:(\d+),crop:([\d.]+),title:'/g)];assert.equal(keys.length,6);
  const pics=JSON.parse(fs.readFileSync('assets/pictures/pictures.json','utf8')),fetch=fs.readFileSync('scripts/fetch-maps.mjs','utf8');
  for(const [,key,w,h] of keys){
    const p=pics[`binding-${key}`];assert(p,`binding-${key} is fetched`);assert.match(fetch,new RegExp(`key: ?'binding-${key}'`));
    assert.match(p.licence,/^(CC0|Public domain)$/i,`binding-${key} is public domain`);
    assert.equal(+w,p.width);assert.equal(+h,p.height);
    for(const f of ['','-wall'])assert(fs.existsSync(`assets/pictures/binding-${key}${f}.jpg`));
  }
  assert.match(src,/IO\. GROLIERII ET AMICORVM/,'the motto as it is on the cover');
  assert.match(src,/if\(data\.type==='bindery-binding'\)\{showBinding\(data\.binding\);return true\}/);
  assert.match(game,/createBinderyRoom\?\.\([^]*?showPicture:p=>showRoomPicture\(p\)\}\)/,'the game hands the room its picture card');
  assert.doesNotMatch(fs.readFileSync('CLAUDE.md','utf8'),/case of famous bindings is still to come/);
});
