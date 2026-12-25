// The Room of Chance: a room behind a portrait in four pieces in the Restricted Catalogue where no catalogue order is allowed.
// Books are deliberately shuffled on each visit/session so unrelated works sit beside one another.
(function(){
  'use strict';

  window.createChanceRoom=function(options){
    const {THREE,scene,MAT,player,interactables,bookMaterial,findBook,canvasTexture,showNotice,playSample,move,analytics,isHolding=()=>false,furnish=null,collider=null,sound=null,reducedMotion=null,showPicture=null,loadTexture=null}=options;
    // The portrait hangs in the Restricted Catalogue, next door to the east wing, on its south wall west of the case of
    // ciphers, facing into the room: moved there on 20 December 2026 (the owner's wish) from the east wing's east wall,
    // where it was crowded between the gate, the Verne engraving and the Departures door. The room stands well clear of the Moon
    // (x 340, z 30, radius 18) and the night railway, beyond the camera's reach from either.
    const ENTRANCE={x:39.95,z:7.74,yaw:Math.PI};
    const ROOM={cx:500,cz:60,w:18,d:16,h:5.2};
    const IDS=[1342,84,2701,11,1661,98,174,345,5200,1232,1952,1400,4300,1080,46,768,161,219,16328,6130,19942,55,244,514,1260,2097,1727,5740,1064,145,35,5230,236,1524,10002,389,1695,1934,2005,10897,204,215];
    // Like the other rooms behind doors, the room is built when the reader goes in and freed a while after they leave;
    // the portrait in the Restricted Catalogue stays.
    const KEEP=25;
    let root=null,time=0,lastNeeded=-1e9,portrait=null,furnishing=null;
    const books=[];
    const ours=[],owned=[],blockers=[],kept=[];// kept: the way in, which stays when the room is freed

    const own=o=>{owned.push(o);return o};
    function add(geometry,material,x,y,z,parent=scene){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    function shuffle(list){const a=list.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}

    // The way in (24 December 2026, the owner's wish: it was a small brown picture of nobody, easily passed by). A tall
    // case against the wall holds one portrait painted on four boards, crown, eyes, mouth and collar, each on its own
    // spindle and each cut from a different old painting, so that the sitter is made up by chance: eight sitters, 4,096
    // people. A board turns over by itself now and then while a reader is near; the brass handle turns them all, and once
    // in a while all four belong to one another. The picture is the door. Lamplight shows round the boards as they turn: it
    // is painted, and no light was added.
    // [picture key, what is on the top board, whose, on the bottom board]. The paintings are on Commons (pictures.json).
    const SITTERS=[
      ['forty','grey hair','a man of forty, by Rembrandt, 1632','ruff'],['ghirlandaio','red cap','a young man by Davide Ghirlandaio, of the 1490s','red coat'],
      ['hals028','black cap','a woman by Frans Hals, 1635','great ruff'],['hals053','broad hat','a man by Frans Hals, 1638','white collar'],
      ['biagio','curls','a young man by Biagio d’Antonio','crimson coat'],['sicilian','dark cap','a young man by Antonello da Messina, about 1470','plain collar'],
      ['veil','veil','a lady by Rogier van der Weyden, about 1460','neckerchief'],['auctioneer','black beret','a scholar by Rembrandt, 1658','brown gown']];
    const CUTS=[0,.31,.5,.66,1],PIC={w:1.9,h:2.5,y:.52},DEEP=.44,TURN=.62,IDLE=[4.5,9],OPEN=.85;
    const PERIOD=window.ATHENAEUM_PERIOD||{print:d=>d,colour:c=>c};
    const calm=()=>!!reducedMotion?.(),wait=()=>IDLE[0]+Math.random()*(IDLE[1]-IDLE[0]);
    let front=null;
    // One geometry of many boxes, [w, h, d, x, y, z, turned about z].
    function joined(parts){
      const at=[],no=[],uv=[],ix=[];
      for(const [w,h,d,x,y,z,r=0] of parts){const g=new THREE.BoxGeometry(w,h,d);if(r)g.rotateZ(r);g.translate(x,y,z);const n=at.length/3;at.push(...g.attributes.position.array);no.push(...g.attributes.normal.array);uv.push(...g.attributes.uv.array);for(const i of g.index.array)ix.push(i+n);g.dispose()}
      const o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute(at,3));o.setAttribute('normal',new THREE.Float32BufferAttribute(no,3));o.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));o.setIndex(ix);return o;
    }
    // The four suits, a unit high about the middle, as an old card-maker's stencil cut them.
    const suit={
      heart(c){c.beginPath();c.moveTo(0,.5);c.bezierCurveTo(-.2,.22,-.5,.08,-.48,-.2);c.bezierCurveTo(-.46,-.5,-.1,-.52,0,-.24);c.bezierCurveTo(.1,-.52,.46,-.5,.48,-.2);c.bezierCurveTo(.5,.08,.2,.22,0,.5);c.fill()},
      diamond(c){c.beginPath();c.moveTo(0,-.52);c.quadraticCurveTo(.12,-.18,.38,0);c.quadraticCurveTo(.12,.18,0,.52);c.quadraticCurveTo(-.12,.18,-.38,0);c.quadraticCurveTo(-.12,-.18,0,-.52);c.fill()},
      spade(c){c.save();c.translate(0,-.06);c.scale(1,-.86);suit.heart(c);c.restore();c.beginPath();c.moveTo(0,.05);c.quadraticCurveTo(.02,.4,.2,.5);c.lineTo(-.2,.5);c.quadraticCurveTo(-.02,.4,0,.05);c.fill()},
      club(c){for(const [x,y] of [[0,-.26],[-.24,.06],[.24,.06]]){c.beginPath();c.arc(x,y,.23,0,7);c.fill()}c.beginPath();c.moveTo(0,-.1);c.quadraticCurveTo(.02,.4,.2,.5);c.lineTo(-.2,.5);c.quadraticCurveTo(-.02,.4,0,-.1);c.fill()}
    };
    const stamp=(c,name,x,y,size,turned=false)=>{c.save();c.translate(x,y);if(turned)c.rotate(Math.PI);c.scale(size,size);suit[name](c);c.restore()};
    const paper=o=>{o.userData.performanceDynamic=true;o.userData.noDetailCull=true;return o};
    // A flat piece of a drawn sheet: cell i of cols by rows.
    function piece(w,h,i,cols,rows){const g=new THREE.PlaneGeometry(w,h),a=g.attributes.uv,cx=i%cols,cy=Math.floor(i/cols);for(let k=0;k<a.count;k++)a.setXY(k,(cx+a.getX(k))/cols,1-(cy+1-a.getY(k))/rows);return g}

    function buildEntrance(){
      const root=new THREE.Group();root.position.set(ENTRANCE.x,0,ENTRANCE.z);root.rotation.y=ENTRANCE.yaw;scene.add(root);
      // In here x runs to the reader's right and z out into the room.
      const wood=new THREE.MeshStandardMaterial({color:0x8a6a4a,map:MAT.wood2?.map||null,roughness:.7,emissive:0x140d07}),gilt=new THREE.MeshStandardMaterial({color:0x9c7a3e,metalness:.62,roughness:.46,emissive:0x1c1408}),brass=new THREE.MeshStandardMaterial({color:0xb08d4c,metalness:.5,roughness:.42,emissive:0x2a1d0a});
      const put=(g,m,x=0,y=0,z=0,parent=root)=>add(g,m,x,y,z,parent);
      const lw=PIC.w+.34,lh=PIC.h+.34,top=PIC.y+PIC.h+.2,half=lw/2+.05;
      // The case: jambs on plinths, a frieze and cornice, and a pediment broken in the middle for the wheel.
      put(joined([[.3,top,DEEP,-half-.15,top/2,DEEP/2],[.3,top,DEEP,half+.15,top/2,DEEP/2],[.38,.34,DEEP+.08,-half-.15,.17,DEEP/2+.03],[.38,.34,DEEP+.08,half+.15,.17,DEEP/2+.03],
        [half*2+.02,.3,DEEP-.04,0,.15,DEEP/2],[half*2+.6,.42,DEEP+.02,0,top+.21,DEEP/2],[half*2+.86,.09,DEEP+.18,0,top+.465,DEEP/2+.05],[half*2+.72,.05,DEEP+.1,0,top+.02,DEEP/2+.02],
        [1.02,.1,.3,-.92,top+.72,DEEP/2+.02,.34],[1.02,.1,.3,.92,top+.72,DEEP/2+.02,-.34],[.2,.2,.24,0,top+.6,DEEP/2]]),wood);
      put(joined([[half*2+.88,.025,.02,0,top+.5,DEEP+.15],[.02,top-.5,.02,-half-.27,top/2+.16,DEEP+.005],[.02,top-.5,.02,half+.27,top/2+.16,DEEP+.005],[.02,top-.5,.02,-half-.03,top/2+.16,DEEP+.005],[.02,top-.5,.02,half+.03,top/2+.16,DEEP+.005],[1.02,.03,.02,-.92,top+.76,DEEP/2+.18,.34],[1.02,.03,.02,.92,top+.76,DEEP/2+.18,-.34]]),gilt);
      // What the boards let through: a lamplit passage of shelves at all angles.
      const glimpseTex=canvasTexture(PERIOD.print((c,W,H)=>{
        c.fillStyle='#2a1a0e';c.fillRect(0,0,W,H);const g=c.createRadialGradient(W*.5,H*.45,4,W*.5,H*.45,H*.62);g.addColorStop(0,'#ffe3a2');g.addColorStop(.35,'#c98f45');g.addColorStop(1,'rgba(42,26,14,0)');c.fillStyle=g;c.fillRect(0,0,W,H);
        let q=77;const r=()=>(q=q*16807%2147483647)/2147483647,spines=['#5a2622','#2f4236','#6b5130','#27374a','#7c6a45','#4a2f3c'];
        for(const s of [-1,1])for(let row=0;row<6;row++){let u=0;while(u<1){const step=.035+r()*.04,p=1-u*.78,x=W/2+s*W*.5*p,x2=W/2+s*W*.5*(1-(u+step)*.78),h=H*.13*p,y=H*.45+(row-2.6)*H*.165*p;c.save();c.globalAlpha=.92-u*.55;c.fillStyle=spines[Math.floor(r()*6)];const lean=(r()-.5)*7*p;c.beginPath();c.moveTo(x+lean,y);c.lineTo(x2+lean,y+(r()-.3)*5);c.lineTo(x2,y+h);c.lineTo(x,y+h);c.fill();c.fillStyle='#1a0f07';c.fillRect(Math.min(x,x2)-1,y+h,Math.abs(x-x2)+2,3*p);c.restore();u+=step}}
        c.fillStyle='rgba(255,226,160,.85)';c.beginPath();c.arc(W/2,H*.45,W*.06,0,7);c.fill()},{how:.5}),320,420);
      put(new THREE.PlaneGeometry(half*2,top-.3),new THREE.MeshStandardMaterial({map:glimpseTex,emissive:0xffffff,emissiveMap:glimpseTex,emissiveIntensity:.8,roughness:1}),0,.3+(top-.3)/2,.02);
      // The leaf: a gilt frame hung on the left jamb, with the four boards on spindles inside it.
      const leaf=paper(new THREE.Group());leaf.position.set(-half,0,DEEP-.03);root.add(leaf);const mid=half,cy=PIC.y+PIC.h/2;
      const frame=(o,t,d,z)=>[[PIC.w+o*2,t,d,mid,cy+PIC.h/2+o-t/2,z],[PIC.w+o*2,t,d,mid,cy-PIC.h/2-o+t/2,z],[t,PIC.h+o*2-t*2,d,mid-PIC.w/2-o+t/2,cy,z],[t,PIC.h+o*2-t*2,d,mid+PIC.w/2+o-t/2,cy,z]];
      paper(put(joined([...frame(.17,.06,.13,.035),...frame(.045,.05,.09,.01)]),gilt,0,0,0,leaf));paper(put(joined(frame(.12,.085,.08,.025)),MAT.darkWood||wood,0,0,0,leaf));
      const sheet=new THREE.MeshStandardMaterial({color:0x5b4a38,roughness:.62,emissive:0x000000}),edge=MAT.darkWood||wood;
      const boards=CUTS.slice(0,4).map((a,i)=>{const b=CUTS[i+1],h=(b-a)*PIC.h-.012,g=paper(new THREE.Group());g.position.set(mid,PIC.y+PIC.h*(1-(a+b)/2),-.02);leaf.add(g);
        paper(put(new THREE.BoxGeometry(PIC.w,h,.026),edge,0,0,0,g));for(const s of [-1,1]){const pin=paper(put(new THREE.CylinderGeometry(.018,.018,.05,8),brass,s*(PIC.w/2+.01),0,0,g));pin.rotation.z=Math.PI/2}
        const faces=[0,1].map(k=>{const f=paper(put(new THREE.PlaneGeometry(PIC.w-.004,h),sheet,0,0,k?-.0145:.0145,g));if(k)f.rotation.x=Math.PI;return f});return {a,b,g,faces,up:0,sitter:0,t:-1}});
      const show=(face,board,sitter)=>{const uv=face.geometry.attributes.uv,cx=sitter%4,cyy=Math.floor(sitter/4);const at=[[0,board.a],[1,board.a],[0,board.b],[1,board.b]];at.forEach(([u,v],k)=>uv.setXY(k,(cx+.002+u*.996)/4,1-(cyy+.0015+v*.997)/2));uv.needsUpdate=true};
      const deal=board=>{let s;do s=Math.floor(Math.random()*SITTERS.length);while(s===board.sitter);return s};
      const turn=(board,sitter)=>{if(board.t>=0)return;show(board.faces[1-board.up],board,sitter);board.sitter=sitter;board.t=0};
      const settle=board=>{board.up=1-board.up;board.t=-1;board.g.rotation.x=board.up?Math.PI:0};
      boards.forEach((b,i)=>{b.sitter=[3,6,1,0][i];show(b.faces[0],b,b.sitter);show(b.faces[1],b,(b.sitter+3)%SITTERS.length)});// the backs show when the leaf stands open
      // The painted words, the suits let into the jambs, and the brass plate on the frame: one sheet, printed.
      const sign=canvasTexture((c,W,H)=>{c.fillStyle='#2c1d13';c.fillRect(0,0,W,H);c.strokeStyle='#a8864a';c.lineWidth=4;c.strokeRect(10,10,W-20,H-20);c.fillStyle='#d3b579';c.textAlign='center';c.textBaseline='middle';c.font='bold 56px Georgia, serif';c.fillText('A SITTER DRAWN BY LOT',W/2,H*.4);c.font='italic 30px Georgia, serif';c.fillText('the likeness changes; the door does not',W/2,H*.76)},1024,160);
      put(new THREE.PlaneGeometry(half*2+.36,.4),new THREE.MeshStandardMaterial({map:sign,roughness:.7,emissive:0xffffff,emissiveMap:sign,emissiveIntensity:.22}),0,top+.215,DEEP+.022);
      const plateTex=canvasTexture((c,W,H)=>{c.fillStyle='#a5854b';c.fillRect(0,0,W,H);c.strokeStyle='#5a4422';c.lineWidth=3;c.strokeRect(7,7,W-14,H-14);c.fillStyle='#2b1d0c';c.textAlign='center';c.textBaseline='middle';c.font='italic 34px Georgia, serif';c.fillText('Nobody in Particular',W/2,H/2+2)},384,64);
      paper(put(new THREE.PlaneGeometry(.66,.11),new THREE.MeshStandardMaterial({map:plateTex,roughness:.5,metalness:.3,emissive:0xffffff,emissiveMap:plateTex,emissiveIntensity:.14}),mid,cy-PIC.h/2-.09,.106,leaf));
      const names=['spade','heart','diamond','club'],suitTex=canvasTexture(PERIOD.print((c,W,H)=>{names.forEach((n,i)=>{const x=(i+.5)*W/4;c.fillStyle='#3b2718';c.fillRect(i*W/4,0,W/4,H);c.fillStyle='#c9b184';c.beginPath();c.arc(x,H/2,H*.44,0,7);c.fill();c.strokeStyle='#8c6c3a';c.lineWidth=4;c.beginPath();c.arc(x,H/2,H*.4,0,7);c.stroke();c.fillStyle=i===1||i===2?'#7a2a22':'#2a1d14';stamp(c,n,x,H/2,H*.46)})}),512,128),suits=new THREE.MeshStandardMaterial({map:suitTex,roughness:.75});
      names.forEach((n,i)=>{const p=put(new THREE.CircleGeometry(.095,28),suits,(i%2?1:-1)*(half+.15),i<2?2.72:.72,DEEP+.008),uv=p.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,(i+uv.getX(k))/4)});
      // Two bone dice for finials.
      const pips=[[0],[1,2],[0,1,2],[1,2,3,4],[0,1,2,3,4],[1,2,3,4,5,6]],spot=[[0,0],[-.26,-.26],[.26,.26],[.26,-.26],[-.26,.26],[-.26,0],[.26,0]];
      const bone=new THREE.MeshStandardMaterial({map:canvasTexture(PERIOD.print((c,W,H)=>{for(let i=0;i<6;i++){const w=W/6;c.fillStyle='#d8c8a0';c.fillRect(i*w,0,w,H);c.strokeStyle='#a89264';c.lineWidth=3;c.strokeRect(i*w+2,2,w-4,H-4);c.fillStyle='#2b1d12';for(const p of pips[i]){c.beginPath();c.arc((i+.5+spot[p][0])*w,(.5+spot[p][1])*H,w*.085,0,7);c.fill()}}},{how:.6}),384,64),roughness:.6});
      const FACE=[0,5,2,3,4,1];for(const s of [-1,1]){const d=put(new THREE.BoxGeometry(.27,.27,.27),bone,s*(half+.12),top+.645,DEEP/2+.02),uv=d.geometry.attributes.uv;d.rotation.y=s*.5+.2;for(let k=0;k<uv.count;k++)uv.setX(k,(FACE[(Math.floor(k/4)+(s>0?2:0))%6]+uv.getX(k))/6)}
      // The wheel in the pediment, and the handle that turns it and the boards.
      const wheel=paper(new THREE.Group());wheel.position.set(0,top+.94,DEEP/2+.02);root.add(wheel);paper(put(new THREE.TorusGeometry(.27,.028,8,36),brass,0,0,0,wheel));paper(put(joined([...Array(4)].map((_,k)=>[.54,.026,.026,0,0,0,k*Math.PI/4])),brass,0,0,0,wheel));paper(put(new THREE.SphereGeometry(.055,14,10),brass,0,0,.02,wheel));
      const crank=paper(new THREE.Group());crank.position.set(half+.15,1.5,DEEP);root.add(crank);const boss=put(new THREE.CylinderGeometry(.09,.1,.03,24),brass,half+.15,1.5,DEEP+.012);boss.rotation.x=Math.PI/2;
      paper(put(joined([[.034,.27,.022,0,.11,.05]]),brass,0,0,0,crank));const hub=paper(put(new THREE.CylinderGeometry(.03,.03,.08,12),brass,0,0,.035,crank));hub.rotation.x=Math.PI/2;const knob=paper(put(new THREE.CylinderGeometry(.03,.024,.13,14),MAT.darkWood||wood,0,.235,.115,crank));knob.rotation.x=Math.PI/2;
      // Old playing cards, blown out from under the door along the boards, and one stuck in the frame.
      const CARDS=[['spade',1],['diamond',7],['club',3],['heart',9],['spade',2],['diamond',5],['club',8],[null,0]],XS={1:[[0,0]],2:[[0,-1],[0,1]],3:[[0,-1],[0,0],[0,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],7:[[-1,-1],[1,-1],[-1,0],[1,0],[0,-.5],[-1,1],[1,1]],8:[[-1,-1],[1,-1],[-1,0],[1,0],[0,-.5],[0,.5],[-1,1],[1,1]],9:[[-1,-1],[1,-1],[-1,-.33],[1,-.33],[0,0],[-1,.33],[1,.33],[-1,1],[1,1]]};
      const cardTex=canvasTexture(PERIOD.print((c,W,H)=>{const w=W/4,h=H/2;CARDS.forEach(([n,count],i)=>{const x=(i%4)*w,y=Math.floor(i/4)*h;c.fillStyle='#dccfae';c.fillRect(x,y,w,h);
        if(!n){c.fillStyle='#4a5a66';c.fillRect(x+8,y+8,w-16,h-16);c.strokeStyle='#c8bb98';c.lineWidth=1.5;for(let k=-h;k<w;k+=11){c.save();c.beginPath();c.rect(x+12,y+12,w-24,h-24);c.clip();c.beginPath();c.moveTo(x+k,y);c.lineTo(x+k+h,y+h);c.moveTo(x+k+h,y);c.lineTo(x+k,y+h);c.stroke();c.restore()}return}
        c.fillStyle=n==='heart'||n==='diamond'?'#8c2f26':'#2a2018';for(const [px,py] of XS[count])stamp(c,n,x+w/2+px*w*.24,y+h/2+py*h*.32,count===1?w*.5:w*.21,py>0)})},{how:.7}),512,384),cardMat=new THREE.MeshStandardMaterial({map:cardTex,roughness:.9,side:THREE.DoubleSide});
      [[.12,.62,.4,0],[.74,.86,-.7,1],[-.52,.98,1.9,2],[.34,1.28,2.7,3],[1.22,1.32,.9,7],[-.98,.7,-.35,4],[.92,1.86,-1.5,5],[-.2,1.62,.75,7]].forEach(([x,z,r,i],k)=>{const p=put(piece(.2,.3,i,4,2),cardMat,x,.024+k*.0012,z);p.rotation.set(-Math.PI/2,0,r)});
      const tucked=paper(put(piece(.2,.3,6,4,2),cardMat,mid+PIC.w/2+.02,cy+PIC.h/2-.1,.112,leaf));tucked.rotation.z=-.3;
      // What the reader points at: the picture, which is the door, and the handle.
      const clear=new THREE.MeshBasicMaterial({visible:false}),out=z=>ENTRANCE.z+Math.cos(ENTRANCE.yaw)*z;
      portrait=add(new THREE.BoxGeometry(lw,lh,.04),clear,ENTRANCE.x,cy,out(DEEP+.12));portrait.rotation.y=ENTRANCE.yaw;
      mark(portrait,{type:'chance-door',title:'Portrait of nobody in particular',author:'Painted on four boards that do not agree. There is lamplight behind them.',action:'OPEN',performanceDynamic:true});
      const handle=add(new THREE.BoxGeometry(.34,.6,.24),clear,ENTRANCE.x+Math.cos(ENTRANCE.yaw)*(half+.15),1.52,out(DEEP+.14));
      const TURNING={title:'A brass handle',author:'It turns the picture, a board at a time. Nobody chooses who comes up.',action:'TURN IT'};
      mark(handle,{type:'chance-handle',...TURNING,performanceDynamic:true});kept.push(portrait,handle);
      collider?.(ENTRANCE.x,out(DEEP/2),half*2+.66,DEEP+.1,'chance-case');
      const whole=()=>boards.every(b=>b.sitter===boards[0].sitter),of=i=>SITTERS[boards[i].sitter];
      front={root,boards,wheel,crank,leaf,handle,sheet,next:wait(),queue:[],spin:0,want:0,door:0,going:false,pulls:0,tell:false,sitters:SITTERS,whole,
        describe(){return `The ${of(0)[1]} of ${of(0)[2]}; the eyes of ${of(1)[2]}; the mouth of ${of(2)[2]}; and the ${of(3)[3]} of ${of(3)[2]}.`},
        // Every seventh turn at the latest, and now and then before it, all four come from one painting.
        pull(){if(this.queue.length||this.going)return;if(boards.some(b=>b.t>=0)){this.again=!this.tell;return}/* a board was turning by itself: as soon as it is still */this.again=false;this.pulls++;const lucky=this.pulls>=7||(this.pulls>1&&Math.random()<.1);let deals=boards.map(deal);
          if(lucky){this.pulls=0;const free=SITTERS.map((_,i)=>i).filter(i=>!boards.some(b=>b.sitter===i)),one=free[Math.floor(Math.random()*free.length)];deals=boards.map(()=>one)}
          else while(deals.every(s=>s===deals[0]))deals[3]=deal(boards[3]);
          this.queue=deals.map((s,i)=>({i,s,at:.15+i*.34}));this.want+=Math.PI*4;this.tell=true;Object.assign(handle.userData,TURNING);sound?.(150,.09,'triangle',.05);if(calm())this.tick(9)},
        look(){const s=SITTERS[boards[0].sitter],mirrored=s[0]==='ghirlandaio'||s[0]==='hals053';Object.assign(handle.userData,TURNING);showPicture?.({kicker:'The Room of Chance',title:s[2][0].toUpperCase()+s[2].slice(1),caption:'All four boards at once, and all from the one painting. This is the whole of it, as it was before the case-maker took a saw to a copy.'+(mirrored?' (The copy was painted facing the other way, to match its neighbours.)':''),credit:'Public domain, from Wikimedia Commons',src:`assets/pictures/chance-${s[0]}.jpg`})},
        tick(dt){
          for(const q of this.queue)q.at-=dt;while(this.queue.length&&this.queue[0].at<=0){const q=this.queue.shift();if(boards[q.i].sitter!==q.s)turn(boards[q.i],q.s)}
          let moving=false;for(const b of boards)if(b.t>=0){b.t+=dt/TURN;if(b.t>=1){settle(b);sound?.(210+40*boards.indexOf(b),.05,'triangle',.05)}else{const k=b.t*b.t*(3-2*b.t);b.g.rotation.x=(b.up?Math.PI:0)+k*Math.PI;moving=true}}
          if(this.spin<this.want){this.spin=Math.min(this.want,this.spin+dt*7);crank.rotation.z=-this.spin;wheel.rotation.z=this.spin*.5}
          if(this.tell&&!this.queue.length&&!moving){this.tell=false;this.next=wait()*2;
            if(whole()){this.next=60;Object.assign(handle.userData,{title:'All four boards agree',author:`${SITTERS[boards[0].sitter][2][0].toUpperCase()+SITTERS[boards[0].sitter][2].slice(1)}. It will not last.`,action:'LOOK CLOSELY'});sound?.(660,.5,'sine',.05);sound?.(990,.7,'sine',.03);showNotice(`Chance has got one right: ${SITTERS[boards[0].sitter][2]}, all of a piece. Look at the handle again to see the painting.`,8)}
            else showNotice(this.describe(),9)}
          else if(this.again&&!moving)this.pull();
          else if(!this.queue.length&&!moving&&!calm()&&!this.going){this.next-=dt;if(this.next<=0){this.next=wait();if(whole())Object.assign(handle.userData,TURNING);const b=boards[Math.floor(Math.random()*4)];turn(b,deal(b))}}
        }};
    }
    // The leaf swings out, and the reader goes in; coming back, it swings to behind them.
    function tickEntrance(dt){
      if(!front)return;const dx=player.pos.x-ENTRANCE.x,dz=player.pos.z-ENTRANCE.z,far=Math.hypot(dx,dz),seen=far<60;if(front.root.visible!==seen)front.root.visible=seen;if(!seen)return;
      if(far<34&&!front.sheet.map&&!front.asked){front.asked=true;loadTexture?.('assets/pictures/chance-sitters.jpg',map=>{Object.assign(front.sheet,{map,emissiveMap:map,emissiveIntensity:.1,needsUpdate:true});front.sheet.color.set(0xe2dccf);front.sheet.emissive.set(0xffffff)})}
      if(far<13)front.tick(Math.min(dt,.1));
      if(front.going){if(far>6)front.going=false;else{front.door=Math.min(1,front.door+dt/OPEN);if(front.door>=1){front.going=false;enter()}}}
      else if(front.door>0)front.door=Math.max(0,front.door-dt/1.3);
      const k=front.door*front.door*(3-2*front.door);front.leaf.rotation.y=-k*1.75;
    }
    function openDoor(){if(!front||calm()){enter();return}if(front.going)return;front.going=true;playSample?.('doorOpen',.6,.85)}

    function plaque(parent){
      const tex=own(canvasTexture((c,w,h)=>{c.fillStyle='#18110b';c.fillRect(0,0,w,h);c.strokeStyle='#a98653';c.lineWidth=7;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#e0c792';c.textAlign='center';c.font='bold 31px Georgia';c.fillText('NO ORDER GOVERNS',w/2,50);c.fillText('THESE SHELVES',w/2,88)},560,112));
      const p=add(own(new THREE.PlaneGeometry(4.4,.88)),own(new THREE.MeshStandardMaterial({map:tex,roughness:.9})),ROOM.cx-ROOM.w/2+.22,4.62,ROOM.cz,parent);p.rotation.y=Math.PI/2;
    }

    // A bookcase whose open side (local −z, where the books stand) is turned by yaw to face the room.
    function shelf(parent,x,z,yaw,entries){
      const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=yaw;parent.add(g);
      const W=7.1,H=4.7,D=.72;
      for(const y of [.18,1.62,3.06,4.5])box(W,.15,D,MAT.darkWood,0,y,0,g);
      for(const dx of [-W/2,W/2])box(.22,H,D,MAT.darkWood,dx,H/2,0,g);
      box(W,H,.12,MAT.wood2,0,H/2,.31,g);
      entries.slice(0,9).forEach((book,i)=>{
        const row=Math.floor(i/3),col=i%3;
        const bm=add(own(new THREE.BoxGeometry(1.05,1.2,.16)),own(bookMaterial(book)),-2.35+col*2.35,.9+row*1.44,-.46,g);
        bm.rotation.x=(Math.random()-.5)*.05;bm.rotation.z=(Math.random()-.5)*.05;
        bm.userData={type:'book',book,loaded:false,chance:true,home:{position:bm.position.clone(),quaternion:bm.quaternion.clone(),parent:g}};
        interactables.push(bm);ours.push(bm);books.push(bm);
      });
      block(x,z,Math.abs(Math.cos(yaw))*W+Math.abs(Math.sin(yaw))*D,Math.abs(Math.sin(yaw))*W+Math.abs(Math.cos(yaw))*D);
    }

    function buildRoom(){
      if(root)return;root=new THREE.Group();scene.add(root);
      const floor=box(ROOM.w,.35,ROOM.d,MAT.wood,ROOM.cx,-.18,ROOM.cz,root),ceiling=box(ROOM.w,.3,ROOM.d,MAT.darkWood,ROOM.cx,ROOM.h+.15,ROOM.cz,root);
      const walls=[box(ROOM.w,ROOM.h,.4,MAT.stone,ROOM.cx,ROOM.h/2,ROOM.cz-ROOM.d/2,root),box(ROOM.w,ROOM.h,.4,MAT.stone,ROOM.cx,ROOM.h/2,ROOM.cz+ROOM.d/2,root),
        box(.4,ROOM.h,ROOM.d,MAT.stone,ROOM.cx-ROOM.w/2,ROOM.h/2,ROOM.cz,root),box(.4,ROOM.h,ROOM.d,MAT.stone,ROOM.cx+ROOM.w/2,ROOM.h/2,ROOM.cz,root)];
      const rugMat=new THREE.MeshStandardMaterial({color:0x24352f,roughness:1});
      const rug=add(own(new THREE.PlaneGeometry(10,8)),rugMat,ROOM.cx,.015,ROOM.cz,root);rug.rotation.x=-Math.PI/2;
      const lamp=new THREE.PointLight(0xffe2bc,17,26,2);lamp.position.set(ROOM.cx,3.7,ROOM.cz);root.add(lamp);
      plaque(root);
      const shuffled=shuffle(IDS.map(id=>findBook(id)).filter(Boolean));
      shelf(root,ROOM.cx-4.2,ROOM.cz-ROOM.d/2+.7,Math.PI,shuffled.slice(0,9));
      shelf(root,ROOM.cx+4.2,ROOM.cz-ROOM.d/2+.7,Math.PI,shuffled.slice(9,18));
      shelf(root,ROOM.cx-5.1,ROOM.cz+ROOM.d/2-.7,0,shuffled.slice(18,27));
      shelf(root,ROOM.cx+5.1,ROOM.cz+ROOM.d/2-.7,0,shuffled.slice(27,36));
      shelf(root,ROOM.cx+ROOM.w/2-.7,ROOM.cz,Math.PI/2,shuffled.slice(36,45));
      const table=[box(3.4,.2,1.7,MAT.wood,ROOM.cx,.92,ROOM.cz,root)];block(ROOM.cx,ROOM.cz,3.7,2);
      for(const dx of [-1.45,1.45])for(const dz of [-.65,.65])box(.14,.9,.14,MAT.darkWood,ROOM.cx+dx,.45,ROOM.cz+dz,root);
      // The way back: the portrait's lit reverse, in a clear gap between the south bookcases, facing the room.
      const backTex=own(canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h*.42,20,w/2,h*.42,w*.75);g.addColorStop(0,'#f6dca0');g.addColorStop(.55,'#8a6236');g.addColorStop(1,'#2a1a10');c.fillStyle=g;c.fillRect(0,0,w,h);
        c.strokeStyle='#d4b77d';c.lineWidth=16;c.strokeRect(14,14,w-28,h-28);c.fillStyle='#1c120b';c.textAlign='center';c.font='bold 33px Georgia';c.fillText('THE WAY BACK',w/2,h*.82);c.font='italic 23px Georgia';c.fillText('to the ordered library',w/2,h*.89)},320,520));
      box(2.3,3.5,.12,MAT.darkWood,ROOM.cx,1.75,ROOM.cz+ROOM.d/2-.27,root);
      const exit=mark(add(own(new THREE.PlaneGeometry(1.9,3.1)),own(new THREE.MeshStandardMaterial({map:backTex,emissive:0xffffff,emissiveMap:backTex,emissiveIntensity:.55,roughness:.8})),ROOM.cx,1.65,ROOM.cz+ROOM.d/2-.34,root),{type:'chance-exit',title:'The portrait passage',author:'The ordered library waits beyond.',action:'RETURN'});
      exit.rotation.y=Math.PI;
      // The wheel, the dice, the halves, the cards and the coin (late-rooms.js).
      furnishing=furnish?.({root,room:ROOM,own,mark,block,books,walls,floor,ceiling,table,hide:[rug]})||null;
      lastNeeded=time;
    }

    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){if(!contains(x,z))return false;const r=player.radius||.42;if(x-r<ROOM.cx-ROOM.w/2+.45||x+r>ROOM.cx+ROOM.w/2-.45||z-r<ROOM.cz-ROOM.d/2+.45||z+r>ROOM.cz+ROOM.d/2-.45)return false;return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}
    function enter(){buildRoom();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.5,0);playSample?.('doorOpen',.75,.9);showNotice('The Room of Chance. No theme, no sequence, no recommendation: only whatever happened to land beside whatever else. The way back is the lit passage behind you.',9);analytics?.track('Room Explored',{room:'room-of-chance'})}
    function leave(withBook=false){if(front&&!calm())front.door=1;move(ENTRANCE.x+Math.sin(ENTRANCE.yaw)*1.9,ENTRANCE.z+Math.cos(ENTRANCE.yaw)*1.9,ENTRANCE.yaw+Math.PI);playSample?.('doorOpen',.7,1);showNotice(withBook?'You leave the book where chance put it, and the picture swings to behind you.':'The picture swings to behind you.',withBook?5:3)}
    // Standing at the way back (in the gap between the south bookcases): a reader carrying a book can leave from here too.
    function atExit(x=player.pos.x,z=player.pos.z){return !!root&&Math.abs(x-ROOM.cx)<1.6&&z>ROOM.cz+ROOM.d/2-2.6&&contains(x,z)}
    function interact(object){const d=object?.userData;if(d?.type==='chance-door'){openDoor();return true}if(d?.type==='chance-handle'){if(d.action==='LOOK CLOSELY'){front.look()}else front.pull();return true}if(d?.type==='chance-exit'){leave();return true}return false}
    function unload(){
      if(!root)return;furnishing?.finish?.();furnishing=null;root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;
      for(let i=interactables.length-1;i>=0;i--)if(!kept.includes(interactables[i])&&ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();
      ours.length=0;ours.push(...kept);books.length=0;blockers.length=0;
    }
    function update(t,dt=0){time=t;tickEntrance(dt);if(root)furnishing?.update(t,dt);if(contains(player.pos.x,player.pos.z))lastNeeded=t;
      // A book the reader is carrying, or has put down outside, keeps the room until it comes home.
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home?.parent))unload()}
    buildEntrance();
    return {contains,floorAt,allowed,interact,update,enter,activate:buildRoom,unload,leave,atExit,room:ROOM,entrance:ENTRANCE,get front(){return front},get built(){return !!root},zoneAt:(x,z)=>contains(x,z)?'room-of-chance':null};
  };
})();