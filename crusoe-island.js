// The Boathouse and Crusoe's island. A walnut door in the Grand Hall opens onto an old boathouse at night;
// a rowing boat at the end of its jetty crosses the sea as the sun comes up, to a small island where Robinson
// Crusoe has left his camp, his calendar post, his parrot and a castaways' library.
//
// Nothing here exists until the reader walks up to the door: the boathouse, the sea and the sky are built then,
// the island when the reader steps into the boathouse, and all of it is freed a while after they leave. It
// adds no lamps of its own beyond the lanterns and the campfire, which count within the library's lamp budget,
// and the sunrise reuses the library's own moonlight and sky light rather than adding new ones.
//
// Since 28 December 2026 the boat comes to a far larger island (crusoe-land.js, `BIG`), all of it to be walked, with this camp on the
// little plain before its hill. If its ground cannot be fetched the small island below stands where it always did.
(function(){
  'use strict';

  window.createCrusoeIsland=function(options){
    const {placeVisitorsBook=null,openCard=null,low=()=>false,loadLand=null,THREE,scene,MAT,player,camera,interactables,canvasTexture,bookMaterial,findBook,showNotice,playSample,sound,noise,move,fade,renderer,ambient,moon,analytics,isReducedMotion=()=>false,isHolding=()=>false,storage=null,doorKit=null}=options;
    const DOOR={x:-4.5,z:30.45,yaw:Math.PI};
    // Where the reader stands on coming back through the door: just in front of it, facing into the hall.
    const HALL_SPOT={x:DOOR.x+Math.sin(DOOR.yaw)*1.9,z:DOOR.z+Math.cos(DOOR.yaw)*1.9,yaw:DOOR.yaw+Math.PI};
    const HOUSE={x0:-426,x1:-414,z0:325,z1:335},JETTY={x0:-421.2,x1:-418.8,z0:312,z1:325};
    const ISLE={x:-420,z:182,rx:19,rz:13},SAND={rx:23,rz:17};
    const BOAT_START={x:-420,z:309.85},LANDING={x:-420,z:193.4},SHIP={x:-326,z:180};
    // The big island: the middle of his plain, and how high it stands over the sea; in its own metres, where the boat grounds, where the
    // row to it is taken up out of the dark, and what of his stands about the shores and hills.
    const BIG={x:9000,z:-21000},LIFT=8,ASHORE={x:9,z:53.4},OFFING={x:9,z:152},HALFWAY=.42,CAMP_FAR=135,WIDE_SHIP={x:-150,z:235},HOLLOW={x:9620,z:-21000};
    const ABOUT={calendar:[11.6,44],boat:[15.6,56],chart:[15.7,45],glass:[9.6,-47.4],print:[-207,-279],dig:[366,-148],canoe:[-43,-13.4],wreck:[-30,112]};
    const SEA_Y=-.6,PRELOAD=5.5,KEEP=25,DAY_MS=86400000;
    const SHELF_BOOKS=[1268,46597,829,159,421],CRUSOE=521,TREASURE=120,DAMPIER=15675,SEA_BOOKS=[2701,164,3704,103];
    const QUOTES={
      footprint:'“It happened one day, about noon, going towards my boat, I was exceedingly surprised with the print of a man’s naked foot on the shore, which was very plain to be seen on the sand.” (Robinson Crusoe)',
      poll:'Poll: “Poor Robin Crusoe! Where are you? Where have you been? How came you here?”',
      bottle:'A bottle bobs past the boat with a note curled inside: “I learned to look more upon the bright side of my condition, and less upon the dark side.” (Robinson Crusoe)',
      calendar:'Carved into the cross: “I came on shore here on the 30th September 1659.” Crusoe cut a notch for every day, every seventh a little longer.',
      chest:'“Fifteen men on the dead man’s chest— Yo-ho-ho, and a bottle of rum!” The chest holds a copy of Treasure Island.'
    };
    // Robinson himself, by his fire. Each line is his own, word for word from the library's copy of the book
    // (texts/pg521.txt; a test checks), with a few words of what he does as he says it.
    const ROBINSON=[
      {before:'Robinson Crusoe tips back his umbrella of skins and looks at you as if you were the first face he has seen in years.',say:'I, poor miserable Robinson Crusoe, being shipwrecked during a dreadful storm in the offing, came on shore on this dismal, unfortunate island, which I called “The Island of Despair”'},
      {before:'He waves a hand at the stockade, the goats and the barley.',say:'I was lord of the whole manor; or, if I pleased, I might call myself king or emperor over the whole country which I had possession of: there were no rivals'},
      {before:'He glances over at Poll on her perch.',say:'Poll, as if he had been my favourite, was the only person permitted to talk to me.'},
      {before:'He nods up the beach to the great canoe lying among the trees.',say:'now I saw, though too late, the folly of beginning a work before we count the cost, and before we judge rightly of our own strength to go through with it.'},
      {before:'He lifts the umbrella an inch, rather proudly.',say:'the main difficulty I found was to make it let down.'},
      {before:'He is quiet a while, looking out at the reef where the wreck lies.',say:'I learned to look more upon the bright side of my condition, and less upon the dark side, and to consider what I enjoyed rather than what I wanted'},
      {before:'He points you to the sea chest by the driftwood shelf, where his whole story lies, from York to the island and home again.'}
    ];
    const ROBINSON_FOOTPRINT={before:'He sees the sand on your boots, and where you have been walking, and goes pale.',say:'I stood like one thunderstruck, or as if I had seen an apparition.'};
    const ROBINSON_FRIDAY={before:'It is a Friday, and the day puts him in mind of his man.',say:'I let him know his name should be Friday, which was the day I saved his life'};
    // The things about his camp, each with his own words for it.
    const SAYS={
      goats:'“Adjoining to this I had my enclosures for my cattle, that is to say my goats, and I had taken an inconceivable deal of pains to fence and enclose this ground.”',
      barley:'Sprung from a bag of chickens’ meat he shook out by the rock: “I saw about ten or twelve ears come out, which were perfect green barley, of the same kind as our European—nay, as our English barley.”',
      canoe:'Hollowed from one cedar, a hundred yards from the water and uphill all the way: “But all my devices to get it into the water failed me; though they cost me infinite labour too.”',
      pots:'“I could not make above two large earthen ugly things (I cannot call them jars) in about two months’ labour.”',
      raisins:'Grapes hung up to dry: “I found the grapes I had hung up perfectly dried, and, indeed, were excellent good raisins of the sun”',
      money:'Coins from the wreck, left lying: “O drug!” said I, aloud, “what art thou good for? Thou art not worth to me—no, not the taking off the ground; one of those knives is worth all this heap”',
      dog:'The ship’s dog, very old now: “My dog, who was now grown old and crazy, and had found no species to multiply his kind upon, sat always at my right hand”'
    };
    // His journal, kept "as long as it lasted; for having no more ink, I was forced to leave it off": the first
    // words of each day's entry, from the landing to the July after, opened at today's date or the last before it.
    const JOURNAL=[
      ['09-30',1659,'I, poor miserable Robinson Crusoe, being shipwrecked during a dreadful storm in the offing, came on shore on this dismal, unfortunate island, which I called “The Island of Despair”…'],
      ['10-01',1659,'In the morning I saw, to my great surprise, the ship had floated with the high tide, and was driven on shore again much nearer the island; which, as it was some comfort, on one hand—for, seeing her set upright…'],
      ['10-20',1659,'I overset my raft, and all the goods I had got upon it; but, being in shoal water, and the things being chiefly heavy, I recovered many of them when the tide was out.'],
      ['10-25',1659,'It rained all night and all day, with some gusts of wind; during which time the ship broke in pieces, the wind blowing a little harder than before, and was no more to be seen, except the wreck of her, and that only at low water.'],
      ['10-26',1659,'I walked about the shore almost all day, to find out a place to fix my habitation, greatly concerned to secure myself from any attack in the night, either from wild beasts or men.'],
      ['11-01',1659,'I set up my tent under a rock, and lay there for the first night; making it as large as I could, with stakes driven in to swing my hammock upon.'],
      ['11-02',1659,'I set up all my chests and boards, and the pieces of timber which made my rafts, and with them formed a fence round me, a little within the place I had marked out for my fortification.'],
      ['11-03',1659,'I went out with my gun, and killed two fowls like ducks, which were very good food. In the afternoon went to work to make me a table.'],
      ['11-04',1659,'This morning I began to order my times of work, of going out with my gun, time of sleep, and time of diversion—viz. every morning I walked out with my gun for two or three hours, if it did not rain…'],
      ['11-05',1659,'This day went abroad with my gun and my dog, and killed a wild cat; her skin pretty soft, but her flesh good for nothing; every creature that I killed I took of the skins and preserved them.'],
      ['11-06',1659,'After my morning walk I went to work with my table again, and finished it, though not to my liking; nor was it long before I learned to mend it.'],
      ['11-07',1659,'Now it began to be settled fair weather. The 7th, 8th, 9th, 10th, and part of the 12th (for the 11th was Sunday) I took wholly up to make me a chair, and with much ado brought it to a tolerable shape…'],
      ['11-13',1659,'This day it rained, which refreshed me exceedingly, and cooled the earth; but it was accompanied with terrible thunder and lightning, which frightened me dreadfully, for fear of my powder.'],
      ['11-14',1659,'These three days I spent in making little square chests, or boxes, which might hold about a pound, or two pounds at most, of powder; and so, putting the powder in, I stowed it in places as secure and remote from one another as possible.'],
      ['11-17',1659,'This day I began to dig behind my tent into the rock, to make room for my further conveniency.'],
      ['11-18',1659,'The next day, in searching the woods, I found a tree of that wood, or like it, which in the Brazils they call the iron-tree, for its exceeding hardness.'],
      ['11-23',1659,'My other work having now stood still, because of my making these tools, when they were finished I went on, and working every day, as my strength and time allowed…'],
      ['12-10',1659,'I began now to think my cave or vault finished, when on a sudden (it seems I had made it too large) a great quantity of earth fell down from the top on one side; so much that, in short, it frighted me…'],
      ['12-11',1659,'This day I went to work with it accordingly, and got two shores or posts pitched upright to the top, with two pieces of boards across over each post; this I finished the next day; and setting more posts up with boards…'],
      ['12-17',1659,'From this day to the 20th I placed shelves, and knocked up nails on the posts, to hang everything up that could be hung up; and now I began to be in some order within doors.'],
      ['12-20',1659,'Now I carried everything into the cave, and began to furnish my house, and set up some pieces of boards like a dresser, to order my victuals upon; but boards began to be very scarce with me; also, I made me another table.'],
      ['12-24',1659,'Much rain all night and all day. No stirring out.'],
      ['12-25',1659,'Rain all day.'],
      ['12-26',1659,'No rain, and the earth much cooler than before, and pleasanter.'],
      ['12-27',1659,'Killed a young goat, and lamed another, so that I caught it and led it home in a string; when I had it at home, I bound and splintered up its leg, which was broke.'],
      ['12-28',1659,'Great heats and no breeze, so that there was no stirring abroad except in the evening for food; this time I spent in putting all my things in order within doors.'],
      ['01-01',1660,'Very hot still: but I went abroad early and late with my gun, and lay still in the middle of the day.'],
      ['01-02',1660,'Accordingly, the next day I went out with my dog, and set him upon the goats, but I was mistaken, for they all faced about upon the dog, and he knew his danger too well, for he would not come near them.'],
      ['01-03',1660,'I began my fence or wall; which, being still jealous of my being attacked by somebody, I resolved to make very thick and strong.'],
      ['04-16',1660,'I finished the ladder; so I went up the ladder to the top, and then pulled it up after me, and let it down in the inside.'],
      ['04-22',1660,'The next morning I begin to consider of means to put this resolve into execution; but I was at a great loss about my tools.'],
      ['04-28',1660,'These two whole days I took up in grinding my tools, my machine for turning my grindstone performing very well.'],
      ['04-30',1660,'Having perceived my bread had been low a great while, now I took a survey of it, and reduced myself to one biscuit cake a day, which made my heart very heavy.'],
      ['05-01',1660,'In the morning, looking towards the sea side, the tide being low, I saw something lie on the shore bigger than ordinary, and it looked like a cask; when I came to it, I found a small barrel…'],
      ['05-03',1660,'I began with my saw, and cut a piece of a beam through, which I thought held some of the upper part or quarter-deck together, and when I had cut it through…'],
      ['05-04',1660,'I went a-fishing, but caught not one fish that I durst eat of, till I was weary of my sport; when, just going to leave off, I caught a young dolphin.'],
      ['05-05',1660,'Worked on the wreck; cut another beam asunder, and brought three great fir planks off from the decks, which I tied together, and made to float on shore when the tide of flood came on.'],
      ['05-06',1660,'Worked on the wreck; got several iron bolts out of her and other pieces of ironwork. Worked very hard, and came home very much tired, and had thoughts of giving it over.'],
      ['05-07',1660,'Went to the wreck again, not with an intent to work, but found the weight of the wreck had broke itself down, the beams being cut; that several pieces of the ship seemed to lie loose…'],
      ['05-08',1660,'Went to the wreck, and carried an iron crow to wrench up the deck, which lay now quite clear of the water or sand.'],
      ['05-09',1660,'Went to the wreck, and with the crow made way into the body of the wreck, and felt several casks, and loosened them with the crow, but could not break them up.'],
      ['05-15',1660,'I carried two hatchets, to try if I could not cut a piece off the roll of lead by placing the edge of one hatchet and driving it with the other; but as it lay about a foot and a half in the water…'],
      ['05-16',1660,'It had blown hard in the night, and the wreck appeared more broken by the force of the water; but I stayed so long in the woods, to get pigeons for food, that the tide prevented my going to the wreck that day.'],
      ['05-17',1660,'I saw some pieces of the wreck blown on shore, at a great distance, near two miles off me, but resolved to see what they were, and found it was a piece of the head, but too heavy for me to bring away.'],
      ['05-24',1660,'Every day, to this day, I worked on the wreck; and with hard labour I loosened some things so much with the crow, that the first flowing tide several casks floated out, and two of the seamen’s chests…'],
      ['06-16',1660,'Going down to the seaside, I found a large tortoise or turtle.'],
      ['06-17',1660,'I spent in cooking the turtle. I found in her three-score eggs; and her flesh was to me, at that time, the most savoury and pleasant that ever I tasted in my life, having had no flesh, but of goats and fowls…'],
      ['06-18',1660,'Rained all day, and I stayed within. I thought at this time the rain felt cold, and I was something chilly; which I knew was not usual in that latitude.'],
      ['06-19',1660,'Very ill, and shivering, as if the weather had been cold.'],
      ['06-20',1660,'No rest all night; violent pains in my head, and feverish.'],
      ['06-21',1660,'Very ill; frighted almost to death with the apprehensions of my sad condition—to be sick, and no help.'],
      ['06-22',1660,'A little better; but under dreadful apprehensions of sickness.'],
      ['06-23',1660,'Very bad again; cold and shivering, and then a violent headache.'],
      ['06-24',1660,'Much better.'],
      ['06-25',1660,'An ague very violent; the fit held me seven hours; cold fit and hot, with faint sweats after it.'],
      ['06-26',1660,'Better; and having no victuals to eat, took my gun, but found myself very weak.'],
      ['06-27',1660,'The ague again so violent that I lay a-bed all day, and neither ate nor drank.'],
      ['06-28',1660,'Having been somewhat refreshed with the sleep I had had, and the fit being entirely off, I got up; and though the fright and terror of my dream was very great…'],
      ['07-02',1660,'I renewed the medicine all the three ways; and dosed myself with it as at first, and doubled the quantity which I drank.'],
      ['07-03',1660,'I missed the fit for good and all, though I did not recover my full strength for some weeks after.'],
      ['07-04',1660,'In the morning I took the Bible; and beginning at the New Testament, I began seriously to read it, and imposed upon myself to read a while every morning and every night; not tying myself to the number of chapters…'],
    ];

    let root=null,isle=null,time=0,lastNeeded=-1e9,dawn=0,landed=false,travel=null,transition=null,spy=null,saved=null,applied=false,doorParts=null;
    const owned=[],ours=[],blockers=[],flames=[],books=[];
    // The figures as they are seen: sculpted, drawn over the shapes built here and posed from where those are put (residents.js).
    const seen=[],figure=(kind,group,handles)=>{const f=options.figure?.(kind,group,handles);if(f){own(f);seen.push(f)}return f};
    const state={night:null,dog:null,robinson:null,goats:[],footprintSeen:false,heard:0,chest:null,chestOpen:0,dug:false,fire:null,fireLit:0,poll:null,pollTalk:0,sea:null,sky:null,boat:null,bottle:null,bottleSeen:false,ship:null,calendar:null};
    const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),lerp=(a,b,t)=>a+(b-a)*t,smooth=t=>t*t*(3-2*t);

    // The ground of the big island, fetched as the reader comes near the door.
    let wide=false,wideRoot=null,chart=null,hollow=null;
    const land=window.createCrusoeLand?.({THREE,player,camera,canvasTexture,at:{x:BIG.x,y:0,z:BIG.z},storage,showNotice,openCard,playSample,analytics,low,isReducedMotion,figure:(...a)=>options.figure?.(...a),creepIn:()=>creepIn(),bare:[[...ABOUT.dig,5],[...ABOUT.print,4.5]],...loadLand?{load:loadLand}:{}})||null;
    const settled=()=>!land||land.ready||land.failed,onBig=(x,z)=>wide&&land.onLand(x-BIG.x,z-BIG.z),nearBig=x=>wide&&Math.abs(x-BIG.x)<900,inHollow=(x,z)=>!!hollow&&Math.hypot(x-HOLLOW.x,z-HOLLOW.z)<9;
    // Where a thing stands: on the small island where it always has; on the big one, on its own ground, somewhere fitting.
    function place(key,x,z,yaw=0,sea=false){if(!wide)return {x,z,wx:x,wz:z,g:isle};const [a,b]=ABOUT[key],g=new THREE.Group();g.position.set(BIG.x+a,sea?0:land.heightAt(a,b),BIG.z+b);g.rotation.y=yaw;wideRoot.add(g);return {x:0,z:0,wx:BIG.x+a,wz:BIG.z+b,g}}

    // ---------- small builders ----------
    const own=thing=>{owned.push(thing);return thing};
    const std=(params)=>own(new THREE.MeshStandardMaterial(params));
    // How the things on the island are made (island-camp.js): one set of materials for as long as the place stands.
    let made=null,madeBig=null;const camp=()=>window.createIslandCamp({THREE,canvasTexture,own}),craft=()=>{if(!wide)return made||=camp();/* by daylight the same wood would be orange */if(!madeBig){madeBig=camp();for(const m of [madeBig.solid,madeBig.soft,madeBig.leafy,madeBig.sandy])m?.color?.setRGB(.44,.56,.72)}return madeBig};
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);m.castShadow=m.receiveShadow=false;parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),material,x,y,z,parent);
    const cyl=(rt,rb,h,seg,material,x,y,z,parent)=>add(new THREE.CylinderGeometry(rt,rb,h,seg),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    // The door in the hall stays when the boathouse is freed, so its parts are not among the room's own.
    function markDoor(object,data){object.userData=data;interactables.push(object);return object}
    // The boathouse side of its door: sea-blue boards with a porthole (the hall side is walnut), hung in the library's own kit (library-doors.js).
    const DOOR_LOOK={style:'painted',color:0x34474a,planked:true,fanlight:false,pediment:false,width:1.9,height:3.1};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    // A brass porthole through the leaf, dark with the sea behind it.
    function porthole(door,glass){if(!door)return;const ring=new THREE.TorusGeometry(.33,.05,8,24),pane=new THREE.CircleGeometry(.3,24);
      for(const side of [-1,1]){const r=add(ring,MAT.brass,0,2.25,side*.07,door.leaf),p=add(pane,glass,0,2.25,side*.066,door.leaf);if(side<0){r.rotation.y=p.rotation.y=Math.PI}}doorKit.drawAfterPortal(door.leaf)}
    function lamp(parent,color,intensity,distance,x,y,z){const l=new THREE.PointLight(color,intensity,distance,2);l.position.set(x,y,z);l.castShadow=false;parent.add(l);return l}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    function texture(draw,w,h,linear=false){const t=own(canvasTexture(draw,w,h));if(linear)t.colorSpace=THREE.NoColorSpace;return t}
    // A book standing face-out, ready to be taken down like any other in the library.
    const displayGeometry=()=>own(new THREE.BoxGeometry(.82,1.08,.14));
    function placeBook(id,parent,x,y,z,yaw,tilt=-.08,ownCopy=false){
      const book=findBook(id);if(!book)return null;const material=own(bookMaterial(book));
      const mesh=add(displayGeometry(),material,x,y,z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=yaw;mesh.rotation.x=tilt;
      mesh.userData={type:'book',book,loaded:false,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};if(ownCopy)mesh.userData.ownCopy=true;interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh;
    }

    // ---------- the door in the Grand Hall ----------
    function buildDoor(){
      const g=new THREE.Group();g.name='boathouse-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const data={type:'isle-door',title:'The Boathouse',author:'A walnut door that smells faintly of salt. Somewhere behind it, water is lapping.',action:'ENTER'};
      const glass=new THREE.MeshStandardMaterial({color:0x1d3440,emissive:0x0d2330,emissiveIntensity:.8,roughness:.2,metalness:.1});
      const kd=doorKit?.hang(g,{data,mark:markDoor,...DOOR_LOOK,...doorKit.readingRoom?.('THE BOATHOUSE','Crusoe’s island, by water')});if(!kd)markDoor(box(1.9,3.1,.14,new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.8}),0,1.55,.08,g),data);else if(!doorKit.readingRoom)porthole(kd,glass);
      // A coil of rope on a cleat beside the door, and a lifebuoy.
      const rope=new THREE.MeshStandardMaterial({color:0x6e5534,roughness:1});
      for(let k=0;k<3;k++){const coil=add(new THREE.TorusGeometry(.3-k*.035,.035,6,22),rope,-1.72,1.7-k*.05,.1+k*.03,g);coil.scale.y=1.25}
      box(.3,.06,.08,MAT.brass,-1.72,2.13,.06,g);
      const buoy=new THREE.MeshStandardMaterial({color:0xc9c2b2,roughness:.85}),band=new THREE.MeshStandardMaterial({color:0xa8322a,roughness:.85});
      const ring=add(new THREE.TorusGeometry(.3,.08,10,24),buoy,1.72,2.05,.14,g);for(let k=0;k<4;k++){const b=add(new THREE.TorusGeometry(.3,.085,10,4,Math.PI/6),band,1.72,2.05,.14,g);b.rotation.z=k*Math.PI/2+Math.PI/6}
      markDoor(ring,{type:'isle-card',title:'A lifebuoy',author:'No ship’s name on it. Crusoe came ashore without one, on the island he called the Island of Despair.',action:'EXAMINE'});
      const plate=texture((c,W,H)=>{c.fillStyle='#16282e';c.fillRect(0,0,W,H);c.strokeStyle='#d7ae60';c.lineWidth=6;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#ffe2a0';c.textAlign='center';c.font='bold 30px Georgia';c.fillText('THE BOATHOUSE',W/2,44)},560,64);
      // The name is gilded on the door's glass; the old board above is kept only for a door built without the kit.
      if(!doorKit?.readingRoom)markDoor(add(new THREE.PlaneGeometry(1.9,.3),new THREE.MeshStandardMaterial({map:plate,emissive:0x6b461e,emissiveIntensity:.35}),0,3.72,.12,g),data);
      owned.splice(owned.indexOf(plate),1);
      doorParts={group:g,glow:lamp(g,0xbfe3ff,1.1,5,0,3.9,1.1)};
    }

    // ---------- textures ----------
    function seaTextures(){
      const N=256,normal=texture((c,W,H)=>{
        const img=c.createImageData(W,H),W2=[[2,1,.4,0],[-1,2,.34,1.3],[3,-2,.27,2.1],[1,4,.22,4],[-4,3,.18,.7],[5,2,.15,5.2],[-3,6,.12,3.3],[7,1,.1,1.9],[4,-7,.09,2.7],[-8,5,.07,.4],[9,6,.055,4.6],[-6,11,.045,3.1],[13,-4,.035,1.1]],f=Array.from({length:N*N},(_,i)=>{const x=i%N,y=i/N|0;let v=0;for(const [a,b,w,p] of W2)v+=w*Math.sin(2*Math.PI*(a*x+b*y)/N+p);return v}),h=(x,y)=>f[((y+N)%N)*N+(x+N)%N];
        for(let y=0;y<H;y++)for(let x=0;x<W;x++){const dx=h(x+1,y)-h(x-1,y),dy=h(x,y+1)-h(x,y-1),nx=-dx*3,ny=-dy*3,len=Math.hypot(nx,ny,1),i=(y*W+x)*4;img.data[i]=(nx/len*.5+.5)*255;img.data[i+1]=(ny/len*.5+.5)*255;img.data[i+2]=(1/len*.5+.5)*255;img.data[i+3]=255}
        c.putImageData(img,0,0)},N,N,true);
      const colour=texture((c,W,H)=>{c.fillStyle='#1f5d6b';c.fillRect(0,0,W,H);for(let k=0;k<400;k++){c.fillStyle=Math.random()<.5?'rgba(16,58,70,.35)':'rgba(60,130,140,.25)';c.fillRect(Math.random()*W,Math.random()*H,3,3)}},64,64);
      const rough=texture((c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H)},4,4,true);
      for(const t of [normal,colour,rough]){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(60,60)}
      return {normal,colour,rough};
    }
    // The sky is painted once, as it looks at sunrise with the sun just clear of the sea to the north; at night
    // the same painting is simply dimmed. It hangs on a ring that travels with the reader, inside the far plane.
    function skyTexture(){return texture((c,W,H)=>{
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#5a73a6');g.addColorStop(.45,'#9c8fb2');g.addColorStop(.72,'#e3a38e');g.addColorStop(.86,'#f7c585');g.addColorStop(.92,'#ffe0a8');g.addColorStop(1,'#e8ae7c');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let k=0;k<120;k++){c.fillStyle=`rgba(255,255,255,${Math.random()*.5})`;c.fillRect(Math.random()*W,Math.random()*H*.35,1.5,1.5)}
      const sx=W/2,sy=H*.8,glow=c.createRadialGradient(sx,sy,8,sx,sy,W*.22);glow.addColorStop(0,'rgba(255,232,170,1)');glow.addColorStop(.08,'rgba(255,196,110,.95)');glow.addColorStop(.35,'rgba(255,190,120,.35)');glow.addColorStop(1,'rgba(255,170,110,0)');c.fillStyle=glow;c.fillRect(0,0,W,H);
      c.fillStyle='#ffd27a';c.beginPath();c.arc(sx,sy,18,0,7);c.fill();c.fillStyle='#fff0c8';c.beginPath();c.arc(sx,sy,12,0,7);c.fill();
      for(let k=0;k<9;k++){const y=H*(.62+Math.random()*.2),x=Math.random()*W,w=80+Math.random()*220;c.fillStyle=`rgba(255,${170+Math.random()*50|0},${150+Math.random()*40|0},.35)`;c.beginPath();c.ellipse(x,y,w,4+Math.random()*5,0,0,7);c.fill()}
    },1024,512)}
    // The night the reader sets out in: stars over a dark sea, laid over the painted dawn and let go as the light comes.
    function nightTexture(){return texture((c,W,H)=>{let q=1659;const r=()=>(q=q*16807%2147483647)/2147483647,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0e131f');g.addColorStop(.6,'#161e2c');g.addColorStop(.88,'#262f3d');g.addColorStop(1,'#303a46');c.fillStyle=g;c.fillRect(0,0,W,H);
      for(let i=0;i<260;i++){const t=.12+.76*r(),x=W*t+(r()-.5)*70,y=H*(.12+.55*Math.sin(t*3.1))+(r()+r()-1)*70,R=14+r()*46,s=c.createRadialGradient(x,y,1,x,y,R);s.addColorStop(0,`rgba(150,160,184,${.045*Math.sin((t-.12)/.76*Math.PI)})`);s.addColorStop(1,'rgba(150,164,196,0)');c.fillStyle=s;c.fillRect(x-R,y-R,R*2,R*2)}
      for(let i=0;i<1500;i++){const m=Math.pow(r(),7),y=Math.pow(r(),.8)*H*.9,a=(.25+.75*m)*(1-Math.pow(y/H,5));c.fillStyle=`rgba(${r()>.8?'255,226,190':'222,232,255'},${a})`;c.beginPath();c.arc(r()*W,y,.45+m*1.5,0,7);c.fill()}
      for(let i=0;i<7;i++){c.fillStyle='rgba(12,18,32,.35)';c.beginPath();c.ellipse(r()*W,H*(.84+r()*.05),90+r()*200,3+r()*5,0,0,7);c.fill()}},2048,1024)}
    // White lead on a board, worn by the weather.
    function paintedTexture(text,w,h,size=40){return texture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#d9cfb4';c.textAlign='center';c.font=`bold ${size}px Georgia`;c.fillText(text,W/2,H/2+size*.34);c.globalCompositeOperation='destination-out';let q=77;const r=()=>(q=q*16807%2147483647)/2147483647;for(let i=0;i<220;i++){c.fillStyle=`rgba(0,0,0,${.2+r()*.5})`;c.fillRect(r()*W,r()*H,2+r()*14,.7+r()*1.2)}c.globalCompositeOperation='source-over'},w,h)}
    function firstLanding(){try{return storage?.getItem('athenaeum-island-first')||null}catch(e){return null}}
    function daysAshore(){const first=firstLanding();if(!first)return 0;return Math.max(0,Math.floor((Date.now()-Number(first))/DAY_MS))}
    // Cut with a knife into the wood that is already there, so the canvas is clear but for the cuts.
    const carve=(c,draw)=>{for(const [dx,dy,col] of [[1.5,2,'rgba(214,180,128,.55)'],[0,0,'rgba(32,19,10,.92)']]){c.save();c.translate(dx,dy);c.fillStyle=c.strokeStyle=col;draw(c);c.restore()}};
    function calendarTexture(){const days=daysAshore();return texture((c,W,H)=>{c.clearRect(0,0,W,H);c.lineCap='round';
      carve(c,()=>{for(let i=0;i<=Math.min(days,48);i++){const col=i%2,row=Math.floor(i/2),x=col?W*.56:W*.12,y=20+row*20,long=(i+1)%7===0;c.lineWidth=4.5;c.beginPath();c.moveTo(x,y+Math.sin(i*7)*2);c.lineTo(x+(long?W*.34:W*.2),y+Math.sin(i*5)*2);c.stroke()}
        c.textAlign='center';c.font='bold 25px Georgia';c.fillText(`DAY ${days+1}`,W/2,H-16)})},160,560)}
    function inscriptionTexture(){return texture((c,W,H)=>{c.clearRect(0,0,W,H);carve(c,()=>{c.textAlign='center';c.font='bold 25px Georgia';c.fillText('I CAME ON SHORE HERE ON THE',W/2,36);c.fillText('30TH SEPTEMBER 1659',W/2,72)})},512,90)}
    function burntTexture(text,w,h){return texture((c,W,H)=>{c.clearRect(0,0,W,H);carve(c,()=>{c.textAlign='center';c.font='bold 36px Georgia';c.fillText(text,W/2,H/2+13)})},w,h)}
    // Stevenson's map, much folded.
    function mapTexture(){const draw=(c,W,H)=>{const S=[[.3,.24],[.4,.17],[.52,.2],[.6,.15],[.7,.22],[.73,.34],[.69,.45],[.75,.56],[.7,.7],[.58,.79],[.5,.74],[.41,.81],[.3,.74],[.25,.62],[.29,.5],[.22,.38]].map(([x,y])=>[(x-.5)*W*1.22+W*.5,(y-.48)*H*1.02+H*.5]);
      const coast=grow=>{c.beginPath();const m=[W/2,H/2],P=S.map(p=>[p[0]+(p[0]-m[0])*grow,p[1]+(p[1]-m[1])*grow]);P.forEach((p,i)=>{const n=P[(i+1)%P.length],h=[(p[0]+n[0])/2,(p[1]+n[1])/2];i?c.quadraticCurveTo(p[0],p[1],h[0],h[1]):c.moveTo(h[0],h[1])});const p=P[0],n=P[1];c.quadraticCurveTo(p[0],p[1],(p[0]+n[0])/2,(p[1]+n[1])/2);c.closePath()};
      c.fillStyle='#c9b07c';c.fillRect(0,0,W,H);for(const [g,a] of [[.14,.18],[.09,.28],[.045,.4]]){coast(g);c.strokeStyle=`rgba(84,66,44,${a})`;c.lineWidth=1.2;c.stroke()}coast(0);c.fillStyle='#d9c594';c.fill();c.strokeStyle='#33200f';c.lineWidth=3.6;c.stroke();
      c.strokeStyle='#432c17';c.lineWidth=1.7;for(const [x,y,r] of [[.5,.42,20],[.6,.32,14],[.4,.3,13],[.56,.62,15]])for(let i=-7;i<8;i++){const a=-Math.PI/2+i*.2;c.beginPath();c.moveTo(W*x+Math.cos(a)*r*.35,H*y+Math.sin(a)*r*.3);c.lineTo(W*x+Math.cos(a)*r*1.3,H*y+r*(.55-.1*Math.abs(i)*.4));c.stroke()}
      for(const [x,y] of [[.34,.44],[.37,.47],[.63,.47],[.66,.5],[.61,.52],[.46,.66],[.43,.69]]){c.beginPath();c.moveTo(W*x,H*y+8);c.lineTo(W*x,H*y);c.arc(W*x,H*y-3,5,Math.PI*.7,Math.PI*2.3);c.stroke()}
      c.strokeStyle='#8c3426';c.lineWidth=4;const X=W*.31,Y=H*.62;c.beginPath();c.moveTo(X-9,Y-9);c.lineTo(X+9,Y+9);c.moveTo(X+9,Y-9);c.lineTo(X-9,Y+9);c.stroke();c.setLineDash([4,5]);c.lineWidth=1.6;c.beginPath();c.moveTo(W*.5,H*.76);c.quadraticCurveTo(W*.4,H*.72,X+10,Y+4);c.stroke();c.setLineDash([]);
      c.fillStyle='#24140a';c.textAlign='center';c.font='italic bold 32px Georgia';c.fillText('Treasure Island',W/2,33);c.font='italic bold 20px Georgia';c.fillText('Dig where the X is marked on the western shore',W/2,H-14);
      const nx=W*.88,ny=H*.3;c.strokeStyle='#3f2a18';c.lineWidth=1.4;for(let i=0;i<16;i++){const a=i/16*Math.PI*2,r=i%4?i%2?12:19:28;c.beginPath();c.moveTo(nx,ny);c.lineTo(nx+Math.cos(a)*r,ny+Math.sin(a)*r);c.stroke()}c.font='bold 16px Georgia';c.fillText('N',nx,ny-33);
      c.strokeStyle='rgba(80,54,28,.28)';c.lineWidth=2;for(const x of [.34,.67]){c.beginPath();c.moveTo(W*x,0);c.lineTo(W*x+2,H);c.stroke()}c.beginPath();c.moveTo(0,H/2);c.lineTo(W,H/2+2);c.stroke()};return texture(window.ATHENAEUM_PERIOD?.print?.(draw)||draw,512,384)}
    function footprintTexture(){return texture((c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='rgba(120,90,50,.55)';c.beginPath();c.ellipse(W/2,H*.62,W*.26,H*.3,0,0,7);c.fill();c.beginPath();c.ellipse(W/2+4,H*.3,W*.2,H*.12,0,0,7);c.fill();for(let k=0;k<5;k++){c.beginPath();c.ellipse(W*(.28+k*.11),H*(.12-(k===0?0:.01*k)),6-k*.6,8-k*.6,0,0,7);c.fill()}},128,192)}

    // ---------- the boathouse, the sea and the sky ----------
    function buildWorld(){
      root=new THREE.Group();root.name='boathouse';
      const cx=(HOUSE.x0+HOUSE.x1)/2,cz=(HOUSE.z0+HOUSE.z1)/2;
      const sea=seaTextures();state.sea=sea;
      state.seaMat=std({map:sea.colour,normalMap:sea.normal,roughnessMap:sea.rough,normalScale:new THREE.Vector2(.55,.55),roughness:.32,metalness:.12});add(new THREE.PlaneGeometry(380,380),state.seaMat,cx,SEA_Y,250,root).rotation.x=-Math.PI/2;
      const skyGeometry=new THREE.CylinderGeometry(105,105,90,48,1,true);skyGeometry.scale(-1,1,1);// turned inside out, so it is seen from within
      const sky=add(skyGeometry,own(new THREE.MeshBasicMaterial({map:skyTexture(),fog:false})),cx,38,cz,root);sky.frustumCulled=false;state.sky=sky;
      const nightGeometry=new THREE.CylinderGeometry(103.5,103.5,90,48,1,true);nightGeometry.scale(-1,1,1);state.night=add(nightGeometry,own(new THREE.MeshBasicMaterial({map:nightTexture(),fog:false,transparent:true,depthWrite:false,color:0xd6dcea})),0,0,0,sky);state.night.frustumCulled=false;state.night.renderOrder=-1;
      SEA_BOOKS.forEach((id,i)=>placeBook(id,root,HOUSE.x0+.38,1.5,cz-2.6+i*1.5,Math.PI/2));
      // The door home.
      const exit={type:'isle-exit',title:'Back to the Grand Hall',author:'The lamplit hall is just the other side.',action:'RETURN'};
      const exitDoor=doorKit?.hang(root,{data:exit,mark,x:cx,z:HOUSE.z1-.2,yaw:Math.PI,label:'THE GRAND HALL',...DOOR_LOOK});if(exitDoor)porthole(exitDoor,std({color:0x3a2a18,emissive:0xffb35c,emissiveIntensity:.9,roughness:.3}));
      else{mark(box(1.9,3.1,.16,MAT.darkWood,cx,1.55,HOUSE.z1-.2,root),exit);for(const px of [-1.05,1.05])box(.16,3.35,.24,MAT.brass,cx+px,1.68,HOUSE.z1-.22,root);box(2.3,.16,.24,MAT.brass,cx,3.3,HOUSE.z1-.22,root)}
      state.boat=buildBoat(root,BOAT_START.x,BOAT_START.z,{type:'isle-boat',title:'A rowing boat',author:'The oars are shipped and the painter is loosely tied. Someone has left a note: “To the island, at first light.”',action:'ROW TO THE ISLAND'});
      // The timbers go up a piece a frame while the reader is still in the hall (raiseHouse), and all at once if they are quicker.
      raising=raiseHouse(cx,cz);scene.add(root);
    }
    let raising=null;function nextTimber(){if(raising?.next().done)raising=null}
    // The boathouse: old boards between posts, a trussed roof, a wide mouth open to the sea, and a jetty out to the boat.
    function* raiseHouse(cx,cz){
      const C=craft(),k=C.kit(cx,0,cz),panes=C.kit(cx,0,cz),shades=[];
      yield;C.floorboards(k,HOUSE);yield;C.walls(k,HOUSE);yield;C.roof(k,HOUSE);yield;C.jetty(k,JETTY);yield;
      // Three lanterns hung from the beams: two towards the sea and one by the door.
      for(const [x,z] of [[HOUSE.x0+1.9,HOUSE.z0+2.5],[HOUSE.x1-1.9,HOUSE.z0+2.5],[cx+2.3,HOUSE.z0+7.5]]){C.lantern(k,panes,x,2.72,z,3.96);C.flame(root,x,2.6,z,.1,.17,2).forEach((mesh,i)=>flames.push({mesh,phase:x+i}));lamp(root,0xffb866,5.5,11,x,2.5,z)}
      // The shelf of sea books along the west wall, and its board.
      k.plank(HOUSE.x0+.38,.915,cz-.4,.42,.07,6.5,{colour:0x82705a});for(const z of [-3.3,-1.4,.6,2.5]){k.plank(HOUSE.x0+.36,.8,cz-.4+z+.4,.36,.16,.07,{colour:0x5f4e3b});k.pole(C.line([HOUSE.x0+.16,.35,cz+z],[HOUSE.x0+.5,.84,cz+z],2),.035,{sides:5,colour:0x5f4e3b})}
      const words=(text,w,h,x,y,z,yaw,size)=>{const m=add(new THREE.PlaneGeometry(w,h),std({map:paintedTexture(text,640,96,size),transparent:true,roughness:1,emissive:0x6a5f48,emissiveIntensity:.35,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),x,y,z,root);m.rotation.y=yaw;return m};
      k.plank(HOUSE.x0+.29,2.5,cz-.4,3.2,.42,.05,{yaw:Math.PI/2,colour:0x3f4a48,wear:.012});words('BOOKS FOR A SEA VOYAGE',3,.45,HOUSE.x0+.335,2.5,cz-.4,Math.PI/2,42);
      yield;
      // A boat turned over to have her seams seen to, under a net hung to dry; casks, creels, oars, an anchor, a bench.
      const bx=HOUSE.x1-1.7,bz=HOUSE.z0+3.1,upturned=new THREE.Group(),hull=C.kit();C.trestles(k,bx,bz,1.05);C.boat(hull,{bare:true});hull.mesh(upturned);upturned.position.set(bx,1.17,bz);upturned.rotation.set(0,Math.PI,Math.PI);root.add(upturned);block(bx,bz,1.6,4.1);
      C.net(root,k,HOUSE.x1-.04,-1,3.55,HOUSE.z0+.6,HOUSE.z0+6.6);yield;
      for(const [x,z,h] of [[HOUSE.x1-.95,HOUSE.z1-1,1.02],[HOUSE.x1-1.85,HOUSE.z1-.85,.92]]){C.cask(k,x,0,z,h);block(x,z,.8,.8)}
      C.creel(k,HOUSE.x1-.7,0,HOUSE.z1-2.1,1.15);C.creel(k,HOUSE.x1-.62,.5,HOUSE.z1-2.02,1);C.creel(k,HOUSE.x1-1.35,0,HOUSE.z1-2.25,1.05);block(HOUSE.x1-1,HOUSE.z1-2.15,1.3,.7);
      for(const d of [0,.34])C.oar(k,[HOUSE.x1-3-d,3.05,HOUSE.z1-.16],[HOUSE.x1-2.85-d*1.2,.02,HOUSE.z1-.62]);
      C.bench(k,cx-3.6,HOUSE.z1-.5);block(cx-3.6,HOUSE.z1-.5,2.5,.75);C.coil(k,HOUSE.x0+.85,0,HOUSE.z1-.95,.32,8);C.coil(k,HOUSE.x0+.85,.2,HOUSE.z1-.95,.2,4);
      C.anchor(k,HOUSE.x0+.75,HOUSE.z0+.45);block(HOUSE.x0+.75,HOUSE.z0+.45,1.2,.5);C.coil(k,JETTY.x0+.4,0,JETTY.z0+3.4,.2,4,.02);
      // The board at the end of the jetty.
      const px=JETTY.x1-.16,pz=JETTY.z0+1.3;C.post(k,px,pz,1.95);k.plank(px-.02,1.62,pz+.09,1.4,.34,.045,{colour:0x3f4a48,wear:.01});words('TO THE ISLAND',1.3,.3,px-.02,1.62,pz+.125,0,60);
      for(const [x,z,w,d,q] of [[bx,bz,1.1,2.2,.8],[HOUSE.x1-1.4,HOUSE.z1-.9,1.2,.8,.8],[HOUSE.x1-1,HOUSE.z1-2.15,.9,.6,.8],[cx-3.6,HOUSE.z1-.45,1.5,.6,.8],[HOUSE.x0+.4,cz-.4,.5,3.6,.7],[HOUSE.x0+.85,HOUSE.z1-.95,.5,.5,.7]])shades.push([x,z,w,d,q]);
      yield;k.mesh(root).name='boathouse-timbers';panes.mesh(root,own(new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.34,depthWrite:false,side:THREE.DoubleSide}))).name='boathouse-panes';C.shade(shades,root,.012,[.012,.008,.005]).name='boathouse-shade';
    }
    function buildBoat(parent,x,z,data,yaw=0,ashore=false){
      const g=new THREE.Group();g.position.set(x,ashore?.2:SEA_Y+.15,z);g.rotation.y=yaw;if(ashore)g.rotation.x=.07;parent.add(g);const k=craft().kit();craft().boat(k);const hull=k.mesh(g);hull.name='rowing-boat';if(data)mark(hull,data);return g;
    }

    // ---------- the island ----------
    // Made a piece a frame while the reader is in the boathouse, so that no frame has the whole island to make; whoever is
    // quicker than that to the boat has the rest of it made at once.
    let making=null;
    function buildIsland(){if(!isle&&!making&&settled())making=makeIsland()}
    function finishIsland(){if(!isle&&!making)making=makeIsland();while(making)nextPiece()}
    function nextPiece(){if(making?.next().done)making=null}
    function* makeIsland(){
      wide=!!land?.ready;isle=new THREE.Group();isle.name='crusoe-island';
      const {x:ix,z:iz}=wide?BIG:ISLE;if(wide){isle.position.y=LIFT;isle.visible=false;wideRoot=new THREE.Group();wideRoot.name='crusoe-wide';wideRoot.visible=false}
      const C=craft(),shades=[],shade=(x,z,w,d,s)=>shades.push([x,z,w,d,s]),leaves=[],ground0=C.kit(ix,0,iz),camp=C.kit(ix,0,iz);
      const scrub=[],grass=[],greens=[0xffffff,0xe9e6c8,0xdfe6cc,0xf2dfb4];
      if(!wide){
      C.shallows(isle,ix,SEA_Y+.05,iz,SAND.rx,SAND.rz);
      const ground=C.kit(ix,0,iz);C.beach(ground,ix,iz,SAND.rx,SAND.rz);ground.mesh(isle,C.sandy).name='isle-beach';
      // A hill behind the camp, to the north, where the sun comes up: rock at its foot, scrub on its sides.
      const slope=C.hill(ground0,ix-2,iz-19.4,14.6,8.2,5);
      for(let i=0;i<96;i++){const u=C.rnd(),v=Math.sqrt(C.rnd(.02,.72)),p=slope(u,v);scrub.push([p[0],p[1]-.08,p[2],C.rnd(0,6),0,0,C.rnd(.6,1.5),greens[i%4]])}
      for(let i=0;i<70;i++){const u=C.rnd(),v=Math.sqrt(C.rnd(.2,.8)),p=slope(u,v);grass.push([p[0],p[1]-.03,p[2],C.rnd(0,6),0,0,C.rnd(.9,1.6),greens[i%4]])}
      for(const [x,y,z,s] of [[ix-10,.35,iz-15,1.7],[ix-11.7,.2,iz-14.2,.8],[ix+8,.4,iz-16,2.1],[ix+10,.2,iz-14.6,.9],[ix+13,.2,iz-11,1.2],[ix-15,.15,iz-9,1.1],[ix-14.1,.1,iz-8.2,.5]]){ground0.stone(x,y,z,s,{detail:s>1?6:4,squash:.72,colour:0x827967,moss:.7,jag:.32});shade(x,z,s*1.5,s*1.4,.8)}
      // Beach grass where the sand meets the trees, clear of the paths.
      for(const [x,z] of [[-17,1],[-14,-8],[-10,9],[14.2,5.4],[15,2],[11,-10],[6,-14],[-6,-15],[-20,-4],[13,-10],[-15,-9]])for(let n=0;n<4;n++){const a=n*1.7+x;grass.push([ix+x+Math.cos(a)*C.rnd(.4,.9),0,iz+z+Math.sin(a)*C.rnd(.4,.9),a,0,0,C.rnd(.6,1.1),greens[n]])}
      }
      placeVisitorsBook?.({parent:isle,x:ix+5.5,z:iz+3.4,mark,own,wood:std({color:0x86694a,roughness:.95})});
      yield;if(!wide)buildPalms(ix,iz,ground0,leaves,shade);yield;
      // Crusoe's camp, as he says he made it: a half-circle of stakes and cable before the side of a rock, his tent under
      // the rock and a cave behind the tent. He went in by a ladder; it leans by the gap the library has left for its readers.
      const cx=ix-4,cz=iz-6,R=4.2,gap=a=>Math.abs(Math.atan2(Math.sin(a),Math.cos(a))-Math.PI/2)<.42;
      C.pale(camp,cx,cz,R,(a,x,z)=>gap(a)||z<cz-3&&Math.abs(x-cx+.5)<2.9);for(let a=0;a<Math.PI*2;a+=.16)if(!gap(a))block(cx+Math.cos(a)*R,cz+Math.sin(a)*R,.6,.6);
      yield;for(const f of C.dwelling(camp,cx,cz))leaves.push(f);block(cx-.5,cz-1.6,3.4,2.8);block(cx-3,cz-1.4,1.7,2.6);block(cx-.4,cz-4.2,6.4,2.4);shade(cx-.5,cz-1.6,2.4,2);shade(cx-3,cz-1.4,1.3,1.8);shade(cx-.4,cz-4.4,4,2);
      yield;C.table(camp,cx+1.6,cz-1);block(cx+1.6,cz-.7,1.6,1.7);shade(cx+1.6,cz-.8,1.1,1);
      const la=Math.PI/2-.62,lx=cx+Math.cos(la)*(R+.62),lz=cz+Math.sin(la)*(R+.62),tx0=cx+Math.cos(la)*(R+.05),tz0=cz+Math.sin(la)*(R+.05);for(const s of [-.22,.22])camp.pole(C.line([lx+Math.sin(la)*s,0,lz-Math.cos(la)*s],[tx0+Math.sin(la)*s,2.05,tz0-Math.cos(la)*s],3),.034,{sides:6,colour:0x7d6446,cut:0xb89a6c});
      for(let i=1;i<7;i++){const t=i/7,x=lerp(lx,tx0,t),z=lerp(lz,tz0,t);camp.pole(C.line([x+Math.sin(la)*.26,t*2.05,z-Math.cos(la)*.26],[x-Math.sin(la)*.26,t*2.05,z+Math.cos(la)*.26],1),.021,{sides:5,colour:0x8a7050,cut:0xb89a6c})}block(lx,lz,.7,.6);
      const fx=cx+1,fz=cz+6.2;C.hearth(camp,fx,fz);shade(fx,fz,1.25,1.15);
      C.flame(isle,fx,.1,fz,.62,.82).forEach((mesh,i)=>flames.push({mesh,phase:i*2.1}));
      lamp(isle,0xff9a4a,5,10,fx,.9,fz);block(fx,fz,1.3,1.3);
      yield;
      // The calendar: a great cross by the shore with a notch for every day.
      const at=place('calendar',ix+1.2,iz-2.5,-.12),kx=at.x,kz=at.z,cut=map=>std({map,transparent:true,roughness:1,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),wood=C.kit(kx,1.3,kz);C.crossPost(wood,kx,kz);
      const post=wood.mesh(at.g),face=add(new THREE.PlaneGeometry(.25,.9),cut(calendarTexture()),kx,1,kz+.158,at.g),words=add(new THREE.PlaneGeometry(1.66,.29),cut(inscriptionTexture()),kx,2.05,kz+.168,at.g);if(!wide)shade(kx,kz,.6,.5);
      const calendarData={type:'isle-calendar',title:'Crusoe’s calendar',author:'',action:'READ'};for(const part of [post,face,words])mark(part,calendarData);state.calendar={face,data:calendarData};block(at.wx,at.wz,.6,.6);
      // Poll on her perch. She says nothing unless spoken to.
      const px=ix-8.8,pz=iz-1.8;C.perch(camp,px,pz);shade(px,pz,.35,.3);block(px,pz,.5,.5);
      const poll=new THREE.Group();poll.position.set(px,1.62,pz);isle.add(poll);
      const green=std({color:0x2f8f45,roughness:.7}),red=std({color:0xc0392b,roughness:.7}),grey=std({color:0x3a3a3a,roughness:.6});
      const body=add(new THREE.SphereGeometry(.13,12,10),green,0,.2,0,poll);body.scale.set(1,1.45,1);const head=add(new THREE.SphereGeometry(.09,12,10),red,0,.43,.02,poll);
      const beak=add(new THREE.ConeGeometry(.035,.09,8),grey,0,.42,.11,poll);beak.rotation.x=Math.PI/2;const tail=box(.07,.26,.03,green,0,.05,-.1,poll);tail.rotation.x=.45;
      for(const side of [-1,1]){const wing=box(.03,.2,.14,std({color:0xe0b43a,roughness:.7}),side*.12,.22,-.01,poll);wing.rotation.z=side*.12}
      const pollData={type:'isle-poll',title:'Poll the parrot',author:'She watches you with one bright eye.',action:'SPEAK TO POLL'};for(const part of [body,head,beak,tail])mark(part,pollData);state.poll={group:poll,head};figure('parrot',poll,{head});
      yield;
      // The castaways' library: a driftwood shelf, and Crusoe's own story on a sea chest.
      const sx=ix+10.8,sz=iz-2.5;C.shelf(camp,sx,sz);block(sx,sz,.7,4.6);shade(sx,sz,.7,2.7);
      SHELF_BOOKS.forEach((id,i)=>{const row=i<3?0:1,col=row?i-3:i;placeBook(id,isle,sx-.03,row?2.6:1.5,sz-1.4+col*(row?2.8:1.4)+(row?-.0:0),-Math.PI/2)});
      C.board(camp,sx-.02,3.4,sz,2.7,.4,Math.PI/2);for(const dz of [-1.1,1.1])camp.pole(C.line([sx+.04,2,sz+dz],[sx+.04,3.5,sz+dz],2),.035,{sides:6,colour:0x958a78});
      add(new THREE.PlaneGeometry(2.5,.36),cut(burntTexture('THE CASTAWAYS’ LIBRARY',560,80)),sx-.068,3.4,sz,isle).rotation.y=-Math.PI/2;
      const chestX=ix+8.6,chestZ=iz+2.5;C.chest(camp,chestX,0,chestZ,1);shade(chestX,chestZ,.9,.65);placeBook(CRUSOE,isle,chestX,.92,chestZ,0,-.9,true);block(chestX,chestZ,1.3,.9);// his own copy, kept here even when the book stands elsewhere too
      // Stevenson's map, and a mark on the western shore.
      const mx=ix+5.5,mz=iz+8.5;C.post(camp,mx,mz-.04,2.15);C.board(camp,mx,1.55,mz+.02,1.32,1.02);shade(mx,mz,.35,.3);const mapBoard=add(new THREE.PlaneGeometry(1.2,.9),std({map:mapTexture(),roughness:.9}),mx,1.55,mz+.072,isle);
      mark(mapBoard,{type:'isle-map',title:'A map pinned to a post',author:'Stevenson’s island, with an X on its western shore. This island has a western shore too.',action:'READ'});block(mx,mz,.4,.4);
      const pit=place('dig',ix-12.5,iz+6.5),dx=pit.x,dz=pit.z,heap=C.kit(dx,.05,dz),tool=C.kit(dx+.9,.55,dz-.3);C.dig(heap,dx,dz);C.spade(tool,dx+.9,dz-.3);const mound=heap.mesh(pit.g),spade=tool.mesh(pit.g);
      const digData={type:'isle-dig',title:'A mark in the sand',author:'Someone has scratched an X here, and left a spade.',action:'DIG'};mark(mound,digData);mark(spade,digData);
      const chest=new THREE.Group();chest.position.set(dx,-1,dz);pit.g.add(chest);const lid=new THREE.Group();lid.position.set(0,.37,-.26);chest.add(lid);
      const trunk=C.kit(),top=C.kit();C.chest(trunk,0,0,0,.8,{lid:top});trunk.mesh(chest);top.mesh(lid);chest.visible=false;
      state.chest={group:chest,lid,mound,x:dx,z:dz};block(pit.wx,pit.wz,1.1,1.1);
      // The footprint.
      const shore=place('print',ix-16,iz+4),fpx=shore.x,fpz=shore.z;if(wide){const [a,b]=ABOUT.print,e=.4,h=(u,v)=>land.heightAt(a+u,b+v);shore.g.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),new THREE.Vector3(h(-e,0)-h(e,0),2*e,h(0,-e)-h(0,e)).normalize())}const print=add(new THREE.PlaneGeometry(.34,.52),own(new THREE.MeshBasicMaterial({map:footprintTexture(),transparent:true,depthWrite:false,color:wide?0x5e5140:0xd2b88a})),fpx,wide?.03:.012,fpz,shore.g);print.rotation.x=-Math.PI/2;print.rotation.z=.4;
      mark(print,{type:'isle-footprint',title:'A footprint',author:'A single bare footprint, and no others near it.',action:'LOOK CLOSER'});
      // The spyglass on the eastern point, and a ship far out.
      const peak=place('glass',ix+16.5,iz-1,Math.PI/2),gx=peak.x,gz=peak.z,legs=wide?C.kit():camp;C.tripod(legs,gx,gz);if(wide)legs.mesh(peak.g);else shade(gx,gz,.5,.45);const glass=C.kit(gx,1.38,gz);C.spyglass(glass,gx,1.38,gz);const glassTube=glass.mesh(peak.g);mark(glassTube,{type:'isle-spyglass',title:'A brass spyglass',author:wide?'Set up where he kept his watch, and trained on the open sea.':'Trained on the eastern horizon.',action:'LOOK THROUGH'});block(peak.wx,peak.wz,.7,.7);
      yield;state.ship=buildShip();
      yield;buildCamp(ix,iz,cx,cz,C,camp,shade);yield;
      // The signal fire, built and waiting.
      const sfx=ix+11,sfz=iz+7.5;const pile=C.kit(sfx,.6,sfz);C.pyre(pile,sfx,sfz);shade(sfx,sfz,1,.95);
      const fireData={type:'isle-fire',title:'A signal fire',author:'Dry wood and palm leaves, stacked ready. A passing ship would see its smoke.',action:'LIGHT THE SIGNAL FIRE'};mark(pile.mesh(isle),fireData);block(sfx,sfz,1.2,1.2);
      state.fire={x:sfx,z:sfz,flames:[],light:null};
      // The boat drawn up on the beach, for rowing home.
      const haul=place('boat',ix+2.6,iz+14.4);buildBoat(haul.g,haul.x,haul.z,{type:'isle-return',title:'The rowing boat',author:'Drawn up on the sand, ready for the row home.',action:'ROW BACK TO THE BOATHOUSE'},Math.PI/2,true);
      yield;const glassware=C.kit();C.bottle(glassware);state.bottle=glassware.mesh(root||isle);state.bottle.position.set(BOAT_START.x-1.8,SEA_Y+.05,lerp(BOAT_START.z,LANDING.z,wide?.2:.52));state.bottle.rotation.z=1.3;
      if(!wide)shade(ix+2.6,iz+14.4,2.3,1.1,.8);if(!wide)ground0.mesh(isle).name='isle-land';camp.mesh(isle).name='isle-camp';C.shade(shades,isle).name='isle-shade';
      C.many(C.frond(),leaves,isle,'isle-fronds');if(!wide){C.many(C.bush(),scrub,isle,'isle-scrub');C.many(C.tuft(),grass,isle,'isle-grass')}
      scene.add(isle);if(!wide)return;
      // The rest of the island, laid a piece at a time round the camp.
      scene.add(wideRoot);yield;land.begin(wideRoot,C);while(!land.built){land.next();yield}
      for(const m of land.marks){interactables.push(m);ours.push(m)}hangChart(C);
    }
    function buildPalms(ix,iz,land,leaves,shade){
      const C=craft();for(const [dx,dz] of [[-17,1],[-14,-8],[-10,9],[14.2,5.4],[15,2],[11,-10],[6,-14],[-6,-15],[-20,-4],[3,11]]){
        const x=ix+dx,z=iz+dz,out=Math.atan2(dz,dx);leaves.push(...C.palm(land,x,z,{height:C.rnd(5.6,7),lean:C.rnd(.5,1.7),dir:out+C.rnd(-.8,.8)}));shade(x,z,.95,.9);block(x,z,.7,.7);
      }
    }
    // ---------- Crusoe's life on the island ----------
    function quoteMark(object,title,key,action='LOOK'){return mark(object,{type:'isle-says',title,author:'',key,action})}
    function buildCamp(ix,iz,cx,cz,C,camp,shade){
      const hide=std({color:0x7d5d3c,roughness:1}),hideDark=std({color:0x5d4329,roughness:1}),skin=std({color:0xc98d64,roughness:.8}),wattle=std({color:0x6a5338,roughness:1}),m=new THREE.Matrix4();
      state.robinson=buildRobinson(ix-1.4,iz+2.2,hide,hideDark,skin);
      // His old dog, lying at his right hand with his head on his paws.
      const dog=new THREE.Group();dog.position.set(ix-2.2,0,iz+2.6);dog.rotation.y=.3;isle.add(dog);const coat=std({color:0x8c7a62,roughness:1}),muzzle=std({color:0x5b4a38,roughness:1});
      const dparts=[box(.3,.24,.68,coat,0,.14,0,dog),box(.2,.18,.24,coat,0,.14,.44,dog),box(.12,.1,.16,muzzle,0,.1,.6,dog),box(.06,.13,.08,muzzle,-.1,.14,.42,dog),box(.06,.13,.08,muzzle,.1,.14,.42,dog),
        box(.08,.06,.3,coat,-.09,.03,.5,dog),box(.08,.06,.3,coat,.09,.03,.5,dog),box(.24,.08,.26,coat,0,.06,-.22,dog)];const tail=box(.05,.05,.34,coat,.1,.06,-.48,dog);tail.rotation.y=.4;dparts.push(tail);
      for(const part of dparts)quoteMark(part,'Crusoe’s dog','dog','PAT THE DOG');state.dog={pat:0};figure('dog',dog,state.dog);block(ix-2.2,iz+2.6,.7,1);
      // The goats in their pen, and the pen's stakes.
      const px=ix-13.5,pz=iz-2.5,pw=3.2,pd=2.6;C.pen(camp,px,pz,pw,pd);shade(px,pz,2.1,1.7,.5);
      block(px,pz,pw+.3,pd+.3);
      const coats=[0xe8e0d0,0x7a5a3c,0xb9a58a];
      coats.forEach((c,i)=>{const g=new THREE.Group(),coat=std({color:c,roughness:1}),horn=std({color:0x3b3127,roughness:.8});g.position.set(px-.8+i*.8,0,pz-.4+(i%2)*.8);isle.add(g);
        const parts=[box(.24,.26,.56,coat,0,.5,0,g)];const head=new THREE.Group();head.position.set(0,.62,.32);g.add(head);parts.push(box(.15,.17,.24,coat,0,0,.08,head));
        for(const side of [-1,1]){const h=add(new THREE.ConeGeometry(.025,.18,5),horn,side*.05,.13,0,head);h.rotation.x=-.5;parts.push(h)}
        for(const [lx,lz] of [[-.08,-.2],[.08,-.2],[-.08,.2],[.08,.2]])parts.push(box(.05,.38,.05,coat,lx,.19,lz,g));
        for(const part of parts)mark(part,{type:'isle-goat',title:'Crusoe’s goats',author:'',action:'LOOK'});
        figure('goat',g,{head,coat:['cream','brown','pied'][i],size:[.86,.92,.74][i]});state.goats.push({group:g,head,x:g.position.x,z:g.position.z,phase:i*2.1})});
      // The barley that came up by the rock.
      const bx=ix+3.6,bz=iz-7.2;const patch=C.kit(bx,.4,bz);C.barley(patch,bx,bz);quoteMark(patch.mesh(isle),'A patch of barley','barley');block(bx,bz,2.6,1.6);
      // The great canoe, hollowed out of a cedar and never launched, with the stump it came from.
      const slip=place('canoe',ix+2,iz-11.2,.42),kx=slip.x,kz=slip.z,sx=wide?4.6:ix+6.6,sz=wide?-.9:iz-11.6,log=C.kit(kx,.6,kz),butt=C.kit(sx,.4,sz);C.canoe(log,kx,kz);C.stump(butt,sx,sz);
      quoteMark(log.mesh(slip.g),'The great canoe','canoe');quoteMark(butt.mesh(slip.g),'The great canoe','canoe');if(wide){const t=slip.g.rotation.y,[a,b]=ABOUT.canoe;for(const d of [-2.4,-1.2,0,1.2,2.4])block(slip.wx+Math.cos(t)*d,slip.wz-Math.sin(t)*d,1.3,1.3);const u=a+Math.cos(t)*sx+Math.sin(t)*sz,v=b-Math.sin(t)*sx+Math.cos(t)*sz;slip.g.children.at(-1).position.y+=land.heightAt(u,v)-land.heightAt(a,b)-.1;block(BIG.x+u,BIG.z+v,1.7,1.7)}else{block(kx,kz,6.2,1.4);block(sx,sz,1.9,1.9);shade(kx,kz,3.5,1.1);shade(sx,sz,1.5,1.4)}
      // Inside the stockade: his two earthen jars in their wicker baskets.
      for(const [x,z,s] of [[cx-2.5,cz+1.4,1],[cx-1.75,cz+1.95,.88]]){const pot=C.kit(x,.4,z);C.jar(pot,x,z,s);quoteMark(pot.mesh(isle),'Two earthen jars','pots');block(x,z,.8,.8);shade(x,z,.6,.55)}
      // On his table: the heap of coins from the wreck, and his journal.
      const tx=cx+1.6,tz=cz-1,gold=std({color:0xd4a640,roughness:.35,metalness:.8});
      for(let k=0;k<9;k++){const coin=cyl(.045,.045,.012,10,gold,tx-.4+Math.random()*.2,.85+k*.008,tz-.1+Math.random()*.2,isle);coin.rotation.x=(Math.random()-.5)*.3;quoteMark(coin,'A heap of money','money')}
      const paper=std({color:0xcbbb95,roughness:.9}),journal=new THREE.Group();journal.position.set(tx+.25,.86,tz);journal.rotation.y=-.2;isle.add(journal);
      for(const side of [-1,1]){const leaf=box(.17,.02,.24,paper,side*.09,0,0,journal);leaf.rotation.z=side*-.08;mark(leaf,{type:'isle-journal',title:'Crusoe’s journal',author:'Kept until the ink ran out.',action:'READ'})}
      mark(box(.36,.012,.25,hideDark,0,-.015,0,journal),{type:'isle-journal',title:'Crusoe’s journal',author:'Kept until the ink ran out.',action:'READ'});
      // Grapes drying on a line, between two posts.
      const rx=ix+5.5,rz=iz-4;C.grapeLine(camp,rx,rz);shade(rx-1.5,rz,.3,.28);shade(rx+1.5,rz,.3,.28);
      const grapes=[];for(let k=0;k<7;k++)for(let row=0;row<4;row++)for(let n=0;n<=3-row;n++)grapes.push([rx-1.2+k*.4+(n-(3-row)/2)*.055,1.74-row*.06-(k%2)*.03,rz+((n+row)%2-.5)*.04]);
      const bunch=new THREE.InstancedMesh(own(new THREE.SphereGeometry(.026,6,4)),std({color:0x49333d,roughness:.8}),grapes.length);grapes.forEach(([x,y,z],i)=>{m.makeTranslation(x,y,z);bunch.setMatrixAt(i,m)});bunch.instanceMatrix.needsUpdate=true;isle.add(bunch);
      quoteMark(bunch,'Raisins of the sun','raisins');for(let k=0;k<7;k++)quoteMark(box(.14,.24,.1,own(new THREE.MeshBasicMaterial({visible:false})),rx-1.2+k*.4,1.65,rz,isle),'Raisins of the sun','raisins');block(rx,rz,3.3,.4);
      // The wreck of his ship on the reef, showing at low water.
      const wreck=new THREE.Group();const rock=place('wreck',ix+34,iz-9,0,true),rx0=rock.x,rz0=rock.z,low0=wide?0:SEA_Y;wreck.position.set(rx0,low0,rz0);wreck.rotation.set(.12,.7,-.32);rock.g.add(wreck);const hulk=C.kit();C.wreck(hulk);hulk.mesh(wreck);
      const reef=C.kit(rx0,low0,rz0);for(const [x,z,r] of [[-3,-2,1.4],[3.4,3,1.2],[-2.6,4,.9],[-4.4,1,.8],[1,6.2,.7]])reef.stone(rx0+x,low0-.1,rz0+z,r,{squash:.6,detail:4,colour:0x57524a,jag:.36});reef.mesh(rock.g);
    }
    // Robinson as he describes himself: a high shapeless goatskin cap with a flap behind, a goatskin jacket and
    // open-kneed breeches, a broad belt with a saw and a hatchet, a beard, and an umbrella of skins.
    function buildRobinson(x,z,hide,hideDark,skin){
      const g=new THREE.Group();g.position.set(x,0,z);isle.add(g);const parts=[];const p=(mesh)=>{parts.push(mesh);return mesh};
      for(const side of [-1,1]){p(box(.12,.08,.24,hideDark,side*.11,.04,.04,g));p(cyl(.055,.06,.42,8,skin,side*.11,.28,0,g));p(cyl(.1,.09,.36,8,hide,side*.11,.66,0,g))}
      p(cyl(.21,.25,.7,12,hide,0,1.12,0,g));p(cyl(.255,.255,.07,12,hideDark,0,.92,0,g));
      p(box(.05,.22,.18,MAT.brass,.27,.86,.02,g));p(box(.04,.3,.1,MAT.darkWood,-.27,.84,.04,g));
      const left=p(cyl(.055,.05,.62,8,hide,-.28,1.15,0,g));left.rotation.z=-.12;p(add(new THREE.SphereGeometry(.05,8,6),skin,-.33,.84,0,g));
      const right=p(cyl(.055,.05,.5,8,hide,.27,1.3,.12,g));right.rotation.x=-.9;p(add(new THREE.SphereGeometry(.05,8,6),skin,.29,1.42,.33,g));
      const head=new THREE.Group();head.position.set(0,1.62,0);g.add(head);
      p(add(new THREE.SphereGeometry(.13,12,10),skin,0,0,0,head));const beard=p(add(new THREE.ConeGeometry(.12,.26,8),std({color:0x5a4632,roughness:1}),0,-.11,.07,head));beard.rotation.x=Math.PI+.25;
      p(add(new THREE.ConeGeometry(.17,.38,8),hide,0,.26,-.01,head));p(box(.26,.22,.04,hide,0,.02,-.13,head));
      const umbrella=new THREE.Group();umbrella.position.set(.29,1.42,.33);umbrella.rotation.x=-.25;g.add(umbrella);
      p(cyl(.015,.015,1.15,6,MAT.darkWood,0,.55,0,umbrella));const canopy=p(add(new THREE.SphereGeometry(.8,14,6,0,Math.PI*2,0,Math.PI/2.4),std({color:0x6e5235,roughness:1,side:THREE.DoubleSide}),0,1,0,umbrella));canopy.scale.y=.55;
      const data={type:'isle-robinson',title:'Robinson Crusoe',author:'Eight-and-twenty years on this island, by his own count.',action:'SPEAK TO ROBINSON'};
      for(const part of parts)mark(part,data);block(x,z,.7,.7);figure('crusoe',g,{head});
      return {group:g,head,x,z,talk:0,yaw:0};
    }
    function isFriday(){return new Date().getDay()===5}
    function speakRobinson(){
      const r=state.robinson;if(!r)return;let line;
      if(state.footprintSeen&&!r.footprint){r.footprint=true;line=ROBINSON_FOOTPRINT}
      else if(isFriday()&&!r.friday){r.friday=true;line=ROBINSON_FRIDAY}
      else line=ROBINSON[state.heard++%ROBINSON.length];
      r.talk=2.2;sound?.(130,.25,'triangle',.05);setTimeout(()=>sound?.(110,.2,'triangle',.04),240);
      showNotice(line.say?`${line.before} “${line.say}”`:line.before,10);
    }
    function journalEntry(date=new Date()){
      const key=`${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`,order=k=>{const [mm,dd]=k.split('-').map(Number);return ((mm+3)%12)*40+dd};
      const today=order(key);let found=JOURNAL[JOURNAL.length-1];for(const entry of JOURNAL)if(order(entry[0])<=today)found=entry;
      return {entry:found,exact:found[0]===key};
    }
    function readJournal(){
      const {entry:[key,year,text],exact}=journalEntry(),[mm,dd]=key.split('-').map(Number);
      const when=`${dd} ${['January','February','March','April','May','June','July','August','September','October','November','December'][mm-1]} ${year}`;
      showNotice(`${exact?`Crusoe’s journal, open at today’s date, ${when}`:`Crusoe’s journal has nothing for today’s date. The last entry before it, ${when}`}: “${text}”`,12);
    }
    // A chart by the landing, with the places found filled in, and in front of everything a reader sees on stepping ashore.
    function hangChart(C){
      const {w:W,h:H,draw:drawn}=land.chart({title:'CRUSOE’S ISLAND',tall:56}),at=place('chart',0,0,-.62),g=at.g;let ctx=null;const draw=c=>{ctx=c;drawn(c)};
      const map=own(canvasTexture(draw,W,H)),w=2.7,h=w*H/W,y=1.62,board=add(own(new THREE.PlaneGeometry(w,h)),std({map,roughness:.95,color:0x8790a0}),0,y,.045,g);
      mark(board,{type:'isle-chart',title:'A chart of the island',author:'As he describes it, with the places you have found.',action:'LOOK'});const k=C.kit();for(const s of [-1,1])k.pole([[s*(w/2+.08),-.4,0],[s*(w/2+.07),y+h/2+.2,0]],.055,{sides:7,colour:0x5b4a37});for(const v of [y-h/2-.05,y+h/2+.05])k.plank(0,v,0,w+.26,.09,.06,{colour:0x65543f});k.plank(0,y,-.005,w+.06,h+.04,.03,{colour:0x3b2f22});k.mesh(g).name='isle-chart-board';for(const d of [-1,0,1])block(at.wx+d*.95*Math.cos(.62),at.wz+d*.95*Math.sin(.62),.7,.7);
      chart={seen:land.found.length,again(){if(!ctx||this.seen===land.found.length)return;this.seen=land.found.length;draw(ctx);map.needsUpdate=true}}}
    function readChart(){const n=land.found.length,left=land.names.length-n,text=`The library drew this from his own words, much smaller than he makes it: he walked the better part of a day from one side to the other. His directions do not always agree with one another (he goes up the valley of a creek on the north side of the island, “still due north”), so where he is of two minds the chart has had to choose. ${left?`You have found ${n} of its ${land.names.length} places. The signposts lead to the rest.`:'You have found every place on it.'}`;if(openCard)openCard({kicker:'ROBINSON CRUSOE’S ISLAND',title:'A chart of the island',text,id:CRUSOE,passage:'keeping still due north, with a ridge of hills on the south and north side of me'});else showNotice(text,14)}
    // On hands and knees, through to the chamber he found beyond.
    function creepIn(){
      if(transition||travel)return;if(!hollow){hollow=window.createCrusoeGrotto({THREE,own,C:craft(),at:{x:HOLLOW.x,y:0,z:HOLLOW.z},low});scene.add(hollow.group);mark(hollow.way,{type:'isle-way-out',title:'The way out',author:'Low, and longer than it looked from the other side.',action:'CREEP OUT'});const b=hollow.place,m=placeBook(DAMPIER,hollow.group,b.x,b.y,b.z,.12,-.32);if(m){m.material.emissive?.setHex?.(0xffffff);if(m.material.map){m.material.emissiveMap=m.material.map}m.material.emissiveIntensity=.42}}
      playSample?.('pageTurn',.2,.5);beginTransition(()=>{move(HOLLOW.x+hollow.start.x,HOLLOW.z+hollow.start.z,0)},'You go in on hands and knees, ten yards or more, with a candle in each hand. Then the roof lifts. Someone has left a book on the chest.');
    }
    function creepOut(){beginTransition(()=>{const [x,z]=land.data.info.spots.grotto;move(BIG.x+x,BIG.z+z,2.2)},'Daylight, and the smell of leaves.')}
    function buildShip(){
      const g=new THREE.Group();if(wide){g.position.set(BIG.x+WIDE_SHIP.x,.3,BIG.z+WIDE_SHIP.z);g.scale.setScalar(1.9);wideRoot.add(g)}else{g.position.set(SHIP.x,SEA_Y+.4,SHIP.z);isle.add(g)}const k=craft().kit();craft().ship(k);k.mesh(g);
      return g;
    }

    // ---------- where the reader can walk ----------
    const inRect=(r,x,z)=>x>r.x0&&x<r.x1&&z>r.z0&&z<r.z1;
    const inEllipse=(x,z,rx,rz)=>((x-ISLE.x)/rx)**2+((z-ISLE.z)/rz)**2<1;
    function zoneAt(x,z){if(travel)return 'boathouse';if(inHollow(x,z))return 'crusoe-grotto';if(onBig(x,z))return 'crusoe-island';if(inRect(HOUSE,x,z)||inRect(JETTY,x,z))return 'boathouse';if(!wide&&inEllipse(x,z,SAND.rx,SAND.rz))return 'crusoe-island';return null}
    function contains(x,z){return inRect(HOUSE,x,z)||inRect(JETTY,x,z)||(wide?onBig(x,z)||inHollow(x,z):inEllipse(x,z,SAND.rx,SAND.rz))}
    function floorAt(x,z){return !contains(x,z)?null:onBig(x,z)?Math.max(.05,land.floorAt(x-BIG.x,z-BIG.z)):0}
    function allowed(x,z){
      const r=player.radius||.42;
      if(inHollow(x,z)){const a=x-HOLLOW.x,b=z-HOLLOW.z;return Math.hypot(a,b)<hollow.radius-r&&!hollow.blocks.some(([u,v,q])=>Math.hypot(a-u,b-v)<q+r)}
      if(onBig(x,z)){if(!land.open(x-BIG.x,z-BIG.z,r))return false}
      else if(!wide&&inEllipse(x,z,SAND.rx,SAND.rz)){if(!isle||!inEllipse(x,z,ISLE.rx-r,ISLE.rz-r))return false}
      else{const house={x0:HOUSE.x0+.4,x1:HOUSE.x1-.4,z0:HOUSE.z0,z1:HOUSE.z1-.4},fits=(px,pz)=>inRect(house,px,pz)||inRect(JETTY,px,pz);for(const [dx,dz] of [[r,0],[-r,0],[0,r],[0,-r],[r*.7,r*.7],[-r*.7,r*.7],[r*.7,-r*.7],[-r*.7,-r*.7]])if(!fits(x+dx,z+dz))return false}
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ);
    }
    const onSand=(x,z)=>wide?onBig(x,z):!!isle&&inEllipse(x,z,SAND.rx,SAND.rz);
    // How far the camera looks: from end to end of the big island, and no further than the walls of the chamber.
    const sight=(x,z)=>inHollow(x,z)?30:nearBig(x)?2300:0;

    // ---------- the sunrise ----------
    // Reuses the library's own moonlight and sky light: coloured and turned toward the rising sun while the
    // reader is out here, and put back exactly as they were on the way home. No new lights, no new shaders.
    const NIGHT={background:new THREE.Color(0x070a14),fog:new THREE.Color(0x0e1520),sky:new THREE.Color(0x35292c),sea:new THREE.Color(0x2c434d)},DAWN={background:new THREE.Color(0x6d86b8),fog:new THREE.Color(0xf0c49c),sky:new THREE.Color(0xffffff),sun:new THREE.Color(0xffc27d),skyLight:new THREE.Color(0xffe0bd),ground:new THREE.Color(0xd8b27c)};
    const tmp=new THREE.Color(),sunPosition=new THREE.Vector3(0,22,-100);
    function applyAtmosphere(d){
      if(!applied){saved={background:scene.background.clone(),fogDensity:scene.fog.density,moonColor:moon.color.clone(),moonPosition:moon.position.clone(),skyColor:ambient.color.clone(),groundColor:ambient.groundColor?.clone()}}
      applied=true;
      scene.background.copy(NIGHT.background).lerp(DAWN.background,d);scene.fog.color.copy(NIGHT.fog).lerp(DAWN.fog,d);scene.fog.density=lerp(.012,.0045,d);
      if(state.night){const o=clamp(1-d*1.5,0,1);state.night.material.opacity=o*o*(3-2*o);state.night.visible=o>0}state.sky?.material.color.copy(NIGHT.sky).lerp(DAWN.sky,d);state.seaMat?.color.copy(NIGHT.sea).lerp(DAWN.sky,d);
      moon.color.copy(saved.moonColor).lerp(DAWN.sun,d);moon.intensity=lerp(1.1,2.5,d);moon.position.copy(saved.moonPosition).lerp(sunPosition,d);
      ambient.color.copy(saved.skyColor).lerp(DAWN.skyLight,d);if(ambient.groundColor)ambient.groundColor.copy(saved.groundColor).lerp(DAWN.ground,d);ambient.intensity=lerp(1.3,1.75,d);
      renderer.toneMappingExposure=lerp(1.85,1.4,d);
    }
    // On the big island the ground, sea and sky carry their own light; the library's moon stands where their sun does, for the camp.
    function applyMorning(t,dt,d){
      applyAtmosphere(0);const s=land.data.info.sun;ambient.color.copy(saved.skyColor);if(ambient.groundColor)ambient.groundColor.copy(saved.groundColor);
      moon.color.setHex(0xffdcb8);moon.intensity=1.7;moon.position.set(s[0]*26,15,s[1]*26);land.tick(t,dt,{scene,ambient});renderer.toneMappingExposure=1.95*lerp(.34,1,d);
      isle.visible=Math.hypot(player.pos.x-BIG.x,player.pos.z-BIG.z)<CAMP_FAR||travel;chart?.again()}
    function restoreAtmosphere(){if(!applied||!saved)return;scene.background.copy(saved.background);scene.fog.color.copy(saved.background);scene.fog.density=saved.fogDensity;moon.color.copy(saved.moonColor);moon.position.copy(saved.moonPosition);ambient.color.copy(saved.skyColor);if(ambient.groundColor)ambient.groundColor.copy(saved.groundColor);applied=false}

    // ---------- journeys ----------
    function boatAt(p){return {x:BOAT_START.x,z:lerp(BOAT_START.z,LANDING.z+1.4,p)}}
    function startCrossing(){
      if(travel||transition)return;if(!land||isle&&!wide)finishIsland();
      travel={t:0,duration:isReducedMotion()?14:36,stroke:0,held:0,far:false};state.bottleSeen=false;
      showNotice('You untie the boat and push off. The oars dip, and the boathouse lamps grow small behind you.',6);analytics?.track('Journey Taken',{journey:'crusoe-island'});
    }
    function finishCrossing(){
      travel=null;state.boat.position.set(BOAT_START.x,SEA_Y+.15,BOAT_START.z);landed=true;dawn=1;
      try{if(!firstLanding())storage?.setItem('athenaeum-island-first',String(Date.now()))}catch(e){}
      refreshCalendar();if(wide){move(BIG.x+ASHORE.x,BIG.z+ASHORE.z,0);showNotice('Sunrise. The boat grounds on the sand of a large island. His cross and a chart stand ahead on the right, a signpost on the left, and the way goes up between them to his castle under the hill.',10);return}
      move(LANDING.x,LANDING.z-.4,0);
      showNotice('Sunrise. The boat grounds on a small island. Somewhere nearby, someone has been counting the days.',7);
    }
    // Straight ashore, without the row: for looking it over by eye (?debug).
    async function ashore(){activate();if(land)await land.load();finishIsland();finishCrossing()}
    function refreshCalendar(){if(!state.calendar)return;const material=state.calendar.face.material,old=material.map;material.map=calendarTexture();material.needsUpdate=true;if(old){old.dispose();owned.splice(owned.indexOf(old),1)}}
    function beginTransition(action,message){if(transition)return;transition={t:0,action,message,done:false}}
    function goHome(){beginTransition(()=>{landed=false;dawn=0;move(HALL_SPOT.x,HALL_SPOT.z,HALL_SPOT.yaw)},'The Grand Hall again, lamplit and dry. Your boots still have sand on them.')}

    // ---------- interaction ----------
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string')return false;if(wide&&data.type.startsWith('crusoe-'))return transition||travel?true:land.interact(object);if(!data.type.startsWith('isle-'))return false;
      if(transition||travel)return true;
      switch(data.type){
        case 'isle-door':through(data,enter);return true;
        case 'isle-exit':through(data,()=>{move(HALL_SPOT.x,HALL_SPOT.z,HALL_SPOT.yaw);playSample?.('doorOpen',.8,1);showNotice('The Grand Hall again. Behind you, faintly, the sea.',4)});return true;
        case 'isle-boat':startCrossing();return true;
        case 'isle-return':beginTransition(()=>{landed=false;dawn=0;move(-420,321.5,Math.PI)},'Back at the boathouse. Behind you, the sea is dark again.');return true;
        case 'isle-calendar':{const days=daysAshore();showNotice(`${QUOTES.calendar} You first came ashore ${days?`${days} day${days===1?'':'s'} ago`:'today'}.`,9);return true}
        case 'isle-poll':state.pollTalk=1.6;sound?.(1500,.16,'sawtooth',.045);setTimeout(()=>sound?.(1900,.12,'square',.03),160);showNotice(QUOTES.poll,6);return true;
        case 'isle-footprint':state.footprintSeen=true;showNotice(QUOTES.footprint,10);analytics?.track('Secret Found',{secret:'crusoe-footprint'});return true;
        case 'isle-map':showNotice(data.author,6);return true;
        case 'isle-card':showNotice(`${data.title}. ${data.author}`,7);return true;
        case 'isle-dig':dig();return true;
        case 'isle-spyglass':lookThroughSpyglass();return true;
        case 'isle-chart':readChart();return true;
        case 'isle-way-out':creepOut();return true;
        case 'isle-fire':lightFire();return true;
        case 'isle-robinson':speakRobinson();return true;
        case 'isle-journal':readJournal();return true;
        case 'isle-goat':sound?.(420,.35,'sawtooth',.04);setTimeout(()=>sound?.(380,.3,'sawtooth',.035),180);showNotice(SAYS.goats,8);return true;
        case 'isle-says':if(data.key==='dog'&&state.dog)state.dog.pat=4;if(data.key==='dog')sound?.(90,.3,'triangle',.03);showNotice(SAYS[data.key],9);return true;
      }
      return false;
    }
    function enter(){activate();if(!isle)buildIsland();landed=false;dawn=0;move(-420,333.4,0);playSample?.('doorOpen',.8,.95);showNotice('The boathouse. Beyond the jetty the sea is dark and very still, and a boat is waiting.',6);analytics?.track('Room Explored',{room:'boathouse'})}
    function dig(){
      if(state.dug){showNotice(state.chestOpen?QUOTES.chest:'Nothing more down there.',6);return}
      state.dug=true;for(let k=0;k<4;k++)setTimeout(()=>noise?.(.25,.12,520),k*380);
      const chest=state.chest;chest.group.visible=true;chest.mound.visible=false;chest.rise=0;
      setTimeout(()=>{state.chestOpen=1;if(state.chest===chest)placeBook(TREASURE,chest.group,0,.62,.02,0,-1.1);showNotice(QUOTES.chest,8);analytics?.track('Secret Found',{secret:'treasure-chest'})},1900);
    }
    function lookThroughSpyglass(){
      const dx=state.ship.position.x-player.pos.x,dz=state.ship.position.z-player.pos.z;player.yaw=Math.atan2(-dx,-dz);player.pitch=wide?Math.atan2(6-player.pos.y-1.7,Math.hypot(dx,dz)):.01;
      spy={t:0,x:player.pos.x,z:player.pos.z};showNotice('Through the glass: a ship under full sail, far out on the gold water, heading somewhere else.',6);
    }
    function lightFire(){
      const fire=state.fire;if(fire.light){showNotice('The fire is burning. Someone out there will have seen it by now.',4);return}
      craft().flame(isle,fire.x,.2,fire.z,1.5,2.3,4).forEach((mesh,i)=>flames.push({mesh,phase:i*1.7}));craft().smoke(isle,fire.x,1.5,fire.z,3.4,13);
      fire.light=lamp(isle,0xff8a3a,6,14,fire.x,1.4,fire.z);for(let k=0;k<5;k++)setTimeout(()=>noise?.(.35,.07,900),k*260);
      showNotice('The dry leaves catch at once, and a column of smoke climbs into the morning.',5);
      setTimeout(()=>{if(isle&&zoneAt(player.pos.x,player.pos.z)==='crusoe-island')goHome()},isReducedMotion()?3500:7000);
    }

    // ---------- lifecycle ----------
    function activate(){land?.load();if(!root)buildWorld();lastNeeded=time}
    function unload(){
      restoreAtmosphere();land?.end();for(const group of [root,isle,wideRoot,hollow?.group]){if(!group)continue;group.removeFromParent();group.traverse(o=>{o.geometry?.dispose?.()})}
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;made=madeBig=null;blockers.length=0;flames.length=0;seen.length=0;books.length=0;
      root=isle=wideRoot=hollow=chart=null;wide=false;making=raising=null;Object.assign(state,{dog:null,robinson:null,goats:[],footprintSeen:false,heard:0,chest:null,chestOpen:0,dug:false,fire:null,poll:null,sea:null,seaMat:null,sky:null,night:null,boat:null,bottle:null,ship:null,calendar:null});landed=false;dawn=0;
    }
    function reset(){travel=null;transition=null;spy=null;if(camera.userData)camera.userData.zoom=0;fade?.(0);restoreAtmosphere()}
    function update(t,dt){
      time=t;const reduced=isReducedMotion();
      let where=zoneAt(player.pos.x,player.pos.z);const nearDoor=Math.hypot(player.pos.x-DOOR.x,player.pos.z-DOOR.z)<PRELOAD;
      if(where||nearDoor||travel||transition)activate();
      if(raising){if(where||travel||transition)while(raising)nextTimber();else nextTimber()}
      if(where==='boathouse'&&!isle&&!making)buildIsland();if(making){if(where==='crusoe-island'||transition)finishIsland();else nextPiece()}
      if(root&&!where&&!travel&&!transition&&!nearDoor&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      if(transition){
        transition.t+=dt;const out=reduced?.15:.6;fade?.(transition.t<out?transition.t/out:clamp(1-(transition.t-out-.15)/out,0,1));
        if(!transition.done&&transition.t>=out){transition.done=true;transition.action();where=zoneAt(player.pos.x,player.pos.z);if(transition.message)showNotice(transition.message,6)}
        if(transition.t>=out*2+.15){transition=null;fade?.(0)}
      }
      if(travel){
        if(land&&(!isle||wide)&&(travel.t+dt)/travel.duration>=HALFWAY&&!travel.far&&(!isle||making)){/* still far out, and the island not yet there to be come to */if(!settled()&&(travel.held+=dt)<12)dt=0;else finishIsland()}
        travel.t+=dt;const p=clamp(travel.t/travel.duration,0,1),far=wide&&p>=HALFWAY,q=clamp((p-HALFWAY)/(1-HALFWAY),0,1),e=smooth(p),at=far?{x:BIG.x+OFFING.x,z:BIG.z+lerp(OFFING.z,ASHORE.z+5.6,q*(2-q))}:boatAt(e),level=far?0:SEA_Y,bob=reduced?0:Math.sin(t*1.7)*.06;
        dawn=wide?far?smooth(clamp(q*1.15,0,1)):p*.35:smooth(clamp((p-.1)/.75,0,1));if(wide){fade?.(clamp(1-Math.abs(p-HALFWAY)/.045,0,1));if(far&&!travel.far){travel.far=true;showNotice('A grey light grows behind the left-hand hills. That is land ahead, and a great deal of it.',7)}}state.boat.position.set(at.x,level+.1+bob,at.z);state.boat.rotation.x=reduced?0:Math.sin(t*1.3)*.03;
        player.pos.set(at.x,0,at.z);camera.position.set(at.x,level+1.85+bob,at.z+.4);camera.rotation.set(reduced?0:.02+Math.sin(t*.9)*.01,reduced?0:Math.sin(t*.4)*.05,0,'YXZ');
        travel.stroke-=dt;if(travel.stroke<=0){travel.stroke=2.4;sound?.(95,.35,'triangle',.05);setTimeout(()=>noise?.(.45,.06,650),220)}
        if(!state.bottleSeen&&state.bottle&&Math.abs(at.z-state.bottle.position.z)<4){state.bottleSeen=true;showNotice(QUOTES.bottle,9)}
        if(p>=1){if(wide)fade?.(0);finishCrossing();where=zoneAt(player.pos.x,player.pos.z)}
      }
      else if(where==='crusoe-island'||where==='crusoe-grotto')dawn=1;else if(where==='boathouse'&&!transition)dawn=0;
      const out=nearBig(player.pos.x),within=inHollow(player.pos.x,player.pos.z);if(wide){wideRoot.visible=out&&!within;if(!out||within)isle.visible=false;state.sky.visible=!out;if(hollow){hollow.group.visible=within;if(within)hollow.tick(t,reduced)}}
      if(wide&&out&&land.built){applyMorning(t,dt,travel?dawn:1);if(within){scene.background.setHex(0x020202);renderer.toneMappingExposure=1.9}}
      else if(where||travel||(transition&&!transition.done))applyAtmosphere(dawn);else restoreAtmosphere();
      if(!root)return;
      state.sky.position.set(camera.position.x,38,camera.position.z);
      state.sea.normal.offset.set(t*.012,t*.008);
      if(!travel)state.boat.position.y=SEA_Y+.1+(reduced?0:Math.sin(t*1.4)*.04);
      if(state.bottle)state.bottle.position.y=SEA_Y+.05+(reduced?0:Math.sin(t*2.1)*.04);
      for(const f of flames)f.mesh.scale.set(1,reduced?1:1+Math.sin(t*9+f.phase)*.12+Math.sin(t*15.3+f.phase)*.06,1);
      if(state.ship&&wide){state.ship.position.x=BIG.x+WIDE_SHIP.x+Math.sin(t*.02)*60;state.ship.rotation.y=Math.cos(t*.02)>0?-Math.PI/2:Math.PI/2}else if(state.ship){state.ship.position.z=SHIP.z+Math.sin(t*.02)*30;state.ship.rotation.y=Math.cos(t*.02)>0?Math.PI:0}// her bow is at -z
      if(state.robinson){
        const r=state.robinson,dx=player.pos.x-r.x,dz=player.pos.z-r.z,near=Math.hypot(dx,dz)<7,want=near?Math.atan2(dx,dz):1.9;
        let turn=want-r.yaw;turn=Math.atan2(Math.sin(turn),Math.cos(turn));r.yaw+=reduced?turn:turn*Math.min(1,dt*2.5);r.group.rotation.y=r.yaw;
        r.talk=Math.max(0,r.talk-dt);r.head.rotation.x=r.talk>0&&!reduced?Math.sin(t*7)*.08:0;if(!reduced)r.group.scale.y=1+Math.sin(t*1.6)*.006;
      }
      if(!reduced)for(const goat of state.goats){const a=t*.15+goat.phase;goat.group.position.x=goat.x+Math.sin(a)*.35;goat.group.position.z=goat.z+Math.sin(a*1.3)*.2;goat.group.rotation.y=Math.atan2(Math.cos(a)*.35,Math.cos(a*1.3)*.26);goat.head.rotation.x=.35+Math.sin(t*1.1+goat.phase)*.3}
      if(state.poll){state.pollTalk=Math.max(0,state.pollTalk-dt);state.poll.head.rotation.x=state.pollTalk>0?Math.sin(t*14)*.25:0}
      for(const f of seen)f.tick(t,dt);
      if(state.chest?.group.visible){const c=state.chest.group;c.position.y=Math.min(.02,c.position.y+dt*.55);if(state.chestOpen)state.chest.lid.rotation.x=Math.max(-1.9,state.chest.lid.rotation.x-dt*1.6)}
      if(spy){spy.t+=dt;const moved=Math.hypot(player.pos.x-spy.x,player.pos.z-spy.z)>.6;camera.userData.zoom=spy.t<5.5&&!moved?46:0;if(spy.t>6||moved){spy=null;camera.userData.zoom=0}}
    }
    buildDoor();
    return {contains,floorAt,allowed,sight,land,big:BIG,lift:LIFT,about:ABOUT,get wide(){return wide},get hollow(){return hollow},creepIn,ashore,interact,update,reset,zoneAt,onSand,door:DOOR,enter,
      get travelling(){return !!travel||!!transition},get built(){return !!root},get islandBuilt(){return !!isle&&!making},get dawn(){return dawn},get landed(){return landed},get rowed(){return travel&&travel.t/travel.duration},hurry(p){if(travel)travel.t=Math.max(travel.t,Math.min(travel.far||p<HALFWAY?p:HALFWAY-.01,p)*travel.duration)},
      get books(){return books.slice()},startCrossing,unload};
  };
})();
