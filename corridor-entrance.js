// The way into the Long Corridor from the Grand Hall (corridor-entrance.js, 25 December 2026, the owner's wish: there is a
// great deal behind that door, and it was one small olive door with a line of lettering). The leaf is glass now, with the
// corridor itself seen down its whole length (a picture taken from just inside the door, which shifts a little as the
// reader moves, as a view does), and now and then a lantern goes along it and in at a door. Round it stands a cabinet of
// curiosities, a lit niche for every way on from the corridor, set out as the corridor is: its left side on the left,
// its right on the right, the nearest at the bottom, and the branch beyond the arch across the top. Until a room has been
// found its label only hints; then its name is written in. Something the reader has not found yet stirs from time to time.
// Looking at one says what it is and where, and will take the reader to stand before its door. No light: the niches are painted lit.
(function(){
  'use strict';
  // Scrooge's chambers are put away (29 December 2026, the owner's wish): their niche is shut with a small cupboard door.
  // To bring them back, empty this and load scrooge-room.js again (CLAUDE.md says what else).
  const PUT_AWAY='scrooge',SHUT=PUT_AWAY?[{side:'right',slot:0}]:[];
  // key, the journal's places (any one found counts), side and place in the case, the object, its hint, its name, its card.
  const CURIOS=[
    ['food',['food-history'],'left',0,'A copper pan, still warm','SOMETHING IS COOKING','The Gastronomic Athenaeum','Four rooms of food and its history, from a Roman kitchen to a dining table laid for eight after Mrs Beeton. The first door on the left.'],
    ['americas',['quarter-americas'],'left',1,'A birchbark canoe','SNOW, A POND, A RAVEN','The Americas','One hall, and beyond it Walden Pond, a log room under the northern lights, Emily Dickinson and Poe. The second door on the left.'],
    ['dickinson',['dickinson-room'],'left',2,'A basket on a cord','SHE IS AT HOME','Emily Dickinson’s room','Her bedroom in Amherst, with the lamp lit and the little table by the window. The third door on the left, the white one.'],
    ['india',['india-room'],'left',3,'A clay lamp and some marigolds','SOMEONE IS IN THE TREE','The Indian room','Tagore, the epics and a great many tales, in an old haveli. Do look out of the window. The fourth door on the left.'],
    ['cinema',['cinema'],'left',4,'A film camera, turned by hand','NOW SHOWING','The Picture Palace','Silent films from the Lumières’ train to Sherlock Jr., with a pianola playing along. The last door on the left, under the bulbs.'],
    ['scrooge',['scrooge-room'],'right',0,'A cash-box on a chain','DEAD: TO BEGIN WITH','Scrooge’s chambers','A very low fire, a basin of gruel and a bell nobody uses. Keep an eye on the knocker. The first door on the right.'],
    ['boullee',['boullee-library'],'right',1,'A model of a very large room','NEVER BUILT','The library that was never built','The reading room Boullée designed for the King’s Library in 1785, which exists only as drawings. One of them hangs on the right. Step into it.'],
    ['bottles',['montserrat','pitcairn','tristan','st-helena','norfolk','faroe','galapagos','tahiti'],'right',2,'A ship in a bottle','EIGHT SMALL SHIPS','Ships in bottles','A shelf of bottles, and in each a ship bound for an island: Montserrat, Pitcairn, Tristan da Cunha and five more. Look into one, and you are there. Halfway along, on the right.'],
    ['celsus',['celsus-court','celsus-hall'],'right',3,'The top of a marble column','TWELVE THOUSAND SCROLLS','The Library of Celsus','Ephesus at dusk, and the library behind its famous front. The marble doorway on the right.'],
    ['britain',['quarter-britain'],'right',4,'A small harp','FOUR DOORS BEHIND ONE','Britain and Ireland','One hall, and off it the Irish Room, Burns’s cottage, Jane Austen’s drawing room and Waterford. The last door on the right.'],
    ['combat',['combat-room'],'top',0,'A helmet with a narrow view','DUCK','The Fighting School','A fencing master’s hall of about 1480: five lessons, and a quintain that hits back. At the far end, through the arch, then left.'],
    ['wisdom',['house-of-wisdom'],'top',1,'A sphere of brass rings','BAGHDAD, BY LAMPLIGHT','The House of Wisdom','Baghdad about the year 830, where the Greek books were put into Arabic. Straight on to the far end: the carved screen with the light behind it.'],
    ['alchemist',['alchemist-room'],'top',2,'A flask of something gold','PLEASE DO NOT LIGHT','The Alchemist’s Laboratory','A workshop of about 1600, with five things on the go. Nothing has turned to gold so far. At the far end, through the arch, then right.'],
    ['basque',['basque-room'],'top',3,'A chest that is in no hurry','LATER','The Basque Room','A farmhouse kitchen on a winter night, and a chest that will not open the first time it is asked. Through the arch, then right, past the carved screen.'],
    ['dinosaur',['dinosaur'],'top',4,'A skull, with most of its teeth','MIND THE TEETH','The Dinosaur Gallery','The great beasts as the Victorians had them, mistakes and all. Some of the mistakes can be put right. Through the arch, then right, to the last door.']
  ].filter(([key])=>key!=='scrooge'||PUT_AWAY!=='scrooge').map(([key,places,side,slot,title,hint,name,text])=>({key,places,side,slot,title,hint,name,text}));
  const NUMBERS=['NONE','ONE','TWO','THREE','FOUR','FIVE','SIX','SEVEN','EIGHT','NINE','TEN','ELEVEN','TWELVE','THIRTEEN','FOURTEEN','FIFTEEN','SIXTEEN','SEVENTEEN','EIGHTEEN','NINETEEN','TWENTY'];
  // The case, in metres from the middle of the doorway: x to the reader's right, y up, z out from the wall.
  const CASE={half:2.05,inner:1.2,front:.34,side:{y:.5,pitch:.585,w:.7,h:.49},top:{y:3.5,pitch:.8,w:.72,h:.5},board:{y:4.47,w:3.7,h:.62}},GLASS={w:1.56,h:2.5,y:1.72};
  const cell=c=>c.side==='top'?{x:(c.slot-2)*CASE.top.pitch,y:CASE.top.y,w:CASE.top.w,h:CASE.top.h}:{x:(c.side==='left'?-1:1)*(CASE.half+CASE.inner)/2,y:CASE.side.y+c.slot*CASE.side.pitch,w:CASE.side.w,h:CASE.side.h};

  function createCorridorEntrance({THREE,group,kit=null,data,mark,MAT,canvasTexture,known=()=>false,player,door,loadTexture=null,reducedMotion=()=>false,drawAfterPortal=null}){
    const V=(x,y,z)=>new THREE.Vector3(x,y,z),SUN=V(-.3,.72,.62).normalize();
    // Gathers pieces into one geometry, each in its own colour, shaded as if by a small lamp over the niche.
    function paint(parts){
      let n=0,k=0;for(const p of parts){n+=p.g.attributes.position.count;k+=p.g.index?p.g.index.count:p.g.attributes.position.count}
      const pos=new Float32Array(n*3),col=new Float32Array(n*3),index=new Uint32Array(k),m=new THREE.Matrix4(),nm=new THREE.Matrix3(),q=new THREE.Quaternion(),v=V(0,0,0),c=new THREE.Color();let vo=0,io=0;
      for(const {g,c:hex,p=[0,0,0],r=[0,0,0],s=1,lit=0} of parts){
        m.compose(V(...p),q.setFromEuler(new THREE.Euler(...r)),Array.isArray(s)?V(...s):V(s,s,s));nm.getNormalMatrix(m);const a=g.attributes,count=a.position.count;
        for(let i=0;i<count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m);pos.set([v.x,v.y,v.z],(vo+i)*3);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();const d=v.dot(SUN),shade=lit||.24+.8*Math.max(0,d)+.12*Math.max(0,-d);c.set(hex);col.set([c.r*shade,c.g*shade,c.b*shade],(vo+i)*3)}
        for(let i=0,e=g.index?g.index.count:count;i<e;i++)index[io++]=(g.index?g.index.getX(i):i)+vo;vo+=count;g.dispose()}
      const out=new THREE.BufferGeometry();out.setAttribute('position',new THREE.BufferAttribute(pos,3));out.setAttribute('color',new THREE.BufferAttribute(col,3));out.setIndex(new THREE.BufferAttribute(index,1));out.computeBoundingSphere();return out;
    }
    const B=(w,h,d)=>new THREE.BoxGeometry(w,h,d),C=(a,b,h,n=16,open=false)=>new THREE.CylinderGeometry(a,b,h,n,1,open),S=(r,a=14,b=10)=>new THREE.SphereGeometry(r,a,b),T=(r,t,n=24,arc=Math.PI*2)=>new THREE.TorusGeometry(r,t,8,n,arc);
    const L=(pts,n=20)=>new THREE.LatheGeometry(pts.map(([x,y])=>new THREE.Vector2(x,y)),n);
    const X=(pts,depth)=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));s.closePath();return new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:true,bevelSize:.006,bevelThickness:.006,bevelSegments:1}).translate(0,0,-depth/2)};
    const H=Math.PI/2,copper=0xa05a32,brass=0xc09a4a,wood=0x7a5230,dark=0x3a2616,iron=0x5a5e60,ivory=0xb9ac8c,marble=0xa8a192;
    // The curiosities. Each stands on the floor of its niche, at most .6 wide and .45 high; `part` is a piece that moves by itself.
    const MAKE={
      food:()=>({parts:[{g:L([[.0,.02],[.135,.02],[.15,.05],[.15,.17],[.16,.175]],26),c:copper,p:[-.06,0,0]},{g:C(.145,.145,.01,26),c:0x6a3a1c,p:[-.06,.135,0]},{g:B(.24,.022,.034),c:iron,p:[.2,.155,0],r:[0,0,.12]},{g:S(.034),c:0x8a3a20,p:[-.1,.145,.05]},{g:S(.04),c:0xd0a050,p:[-.03,.145,.03]},{g:S(.03),c:0x6a7a3a,p:[-.06,.145,-.05]}],
        part:{at:[-.06,.18,0],parts:[{g:L([[0,.045],[.1,.03],[.155,0]],26),c:copper},{g:S(.022),c:brass,p:[0,.06,0]}]}}),
      americas:()=>{const g=S(.1,24,12),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);p.setY(i,y>0?-.012:y);p.setY(i,p.getY(i)+Math.pow(Math.abs(x)/.1,3)*.05)}g.computeVertexNormals();
        return {parts:[{g,c:0xc79a62,p:[0,.16,0],s:[2.7,1.25,1]},{g:B(.012,.012,.17),c:dark,p:[-.1,.155,0]},{g:B(.012,.012,.17),c:dark,p:[.1,.155,0]},{g:B(.05,.06,.12),c:dark,p:[-.14,.03,0]},{g:B(.05,.06,.12),c:dark,p:[.14,.03,0]},{g:C(.009,.009,.4,8),c:wood,p:[.1,.22,-.07],r:[0,0,-.95]},{g:B(.05,.13,.01),c:wood,p:[-.09,.355,-.07],r:[0,0,.62]}]}},
      dickinson:()=>({parts:[{g:L([[.02,0],[.13,0],[.165,.07],[.175,.14],[.16,.14],[.02,.1]],22),c:0xa27a46},{g:T(.172,.011,26),c:0x7c5a30,p:[0,.14,0],r:[H,0,0]},{g:T(.15,.01,26),c:0x7c5a30,p:[0,.05,0],r:[H,0,0]},{g:T(.155,.011,20,Math.PI),c:0x7c5a30,p:[0,.14,0]},{g:C(.004,.004,.2,6),c:ivory,p:[0,.39,0]},...[[-.07,.02],[.02,-.03],[.08,.03],[0,.06]].map(([x,z],i)=>({g:B(.085,.03,.06),c:i%2?0x9a5a2a:0x86491f,p:[x,.145+i*.008,z],r:[0,i,.12]}))]}),
      india:()=>({parts:[{g:L([[0,.02],[.06,.02],[.14,.075],[.15,.1],[.12,.09],[0,.07]],22),c:0xa8552e,p:[0,0,.02]},...Array.from({length:17},(_,i)=>{const a=-.35+i/16*(Math.PI+.7);return {g:S(.033,8,6),c:i%3?0xe09a24:0xc4641c,p:[Math.cos(a)*.24,.05+Math.sin(a)*.0+(i%2)*.012,-.02+Math.sin(a)*.09-.05]}})],
        part:{at:[0,.1,.02],parts:[{g:L([[0,0],[.022,.03],[.016,.07],[0,.12]],10),c:0xffd070,lit:1.5}]}}),
      cinema:()=>({parts:[{g:B(.19,.15,.12),c:wood,p:[.02,.25,0]},{g:B(.2,.016,.13),c:brass,p:[.02,.18,0]},{g:C(.032,.04,.09,14),c:brass,p:[-.115,.25,0],r:[0,0,H]},{g:C(.05,.05,.014,14),c:dark,p:[-.165,.25,0],r:[0,0,H]},...[-1,0,1].map(i=>({g:C(.009,.012,.2,8),c:dark,p:[.02+i*.08,.085,i?-.03:.06],r:[i?.18:-.3,0,i*.42]}))],
        part:{at:[.02,.37,.05],spin:true,parts:[{g:T(.065,.012,20),c:iron},{g:C(.02,.02,.02,10),c:brass,r:[H,0,0]},...[0,1,2].map(i=>({g:B(.125,.014,.01),c:iron,r:[0,0,i*Math.PI/3]}))]}}),
      scrooge:()=>({parts:[{g:B(.27,.12,.17),c:iron,p:[-.05,.06,0]},{g:C(.085,.085,.27,16,false),c:0x53595b,p:[-.05,.12,0],r:[0,0,H]},...[-.14,.04].map(x=>({g:B(.024,.17,.182),c:0x34383a,p:[x,.09,0]})),{g:B(.045,.055,.02),c:brass,p:[-.05,.1,.095]},...Array.from({length:11},(_,i)=>({g:T(.026,.0075,12),c:0x7d8284,p:[.1+(i%6)*.034,.03+Math.floor(i/6)*.03,.06-Math.floor(i/6)*.05+Math.sin(i*1.4)*.02],r:[i%2?H:.3,i*.5,0]}))]}),
      boullee:()=>({parts:[{g:B(.5,.03,.26),c:marble,p:[0,.015,0]},...[0,1,2].flatMap(i=>[-1,1].map(s=>({g:B(.07,.035*(i+1),.24),c:i%2?0x8a6a44:marble,p:[s*(.09+i*.06),.03+.0175*(i+1),0]}))),...[-1,1].flatMap(s=>[-.09,-.03,.03,.09].map(z=>({g:C(.009,.011,.12,8),c:0xb8b09f,p:[s*.215,.195,z]}))),...[-1,1].map(s=>({g:B(.05,.02,.26),c:marble,p:[s*.215,.265,0]})),{g:new THREE.CylinderGeometry(.215,.215,.24,24,1,true,-H,Math.PI).rotateX(H),c:0x9c9484,p:[0,.27,0]},{g:T(.215,.012,24,Math.PI),c:0xb8b09f,p:[0,.27,.12]},{g:T(.215,.012,24,Math.PI),c:0xb8b09f,p:[0,.27,0]},{g:C(.005,.007,.026,6),c:dark,p:[0,.045,.09]},{g:S(.005,6,5),c:0xc08a60,p:[0,.062,.09]}]}),
      bottles:()=>({parts:[...[-.14,.12].map(x=>({g:B(.03,.07,.17),c:dark,p:[x,.035,0]})),{g:C(.026,.03,.03,12),c:0x8a6238,p:[.275,.15,0],r:[0,0,H]},{g:B(.3,.012,.1),c:0x3f6a72,p:[-.03,.105,0]},{g:X([[-.09,0],[.08,0],[.105,.035],[-.105,.035]],.03),c:dark,p:[-.03,.112,0]},...[-.06,0,.055].flatMap((x,i)=>[{g:C(.003,.003,.12,5),c:dark,p:[x-.03,.2,0]},{g:B(.05,.045,.004),c:ivory,p:[x-.03,.18,.006]},{g:B(.038,.035,.004),c:ivory,p:[x-.03,.228,.006]}])],
        glass:[L([[0,-.21],[.085,-.2],[.105,-.16],[.105,.11],[.085,.16],[.03,.2],[.03,.27]],22).rotateZ(-H).translate(0,.15,0)]}),
      celsus:()=>({parts:[{g:C(.095,.105,.2,20),c:marble,p:[0,.1,0]},...Array.from({length:10},(_,i)=>{const a=i/10*Math.PI*2;return {g:C(.013,.014,.2,6),c:0xbdb5a4,p:[Math.cos(a)*.1,.1,Math.sin(a)*.1]}}),{g:L([[.1,.2],[.115,.24],[.12,.3],[.16,.35],[0,.35]],20),c:marble},...Array.from({length:8},(_,i)=>{const a=i/8*Math.PI*2+.2;return {g:S(.04,8,6),c:0xb4ac9b,p:[Math.cos(a)*.13,.275+(i%2)*.035,Math.sin(a)*.13],s:[.7,1.2,.7]}}),{g:B(.33,.035,.3),c:0xb4ac9b,p:[0,.37,0]},...[-1,1].map(s=>({g:T(.032,.012,14),c:0xb4ac9b,p:[s*.14,.335,.13]}))]}),
      britain:()=>({parts:[{g:X([[-.13,0],[.06,0],[.07,.03],[-.12,.05]],.07),c:wood},{g:X([[-.13,.02],[-.09,.02],[-.12,.4],[-.16,.4]],.05),c:0x8a5f34},{g:X([[-.16,.4],[-.1,.36],[-.02,.36],[.08,.4],[.13,.36],[.1,.42],[.02,.42],[-.08,.4],[-.15,.43]],.04),c:0x9a6c3c},{g:X([[.02,.02],[.06,.02],[.135,.37],[.1,.385]],.055),c:0x8a5f34},...Array.from({length:9},(_,i)=>({g:C(.0025,.0025,.31-i*.012,4),c:0xe8cf86,p:[-.095+i*.02,.21+i*.004,0]})),{g:S(.018),c:brass,p:[-.15,.43,0]}]}),
      combat:()=>({parts:[{g:L([[.1,0],[.125,.03],[.13,.2],[.125,.3],[.1,.36],[.04,.385],[0,.39]],24),c:0x8a9094},{g:B(.17,.014,.02),c:0x0c0c0c,p:[0,.235,.119],lit:1},{g:B(.022,.34,.018),c:brass,p:[0,.18,.128]},{g:B(.2,.022,.018),c:brass,p:[0,.262,.12]},...[-1,1].flatMap(s=>[0,1,2].map(i=>({g:C(.007,.007,.01,8),c:0x0c0c0c,p:[s*.05,.17-i*.035,.122],r:[H,0,0],lit:1}))),{g:T(.127,.009,24),c:brass,p:[0,.03,0],r:[H,0,0]}]}),
      wisdom:()=>({parts:[{g:L([[0,0],[.09,0],[.085,.025],[.02,.04],[.016,.09],[0,.09]],18),c:brass},{g:T(.15,.008,34),c:brass,p:[0,.24,0]},{g:T(.15,.008,34),c:0xa88238,p:[0,.24,0],r:[0,H,0]}],
        part:{at:[0,.24,0],spin:true,parts:[{g:T(.135,.012,34),c:0xd8b260,r:[H-.4,0,0]},{g:T(.11,.006,30),c:brass,r:[.5,.6,0]},{g:S(.036),c:0x3f6a8a},{g:C(.004,.004,.29,6),c:iron,r:[0,0,.4]}]}}),
      alchemist:()=>({parts:[{g:T(.1,.009,24),c:iron,p:[0,.13,0],r:[H,0,0]},...[0,1,2].map(i=>{const a=i*2.094+.5;return {g:C(.007,.007,.15,6),c:iron,p:[Math.cos(a)*.108,.065,Math.sin(a)*.108],r:[Math.sin(a)*.18,0,-Math.cos(a)*.18]}}),{g:S(.098,20,12),c:0xd8a02c,p:[0,.18,0],s:[1,.72,1]},{g:C(.03,.036,.05,12),c:0x4a3218,p:[0,.025,0]}],
        glass:[L([[0,-.115],[.08,-.085],[.115,-.01],[.085,.07],[.03,.11],[.026,.2],[.036,.21]],22).translate(0,.195,0)]}),
      basque:()=>({parts:[{g:B(.4,.18,.2),c:0x6a4526,p:[0,.11,0]},...[-.17,.17].map(x=>({g:B(.045,.21,.215),c:0x54351c,p:[x,.105,0]})),...[-.075,.075].flatMap(x=>[{g:T(.05,.007,20),c:0x9a7040,p:[x,.115,.102]},...[0,1,2,3].map(i=>({g:S(.017,8,6),c:0x9a7040,p:[x+Math.cos(i*H+.5)*.024,.115+Math.sin(i*H+.5)*.024,.102],s:[1,1,.4]}))]),{g:B(.37,.004,.17),c:0xffcf80,p:[0,.203,0],lit:1.2}],
        part:{at:[0,.205,-.1],lid:true,parts:[{g:B(.43,.035,.225),c:0x7a5230,p:[0,.018,.1125]},{g:B(.04,.05,.012),c:iron,p:[0,0,.226]}]}}),
      dinosaur:()=>({parts:[{g:X([[-.22,.15],[-.2,.2],[-.08,.25],[.02,.31],[.13,.31],[.2,.25],[.2,.14],[.12,.12],[.06,.155],[-.05,.145]],.1),c:0xc8b48a},{g:C(.036,.036,.125,16),c:0x2a2014,p:[.05,.245,0],r:[H,0,0]},{g:C(.024,.024,.125,14),c:0x2a2014,p:[-.07,.2,0],r:[H,0,0]},{g:C(.03,.03,.125,14),c:0x2a2014,p:[.14,.235,0],r:[H,0,0]},...Array.from({length:14},(_,i)=>({g:new THREE.ConeGeometry(.01,.042,6),c:ivory,p:[-.2+(i%7)*.034,.132-(i%7?0:-.004),i<7?.045:-.045],r:[Math.PI,0,0]})),{g:B(.03,.1,.03),c:iron,p:[.12,.05,0]},{g:B(.2,.02,.14),c:dark,p:[.1,.01,0]}],
        part:{at:[.16,.13,0],jaw:true,parts:[{g:X([[0,.0],[.02,-.03],[-.12,-.055],[-.34,-.05],[-.36,-.025],[-.12,-.02]],.085),c:0xbca67c},...Array.from({length:12},(_,i)=>({g:new THREE.ConeGeometry(.008,.034,6),c:ivory,p:[-.335+(i%6)*.036,-.012,i<6?.038:-.038]}))]}})
    };
    const lit=new THREE.MeshBasicMaterial({vertexColors:true}),glassy=new THREE.MeshBasicMaterial({color:0xbfd8d4,transparent:true,opacity:.2,depthWrite:false,side:THREE.DoubleSide}),clear=new THREE.MeshBasicMaterial({visible:false})/* picked, never drawn */;
    const add=(g,m,x,y,z,parent=group)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);parent.add(o);return o};

    // ---------- the case: oak, with brass round each niche, and the niches' backs painted lit ----------
    const {half,inner,front}=CASE,woodwork=MAT.darkWood,mid=(half+inner)/2,wide=half-inner,box=(w,h,d,x,y,z,m=woodwork)=>add(B(w,h,d),m,x,y,z);
    for(const s of [-1,1]){
      box(wide+.06,.44,front+.05,s*mid,.22,(front+.05)/2);// the plinth
      for(const e of [-1,1])box((wide-CASE.side.w)/2,2.98,front,s*mid+e*(wide/2-(wide-CASE.side.w)/4),1.93,front/2);
      for(let i=0;i<=5;i++)box(CASE.side.w,.095,front-.01,s*mid,CASE.side.y-.0475+i*CASE.side.pitch,(front-.01)/2)}
    box(half*2,.1,front,0,CASE.top.y-.05,front/2);box(inner*2,.24,.24,0,3.29,.12);
    for(let i=0;i<=5;i++)box(CASE.top.pitch-CASE.top.w,CASE.top.h,front,(i-2.5)*CASE.top.pitch,CASE.top.y+CASE.top.h/2,front/2);
    for(const s of [-1,1])box(half-2.5*CASE.top.pitch,CASE.top.h,front,s*(half+2.5*CASE.top.pitch)/2,CASE.top.y+CASE.top.h/2,front/2);
    box(half*2+.1,.1,front+.06,0,CASE.top.y+CASE.top.h+.05,(front+.06)/2);box(CASE.board.w+.16,CASE.board.h+.12,.12,0,CASE.board.y,.1);box(CASE.board.w+.34,.09,.26,0,CASE.board.y+CASE.board.h/2+.1,.13);
    const rims=[],backs=[];
    for(const c of CURIOS){const {x,y,w,h}=cell(c),z=front+.004;
      for(const [rw,rh,dx,dy] of [[w,.014,0,.007],[w,.014,0,h-.007],[.014,h,-w/2+.007,h/2],[.014,h,w/2-.007,h/2]])rims.push({g:B(rw,rh,.016),c:0xb08a44,p:[x+dx,y+dy,z],lit:.62});
      backs.push([x,y,w,h])}
    for(const c of SHUT){const {x,y,w,h}=cell(c);box(w,h,front-.03,x,y+h/2,(front-.03)/2);box(w-.12,h-.12,.02,x,y+h/2,front-.022);
      for(const [rw,rh,dx,dy] of [[w-.12,.01,0,.06],[w-.12,.01,0,h-.06],[.01,h-.12,-w/2+.06,h/2],[.01,h-.12,w/2-.06,h/2]])rims.push({g:B(rw,rh,.008),c:0x8a6a34,p:[x+dx,y+dy,front-.012],lit:.5});
      rims.push({g:S(.017),c:brass,p:[x-w/2+.1,y+h/2,front+.004],lit:.6})}
    add(paint(rims),lit,0,0,0);
    // Deep green baize behind each, brightest under the lamp that is not there.
    const baize=canvasTexture((c,w,h)=>{c.fillStyle='#14221c';c.fillRect(0,0,w,h);const g=c.createRadialGradient(w/2,h*.06,2,w/2,h*.2,w*.72);g.addColorStop(0,'rgba(255,214,150,.95)');g.addColorStop(.3,'rgba(206,150,82,.5)');g.addColorStop(1,'rgba(30,40,30,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},128,96);
    {const pos=[],uv=[],index=[];backs.forEach(([x,y,w,h],i)=>{pos.push(x-w/2,y,.03,x+w/2,y,.03,x-w/2,y+h,.03,x+w/2,y+h,.03);uv.push(0,0,1,0,0,1,1,1);index.push(i*4,i*4+1,i*4+2,i*4+1,i*4+3,i*4+2)});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(index);add(g,new THREE.MeshBasicMaterial({map:baize}),0,0,0)}

    // ---------- the board and the labels, one drawing, done again when a room is found ----------
    const isFound=c=>c.places.some(p=>known(p)),W=1024,BH=172,LW=W/3,LH=68,IH=BH+LH*5;
    const signature=()=>CURIOS.map(c=>isFound(c)?1:0).join('');
    function draw(c){
      const n=CURIOS.filter(isFound).length,fit=(t,size,style,max)=>{do{c.font=`${style} ${size}px Georgia`;size--}while(c.measureText(t).width>max&&size>9)};
      const g=c.createLinearGradient(0,0,0,BH);g.addColorStop(0,'#17302c');g.addColorStop(1,'#0e1f1d');c.fillStyle=g;c.fillRect(0,0,W,BH);c.strokeStyle='#c9a24f';c.lineWidth=5;c.strokeRect(9,9,W-18,BH-18);c.lineWidth=1.5;c.strokeRect(18,18,W-36,BH-36);
      const gold=c.createLinearGradient(0,30,0,110);gold.addColorStop(0,'#f7df9a');gold.addColorStop(.5,'#d3a547');gold.addColorStop(1,'#f0cf7a');
      c.textAlign='center';c.textBaseline='middle';c.fillStyle=gold;fit('THE LONG CORRIDOR',82,'bold',W*.86);c.fillText('THE LONG CORRIDOR',W/2,72);
      const line=`${NUMBERS[CURIOS.length][0]+NUMBERS[CURIOS.length].slice(1).toLowerCase()} ways on · ${n===CURIOS.length?'and you have found them all':n?n+' found so far':'none of them found yet'}`;c.fillStyle='#e9cd90';fit(line,34,'italic',W*.8);c.fillText(line,W/2,130);
      CURIOS.forEach((q,i)=>{const x=(i%3)*LW,y=BH+Math.floor(i/3)*LH,f=isFound(q);c.fillStyle='#a3926c';c.fillRect(x,y,LW,LH);c.strokeStyle='#7a5a26';c.lineWidth=3;c.strokeRect(x+4,y+4,LW-8,LH-8);c.fillStyle=f?'#4a1408':'#140b04';const t=f?q.name:q.hint;fit(t,f?36:33,f?'italic bold':'bold',LW-22);c.fillText(t,x+LW/2,y+LH/2+2)});
    }
    let sig=signature();const signs=canvasTexture(c=>draw(c),W,IH),signMat=new THREE.MeshStandardMaterial({map:signs,emissive:0xffffff,emissiveMap:signs,emissiveIntensity:.34,roughness:.85});
    const sheet=(w,h,x0,y0,x1,y1)=>{const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,(x0+uv.getX(i)*(x1-x0))/W,1-(y1-uv.getY(i)*(y1-y0))/IH);return g};
    mark(add(sheet(CASE.board.w,CASE.board.h,0,0,W,BH),signMat,0,CASE.board.y,.166),data);
    function redraw(){const now=signature();if(now===sig)return;sig=now;const ctx=signs.image?.getContext?.('2d');if(!ctx)return;draw(ctx);signs.needsUpdate=true}

    // ---------- the curiosities in their niches ----------
    const items=CURIOS.map((c,i)=>{
      const {x,y,w,h}=cell(c),made=MAKE[c.key](),g=new THREE.Group();g.position.set(x,y+.004,.19);g.name='curio-'+c.key;group.add(g);
      const body=add(paint(made.parts),lit,0,0,0,g);body.userData.curio=c.key;let part=null;
      if(made.part){part=add(paint(made.part.parts),lit,...made.part.at,g);part.userData.curio=c.key;Object.assign(part.userData,{spin:!!made.part.spin,lid:!!made.part.lid,jaw:!!made.part.jaw})}
      for(const geo of made.glass||[]){const s=add(geo,glassy,0,0,0,g);s.renderOrder=3;s.userData.curio=c.key}
      const label=add(sheet(.5,.0996,(i%3)*LW,BH+Math.floor(i/3)*LH,(i%3+1)*LW,BH+Math.floor(i/3+1)*LH),signMat,x,y-.05,front+.012);
      const info={type:'corridor-curio',curio:c.key,title:c.title,author:c.hint[0]+c.hint.slice(1).toLowerCase()+'.',action:'LOOK'};
      const pick=add(B(w,h+.1,.1),clear,x,y+h/2-.05,front-.02);mark(pick,info);
      return {c,group:g,body,part,label,pick,info};
    });
    function name(){for(const o of items)o.info.author=isFound(o.c)?o.c.name+'. You have been there.':o.c.hint[0]+o.c.hint.slice(1).toLowerCase()+'.'}
    name();

    // ---------- the leaf: glass, and the corridor beyond it ----------
    const leaf=kit?.leaf||group,view=new THREE.MeshBasicMaterial({color:0x5a3c20}),pane=add(new THREE.PlaneGeometry(GLASS.w,GLASS.h),view,0,GLASS.y,.057,leaf);mark(pane,data);
    const bars=[];for(const s of [-1,1]){bars.push({g:B(.03,GLASS.h+.06,.03),c:brass,p:[s*(GLASS.w/2+.015),GLASS.y,.062],lit:.6});bars.push({g:B(GLASS.w+.06,.03,.03),c:brass,p:[0,GLASS.y+s*(GLASS.h/2+.015),.062],lit:.6})}add(paint(bars),lit,0,0,0,leaf);
    const sparkTex=canvasTexture((c,w,h)=>{const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);g.addColorStop(0,'rgba(255,240,200,1)');g.addColorStop(.18,'rgba(255,196,110,.8)');g.addColorStop(1,'rgba(255,150,60,0)');c.fillStyle=g;c.fillRect(0,0,w,h)},64,64);
    const spark=add(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:sparkTex,transparent:true,opacity:0,depthWrite:false,blending:THREE.AdditiveBlending}),0,1.4,.06,leaf);spark.visible=false;
    const PICTURE='assets/pictures/long-corridor-glimpse.jpg',ZOOM=.9;let map=null,asked=false;
    function fetchView(){if(asked||!loadTexture)return;asked=true;loadTexture(PICTURE,t=>{map=t;t.colorSpace=THREE.SRGBColorSpace;t.repeat.set(ZOOM,ZOOM+.06);t.offset.set((1-ZOOM)/2,.03);view.map=t;view.color.set(0x9c917f);view.needsUpdate=true;
      if(kit?.portal?.view){kit.portal.view.material=kit.portal.view.material.clone();kit.portal.view.material.map=t}})}
    if(kit)drawAfterPortal?.(leaf);

    // ---------- small stirrings ----------
    // A lantern goes from the far end to one of the doors (in the picture's own terms: across, up, and how large).
    const WALKS=[[[.01,.965,.02],[-.15,.965,.04]],[[.02,.965,.02],[.18,.96,.04]],[[0,.965,.02],[-.21,.95,.05]]];
    let nextStir=3,stir=null,nextWalk=9,walk=null,checked=-1e9;
    const rest=o=>{o.group.rotation.set(0,0,0);if(o.part&&!o.part.userData.spin)o.part.rotation.set(0,0,0);if(o.part?.userData.home!=null)o.part.position.y=o.part.userData.home};
    function pose(o,k){// k runs 0 to 1 through a stirring
      const e=Math.sin(k*Math.PI),p=o.part;if(p?.userData.lid)p.rotation.x=-.3*e;else if(p?.userData.jaw)p.rotation.z=.2*e*Math.abs(Math.sin(k*9));else if(p?.userData.spin)p.rotation[o.c.key==='wisdom'?'y':'z']+=.05*e;else if(p&&o.c.key==='food'){p.userData.home??=p.position.y;p.position.y=p.userData.home+.022*e*Math.abs(Math.sin(k*22));p.rotation.z=.07*e*Math.sin(k*30)}
      else if(!p)o.group.rotation.z=.05*e*Math.sin(k*16)}
    function update(t,dt=.016){
      const near=Math.hypot(player.pos.x-door.x,player.pos.z-door.z);if(near<26)fetchView();
      if(near<30&&t-checked>2){checked=t;redraw();name()}
      if(near>20){if(stir){rest(stir.o);stir=null}if(walk){walk=null;spark.visible=false}return}
      const calm=reducedMotion();
      if(map&&!calm){const across=(player.pos.z-door.z)/Math.max(2.5,Math.abs(player.pos.x-door.x)+2);map.offset.x=(1-ZOOM)/2-Math.max(-1,Math.min(1,across))*(1-ZOOM)/2}
      const flame=items.find(o=>o.c.key==='india').part;if(!calm)flame.scale.set(1,1+.12*Math.sin(t*9)+.06*Math.sin(t*23),1);
      if(calm)return;
      if(stir){stir.k+=dt/1.8;if(stir.k>=1){rest(stir.o);stir=null;nextStir=t+4+Math.random()*5}else pose(stir.o,stir.k)}
      else if(t>nextStir){const waiting=items.filter(o=>!isFound(o.c)&&o.c.key!=='india'),from=waiting.length?waiting:items.filter(o=>o.c.key!=='india');stir={o:from[Math.floor(Math.random()*from.length)],k:0}}
      if(walk){walk.k+=dt/6;if(walk.k>=1){walk=null;spark.visible=false;nextWalk=t+18+Math.random()*25}
        else{const [a,b]=walk.path,k=walk.k*walk.k*(3-2*walk.k),s=a[2]+(b[2]-a[2])*k;spark.visible=true;spark.position.set((a[0]+(b[0]-a[0])*k)*GLASS.w,GLASS.y+((a[1]+(b[1]-a[1])*k)-1)*GLASS.h-.02+Math.abs(Math.sin(t*5))*.006,.06);spark.scale.set(s*2.4,s*2.4,1);spark.material.opacity=Math.min(1,walk.k*6,(1-walk.k)*6)}}
      else if(map&&t>nextWalk)walk={k:0,path:WALKS[Math.floor(Math.random()*WALKS.length)]};
    }
    return {CURIOS,items,update,redraw,card:key=>CURIOS.find(c=>c.key===key),found:()=>CURIOS.filter(isFound).map(c=>c.key),stirNow(key){if(stir)rest(stir.o);stir={o:items.find(o=>o.c.key===key),k:0}},walkNow(){walk={k:0,path:WALKS[0]}},get view(){return map}};
  }
  window.createCorridorEntrance=Object.assign(createCorridorEntrance,{CURIOS,CASE,GLASS,cell});
})();
