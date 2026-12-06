// Christmas in the Grand Hall (4 December 2026, the owner's wish), from 1 December to Twelfth Night (6 January), or any
// day with ?christmas. Two things, in the open floor of the hall's south-west quarter, left of a reader coming in:
//
// The tree, dressed as trees were in the 1840s, after the Illustrated London News's engraving of the royal family's tree
// at Windsor (December 1848): drawn candles (flames that flicker, no light), gilt walnuts, red apples, paper cornucopias,
// a few very small books, a star, brown-paper parcels underneath. Clio climbs into it now and then (game.js, Clio's
// errands, `cat`), bats at the low walnut, and takes the tree skirt for a throne.
//
// The Advent calendar: a walnut cabinet of twenty-four numbered doors, one for each day of December to Christmas Eve.
// A door opens from its own day (`ADVENT`, in order); behind it, a picture, and a Christmas passage from a book on the
// library's shelves; a second look opens the book at the page (game.js's openBook, as the Room of Books Within Books
// does). Every passage is checked against the book's bundled text by a test (christmas.test.cjs). Opened doors are
// kept for the season (`athenaeum-advent-<year>`); all twenty-four light the star on the cabinet, counted for good
// (`athenaeum-advent-complete`). ?advent=N opens the calendar as on N December, for checking.
//
// No lights of its own: the hall's lamps reach it. Repeated parts are InstancedMeshes.
(function(){
  'use strict';

  const TREE={x:-14,z:26.4,tub:.62,foot:.66,height:4.3,radius:1.65};
  const CALENDAR={x:-11.2,z:30.2,yaw:Math.PI,w:1.34,h:2.36,d:.38,cols:4,rows:6};
  // Clio's stocking, on the chimney breast west of the hall's fire (its stone face is at z −28.2, the opening x −15.4 to −10.6),
  // and the four tall windows of the hall's north wall (game.js: x −12, −4, 4 and 12, glass at z −30.62, 5 m by 5.8 m).
  const STOCKING={x:-16.25,y:1.45,z:-28.16};
  const HALL_WINDOWS={xs:[-12,-4,4,12],y:5.2,z:-30.5,w:4.86,h:5.66};

  // One passage a day. `id` is a book always on the shelves (game.js's core list, data/new-books.js or the curious
  // rooms); `passage` is copied from its text (whitespace aside); `motif` is the little picture behind the door.
  const ADVENT=[
    {day:1,id:514,title:'Little Women',author:'Louisa May Alcott',motif:'presents',
      passage:'“Christmas won’t be Christmas without any presents,” grumbled Jo, lying on the rug.'},
    {day:2,id:1342,title:'Pride and Prejudice',author:'Jane Austen',motif:'carriage',
      passage:'On the following Monday, Mrs. Bennet had the pleasure of receiving her brother and his wife, who came, as usual, to spend the Christmas at Longbourn.'},
    {day:3,id:2591,title:'Grimms’ Fairy Tales',author:'The Brothers Grimm',motif:'shoes',
      passage:'One evening, about Christmas-time, as he and his wife were sitting over the fire chatting together, he said to her, ‘I should like to sit up and watch tonight,'},
    {day:4,id:7256,title:'The Gift of the Magi',author:'O. Henry',motif:'coins',
      passage:'One dollar and eighty-seven cents. That was all. And sixty cents of it was in pennies.'},
    {day:5,id:882,title:'Sketches by Boz',author:'Charles Dickens',motif:'pudding',
      passage:'Christmas time! That man must be a misanthrope indeed, in whose breast something like a jovial feeling is not roused—in whose mind some pleasant associations are not awakened—by the recurrence of Christmas.'},
    {day:6,id:146,title:'A Little Princess',author:'Frances Hodgson Burnett',motif:'sixpence',
      passage:'"He wouldn\'t have given me his Christmas sixpence if I hadn\'t looked as if I needed it."'},
    {day:7,id:105,title:'Persuasion',author:'Jane Austen',motif:'fire',
      passage:'On one side was a table occupied by some chattering girls, cutting up silk and gold paper; and on the other were tressels and trays, bending under the weight of brawn and cold pies, where riotous boys were holding high revel; the whole completed by a roaring Christmas fire, which seemed determined to be heard, in spite of all the noise of the others.'},
    {day:8,id:158,title:'Emma',author:'Jane Austen',motif:'snow',
      passage:'At Christmas every body invites their friends about them, and people think little of even the worst weather.'},
    {day:9,id:678,title:'The Cricket on the Hearth',author:'Charles Dickens',motif:'kettle',
      passage:'The kettle began it! Don’t tell me what Mrs. Peerybingle said. I know better.'},
    {day:10,id:1260,title:'Jane Eyre',author:'Charlotte Brontë',motif:'cake',
      passage:'such a beating of eggs, sorting of currants, grating of spices, compounding of Christmas cakes, chopping up of materials for mince-pies, and solemnising of other culinary rites, as words can convey but an inadequate notion of to the uninitiated like you.'},
    {day:11,id:4010,title:'Marmion',author:'Walter Scott',motif:'logs',
      passage:'HEAP on more wood! the wind is chill; But let it whistle as it will, We’ll keep our Christmas merry still.'},
    {day:12,id:1661,title:'The Adventures of Sherlock Holmes',author:'Arthur Conan Doyle',motif:'goose',
      passage:'Besides, it is the season of forgiveness. Chance has put in our way a most singular and whimsical problem, and its solution is its own reward.'},
    {day:13,id:768,title:'Wuthering Heights',author:'Emily Brontë',motif:'holly',
      passage:'I smelt the rich scent of the heating spices; and admired the shining kitchen utensils, the polished clock, decked in holly, the silver mugs ranged on a tray ready to be filled with mulled ale for supper;'},
    {day:14,id:766,title:'David Copperfield',author:'Charles Dickens',motif:'lamp',
      passage:'The year came round to Christmas-time, and I had been at home above two months. I had seen Agnes frequently.'},
    {day:15,id:10669,title:'At Last: A Christmas in the West Indies',author:'Charles Kingsley',motif:'flowers',
      passage:'We gathered a nosegay of the loveliest flowers, under a burning sun, within ten days of Christmas;'},
    {day:16,id:1524,title:'Hamlet',author:'William Shakespeare',motif:'cock',
      passage:'Some say that ever ’gainst that season comes Wherein our Saviour’s birth is celebrated, The bird of dawning singeth all night long;'},
    {day:17,id:289,title:'The Wind in the Willows',author:'Kenneth Grahame',motif:'lantern',
      passage:'Villagers all, this frosty tide, Let your doors swing open wide, Though wind may follow, and snow beside, Yet draw us in by your fire to bide; Joy shall be yours in the morning!'},
    {day:18,id:580,title:'The Pickwick Papers',author:'Charles Dickens',motif:'mistletoe',
      passage:'From the centre of the ceiling of this kitchen, old Wardle had just suspended, with his own hands, a huge branch of mistletoe,'},
    {day:19,id:1597,title:'Andersen’s Fairy Tales',author:'Hans Christian Andersen',motif:'tree',
      passage:'The candles were now lighted--what brightness! What splendor! The Tree trembled so in every bough that one of the tapers set fire to the foliage.'},
    {day:20,id:45,title:'Anne of Green Gables',author:'L. M. Montgomery',motif:'window',
      passage:'Christmas morning broke on a beautiful white world. It had been a very mild December and people had looked forward to a green Christmas; but just enough snow fell softly in the night to transfigure Avonlea.'},
    {day:21,id:1400,title:'Great Expectations',author:'Charles Dickens',motif:'bottles',
      passage:'Every Christmas Day he presented himself, as a profound novelty, with exactly the same words, and carrying the two bottles like dumb-bells.'},
    {day:22,id:2701,title:'Moby-Dick',author:'Herman Melville',motif:'ship',
      passage:'At last the anchor was up, the sails were set, and off we glided. It was a short, cold Christmas;'},
    {day:23,id:7256,title:'The Gift of the Magi',author:'O. Henry',motif:'star',
      passage:'The magi, as you know, were wise men—wonderfully wise men—who brought gifts to the Babe in the manger. They invented the art of giving Christmas presents.'},
    {day:24,id:46,title:'A Christmas Carol',author:'Charles Dickens',motif:'bells',
      passage:'May that be truly said of us, and all of us! And so, as Tiny Tim observed, God bless Us, Every One!'}
  ];

  // The season: 1 December to 6 January. Its year is December's, so a January visit keeps the doors opened before.
  const inSeason=date=>date.getMonth()===11||date.getMonth()===0&&date.getDate()<=6;
  const seasonYear=date=>date.getMonth()===0?date.getFullYear()-1:date.getFullYear();
  // How many doors may be open: the day of December, all of them after Christmas Eve.
  const doorsDue=date=>date.getMonth()===11?Math.min(24,date.getDate()):24;
  const ordinal=n=>n+(n%10===1&&n!==11?'st':n%10===2&&n!==12?'nd':n%10===3&&n!==13?'rd':'th');

  window.ATHENAEUM_ADVENT=ADVENT;
  window.christmasSeason={inSeason,seasonYear,doorsDue};

  window.createChristmas=function(options){
    const {THREE,scene,MAT,interactables,canvasTexture,showNotice,showCard=null,collider,player,openBook=null,tone=null,playSample=null,analytics=null,
      storage=window.localStorage,search=location.search,now=()=>new Date(),catState=()=>null,callCat=null}=options;
    const query=new URLSearchParams(search),date=now(),forced=query.has('christmas')||query.has('advent')||['christmas','advent','christmas-tree','advent-calendar'].includes((query.get('room')||'').toLowerCase());
    if(!forced&&!inSeason(date))return null;
    const year=seasonYear(inSeason(date)?date:new Date(date.getFullYear(),11,1));
    const asked=parseInt(query.get('advent'),10),due=Number.isFinite(asked)?Math.max(0,Math.min(24,asked)):inSeason(date)?doorsDue(date):24;
    const KEY=`athenaeum-advent-${year}`,DONE='athenaeum-advent-complete';
    const read=(key,fallback)=>{try{return JSON.parse(storage?.getItem(key))??fallback}catch(e){return fallback}};
    const opened=new Set((read(KEY,[])||[]).filter(n=>Number.isInteger(n)&&n>=1&&n<=24));
    const save=()=>{try{storage?.setItem(KEY,JSON.stringify([...opened].sort((a,b)=>a-b)))}catch(e){}};

    const owned=[],own=x=>{owned.push(x);return x};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    const mark=(object,data)=>{object.userData=data;interactables.push(object);return object};
    const add=(geometry,material,x,y,z,parent)=>{const m=new THREE.Mesh(own(geometry),material);m.position.set(x,y,z);parent.add(m);return m};
    const dummy=new THREE.Object3D();

    // ---------- the tree ----------
    const tree=new THREE.Group();tree.name='christmas-tree';tree.position.set(TREE.x,0,TREE.z);scene.add(tree);
    const TREE_CARD={type:'christmas-tree',title:'A Christmas tree',action:'LOOK',
      author:'Dressed as trees were in the 1840s: candles, gilt walnuts, red apples, paper cornucopias for sweets and, this being a library, a few very small books.'};
    const TREE_TEXT='The custom came to Britain from Germany. Queen Charlotte set up a tree at Windsor for a children’s party in 1800, but it was the Illustrated London News’s engraving of Victoria and Albert’s family round their tree at Windsor, in December 1848, that set households all over the country wanting one. Real candles on a tree were lit for a few minutes at a time, with a bucket of water by; these are drawn, and quite safe.';
    const FIR_TREE='Out in the woods stood a nice little Fir Tree.';
    {
      const tubWood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),hoop=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});
      const skirt=std({color:0x7a1f22,roughness:.95}),skirtEdge=std({color:0xe8dcc0,roughness:.9});
      // A round skirt of red baize with a cream border (Clio's throne), then the tub with its brass hoops.
      add(new THREE.CylinderGeometry(1.55,1.55,.02,36),skirt,0,.012,0,tree);add(new THREE.TorusGeometry(1.55,.025,6,44),skirtEdge,0,.02,0,tree).rotation.x=Math.PI/2;
      mark(add(new THREE.CylinderGeometry(.46,.38,TREE.tub,16),tubWood,0,TREE.tub/2,0,tree),TREE_CARD);
      for(const y of [.12,.5]){const h=add(new THREE.TorusGeometry(.38+.08*y/TREE.tub+.012,.018,6,24),hoop,0,y,0,tree);h.rotation.x=Math.PI/2}
      add(new THREE.CylinderGeometry(.06,.08,TREE.height,8),std({color:0x3b2a1c,roughness:1}),0,TREE.tub+TREE.height/2-.3,0,tree);
      // Seven tiers of foliage, each a cone, a little turned from the one below so the branches don't line up.
      const needles=std({color:0x1f3d26,roughness:.92,flatShading:true}),needlesDark=std({color:0x173020,roughness:.95,flatShading:true});
      // The rim of each tier is ragged and droops, so the branches read as branches and not as a lampshade.
      const TIERS=9,base=TREE.foot;let seed=7;const rand=()=>(seed=(seed*16807)%2147483647)/2147483647;
      for(let i=0;i<TIERS;i++){const f=i/TIERS,r=TREE.radius*(1-f*.9),h=1.05-f*.4,y=base+i*(TREE.height-.95)/TIERS+h/2;
        const geometry=new THREE.ConeGeometry(r,h,16,2),pos=geometry.attributes.position;
        for(let v=0;v<pos.count;v++){const py=pos.getY(v);if(py>-h/2+.01)continue;const tip=(v%2?1.12:.86)+rand()*.08;pos.setX(v,pos.getX(v)*tip);pos.setZ(v,pos.getZ(v)*tip);pos.setY(v,py-(tip>1?.09:0)-rand()*.05)}
        geometry.computeVertexNormals();const cone=add(geometry,i%2?needlesDark:needles,0,y,0,tree);cone.rotation.y=i*.7;mark(cone,TREE_CARD)}
    }
    // Where the foliage's skin is at a height: a cone from the foot (full radius) to the tip.
    const TOP=TREE.foot+TREE.height-.05;
    const skin=y=>Math.max(.05,TREE.radius*(TOP-y)/(TOP-TREE.foot)*.92);
    const golden=Math.PI*(3-Math.sqrt(5));
    function scatter(count,seed,from=.08,to=.9){const out=[];for(let i=0;i<count;i++){const t=from+(to-from)*((i+.5)/count),y=TREE.foot+.15+t*(TOP-TREE.foot-.4),a=(i+seed)*golden*1.0+seed,r=skin(y);out.push({x:Math.cos(a)*r,y,z:Math.sin(a)*r,a})}return out}
    function instanced(geometry,material,spots,setup){const m=new THREE.InstancedMesh(own(geometry),material,spots.length);spots.forEach((s,i)=>{dummy.position.set(s.x,s.y,s.z);dummy.rotation.set(0,-s.a,0);dummy.scale.set(1,1,1);setup?.(dummy,s,i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)});m.instanceMatrix.needsUpdate=true;tree.add(m);return m}
    // Candles on the ends of the branches, upright, with their flames.
    const candleSpots=scatter(34,.3,.02,.92).map(s=>({...s,x:s.x*1.02,z:s.z*1.02}));
    instanced(new THREE.CylinderGeometry(.014,.014,.1,6),std({color:0xf4ecd6,roughness:.6,emissive:0x2a2214,emissiveIntensity:.4}),candleSpots,d=>{d.position.y+=.05;d.rotation.set(0,0,0)});
    const flameMat=own(new THREE.MeshBasicMaterial({color:0xffc35a,transparent:true,opacity:.92,depthWrite:false}));
    const flames=instanced(new THREE.ConeGeometry(.013,.05,6),flameMat,candleSpots,d=>{d.position.y+=.125;d.rotation.set(0,0,0)});flames.renderOrder=2;
    // Gilt walnuts, red apples, paper cornucopias in their colours, and little books.
    const gilt=std({color:0xd4a640,metalness:.75,roughness:.32});
    instanced(new THREE.SphereGeometry(.04,10,8),gilt,scatter(30,2.1),d=>{d.scale.set(1,1.2,1);d.position.y-=.05});
    instanced(new THREE.SphereGeometry(.055,10,8),std({color:0xa3201c,roughness:.45}),scatter(16,4.4,.04,.75),d=>{d.position.y-=.06});
    const papers=[0xf3e7c8,0xd77a8c,0x6f8fc0,0xe2c05c,0x9bc48b];
    const horns=instanced(new THREE.ConeGeometry(.05,.15,8,1,true),std({color:0xffffff,roughness:.8,side:THREE.DoubleSide}),scatter(14,6.7,.05,.7),d=>{d.rotation.set(Math.PI,0,.25);d.position.y-=.04});
    for(let i=0;i<horns.count;i++)horns.setColorAt(i,new THREE.Color(papers[i%papers.length]));horns.instanceColor.needsUpdate=true;
    const spines=[0x7a1f22,0x24452f,0x23365e,0x5a3a1e,0x4a2a52];
    const minis=instanced(new THREE.BoxGeometry(.06,.085,.025),std({color:0xffffff,roughness:.7}),scatter(12,9.2,.1,.8),d=>{d.rotation.y+=Math.PI/2;d.position.y-=.07});
    for(let i=0;i<minis.count;i++)minis.setColorAt(i,new THREE.Color(spines[i%spines.length]));minis.instanceColor.needsUpdate=true;
    // A gilt star on the top.
    {const shape=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.075:.18,a=Math.PI/2+i*Math.PI/5;shape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
      // Two stars crossed, so it is a star from every side.
      const starGeometry=own(new THREE.ExtrudeGeometry(shape,{depth:.03,bevelEnabled:false}));starGeometry.translate(0,0,-.015);const starMat=std({color:0xe8c35a,metalness:.7,roughness:.3,emissive:0x5a4010,emissiveIntensity:.5});
      for(const r of [0,Math.PI/2]){const star=new THREE.Mesh(starGeometry,starMat);star.position.set(0,TOP+.18,0);star.rotation.y=r;tree.add(star);mark(star,TREE_CARD)}}
    // Brown-paper parcels tied with string, on the side away from Clio's place on the skirt.
    {const paper=std({color:0x9b7a52,roughness:.95}),string=std({color:0xd9c9a3,roughness:.9});
      for(const [x,z,w,h,d,r] of [[-.95,-.7,.38,.22,.3,.3],[-.8,.5,.3,.3,.3,-.2],[.4,-1.1,.45,.16,.32,.9],[-1.25,-.05,.24,.14,.2,.1]]){
        const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=r;tree.add(g);add(new THREE.BoxGeometry(w,h,d),paper,0,h/2+.02,0,g);
        add(new THREE.BoxGeometry(w+.006,h+.006,.012),string,0,h/2+.02,0,g);add(new THREE.BoxGeometry(.012,h+.006,d+.006),string,0,h/2+.02,0,g);
        mark(g.children[0],{type:'christmas-parcels',title:'Parcels under the tree',author:'Brown paper and string. One is book-shaped. They all are, rather.',action:'LOOK'})}}
    collider?.(TREE.x,TREE.z,TREE.radius*1.9,TREE.radius*1.9,'christmas tree');

    // Clio's places: where she gets in (on the side facing the rug), the branch she sits on, the walnut she bats, and her
    // throne on the skirt (on the south side, towards the door).
    const out=new THREE.Vector2(1,.35).normalize(),south=new THREE.Vector2(.2,1).normalize();
    const catFoot=new THREE.Vector3(TREE.x+out.x*(TREE.radius+.55),0,TREE.z+out.y*(TREE.radius+.55)),catBranch=new THREE.Vector3(TREE.x+out.x*(TREE.radius-.2),.82,TREE.z+out.y*(TREE.radius-.2));
    const catSkirt=new THREE.Vector3(TREE.x+south.x*1.3,0,TREE.z+south.y*1.3),catYaw=Math.atan2(-out.y,out.x);
    // The walnut she bats: on a thread from a low branch, just beside her branch.
    const swing=new THREE.Group();swing.position.set(out.x*1.42-out.y*.4,1.32,out.y*1.42+out.x*.4);tree.add(swing);
    add(new THREE.CylinderGeometry(.002,.002,.3,4),std({color:0xd9c9a3}),0,-.15,0,swing);add(new THREE.SphereGeometry(.05,12,8),gilt,0,-.32,0,swing);
    let swingT=0,swingAmp=0;

    // ---------- the Advent calendar ----------
    const cal=new THREE.Group();cal.name='advent-calendar';cal.position.set(CALENDAR.x,0,CALENDAR.z);cal.rotation.y=CALENDAR.yaw;scene.add(cal);
    const {w,h,d,cols,rows}=CALENDAR,wood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});
    const CARD={type:'advent-card',title:'The Advent calendar',action:'READ',
      author:'Twenty-four little doors, one for each day of December until Christmas Eve. Behind each is a Christmas passage from a book on the library’s shelves.'};
    const doorW=.25,doorH=.26,pitchX=(w-.18)/cols,pitchY=.3,y0=.42,front=d/2;
    {
      // The carcass: back, sides, top and bottom, a plinth on bracket feet, a cornice, and a pediment with a plate.
      add(new THREE.BoxGeometry(w,h-.3,.03),wood,0,.3+(h-.3)/2,-d/2+.015,cal);
      for(const s of [-1,1])add(new THREE.BoxGeometry(.05,h-.3,d),wood,s*(w/2-.025),.3+(h-.3)/2,0,cal);
      add(new THREE.BoxGeometry(w+.08,.1,d+.06),wood,0,.3,.01,cal);add(new THREE.BoxGeometry(w+.12,.1,d+.1),wood,0,h+.02,.02,cal);
      for(const [x,z] of [[-1,1],[1,1],[-1,-1],[1,-1]])add(new THREE.BoxGeometry(.12,.25,.12),wood,x*(w/2-.02),.125,z*(d/2-.04),cal);
      // Shelves and partitions behind the doors: the cells the pictures sit in.
      const inner=std({color:0x241510,roughness:.9});
      for(let r=0;r<=rows;r++)add(new THREE.BoxGeometry(w-.1,.02,d-.06),inner,0,y0-pitchY/2+r*pitchY,0,cal);
      for(let c=1;c<cols;c++)add(new THREE.BoxGeometry(.02,rows*pitchY,d-.06),inner,-((cols*pitchX)/2)+c*pitchX,y0-pitchY/2+rows*pitchY/2,0,cal);
      // The pediment: a low triangle, the plate, and a sprig of holly.
      const ped=new THREE.Shape();ped.moveTo(-w/2-.06,0);ped.lineTo(w/2+.06,0);ped.lineTo(0,.34);ped.lineTo(-w/2-.06,0);
      add(new THREE.ExtrudeGeometry(ped,{depth:.08,bevelEnabled:false}),wood,0,h+.07,-.02,cal);
      const plate=own(canvasTexture((c,W,H)=>{c.fillStyle='#c79d4e';c.fillRect(0,0,W,H);c.strokeStyle='#5d4318';c.lineWidth=6;c.strokeRect(7,7,W-14,H-14);c.fillStyle='#2b1d0e';c.textAlign='center';
        c.font='bold 46px Georgia';c.fillText('ADVENT',W/2,62);c.font='italic 22px Georgia';c.fillText('a door a day until Christmas Eve',W/2,98)},512,120));
      // The plate stands clear of its brass mount: laid on the mount's own face, the two flickered.
      mark(add(new THREE.PlaneGeometry(.92,.215),std({map:plate,roughness:.45,metalness:.35}),0,h-.12,front+.03,cal),CARD);
      add(new THREE.BoxGeometry(.98,.26,.02),brass,0,h-.12,front+.002,cal);
      const leaf=std({color:0x1d4a24,roughness:.5,side:THREE.DoubleSide}),berry=std({color:0xb01818,roughness:.35});
      for(const [x,rz] of [[-.11,.5],[.11,-.5],[0,0]]){const l=add(new THREE.CircleGeometry(.07,5),leaf,x,h+.2,.07,cal);l.scale.set(1.6,.7,1);l.rotation.z=rz}
      for(const [x,y] of [[-.025,.22],[.02,.235],[.005,.205]])add(new THREE.SphereGeometry(.022,8,6),berry,x,h+y-.02,.1,cal);
    }
    // A brass star on the pediment's point, dull until every door has been opened.
    const finialMat=std({color:0x8a6a2e,metalness:.6,roughness:.5,emissive:0x000000});
    {const shape=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2?.04:.1,a=Math.PI/2+i*Math.PI/5;shape[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
      mark(add(new THREE.ExtrudeGeometry(shape,{depth:.02,bevelEnabled:false}),finialMat,0,h+.5,.02,cal),CARD)}

    // The doors' faces and the pictures behind them, each drawn once on an atlas of 4 by 6 cells.
    const CW=256,CH=264;
    const cellOf=day=>{const i=day-1;return {c:i%cols,r:Math.floor(i/cols)}};
    const doorAtlas=own(canvasTexture((g,W,H)=>{for(const a of ADVENT){const {c,r}=cellOf(a.day),x=c*CW,y=r*CH,red=(a.day+r)%2===0;
      g.fillStyle=red?'#6e1a1d':'#1f4a2c';g.fillRect(x,y,CW,CH);g.strokeStyle='#c9a253';g.lineWidth=7;g.strokeRect(x+12,y+12,CW-24,CH-24);g.lineWidth=2;g.strokeRect(x+24,y+24,CW-48,CH-48);
      g.fillStyle='#e4c36d';g.textAlign='center';g.font='bold 120px Georgia';g.fillText(String(a.day),x+CW/2,y+CH/2+40);
      // A sprig in the corner and the little knob.
      g.fillStyle=red?'#2d6a37':'#b12a24';g.beginPath();g.arc(x+CW-46,y+CH/2,10,0,Math.PI*2);g.fill();g.fillStyle='#e4c36d';g.beginPath();g.arc(x+CW-46,y+CH/2,6,0,Math.PI*2);g.fill()}},CW*cols,CH*rows));
    const pictureAtlas=own(canvasTexture((g,W,H)=>{for(const a of ADVENT){const {c,r}=cellOf(a.day),x=c*CW,y=r*CH;g.save();g.translate(x,y);
      g.fillStyle='#efe4c8';g.fillRect(0,0,CW,CH);g.strokeStyle='#8a6a2e';g.lineWidth=4;g.strokeRect(8,8,CW-16,CH-16);
      g.save();g.translate(CW/2,CH/2-16);drawMotif(g,a.motif);g.restore();
      g.fillStyle='#3a2414';g.textAlign='center';g.font='italic 21px Georgia';const t=a.title.length>24?a.title.slice(0,22)+'…':a.title;g.fillText(t,CW/2,CH-26);
      g.font='bold 22px Georgia';g.textAlign='left';g.fillText(String(a.day),18,36);g.restore()}},CW*cols,CH*rows));
    const doorFront=std({map:doorAtlas,roughness:.55}),doorEdge=wood,picMat=std({map:pictureAtlas,roughness:.85});
    const doors=new Map();
    // The UVs of a cell in an atlas of cols by rows (v counts up from the bottom).
    function setCellUV(uv,indices,day){const {c,r}=cellOf(day),u0=c/cols,u1=(c+1)/cols,v1=1-r/rows,v0=1-(r+1)/rows;
      for(const i of indices){const u=uv.getX(i),v=uv.getY(i);uv.setXY(i,u0+u*(u1-u0),v0+v*(v1-v0))}uv.needsUpdate=true}
    for(const a of ADVENT){const {c,r}=cellOf(a.day),cx=-(cols*pitchX)/2+(c+.5)*pitchX,cy=y0+(rows-1-r)*pitchY;
      // The picture at the back of the cell.
      const pg=own(new THREE.PlaneGeometry(doorW-.05,doorH-.05));setCellUV(pg.attributes.uv,[0,1,2,3],a.day);
      const pic=new THREE.Mesh(pg,picMat);pic.position.set(cx,cy,-d/2+.04);cal.add(pic);
      // The door on its hinge (the left edge), opening outwards.
      const hinge=new THREE.Group();hinge.position.set(cx-doorW/2,cy,front-.005);cal.add(hinge);
      const geometry=own(new THREE.BoxGeometry(doorW,doorH,.02));setCellUV(geometry.attributes.uv,[16,17,18,19],a.day);
      const door=new THREE.Mesh(geometry,[doorEdge,doorEdge,doorEdge,doorEdge,doorFront,doorEdge]);door.position.set(doorW/2,0,0);hinge.add(door);
      const data={type:'advent-door',day:a.day,entry:a};mark(door,data);mark(pic,data);
      doors.set(a.day,{hinge,door,pic,data,angle:0,target:0})}
    const label=a=>{const open=opened.has(a.day),data=doors.get(a.day).data;
      if(open){data.title=`${a.day} December · ${a.title}`;data.author=a.author;data.action=armed===a.day?'OPEN THE BOOK':'READ'}
      else if(a.day<=due){data.title=`${a.day} December`;data.author='A little numbered door.';data.action='OPEN'}
      else{data.title=`${a.day} December`;data.author=`Not until the ${ordinal(a.day)}.`;data.action='LOOK'}};
    let armed=null;
    function relabel(){for(const a of ADVENT)label(a)}
    for(const day of opened){const e=doors.get(day);e.angle=e.target=-1.85;e.hinge.rotation.y=e.angle}
    const complete=()=>opened.size>=24;
    function shine(){if(complete()){finialMat.color.setHex(0xe8c35a);finialMat.emissive.setHex(0x6a4c10);finialMat.emissiveIntensity=.8}}
    relabel();shine();
    collider?.(CALENDAR.x,CALENDAR.z,1.15,1.15,'advent calendar');

    function chime(){if(!tone)return;[[1047,0],[1319,.14],[1568,.28],[2093,.46]].forEach(([f,at])=>tone(f,at,.9,.035,'piano'))}
    function passageNotice(a){return `${a.day} December. ${a.title}, ${a.author}: ${a.passage}${openBook?' (Again, to open the book at the page.)':''}`}
    // A door's passage is read in a card, whole, with a button to the page: too long for a notice, which cut it off.
    function showPassage(a){
      if(!showCard||!openBook){showNotice(passageNotice(a),16);return}
      showCard({kicker:`THE ADVENT CALENDAR · ${a.day} DECEMBER`,title:a.title,text:a.passage,note:`${a.author}.`,
        label:'Open the book at the page',go:()=>{armed=null;relabel();if(!openBook(a.id,a.passage))showNotice(`The library cannot find ${a.title} on its shelves just now.`,5)}})}
    function openDoor(a){
      opened.add(a.day);save();const e=doors.get(a.day);e.target=-1.85;armed=a.day;relabel();chime();playSample?.('pageTurn',.25,1.5);
      analytics?.track?.('Advent Door Opened',{day:a.day});
      showPassage(a);
      if(complete()){shine();let years=read(DONE,[]);if(!Array.isArray(years))years=[];if(!years.includes(year)){years.push(year);try{storage?.setItem(DONE,JSON.stringify(years))}catch(e){}}
        setTimeout(()=>showNotice('All twenty-four doors stand open, and the little star on top of the calendar has lit. A happy Christmas from the library.',9),16500)}}

    function interact(object){
      const data=object?.userData;if(!data)return false;
      if(data.type==='christmas-tree'){
        const clio=catState();
        if(clio==='tree')showNotice('Clio is in the tree, among the gilt walnuts, looking out as though it had been put up for her. Which, she would say, it was.',7);
        else if(clio==='skirt')showNotice('Clio is asleep on the tree skirt, on the red baize, with a parcel for a pillow. Every princess needs a throne.',7);
        else if(data.armed&&openBook){data.armed=false;data.action='LOOK';if(openBook(1597,FIR_TREE))return true}
        else if(showCard&&openBook)showCard({kicker:'THE CHRISTMAS TREE',title:data.title,text:`${data.author} ${TREE_TEXT}`,note:'Andersen’s The Fir Tree, 1844, is on the shelves.',label:'Read The Fir Tree',go:()=>openBook(1597,FIR_TREE)});
        else{showNotice(`${data.title}. ${data.author} ${TREE_TEXT}${openBook?' (Again, for Andersen’s The Fir Tree, 1844.)':''}`,18);if(openBook){data.armed=true;data.action='READ THE FIR TREE'}}
        return true}
      if(data.type==='christmas-parcels'){showNotice(`${data.title}. ${data.author}`,5);return true}
      if(data.type==='christmas-stocking'){relabelStocking();
        if(waiting()&&callCat?.()){showNotice('You give the stocking a little shake. Somewhere in the hall a black cat with white socks stops what she is doing.',6);return true}
        showNotice(`${data.title}. ${data.author}`,8);return true}
      if(data.type==='advent-card'){const n=opened.size;
        showNotice(`${CARD.title}. ${CARD.author} A door opens from its own day, and a second look opens the book at the page. ${n?`You have opened ${n} of the twenty-four this year.`:'None opened yet this year.'}${complete()?' Every door is open: the star on top has lit.':''}`,14);return true}
      if(data.type!=='advent-door')return false;
      const a=data.entry,e=doors.get(a.day);
      if(!opened.has(a.day)){
        if(a.day>due){showNotice(`Door ${a.day} is shut fast. Not until the ${ordinal(a.day)} of December${due?`: today’s is ${due}`:''}.`,5);return true}
        openDoor(a);return true}
      if(armed===a.day&&openBook){armed=null;relabel();if(openBook(a.id,a.passage))return true;showNotice(`The library cannot find ${a.title} on its shelves just now.`,5);return true}
      armed=a.day;relabel();showPassage(a);return true}

    // ---------- Clio's stocking ----------
    // Hung low on the chimney breast west of the hall's fire, where a cat can reach it, with CLIO stitched on the cuff. From
    // Christmas morning to Twelfth Night (or ?stocking) there is a twist of treats in its toe, once a season: Clio goes and
    // gets it herself (game.js, Clio's errands, `stocking`), or comes when a reader points it out. Kept for the season.
    const STOCKING_KEY=`athenaeum-clio-stocking-${year}`,fullFrom=d=>d.getMonth()===11&&d.getDate()>=25||d.getMonth()===0&&d.getDate()<=6;
    const full=query.has('stocking')||fullFrom(date);let given=read(STOCKING_KEY,false)===true;
    const stockingGroup=new THREE.Group();stockingGroup.name='clio-stocking';stockingGroup.position.set(STOCKING.x,STOCKING.y,STOCKING.z);scene.add(stockingGroup);
    const STOCKING_CARD={type:'christmas-stocking',title:'Clio’s stocking',action:'LOOK'};
    const stockingParts=[],parcel=new THREE.Group();
    {
      const felt=std({color:0x8e1f24,roughness:.95}),cream=std({color:0xeee3c8,roughness:.95}),hook=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});
      const cuffMap=own(canvasTexture((c,W,H)=>{c.fillStyle='#eee3c8';c.fillRect(0,0,W,H);c.strokeStyle='rgba(120,100,70,.35)';c.lineWidth=2;for(let x=6;x<W;x+=12){c.beginPath();c.moveTo(x,0);c.lineTo(x+6,H);c.stroke()}
        c.fillStyle='#a1222a';c.textAlign='center';c.font='bold 54px Georgia';c.fillText('CLIO',W/2,H/2+19);c.strokeStyle='#a1222a';c.setLineDash([6,6]);c.lineWidth=3;c.strokeRect(10,10,W-20,H-20)},256,96));
      add(new THREE.CylinderGeometry(.02,.02,.1,8),hook,0,.06,-.03,stockingGroup).rotation.x=Math.PI/2;
      add(new THREE.TorusGeometry(.04,.008,6,14),std({color:0xa1222a,roughness:.9}),0,.0,.03,stockingGroup);
      stockingParts.push(add(new THREE.BoxGeometry(.34,.13,.08),cream,0,-.08,.04,stockingGroup),add(new THREE.PlaneGeometry(.34,.125),std({map:cuffMap,roughness:.95}),0,-.08,.081,stockingGroup));
      const leg=add(new THREE.BoxGeometry(.28,.5,.07),felt,0,-.39,.04,stockingGroup),foot=add(new THREE.BoxGeometry(.3,.17,.07),felt,-.09,-.66,.04,stockingGroup),toe=add(new THREE.CylinderGeometry(.085,.085,.07,14),felt,-.24,-.66,.04,stockingGroup);
      toe.rotation.x=Math.PI/2;stockingParts.push(leg,foot,toe);
      if(full){leg.scale.set(1.08,1,1.5);foot.scale.set(1,1.1,1.6);toe.scale.set(1.1,1.6,1.1)}// filled out a little
      // The twist of treats, peeping out of the top: brown paper and red thread.
      parcel.position.set(.05,-.02,.05);stockingGroup.add(parcel);parcel.visible=full&&!given;
      const twist=add(new THREE.ConeGeometry(.05,.13,8),std({color:0xa07a4c,roughness:.95}),0,0,0,parcel);twist.rotation.z=-.25;add(new THREE.TorusGeometry(.03,.006,5,12),std({color:0xa1222a,roughness:.8}),.01,.035,0,parcel).rotation.x=Math.PI/2;
      stockingParts.push(twist);for(const part of stockingParts)mark(part,STOCKING_CARD);
    }
    const waiting=()=>full&&!given;
    function stockingText(){
      if(waiting())return ['Something is in the toe of Clio’s stocking: a little twist of brown paper tied with red thread. It smells, faintly and unmistakably, of fish.','CALL CLIO'];
      if(full)return ['Clio’s stocking, empty again. She had the twist of treats out of it herself, and the paper is somewhere under the tree.','LOOK'];
      return ['A stocking of red felt with CLIO stitched on its cuff, hung low on the chimney breast where a cat can reach it. It is empty until Christmas morning. Clio has inspected it twice to make sure.','LOOK']}
    let stockingSway=0,stockingSwayT=0;
    function relabelStocking(){const [text,action]=stockingText();STOCKING_CARD.author=text;STOCKING_CARD.action=action}
    relabelStocking();
    const stocking={x:STOCKING.x,z:STOCKING.z,
      cat:new THREE.Vector3(STOCKING.x,0,STOCKING.z+1.75),catYaw:Math.PI/2,// on the hearth's edge, facing it
      get full(){return full},get waiting(){return waiting()},
      // Clio has it out of the toe: the parcel goes, for the season.
      give(){if(!waiting())return false;given=true;parcel.visible=false;try{storage?.setItem(STOCKING_KEY,'true')}catch(e){}relabelStocking();return true},
      // Clio inspecting it (game.js, her errands, `inspect`): a pat with a white paw, and it swings on its hook.
      nudge(){stockingSway=.24;stockingSwayT=0}};

    // ---------- frost on the hall's windows ----------
    // Through December, frost ferns grow in from the edges of the four tall windows in the hall's north wall, a little more
    // each day, until Christmas, and stay till Twelfth Night (?advent=N shows N December's). Drawn once, one texture; no light.
    const frostDay=Number.isFinite(asked)?Math.max(1,asked):date.getMonth()===11?date.getDate():date.getMonth()===0?31:12;
    const frostAmount=Math.min(1,.18+.82*Math.min(1,(frostDay-1)/24));
    const frostMap=own(canvasTexture((g,W,H)=>{g.clearRect(0,0,W,H);let k=17;const r=()=>(k=(k*16807)%2147483647)/2147483647;
      const fern=(x,y,a,len,depth,width)=>{if(len<4)return;const steps=Math.max(2,Math.round(len/7));let px=x,py=y,ang=a;g.lineWidth=width;g.beginPath();g.moveTo(px,py);
        const points=[];for(let i=0;i<steps;i++){ang+=(r()-.5)*.35;px+=Math.cos(ang)*len/steps;py+=Math.sin(ang)*len/steps;g.lineTo(px,py);points.push([px,py,ang])}g.stroke();
        if(depth>0)for(let i=1;i<points.length;i++){const [bx,by,ba]=points[i],l=len*(.42-.3*i/points.length)*(0.7+r()*.5);for(const side of [-1,1])fern(bx,by,ba+side*(.9+r()*.3),l,depth-1,Math.max(.6,width*.6))}};
      // Four panes, each its own frame of frost; the mullions are the hall's.
      const panes=[[0,0],[W/2,0],[0,H/2],[W/2,H/2]],pw=W/2,ph=H/2;
      for(const [ox,oy] of panes){
        const haze=(x0,y0,x1,y1)=>{const grad=g.createLinearGradient(x0,y0,x1,y1);grad.addColorStop(0,`rgba(225,236,248,${.22*frostAmount})`);grad.addColorStop(1,'rgba(225,236,248,0)');return grad};
        const reach=pw*(.1+.2*frostAmount);
        g.fillStyle=haze(ox,oy+ph,ox,oy+ph-reach*1.3);g.fillRect(ox,oy,pw,ph);g.fillStyle=haze(ox,oy,ox+reach*.8,oy);g.fillRect(ox,oy,pw,ph);g.fillStyle=haze(ox+pw,oy,ox+pw-reach*.8,oy);g.fillRect(ox,oy,pw,ph);
        g.strokeStyle='rgba(238,245,252,.62)';g.lineCap='round';
        const seeds=34,pane=ox/pw+2*oy/ph;for(let i=0;i<seeds;i++){k=1+pane*977+i*7919;r();// each fern its own seed, so a day's frost is the day before's and more
          const rank=r(),edge=r(),t=r(),len=reach*(.45+r()*.7);if(rank>frostAmount)continue;
          // Thicker along the bottom (where the cold settles) and in the corners.
          if(edge<.5)fern(ox+t*pw,oy+ph-1,-Math.PI/2+(r()-.5)*.9,len*1.1,2,1.6);
          else if(edge<.75)fern(ox+1,oy+ph*(1-t*t),(r()-.5)*.9-.25,len,2,1.4);
          else fern(ox+pw-1,oy+ph*(1-t*t),Math.PI+(r()-.5)*.9+.25,len,2,1.4)}}
    },512,600));
    const frostMat=own(new THREE.MeshBasicMaterial({map:frostMap,color:0xaebccc,transparent:true,opacity:.85,depthWrite:false}));
    const frostGeometry=own(new THREE.PlaneGeometry(HALL_WINDOWS.w,HALL_WINDOWS.h)),frost=[];
    for(const x of HALL_WINDOWS.xs){const pane=new THREE.Mesh(frostGeometry,frostMat);pane.name='window-frost';pane.position.set(x,HALL_WINDOWS.y,HALL_WINDOWS.z);pane.raycast=()=>{};pane.renderOrder=1;scene.add(pane);frost.push(pane)}

    // ---------- every frame, near the hall's south-west quarter ----------
    const near=()=>Math.abs(player.pos.x-TREE.x)<22&&Math.abs(player.pos.z-TREE.z)<26&&player.pos.y>-.5&&player.pos.y<4;
    function update(t,dt){
      if(stockingSway>.002){stockingSwayT+=dt;stockingSway*=Math.exp(-dt*1.4);stockingGroup.rotation.z=Math.sin(stockingSwayT*4.2)*stockingSway}else if(stockingGroup.rotation.z)stockingGroup.rotation.z=0;
      if(!near())return;
      for(const e of doors.values())if(e.angle!==e.target){e.angle+=(e.target-e.angle)*Math.min(1,dt*4);if(Math.abs(e.angle-e.target)<.002)e.angle=e.target;e.hinge.rotation.y=e.angle}
      // The candle flames flicker, each a little out of step.
      for(let i=0;i<candleSpots.length;i++){const s=candleSpots[i],k=1+.22*Math.sin(t*9+i*1.7)+.12*Math.sin(t*23+i*.9);dummy.position.set(s.x*1.02,s.y+.125,s.z*1.02);dummy.rotation.set(Math.sin(t*5+i)*.08,0,Math.cos(t*4+i)*.08);dummy.scale.set(1,k,1);dummy.updateMatrix();flames.setMatrixAt(i,dummy.matrix)}
      flames.instanceMatrix.needsUpdate=true;
      if(swingAmp>.002){swingT+=dt;swingAmp*=Math.exp(-dt*.9);swing.rotation.z=Math.sin(swingT*5.5)*swingAmp;swing.rotation.x=Math.sin(swingT*4.1)*swingAmp*.4}else if(swing.rotation.z){swing.rotation.set(0,0,0)}}
    function bat(){swingT=0;swingAmp=.55}

    return {interact,update,season:true,year,due,tree,calendar:cal,doors,stocking,frost:{panes:frost,amount:frostAmount,day:frostDay},
      cat:{foot:catFoot,branch:catBranch,skirt:catSkirt,yaw:catYaw,bat},
      get opened(){return [...opened].sort((a,b)=>a-b)},
      // Where a reader stands to look at each (for ?room=christmas and the walkthrough).
      view:{x:CALENDAR.x+Math.sin(CALENDAR.yaw)*2.2,z:CALENDAR.z+Math.cos(CALENDAR.yaw)*2.2,yaw:CALENDAR.yaw}};

    // ---------- the pictures behind the doors ----------
    // Each is drawn about the cell's centre, in a space about 200 by 180.
    function drawMotif(g,m){
      const fill=(c)=>{g.fillStyle=c;g.fill()},stroke=(c,w=4)=>{g.strokeStyle=c;g.lineWidth=w;g.stroke()};
      const circle=(x,y,r)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2)};
      const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
      const star=(x,y,r,c)=>{g.beginPath();for(let i=0;i<10;i++){const rr=i%2?r*.42:r,a=-Math.PI/2+i*Math.PI/5;g[i?'lineTo':'moveTo'](x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();fill(c)};
      const holly=(x,y,s=1)=>{g.fillStyle='#2b6a35';for(const r of [-.6,.6]){g.save();g.translate(x,y);g.rotate(r);g.beginPath();g.ellipse(0,-22*s,10*s,24*s,0,0,Math.PI*2);g.fill();g.restore()}g.fillStyle='#b8201c';for(const [dx,dy] of [[-6,0],[6,0],[0,-8]]){circle(x+dx*s,y+dy*s,7*s);g.fill()}};
      const flame=(x,y,s=1)=>{g.beginPath();g.moveTo(x,y-26*s);g.quadraticCurveTo(x+12*s,y-4*s,x,y+4*s);g.quadraticCurveTo(x-12*s,y-4*s,x,y-26*s);fill('#f2a62c')};
      switch(m){
        case 'presents':rect(-70,-10,70,60,'#8a2a2a');rect(-40,-10,10,60,'#e2c05c');rect(10,-40,60,90,'#2b5a3a');rect(36,-40,9,90,'#e2c05c');rect(-70,15,70,8,'#e2c05c');rect(10,0,60,8,'#e2c05c');holly(40,-42,.7);break;
        case 'carriage':rect(-70,-30,110,50,'#3a2a1a');rect(-60,-22,36,26,'#e8d9a8');rect(-14,-22,36,26,'#e8d9a8');for(const x of [-50,20]){circle(x,30,20);stroke('#2a1a10',6)}g.beginPath();g.moveTo(40,0);g.lineTo(80,10);stroke('#2a1a10',4);for(let i=0;i<14;i++){circle(-90+i*13,-60+((i*37)%50),2.5);fill('#fff')}break;
        case 'shoes':for(const x of [-40,30]){g.beginPath();g.ellipse(x,20,34,16,0,0,Math.PI*2);fill('#5a3a1e');rect(x-30,-4,24,24,'#5a3a1e')}rect(-90,40,180,6,'#7a5a34');g.font='bold 30px Georgia';g.fillStyle='#8a6a2e';g.textAlign='center';g.fillText('✂',0,-40);break;
        case 'coins':for(const [x,y] of [[-40,10],[0,-5],[35,20],[-10,40],[45,-30]]){circle(x,y,20);fill('#b07a3a');stroke('#7a4a1a',3)}g.fillStyle='#3a2414';g.font='bold 26px Georgia';g.textAlign='center';g.fillText('$1.87',0,-50);break;
        case 'pudding':g.beginPath();g.arc(0,20,58,Math.PI,0);g.lineTo(58,30);g.lineTo(-58,30);fill('#4a2414');g.beginPath();g.moveTo(-50,-10);g.quadraticCurveTo(-30,-40,0,-38);g.quadraticCurveTo(30,-40,50,-10);g.quadraticCurveTo(25,0,0,-8);g.quadraticCurveTo(-25,0,-50,-10);fill('#f4ecd6');holly(0,-42,.8);g.beginPath();g.ellipse(0,40,90,14,0,0,Math.PI*2);fill('#d8d0c0');break;
        case 'sixpence':circle(0,0,52);fill('#c8ccd2');stroke('#8a9098',5);g.fillStyle='#5a6068';g.font='bold 30px Georgia';g.textAlign='center';g.fillText('VI',0,-4);g.font='18px Georgia';g.fillText('PENCE',0,24);break;
        case 'fire':rect(-80,-60,160,120,'#2a1a14');rect(-90,-70,180,14,'#5a3a1e');for(const [x,s] of [[-30,1.3],[0,1.8],[30,1.3]])flame(x,40,s);rect(-50,40,100,12,'#3a2414');break;
        case 'snow':g.beginPath();g.moveTo(-90,40);g.quadraticCurveTo(0,0,90,40);g.lineTo(90,60);g.lineTo(-90,60);fill('#fff');rect(-25,-20,50,40,'#8a5a3a');g.beginPath();g.moveTo(-35,-20);g.lineTo(0,-50);g.lineTo(35,-20);fill('#5a2a1a');rect(-8,0,16,20,'#e2c05c');for(let i=0;i<26;i++){circle(-90+(i*53)%180,-70+(i*29)%100,3);fill('#c8d8e8')}break;
        case 'kettle':g.beginPath();g.ellipse(0,15,55,40,0,0,Math.PI*2);fill('#3a3a3a');g.beginPath();g.moveTo(50,5);g.quadraticCurveTo(85,-5,90,-30);stroke('#3a3a3a',12);g.beginPath();g.arc(0,-28,30,Math.PI,0);stroke('#5a5a5a',6);for(let i=0;i<3;i++){g.beginPath();g.moveTo(90+i*6,-40-i*12);g.quadraticCurveTo(80,-60,95,-75-i*6);stroke('rgba(150,150,150,.6)',3)}g.fillStyle='#3a5a2a';g.beginPath();g.ellipse(-60,55,12,6,0,0,Math.PI*2);g.fill();break;
        case 'cake':rect(-60,-10,120,55,'#7a4a24');rect(-64,-18,128,14,'#f4ecd6');for(let i=0;i<9;i++){circle(-48+i*12,15+((i*7)%20),4);fill('#3a1a10')}holly(0,-20,.8);break;
        case 'logs':for(const [y,l] of [[30,140],[5,120],[-20,90]]){g.beginPath();g.ellipse(0,y,l/2,14,0,0,Math.PI*2);fill('#6a4424');circle(l/2-4,y,12);fill('#c8a070')}flame(-20,-30,1.1);flame(15,-34,1.3);break;
        case 'goose':g.beginPath();g.ellipse(0,20,60,34,0,0,Math.PI*2);fill('#e8e2d4');g.beginPath();g.moveTo(40,10);g.quadraticCurveTo(70,-30,55,-50);stroke('#e8e2d4',16);g.beginPath();g.moveTo(58,-52);g.lineTo(80,-46);stroke('#e08a2a',7);circle(0,-30,9);fill('#3a6ad0');g.fillStyle='#3a2414';g.font='italic 16px Georgia';g.textAlign='center';g.fillText('the blue carbuncle',0,-50);break;
        case 'holly':holly(0,10,2.1);break;
        case 'lamp':rect(-10,10,20,40,'#b08d3a');g.beginPath();g.moveTo(-40,10);g.lineTo(40,10);g.lineTo(22,-50);g.lineTo(-22,-50);fill('#2a6a4a');rect(-50,50,100,8,'#5a3a1e');circle(0,-20,46);g.fillStyle='rgba(255,220,140,.25)';g.fill();break;
        case 'flowers':rect(-90,20,180,40,'#3a7a3a');circle(60,-50,22);fill('#f2c43c');for(const [x,c] of [[-50,'#d0202a'],[-15,'#e86a1a'],[20,'#c0207a']]){g.beginPath();g.moveTo(x,40);g.lineTo(x,-10);stroke('#2a6a2a',4);circle(x,-14,14);fill(c)}break;
        case 'cock':g.beginPath();g.ellipse(0,15,42,30,0,0,Math.PI*2);fill('#8a3a1a');circle(30,-25,16);fill('#8a3a1a');g.beginPath();g.moveTo(26,-40);g.lineTo(34,-52);g.lineTo(40,-40);fill('#c81818');g.beginPath();g.moveTo(-40,0);g.quadraticCurveTo(-80,-40,-60,-60);stroke('#1a3a2a',10);star(-60,-60,9,'#f4ecd6');g.beginPath();g.moveTo(46,-26);g.lineTo(58,-22);stroke('#e0a020',5);break;
        case 'lantern':rect(-24,-30,48,60,'#3a3a3a');rect(-18,-24,36,48,'#f2c45a');rect(-30,-38,60,10,'#2a2a2a');g.beginPath();g.arc(0,-46,12,Math.PI,0);stroke('#2a2a2a',4);for(let i=0;i<16;i++){circle(-90+(i*47)%180,-70+(i*31)%110,3);fill('#c8d8e8')}rect(-90,52,180,8,'#fff');break;
        case 'mistletoe':g.beginPath();g.moveTo(0,-70);g.lineTo(0,-20);stroke('#7a5a34',4);for(const r of [-1.1,-.5,.5,1.1]){g.save();g.translate(0,-10);g.rotate(r);g.beginPath();g.ellipse(0,26,11,28,0,0,Math.PI*2);g.fillStyle='#7a9a4a';g.fill();g.restore()}for(const [x,y] of [[-8,-6],[8,-4],[0,4],[-3,-14]]){circle(x,y,7);fill('#f4f0e0')}rect(-40,-74,80,6,'#8a2a2a');break;
        case 'tree':g.beginPath();g.moveTo(0,-70);g.lineTo(52,40);g.lineTo(-52,40);fill('#1f4a2c');rect(-8,40,16,18,'#5a3a1e');for(let i=0;i<9;i++){const y=-40+i*9,x=((i*37)%(30+i*5))-(15+i*2.5);flame(x,y+8,.45)}star(0,-74,14,'#e8c35a');break;
        case 'window':rect(-70,-60,140,120,'#cfdcea');g.beginPath();g.moveTo(-70,40);g.quadraticCurveTo(0,20,70,40);g.lineTo(70,60);g.lineTo(-70,60);fill('#fff');rect(-4,-60,8,120,'#5a3a1e');rect(-70,-4,140,8,'#5a3a1e');g.strokeStyle='#5a3a1e';g.lineWidth=8;g.strokeRect(-70,-60,140,120);for(let i=0;i<10;i++){circle(-60+(i*41)%120,-50+(i*23)%60,3);fill('#fff')}break;
        case 'bottles':for(const [x,c] of [[-30,'#4a1a2a'],[30,'#2a3a1a']]){rect(x-16,-10,32,66,c);rect(x-6,-40,12,30,c);rect(x-8,-48,16,8,'#c8a070');rect(x-14,10,28,24,'#efe4c8')}break;
        case 'ship':g.beginPath();g.moveTo(-70,20);g.lineTo(70,20);g.lineTo(50,45);g.lineTo(-50,45);fill('#3a2414');for(const x of [-30,10,45]){g.beginPath();g.moveTo(x,20);g.lineTo(x,-60);stroke('#3a2414',4);rect(x-18,-55,36,22,'#f4ecd6');rect(x-14,-28,28,20,'#f4ecd6')}rect(-100,45,200,20,'#6a8aa8');for(let i=0;i<12;i++){circle(-90+(i*47)%180,-70+(i*29)%40,2.5);fill('#fff')}break;
        case 'star':star(0,-30,40,'#e8c35a');for(const [x,c] of [[-50,'#8a2a6a'],[0,'#2a5a8a'],[50,'#8a6a1a']]){g.beginPath();g.moveTo(x,60);g.lineTo(x-18,60);g.lineTo(x-10,20);g.lineTo(x+10,20);g.lineTo(x+18,60);fill(c);circle(x,10,9);fill('#c89a6a')}break;
        case 'bells':for(const [x,r] of [[-28,-.25],[28,.25]]){g.save();g.translate(x,0);g.rotate(r);g.beginPath();g.moveTo(-26,30);g.quadraticCurveTo(-24,-30,0,-34);g.quadraticCurveTo(24,-30,26,30);g.closePath();fill('#d4a640');circle(0,36,7);fill('#8a6a2e');g.restore()}holly(0,-46,.9);break;
        default:star(0,0,40,'#e8c35a')}
    }
  };
})();
