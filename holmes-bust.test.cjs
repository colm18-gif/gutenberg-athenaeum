// The wax bust of Holmes by the window of the Consulting Room (scripts/figures/holmes.mjs): sculpted, still, and clear of its table.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib');
const game=fs.readFileSync('game.js','utf8');
const read=()=>{const b=zlib.gunzipSync(fs.readFileSync('assets/figures/holmes.bin.gz')),len=b.readUInt32LE(0),h=JSON.parse(b.subarray(4,4+len)),n=h.n,[lo,hi]=h.box;let at=4+len;const P=[];for(let a=0;a<3;a++){let v=0;P.push(Array.from({length:n},(_,i)=>{v=(v+(b[at+i]|b[at+n+i]<<8))&65535;return lo[a]+v*16/65535*(hi[a]-lo[a])}));at+=2*n}return {n,P,tris:h.i/3}};
test('the bust is life size, light enough to draw, and its gown hangs over the edge of its table',()=>{const {P,tris}=read();const [X,Y,Z]=P,span=A=>A.reduce(([a,b],v)=>[Math.min(a,v),Math.max(b,v)],[9,-9]);
  assert.ok(tris<70000,'faces: '+tris);const y=span(Y);assert.ok(y[1]>.55&&y[1]<.64,'the crown: '+y[1]);assert.ok(y[0]<-.12&&y[0]>-.3,'the hem: '+y[0]);
  // in the bust's own metres the table's edge is at .245/1.22, and the gown goes round it on every side
  const rim=.245/1.22,reach=Array(12).fill(0);X.forEach((x,i)=>{if(Math.abs(Y[i]-0)<.03){const k=Math.floor((Math.atan2(x,Z[i])/Math.PI+1)*5.999);reach[k]=Math.max(reach[k],Math.hypot(x,Z[i]))}});for(const r of reach)assert.ok(r>rim,'the table shows through the gown: '+r.toFixed(3))});
test('it stands before the window, answers the look at once, and says what the story says',()=>{
  assert.match(game,/residents\?\.statue\(bust,\{name:'holmes'/);assert.match(game,/for\(const part of \[stem,waxCase\]\)note\(part,'A wax bust by the window'/);
  const text=zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg108.txt.gz')).toString().replace(/\s+/g,' ');for(const q of ['Monsieur Oscar Meunier, of Grenoble','an old dressing-gown of Holmes’s','small pedestal table'])assert.ok(text.includes(q),q);
  assert.match(fs.readFileSync('scripts/figures/make.mjs','utf8'),/'holmes'/);});
