// Christmas puts itself away: everything of the season is gone on 7 January, by the reader's own clock, and is back on 1 December.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8'),game=read('game.js');
const days={in:[new Date(2026,11,1),new Date(2026,11,25),new Date(2027,0,6,23,59)],out:[new Date(2026,10,30,23,59),new Date(2027,0,7),new Date(2027,6,1)]};

test('the season runs from 1 December to 6 January, and the hall builds nothing of it on any other day',()=>{
  const window={};new Function('window','location',read('christmas.js'))(window,{search:''});const {inSeason}=window.christmasSeason;
  for(const d of days.in)assert.equal(inSeason(d),true,String(d));for(const d of days.out)assert.equal(inSeason(d),false,String(d));
  for(const d of days.out)assert.equal(window.createChristmas({search:'',now:()=>d}),null);
  assert.match(read('christmas-sounds.js'),/!window\.christmasSeason\?\.inSeason\(date\)&&!query\.has\('christmas'\)&&!asked\)return null/);
  assert.match(game,/const catHat=\[\];if\(window\.christmasSeason\?\.inSeason/);
});

test('out of season the journal and the plan leave out the Christmas parlour, which nobody could find',()=>{
  assert.match(read('christmas-parlour.js'),/return \{season,contains/);
  const line=game.match(/if\(christmasParlour&&!christmasParlour\.season\).*\n/)[0];
  const places=season=>new Function('christmasParlour','PLACE_GROUPS',line+'return PLACE_GROUPS')({season},[{places:[['clio-gallery','a'],['christmas-parlour','b']]}])[0].places.map(p=>p[0]);
  assert.deepEqual(places(true),['clio-gallery','christmas-parlour']);assert.deepEqual(places(false),['clio-gallery']);
  assert.ok(game.indexOf(line)>game.indexOf('const PLACE_GROUPS=[')&&game.indexOf(line)<game.indexOf('const RAIL_PLACES='));
});

test('the dinner on New Year’s Eve is on the notice board only in December',()=>{
  assert.match(read('lived-in.js'),/\.\.\.\(month!==12\?\[\]:\[\{key:'dinner'/);
});
