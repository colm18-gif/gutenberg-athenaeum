// The Fighting School (25 December 2026, the owner's wish: a room about medieval combat): the hall of a fencing master in a
// German town about 1480, off the Long Corridor's north branch (the second bay of its south wall, on the left past the
// arch; long-corridor.js hands over `combatDoor`). On the stand lies Johannes Lecküchner's Art of the Messer, the
// Heidelberg manuscript of 1478 (messer-book.js, handed over as `book`). There are five lessons (`LESSONS`), and a pennon
// comes down from the beam for each: two wooden lay figures who show Lecküchner's four guards and a parry, a harness to be
// put on in the old order, a balance that says what a sword weighs, a quintain that hits back, and a bow at the window.
// Along the north wall stand helmets to look out of. When all five lessons are done the cloth comes off the last of them,
// which is a barber's basin, and Tirant lo Blanc is under it, found for good (`athenaeum-combat-lessons`; `?tirant`).
// The shell, door and shelves are here (createCombatRoom); the furnishings are built with late-rooms.js's workshop.
// Built when the reader comes near its door or goes in, freed 25 s after they leave. Two lights. Every quotation is
// checked against its book by combat-room.test.cjs.
(function(){
  'use strict';
  const PERIOD=window.ATHENAEUM_PERIOD||{colour:c=>c,print:d=>d,paint:(T,k,o)=>o};
  const QUOTES={
    harness:[41676,'escaped easily by swimming the river to safety in full armour'],
    weigh:[61751,'The history of the Sword is the history of humanity.'],
    quintain:[46342,'buffeted the tilter who was not expeditious enough to get out of its way'],
    bow:[61710,'shot their arrows with such force and quickness, that it seemed as if it snowed'],
    basin:[996,'it looks exactly like a regular barber’s basin']
  };
  const SOURCE={41676:'Armour & Weapons, Charles ffoulkes',61751:'The Book of the Sword, Richard F. Burton',46342:'Ancient Armour and Weapons in Europe, John Hewitt',61710:'The Boy’s Froissart, Jean Froissart and Sidney Lanier',996:'Don Quixote, Miguel de Cervantes'};
  // % is the quotation.
  const CARDS={
    harness:['Fifty pounds or so, well spread','People did not have to be lifted on to their horses with a crane. The Earl of Oxford, in a hurry to leave the battle of Radcot Bridge, “%”. It is hot, though, and it takes two people to put on, and one of them is not coming.'],
    weigh:['What a sword weighs','Two to four pounds, nearly always. A sword that weighed twenty would be very easy to run away from. “%,” says Burton, by way of a beginning, and he had fought with most of them.'],
    quintain:['The quintain','A bag of sand was hung on the far end, which “%”. It was a popular entertainment, and not chiefly for the person on the horse.'],
    bow:['Crécy, 26 August 1346','A shower of rain, and then the sun came out in the wrong people’s eyes. The English archers took one step forward and “%”. It takes years to make an archer, and the king had it proclaimed that everybody was to practise on feast-days, and leave off football.'],
    basin:['The golden helmet of Mambrino','It is raining, and a barber on a donkey has put his basin on his head to save his hat. Don Quixote sees a knight. “I am laughing,” says Sancho, “to think of the great head the pagan must have had who owned this helmet, for %.” The book under it is one that Don Quixote owned himself. When his library is burnt the priest saves it, because in this one the knights eat and sleep, and die in their beds.']
  };
  const LESSONS=['guards','harness','weigh','quintain','bow'];
  // The library's own books that stand among the new ones.
  const OWN={arms:[],sword:[],chronicles:[36462],tales:[82,903,2845,965]};
  const GROUPS=[
    {key:'arms',name:'ARMS AND ARMOUR',sub:'What was worn, and who made it',wall:'west',along:-4},
    {key:'sword',name:'HOW IT IS DONE',sub:'Sword, staff and bow',wall:'west',along:4.1},
    {key:'chronicles',name:'WHAT HAPPENED',sub:'As told by people who asked',wall:'east',along:4.1},
    {key:'tales',name:'WHAT WAS MADE OF IT',sub:'Rather a lot',wall:'east',along:-3.9}
  ];
  const TAU=Math.PI*2;

  // ---------- the lay figures ----------
  // A pose, looking along +x with the right hand to +z: feet, the two hands, and the way the blade points.
  const FEET={fl:[.34,.05,-.14],fr:[-.36,.05,.17]};
  const POSES={
    rest:{...FEET,hr:[.02,.86,.34],hl:[.02,.86,-.34],blade:[.35,-.94,0]},
    luginsland:{...FEET,hr:[-.12,1.6,.34],hl:[-.2,1.02,-.2],blade:[-.35,.93,.05]},
    pastei:{fl:[-.34,.05,-.17],fr:[.34,.05,.14],hr:[.36,.96,.16],hl:[-.2,1.02,-.2],blade:[.62,-.78,0]},
    stier:{...FEET,hr:[.02,1.6,.38],hl:[-.18,1.02,-.2],blade:[.98,-.12,-.12]},
    eber:{...FEET,hr:[-.1,.98,.34],hl:[-.18,1.06,-.2],blade:[.84,.54,-.06]},
    cut:{fl:[-.3,.05,-.17],fr:[.5,.05,.12],hr:[.55,1.42,.1],hl:[-.24,1.04,-.24],blade:[.86,.42,-.28],lean:.12},
    parry:{fl:[-.36,.05,-.17],fr:[.4,.05,.2],hr:[.46,1.56,.24],hl:[-.2,1.02,-.24],blade:[.34,.5,-.8],lean:.02}
  };
  const GUARDS=[
    ['luginsland','Luginsland, the watch-tower. The blade is up over the right shoulder, and he can see everything. So can you see him.'],
    ['pastei','Pasteyn, the bastion. The point is down at the ground and he looks quite open. He is not.'],
    ['stier','Stier, the steer. The hilt is by the head and the point is at your face, like a horn.'],
    ['eber','Eber, the boar. The hilt is low by the hip and the point is coming up, which is how a boar does it.'],
    ['cut','One cuts from the watch-tower. The other answers with the Entrüsthaw, which, the verse says, takes whatever comes down from above. Nobody is hurt: they are both limewood.']
  ];
  // The harness, in the order it goes on.
  const HARNESS=[
    ['feet','The sabatons, for the feet. Always from the ground up: you cannot reach your feet once the rest is on.'],
    ['shins','The greaves, for the shins, and the knees after them.'],
    ['thighs','The cuisses, for the thighs, tied up to the doublet.'],
    ['mail','A skirt of mail, where plates cannot go if he means to sit on a horse.'],
    ['breast','The breastplate and the back. The weight goes on the hips and not the shoulders.'],
    ['arms','The arms, tied on through the points of the doublet, and round plates on the shoulders.'],
    ['hands','The gauntlets. From here on, somebody else must do the buckles.'],
    ['helm','And last the sallet, because once it is on nobody can hear what he is saying.']
  ];
  const WEIGHTS=[
    ['A langes messer, of the kind in the book on the stand. About two pounds and a half. The library’s volume goes down with a bump.','messer',-.5],
    ['A knight’s sword for one hand. Something under three pounds, and the volume still has it.','sword',-.34],
    ['A long sword, for two hands. Three pounds or so. The book will not budge.','long',-.2],
    ['A pollaxe, as used by gentlemen. At last the beam moves. It took both hands, a hammer, a spike and an axe.','axe',.42]
  ];
  // Each helmet: name, what it is, and what can be seen from inside it, in degrees above and below the level.
  const HELMETS=[
    ['great','A great helm','About 1300. A bucket, more or less, worn over a smaller helmet and a good deal of padding.',[-4.5,2.5],'You can see a strip of the room about as wide as a finger, and hear yourself breathing.'],
    ['bascinet','A bascinet','About 1390, with a pointed visor. People called it dog-faced. The points turn a blow aside.',[-6,3.5],'Better. There are holes for the breath to go out, on the side away from the lance.'],
    ['kettle','A kettle hat','A brim, like a hat, against things that come from above. Archers and sensible people wore it.',[-90,24],'You can see everything except the ceiling, which is what you were worried about.'],
    ['sallet','A sallet','About 1480, German, with a long tail behind. The latest thing.',[-17,7],'Quite a good view, until somebody comes in from underneath.'],
    ['frog','A frog-mouthed helm','For the joust and nothing else, bolted to the breastplate so that it cannot turn.',[19,28],'All you can see is the ceiling. Lean forward to aim, sit up before the lance arrives, and it will not find your eyes.']
  ];

  function makers({THREE,clamp,ease,seeded,showNotice,sound,tone,calm,keep,kept,shown}){
    const V=(a,b,c)=>new THREE.Vector3(a,b,c),UP=V(0,1,0);
    const lathe=(pts,seg=22)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(...p)),seg);
    const clang=(p=1,d=0)=>{for(const [f,v] of [[1180,.035],[1710,.022],[2630,.014]])tone(f*p,d,.5,v,'piano')};

    // A helmet, about its own middle; the crown is at +y and the face to +z.
    function helmet(w,key,steel,parent){
      const g=w.group(0,0,0,0,parent),{black,brass}=w;const slot=(a,b,x,y,z,ry=0)=>{const m=w.box(a,b,.02,black,x,y,z,g);m.rotation.y=ry;return m};
      if(key==='great'){w.add(lathe([[.001,.2],[.12,.19],[.145,.15],[.16,.02],[.165,-.19],[.158,-.19],[.15,.02]],24),steel,0,0,0,g);for(const s of [-1,1])slot(.11,.018,s*.072,.045,.145,s*.44);w.box(.025,.3,.02,brass,0,-.01,.163,g);w.box(.2,.022,.02,brass,0,.045,.16,g);for(let i=0;i<8;i++)w.ball(.007,black,(i%4)*.022-.09,-.06-Math.floor(i/4)*.035,.152,g)}
      if(key==='bascinet'){w.add(lathe([[.001,.27],[.03,.24],[.09,.15],[.128,.04],[.132,-.1],[.125,-.1]],24),steel,0,0,-.02,g);const v=w.add(new THREE.ConeGeometry(.115,.23,20,1),steel,0,-.03,.14,g);v.rotation.x=Math.PI/2+.1;for(const s of [-1,1])slot(.062,.012,s*.05,.055,.103,s*.45);for(let i=0;i<9;i++)w.ball(.0055,black,.045+(i%3)*.013,-.05+Math.floor(i/3)*.018,.17-(i%3)*.018,g);const mail=w.add(lathe([[.12,-.08],[.16,-.16],[.21,-.27],[.2,-.27]],24),w.std(0x6f7474,{roughness:.95}),0,0,-.02,g);mail.scale.z=.85}
      if(key==='kettle'){w.add(lathe([[.001,.17],[.07,.155],[.125,.08],[.135,.0],[.215,-.05],[.212,-.057],[.13,-.008]],28),steel,0,0,0,g);w.box(.018,.16,.26,steel,0,.085,0,g)}
      if(key==='sallet'){const m=w.add(lathe([[.001,.17],[.08,.15],[.132,.06],[.142,-.03],[.152,-.09],[.146,-.09]],26),steel,0,0,0,g);m.scale.z=1.2;const tail=w.box(.19,.014,.2,steel,0,-.1,-.23,g);tail.rotation.x=-.3;slot(.17,.016,0,.012,.166);w.box(.016,.012,.3,steel,0,.165,-.02,g)}
      if(key==='frog'){w.add(lathe([[.001,.17],[.09,.16],[.15,.09],[.165,.03]],26),steel,0,.02,-.03,g).scale.z=1.15;w.add(lathe([[.172,.075],[.165,-.06],[.15,-.17],[.21,-.26],[.2,-.26],[.14,-.17]],26),steel,0,-.03,.02,g).scale.z=1.25;slot(.25,.02,0,.055,.187)}
      if(key==='basin'){w.add(lathe([[.001,.13],[.09,.125],[.13,.09],[.14,.0],[.23,-.035],[.228,-.045],[.13,-.01]],30),brass,0,0,0,g);const n=w.cyl(.07,.07,.03,w.std(0x2a2420),0,-.04,.23,g,20);void n}
      return g}

    function combat(w){
      const {ctx,room,std,brass,dark,oak,black,clear}=w,X=room.w/2-.17,Z=room.d/2-.17,H=room.h,player=ctx.player;
      const steel=std(0x7d8687,{metalness:.55,roughness:.38}),lime=std(0xc2a67c,{roughness:.7}),iron=std(0x4d5251,{metalness:.3,roughness:.6}),grey=std(0x6f6a60,{roughness:.85}),rope=std(0x9c8a64,{roughness:1});
      // Limewash with a painted vine along the top, a sage dado, a stone floor, and ivory boards between grey beams.
      w.lay(ctx.walls,w.pattern((c,W,h)=>{c.fillStyle='#d9d6c8';c.fillRect(0,0,W,h);const r=seeded(5);for(let i=0;i<70;i++){c.fillStyle=`rgba(${r()>.5?'255,255,246':'150,146,130'},.07)`;c.beginPath();c.ellipse(r()*W,r()*h,20+r()*60,12+r()*34,r()*3,0,TAU);c.fill()}
        const y=h*.86;c.strokeStyle='#6d7f68';c.lineWidth=5;c.beginPath();for(let x=-10;x<=W+10;x+=6)c.lineTo(x,h-y+Math.sin(x/W*TAU)*24);c.stroke();for(let i=0;i<8;i++){const x=(i+.5)*W/8,q=h-y+Math.sin(x/W*TAU)*24,s=i%2?1:-1;c.fillStyle=i%2?'#7f9076':'#a8654c';c.beginPath();if(i%2)c.ellipse(x,q+s*22,15,8,s*.7,0,TAU);else for(let k=0;k<5;k++)c.arc(x+Math.cos(k*TAU/5)*9,q-24+Math.sin(k*TAU/5)*9,7,0,TAU);c.fill()}
        for(const [a,b] of [[h*.04,6],[h*.245,6]]){c.fillStyle='#8a8f78';c.fillRect(0,a,W,b)}},512,1024,0xd3d6d2),2.6,H);
      w.lay(ctx.floor,w.pattern((c,W,h)=>{const r=seeded(17);for(let j=0;j<4;j++)for(let i=-1;i<4;i++){const v=r()*18-9;c.fillStyle=`rgb(${166+v},${163+v},${152+v})`;c.fillRect(i*W/3+(j%2)*W/6+2,j*h/4+2,W/3-4,h/4-4)}c.globalCompositeOperation='destination-over';c.fillStyle='#6f6c62';c.fillRect(0,0,W,h);c.globalCompositeOperation='source-over'},512,512,0xd0d4d4,.92),2.7,2.7);
      w.lay(ctx.ceiling,w.pattern((c,W,h)=>{for(let i=0;i<6;i++){c.fillStyle=i%2?'#d2d2c8':'#cbccc2';c.fillRect(i*W/6,0,W/6,h);c.fillStyle='rgba(60,60,52,.35)';c.fillRect(i*W/6,0,2.5,h)}c.strokeStyle='rgba(110,126,108,.5)';c.lineWidth=3;for(let i=0;i<6;i++){c.beginPath();c.arc((i+.5)*W/6,h*(i%2?.25:.75),13,0,TAU);c.stroke();c.beginPath();c.arc((i+.5)*W/6,h*(i%2?.25:.75),4,0,TAU);c.stroke()}},512,512,0xa9c4f0,.95),2.4,2.4);
      for(const x of [-6,-2,2,6])w.box(.3,.34,room.d-.3,grey,x,H-.17,0);for(const s of [-1,1]){w.box(.05,1.05,room.d-.3,std(0x76867a,{roughness:.9}),s*(X-.02),.53,0);w.box(.09,.08,room.d-.3,grey,s*(X-.04),1.09,0);w.box(room.w-.3,1.05,.05,std(0x76867a,{roughness:.9}),0,.53,s*(Z-.02));w.box(room.w-.3,.08,.09,grey,0,1.09,s*(Z-.04))}

      // ---------- the lessons ----------
      // Five pennons on the middle beam, rolled up until they are earned.
      const EMBLEM=[c=>{c.lineWidth=9;for(const s of [-1,1]){c.beginPath();c.moveTo(s*-38,44);c.lineTo(s*34,-46);c.stroke();c.beginPath();c.moveTo(s*-40,22);c.lineTo(s*-16,42);c.stroke()}},c=>{c.beginPath();c.moveTo(-34,-34);c.quadraticCurveTo(0,-52,34,-34);c.quadraticCurveTo(40,20,0,48);c.quadraticCurveTo(-40,20,-34,-34);c.fill()},c=>{c.lineWidth=7;c.beginPath();c.moveTo(0,-46);c.lineTo(0,40);c.moveTo(-42,-26);c.lineTo(42,-26);c.stroke();for(const s of [-1,1]){c.beginPath();c.arc(s*42,4,18,0,Math.PI);c.fill()}},c=>{c.fillRect(-5,-20,10,66);c.fillRect(-44,-26,88,9);c.beginPath();c.arc(40,-4,14,0,TAU);c.fill();c.fillRect(-50,-40,18,36)},c=>{c.lineWidth=7;c.beginPath();c.arc(-18,0,46,-1.2,1.2);c.stroke();c.lineWidth=3;c.beginPath();c.moveTo(-1,-43);c.lineTo(-1,43);c.stroke();c.lineWidth=5;c.beginPath();c.moveTo(-40,0);c.lineTo(42,0);c.stroke()}];
      const GROUND=['#5f7a72','#8a5a44','#5c6c84','#8c7a48','#6a7652'],pennons=LESSONS.map((k,i)=>{const g=w.group(-3.4+i*1.7,H-.36,3.1);w.cyl(.03,.03,1.1,oak,0,0,0,g,8).rotation.z=Math.PI/2;const cloth=w.add(new THREE.PlaneGeometry(.95,1.5),std(0xffffff,{map:w.tex((c,W,h)=>{c.fillStyle=GROUND[i];c.fillRect(0,0,W,h);c.strokeStyle='#e4d9b4';c.lineWidth=7;c.strokeRect(12,12,W-24,h-24);c.translate(W/2,h*.46);c.scale(1.25,1.25);c.fillStyle=c.strokeStyle='#ece2c0';EMBLEM[i](c)},200,300),side:THREE.DoubleSide,roughness:1}),0,-.77,0,g);const roll=w.cyl(.07,.07,.95,rope,0,-.05,0,g,10);roll.rotation.z=Math.PI/2;w.live(g);return {cloth,at:0,want:0}});
      const done=new Set(kept('athenaeum-combat-lessons').split(',').filter(k=>LESSONS.includes(k)));if(shown.tirant)LESSONS.forEach(k=>done.add(k));let due=-1,given=false;
      LESSONS.forEach((k,i)=>{if(done.has(k))pennons[i].at=pennons[i].want=1});w.uses.lessons=()=>done.size;w.uses.given=()=>given;
      function did(k){if(done.has(k))return;done.add(k);keep('athenaeum-combat-lessons',[...done].join(','));pennons[LESSONS.indexOf(k)].want=1;if(done.size===LESSONS.length)due=7}
      w.ticks.push((t,dt)=>{for(const p of pennons){if(p.at!==p.want)p.at=calm()?1:Math.min(1,p.at+dt*.8);const u=Math.max(.001,ease(p.at));p.cloth.scale.y=u;p.cloth.position.y=-.02-.75*u;p.cloth.visible=p.at>0}if(due>=0&&(due-=dt)<0)reveal(false)});

      // ---------- the two figures in the sand ----------
      {const sand=w.add(new THREE.CircleGeometry(2.75,56),std(0xffffff,{map:w.tex((c,W,h)=>{c.fillStyle='#c2b48e';c.fillRect(0,0,W,h);const r=seeded(3);for(let i=0;i<2600;i++){c.fillStyle=`rgba(${r()>.5?'238,228,196':'112,98,70'},.35)`;c.fillRect(r()*W,r()*h,2,2)}c.strokeStyle='rgba(96,84,60,.6)';c.lineWidth=4;c.beginPath();c.arc(W/2,h/2,W*.36,0,TAU);c.moveTo(W*.14,h/2);c.lineTo(W*.86,h/2);c.moveTo(W/2,h*.14);c.lineTo(W/2,h*.86);c.stroke();for(let i=0;i<14;i++){const x=W*(.25+r()*.5),y=h*(.34+r()*.32);c.fillStyle='rgba(90,78,54,.35)';c.beginPath();c.ellipse(x,y,16,6,r()*3,0,TAU);c.fill()}},768,768),roughness:1}),0,.03,-1.4);sand.rotation.x=-Math.PI/2;const kerb=w.add(new THREE.TorusGeometry(2.78,.09,8,60),std(0xb9b7ab,{roughness:.95}),0,.03,-1.4);kerb.rotation.x=Math.PI/2;for(let i=0;i<8;i++){const a=(i+.5)*TAU/8;w.block(Math.cos(a)*2,-1.4+Math.sin(a)*2,2,2)}w.block(0,-1.4,3,3);
        const bladeGeo=new THREE.Shape();bladeGeo.moveTo(-.02,0);bladeGeo.lineTo(.022,0);bladeGeo.lineTo(.026,.5);bladeGeo.quadraticCurveTo(.022,.62,-.02,.7);bladeGeo.lineTo(-.02,0);
        const PARTS=[['torso',.13,.17],['waist',.11,.12],['neckp',.05,.05],['ul',.05,.042],['ll',.042,.034],['ur',.05,.042],['lr',.042,.034],['tl',.085,.06],['sl',.06,.042],['tr',.085,.06],['sr',.06,.042]];
        const make=(x,ry)=>{const g=w.group(x,.03,-1.4,ry),m={};for(const [k,a,b] of PARTS)m[k]=w.cyl(b,a,1,lime,0,0,0,g,14);for(const k of ['jl','jr','kl','kr','el','er','sl2','sr2','pel'])m[k]=w.ball(k==='pel'?.135:k[0]==='j'?.075:k[0]==='s'?.07:k[0]==='k'?.063:.046,lime,0,0,0,g);m.head=w.ball(.105,lime,0,0,0,g,.92,1.22,.95);for(const k of ['hl','hr'])m[k]=w.ball(.048,lime,0,0,0,g);for(const k of ['fl','fr'])m[k]=w.ball(.075,lime,0,0,0,g,1.7,.6,.8);
          const sword=w.group(0,0,0,0,g);w.add(new THREE.ExtrudeGeometry(bladeGeo,{depth:.008,bevelEnabled:false}),steel,0,.08,-.004,sword);w.box(.17,.02,.024,iron,0,.075,0,sword);w.cyl(.017,.02,.2,dark,0,-.03,0,sword,8);const nail=w.cyl(.007,.007,.07,iron,0,.075,.04,sword,6);nail.rotation.x=Math.PI/2;m.sword=sword;w.live(g);
          const put=(o,a,b)=>{const d=b.clone().sub(a),l=Math.max(.01,d.length());o.position.copy(a).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(UP,d.divideScalar(l));o.scale.set(1,l,1)};
          const bend=(a,b,l1,l2,hint)=>{const d=b.clone().sub(a),l=Math.min(l1+l2-.005,Math.max(.05,d.length())),n=d.clone().normalize(),q=(l1*l1-l2*l2+l*l)/(2*l),o=Math.sqrt(Math.max(0,l1*l1-q*q)),h=hint.clone().addScaledVector(n,-hint.dot(n)).normalize();return a.clone().addScaledVector(n,q).addScaledVector(h,o)};
          const from=q=>{const o={};for(const k of ['fl','fr','hl','hr','blade'])o[k]=V(...q[k]);o.lean=q.lean||0;return o};let a=from(POSES.rest),b=a,u=1;
          const draw=()=>{const e=ease(u),p={};for(const k of ['fl','fr','hl','hr','blade'])p[k]=a[k].clone().lerp(b[k],e);const lean=a.lean+(b.lean-a.lean)*e,pel=V((p.fl.x+p.fr.x)*.42,.9,0),chest=V(pel.x+.03+lean,1.36,0),neck=V(chest.x+.03,1.5,0),head=V(chest.x+.05,1.64,0);
            for(const [f,k,t,s,z] of [['fl','kl','tl','sl',-.1],['fr','kr','tr','sr',.1]]){const hip=V(pel.x,.9,z),an=p[f].clone();an.y+=.05;const kn=bend(hip,an,.45,.44,V(1,0,z*1.5));put(m[t],hip,kn);put(m[s],kn,an);m[k].position.copy(kn);m[f].position.set(p[f].x+.05,p[f].y,p[f].z)}
            for(const [h,k,t,s,j,z] of [['hl','el','ul','ll','sl2',-.2],['hr','er','ur','lr','sr2',.2]]){const sh=V(chest.x,1.42,z),d=p[h].clone().sub(sh);if(d.length()>.56)p[h]=sh.clone().add(d.setLength(.56));const el=bend(sh,p[h],.3,.28,V(-.5,-1,z*2));put(m[t],sh,el);put(m[s],el,p[h]);m[k].position.copy(el);m[h].position.copy(p[h]);m[j].position.copy(sh)}
            put(m.waist,V(pel.x,.86,0),V(pel.x+.01+lean*.4,1.12,0));put(m.torso,V(pel.x+.01+lean*.4,1.06,0),V(chest.x,1.47,0));m.torso.scale.x=.8;m.torso.scale.z=1.12;put(m.neckp,chest,neck);m.head.position.copy(head);m.pel.position.copy(pel);m.jl.position.set(pel.x,.89,-.1);m.jr.position.set(pel.x,.89,.1);sword.position.copy(p.hr);sword.quaternion.setFromUnitVectors(UP,p.blade.normalize())};draw();
          return {go(k){a=(()=>{const e=ease(u),o={lean:a.lean+(b.lean-a.lean)*e};for(const q of ['fl','fr','hl','hr','blade'])o[q]=a[q].clone().lerp(b[q],e);return o})();b=from(POSES[k]);u=0},tick(dt,speed){if(u>=1)return;u=calm()?1:Math.min(1,u+dt*speed);draw()},hand:()=>m.hr.position.clone(),get u(){return u}}};
        const one=make(-1.02,0),two=make(1.02,Math.PI);let step=-1,ring=-1,back=-1;w.uses.step=()=>step;w.uses.figures=()=>[one.hand(),two.hand()];
        const pk=w.pick(w.hit(4,2,1.6,0,1,-1.4),'guards','Two scholars of limewood','Lay figures, jointed, each with a langes messer: a long knife that happens to be a sword. Lecküchner has four guards, and they know them.','ON GUARD',()=>{step=(step+1)%GUARDS.length;const [k,line]=GUARDS[step];if(k==='cut'){one.go('cut');two.go('parry');ring=.42;back=4.5}else{one.go(k);two.go(k);tone(196+step*24,0,.25,.03,'fiddle')}pk.first=step<3?'THE NEXT GUARD':step===3?'BEGIN':'AGAIN';showNotice(line,8);if(step===4)did('guards');return step===4?undefined:'again'},()=>ctx.openFight?.());
        w.ticks.push((t,dt)=>{one.tick(dt,step===4&&back>0?2.6:1.5);two.tick(dt,step===4&&back>0?2.6:1.5);if(ring>=0&&(ring-=dt)<0)clang();if(back>=0&&(back-=dt)<0){one.go('rest');two.go('rest')}})}

      // ---------- the harness ----------
      const man=(parent,all)=>{const g=w.group(0,0,0,0,parent),cloth=std(0x7d5f4a,{roughness:1}),p={},sect=k=>p[k]=w.group(0,0,0,0,g);const limb=(a,b,l,x,y,z,mat,q,rz=0)=>{const m=w.cyl(a,b,l,mat,x,y,z,q,16);m.rotation.z=rz;return m};
        // An arming doublet and hose, on a stand, under it all.
        const body=w.group(0,0,0,0,g);for(const s of [-1,1]){limb(.075,.05,.46,s*.11,.36,0,grey,body);limb(.095,.075,.44,s*.11,.78,0,grey,body);limb(.055,.045,.3,s*.255,1.24,0,cloth,body,s*.16);limb(.044,.034,.28,s*.3,.96,0,cloth,body,s*.06);w.ball(.045,lime,s*.31,.8,0,body)}const chest=w.add(lathe([[.15,.92],[.14,1.02],[.17,1.22],[.17,1.36],[.1,1.45],[.055,1.48],[.05,1.55]],20),cloth,0,0,0,body);chest.scale.z=.72;w.ball(.1,lime,0,1.64,0,body,.9,1.2,1);
        const f=sect('feet');for(const s of [-1,1]){w.ball(.09,steel,s*.12,.075,.07,f,.62,.62,1.7);for(let i=0;i<3;i++)w.box(.1,.012,.015,iron,s*.12,.12-i*.012,.06+i*.045,f)}
        const sh=sect('shins');for(const s of [-1,1]){limb(.088,.062,.42,s*.11,.34,0,steel,sh);w.ball(.09,steel,s*.11,.575,.03,sh,.95,.85,1);w.box(.02,.12,.1,steel,s*.2,.575,0,sh)}
        const th=sect('thighs');for(const s of [-1,1])limb(.112,.092,.34,s*.115,.78,.008,steel,th);
        const mail=sect('mail');const skirt=w.add(lathe([[.15,1.02],[.2,.9],[.245,.74],[.235,.74],[.19,.9]],26),std(0x7b8080,{roughness:.95,map:w.tex((c,W,h)=>{c.fillStyle='#8d918e';c.fillRect(0,0,W,h);c.strokeStyle='#4a4e4d';c.lineWidth=2;for(let j=0;j<14;j++)for(let i=0;i<33;i++){c.beginPath();c.arc(i*W/32+(j%2)*W/64,j*h/13,W/52,0,TAU);c.stroke()}},512,160)}),0,0,0,mail);skirt.scale.z=.8;
        const b=sect('breast');const plate=w.add(lathe([[.165,.96],[.152,1.04],[.185,1.18],[.2,1.28],[.175,1.4],[.115,1.47]],28),steel,0,0,0,b);plate.scale.z=.86;w.box(.012,.36,.02,steel,0,1.22,.168,b);for(let i=0;i<3;i++){const t=w.add(new THREE.TorusGeometry(.172+i*.016,.014,8,30),steel,0,.97-i*.05,0,b);t.rotation.x=Math.PI/2;t.scale.y=.84}w.box(.3,.03,.02,dark,0,1.02,.13,b);
        const a=sect('arms');for(const s of [-1,1]){limb(.068,.058,.24,s*.262,1.22,0,steel,a,s*.16);w.ball(.062,steel,s*.288,1.09,0,a,1,1,1.15);limb(.058,.045,.24,s*.302,.95,0,steel,a,s*.06);w.ball(.105,steel,s*.235,1.385,0,a,1,.82,1.05);const r=w.cyl(.075,.075,.012,steel,s*.17,1.32,.165,a,24);r.rotation.x=Math.PI/2}
        const h=sect('hands');for(const s of [-1,1]){w.ball(.056,steel,s*.312,.79,.012,h,.9,1.3,1);limb(.07,.05,.1,s*.306,.87,0,steel,h,s*.06)}
        const he=sect('helm');const hg=helmet(w,'sallet',steel,he);hg.position.set(0,1.66,.0);hg.scale.setScalar(1.02);w.add(lathe([[.13,1.47],[.115,1.53],[.125,1.58],[.12,1.58]],20),steel,0,0,.02,he);
        if(!all)for(const k in p)p[k].visible=false;return p};
      w.man=man;
      {const g=w.group(-X+1,0,.15,Math.PI/2);w.cyl(.5,.56,.16,grey,0,.08,0,g,8);w.cyl(.03,.03,.8,dark,0,.5,-.13,g,8);const fig=w.group(0,.16,0,0,g),p=man(fig,false);let n=done.has('harness')?0:0;const mv=HARNESS.map(()=>1);w.live(fig);w.block(-X+1,.15,1.5,1.3);w.uses.worn=()=>HARNESS.filter(([k])=>p[k].visible).length;
        const pk=w.pick(w.hit(1.3,2.1,1.1,0,1.1,0,g),'harness','A man to be armed','He has his doublet and hose on, and is standing very still. The pieces go on in one order only.','ARM HIM',()=>{if(n>=HARNESS.length){n=0;for(const [k] of HARNESS)p[k].visible=false;pk.first='ARM HIM';showNotice('Off it comes again. That is a good deal quicker.',4);return 'again'}
          const [k,line]=HARNESS[n];p[k].visible=true;mv[n]=0;n++;clang(.8+n*.05);showNotice(line,7);pk.first=n<HARNESS.length?'THE NEXT PIECE':'UNARM HIM';if(n===HARNESS.length){did('harness');return}return 'again'},'harness');
        w.ticks.push((t,dt)=>{HARNESS.forEach(([k],i)=>{if(mv[i]>=1)return;mv[i]=calm()?1:Math.min(1,mv[i]+dt*1.8);const e=1-ease(mv[i]);p[k].position.set(0,e*.12,e*.55)})})}

      // ---------- the balance ----------
      {const g=w.group(X-.75,0,.2,-Math.PI/2);w.box(2.5,.09,.75,oak,0,.86,0,g);for(const s of [-1,1])w.box(.1,.84,.6,dark,s*1.1,.42,0,g);w.block(X-.7,.2,1.1,2.7);w.cyl(.025,.035,1.25,brass,0,1.52,0,g,10);w.cyl(.16,.19,.05,brass,0,.92,0,g,20);const beam=w.group(0,2.12,0,0,g);w.box(1.75,.045,.035,brass,0,0,0,beam);w.ball(.05,brass,0,0,0,beam);const pans=[-1,1].map(s=>{const q=w.group(s*.85,0,0,0,g);for(const a of [0,1,2]){const c=w.tube([[0,0,0],[Math.cos(a*TAU/3)*.27,-.72,Math.sin(a*TAU/3)*.27]],.005,brass,q,2);void c}w.cyl(.3,.24,.035,brass,0,-.74,0,q,26);return q});
        // The volume that everything is weighed against, and the arms in the rack behind.
        const vol=w.box(.34,.13,.44,std(0x46584c,{roughness:.8}),0,-.655,0,pans[1]);void vol;w.box(.32,.1,.445,std(0xd9cfb2),.015,-.655,0,pans[1]);
        const arm=(k,parent)=>{const q=w.group(0,0,0,0,parent);if(k==='axe'){w.cyl(.018,.018,1.6,oak,0,.0,0,q,8);w.box(.2,.17,.02,steel,.13,.68,0,q);w.box(.12,.07,.07,steel,-.09,.7,0,q);w.add(new THREE.ConeGeometry(.024,.3,4),steel,0,.94,0,q)}else{const l=k==='long'?1:k==='sword'?.78:.68;const b=w.add(new THREE.CylinderGeometry(.007,.032,l,4),steel,0,l/2+.02,0,q);b.scale.z=.24;b.rotation.y=0;w.box(k==='messer'?.17:.24,.025,.028,iron,0,.01,0,q);w.cyl(.016,.018,k==='long'?.28:.13,dark,0,k==='long'?-.14:-.07,0,q,8);if(k!=='messer')w.ball(.032,iron,0,k==='long'?-.3:-.16,0,q)}return q};
        w.box(2.5,.09,.06,dark,0,1.45,-.42,g);w.box(2.5,.09,.06,dark,0,2.75,-.42,g);const hung=WEIGHTS.map(([,k],i)=>{const q=arm(k,g);q.position.set([-1.05,-.62,.62,1.08][i],k==='axe'?2.05:1.75,-.36);return w.live(q)});
        let n=-1,tilt=.0,want=0,vel=0;const lying=w.group(0,-.7,0,0,pans[0]);const lie=WEIGHTS.map(([,k])=>{const q=arm(k,lying);q.rotation.z=Math.PI/2;q.position.x=k==='axe'?.1:.32;q.visible=false;return w.live(q)});want=-.3;w.live(beam);pans.forEach(q=>w.live(q));w.uses.tilt=()=>tilt;w.uses.want=()=>want;
        const pk=w.pick(w.hit(2.5,2.1,.8,0,1.85,0,g),'weigh','What does a sword weigh?','People will tell you twenty pounds. In the other pan is one volume from the library, of the larger sort.','WEIGH ONE',()=>{if(n>=0){lie[n].visible=false;hung[n].visible=true}n=(n+1)%WEIGHTS.length;const [line,,to]=WEIGHTS[n];lie[n].visible=true;hung[n].visible=false;want=to;pk.first=n<3?'WEIGH THE NEXT':'AGAIN';clang(1.3);showNotice(line,8);if(n===3){did('weigh');return}return 'again'},'weigh');
        w.ticks.push((t,dt)=>{vel+=((want*.42-tilt)*26-vel*3.4)*dt;tilt=calm()?want*.42:tilt+vel*dt;beam.rotation.z=tilt;pans.forEach((q,i)=>{const s=i?1:-1;q.position.set(Math.cos(tilt)*s*.85,2.12+Math.sin(tilt)*s*.85,0)})});want=-.55}

      // ---------- the quintain ----------
      {const g=w.group(3.5,0,3.35);w.cyl(.09,.12,1.95,dark,0,.97,0,g,10);for(const a of [0,Math.PI/2])w.box(1.1,.1,.14,dark,0,.05,0,g).rotation.y=a;const arm=w.group(0,1.98,0,0,g);w.box(2,.09,.09,oak,0,0,0,arm);w.ball(.09,iron,0,.05,0,arm);const shield=w.add(new THREE.CylinderGeometry(.34,.34,.05,30),std(0xffffff,{map:w.tex((c,W,h)=>{c.fillStyle='#b9a878';c.fillRect(0,0,W,h);c.translate(W/2,h/2);for(let i=0;i<8;i++){c.fillStyle=i%2?'#5f7a72':'#d8cda6';c.beginPath();c.moveTo(0,0);c.arc(0,0,W*.5,i*TAU/8,(i+1)*TAU/8);c.fill()}c.fillStyle='#8a5a44';c.beginPath();c.arc(0,0,W*.13,0,TAU);c.fill()},256,256),roughness:.8}),-.88,-.36,.06,arm);shield.rotation.x=Math.PI/2;w.cyl(.012,.012,.36,rope,.88,-.2,0,arm,6);const bag=w.ball(.17,std(0xa99a78,{roughness:1}),.88,-.52,0,arm,1,1.25,1);void bag;w.live(arm);w.block(3.5,3.35,1.3,1.3);
        let spin=0,ang=-.15,clock=-1,ducked=false;w.uses.spin=()=>spin;w.uses.ducked=()=>ducked;
        const pk=w.pick(w.hit(2.1,1.5,1.2,0,1.5,0,g),'quintain','A quintain','A shield on one end of an arm and a bag of sand on the other. You hit the shield. What happens next is the lesson.','STRIKE THE SHIELD',()=>{if(clock>=0){if(ducked)return 'again';ducked=true;showNotice('Down you go, and the bag goes over you.',3);return 'again'}clock=0;ducked=false;spin=8.5;sound(120,.09,'square',.05);pk.first='DUCK';showNotice('A good hit. The arm goes round…',2);return 'again'},'quintain');
        w.ticks.push((t,dt)=>{if(spin>0){ang+=spin*dt;spin=Math.max(0,spin-dt*(spin>2?3.1:1.1));arm.rotation.y=calm()?-.15:ang}if(clock<0)return;clock+=dt;if(clock<1.7)return;clock=-1;pk.first='AGAIN';if(ducked){tone(523,0,.2,.04,'piano');tone(784,.12,.4,.04,'piano');showNotice('Under the bag and away. That is all there is to it: hit, and do not be there.',7);did('quintain');pk.looking=true;pk.rest=25}else{sound(70,.16,'sine',.09);showNotice('…and the bag of sand gets you on the back of the head. Everybody laughs. They have all done it. Next time, duck.',7)}});w.uses.strike=pk}

      // ---------- the window, and a bow ----------
      {const g=w.group(0,2.6,-Z+.06);let shot=-1,arrows=[],wind=0;const r=seeded(29);w.uses.arrows=()=>arrows.length;
        const view=w.screen((c,W,h)=>{c.setTransform?.(1,0,0,1,0,0);const s=c.createLinearGradient(0,0,0,h*.62);s.addColorStop(0,'#7f98aa');s.addColorStop(.7,'#cdbf9f');s.addColorStop(1,'#dcc08e');c.fillStyle=s;c.fillRect(0,0,W,h);c.fillStyle='rgba(236,226,200,.5)';for(const [x,y,a] of [[.18,.14,90],[.7,.1,130],[.5,.24,70]]){c.beginPath();c.ellipse(W*x,h*y,a,9,0,0,TAU);c.fill()}
          c.fillStyle='#a3b0aa';c.beginPath();c.moveTo(0,h*.52);for(let x=0;x<=W;x+=W/12)c.lineTo(x,h*(.46+.04*Math.sin(x*.011)));c.lineTo(W,h*.7);c.lineTo(0,h*.7);c.fill();
          // The town: a wall, steep roofs, two spires.
          const q=seeded(12);for(let i=0;i<22;i++){const x=W*(.02+i*.046),b=h*(.47+q()*.05),a=26+q()*16;c.fillStyle=['#a08a74','#b09a80','#94908a'][i%3];c.beginPath();c.moveTo(x-a,h*.58);c.lineTo(x-a,b);c.lineTo(x,b-a*1.25);c.lineTo(x+a,b);c.lineTo(x+a,h*.58);c.fill();c.fillStyle='#ead9a6';if(i%2)c.fillRect(x-4,b+8,7,9)}c.fillStyle='#8c857c';for(const [x,k] of [[.3,1],[.76,.75]]){c.fillRect(W*x-13*k,h*.3,26*k,h*.26);c.beginPath();c.moveTo(W*x-17*k,h*.31);c.lineTo(W*x,h*(.31-.24*k));c.lineTo(W*x+17*k,h*.31);c.fill()}
          c.fillStyle='#b8b0a0';c.fillRect(0,h*.56,W,h*.06);for(let i=0;i<34;i++)c.fillRect(i*W/34,h*.543,W/60,h*.02);const m=c.createLinearGradient(0,h*.6,0,h);m.addColorStop(0,'#b3b48c');m.addColorStop(1,'#93a077');c.fillStyle=m;c.fillRect(0,h*.615,W,h);c.strokeStyle='rgba(90,104,66,.4)';c.lineWidth=2;for(let i=0;i<90;i++){const x=q()*W,y=h*(.66+q()*.34);c.beginPath();c.moveTo(x,y);c.lineTo(x+3,y-9);c.stroke()}
          // The butt: a bank of turf with a painted white on it.
          const bx=W*.5,by=h*.7;c.fillStyle='#96a176';c.beginPath();c.moveTo(bx-105,h*.8);c.lineTo(bx-66,by-52);c.quadraticCurveTo(bx,by-74,bx+66,by-52);c.lineTo(bx+105,h*.8);c.fill();for(const [k,f] of [[36,'#ded6be'],[26,'#5c6c84'],[17,'#ded6be'],[8,'#8a5040']]){c.fillStyle=f;c.beginPath();c.arc(bx,by-12,k,0,TAU);c.fill()}
          c.strokeStyle='#3a3228';for(const [x,y] of arrows){c.lineWidth=2.4;c.beginPath();c.moveTo(bx+x,by-12+y);c.lineTo(bx+x+5,by-12+y+15);c.stroke();c.fillStyle='#e8e0cc';c.fillRect(bx+x+2,by-12+y+11,6,5)}
          if(shot>=0&&shot<1.15){const u=shot/1.15,[x,y]=next,sx=W*.62,sy=h*1.02,px=sx+(bx+x-sx)*u,py=sy+(by-12+y-sy)*u-Math.sin(u*Math.PI)*h*.3,l=70*(1-u)+12;c.lineWidth=5*(1-u)+1.6;c.beginPath();c.moveTo(px,py);c.lineTo(px+l*.45,py+l*(.75-.9*(1-u)));c.stroke()}},900,500);let next=[0,0];
        const pane=w.add(new THREE.PlaneGeometry(4.5,2.5),ctx.own(new THREE.MeshBasicMaterial({map:view.map,color:0xc9c6be})),0,0,0,g);w.live(pane);const stone=std(0xb6b3a6,{roughness:.95});for(const s of [-1,1])w.box(.26,3,.3,stone,s*2.36,0,.08,g);w.box(5,.24,.46,stone,0,-1.36,.14,g);w.box(5,.26,.3,stone,0,1.38,.08,g);for(const x of [-.78,.78])w.box(.13,2.5,.2,stone,x,0,.06,g);
        const shutter=std(0x7d8a7e,{roughness:.9});for(const s of [-1,1]){const q=w.group(s*2.5,0,.16,s*-.35,g);w.box(1.05,2.6,.06,shutter,s*.54,0,0,q);for(const y of [-.8,.8])w.box(.95,.09,.03,iron,s*.52,y,.05,q)}
        const bow=w.group(1.62,-.12,.5,0,g),stave=w.tube([[0,.95,-.12],[.06,.6,0],[.09,0,.05],[.06,-.6,0],[0,-.95,-.12]],.018,oak,bow,30),string=w.cyl(.004,.004,1.9,rope,0,0,-.12,bow,4);void stave;void string;w.live(bow);const quiver=w.cyl(.1,.08,.55,std(0x7a6048),2.05,-1.55,.5,g,14);void quiver;for(let i=0;i<7;i++){const a=w.cyl(.007,.007,.5,lime,2.05+Math.cos(i)*.05,-1.2,.5+Math.sin(i)*.05,g,5);a.rotation.z=(i-3)*.03;w.box(.035,.1,.006,std(0xe2dccb),2.05+Math.cos(i)*.05,-1,.5+Math.sin(i)*.05,g)}w.block(1.9,-Z+.45,1.1,.9);
        const pk=w.pick([w.hit(4.5,2.5,.4,0,0,.25,g),w.hit(.9,2.2,.6,1.8,-.3,.5,g)],'bow','A bow, and a field to shoot in','The window is open, and there is a butt of turf out in the meadow with a mark on it. It is further than it looks.','LOOSE',()=>{if(shot>=0)return 'again';if(arrows.length>=6)arrows=[];const n=arrows.length,k=[52,34,20,9,24,4][n];wind=r()*TAU;next=[Math.cos(wind)*k,Math.sin(wind)*k*.9];shot=0;sound(190,.12,'triangle',.05);return 'again'},'bow');
        let wait=0;w.ticks.push((t,dt)=>{bow.rotation.z=shot>=0&&shot<.25?Math.sin(shot*70)*.05:0;if(shot<0)return;shot+=dt;wait+=dt;if(shot>=1.15){arrows.push(next);shot=-1;sound(90,.07,'square',.04);view.redraw();const n=arrows.length;showNotice(['It is in the turf, at any rate.','Nearer. Draw to the ear, not the chest.','On the white. A cow in the next field has moved away.','Close to the middle. An English archer would have five more in the air by now.','A little wide: the wind has got up.','In the middle. Stop there, if you are wise.'][n-1],5);if(n===3){did('bow');pk.looking=true;pk.rest=25}if(n>=6)pk.first='PULL THEM OUT, AND SHOOT';else pk.first=null}else if(wait>.05){wait=0;view.redraw()}});view.redraw()}

      // ---------- the helmets ----------
      const bench=w.group(-X+3.05,0,-Z+.5);w.box(4.4,.08,.7,oak,0,.95,0,bench);for(const x of [-2,0,2])w.box(.1,.92,.56,dark,x,.46,0,bench);w.block(-X+3.05,-Z+.45,4.5,.9);let inside=null,left=0;
      const caps=w.group(0,-60,0,0,ctx.root),night=ctx.own(new THREE.MeshBasicMaterial({color:0x0b0b0a,side:THREE.DoubleSide,fog:false})),rad=d=>d*Math.PI/180;w.live(caps);const lid=w.add(new THREE.SphereGeometry(1,32,12,0,TAU,0,1),night,0,0,0,caps),cup=w.add(new THREE.SphereGeometry(1,32,12,0,TAU,2,1),night,0,0,0,caps);caps.scale.setScalar(.34);for(const m of [lid,cup]){m.raycast=()=>{};m.frustumCulled=false;m.renderOrder=20;w.live(m)}w.uses.inside=()=>inside;
      function wear(h){inside=h[0];left=calm()?9:12;const [lo,hi]=h[3];for(const [m,a,b] of [[lid,0,90-hi],[cup,90-lo,180]]){const old=m.geometry;m.geometry=ctx.own(new THREE.SphereGeometry(1,40,14,0,TAU,rad(a),Math.max(.0001,rad(b-a))));old.dispose?.();m.visible=b>a+1}showNotice(h[4],9);clang(.7)}
      const off=()=>{inside=null;caps.position.set(0,-60,0);for(const p of w.picks)if(p.helmet)p.first=null};
      HELMETS.forEach((h,i)=>{const g=w.group(-1.86+i*.74,1.2,.02,.12-i*.05,bench);w.cyl(.05,.09,.2,dark,0,-.13,0,g,12);const q=helmet(w,h[0],steel,g);q.scale.setScalar(1.08);q.position.y=h[0]==='frog'||h[0]==='bascinet'?.2:.1;const pk=w.pick(w.hit(.6,.75,.6,0,.1,0,g),'helmet-'+h[0],h[1],h[2],'TRY IT ON',()=>{if(inside===h[0]){off();showNotice('You take it off. The room is larger than you remembered.',4);return}off();wear(h);pk.first='TAKE IT OFF'});pk.helmet=true;w.live(q)});
      w.ticks.push((t,dt)=>{if(!inside)return;left-=dt;const out=Math.abs(player.pos.x-room.cx)>room.w/2||Math.abs(player.pos.z-room.cz)>room.d/2;if(left<=0||out){off();return}const e=ctx.eye?.();if(e)caps.position.copy(e);else caps.position.set(player.pos.x,1.7,player.pos.z)});
      const last=w.group(1.86,1.02,.02,0,bench),linen=std(0xd2ccba,{roughness:1,side:THREE.DoubleSide}),cover=w.add(lathe([[.001,.42],[.12,.4],[.2,.3],[.25,.12],[.33,.0],[.36,.0]],18),linen,0,-.02,0,last);w.live(cover);const basin=helmet(w,'basin',steel,last);basin.position.y=.24;const post=w.cyl(.05,.09,.2,dark,0,.1,0,last,12);void post;basin.visible=false;let fall=-1;
      const under=w.pick(w.hit(.7,.7,.6,0,.25,0,last),'cloth','Something under a cloth','A sixth helmet, by the shape of it. A label is pinned to the linen: WHEN YOU HAVE HAD YOUR FIVE LESSONS.','LOOK UNDER IT',()=>{if(given)return;const n=LESSONS.length-done.size;showNotice(`Not yet. ${n===1?'One lesson is':['','','Two','Three','Four','Five'][n]+' lessons are'} left: a pennon comes down from the beam for each.`,7);return 'again'},()=>w.show('basin'));
      function reveal(quiet){given=true;basin.visible=true;fall=quiet?2:0;under.data.title='A barber’s basin';under.data.author='Brass, with a piece out of the rim to go under the chin. It has been worn, by one person, as the golden helmet of Mambrino.';under.first='LOOK';const b=ctx.findBook?.(378);if(b){const g=ctx.root,m=w.add(new THREE.BoxGeometry(.4,.54,.08),ctx.own(ctx.bookMaterial(b)),room.cx-X+3.05+1.3,1.3,room.cz-Z+.72,g);m.rotation.set(-.2,0,0);ctx.mark(m,{type:'book',book:b,loaded:false,home:{position:m.position.clone(),quaternion:m.quaternion.clone(),parent:g}})}
        if(!quiet){for(let i=0;i<4;i++)tone([392,494,587,784][i],i*.16,.8,.04,'piano');showNotice('The fifth pennon is down, and on the bench by the window the cloth slides off the last helmet. It is not a helmet.',10)}}
      w.ticks.push((t,dt)=>{if(fall<0||fall>=2)return;fall=Math.min(2,fall+dt);const e=ease(fall/1.2);cover.position.set(0,-.02-e*1.0,e*.55);cover.scale.y=1-e*.85;if(fall>=1.2)cover.scale.set(1.1,.12,1.1)});if(done.size===LESSONS.length)reveal(true);if(given){cover.position.set(0,-1.02,.55);cover.scale.set(1.1,.12,1.1)}

      // ---------- shields, benches' neighbours, straw ----------
      const CH=['key','owl','book','cat','moon','quill','lamp','anchor'],draw={key:c=>{c.beginPath();c.arc(0,-26,17,0,TAU);c.lineWidth=9;c.stroke();c.fillRect(-4,-10,8,56);c.fillRect(4,28,17,7);c.fillRect(4,40,12,6)},owl:c=>{c.beginPath();c.ellipse(0,8,24,36,0,0,TAU);c.fill();c.beginPath();c.moveTo(-24,-18);c.lineTo(-20,-42);c.lineTo(0,-26);c.lineTo(20,-42);c.lineTo(24,-18);c.fill()},book:c=>{c.fillRect(-36,-24,34,48);c.fillRect(2,-24,34,48)},cat:c=>{c.beginPath();c.ellipse(0,20,20,26,0,0,TAU);c.fill();c.beginPath();c.arc(0,-16,16,0,TAU);c.fill();for(const s of [-1,1]){c.beginPath();c.moveTo(s*4,-26);c.lineTo(s*14,-42);c.lineTo(s*17,-20);c.fill()}c.lineWidth=7;c.beginPath();c.arc(26,22,18,.6,3);c.stroke()},moon:c=>{c.beginPath();c.arc(0,0,34,.7,5.6);c.arc(14,0,26,5.3,1,true);c.fill()},quill:c=>{c.save();c.rotate(.6);c.beginPath();c.ellipse(0,-10,11,38,0,0,TAU);c.fill();c.fillRect(-2,20,4,32);c.restore()},lamp:c=>{c.fillRect(-16,-18,32,42);c.fillRect(-22,24,44,7);c.beginPath();c.moveTo(-20,-18);c.lineTo(0,-42);c.lineTo(20,-18);c.fill()},anchor:c=>{c.fillRect(-4,-34,8,68);c.fillRect(-18,-22,36,6);c.lineWidth=8;c.beginPath();c.arc(0,10,28,.3,2.84);c.stroke()}};
      const shape=new THREE.Shape();shape.moveTo(-.32,.4);shape.quadraticCurveTo(0,.45,.32,.4);shape.quadraticCurveTo(.36,-.12,0,-.45);shape.quadraticCurveTo(-.36,-.12,-.32,.4);const sg=new THREE.ShapeGeometry(shape,14),sp=sg.attributes.position,su=sg.attributes.uv;for(let i=0;i<sp.count;i++)su.setXY(i,sp.getX(i)/.72+.5,sp.getY(i)/.92+.5);
      const F=[['#5f7a72','#e4d9b4'],['#e0d6b6','#4c5a70'],['#8a5a44','#ece2c0'],['#4c5a70','#dcc58a'],['#8c7a48','#2f3a36'],['#dcd3b8','#8a5040'],['#6a7652','#ece2c0'],['#55606c','#d8cda6']];
      [[-X+.06,-4,1],[-X+.06,0,1],[-X+.06,4.1,1],[X-.06,-3.9,-1],[X-.06,4.1,-1]].forEach(([x,z,s],i)=>{const m=w.add(i?sg.clone():sg,std(0xffffff,{map:w.tex((c,W,h)=>{c.fillStyle=F[i][0];c.fillRect(0,0,W,h);if(i%3===1){c.fillStyle='rgba(76,90,112,.35)';c.fillRect(W/2,0,W/2,h)}c.strokeStyle=c.fillStyle=F[i][1];c.save();c.translate(W/2,h*.45);c.scale(1.3,1.3);draw[CH[i]](c);c.restore()},200,256),roughness:.85}),x,3.7,z);m.rotation.y=s*Math.PI/2});
      // Long banners between the shelves and either side of the window, each of two colours with the same charges.
      [[-4.65,-Z+.05,0,2],[4.65,-Z+.05,0,5],[-X+.05,-2.05,Math.PI/2,3],[-X+.05,2.1,Math.PI/2,6],[X-.05,-1.95,-Math.PI/2,7],[X-.05,2.1,-Math.PI/2,1]].forEach(([x,z,ry,i])=>{const g=w.group(x,0,z,ry),[a,b]=F[i],m=F[(i+3)%8][0];w.cyl(.025,.025,1.25,oak,0,4.62,.03,g,8).rotation.z=Math.PI/2;const n=x<0&&ry||x>0&&ry?2.35:2.5;w.flat(1.05,n,(c,W,h)=>{c.clearRect(0,0,W,h);c.beginPath();c.moveTo(0,0);c.lineTo(W,0);c.lineTo(W,h*.86);c.lineTo(W*.75,h);c.lineTo(W/2,h*.86);c.lineTo(W/4,h);c.lineTo(0,h*.86);c.closePath();c.save();c.clip();c.fillStyle=a;c.fillRect(0,0,W,h);c.fillStyle=m;c.fillRect(0,h*.45,W,h*.55);c.fillStyle='rgba(20,16,10,.09)';for(let k=0;k<5;k++)c.fillRect(W*(.06+k*.2),0,W*.07,h);c.strokeStyle=b;c.lineWidth=9;c.strokeRect(12,-20,W-24,h*2);c.beginPath();c.moveTo(0,h*.45);c.lineTo(W,h*.45);c.stroke();c.strokeStyle=c.fillStyle=b;for(const [y,k] of [[.23,i],[.65,(i+3)%8]]){c.save();c.translate(W/2,h*y);c.scale(1.75,1.75);draw[CH[k]](c);c.restore()}c.restore()},260,620,0,4.6-n/2,.02,g,{transparent:true,alphaTest:.5})});
      const straw=w.add(new THREE.CylinderGeometry(.6,.66,.1,14),std(0xb09a62,{roughness:1}),6.2,.05,-Z+1.1);void straw;for(let i=0;i<5;i++){const s=w.cyl(.02,.02,2.6-i*.1,oak,5.7+i*.25,1.3,-Z+.2,w.root,8);s.rotation.x=-.06;if(i%2)w.add(new THREE.ConeGeometry(.045,.32,4),steel,5.7+i*.25,2.7-i*.05,-Z+.12)}w.block(6.2,-Z+.25,1.6,.6);
    }
    return {combat};
  }
  window.ATHENAEUM_COMBAT_FURNISHINGS={QUOTES,SOURCE,CARDS,LESSONS,GUARDS,POSES,HARNESS,WEIGHTS,HELMETS,makers};

  // ---------- the room itself ----------
  window.createCombatRoom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,move,analytics,isHolding=()=>false,registerSeat=null,doorKit=null,corridor=null,showPicture=null,furnish=null,book=null,eye=null,pictures='assets/talhoffer/'}=options;
    const DOOR=corridor?.combatDoor||{x:1694,z:-12.17,yaw:Math.PI},ROOM={cx:4900,cz:300,w:18,d:15,h:5.6},PRELOAD=6,KEEP=25;
    const DOOR_LOOK={style:'painted',color:0x4b5d5a,planked:true,fanlight:false,cornice:false,pediment:false,width:1.9,height:3.1};
    const CREDIT='Hans Talhoffer, 1467, the Bavarian State Library’s manuscript (Cod. icon. 394 a), from a scan in the public domain on Wikimedia Commons.';
    const PICTURES={
      'longsword':{x:3,title:'Two with long swords',text:'Hans Talhoffer’s fight book of 1467, made for Count Eberhard of Württemberg. The long sword takes two hands, and the hair takes a good deal of trouble. Each picture has a line or two of writing, for people who already know what is meant.',credit:CREDIT},
      'messer':{x:5.15,title:'With the messer',text:'Talhoffer has some pages for the messer too, the weapon in the book on the stand. One cuts and the other has it. Notice the hand kept behind the back, out of harm’s way.',credit:CREDIT},
      'step-in':{x:7.3,title:'And what comes next',text:'The leaf that follows. He has stepped in and pushed the arm aside at the elbow, and it is all over. Most of the art is in the feet.',credit:CREDIT},
      'lists':{x:-3,title:'In armour, in the lists',text:'A duel in full armour, fenced in with rails. “Der will schiessen mit dem spiess,” says the writing over the one on the right: this one means to throw his spear. The other has seen it, and is waiting behind his own.',credit:CREDIT},
      'shields':{x:-5.15,title:'With the great shield',text:'A duel fought with a shield as tall as a man, spiked at both ends, and a wooden mace. It was a way of settling a case at law. The red crosses are part of the costume.',credit:CREDIT},
      'crossbow':{x:-7.3,title:'On horseback, with a crossbow',text:'Near the end of the book: one with a crossbow, and one with a spear who has thought about it. Neither horse has been asked.',credit:CREDIT}
    };
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    let root=null,time=0,lastNeeded=-1e9,school=null;const owned=[],ours=[],books=[],blockers=[],seatIds=[];
    const own=t=>{owned.push(t);return t},std=(color,extra={})=>own(new THREE.MeshStandardMaterial(PERIOD.paint(THREE,canvasTexture,Object.assign({color,roughness:.8},extra))));
    function add(geometry,material,x,y,z,parent=root){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,m,x,y,z,p)=>add(own(new THREE.BoxGeometry(w,h,d)),m,x,y,z,p);
    const mark=(o,d)=>{o.userData=d;interactables.push(o);ours.push(o);return o},solid=(x,z,w,d)=>blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2});
    const shelfBooks=(ids,key)=>[...new Set([...(arrivals[key]||[]),...ids])].map(id=>findBook(id)).filter(Boolean);
    const catalogue=()=>GROUPS.map(g=>({...g,books:shelfBooks(OWN[g.key],'combat-'+g.key).slice(0,10)}));

    const doorData={type:'combat-door',title:'The Fighting School',author:'A fencing master’s hall in a German town, about 1480. Lessons in the long knife, the harness and the bow. Beginners are asked to duck.',action:'ENTER'};
    function buildDoor(){
      const g=new THREE.Group();g.name='combat-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);const M=(o,d)=>{o.userData=d;interactables.push(o);return o};
      if(!doorKit?.hang(g,{data:doorData,mark:M,...DOOR_LOOK,...(doorKit.readingRoom?{...doorKit.readingRoom('THE FIGHTING SCHOOL','Sword, harness and bow, about 1480'),color:DOOR_LOOK.color}:{})}))M(add(new THREE.BoxGeometry(1.9,3.1,.12),new THREE.MeshStandardMaterial({color:DOOR_LOOK.color}),0,1.55,.06,g),doorData);
      const stone=new THREE.MeshStandardMaterial({color:0xa9a698,roughness:.95}),oak=new THREE.MeshStandardMaterial({color:0x5d4c38,roughness:.8}),steel=new THREE.MeshStandardMaterial({color:0x6c7576,metalness:.55,roughness:.4});
      const piece=(geo,m,x,y,z,rz=0)=>{const p=add(geo,m,x,y,z,g);p.rotation.z=rz;return p};
      // A stone doorway, and two long knives crossed over it on a shield.
      for(const s of [-1,1]){piece(new THREE.BoxGeometry(.28,3.4,.26),stone,s*1.24,1.7,.13);piece(new THREE.BoxGeometry(.36,.2,.32),stone,s*1.24,3.4,.16)}piece(new THREE.BoxGeometry(2.9,.3,.28),stone,0,3.62,.14);
      const crest=new THREE.Mesh(new THREE.CircleGeometry(.44,32),new THREE.MeshStandardMaterial({roughness:.8,map:canvasTexture(PERIOD.print((c,W,H)=>{c.fillStyle='#4c5a70';c.fillRect(0,0,W,H);c.fillStyle='#dcd3b8';c.fillRect(W/2,0,W/2,H);c.translate(W/2,H/2);for(let i=0;i<4;i++){c.fillStyle=i%2?'#8a5a44':'#5f7a72';c.beginPath();c.moveTo(0,0);c.arc(0,0,W*.3,i*Math.PI/2,(i+1)*Math.PI/2);c.fill()}c.strokeStyle='#d8c48c';c.lineWidth=10;c.beginPath();c.arc(0,0,W*.46,0,TAU);c.stroke()}),256,256)}));crest.position.set(0,4.28,.2);g.add(crest);M(crest,doorData);
      for(const s of [-1,1]){const k=new THREE.Group();k.position.set(0,4.28,.24+s*.015);k.rotation.z=s*.95;g.add(k);const b=add(new THREE.BoxGeometry(.075,1.15,.012),steel,0,.25,0,k);void b;add(new THREE.BoxGeometry(.26,.035,.04),oak,0,-.34,0,k);add(new THREE.BoxGeometry(.05,.24,.03),oak,0,-.47,0,k)}
      // A banner on a pole, standing out over the branch, to be seen from the arch.
      const pole=piece(new THREE.CylinderGeometry(.03,.03,1.5,8),oak,-1.75,3.9,.75);pole.rotation.x=Math.PI/2;const cloth=canvasTexture(PERIOD.print((c,W,H)=>{c.fillStyle='#5f7a72';c.fillRect(0,0,W,H);c.fillStyle='#dcd3b8';c.beginPath();c.moveTo(0,H);c.lineTo(W/2,H*.86);c.lineTo(W,H);c.lineTo(W,H*.62);c.lineTo(0,H*.62);c.fill();c.strokeStyle='#e4d9b4';c.lineWidth=8;c.strokeRect(12,12,W-24,H-24);c.lineCap='round';for(const s of [-1,1]){c.save();c.translate(W/2,H*.3);c.rotate(s*.7);c.fillStyle='#ece4cc';c.beginPath();c.moveTo(-8,40);c.lineTo(8,40);c.lineTo(9,-70);c.lineTo(-8,-100);c.fill();c.fillStyle='#3a3026';c.fillRect(-24,38,48,8);c.fillRect(-6,46,12,34);c.restore()}c.fillStyle='#2c3a36';c.textAlign='center';c.font='bold 36px Georgia';c.fillText('THE',W/2,H*.7);c.fillText('FIGHTING',W/2,H*.76);c.fillText('SCHOOL',W/2,H*.82)}),256,512);
      const flag=add(new THREE.PlaneGeometry(1.05,2.05),new THREE.MeshStandardMaterial({map:cloth,side:THREE.DoubleSide,roughness:1}),-1.75,2.88,.83,g);flag.rotation.y=-Math.PI/2;M(flag,doorData);
      // A suit of armour just inside the arch, holding a board: straight ahead of a reader coming up the corridor, on the left.
      const post=corridor?.combatPost;if(post){const a=new THREE.Group();a.name='combat-post';a.position.set(post.x,0,post.z);a.rotation.y=.25;scene.add(a);const put=(geo,m,x,y,z,rx=0,rz=0)=>{const p=add(geo,m,x,y,z,a);p.rotation.set(rx,0,rz);M(p,doorData);return p},turned=pts=>new THREE.LatheGeometry(pts.map(q=>new THREE.Vector2(...q)),18);
        put(new THREE.CylinderGeometry(.36,.4,.12,8),stone,0,.06,0);for(const e of [-1,1]){put(new THREE.CylinderGeometry(.095,.055,.5,12),steel,e*.11,.4,0);put(new THREE.CylinderGeometry(.115,.09,.42,12),steel,e*.115,.84,0);put(new THREE.SphereGeometry(.085,12,8),steel,e*.11,.64,.03);put(new THREE.BoxGeometry(.11,.08,.28),steel,e*.12,.16,.06);put(new THREE.SphereGeometry(.12,12,8),steel,e*.24,1.52,0);put(new THREE.CylinderGeometry(.062,.052,.34,10),steel,e*.29,1.34,.06,-.35,e*.12);put(new THREE.CylinderGeometry(.055,.045,.32,10),steel,e*.25,1.17,.24,-1.25,e*-.3)}
        put(turned([[.25,.86],[.17,1.05],[.16,1.12],[.21,1.34],[.18,1.52],[.1,1.6],[.12,1.66]]),steel,0,.0,0).scale.z=.84;put(turned([[.001,.17],[.08,.15],[.132,.06],[.142,-.03],[.155,-.1]]),steel,0,1.8,0).scale.z=1.18;put(new THREE.BoxGeometry(.19,.016,.02),new THREE.MeshStandardMaterial({color:0x14120f}),0,1.81,.163);
        const board=add(new THREE.PlaneGeometry(.78,.52),new THREE.MeshStandardMaterial({roughness:.9,map:canvasTexture(PERIOD.print((c,W,H)=>{c.fillStyle='#e2d9be';c.fillRect(0,0,W,H);c.strokeStyle='#5f7a72';c.lineWidth=12;c.strokeRect(10,10,W-20,H-20);c.fillStyle='#2c2a22';c.textAlign='center';c.font='bold 46px Georgia';c.fillText('THE FIGHTING',W/2,H*.3);c.fillText('SCHOOL',W/2,H*.47);c.font='italic 32px Georgia';c.fillText('second door on the left',W/2,H*.65);c.lineWidth=9;c.strokeStyle='#8a5040';c.beginPath();c.moveTo(W*.74,H*.81);c.lineTo(W*.27,H*.81);c.lineTo(W*.34,H*.75);c.moveTo(W*.27,H*.81);c.lineTo(W*.34,H*.87);c.stroke()}),480,320)}),0,1.13,.42,a);board.rotation.x=-.12;M(board,doorData);put(new THREE.BoxGeometry(.8,.54,.03),oak,0,1.13,.4,-.12)}}

    function label(text,sub,w,h){return new THREE.Mesh(own(new THREE.PlaneGeometry(w,h)),own(new THREE.MeshStandardMaterial({roughness:.8,map:own(canvasTexture(PERIOD.print((c,W,H)=>{c.fillStyle='#e2d9be';c.fillRect(0,0,W,H);c.strokeStyle='#5d6b5c';c.lineWidth=6;c.strokeRect(9,9,W-18,H-18);c.fillStyle='#2c2a22';c.textAlign='center';c.font='bold 42px Georgia';c.fillText(text,W/2,H*.47);c.font='italic 25px Georgia';c.fillText(sub,W/2,H*.78)}),640,120))})))}
    function shelf(group,geometry,oak){
      if(!group.books.length)return;const per=Math.ceil(group.books.length/2),step=.66,length=Math.max(2.4,per*step+.4),west=group.wall==='west',dir=west?1:-1,wx=ROOM.cx-dir*ROOM.w/2,z=ROOM.cz+group.along;
      box(.05,2.3,length,std(0x5f7068,{roughness:.95}),wx+dir*.2,1.17,z);for(const e of [-1,1])box(.5,2.4,.08,oak,wx+dir*.42,1.2,z+e*(length/2+.03));for(const y of [.1,.6,1.52,2.42])box(.5,.07,length+.12,oak,wx+dir*.42,y,z);box(.46,.46,length,oak,wx+dir*.4,.36,z);
      group.books.forEach((b,i)=>{const row=i<per?1:0,n=row?per:group.books.length-per,col=row?i:i-per,m=add(geometry,own(bookMaterial(b)),wx+dir*.45,row?1.98:1.06,z-dir*(col-(n-1)/2)*step);m.scale.setScalar(.88);m.rotation.order='YXZ';m.rotation.set(-.06,dir*Math.PI/2,0);
        m.userData={type:'book',book:b,loaded:false,shelf:'combat-'+group.key,home:{position:m.position.clone(),quaternion:m.quaternion.clone(),parent:root}};interactables.push(m);ours.push(m);books.push(m)});
      solid(wx+dir*.44,z,.9,length+.3);const sign=label(group.name,group.sub,2.2,.41);sign.position.set(wx+dir*.24,2.8,z);sign.rotation.y=dir*Math.PI/2;root.add(sign);mark(sign,{type:'combat-card',title:group.name.charAt(0)+group.name.slice(1).toLowerCase(),author:group.sub+'.',action:'READ'})}
    function picture(url,mat){try{new THREE.TextureLoader().load(url,t=>{if(!root)return t.dispose?.();t.colorSpace=THREE.SRGBColorSpace;own(t);mat.map=t;mat.color?.set?.(0xe0dac8);mat.needsUpdate=true})}catch(e){}}

    function buildRoom(){
      root=new THREE.Group();root.name='combat-room';scene.add(root);const {cx,cz,w,d,h}=ROOM,plain=std(0xd6d3c6),oak=std(0x7d6a50),grey=std(0x6f6a60);
      const walls=[box(w,h,.3,plain,cx,h/2,cz-d/2),box(.3,h,d,plain,cx-w/2,h/2,cz),box(.3,h,d,plain,cx+w/2,h/2,cz),box(w,h,.3,plain,cx,h/2,cz+d/2)],floor=box(w,.2,d,plain,cx,-.1,cz),ceiling=box(w,.2,d,plain,cx,h+.1,cz);walls[3].userData={wall:true};
      const groups=catalogue();seatIds.push(...groups.flatMap(g=>g.books.map(b=>b.id)));const geometry=own(new THREE.BoxGeometry(.6,.86,.12));for(const g of groups)shelf(g,geometry,oak);
      // Two iron hoops of candles: the room's two lights.
      const iron=std(0x3f4443,{metalness:.3,roughness:.6}),wax=std(0xe9e1c8),flame=own(new THREE.MeshStandardMaterial({color:0xffe2a8,emissive:0xffb95e,emissiveIntensity:1.6}));for(const x of [-4.4,4.4]){const g=new THREE.Group();g.position.set(cx+x,4.05,cz+.2);root.add(g);add(own(new THREE.TorusGeometry(.75,.03,6,36)),iron,0,0,0,g).rotation.x=Math.PI/2;add(own(new THREE.CylinderGeometry(.015,.015,1.7,5)),iron,0,.85,0,g);for(let i=0;i<8;i++){const a=i/8*TAU;add(own(new THREE.CylinderGeometry(.03,.03,.16,8)),wax,Math.cos(a)*.75,.1,Math.sin(a)*.75,g);const f=add(own(new THREE.ConeGeometry(.022,.09,8)),flame,Math.cos(a)*.75,.23,Math.sin(a)*.75,g);void f}
        const light=new THREE.PointLight(0xffe8cc,8.5,30,1.25);light.position.set(0,-.35,0);g.add(light)}
      // The way out.
      const exit=new THREE.Group();exit.position.set(cx,0,cz+d/2-.17);exit.rotation.y=Math.PI;root.add(exit);const exitData={type:'combat-exit',title:'The Long Corridor',author:'Back through the stone doorway to the north branch, and so to the Grand Hall.',action:'LEAVE'};
      if(!doorKit?.hang(exit,{data:exitData,mark,...DOOR_LOOK,label:'THE LONG CORRIDOR',onward:'towards the Grand Hall'}))mark(box(1.9,3.1,.12,oak,0,1.55,.06,exit),exitData);
      const stone=std(0xb0ad9f,{roughness:.95});for(const s of [-1,1])box(.26,3.3,.2,stone,s*1.22,1.65,.1,exit);box(2.7,.26,.2,stone,0,3.42,.1,exit);
      // The fight book, open on a sloping stand, facing the way in.
      {const g=new THREE.Group();g.position.set(cx-3.4,0,cz+3.5);g.rotation.y=.32;root.add(g);box(.34,.95,.3,grey,0,.47,0,g);box(1,.1,.7,grey,0,.05,0,g);const slope=new THREE.Group();slope.position.set(0,1.1,0);slope.rotation.x=.55;g.add(slope);box(1.5,.07,1.02,oak,0,0,0,slope);box(1.5,.09,.06,oak,0,.06,.5,slope);const pigskin=std(0xcdbd97);box(1.24,.07,.92,pigskin,0,.06,-.01,slope);
        const data={type:'combat-book',title:'The Art of the Messer, in facsimile',author:'Johannes Lecküchner, priest and fencer, 1478: the manuscript in Heidelberg, open at the arms of the Count Palatine. Pages of it here on board leaves, and every page of it a button away.',action:'OPEN'};
        for(const [s,key] of [[-1,'001v'],[1,'002r']]){const mat=own(new THREE.MeshStandardMaterial({color:0xd8ccac,roughness:.95}));const p=add(own(new THREE.PlaneGeometry(.585,.86)),mat,s*.295,.112,-.01,slope);p.rotation.x=-Math.PI/2;p.rotation.y=s*.03;mark(p,data);picture(`assets/fight/${key}-case.jpg`,mat)}
        const pane=own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));mark(box(1.6,.7,1.1,pane,0,.1,0,slope),data);solid(cx-3.4,cz+3.5,1.4,1.1);const plate=label('THE ART OF THE MESSER','Heidelberg, 1478. Please turn the pages',1.05,.2);plate.position.set(0,.72,.36);g.add(plate);mark(plate,data)}
      // Six leaves of Talhoffer's on the south wall, and a bench under each pair.
      for(const [key,p] of Object.entries(PICTURES)){const g=new THREE.Group();g.position.set(cx+p.x,2.35,cz+d/2-.2);g.rotation.y=Math.PI;root.add(g);const data={type:'combat-picture',picture:key,title:p.title,author:'Hans Talhoffer’s fight book, 1467.',action:'LOOK CLOSELY'};mark(box(1.9,1.4,.05,oak,0,0,0,g),data);const mat=own(new THREE.MeshStandardMaterial({color:0xcfc4a6,roughness:.9}));mark(add(own(new THREE.PlaneGeometry(1.76,1.26)),mat,0,0,.03,g),data);picture(`${pictures}${key}-case.jpg`,mat)}
      for(const x of [-5.6,5.6]){const g=new THREE.Group();g.position.set(cx+x,0,cz+d/2-.6);g.rotation.y=Math.PI;root.add(g);const parts=[box(2.2,.09,.5,oak,0,.46,.1,g)];for(const e of [-.9,.9])parts.push(box(.1,.44,.44,grey,e,.22,.1,g));for(const m of parts)ours.push(m);registerSeat?.(parts,g,new THREE.Vector3(0,1.18,.12),Math.PI+Math.PI,{title:'A bench for those who have been hit',author:'Sit down, and read one of the school’s books until the room stops moving.',bookIds:seatIds});solid(cx+x,cz+d/2-.6,2.3,.7)}
      school=furnish?.({root,room:ROOM,own,mark,block:solid,player,walls,floor,ceiling,bookMaterial,findBook,eye,openFight:()=>openFight()})||null;
    }
    const openFight=()=>{if(book)book.open();else showNotice('The fight book is away with the binder tonight.',4)};

    const contains=(x,z)=>Math.abs(x-ROOM.cx)<ROOM.w/2&&Math.abs(z-ROOM.cz)<ROOM.d/2,floorAt=(x,z)=>contains(x,z)?0:null;
    function allowed(x,z){const r=player.radius||.42;return contains(x,z)&&Math.abs(x-ROOM.cx)+r<=ROOM.w/2-.25&&Math.abs(z-ROOM.cz)+r<=ROOM.d/2-.25&&!blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}
    function enter(){activate();move(ROOM.cx,ROOM.cz+ROOM.d/2-1.3,0);playSample?.('doorOpen',.8,.75);showNotice('The Fighting School, about 1480. Five lessons, in any order: the two scholars in the sand, the harness, the balance, the quintain and the bow. The master’s book is on the stand to your left.',11);analytics?.track('Room Explored',{room:'combat'})}
    function leave(){const at=corridor?.standBefore?.(DOOR)||{x:DOOR.x,z:DOOR.z-2.2,yaw:0};move(at.x,at.z,at.yaw);playSample?.('doorOpen',.8,.8);showNotice('The Long Corridor’s north branch again; the arch back to the corridor is just to your right.',5)}
    function interact(object){const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('combat-'))return false;
      if(data.type==='combat-door')through(data,enter);else if(data.type==='combat-exit')through(data,leave);else if(data.type==='combat-book')openFight();
      else if(data.type==='combat-picture'){const p=PICTURES[data.picture];if(showPicture)showPicture({kicker:'THE FIGHTING SCHOOL',title:p.title,src:`${pictures}${data.picture}.jpg`,caption:p.text,credit:p.credit});else showNotice(`${p.title}: ${p.text}`,12)}
      else showNotice(`${data.title}: ${data.author}`,7);return true}
    function activate(){if(!root)buildRoom();lastNeeded=time}
    function unload(){if(!root)return;root.traverse?.(o=>{if(o.isLight)o.userData.freed=true});root.removeFromParent();root=null;school=null;for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);for(const t of owned.splice(0))t.dispose?.();ours.length=books.length=blockers.length=seatIds.length=0}
    function update(t){const dt=Math.min(.1,Math.max(0,t-time));time=t;const {x,z}=player.pos,inside=contains(x,z),near=Math.hypot(x-DOOR.x,z-DOOR.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(root&&(inside||near))school?.update(t,dt)}
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,door:DOOR,room:ROOM,groups:GROUPS,own:OWN,pictures:PICTURES,get built(){return !!root},get books(){return books.slice()},get school(){return school},zoneAt:(x,z)=>contains(x,z)?'combat-room':null};
  };
})();
