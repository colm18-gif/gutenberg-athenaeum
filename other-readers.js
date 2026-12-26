// Traces of other readers. None of them are real: the library simply behaves as if other people had been
// in tonight. A few things are left lying about the Grand Hall and its wings (a cup of tea, reading glasses, a
// punched railway ticket, sandy footprints from the boathouse door), a visitors' book by the entrance fills
// with names, and now and then someone can be heard somewhere else in the building.
//
// What is left, and where, changes each day but is the same for everyone on that day. It is all small and
// static: a handful of meshes in the library's existing materials, no lights, and one texture for the page.
(function(){
  'use strict';

  // Places to leave things: tops of tables and desks, and the floor by doors that lead somewhere.
  const TABLES=[
    {x:14.85,y:1.43,z:24.3,yaw:-1.37},   // the correspondence desk (x 14.4, z 25.6, turned to face east since 19 December 2026), left of its page; until 5 December 2026 a spot like this was
                                         // left where no desk stood, and floated in the air
    {x:26.7,y:1.62,z:-2.25,yaw:-.3},     // east wing reading table, near its edges so they can be seen
    {x:29.3,y:1.62,z:-3.75,yaw:2.8},
    {x:-26.7,y:1.62,z:-3.75,yaw:2.6},    // west wing reading table
    {x:-29.3,y:1.62,z:-2.25,yaw:.4}
  ];
  const FLOORS={
    boathouse:{x:-3.1,z:29.6,yaw:0},         // beside the Boathouse door, prints heading into the hall
    stair:{x:-33.5,z:-12.6,yaw:Math.PI}      // in front of the stair that is not on the plan
  };

  // Everything a reader might leave. `on` says where it can go.
  const TRACES=[
    {id:'tea',on:'table',title:'A cup of tea',text:'A cup of tea, still faintly warm. Tucked under the saucer: “Back in five minutes. Please don’t let the cat drink this. — M.”'},
    {id:'spectacles',on:'table',title:'Reading glasses',text:'Reading glasses, folded on an open book. Whoever owns them has underlined one sentence twice and written “yes” beside it.'},
    {id:'candle',on:'table',title:'A candle stub',text:'A candle burned right down to the saucer. Someone read here very late indeed.'},
    {id:'ticket',on:'table',title:'A railway ticket',text:'A ticket for the night railway, punched once. On the back, in pencil: “Missed my stop on purpose.”'},
    {id:'notebook',on:'table',title:'An open notebook',text:'A notebook left open at a list headed “To read before I am old”. It runs to four pages. The last entry is “everything else”.'},
    {id:'drawing',on:'table',title:'A child’s drawing',text:'A crayon drawing of the library cat, labelled CLIO (ASLEEP). It is a very good likeness.'},
    {id:'flower',on:'table',title:'A pressed violet',text:'A pressed violet, fallen out of some book and left here as if to be put back later. Nobody remembers which book.'},
    {id:'slip',on:'table',title:'A reservation slip',text:'A library slip: “Reserved for Thomas, aged 9. He is coming back for the one with the dragon.”'},
    {id:'knitting',on:'table',title:'Some knitting',text:'Half a sock on four needles, abandoned mid-row. The pattern is pencilled in the margin of a cookery book.'},
    {id:'umbrella',on:'boathouse',title:'A wet umbrella',text:'An umbrella leaning by the Boathouse door, standing in a small puddle. The water tastes of salt.'},
    {id:'sand',on:'boathouse',title:'Sandy footprints',text:'Sandy footprints come in through the Boathouse door and stop halfway across the floor, as if their owner thought better of it.'},
    {id:'dust',on:'stair',title:'Grey footprints',text:'A trail of very fine grey dust leads out from the stair door. It does not look like any dust from Earth.'}
  ];

  // The visitors' book. Invented readers from invented evenings; a few new names each day.
  const VISITORS=[
    ['Aoife','Cork','Came back for the Moon.',16],['Tomasz','Gdańsk','The train waited for me.',164],['Grace','Leeds','Read by the fire until my tea went cold.',1342],
    ['Hamid','Toronto','Found the rabbit. Will not say where.',11],['Nell','Hobart','My grandmother read me this one.',16],['Joseph','Accra','Stayed for one chapter. Stayed for six.',120],
    ['Marguerite','Lyon','The cat ignored me beautifully.',84],['Ruth','Galway','I walked out on to the island and forgot the time.',521],['Iqbal','Leicester','Slid down the stair twice. No regrets.',103],
    ['Freya','Bergen','The rain on the windows sounded like home.',2701],['Declan','Waterford','Borrowed the quiet for an hour.',1342],['Mei','Singapore','Too frightened to finish it in the dark.',345],
    ['Sam and Ellie','Bristol','We took turns reading aloud.',11],['Oluwaseun','Lagos','The librarian said nothing, which was perfect.',84],['Clara','Vienna','Dug up the chest. Kept the secret.',120],
    ['Pádraig','Sligo','Left my scarf. Will be back for it.',521],['Hannah','Melbourne','Went all the way down to the sea under the earth.',164],['Leo','Buenos Aires','Read standing up, like a heron.',2701],
    ['Ines','Porto','A good book and nobody asking me anything.',1342],['Ravi','Pune','I only meant to look.',103],['Bridget','Boston','Read the first line forty times. It is a very good line.',2701],
    ['Kofi','Kumasi','The Moon was quieter than I expected.',16],['Annika','Uppsala','Someone had left me a cup of tea. Or it felt that way.',84],['Oisín','Dublin','Brought my daughter. She wants to live here.',11]
  ];

  window.createOtherReaders=function(options){
    const {THREE,scene,MAT,interactables,canvasTexture,findBook,showNotice,playSample,isQuietMoment=()=>true,today=()=>new Date(),visitorsBook=null,collider=null}=options;
    const dayKey=()=>today().toISOString().slice(0,10);
    // A small repeatable shuffle, so each day's choice is the same for everyone.
    function seeded(key){let h=2166136261;for(const ch of key){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}}
    const shuffle=(list,rand)=>{const out=list.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out};

    // ---- what is left tonight
    function choose(key=dayKey()){
      const rand=seeded('traces:'+key),picked=[],tables=shuffle(TABLES,rand);let used=0;
      for(const trace of shuffle(TRACES,rand)){
        if(picked.length>=5)break;
        if(trace.on==='table'){if(used>=3)continue;picked.push({trace,spot:tables[used++]})}
        else if(!picked.some(p=>p.trace.on===trace.on))picked.push({trace,spot:FLOORS[trace.on]});
      }
      return picked;
    }

    const std=params=>new THREE.MeshStandardMaterial(params);
    const colours={paper:std({color:0xb3a27c,roughness:.95}),china:std({color:0xf1ece2,roughness:.4}),tea:std({color:0x6b3d1d,roughness:.2}),green:std({color:0x2e5b3a,roughness:.9}),wax:std({color:0xefe2c2,roughness:.7}),
      violet:std({color:0x6b4a9c,roughness:.8}),wool:std({color:0xa8483c,roughness:1}),metal:std({color:0x2b2b2b,roughness:.4,metalness:.5}),brolly:std({color:0x1f2a3a,roughness:.7}),ticket:std({color:0xd8b86a,roughness:.9})};
    const flameMaterial=new THREE.MeshBasicMaterial({color:0xffc062});
    function part(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,m,x,y,z,p)=>part(new THREE.BoxGeometry(w,h,d),m,x,y,z,p);
    const cyl=(r1,r2,h,m,x,y,z,p,seg=12)=>part(new THREE.CylinderGeometry(r1,r2,h,seg),m,x,y,z,p);
    let printTexture=null;
    function prints(g,colour,count,step){
      printTexture=printTexture||canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(255,255,255,.75)';c.beginPath();c.ellipse(W/2,H*.62,W*.26,H*.3,0,0,7);c.fill();c.beginPath();c.ellipse(W/2,H*.24,W*.22,H*.16,0,0,7);c.fill()},64,96);
      const material=new THREE.MeshBasicMaterial({map:printTexture,transparent:true,depthWrite:false,color:colour,opacity:.8});
      for(let i=0;i<count;i++){const p=part(new THREE.PlaneGeometry(.18,.3),material,(i%2?.16:-.16),.045,-i*step,g);p.rotation.x=-Math.PI/2}
    }
    const BUILDERS={
      tea(g){cyl(.16,.16,.02,colours.china,0,.01,0,g,16);cyl(.07,.055,.1,colours.china,0,.07,0,g);cyl(.062,.062,.005,colours.tea,0,.115,0,g);box(.14,.004,.1,colours.paper,.2,.004,.08,g).rotation.y=.4},
      spectacles(g){for(const side of [-1,1])box(.34,.03,.5,colours.paper,side*.18,.02,0,g).rotation.z=side*-.06;for(const x of [-.07,.07]){const lens=part(new THREE.TorusGeometry(.045,.007,6,16),colours.metal,x,.06,0,g);lens.rotation.x=-Math.PI/2}},
      candle(g){cyl(.12,.12,.02,colours.china,0,.01,0,g,14);cyl(.035,.035,.06,colours.wax,0,.05,0,g);part(new THREE.ConeGeometry(.018,.05,6),flameMaterial,0,.105,0,g)},
      ticket(g){box(.22,.004,.1,colours.ticket,0,.003,0,g)},
      notebook(g){box(.3,.02,.42,colours.paper,0,.01,0,g);const pencil=cyl(.008,.008,.34,colours.ticket,.22,.02,0,g,6);pencil.rotation.x=Math.PI/2},
      drawing(g){const map=canvasTexture((c,W,H)=>{c.fillStyle='#f3ecda';c.fillRect(0,0,W,H);c.strokeStyle='#2b2b2b';c.lineWidth=5;c.beginPath();c.ellipse(W/2,H*.62,W*.28,H*.2,0,0,7);c.stroke();c.beginPath();c.arc(W*.3,H*.42,W*.12,0,7);c.stroke();c.beginPath();c.moveTo(W*.22,H*.33);c.lineTo(W*.25,H*.22);c.lineTo(W*.29,H*.31);c.moveTo(W*.32,H*.31);c.lineTo(W*.37,H*.22);c.lineTo(W*.39,H*.33);c.stroke();c.fillStyle='#d9822b';c.font='bold 26px Comic Sans MS, cursive';c.textAlign='center';c.fillText('CLIO (ASLEEP)',W/2,H*.92)},256,256);
        const sheet=part(new THREE.PlaneGeometry(.36,.36),std({map,color:0x9a907c,roughness:1}),0,.004,0,g);sheet.rotation.x=-Math.PI/2},
      flower(g){part(new THREE.SphereGeometry(.03,8,6),colours.violet,0,.015,0,g).scale.y=.3;const stem=cyl(.004,.004,.16,colours.green,0,.006,.09,g,4);stem.rotation.x=Math.PI/2},
      slip(g){box(.1,.003,.2,colours.paper,0,.002,0,g)},
      knitting(g){part(new THREE.SphereGeometry(.07,10,8),colours.wool,0,.06,0,g);for(const a of [-.4,.1,.6]){const n=cyl(.005,.005,.36,colours.metal,.1,.03,0,g,5);n.rotation.set(Math.PI/2,0,a)}box(.16,.02,.12,colours.wool,.1,.02,.02,g)},
      umbrella(g){const shaft=cyl(.012,.012,.9,colours.metal,0,.48,0,g,6);shaft.rotation.z=.18;const canopy=part(new THREE.ConeGeometry(.09,.7,8),colours.brolly,-.06,.42,0,g);canopy.rotation.z=.18+Math.PI;part(new THREE.CircleGeometry(.35,16),std({color:0x1d2d33,roughness:.1,metalness:.2}),0,.04,0,g).rotation.x=-Math.PI/2},
      sand(g){prints(g,0xa98552,6,.55)},
      dust(g){prints(g,0x9ea2a6,6,.6)}
    };

    const group=new THREE.Group();group.name='other-readers';scene.add(group);
    const tonight=choose();
    for(const {trace,spot} of tonight){
      const g=new THREE.Group();g.position.set(spot.x,spot.y||0,spot.z);g.rotation.y=spot.yaw||0;if(spot.y)g.scale.setScalar(1.5);group.add(g);BUILDERS[trace.id](g);
      // A generous invisible handle, so small things are easy to point at.
      const handle=part(new THREE.BoxGeometry(.7,.35,.7),new THREE.MeshBasicMaterial({visible:false}),0,.15,0,g);
      handle.userData={type:'reader-trace',id:trace.id,title:trace.title,author:'Left by another reader.',action:'LOOK',text:trace.text};interactables.push(handle);
    }

    // ---- the visitors' book on a lectern in the Grand Hall, in front of a reader who has just come in
    function entries(key=dayKey()){
      const rand=seeded('visitors:'+key),out=[],base=new Date(key+'T12:00:00Z');
      for(const [i,visitor] of shuffle(VISITORS,rand).slice(0,6).entries()){
        const book=findBook(visitor[3]);const date=new Date(base.getTime()-Math.floor(i/2)*86400000);
        out.push({name:visitor[0],place:visitor[1],note:visitor[2],book:book?.title||null,date:date.toLocaleDateString('en-GB',{day:'numeric',month:'long',timeZone:'UTC'})});
      }
      return out;
    }
    // Once the real visitors' book is set up (visitors-book.js), the lectern shows real signatures and can be signed;
    // until then it holds the invented entries above.
    const signed=entries(),HAND='"La Belle Aurore"',handOf=text=>/[^\u0000-\u00ff\u2010-\u2026]/.test(text)?'Georgia':`${HAND},Georgia`;// a name the hand has no letters for is all in Georgia, never half and half
    let shown=visitorsBook?[]:signed;
    // Aged paper and dark iron-gall ink (22 December 2026, the owner's wish: the pages glared and the names were pale).
    // Laid out at 640 by 400, drawn larger so that the names are sharp.
    // Its paper and its leather are photographs, the same as the open book's on the screen (assets/guest-book, made by
    // scripts/guest-book-art.py); until they have come, plain colours stand in.
    const photos={},photo=(name,then)=>{if(typeof Image==='undefined')return;const i=new Image();i.onload=()=>{photos[name]=i;then()};i.src=`assets/guest-book/${name}.jpg`};
    function drawPage(c,width,height){
      const W=640,H=400;c.setTransform(width/W,0,0,height/H,0,0);
      c.fillStyle='#d9c396';c.fillRect(0,0,W,H);if(photos.paper)for(const x of [0,W/2])c.drawImage(photos.paper,x?200:0,0,440,550,x,0,W/2,H);
      const rand=seeded('visitors-paper');if(!photos.paper)for(let i=0;i<46;i++){c.fillStyle=`rgba(${100+rand()*30|0},${66+rand()*20|0},28,${(.02+rand()*.05).toFixed(3)})`;c.beginPath();c.ellipse(rand()*W,rand()*H,4+rand()*34,3+rand()*20,rand()*3,0,7);c.fill()}
      for(const [x0,y0,x1,y1] of [[0,0,46,0],[W,0,W-46,0],[0,0,0,38],[0,H,0,H-38]]){const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(92,56,20,.42)');g.addColorStop(1,'rgba(92,56,20,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
      {const g=c.createLinearGradient(W/2-34,0,W/2+34,0);g.addColorStop(0,'rgba(70,42,16,0)');g.addColorStop(.5,'rgba(70,42,16,.5)');g.addColorStop(1,'rgba(70,42,16,0)');c.fillStyle=g;c.fillRect(W/2-34,0,68,H)}
      c.fillStyle='#24150a';c.textAlign='center';c.font='bold 22px Georgia';c.fillText('VISITORS',W/4,40);c.fillText(visitorsBook?'— sign the book —':'— tonight —',W*.75,40);
      if(!shown.length){c.font='italic 22px Georgia';c.fillStyle='#24150a';c.fillText('Be the first to sign.',W/4,190);return}
      c.textAlign='left';shown.slice(0,6).forEach((entry,i)=>{const x=i<3?26:W/2+22,y=86+(i%3)*104;const who=`${entry.name}, ${entry.place}`.slice(0,30),hand=handOf(who+entry.note);c.font=`${hand==='Georgia'?'italic bold 20px':'bold 25px'} ${hand}`;c.fillStyle='#0d1730';c.fillText(who,x,y);c.font=`${hand==='Georgia'?16:20}px ${hand}`;c.fillStyle='#1d1108';
        const note=entry.note.length>88?entry.note.slice(0,86).replace(/\s+\S*$/,'')+'…':entry.note,words=`“${note}”`.split(' ');let line='',row=0;for(const w of words){if(c.measureText(line+w).width>W/2-54){c.fillText(line,x,y+24+row*20);line='';row++}line+=w+' '}c.fillText(line,x,y+24+row*20);
        if(entry.book){c.font='italic 14px Georgia';c.fillStyle='#4a2508';c.fillText(entry.book.length>34?entry.book.slice(0,33)+'…':entry.book,x,Math.max(y+70,y+43+row*20))}});
    }
    const pageMap=canvasTexture(drawPage,1024,640);pageMap.anisotropy=8;
    const redrawPage=()=>{const canvas=pageMap?.image;if(canvas?.getContext){drawPage(canvas.getContext('2d'),canvas.width,canvas.height);pageMap.needsUpdate=true}};
    if(typeof document!=='undefined')document.fonts?.load?.(`20px ${HAND}`).then(redrawPage,()=>{});
    photo('paper',redrawPage);
    if(visitorsBook){
      visitorsBook.onChange(list=>{shown=list;redrawPage()});
      setTimeout(()=>visitorsBook.refresh().catch(()=>{}),6000);
    }
    // Readers arrive at x 0, z 24 facing north: the lectern stands a few steps ahead, on the rug's west side, turned to them.
    const LECTERN={x:-2.4,z:19.6,yaw:Math.atan2(2.4,4.4)};
    const lectern=new THREE.Group();lectern.position.set(LECTERN.x,0,LECTERN.z);lectern.rotation.y=LECTERN.yaw;scene.add(lectern);collider?.(LECTERN.x+.35,LECTERN.z,1.7,1.1);
    box(.5,1.05,.4,MAT.darkWood,0,.52,0,lectern);box(.95,.06,.75,MAT.darkWood,0,.08,0,lectern);
    // The book itself (26 December 2026, the owner's wish): a great volume bound in oxblood leather, with one thin gilt
    // line, lying open on the slope with a ribbon down the gutter, and behind it, on a ledge, an inkwell with a
    // goose quill standing in it. The slope tips towards the reader; everything of the book's is in `volume`, whose y=0 is the wood.
    const TILT=.32,volume=new THREE.Group();volume.position.set(0,1.14,.02);volume.rotation.x=TILT;lectern.add(volume);
    const desk=box(1.3,.05,.86,MAT.darkWood,0,-.025,0,volume),lip=box(1.3,.075,.03,MAT.darkWood,0,.0125,.43,volume);
    const HALF=.53,DEEP=.65,BOARD={half:.6,deep:.78,thick:.024};
    // Leather: a grain of small creases, with one worn gilt line round it.
    const drawLeather=(c,W,H)=>{
      const rand=seeded('visitors-leather');c.fillStyle='#6a211b';c.fillRect(0,0,W,H);if(photos.leather)for(let x=0;x<W;x+=256)for(let y=0;y<H;y+=256)c.drawImage(photos.leather,x,y,256,256);else
      for(let i=0;i<2600;i++){c.strokeStyle=rand()<.5?'rgba(24,5,4,.22)':'rgba(190,92,66,.13)';c.lineWidth=.6+rand();const x=rand()*W,y=rand()*H,a=rand()*6.3,l=2+rand()*6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.9)*l*1.6,y+Math.sin(a+.9)*l*1.6);c.stroke()}
      c.strokeStyle='#a98246';c.lineWidth=2;for(const [x0,y0,x1,y1] of [[12,12,W-12,12],[12,H-12,W-12,H-12],[12,12,12,H-12],[W-12,12,W-12,H-12]])for(let i=0;i<40;i++){c.globalAlpha=.25+rand()*.65;c.beginPath();c.moveTo(x0+(x1-x0)*i/40,y0+(y1-y0)*i/40);c.lineTo(x0+(x1-x0)*(i+1)/40,y0+(y1-y0)*(i+1)/40);c.stroke()}c.globalAlpha=1;
    },leatherMap=canvasTexture(drawLeather,384,512);
    photo('leather',()=>{const canvas=leatherMap?.image;if(canvas?.getContext){drawLeather(canvas.getContext('2d'),canvas.width,canvas.height);leatherMap.needsUpdate=true}});
    // The hall's lamps are strong and near: these are all set darker than they are to look.
    const leather=std({map:leatherMap,color:0xa89490,roughness:.72});
    const boards=[-1,1].map(side=>box(BOARD.half,BOARD.thick,BOARD.deep,leather,side*(BOARD.half/2+.004),BOARD.thick/2,0,volume));
    const spine=cyl(.034,.034,BOARD.deep-.004,leather,0,-.004,0,volume,14);spine.rotation.x=Math.PI/2;
    // The leaves rise out of the gutter and fall away to the fore-edge, thicker on the left: that many have signed.
    const leaf=x=>{const u=Math.min(1,Math.abs(x)/HALF),thick=x<0?.062:.05;return BOARD.thick+.012+thick*Math.pow(Math.min(1,u/.2),.55)*(1-.42*Math.max(0,(u-.2)/.8)**1.5)};
    const bend=(geometry,fn)=>{const p=geometry.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,...fn(p.getX(i),p.getY(i),p.getZ(i)));geometry.computeVertexNormals();return geometry};
    const edgeMap=canvasTexture((c,W,H)=>{const rand=seeded('visitors-edges');c.fillStyle='#a98a52';c.fillRect(0,0,W,H);for(let y=0;y<H;y+=2){c.fillStyle=rand()<.5?`rgba(70,44,16,${(.1+rand()*.35).toFixed(2)})`:`rgba(240,214,150,${(rand()*.3).toFixed(2)})`;c.fillRect(0,y,W,1+rand())}},64,64);
    const block=part(bend(new THREE.BoxGeometry(HALF*2,1,DEEP,48,1,1),(x,y,z)=>[x,y>0?leaf(x)-.002:BOARD.thick,z]),std({map:edgeMap,color:0x6a6050,roughness:.9}),0,0,0,volume);
    // The open pages glow very faintly, as if a reading lamp were on them; more than this washed the ink out, and so did the
    // lamps' sheen, so the paper is matt.
    const pages=part(bend(new THREE.PlaneGeometry(HALF*2,DEEP,48,1),(x,y)=>[x,leaf(x),-y]),new THREE.MeshLambertMaterial({map:pageMap,color:0x645c4e,emissive:0xffffff,emissiveMap:pageMap,emissiveIntensity:.035}),0,0,0,volume);
    // The ribbon: down the gutter, over the tail of the book and the lip of the lectern, its end hanging.
    const RIBBON=[[-.34,.05],[.33,.05],[.375,.044],[.41,.06],[.452,.056],[.462,.02],[.44,-.1],[.4,-.23]];
    const ribbon=part(bend(new THREE.PlaneGeometry(.03,1,1,RIBBON.length-1),(x,y)=>{const i=Math.round((.5-y)*(RIBBON.length-1)),[z,up]=RIBBON[i];return [x+.012+i*.003,up,z]}),std({color:0x173229,roughness:.75,side:THREE.DoubleSide}),0,0,0,volume);
    // The ledge, the inkwell and the quill, upright behind the book.
    const ledge=box(1.3,.04,.24,MAT.darkWood,0,1.27,-.5,lectern);for(const x of [-.5,.5])box(.05,.3,.16,MAT.darkWood,x,1.11,-.46,lectern);
    const stoneware=std({color:0x4d3f2c,roughness:.45}),dip=std({color:0x3a2010,roughness:.35}),ink=std({color:0x07070a,roughness:.3}),well=new THREE.Group();well.position.set(-.42,1.29,-.5);lectern.add(well);
    const bottle=cyl(.075,.078,.075,stoneware,0,.0375,0,well,20);cyl(.03,.075,.03,dip,0,.09,0,well,20);cyl(.026,.028,.025,dip,0,.115,0,well,16);cyl(.033,.03,.012,dip,0,.13,0,well,16);cyl(.021,.021,.002,ink,0,.1365,0,well,12);
    const featherMap=canvasTexture((c,W,H)=>{
      // Each vane is laid in and then its barbs drawn one by one, with a place or two where they have parted.
      const rand=seeded('goose'),M=W*.46,wide=(side,u)=>W*(side<0?.27:.43)*Math.min(1,(u/.2)**.6)*Math.min(1,((1-u)/.2)**.6);
      c.clearRect(0,0,W,H);
      for(const side of [-1,1]){
        c.fillStyle=side<0?'#c9bca2':'#d9cdb4';c.beginPath();c.moveTo(M,H*.02);for(let i=0;i<=40;i++){const u=1-i/40;c.lineTo(M+side*wide(side,u)*.93,H*(.02+.74*(1-u))-W*.16*Math.sin(Math.PI*u))}c.lineTo(M,H*.76);c.closePath();c.fill();
        let tone=0;for(let i=0;i<760;i++){const u=i/760,y=H*(.02+.74*(1-u)),l=wide(side,u)*(.95+rand()*.07);tone=tone*.94+(rand()-.5)*13;const v=(side<0?198:218)+tone-Math.max(0,u-.66)*110;
          c.strokeStyle=`rgba(${v|0},${v*.95|0},${v*.84|0},.85)`;c.lineWidth=1.1;c.beginPath();c.moveTo(M,y+W*.12);c.quadraticCurveTo(M+side*l*.6,y+W*.05,M+side*l,y-W*.16*Math.sin(Math.PI*u));c.stroke()}
        c.globalCompositeOperation='destination-out';c.lineWidth=2.5;for(const u of side<0?[.62]:[.3,.74]){const y=H*(.02+.74*(1-u)),l=wide(side,u);c.beginPath();c.moveTo(M+side*l*.45,y+W*.03);c.lineTo(M+side*l*1.1,y-W*.17);c.stroke()}c.globalCompositeOperation='source-over';
      }
      const shaft=c.createLinearGradient(M-3,0,M+3,0);shaft.addColorStop(0,'#f1e7d0');shaft.addColorStop(1,'#a8977a');c.fillStyle=shaft;c.beginPath();c.moveTo(M,H*.02);c.lineTo(M+3,H*.8);c.lineTo(M-3,H*.8);c.closePath();c.fill();
    },192,768);
    const QUILL=.66,sweep=y=>[-.13*(y/QUILL)**2-.02*y/QUILL,-.04*(y/QUILL)**2];// it leans to the left, clear of the sign, more towards its tip
    const quill=new THREE.Group();quill.position.set(0,.07,0);quill.rotation.set(-.1,.35,.2);well.add(quill);
    const feather=part(bend(new THREE.PlaneGeometry(.15,QUILL,2,16),(x,y)=>{const up=y+QUILL/2,[dx,dz]=sweep(up);return [x+dx,up,dz-Math.abs(x)*.25]}),std({map:featherMap,color:0x8f8672,alphaTest:.5,side:THREE.DoubleSide,roughness:.9}),0,0,0,quill);
    const barrel=part(new THREE.CylinderGeometry(.0055,.007,.22,7),std({color:0xd8c79c,roughness:.5}),-.004,.1,0,quill);barrel.rotation.z=.05;
    let page=0;
    const bookData={type:'reader-trace',id:'visitors-book',title:'The visitors’ book',author:visitorsBook?'Signed by readers from all over the world. Add your name.':'Signed by readers who came in after dark.',action:visitorsBook?'READ & SIGN':'READ'};
    // A lit sign on a brass stand beside the lectern, so nobody walks past the book without noticing it.
    const signMap=canvasTexture((c,W,H)=>{c.fillStyle='#24170d';c.fillRect(0,0,W,H);c.strokeStyle='#d7ae60';c.lineWidth=8;c.strokeRect(8,8,W-16,H-16);c.lineWidth=2;c.strokeRect(20,20,W-40,H-40);
      c.fillStyle='#ffe2a0';c.textAlign='center';c.font='bold 46px Georgia';c.fillText('THE VISITORS’ BOOK',W/2,92);c.fillStyle='#d7ae60';c.fillRect(W/2-90,112,180,3);
      c.fillStyle='#f3dcae';c.font='italic 30px Georgia';
      const lines=visitorsBook?['Please sign your name','and tell us where you are reading from']:['Read the names of readers','who came in after dark'];lines.forEach((line,i)=>c.fillText(line,W/2,168+i*40));
      c.font='34px Georgia';c.fillStyle='#d7ae60';c.fillText('✒',W/2,H-34)},640,300);
    const stand=new THREE.Group();stand.position.set(.95,0,.05);lectern.add(stand);
    const signMaterial=std({map:signMap,emissive:0xffffff,emissiveMap:signMap,emissiveIntensity:.55,roughness:.8});
    cyl(.025,.025,1.7,colours.metal,0,.85,0,stand,8);cyl(.2,.24,.04,colours.metal,0,.02,0,stand,16);
    const board=box(1.04,.52,.04,MAT.darkWood,0,1.86,0,stand);board.rotation.x=-.12;
    const sign=part(new THREE.PlaneGeometry(.96,.45),signMaterial,0,1.865,.025,stand);sign.rotation.x=-.12;
    // And a larger plaque on the south wall by the entrance, where the book used to stand, for a reader who turns round.
    const plaqueMap=canvasTexture((c,W,H)=>{c.fillStyle='#24170d';c.fillRect(0,0,W,H);c.strokeStyle='#d7ae60';c.lineWidth=10;c.strokeRect(10,10,W-20,H-20);
      c.fillStyle='#ffe2a0';c.textAlign='center';c.font='bold 64px Georgia';c.fillText(visitorsBook?'PLEASE SIGN THE VISITORS’ BOOK':'THE VISITORS’ BOOK',W/2,H/2+10);
      c.fillStyle='#d7ae60';c.font='italic 30px Georgia';c.fillText('It lies open on a lectern in the hall, by the rug',W/2,H-40)},1280,220);
    const wall=new THREE.Group();wall.position.set(4.5,0,29.7);wall.rotation.y=Math.PI;scene.add(wall);
    box(2.5,.48,.06,MAT.darkWood,0,3.05,-.68,wall);
    const plaque=part(new THREE.PlaneGeometry(2.4,.41),std({map:plaqueMap,emissive:0xffffff,emissiveMap:plaqueMap,emissiveIntensity:.6,roughness:.8}),0,3.05,-.645,wall);
    for(const m of [pages,block,...boards,spine,ribbon,desk,lip,ledge,bottle,feather,barrel,board,sign,plaque]){m.userData=bookData;interactables.push(m)}

    function interact(object){
      const data=object?.userData;if(data?.type!=='reader-trace')return false;
      if(data.id==='visitors-book'&&visitorsBook){visitorsBook.open();playSample?.('pageTurn',.5,.95);return true}
      if(data.id==='visitors-book'){const entry=signed[page++%signed.length];showNotice(`${entry.date} — ${entry.name}, ${entry.place}: “${entry.note}”${entry.book?` (${entry.book})`:''}`,7);playSample?.('pageTurn',.5,.95);return true}
      showNotice(data.text,8);return true;
    }

    // ---- someone else, somewhere in the building
    const SOUNDS=[
      ()=>{for(let i=0;i<5;i++)setTimeout(()=>playSample?.('woodStep'+(i%3),.22,.86),i*560)},
      ()=>playSample?.('pageTurn',.18,.92),
      ()=>playSample?.('floorboardCreak',.35,.9),
      ()=>playSample?.('doorOpen',.14,.9),
      ()=>{playSample?.('pageTurn',.14,.95);setTimeout(()=>playSample?.('pageTurn',.12,.9),1400)}
    ];
    let wait=40+Math.random()*50;
    function update(dt){
      wait-=dt;if(wait>0)return;
      wait=55+Math.random()*95;
      if(isQuietMoment())SOUNDS[Math.floor(Math.random()*SOUNDS.length)]();
    }

    return {interact,update,tonight:tonight.map(p=>p.trace.id),signed,choose,entries,group};
  };
})();
