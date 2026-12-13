const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const zlib=require('node:zlib');

// chess-game.js: Morphy's game at the opera, a move a night, built for real with three.js and a stand-in canvas.
const THREE=(()=>{const exports={},ctx={exports,module:{exports},console:{warn(){},log(){}},self:{},window:{}};
  vm.runInNewContext(fs.readFileSync('vendor/three@0.160.1/build/three.min.js','utf8'),ctx);return exports})();
const pen=new Proxy(function(){},{get:(t,k)=>k==='createRadialGradient'||k==='createLinearGradient'?()=>({addColorStop(){}}):k==='measureText'?()=>({width:10}):pen,apply:()=>pen,set:()=>true});
function load(search=''){const window={location:{search}};vm.runInNewContext(fs.readFileSync('chess-game.js','utf8'),{window,Math,Date,JSON,Object,Array,String,Number,URLSearchParams});return window}
function build(date,search=''){const window=load(search),scene=new THREE.Scene(),interactables=[],cards=[],opened=[];
  const chess=window.createChessGame({THREE,scene,interactables,canvasTexture:draw=>{draw(pen,512,512);return new THREE.Texture()},showCard:c=>cards.push(c),openBook:(id,p)=>opened.push([id,p]),now:()=>date});
  return {chess,scene,interactables,cards,opened,window}}

test('the score is a legal game, move by move, and ends in mate on d8',()=>{
  const {MOVES,position}=load().ATHENAEUM_CHESS;const board={};const back='RNBQKBNR';
  for(let f=0;f<8;f++){const c='abcdefgh'[f];board[c+'1']='w'+back[f];board[c+'2']='wP';board[c+'7']='bP';board[c+'8']='b'+back[f]}
  const xy=sq=>[sq.charCodeAt(0)-97,+sq[1]-1];
  const clear=(a,b)=>{const [x0,y0]=xy(a),[x1,y1]=xy(b),dx=Math.sign(x1-x0),dy=Math.sign(y1-y0);for(let x=x0+dx,y=y0+dy;x!==x1||y!==y1;x+=dx,y+=dy)if(board['abcdefgh'[x]+(y+1)])return false;return true};
  function legalShape(piece,from,to){const [x0,y0]=xy(from),[x1,y1]=xy(to),dx=x1-x0,dy=y1-y0,ax=Math.abs(dx),ay=Math.abs(dy),k=piece[1],dir=piece[0]==='w'?1:-1;
    if(k==='N')return ax*ay===2;if(k==='K')return Math.max(ax,ay)===1||(ay===0&&ax===2);
    if(k==='R')return (dx===0||dy===0)&&clear(from,to);if(k==='B')return ax===ay&&clear(from,to);if(k==='Q')return (dx===0||dy===0||ax===ay)&&clear(from,to);
    if(board[to])return ax===1&&dy===dir;return dx===0&&(dy===dir||(dy===2*dir&&y0===(dir>0?1:6)&&clear(from,to)))}
  MOVES.forEach(([w,wm,b,bm],i)=>{for(const [san,steps,side] of [[w,wm,'w'],[b,bm,'b']]){if(!san)continue;
    const [first,...rest]=steps.split(' '),from=first.slice(0,2),to=first.slice(2),piece=board[from];
    assert.ok(piece&&piece[0]===side,`${i+1}. ${san}: ${side} has a piece on ${from}`);
    const letter=san.startsWith('O-O')?'K':/^[KQRBN]/.test(san)?san[0]:'P';assert.equal(piece[1],letter,`${i+1}. ${san} moves a ${letter}`);
    assert.equal(!!board[to],san.includes('x'),`${i+1}. ${san}: a capture exactly when marked`);if(board[to])assert.notEqual(board[to][0],side);
    assert.ok(legalShape(piece,from,to),`${i+1}. ${san} is a legal move for the piece`);
    assert.ok(san.endsWith(to)||san.replace(/[+#]$/,'').endsWith(to)||san.startsWith('O-O'),`${i+1}. ${san} names ${to}`);
    board[to]=piece;delete board[from];for(const r of rest){board[r.slice(2)]=board[r.slice(0,2)];delete board[r.slice(0,2)]}}});
  assert.equal(board.e8,'bK');assert.equal(board.d8,'wR');assert.equal(board.g5,'wB');
  assert.deepEqual(JSON.parse(JSON.stringify(position(MOVES.length).board)),board,'position() agrees with the move-by-move replay');
  // Mate: f8 and f7 are Black's own; d7 is on the rook's file and e7 on the bishop's diagonal (f6 now empty); the
  // bishop guards d8, and nothing of Black's can take the rook (the h8 rook is behind its own bishop).
  assert.equal(board.f8,'bB');assert.equal(board.f7,'bP');assert.ok(!board.d7&&!board.e7&&!board.f6);assert.equal(board.e6,'bQ');assert.equal(board.h8,'bR');
});

test('one move a night, nineteen nights round, the pieces placed and the card right',()=>{
  const nights=new Set();for(let d=0;d<19;d++){const {chess}=build(new Date(2026,11,1+d,22));nights.add(chess.night)}assert.equal(nights.size,19);
  const early=build(new Date(2026,11,14,3)).chess.night,before=build(new Date(2026,11,13,22)).chess.night;assert.equal(early,before,'before six it is still the night before');
  const {chess,cards,opened,interactables}=build(new Date(2026,11,13,22),'?chess=17');assert.equal(chess.night,17);
  let pieces=0;chess.root.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='LatheGeometry')pieces+=o.count});assert.equal(pieces,32,'every piece is on the board or beside it');
  const pick=interactables.find(o=>o.userData.type==='chess-game');assert.ok(chess.interact(pick));
  assert.match(cards[0].text,/17\. Rd8/);assert.match(cards[0].text,/Duke of Brunswick/);assert.match(cards[0].text,/1858/);
  cards[0].go();assert.deepEqual(opened[0][0],12);
  const start=build(new Date(2026,11,13,22),'?chess=0');let n=0;start.chess.root.traverse(o=>{if(o.isInstancedMesh&&o.geometry.type==='LatheGeometry')n+=o.count});assert.equal(n,32);
});

test('Alice’s words are Carroll’s, in the bundled Through the Looking-Glass',()=>{
  const {ALICE}=load().ATHENAEUM_CHESS;const norm=s=>s.replace(/_/g,'').replace(/\s+/g,' ');
  const text=norm(zlib.gunzipSync(fs.readFileSync('texts/bundled-gzip/pg12.txt.gz')).toString('utf8'));
  assert.ok(text.includes(norm(ALICE)),ALICE);
});
