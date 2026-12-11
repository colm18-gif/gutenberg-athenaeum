// Guided journeys: each stop is a room the library can take a reader to, and what its card asks the reader to look for
// is really in that room's own module.
const test=require('node:test'),assert=require('node:assert');const fs=require('fs');
const game=fs.readFileSync(__dirname+'/game.js','utf8'),read=f=>fs.readFileSync(__dirname+'/'+f,'utf8');
const block=game.slice(game.indexOf('const JOURNEYS={'),game.indexOf('const journeys=(()=>'));
const JOURNEYS=new Function(block+';return JOURNEYS')();
const link=game.slice(game.indexOf('function roomLink(key){'),game.indexOf('function goToLinkedRoom'));
test('every stop is a room the library can take a reader to',()=>{
  for(const [id,j] of Object.entries(JOURNEYS)){assert.ok(j.stops.length>=3,id);for(const s of j.stops)assert.ok(link.includes(`'${s.room}':`)||link.includes(`${s.room}:`),s.room)}
});
test('what the Ireland and Scotland cards ask for is in the rooms',()=>{
  const want={'irish-room':['irish-room.js',['Kells','creel']],'burns-room':['burns-room.js',['fiddle','Alloway']],'waterford-room':['waterford-room.js',['blaa','bell','Reginald']],lilliput:['gulliver-room.js',['egg','Mildendo']]};
  for(const s of JOURNEYS.ireland.stops){const [file,words]=want[s.room];const src=read(file);for(const w of words)assert.match(src,new RegExp(w,'i'),`${w} in ${file}`)}
});
test('the board, the pause menu and a link all start one; the keys are unchanged',()=>{
  assert.match(game,/type:'journey-board'/);assert.match(read('index.html'),/id="pauseJourneys"/);
  assert.match(game,/linkedJourney&&journeys\?\.startLinked\(linkedJourney\)/);
  assert.match(read('analytics.js'),/'Journey Started', 'Journey Finished'/);
});
