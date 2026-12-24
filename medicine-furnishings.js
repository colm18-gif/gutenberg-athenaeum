// The Medicine Room furnished (23 December 2026, the owner's wish: it was three long, half-empty shelves and a glass case).
// Everything comes out of a book on the room's own shelves, and most of it is there to be used:
//   the thinking skeleton of the Fabrica, page 164, leaning on its tomb, who looks up when a reader comes near;
//   Harvey's circulation, on an old engraving: START THE HEART and the blood goes round;
//   the Broad Street pump: pump it, then take off the handle, and Snow's own table of attacks finishes itself;
//   a solar microscope that throws Leeuwenhoek's little animals on the wall, three slides of them;
//   Miss Nightingale's sickroom, whose window wants opening;
//   an apothecary's wall of drawers and a dial, WHAT AILS YOU?, answered by two authorities who do not agree;
//   a doctor's red lamp and its night bell; the letter that let Elizabeth Blackwell in; a pot of foxgloves.
// The secret is the corner closet: something in it raps three times. Three knocks in answer, and it opens on the
// Gold-Headed Cane, who tells the story of its five doctors (found for good, athenaeum-medicine-cane; ?cane).
// All drawn: no files, and no light of its own. Every quotation is checked by medicine-furnishings.test.cjs.
(function(){
  'use strict';
  const PERIOD=window.ATHENAEUM_PERIOD||{colour:c=>c,print:d=>d,paint:(T,k,o)=>o};// period-finish.js: old pigments and prints
  const SOURCE={67065:'William Harvey, On the Motion of the Heart and Blood, 1628',72894:'John Snow, On the Mode of Communication of Cholera, 1855',77842:'Paul de Kruif, Microbe Hunters, 1926',12439:'Florence Nightingale, Notes on Nursing, 1859',
    423:'Arthur Conan Doyle, Round the Red Lamp, 1894',65496:'Elizabeth Blackwell, Pioneer Work, 1895',24886:'William Withering, An Account of the Foxglove, 1785',53557:'William Macmichael, The Gold-Headed Cane, 1827',49513:'Nicholas Culpeper, The Complete Herbal, 1653',64207:'Celsus, Of Medicine',74359:'William Buchan, Domestic Medicine, 1769',10800:'Robert Burton, The Anatomy of Melancholy, 1621'};
  // [the book, the words], and each card's title and text, with % for the words
  const QUOTES={
    heart:[67065,'a motion, as it were, in a circle'],
    pump:[72894,'the handle of the pump was removed on the following day'],
    lens:[77842,'There are little animals in this rain water'],
    window:[12439,'to keep the air he breathes as pure as the external air, without chilling him'],
    lamp:[423,'It is the usual sign of the general practitioner in England'],
    letter:[65496,'to every branch of scientific education the door should be open equally to all'],
    foxglove:[24886,'the active herb could be no other than the Foxglove'],
    cane:[53557,'When I was deposited in a corner closet of the Library']
  };
  const CARDS={
    bones:['The thinking skeleton','It is page 164 of the Fabrica, come out of the book: a skeleton leaning on a tomb with one hand on a skull, thinking it over. The words on the tomb mean that genius lives on, and all else is death’s. It has been at it since 1543, and looks up if anybody comes near.'],
    heart:['Harvey’s circle','For fourteen centuries doctors had followed Galen, who taught that the body made its blood from food and used it up. Harvey reckoned how much the heart sends out in half an hour, found it was more than the whole body holds, and began to wonder whether there might not be “%”. Bright red goes out, dark comes home.'],
    pump:['The pump in Broad Street','On 7 September 1854 Dr Snow told the parish Guardians that the cholera around Golden Square was in the water of one pump, and “%”. The board gives his own count of the attacks. They were falling already, as he was the first to say: people had fled, and it was “impossible to decide whether the well still contained the cholera poison in an active state”.'],
    lens:['Leeuwenhoek’s little animals','He was a draper in Delft who ground his own lenses and looked at everything. “%,” he calls to his daughter, in de Kruif’s telling. In the scrapings from his teeth he found some that went by “with the stately carriage of bishops in procession”. The third slide is Robert Koch’s, two centuries later: the comma that gives people cholera.'],
    window:['The first rule of nursing','Miss Nightingale puts it before everything else, and has it printed in capitals: “%.” Without that, she says, all the rest you can do for him is as nothing.'],
    lamp:['A doctor’s red lamp','Conan Doyle was a doctor before he was anything else, and called his medical stories after it. “%,” he explained to a friend in America. The first story begins at two in the morning, with the narrator kicking the doctor. He was being born.'],
    letter:['A letter from Geneva, New York','Every other medical school had turned Elizabeth Blackwell down. The professors at Geneva put it to the students, and on 20 October 1847 the whole class resolved “that %”. She came, and graduated in 1849. She had the resolution copied on parchment.'],
    foxglove:['Foxgloves','In 1775 William Withering was asked about a cure for the dropsy, long kept a secret by an old woman in Shropshire. It was made of twenty or more herbs, but he could see that “%”. He spent ten years finding the dose. Every part of the plant is poisonous, so these are paper.'],
    cane:['The Gold-Headed Cane','It belonged in turn to five famous physicians, and Mrs Baillie gave it to the College of Physicians. “%,” it begins, a little stiffly, and then tells everything it overheard. The arms of all five are engraved on its head. It is still at the College, in London.']
  };
  // What ails you? Two authorities for each, from the shelves.
  const AILMENTS=[
    ['HICCUPS',[[74359,'The hiccup may be removed by taking vinegar','Dr Buchan'],[64207,'A hiccough is cured by sneezing','Celsus']]],
    ['BALDNESS',[[49513,'Bees being burnt to ashes, and a lye made with the ashes, trimly decks a bald head being washed with it','Culpeper'],[64207,'no remedy whatever can prevent the heads of some people from becoming bald by age','Celsus']]],
    ['NO SLEEP',[[64207,'Sleep is procured by the poppy, lettuce, especially the summer kind','Celsus'],[12439,'If he is roused out of his first sleep, he is almost certain to have no more sleep','Miss Nightingale, who would like everyone to be quiet']]],
    ['NIGHTMARES',[[49513,'a melancholy vapour made thin by excessive drinking strong liquor','Culpeper'],[74359,'it is rather a nervous affection, and arises chiefly from indigestion','Dr Buchan']]],
    ['LOW SPIRITS',[[49513,'It makes the heart merry, drives away melancholy','Culpeper, of the red dead-nettle'],[10800,'Be not solitary, be not idle','Burton, at the end of a very long book']]],
    ['TOO MUCH READING',[[74359,'Thinking, like every thing else, when carried to extreme, becomes a vice','Dr Buchan'],[74359,'mixing in cheerful company, active diversions, or the like','Dr Buchan again, on what to do about it']]]
  ];
  // The Cane, on the five who carried it: each in its own words.
  const OWNERS=[['Dr Radcliffe','kind, generous, and social in the highest degree'],['Dr Mead','I passed into the hands of an accomplished scholar'],['Dr Askew','had been in his youth a great traveller'],['Dr Pitcairn','the College of Physicians hastened to adopt him'],['Dr Baillie','he expressed himself with great clearness']];
  // Snow's Table I: fatal attacks a day from 29 August to 15 September 1854. The handle came off on the 8th, the eleventh bar.
  const ATTACKS=[1,8,56,143,116,54,46,36,20,28,12,11,5,5,1,3,0,1],HANDLE=10;
  const SLIDES=[['Rain water','“%!” Leeuwenhoek had them out of a pot in his garden.',[77842,'There are little animals in this rain water']],['The scrapings of a Dutchman’s teeth','Some “whirled through the water like violently animated %”.',[77842,'corkscrews']],['Cholera, Dr Koch’s slide','“a curious microbe %”, he found it in India, in 1884.',[77842,'shaped like a comma']]];
  const HERBS=['ROSEMARY','RUE','SAGE','BETONY','VERVAIN','WORMWOOD','COMFREY','BORAGE','FENNEL','MUGWORT','YARROW','SELF-HEAL','TANSY','HYSSOP','LOVAGE','BUGLE','ANGELICA','MALLOW','BALM','PLANTAIN','SORREL','VALERIAN','CENTAURY','FEVERFEW','EYEBRIGHT'];
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ease=u=>{u=clamp(u);return u*u*(3-2*u)};
  const seeded=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};

  window.createMedicineFurnishings=function(options){
    const {THREE,parent,room,MAT={},own,mark,block:blockAt,canvasTexture,player,showNotice=()=>{},showCard,openBook,openFabrica=()=>{},sound=()=>{},tone=()=>{},calm=()=>false,storage=null,shown=false}=options;
    const root=new THREE.Group();root.name='medicine-furnishings';root.position.set(room.cx,0,room.cz);parent.add(root);
    const X=room.w/2-.17,Z=room.d/2-.17,kept=new Set(),hold=thing=>{if(thing&&!kept.has(thing)){kept.add(thing);own(thing)}return thing};
    const std=(color,extra={})=>hold(new THREE.MeshStandardMaterial(PERIOD.paint(THREE,canvasTexture,Object.assign({color,roughness:.75},extra))));
    const brass=MAT.brass||std(0xc79a4a,{metalness:.5,roughness:.35}),dark=MAT.darkWood||std(0x2c1a10),iron=std(0x2b3133,{metalness:.4,roughness:.55}),bone=std(0xd9cdae,{roughness:.8}),black=std(0x14110f,{roughness:.95}),linen=std(0xe4e2d8,{roughness:.95}),stone=std(0x8f938c,{roughness:.95}),green=std(0x2f5a48,{roughness:.8}),
      clear=hold(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
    const add=(geo,mat,x,y,z,p=root)=>{const m=new THREE.Mesh(hold(geo),mat);m.position.set(x,y,z);p.add(m);return m};
    const box=(w,h,d,mat,x,y,z,p)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,p);
    const cyl=(a,b,h,mat,x,y,z,p,seg=14)=>add(new THREE.CylinderGeometry(a,b,h,seg),mat,x,y,z,p);
    const ball=(r,mat,x,y,z,p,sx=1,sy=1,sz=1)=>{const m=add(new THREE.SphereGeometry(r,16,12),mat,x,y,z,p);m.scale.set(sx,sy,sz);return m};
    const curve=(pts,closed=false)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p)),closed);
    const tube=(pts,r,mat,p,seg=20)=>add(new THREE.TubeGeometry(curve(pts),seg,r,7),mat,0,0,0,p);
    const group=(x,y,z,ry=0,p=root)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;p.add(g);return g};
    const picture=(draw,w,h)=>hold(canvasTexture(PERIOD.print(draw),w,h));
    const flat=(w,h,draw,pw,ph,x,y,z,p,glow=.12)=>{const map=picture(draw,pw,ph);return add(new THREE.PlaneGeometry(w,h),std(0xa09c90,{map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:glow,roughness:.85}),x,y,z,p)};
    const live=o=>{o.traverse(m=>{m.userData.performanceDynamic=true;m.userData.noDetailCull=true});return o};
    const many=(geo,mat,n,p=root)=>{const m=new THREE.InstancedMesh(hold(geo),mat,n);m.frustumCulled=false;hold(m);p.add(m);return m};
    const block=(x,z,w,d)=>blockAt(room.cx+x,room.cz+z,w,d);
    const near=(x,z,r)=>Math.hypot(player.pos.x-room.cx-x,player.pos.z-room.cz-z)<r;
    const glowMap=picture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,1,W/2,H/2,W/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,W,H)},64,64);
    const glow=(size,color,opacity,x,y,z,p=root)=>{const s=new THREE.Sprite(hold(new THREE.SpriteMaterial({map:glowMap,color,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending})));s.scale.set(size,size,1);s.position.set(x,y,z);s.raycast=()=>{};/* the focus ray has no camera, which a sprite's own raycast needs */p.add(s);return s};
    const plaque=(line,sub,w,h,x,y,z,p)=>flat(w,h,(c,W,H)=>{c.fillStyle='#1f3029';c.fillRect(0,0,W,H);c.strokeStyle='#cfa65a';c.lineWidth=5;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#f3e2b4';c.textAlign='center';c.font='bold 44px Georgia';c.fillText(line,W/2,sub?58:H/2+15);if(sub){c.font='italic 28px Georgia';c.fillText(sub,W/2,100)}},512,sub?124:88,x,y,z,p,.3);
    const ticks=[],picks=[];let T=0,DT=0;
    const keep=(k,v)=>{try{storage?.setItem(k,v)}catch{}},had=k=>{try{return storage?.getItem(k)||''}catch{return ''}};

    // A thing with a card. If it has a use, it is used first, and for a while after that it can be looked at.
    const words=k=>CARDS[k][1].replace('%',QUOTES[k]?.[1]||'');
    const card=k=>{if(k==='bones'){showCard?.({kicker:'ANDREAS VESALIUS',title:CARDS.bones[0],text:CARDS.bones[1],note:'De humani corporis fabrica, Basel, 1543.',label:'Open the Fabrica',go:openFabrica});return}
      const [id,q]=QUOTES[k];showCard?.({kicker:SOURCE[id].split(', ')[0].toUpperCase(),title:CARDS[k][0],text:words(k),note:SOURCE[id]+'.',label:'Read it in the book',go:()=>openBook?.(id,q)})};
    const pick=(meshes,k,action='LOOK',use=null,title=CARDS[k]?.[0],author)=>{const p={key:k,action,use,ready:!!use,rest:0,meshes:[].concat(meshes)};p.data={type:'medicine-use',key:k,title,author:author??(QUOTES[k]?'From '+SOURCE[QUOTES[k][0]].replace(/^[^,]+, /,''):''),action,pick:p,performanceDynamic:true,noDetailCull:true};for(const m of p.meshes)mark(m,p.data);picks.push(p);return p};
    const looked=(p,seconds=25)=>{p.ready=false;p.rest=seconds;p.data.action='LOOK'};
    const say=(p,action)=>{p.action=action;p.data.action=action};

    // Bones: one InstancedMesh of cylinders and one of balls for each part that moves as one.
    function bones(list,balls,p){const up=new THREE.Vector3(0,1,0),a=new THREE.Vector3(),b=new THREE.Vector3(),v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3(),m=new THREE.Matrix4();
      const rods=many(new THREE.CylinderGeometry(1,1,1,7),bone,list.length,p),ends=many(new THREE.SphereGeometry(1,10,8),bone,balls.length,p);
      list.forEach(([p1,p2,r],i)=>{a.set(...p1);b.set(...p2);v.subVectors(b,a);const n=v.length();q.setFromUnitVectors(up,v.normalize());m.compose(a.add(b).multiplyScalar(.5),q,s.set(r,n,r));rods.setMatrixAt(i,m)});
      balls.forEach(([x,y,z,r,sy=1,sz=1],i)=>{m.compose(a.set(x,y,z),q.identity(),s.set(r,r*sy,r*sz));ends.setMatrixAt(i,m)});return [rods,ends]}
    // A skull, facing +z, its neck at the origin.
    function skull(p,k=1){const g=group(0,0,0,0,p);g.scale.setScalar(k);ball(.098,bone,0,.135,-.012,g,.86,.95,1.12);box(.1,.075,.06,bone,0,.07,.07,g);ball(.03,bone,-.045,.09,.066,g);ball(.03,bone,.045,.09,.066,g);const jaw=box(.085,.028,.075,bone,0,.008,.056,g);
      for(const s of [-1,1])ball(.027,black,s*.036,.118,.084,g,1,.95,.6);const nose=add(new THREE.ConeGeometry(.014,.032,3),black,0,.08,.099,g);nose.scale.z=.4;
      const teeth=flat(.078,.03,(c,W,H)=>{c.fillStyle='#e6dcc0';c.fillRect(0,0,W,H);c.fillStyle='#2a2018';c.fillRect(0,H*.46,W,4);for(let i=0;i<=8;i++)c.fillRect(i*W/8-1,0,3,H)},128,48,0,.033,.1015,g);return {g,jaw,teeth}}

    // ---------- the thinking skeleton, page 164 ----------
    {const g=group(-4.35,0,-1.7),tomb=group(1.0,0,0,0,g);
      box(1.2,.1,.86,stone,0,.05,0,tomb);const body=box(1.04,.86,.7,stone,0,.53,0,tomb);box(1.14,.05,.8,stone,0,.93,0,tomb);box(1.24,.07,.9,stone,0,1.0,0,tomb);
      flat(.86,.6,(c,W,H)=>{c.fillStyle='#9a9d95';c.fillRect(0,0,W,H);c.strokeStyle='#5c605a';c.lineWidth=8;c.strokeRect(14,14,W-28,H-28);c.lineWidth=2;c.strokeRect(28,28,W-56,H-56);c.fillStyle='#2c2f2c';c.textAlign='center';c.font='italic 46px Georgia';c.fillText('VIVITVR INGENIO,',W/2,H*.36);c.font='italic 36px Georgia';c.fillText('CAETERA MORTIS',W/2,H*.58);c.fillText('ERVNT.',W/2,H*.76)},512,358,0,.5,.353,tomb);
      const rods=[],ends=[],rod=(a,b,r)=>rods.push([a,b,r]),chain=(pts,r)=>pts.slice(1).forEach((b,i)=>{rod(pts[i],b,r);ends.push([...b,r*1.55])});
      // The spine, bent over; the pelvis; the ribs, each a hoop from the spine to the breastbone.
      const spine=curve([[0,.93,0],[-.05,1.08,0],[-.07,1.24,0],[-.03,1.4,0],[.05,1.52,0],[.09,1.565,0]]);for(let i=0;i<=22;i++){const p=spine.getPoint(i/22);ends.push([p.x,p.y,p.z,.026-.0004*i,.62,1.15])}
      for(const s of [-1,1]){rod([-.03,.99,0],[.03,.99,s*.12],.03);ends.push([.0,.97,s*.09,.075,.9,.55]);rod([.03,.98,s*.13],[.05,.88,s*.03],.018);rod([-.02,.95,s*.1],[0,.86,s*.06],.02)}
      for(let i=0;i<10;i++){const u=i/9,back=spine.getPoint(.36+.42*u),rx=.115+.03*Math.sin(u*2.6),rz=.135-.045*u*u,drop=.055;for(const s of [-1,1]){let last=null;for(let j=0;j<=7;j++){const a=Math.PI*j/7*(i<2?.72:1),p=[back.x+rx*(1-Math.cos(a)),back.y-drop*(1-Math.cos(a))*.7,s*rz*Math.sin(a)];if(last)rod(last,p,.0085);last=p}}}
      {const lo=spine.getPoint(.45),hi=spine.getPoint(.78);rod([lo.x+.26,lo.y-.07,0],[hi.x+.235,hi.y-.07,0],.017);for(const s of [-1,1]){rod([hi.x+.23,hi.y-.05,0],[.03,1.45,s*.17],.012);rod([-.06,1.45,s*.09],[-.07,1.31,s*.12],.03);rod([-.06,1.45,s*.09],[.02,1.45,s*.18],.014)}}
      chain([[.01,.91,.11],[.13,.5,.1],[.03,.075,.12]],.021);chain([[.01,.91,-.11],[.07,.49,-.05],[-.13,.08,.03]],.021);rod([.15,.48,.12],[.05,.08,.14],.01);rod([.09,.47,-.03],[-.11,.09,.05],.01);
      for(const [x,z,lift] of [[.03,.12,0],[-.13,.03,.02]]){ends.push([x-.04,.035,z,.028]);for(let i=0;i<5;i++)rod([x-.01,.055+lift,z+(i-2)*.008],[x+.17-.012*Math.abs(i-1),.016,z+(i-2)*.021],.0075)}
      chain([[.02,1.44,.18],[.36,1.16,.23],[.62,1.2,.19]],.017);rod([.36,1.17,.25],[.62,1.215,.2],.009);chain([[.02,1.44,-.18],[.52,1.06,-.16],[.31,1.45,-.06]],.017);rod([.53,1.07,-.14],[.33,1.45,-.04],.009);
      for(let i=0;i<4;i++){const z=-.075+i*.018;rod([.31,1.45,z],[.25,1.51,z+.008],.0075);rod([.25,1.51,z+.008],[.205,1.49,z+.012],.0065)}
      const [frame]=bones(rods,ends,g);
      // The hand that lies on the skull: its fingers tap.
      const hand=group(.62,1.2,.19,0,g),fingers=[];for(let i=0;i<5;i++)fingers.push([[0,0,(i-2)*.008],[.1,.075,(i-2)*.02-.05],.0075],[[.1,.075,(i-2)*.02-.05],[.185,.055-.012*Math.abs(i-2),(i-2)*.028-.07],.0065]);bones(fingers,[[0,0,0,.024]],hand);live(hand);
      const other=skull(g,1.02);other.g.position.set(.8,1.045,.08);other.g.rotation.y=.9;
      const neck=group(.1,1.555,0,Math.PI/2,g);neck.rotation.order='YXZ';skull(neck,1);live(neck);
      const hit=box(.75,1.75,.6,clear,.12,.9,0,g);pick([hit,body,frame],'bones','LOOK',null,CARDS.bones[0],'From the Fabrica of Vesalius, page 164');block(-4.2,-1.7,.95,.75);block(-3.35,-1.7,1.24,.95);
      let look=0;ticks.push(()=>{const dx=player.pos.x-room.cx+4.25,dz=player.pos.z-room.cz+1.7,here=Math.hypot(dx,dz)<3.4&&dx>-1.6,k=1-Math.exp(-DT*2.2);look+=((here?1:0)-look)*k;const want=clamp(Math.atan2(dx,dz),-.35,2.6);
        neck.rotation.y+=((here?want:Math.PI/2)-neck.rotation.y)*k;neck.rotation.x=.42*(1-look)-.06*look+.015*Math.sin(T*.8);hand.rotation.z=calm()||look>.3?0:.05*Math.max(0,Math.sin(T*5))*(Math.sin(T*.6)>.55?1:0)})}

    // ---------- Harvey's circulation ----------
    {const g=group(5.15,2.35,-Z+.02),W=2.3,H=3.5;box(W+.16,H+.16,.07,dark,0,0,.02,g);
      // Each loop leaves the heart red and comes home blue: out to a place in the body, and back beside itself.
      const OUT={head:[[.03,.62],[.05,.95],[.03,1.2],[.0,1.38]],left:[[.03,.62],[.25,.75],[.44,.45],[.56,.06],[.67,-.22]],right:[[.0,.62],[-.25,.75],[-.44,.45],[-.56,.06],[-.67,-.22]],legL:[[.03,.5],[.05,.05],[.18,-.35],[.24,-.95],[.24,-1.5]],legR:[[.03,.5],[.02,.05],[-.14,-.35],[-.22,-.95],[-.22,-1.5]]},LUNG={a:[[.03,.6],[.2,.72],[.27,.5]],b:[[-.02,.6],[-.2,.72],[-.27,.5]]};
      const loop=(pts,off)=>{const back=pts.slice().reverse().map(([x,y])=>[x+off,y-.03]);return curve([[.03,.55,.09],...pts.map(([x,y])=>[x,y,.09]),...back.map(([x,y])=>[x,y,.09])],true)};
      const loops=[...Object.entries(OUT).map(([k,p])=>[loop(p,k==='right'||k==='legR'?.075:-.075),false,k==='head'?6:9]),...Object.values(LUNG).map((p,i)=>[loop(p,i?.07:-.07),true,4])];
      const at=(x,y,w,h)=>[(x+W/2)/W*w,(H/2-y)/H*h];
      // A copperplate, not a chart: a figure in brown ink on old paper, hatched down one side, in a landscape such as Vesalius
      // stood his figures in, with the vessels coloured by hand. (It was a man of glass on black until the owner found him out
      // of keeping with the rest of the library, 24 December 2026.)
      const face=flat(W,H,(c,w,h)=>{const q=seeded(1628),ink='#4a3320',paper='#f3e9cc',k=w/W,P=(x,y)=>at(x,y,w,h);c.fillStyle=paper;c.fillRect(0,0,w,h);
        for(let n=0;n<26;n++){const x=q()*w,y=q()*h,a=30+q()*110,g=c.createRadialGradient(x,y,2,x,y,a);g.addColorStop(0,'rgba(140,100,50,.12)');g.addColorStop(1,'rgba(140,100,50,0)');c.fillStyle=g;c.fillRect(x-a,y-a,a*2,a*2)}
        c.strokeStyle=c.fillStyle=ink;c.lineCap=c.lineJoin='round';c.lineWidth=4;c.strokeRect(24,24,w-48,h-48);c.lineWidth=1.5;c.strokeRect(33,33,w-66,h-66);
        const line=(pts,t,al=1)=>{c.globalAlpha=al;c.lineWidth=t;c.beginPath();pts.forEach(([x,y],n)=>{const p=P(x,y);n?c.lineTo(...p):c.moveTo(...p)});c.stroke();c.globalAlpha=1};
        // hills, a town a long way off, and the ground he stands on
        for(const [y,a,f] of [[-.72,.13,4],[-.98,.09,6]]){const pts=[];for(let x=-1.02;x<=1.03;x+=.05)pts.push([x,y+a*Math.sin(x*f+y*9)+.03*Math.sin(x*17)]);line(pts,2,.75);for(const [x,v] of pts)for(let n=0;n<3;n++)line([[x+n*.017,v-.02-n*.012],[x+n*.017+.03,v-.1-n*.03]],1.1,.4)}
        for(const [x,b] of [[-.86,.1],[-.8,.17],[-.75,.08],[.82,.11],[.88,.07]])line([[x-.02,-.68],[x-.02,-.68+b],[x,-.63+b],[x+.02,-.68+b],[x+.02,-.68]],1.6,.7);
        for(let n=0;n<150;n++){const x=-1+q()*2,y=-1.62+q()*.36;line([[x,y],[x+.05+q()*.1,y+.004]],1.2,.42)}for(let n=0;n<26;n++)line([[.22+n*.022,-1.56+.01*Math.sin(n)],[.36+n*.024,-1.5]],1.6,.55);
        // the man: each part a run of rounds, drawn once in ink a little large and once in paper
        const M=v=>v.map(([x,y,t])=>[-x,y,t]),arm=[[.29,.72,.115],[.44,.42,.085],[.5,.2,.072],[.6,-.02,.068],[.68,-.25,.045],[.71,-.35,.058],[.75,-.47,.022]],leg=[[.14,-.18,.18],[.2,-.5,.142],[.21,-.82,.092],[.23,-1.03,.105],[.23,-1.4,.055],[.26,-1.5,.062],[.39,-1.555,.036]],
          parts=[leg,M(leg),arm,M(arm),[[-.29,.73,.11],[0,.77,.12],[.29,.73,.11]],[[0,.7,.24],[0,.5,.285],[0,.2,.235],[0,0,.25],[0,-.14,.285]],[[0,.8,.095],[0,1.04,.085]],[[0,1.16,.115],[0,1.23,.15],[0,1.33,.165]]],
          along=(v,go)=>{for(let n=0;n<v.length-1;n++){const [a,b]=[v[n],v[n+1]];for(let u=0;u<1;u+=.03){const e=u*u*(3-2*u);go(a[0]+(b[0]-a[0])*u,a[1]+(b[1]-a[1])*u,a[2]+(b[2]-a[2])*e,b[0]-a[0],b[1]-a[1])}}},
          round=(x,y,t)=>{const p=P(x,y);c.beginPath();c.arc(p[0],p[1],t*k,0,Math.PI*2);c.fill()};
        for(const [col,more] of [[ink,.009],['#fdf6e0',0]]){c.fillStyle=col;for(const v of parts)along(v,(x,y,t)=>round(x,y,t+more))}
        c.strokeStyle=ink;for(const v of parts){let n=0;along(v,(x,y,t,dx,dy)=>{const flat_=Math.abs(dx)>Math.abs(dy);if(n++%2)return;line(flat_?[[x,y-t*.5],[x+.012,y-t*.94]]:[[x+t*.36,y-.012],[x+t*.7,y-.004],[x+t*.95,y+.016]],1.3,.55);if(n%4===1&&!flat_)line([[x-t*.95,y+.01],[x-t*.66,y-.002]],1.1,.4)})}
        // chest, ribs, knees and face, in a few strokes each
        for(const e of [-1,1]){line([[e*.02,.5],[e*.1,.455],[e*.2,.47],[e*.25,.55]],1.6,.6);for(let n=0;n<4;n++)line([[e*.09,.36-n*.055],[e*.17,.33-n*.055],[e*.21,.36-n*.055]],1.2,.4);line([[e*.15,-.8],[e*.21,-.85],[e*.26,-.8]],1.4,.6);line([[e*.03,1.33],[e*.06,1.345],[e*.1,1.33]],2,.9);line([[e*.045,1.305],[e*.07,1.312],[e*.09,1.303]],3,.9)}
        line([[0,.62],[0,.12]],1.2,.4);line([[.005,1.32],[.022,1.255],[-.004,1.25]],1.6,.8);line([[-.04,1.205],[0,1.198],[.042,1.207]],2,.9);for(let n=0;n<46;n++){const a=Math.PI*(-.06+1.12*n/45),x=Math.cos(a)*.16,y=1.36+Math.sin(a)*.13;line([[x,y],[x*1.14+.012*Math.sin(n*2),y+.035],[x*1.2,y-.01+.03*Math.sin(n)]],2.6,.85)}for(let n=0;n<16;n++){const x=-.085+n*.0113;line([[x,1.17-.02*Math.cos(x*20)],[x*.8,1.09-.02*Math.cos(x*14)]],2,.7)}
        // a cloth
        c.fillStyle=paper;c.strokeStyle=ink;c.beginPath();[[-.3,0],[-.1,-.05],[.12,-.04],[.3,.02],[.33,-.2],[.26,-.42],[.1,-.36],[-.02,-.5],[-.14,-.38],[-.3,-.44],[-.32,-.18]].forEach(([x,y],n)=>{const p=P(x,y);n?c.lineTo(...p):c.moveTo(...p)});c.closePath();c.fill();c.lineWidth=3;c.stroke();for(let n=0;n<11;n++){const x=-.27+n*.054;line([[x,-.05],[x*.9+.02*Math.sin(n),-.2],[x*.86,-.36+.05*Math.sin(n*1.7)]],1.5,.6)}
        for(const [cu] of loops){const pts=cu.getPoints(70);for(const [t,out] of [[8,1],[4.5,0]])pts.forEach((p,n)=>{if(!n)return;const u=n/70;c.strokeStyle=out?'rgba(62,42,28,.75)':u<.5?'#a8452f':'#53708a';c.lineWidth=t;c.beginPath();c.moveTo(...P(pts[n-1].x,pts[n-1].y));c.lineTo(...P(p.x,p.y));c.stroke()})}
        // the engraver's letters, and the title of the book
        c.fillStyle=ink;c.textAlign='center';c.font='italic 30px Georgia';for(const [t,x,y] of [['A',.27,1.36],['B',.42,.86],['C',-.42,.86],['D',.86,-.2],['E',-.86,-.2],['F',.42,-1.1],['G',-.42,-1.1]])c.fillText(t,...P(x,y));c.font='bold 34px Georgia';c.fillText('DE MOTV CORDIS',w/2,h*.965-14)
      },840,1278,0,0,.06,g,.12);for(const e of [-1,1]){box(.035,H,.05,brass,e*W/2,0,.05,g);box(W,.035,.05,brass,0,e*H/2,.05,g)}plaque('HARVEY’S CIRCLE','London, 1628',1.3,.32,0,-H/2-.24,.05,g);
      const total=loops.reduce((n,l)=>n+l[2],0),drops=many(new THREE.SphereGeometry(.017,8,6),hold(new THREE.MeshBasicMaterial({color:0xffffff})),total,g),red=new THREE.Color(0xc4553a),blue=new THREE.Color(0x7a9ab4),m=new THREE.Matrix4(),p=new THREE.Vector3();live(drops);
      const heart=group(.03,.55,.11,0,g),hm=std(0x9c4034,{roughness:.75});ball(.075,hm,-.03,.02,0,heart,1,1,.6);ball(.075,hm,.035,.02,0,heart,1,1,.6);const tip=add(new THREE.ConeGeometry(.098,.17,14),hm,.005,-.075,0,heart);tip.rotation.z=Math.PI+.15;tip.scale.z=.6;live(heart);
      let flow=0,run=0,beat=0;const place=()=>{let i=0;for(const [cu,lung,n] of loops)for(let j=0;j<n;j++){const u=((j/n+flow*(lung?2.2:1))%1+1)%1;cu.getPoint(u,p);m.makeTranslation(p.x,p.y,p.z);drops.setMatrixAt(i,m);drops.setColorAt(i,(u<.5)!==lung?red:blue);i++}drops.instanceMatrix.needsUpdate=true;if(drops.instanceColor)drops.instanceColor.needsUpdate=true};place();
      const it=pick(face,'heart','START THE HEART',me=>{run=40;beat=0;looked(me,40);showNotice('The heart gives a jump and settles to its work. Out it goes red, to the head and the hands and the feet, and home it comes dark, by way of the lungs.',9)},'The motion of the heart and blood');
      ticks.push(()=>{if(run<=0){heart.scale.setScalar(1);return}run-=DT;const was=beat;beat+=DT*1.1;const u=beat%1,push=Math.exp(-Math.pow((u-.16)/.09,2));if(near(5.15,-6,7)){if(Math.floor(was)!==Math.floor(beat))sound(62,.16,'sine',.17);if(was%1<.3&&u>=.3)sound(84,.1,'sine',.11)}
        heart.scale.setScalar(calm()?1:1+.16*Math.exp(-Math.pow((u-.1)/.08,2)));flow+=DT*(calm()?.05:.02+.19*push);place()});api('heart',()=>({run,flow}))}

    // ---------- the Broad Street pump ----------
    {const g=group(3.7,0,-1.9);const cob=add(new THREE.CylinderGeometry(1.05,1.05,.03,28),std(0xffffff,{roughness:.95,map:picture((c,W,H)=>{c.fillStyle='#3c403e';c.fillRect(0,0,W,H);const q=seeded(41);for(let y=0;y<9;y++)for(let x=0;x<9;x++){const v=95+q()*50;c.fillStyle=`rgb(${v},${v+3},${v})`;c.beginPath();c.ellipse((x+.5+(y%2)*.5)*W/9.5,(y+.5)*H/9,W/22,H/23,0,0,Math.PI*2);c.fill()}},256,256)}),0,.015,0,g);
      const post=cyl(.13,.16,1.35,iron,0,.7,0,g,12);cyl(.2,.23,.14,iron,0,.1,0,g,12);cyl(.175,.175,.06,iron,0,1.38,0,g,12);cyl(.03,.17,.2,iron,0,1.5,0,g,12);ball(.045,iron,0,1.62,0,g);for(const y of [.45,1.1])cyl(.155,.155,.04,iron,0,y,0,g,12);
      tube([[0,.92,.1],[0,.94,.3],[0,.9,.4],[0,.8,.42]],.042,iron,g,14);const trough=box(.44,.2,.36,stone,0,.13,.44,g);
      const arm=group(.14,1.22,0,0,g),lever=tube([[0,0,0],[.16,.09,0],[.32,.02,0],[.42,-.3,0],[.47,-.62,0]],.022,iron,arm,18);ball(.036,iron,.475,-.64,0,arm);live(arm);
      const spoutHit=box(.9,1.7,.7,clear,.12,.85,.05,g);block(3.75,-1.85,.95,1.1);
      const wmat=hold(new THREE.MeshBasicMaterial({color:0xb9d6dc,transparent:true,opacity:0,depthWrite:false})),stream=cyl(.022,.03,.58,wmat,0,.51,.425,g,8);live(stream);
      // The board of attacks, on its easel beside the pump.
      const b=group(5.35,0,-2.5,-.42),BW=1.7,BH=1.15,bx=i=>-BW/2+.2+i*(BW-.34)/(ATTACKS.length-1);for(const s of [-1,1]){const leg=box(.05,2,.05,dark,s*.6,1,-.06,b);leg.rotation.x=-.05}box(BW+.1,BH+.1,.05,dark,0,1.45,0,b);
      const board=flat(BW,BH,(c,W,H)=>{c.fillStyle='#e9e0c8';c.fillRect(0,0,W,H);c.fillStyle='#241d14';c.textAlign='center';c.font='bold 38px Georgia';c.fillText('FATAL ATTACKS NEAR GOLDEN SQUARE',W/2,52);c.font='italic 27px Georgia';c.fillText('a day, from 29 August to 15 September 1854: Dr Snow’s count',W/2,90);c.fillRect(W*.08,H*.865,W*.86,3);c.font='22px Georgia';ATTACKS.forEach((n,i)=>{const day=(28+i)%31+1,x=(bx(i)+BW/2)/BW*W;c.fillText(String(day),x,H*.92)});c.font='italic 22px Georgia';c.fillText('AUGUST',(bx(1)+BW/2)/BW*W,H*.975);c.fillText('SEPTEMBER',(bx(9)+BW/2)/BW*W,H*.975)},900,608,0,1.45,.03,b,.3);
      const off=flat(.74,.15,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#8c2a20';c.textAlign='center';c.font='bold italic 38px Georgia';c.fillText('↓ the handle comes off',W/2,44)},420,86,bx(HANDLE)+.33,1.3,.036,b,.2);off.material.transparent=true;off.material.depthWrite=false;off.visible=false;live(off);
      const bars=many(hold(new THREE.BoxGeometry(1,1,1)),std(0x1d1a18,{roughness:.9}),ATTACKS.length,b),m=new THREE.Matrix4(),v=new THREE.Vector3(),q=new THREE.Quaternion(),s=new THREE.Vector3();live(bars);
      let grown=HANDLE,shownTo=HANDLE,swing=0,removed=0,strokes=0;const draw=()=>{ATTACKS.forEach((n,i)=>{const u=ease(grown-i),h=Math.max(.0001,.68*n/143*u);m.compose(v.set(bx(i),1.45+BH/2-BH*.865+h/2,.036),q,s.set(.052,h,.012));bars.setMatrixAt(i,m)});bars.instanceMatrix.needsUpdate=true};draw();block(5.35,-2.5,1.6,.5);
      const it=pick([spoutHit,post,trough],'pump','PUMP',me=>{
        if(strokes<2){strokes++;swing=2.4;sound(210,.5,'sawtooth',.03);sound(900,1.2,'triangle',.02);if(strokes===1)showNotice('Clear, cold and well spoken of. A lady in Hampstead who had once lived in Broad Street liked it so much that she had a bottle sent every day.',9);else{showNotice('By now Dr Snow has been to the Guardians. The handle is held on by one bolt.',7);say(me,'TAKE OFF THE HANDLE')}return}
        removed=60;shownTo=ATTACKS.length+1;off.visible=true;sound(320,.12,'square',.05);sound(120,.4,'triangle',.12);looked(me,60);showNotice('It comes off in your hand, and nobody can draw any more. On the board, the count goes on.',8)},'The pump in Broad Street','Golden Square, September 1854');
      pick(board,'pump','LOOK',null,'Dr Snow’s count','Fatal attacks a day, around the Broad Street pump');
      ticks.push(()=>{swing=Math.max(0,swing-DT);if(removed>0){removed-=DT;if(removed<=0){strokes=0;shownTo=grown=HANDLE;off.visible=false;draw();say(it,'PUMP')}}
        const down=removed>0?1:0;arm.position.y+=((down?.06:1.22)-arm.position.y)*(1-Math.exp(-DT*6));arm.position.z+=((down?.15:0)-arm.position.z)*(1-Math.exp(-DT*6));arm.rotation.x+=((down?-Math.PI/2:0)-arm.rotation.x)*(1-Math.exp(-DT*6));arm.rotation.z=swing>0?.42*Math.sin(swing*7.8):0;wmat.opacity=.6*clamp(swing*2)*clamp((2.4-swing)*3);stream.scale.x=stream.scale.z=1+.12*Math.sin(T*31);
        if(grown<shownTo){grown=Math.min(shownTo,grown+DT*1.6);draw()}});api('pump',()=>({grown,removed}))}

    // ---------- the little animals ----------
    {const v0=-4.75;box(.62,.06,1.5,dark,X-.33,.95,v0);for(const s of [-1,1])for(const a of [-.52,-.1])box(.06,.92,.06,dark,X+a,.46,v0+s*.68);block(X-.33,v0,.7,1.6);
      const mic=group(X-.36,.98,v0+.6,-Math.PI/2);cyl(.13,.15,.04,brass,0,.02,0,mic,20);cyl(.014,.014,.4,brass,0,.2,-.09,mic,8);box(.13,.012,.13,brass,0,.17,0,mic);const barrel=group(0,.36,0,0,mic);cyl(.032,.026,.26,brass,0,0,0,barrel,16);cyl(.04,.032,.03,brass,0,.14,0,barrel,16);cyl(.013,.02,.05,brass,0,-.15,0,barrel,12);box(.03,.02,.1,brass,0,.37,-.05,mic);cyl(.045,.045,.01,std(0xcfe0e4,{metalness:.8,roughness:.15}),0,.07,.03,mic,16).rotation.x=.7;
      for(let i=0;i<3;i++)box(.11,.012,.04,std([0x9ec4cc,0xd8c9a0,0xc9a0b4][i],{roughness:.2}),X-.36,.99,v0-.55+i*.09);
      const s=group(X-.03,2.45,v0,-Math.PI/2),R=.86,rim=add(new THREE.TorusGeometry(R+.03,.045,10,48),brass,0,0,.02,s),disc=add(new THREE.CircleGeometry(R,48),hold(new THREE.MeshBasicMaterial({map:picture((c,W,H)=>{const g=c.createRadialGradient(W/2,H/2,W*.05,W/2,H/2,W/2);g.addColorStop(0,'#e9efd6');g.addColorStop(.7,'#c2cfae');g.addColorStop(1,'#5f6f58');c.fillStyle=g;c.fillRect(0,0,W,H);const q=seeded(9);c.fillStyle='rgba(70,90,60,.16)';for(let i=0;i<60;i++){c.beginPath();c.arc(q()*W,q()*H,1+q()*5,0,7);c.fill()}},384,384)})),0,0,.025,s);
      plaque('LITTLE ANIMALS','thrown on the wall by a lens',1.3,.32,0,-R-.27,.02,s);
      const ink=hold(new THREE.MeshBasicMaterial({color:0x35472f})),pale=hold(new THREE.MeshBasicMaterial({color:0x56384a})),q=seeded(77),beasts=[];
      const helix=curve(Array.from({length:22},(_,i)=>[(i/21-.5)*.26,.026*Math.sin(i*.95),0])),comma=curve([[-.045,-.02,0],[-.02,.02,0],[.025,.025,0],[.05,-.012,0]]),blob=new THREE.CircleGeometry(.05,18);
      const kinds=[[[blob,ink,9,'bell'],[new THREE.CapsuleGeometry(.018,.07,3,8),ink,9,'dart']],[[new THREE.CapsuleGeometry(.014,.13,3,8),ink,8,'bishop'],[new THREE.TubeGeometry(helix,40,.0085,5),ink,6,'screw'],[new THREE.CapsuleGeometry(.012,.03,3,6),ink,7,'dart']],[[new THREE.TubeGeometry(comma,14,.014,6),pale,24,'comma']]];
      kinds.forEach((set,k)=>set.forEach(([geo,mat,n,how])=>{const mesh=live(many(geo,mat,n,s));mesh.visible=!k;beasts.push({k,mesh,how,list:Array.from({length:n},()=>({x:(q()-.5)*1.1,y:(q()-.5)*1.1,a:q()*6.3,s:.75+q()*.6,o:q()*9}))})}));
      let slide=0,shift=0;const m=new THREE.Matrix4(),p=new THREE.Vector3(),r=new THREE.Quaternion(),z=new THREE.Vector3(0,0,1),k=new THREE.Vector3();
      const swim=()=>{for(const b of beasts){if(!b.mesh.visible)continue;b.list.forEach((o,i)=>{const w=T+o.o,sp=b.how==='bishop'?.055:b.how==='bell'?.035:b.how==='screw'?.1:b.how==='comma'?.13:(Math.sin(w*1.7)>.35?.34:.02);if(b.how!=='bishop')o.a+=DT*(b.how==='dart'?(Math.sin(w*1.7)<0?2.4:0):1.1*Math.sin(w*.9));const lim=R-.17,d=Math.hypot(o.x,o.y);if(d>lim){const home=Math.atan2(-o.y,-o.x);o.a=home+(o.a-home)*.2;o.x*=lim/d;o.y*=lim/d}
          const step=DT*sp*(calm()?.4:1);o.x+=Math.cos(o.a)*step;o.y+=Math.sin(o.a)*step;const wig=b.how==='screw'?.16*Math.sin(w*14):b.how==='comma'?.25*Math.sin(w*11):0;r.setFromAxisAngle(z,o.a+wig+(b.how==='dart'||b.how==='bishop'?-Math.PI/2:0));const f=b.how==='bell'?1+.12*Math.sin(w*4):1;m.compose(p.set(o.x,o.y,.045),r,k.set(o.s*f,o.s/f*(b.how==='bell'?1.35:1),b.how==='screw'?.3:1));b.mesh.setMatrixAt(i,m)});b.mesh.instanceMatrix.needsUpdate=true}};
      const it=pick([disc,box(.4,.6,.5,clear,X-.36,1.25,v0+.6)],'lens','CHANGE THE SLIDE',me=>{slide++;shift=1;sound(1200,.05,'square',.02);const [name,line,[,words]]=SLIDES[slide%3];for(const b of beasts)b.mesh.visible=b.k===slide%3;showNotice(`${name}. ${line.replace('%',words)}`,9);if(slide%3===0)looked(me,20)},'A drop of something, much enlarged','A brass microscope, with three slides');
      ticks.push(()=>{shift=Math.max(0,shift-DT*2);barrel.position.y=.36+.05*Math.sin(shift*Math.PI);if(near(X,v0,11))swim()});live(barrel);T=0;swim();api('lens',()=>slide%3)}

    // ---------- the sickroom ----------
    {const wx=-5.35,g=group(wx,0,-Z);const bw=1.5,bh=1.9,cy=2.55;
      const view=flat(bw,bh,(c,W,H)=>{const s=c.createLinearGradient(0,0,0,H);s.addColorStop(0,'#1d3157');s.addColorStop(.6,'#5f7ea3');s.addColorStop(.78,'#d9b98e');s.addColorStop(1,'#7a7466');c.fillStyle=s;c.fillRect(0,0,W,H);c.fillStyle='#f6efd8';for(let i=0,q=seeded(5);i<26;i++)c.fillRect(q()*W,q()*H*.45,2,2);c.fillStyle='#26303a';let x=0;const q=seeded(12);while(x<W){const w=24+q()*40,h=H*(.1+q()*.12);c.fillRect(x,H-h,w,h);c.fillRect(x+w*.3,H-h-16,8,18);x+=w}c.fillStyle='#ffd98a';for(let i=0;i<9;i++)c.fillRect(q()*W,H-10-q()*H*.08,5,7);c.strokeStyle='#26303a';c.lineWidth=7;c.beginPath();c.moveTo(W*.86,H);c.quadraticCurveTo(W*.8,H*.72,W*.9,H*.5);c.stroke();c.lineWidth=3;for(let i=0;i<12;i++){c.beginPath();c.moveTo(W*.86,H*(.55+i*.02));c.lineTo(W*(.7+.3*q()),H*(.4+.2*q()));c.stroke()}},384,486,0,cy,.03,g,.85);
      for(const s of [-1,1])box(.1,bh+.2,.14,linen,s*(bw/2+.05),cy,.06,g);box(bw+.3,.1,.16,linen,0,cy+bh/2+.05,.07,g);box(bw+.4,.07,.3,linen,0,cy-bh/2-.03,.13,g);
      const pane=hold(new THREE.MeshStandardMaterial({color:0x8a8a78,transparent:true,opacity:.62,roughness:.6,depthWrite:false}));
      const sash=(y,z)=>{const s=group(0,y,z,0,g);add(new THREE.PlaneGeometry(bw-.06,bh/2),pane,0,0,0,s);for(const a of [-1,1]){box(bw,.055,.04,linen,0,a*(bh/4-.02),0,s);box(.055,bh/2,.04,linen,a*(bw/2-.03),0,0,s)}box(.03,bh/2,.03,linen,0,0,0,s);return s};sash(cy+bh/4,.075);const low=live(sash(cy-bh/4,.12));
      // Two muslin curtains, whose hems lift when there is air.
      const muslin=hold(new THREE.MeshStandardMaterial({color:0xe9ede4,transparent:true,opacity:.8,roughness:1,side:THREE.DoubleSide,emissive:0x59645e,emissiveIntensity:.25})),cloth=[-1,1].map(s=>{const c=live(add(new THREE.PlaneGeometry(.62,2.25,10,12),muslin,s*.66,cy-.02,.22,g)),base=Float32Array.from(c.geometry.attributes.position.array);return {c,base,s}});cyl(.016,.016,2.2,brass,0,cy+1.13,.22,g,8).rotation.z=Math.PI/2;
      const wave=air=>{for(const {c,base,s} of cloth){const a=c.geometry.attributes.position;for(let i=0;i<a.count;i++){const x=base[i*3],y=base[i*3+1],d=clamp((1.12-y)/2.25);a.setXYZ(i,x+air*d*d*.12*Math.sin(T*1.7+s),y+air*d*d*.12,.035*Math.sin(x*42)+air*d*d*(.4+.16*Math.sin(T*2.1+d*4+s)+.05*Math.sin(T*5+x*9)))}a.needsUpdate=true;c.geometry.computeVertexNormals()}};
      // An iron bedstead under it, made up with square corners.
      const bed=group(-5.35,0,-5.75);for(const s of [-1,1]){const h=s<0?1.25:.95;for(const a of [-1,1]){cyl(.022,.022,h,iron,s*1.02,h/2,a*.42,bed,8);ball(.036,brass,s*1.02,h+.02,a*.42,bed)}for(const y of [h-.08,.5])cyl(.015,.015,.84,iron,s*1.02,y,0,bed,8).rotation.x=Math.PI/2;for(let i=-2;i<=2;i++)cyl(.009,.009,h-.58,iron,s*1.02,(h+.42)/2,i*.14,bed,6)}
      box(2,.16,.84,linen,0,.48,0,bed);box(1.42,.05,.88,green,.28,.575,0,bed);box(1.42,.2,.02,green,.28,.47,.435,bed);box(.32,.045,.89,linen,-.42,.605,0,bed);ball(.24,linen,-.78,.62,0,bed,.8,.36,1.35);const lie=box(2.1,.75,.95,clear,0,.4,0,bed);block(-5.35,-5.75,2.2,1.05);
      let air=0,open=0,said=0;const it=pick([view,lie],'window','OPEN THE WINDOW',me=>{open=45;looked(me,45);sound(170,.6,'sawtooth',.025);sound(420,1.8,'sine',.025);showNotice('The sash goes up with a squeal, the curtains lift, and the whole room smells of rain and chimneys instead of Tuesday.',8)},'A sickroom, with the window shut','Stuffy');
      wave(0);ticks.push(()=>{const was=air;if(open>0)open-=DT;air+=((open>0?1:0)-air)*(1-Math.exp(-DT*1.6));if(open<=0&&air<.004)air=0;low.position.y=cy-bh/4+air*(bh/2-.08);pane.opacity=.62-.5*air;it.data.title=open>0?'A sickroom, with the window open':'A sickroom, with the window shut';it.data.author=open>0?'Much better':'Stuffy';if((air||was)&&near(wx,-6,14))wave(calm()?air*.25:air)});api('window',()=>air)}

    // ---------- the apothecary's drawers, and WHAT AILS YOU? ----------
    {const g=group(-6.15,2.28,Z-.03,Math.PI),W=2.5,H=2,COL=5,ROW=5;box(W+.14,H+.14,.24,dark,0,0,.02,g);box(W+.3,.09,.34,dark,0,H/2+.1,.05,g);
      const cell=(i)=>[-W/2+(i%COL+.5)*W/COL,H/2-(Math.floor(i/COL)+.5)*H/ROW];
      const label=(c,x,y,w,h,name)=>{const gr=c.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,'#54705f');gr.addColorStop(1,'#3a5446');c.fillStyle=gr;c.fillRect(x+4,y+4,w-8,h-8);c.strokeStyle='#1f2f27';c.lineWidth=4;c.strokeRect(x+4,y+4,w-8,h-8);c.fillStyle='#e9dfc4';c.fillRect(x+w*.1,y+h*.2,w*.8,h*.3);c.fillStyle='#33251a';c.textAlign='center';c.font=`bold ${Math.round(h*.135)}px Georgia`;c.fillText(name,x+w/2,y+h*.415);c.fillStyle='#c79a4a';c.beginPath();c.arc(x+w/2,y+h*.74,h*.085,0,7);c.fill();c.fillStyle='rgba(255,240,200,.6)';c.beginPath();c.arc(x+w/2-3,y+h*.715,h*.03,0,7);c.fill()};
      const front=flat(W,H,(c,w,h)=>{c.fillStyle='#17241d';c.fillRect(0,0,w,h);HERBS.forEach((n,i)=>label(c,i%COL*w/COL,Math.floor(i/COL)*h/ROW,w/COL,h/ROW,n))},1000,800,0,0,.145,g,.14);
      const drawer=live(group(0,0,0,0,g)),dw=W/COL-.03,dh=H/ROW-.03,dbox=live(box(dw,dh,.3,green,0,0,-.151,drawer)),faces=AILMENTS.map((_,i)=>{const f=live(flat(dw,dh,(c,w,h)=>label(c,0,0,w,h,HERBS[(i*7+6)%25]),200,160,0,0,.002,drawer,.14));f.visible=false;return f});ball(.028,brass,0,-.1,.02,drawer);drawer.visible=false;live(drawer);
      // The dial, on a brass stalk by the end of the counter.
      const d=group(-4.95,0,5.75,Math.PI);cyl(.17,.2,.05,brass,0,.025,0,d,20);cyl(.025,.03,1.12,brass,0,.6,0,d,10);const top=group(0,1.24,0,0,d);top.rotation.x=-.5;cyl(.36,.36,.04,brass,0,0,-.03,top,36).rotation.x=Math.PI/2;
      const face=live(add(new THREE.CircleGeometry(.335,40),std(0x7d786a,{map:picture((c,W,H)=>{c.fillStyle='#efe6cd';c.fillRect(0,0,W,H);c.translate(W/2,H/2);c.textAlign='center';AILMENTS.forEach(([n],i)=>{c.save();c.rotate(i*Math.PI/3);c.strokeStyle='#8a6a34';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.save();c.rotate(Math.PI/6);c.lineTo(0,-W*.47);c.restore();c.stroke();c.fillStyle='#2b2018';c.font=`bold ${n.length>10?21:27}px Georgia`;const bits=n.length>10?['TOO MUCH','READING']:n.split(' ');bits.forEach((b,j)=>c.fillText(b,0,-W*.36+j*27));c.restore()});c.fillStyle='#efe6cd';c.beginPath();c.arc(0,0,W*.17,0,7);c.fill();c.fillStyle='#6b2a1e';c.font='bold italic 26px Georgia';c.fillText('What',0,-14);c.fillText('ails you?',0,16);c.setTransform(1,0,0,1,0,0)},512,512),roughness:.8,emissive:0x2a2418,emissiveIntensity:.4}),0,0,-.005,top)),needle=live(group(0,0,.012,0,top));
      box(.014,.13,.006,black,0,.235,0,needle);add(new THREE.ConeGeometry(.022,.05,3),black,0,.315,0,needle);block(-4.95,5.75,.55,.55);
      let which=-1,out=0,hold2=0,spin=0;const it=pick([face,front,box(.7,.8,.5,clear,0,1.2,0,d)],'dial','ASK',()=>{which=(which+1)%AILMENTS.length;faces.forEach((f,i)=>f.visible=i===which);const [x,y]=cell((which*7+6)%25);drawer.position.set(x,y,.15);drawer.visible=true;out=0;hold2=6;sound(520,.07,'square',.025);sound(190,.35,'triangle',.05);
        const [name,answers]=AILMENTS[which],[id,words]=answers[0];showCard?.({kicker:'WHAT AILS YOU?',title:name[0]+name.slice(1).toLowerCase(),text:answers.map(([,q,who])=>`“${q}.” So says ${who}.`).join(' ')+' None of this is advice: the shelf is older than the advice.',note:[...new Set(answers.map(a=>SOURCE[a[0]]))].join('; ')+'.',label:`Consult ${answers[0][2].split(',')[0]}`,go:()=>openBook?.(id,words)})},'What ails you?','A dial, a wall of drawers, and two opinions');
      ticks.push(()=>{const want=-which*Math.PI/3;if(which>=0){spin+=(want-(which===0&&spin<-4?2*Math.PI:0)-spin)*(1-Math.exp(-DT*7));if(which===0&&spin<-6.2)spin=0;needle.rotation.z=spin}if(hold2>0)hold2-=DT;out+=((hold2>0?1:0)-out)*(1-Math.exp(-DT*5));drawer.position.z=.15+.2*out;if(hold2<=0&&out<.01)drawer.visible=false});api('dial',()=>which)}

    // ---------- the red lamp, the letter, the foxgloves ----------
    {const g=group(1.85,2.95,Z,Math.PI),glass=std(0x9c1f1a,{emissive:0xd0241a,emissiveIntensity:.55,roughness:.3,transparent:true,opacity:.92});box(.12,.3,.04,iron,0,0,.02,g);tube([[0,.05,.03],[0,.2,.12],[0,.24,.26],[0,.18,.34]],.014,iron,g,12);const lamp=cyl(.13,.09,.26,glass,0,.02,.34,g,6);cyl(.02,.15,.09,iron,0,.195,.34,g,6);cyl(.1,.07,.03,iron,0,-.12,.34,g,6);const halo=glow(1.1,0xff3524,.3,0,.02,.36,g);
      const pull=live(group(0,-1.3,.05,0,g));cyl(.007,.007,1,brass,0,.5,0,pull,6);ball(.045,brass,0,0,0,pull);plaque('NIGHT BELL','',.42,.1,0,-1.52,.02,g);const hit=box(.4,1.9,.35,clear,0,-.75,.2,g);let ring=0;
      pick([hit,lamp],'lamp','RING',me=>{ring=5;looked(me,25);for(let i=0;i<7;i++)tone(i%2?1180:1320,i*.13,.5,.05);showNotice('It jangles somewhere far up in the house. A window goes up, a slipper is dropped, and a voice says that it had better be twins.',8)},'A doctor’s door','A red lamp, and a bell for the night');
      ticks.push(()=>{ring=Math.max(0,ring-DT);const k=clamp(ring);pull.position.y=-1.3-.07*Math.max(0,Math.sin((5-ring)*9))*k*(ring>4?1:0);glass.emissiveIntensity=.55+.9*k;halo.material.opacity=.3+.35*k+.02*Math.sin(T*2)})}
    {const l=flat(.3,.4,(c,W,H)=>{c.fillStyle='#e8dcbc';c.fillRect(0,0,W,H);c.fillStyle='#3a2c20';c.textAlign='center';c.font='italic 24px Georgia';c.fillText('Geneva Medical College',W/2,46);c.fillText('October 20, 1847',W/2,76);c.font='bold 30px Georgia';c.fillText('Resolved',W/2,126);c.strokeStyle='rgba(58,44,32,.6)';c.lineWidth=2;for(let y=156;y<350;y+=20){c.beginPath();c.moveTo(34,y);for(let x=34;x<W-34-(y%3)*20;x+=7)c.lineTo(x,y+3*Math.sin(x*.9+y));c.stroke()}},300,400,2.6,1.027,3.62,root,.2);l.rotation.set(-Math.PI/2,0,.16);pick([l,box(.5,.12,.5,clear,2.6,1.07,3.62)],'letter')}
    {const g=group(4.0,1.02,3.55);cyl(.1,.075,.17,std(0x9a5a3c,{roughness:.9}),0,.085,0,g,16);cyl(.092,.092,.01,black,0,.168,0,g,16);const bells=[],pink=std(0xa64f8c,{roughness:.7,side:THREE.DoubleSide}),q=seeded(31),o=new THREE.Object3D();for(const [x,z,h] of [[0,0,.78],[-.05,.03,.6],[.045,-.03,.66]]){cyl(.005,.008,h,green,x,.17+h/2,z,g,6);for(let i=0;i<12;i++){const u=i/12;bells.push([x,.17+h*(.4+.58*u),z,i*2.4+q(),1-.62*u])}}
      const f=many(new THREE.CylinderGeometry(.013,.026,.06,9,1,true),pink,bells.length,g);bells.forEach(([x,y,z,a,s],i)=>{o.position.set(x+Math.sin(a)*.03*s,y,z+Math.cos(a)*.03*s);o.rotation.set(-1.0,a,0,'YXZ');o.scale.setScalar(s);o.updateMatrix();f.setMatrixAt(i,o.matrix)});const leaf=many(new THREE.SphereGeometry(1,8,6),green,9,g);for(let i=0;i<9;i++){const a=i*.72;o.position.set(Math.sin(a)*.09,.2+.02*(i%3),Math.cos(a)*.09);o.rotation.set(.35,a,0,'YXZ');o.scale.set(.03,.006,.09);o.updateMatrix();leaf.setMatrixAt(i,o.matrix)}
      pick(box(.35,1,.35,clear,0,.5,0,g),'foxglove')}

    // ---------- the corner closet ----------
    {const found=shown||!!had('athenaeum-medicine-cane'),g=group(X,0,5.45,-Math.PI/2),W=.9,H=2.35;box(W,H,.04,black,0,H/2,.02,g);for(const s of [-1,1])box(.06,H,.36,dark,s*(W/2-.03),H/2,.18,g);box(W+.1,.1,.42,dark,0,H+.03,.19,g);box(W,.1,.36,dark,0,.05,.18,g);block(X-.18,5.45,.5,1);
      const door=group(-W/2+.06,0,.36,0,g),dw=W-.12,leaf=box(dw,H-.12,.035,green,dw/2,H/2+.04,0,door);for(const y of [.62,1.7])box(dw-.2,y>1?1:.72,.015,std(0x3d6c57),dw/2,y,.022,door);ball(.028,brass,dw-.07,1.12,.04,door);live(door);
      const cane=live(group(0,.12,.17,0,g));cyl(.013,.01,1.12,std(0x5a3216,{roughness:.35}),0,.57,0,cane,10);cyl(.012,.008,.06,brass,0,.02,0,cane,10);const gold=std(0xe0b04a,{metalness:.65,roughness:.25,emissive:0x5a3c08,emissiveIntensity:.5});cyl(.018,.015,.13,gold,0,1.17,0,cane,12);const bar=cyl(.016,.016,.15,gold,0,1.245,0,cane,12);bar.rotation.z=Math.PI/2;for(const s of [-1,1])ball(.02,gold,s*.078,1.245,0,cane);cane.rotation.z=.05;
      const shine=glow(.7,0xffc860,0,0,1.34,.25,g),caneHit=box(.5,1.7,.25,clear,0,.95,.2,g);caneHit.visible=false;
      let open=found?1:0,isOpen=found,knocks=0,wait=9,rap=0,told=0;const raps=(n,f=150)=>{for(let i=0;i<n;i++)tone(f,i*.27,.09,.12,'piano')};
      const closet=pick(leaf,'closet','KNOCK',me=>{if(isOpen)return;knocks++;rap=.4;sound(130,.09,'triangle',.2);if(knocks<3){showNotice(knocks===1?'You knock. Inside, something stops to listen.':'You knock again. Whatever it is seems to be counting.',5);return}isOpen=true;caneHit.visible=true;keep('athenaeum-medicine-cane','1');sound(180,.8,'sawtooth',.03);showNotice('Three knocks, as it asked. The closet opens, and there in the dark stands a cane with a gold head. It clears its throat.',9)},'A corner closet','Locked. Something inside it raps three times, and waits.');
      if(found)caneHit.visible=true;
      pick(caneHit,'cane','HEAR ITS STORY',me=>{const [who,words]=OWNERS[told];showNotice(`“${words},” says the Cane, of ${who}${['. He was its first.',', its second.',', its third.',', its fourth.',', its fifth and last.'][told]}`,8);rap=.3;sound(260+told*40,.12,'triangle',.08);told++;if(told>=OWNERS.length){told=0;looked(me,30)}});
      ticks.push(()=>{open+=((isOpen?1:0)-open)*(1-Math.exp(-DT*2.4));rap=Math.max(0,rap-DT);door.rotation.y=-1.9*open+(isOpen?0:.012*Math.sin(T*60)*clamp(rap*4));shine.material.opacity=.4*open+(isOpen?.05*Math.sin(T*1.4):0);cane.position.y=.12+.03*Math.sin(clamp(rap/.3)*Math.PI);
        if(!isOpen&&near(X,5.45,7)){wait-=DT;if(wait<=0){wait=24;rap=.8;raps(3)}}else if(!isOpen)wait=Math.max(wait,4)});api('closet',()=>isOpen)}

    function api(k,f){(api.state||={})[k]=f}
    function interact(object){const p=object?.userData?.pick;if(!p||!picks.includes(p))return false;if(p.use&&p.ready)p.use(p);else card(p.key);return true}
    function update(t,dt){T=t;DT=clamp(dt||0,0,.1);for(const p of picks)if(p.rest>0&&(p.rest-=DT)<=0){p.ready=true;p.data.action=p.action}for(const f of ticks)f()}
    return {root,picks,interact,update,state:()=>Object.fromEntries(Object.entries(api.state).map(([k,f])=>[k,f()]))};
  };
  Object.assign(window.createMedicineFurnishings,{QUOTES,CARDS,SOURCE,AILMENTS,OWNERS,ATTACKS,HANDLE,SLIDES,HERBS});
})();
