// A game played a move a night (13 December 2026, the owner's wish): on the east wing's reading table a chessboard
// replays Paul Morphy's game against the Duke of Brunswick and Count Isouard, played in a box at the opera in Paris in
// 1858, one move (White's and Black's) each night: nineteen nights round, the first with the pieces set out, the
// seventeenth ending 17. Rd8 mate, and the board left at mate one night more before it is set out again. Before six in
// the morning it is still the night before. The card leads to Through the Looking-Glass (12), which is a game of chess;
// its words (ALICE) are checked against the bundled text by a test. ?chess=N shows night N (0 to 18). Pieces are one
// InstancedMesh a kind (two for the knight), coloured per instance; the board is one drawn texture. No light.
(function(){
  // The score, each half-move as the square it leaves and the square it reaches (castling moves the rook as well).
  const MOVES=[
    ['e4','e2e4','e5','e7e5'],['Nf3','g1f3','d6','d7d6'],['d4','d2d4','Bg4','c8g4'],['dxe5','d4e5','Bxf3','g4f3'],
    ['Qxf3','d1f3','dxe5','d6e5'],['Bc4','f1c4','Nf6','g8f6'],['Qb3','f3b3','Qe7','d8e7'],['Nc3','b1c3','c6','c7c6'],
    ['Bg5','c1g5','b5','b7b5'],['Nxb5','c3b5','cxb5','c6b5'],['Bxb5+','c4b5','Nbd7','b8d7'],['O-O-O','e1c1 a1d1','Rd8','a8d8'],
    ['Rxd7','d1d7','Rxd7','d8d7'],['Rd1','h1d1','Qe6','e7e6'],['Bxd7+','b5d7','Nxd7','f6d7'],['Qb8+','b3b8','Nxb8','d7b8'],
    ['Rd8#','d1d8',null,null]
  ];
  const NIGHTS=MOVES.length+2;
  const ALICE='It’s a great huge game of chess that’s being played—all over the world—if this is the world at all, you know.';
  function start(){const b={},back='RNBQKBNR';for(let f=0;f<8;f++){const file='abcdefgh'[f];b[file+'1']='w'+back[f];b[file+'2']='wP';b[file+'7']='bP';b[file+'8']='b'+back[f]}return b}
  // The position after `n` full moves, and the pieces taken so far.
  function position(n){const board=start(),taken=[];const go=(fromTo)=>{for(const step of fromTo.split(' ')){const from=step.slice(0,2),to=step.slice(2,4);if(board[to])taken.push(board[to]);board[to]=board[from];delete board[from]}};
    for(let i=0;i<Math.min(n,MOVES.length);i++){const [,w,,b]=MOVES[i];go(w);if(b)go(b)}return {board,taken}}
  function nightOf(date){const d=new Date(date.getTime());if(d.getHours()<6)d.setDate(d.getDate()-1);const days=Math.floor(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5);return ((days%NIGHTS)+NIGHTS)%NIGHTS}
  const moveText=i=>{const [w,,b]=MOVES[i];return `${i+1}. ${w}${b?' '+b:''}`};
  function cardText(night){
    const who='Paul Morphy, with White, against Karl, Duke of Brunswick, and Count Isouard, who played Black together, in the Duke’s box at the opera in Paris in 1858. The board here plays it again one move a night.';
    if(night===0)return `${who} Tonight the pieces are set out; tomorrow night, 1. e4 e5.`;
    const n=Math.min(night,MOVES.length),sofar=MOVES.slice(0,n).map((_,i)=>moveText(i)).join(' ');
    if(night<MOVES.length)return `${who} Tonight’s move: ${moveText(n-1)}. The game so far: ${sofar}`;
    if(night===MOVES.length)return `${who} Tonight, the last move: 17. Rd8, mate. Morphy gave up his queen to get there. The whole game: ${sofar}`;
    return `${who} The board is left at mate one night more, 17. Rd8, and tomorrow the pieces are set out again. The whole game: ${sofar}`}

  // A games table of its own, low enough to look down on (the wing's reading tables stand at eye height), in the east
  // wing, south of the way from its reading table to the Restricted Catalogue's gate.
  const TABLE={x:33.2,y:1.06,z:3.6};
  window.ATHENAEUM_CHESS={MOVES,ALICE,NIGHTS,TABLE,position,nightOf};
  window.createChessGame=function({THREE,scene,interactables,canvasTexture,showCard,openBook,collider,now=()=>new Date(),at=TABLE}={}){
    const params=new URLSearchParams(window.location?.search||'');const forced=params.has('chess')?Math.max(0,Math.min(NIGHTS-1,+params.get('chess')||0)):null;
    const nightNow=()=>forced??nightOf(now());
    const S=.135,HALF=S*4,root=new THREE.Group();root.position.set(at.x,at.y,at.z);root.userData={chess:true};scene.add(root);
    const walnut=new THREE.MeshStandardMaterial({color:0x4a2c18,roughness:.55}),stand=new THREE.Group();stand.position.set(at.x,0,at.z);stand.userData={chess:true};scene.add(stand);
    const part=(g,y)=>{const m=new THREE.Mesh(g,walnut);m.position.y=y;m.userData={chess:true};stand.add(m)};
    part(new THREE.BoxGeometry(1.42,.07,1.42),at.y-.035);part(new THREE.CylinderGeometry(.09,.13,at.y-.2,12),(at.y-.07)/2+.05);part(new THREE.CylinderGeometry(.5,.56,.1,16),.05);
    collider?.(at.x,at.z,1.42,1.42);
    const boardTex=canvasTexture((c,W,H)=>{const m=W*.06,q=(W-2*m)/8;c.fillStyle='#3a2416';c.fillRect(0,0,W,H);
      for(let r=0;r<8;r++)for(let f=0;f<8;f++){c.fillStyle=(r+f)%2?'#e4d2ae':'#6b4a2e';c.fillRect(m+r*q,m+f*q,q,q)}
      c.fillStyle='#d7b97c';c.font=`${Math.round(m*.55)}px Georgia`;c.textAlign='center';c.textBaseline='middle';
      for(let i=0;i<8;i++){c.fillText('12345678'[i],m+(i+.5)*q,H-m/2);c.fillText('abcdefgh'[i],m/2,m+(i+.5)*q)}},512,512);
    const boardMat=new THREE.MeshStandardMaterial({map:boardTex,roughness:.6}),edge=new THREE.MeshStandardMaterial({color:0x2e1c11,roughness:.7});
    const W=HALF*2/(1-2*.06);
    const board=new THREE.Mesh(new THREE.BoxGeometry(W,.04,W),[edge,edge,boardMat,edge,edge,edge]);board.position.y=.02;root.add(board);
    // The board is seen from White's side by a reader coming in from the hall: rank 1 to the west, the a-file to the north.
    const square=sq=>{const f=sq.charCodeAt(0)-97,r=+sq[1]-1;return [(r-3.5)*S,(f-3.5)*S]};
    const lathe=pts=>new THREE.LatheGeometry(pts.map(([r,y])=>new THREE.Vector2(r*S,y*S)),14);
    const base=[[.36,0],[.36,.08],[.28,.14]];
    const SHAPES={P:lathe([...base,[.16,.22],[.12,.55],[.2,.6],[.14,.66],[.17,.78],[.13,.9],[0,.95]]),
      R:lathe([...base,[.22,.3],[.2,.8],[.28,.84],[.28,1.02],[0,1.02]]),
      N:lathe([...base,[.22,.3],[.2,.5],[0,.52]]),
      B:lathe([...base,[.18,.3],[.12,.7],[.22,.76],[.14,.82],[.2,1.02],[.12,1.18],[.05,1.24],[0,1.3]]),
      Q:lathe([...base,[.2,.3],[.13,.95],[.26,1.02],[.18,1.08],[.27,1.3],[.12,1.36],[.06,1.44],[0,1.46]]),
      K:lathe([...base,[.21,.3],[.14,1.0],[.27,1.07],[.19,1.13],[.25,1.4],[0,1.42]])};
    const head=new THREE.BoxGeometry(.18*S,.55*S,.42*S);head.translate(0,.75*S,.06*S);
    const cross=new THREE.BoxGeometry(.06*S,.26*S,.06*S);cross.translate(0,1.54*S,0);
    const counts={P:16,R:4,N:4,B:4,Q:2,K:2},mat=new THREE.MeshStandardMaterial({roughness:.45,metalness:.05});
    const meshes={};for(const k in SHAPES){meshes[k]=new THREE.InstancedMesh(SHAPES[k],mat,counts[k]);root.add(meshes[k])}
    meshes.Nhead=new THREE.InstancedMesh(head,mat,4);meshes.Kcross=new THREE.InstancedMesh(cross,mat,2);root.add(meshes.Nhead,meshes.Kcross);
    for(const m of Object.values(meshes)){m.userData={chess:true};m.frustumCulled=false}
    const WHITE=new THREE.Color(0xeee3c8),BLACK=new THREE.Color(0x3b2617),tmp=new THREE.Object3D();
    let shown=-1;
    function place(night){shown=night;const {board:pos,taken}=position(Math.min(night,MOVES.length));const used={};for(const k in meshes)used[k]=0;
      const put=(k,x,z,colour,yaw)=>{const m=meshes[k];tmp.position.set(x,.04,z);tmp.rotation.set(0,yaw,0);tmp.updateMatrix();m.setMatrixAt(used[k],tmp.matrix);m.setColorAt(used[k],colour);used[k]++};
      const piece=(code,x,z)=>{const colour=code[0]==='w'?WHITE:BLACK,k=code[1],yaw=code[0]==='w'?Math.PI/2:-Math.PI/2;put(k,x,z,colour,yaw);if(k==='N')put('Nhead',x,z,colour,yaw);if(k==='K')put('Kcross',x,z,colour,yaw)};
      for(const sq in pos){const [x,z]=square(sq);piece(pos[sq],x,z)}
      // Taken pieces stand in a row beside the board, each side's on the side of the player who took them.
      const side={w:0,b:0};for(const code of taken){const n=side[code[0]]++,z=code[0]==='b'?-(HALF+.12+Math.floor(n/8)*.11):(HALF+.12+Math.floor(n/8)*.11);piece(code,(n%8-3.5)*S*.9,z)}
      for(const k in meshes){const m=meshes[k];m.count=used[k];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}}
    place(nightNow());
    // A clear box over the board answers for it and its pieces.
    const pick=new THREE.Mesh(new THREE.BoxGeometry(W+.3,.32,W+.5),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));pick.position.y=.16;
    pick.userData={type:'chess-game',title:'A game played a move a night',author:'Morphy against the Duke of Brunswick and Count Isouard, Paris, 1858. One move a night.',action:'LOOK'};root.add(pick);interactables.push(pick);
    function interact(focus){if(focus?.userData?.type!=='chess-game')return false;const night=nightNow();
      showCard?.({kicker:night>=MOVES.length?'Mate':`Night ${night+1} of ${NIGHTS}`,title:'Morphy against the Duke and the Count, Paris, 1858',text:`${cardText(night)} “${ALICE}” Lewis Carroll, Through the Looking-Glass, which is a game of chess.`,go:()=>openBook?.(12,'It’s a great huge game of chess'),label:'Read Through the Looking-Glass',note:''});return true}
    let checkIn=0;
    function update(t,dt){checkIn-=dt;if(checkIn>0)return;checkIn=30;const n=nightNow();if(n!==shown)place(n)}
    return {interact,update,root,get night(){return shown},place,cardText};
  };
  window.createChessGame.cardText=cardText;
})();
