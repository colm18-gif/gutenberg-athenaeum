// The Picture Palace: a cinema of about 1925 for the films of the silent years, which are public domain and on Wikimedia
// Commons. Its door is the Long Corridor's west wall, sixth bay (long-corridor.js hands over `cinemaDoor`; the bay was the
// main corridor's last works site), under a canopy of bulbs (drawn: they chase, and give no light) with NOW SHOWING, and a
// poster either side. The room stands far out (x 4200, z 300), is built when the reader comes near the door or goes in,
// and is freed 25 s after they leave. `?room=cinema` (`picture-palace`, `films`, `movies`, `silent-films`).
//
// Inside: red flock between gilt pilasters, a stage with a proscenium and velvet curtains drawn back, the screen, a gilt
// box on each side wall, eight rows of seven red plush seats either side of the middle aisle (each row one InstancedMesh and one
// of the library's seats), a pianola in the pit, the projection box at the back with its beam (an additive pyramid with
// dust in it, no light), a box office by the door, a programme board, posters, and two shelves of books: the books the
// films were made from (`OWN`) and books about the pictures (`cinema-books`). Two lights: the house lamp and the screen's
// spill, which flickers while a film runs.
//
// The films (`FILMS`) are streamed from upload.wikimedia.org as the reader watches (Commons's 480p WebM transcode, with its
// 360p QuickTime copy for browsers without WebM), muted: they are silent, and the pianola plays the library's own music to
// the mood of each, made up as it goes on game.js's `pianoTone`. The video becomes a texture only while the reader is in the
// room, and is let go when the room is freed. A browser that cannot play a film gets a card on the screen saying so. Shorts
// follow one another round the programme; a feature plays to its end. The programme board chooses a film; the screen and
// the projector stop and start it. Each poster's card opens the book its film came from.
//
// The secret is in the projection box: a film can on the rack marked LOST. Threaded, the screen shows what is known of
// London After Midnight (1927), of which no print survives, and Vachel Lindsay's The Art of the Moving Picture
// (`cinema-lost`) is left on the rewind bench, found for good (`athenaeum-cinema-lost`; `?lostfilm`). Cards say only what is
// well attested.
(function(){
  const COMMONS='https://upload.wikimedia.org/wikipedia/commons/';
  // Each film: its Commons file (`hash` is the file's MD5 folder), its length in seconds, the book it came from (if the
  // library has it) and the pianola's mood. `original` films are already small, and Commons serves them as they are.
  const FILMS=[
    {key:'train',title:'The Arrival of a Train',year:'1895',maker:'Auguste and Louis Lumière',hash:'1/1a',file:'Arrival of a Train at La Ciotat (The Lumière Brothers, 1895).webm',secs:49,original:true,mood:'bright',
      card:'A train comes into the station at La Ciotat, filmed by the Lumière brothers, whose Cinématographe showed films to a paying audience in Paris in December 1895. The story that the first audiences ran from the train is probably a legend.'},
    {key:'cinderella',title:'Cinderella',year:'1899',maker:'Georges Méliès',hash:'4/45',file:'Cendrillon (1899).webm',secs:334,book:29021,mood:'tender',
      card:'Méliès’s Cendrillon: the fairy godmother, the pumpkin coach, the ball, the clock striking midnight and the slipper, in a run of tableaux on painted sets. It was among the most ambitious films he had yet made.'},
    {key:'scrooge',short:'Scrooge',title:'Scrooge, or Marley’s Ghost',year:'1901',maker:'Walter R. Booth, for R. W. Paul',hash:'3/34',file:'Scrooge or Marley\'s Ghost (1901) - yt.webm',secs:300,book:46,mood:'eerie',
      card:'The oldest surviving film of A Christmas Carol, made in London by Walter R. Booth for the pioneer R. W. Paul. Marley’s face appears in the knocker, as it does in the book.'},
    {key:'moon',title:'A Trip to the Moon',year:'1902',maker:'Georges Méliès',hash:'6/6d',file:'Le Voyage dans la Lune (1902).webm',secs:766,book:83,mood:'bright',
      card:'Georges Méliès’s Le Voyage dans la Lune: astronomers are fired from a great gun into the eye of the Man in the Moon. It takes its idea loosely from Verne’s From the Earth to the Moon and Wells’s The First Men in the Moon.'},
    {key:'gulliver',title:'Gulliver’s Travels',year:'1902',maker:'Georges Méliès',hash:'2/2d',file:'Le Voyage de Gulliver (1902).webm',secs:256,book:829,mood:'bright',
      card:'Méliès’s Le Voyage de Gulliver à Lilliput et chez les géants: Gulliver among the little people, and then among the giants, in a few minutes of trick photography.'},
    {key:'crusoe',short:'Robinson Crusoe',title:'The Adventures of Robinson Crusoe',year:'1902',maker:'Georges Méliès',hash:'7/7e',file:'Les Aventures de Robinson Crusoe (1902).webm',secs:679,book:521,mood:'tender',
      card:'Méliès’s Robinson Crusoe: the wreck, the island, Friday and the rescue, played out on painted sets in his glass studio at Montreuil.'},
    {key:'alice',title:'Alice in Wonderland',year:'1903',maker:'Cecil Hepworth and Percy Stow',hash:'1/18',file:'Alice In Wonderland (1903) - Public Domain Silent Fantasy.webm',secs:501,book:11,original:true,mood:'bright',
      card:'The first film of Alice, made in England by Cecil Hepworth and Percy Stow, with scenes set up after Tenniel’s pictures. Much of the only surviving copy is worn.'},
    {key:'robbery',short:'The Great Train Robbery',title:'The Great Train Robbery',year:'1903',maker:'Edwin S. Porter, for the Edison company',hash:'d/d7',file:'The Great Train Robbery (1903).webm',secs:808,mood:'bright',
      card:'Edwin S. Porter’s western, filmed in New Jersey for the Edison company: a hold-up, a chase on horseback and a shoot-out. In its last shot a bandit fires straight at the audience; exhibitors could show it at the start or the end.'},
    {key:'fairies',title:'The Kingdom of the Fairies',year:'1903',maker:'Georges Méliès',hash:'1/1d',file:'Le Royaume des fées (1903).webm',secs:993,mood:'tender',
      card:'Méliès’s Le Royaume des fées: a prince goes after a princess carried off by a witch, by land and under the sea. Some copies were coloured by hand, frame by frame.'},
    {key:'faces',short:'Funny Faces',title:'Humorous Phases of Funny Faces',year:'1906',maker:'J. Stuart Blackton, for Vitagraph',hash:'2/2c',file:'Humorous Phases of Funny Faces HD.webm',secs:180,noMov:true,mood:'bright',
      card:'J. Stuart Blackton drew faces in chalk on a blackboard and filmed them a frame at a time, so that they roll their eyes and blow smoke. It is one of the first animated films.'},
    {key:'oz',short:'The Wizard of Oz',title:'The Wonderful Wizard of Oz',year:'1910',maker:'the Selig Polyscope Company',hash:'f/f4',file:'The Wonderful Wizard of Oz (1910).ogv',secs:794,book:55,original:true,mood:'bright',
      card:'The Selig company’s one-reel Oz, made from the stage musical of 1902 as much as from Baum’s book: Dorothy goes to Oz with Toto and Imogene the cow, and meets the Scarecrow, the Tin Woodman and the Cowardly Lion.'},
    {key:'carol',title:'A Christmas Carol',year:'1910',maker:'the Edison company',hash:'3/35',file:'A Christmas Carol (1910).webm',secs:780,book:46,mood:'tender',
      card:'Edison’s company filmed the Carol in a single reel in 1910: Scrooge, the three spirits and Christmas morning in about thirteen minutes.'},
    {key:'frankenstein',title:'Frankenstein',year:'1910',maker:'J. Searle Dawley, for the Edison company',hash:'9/9d',file:'Frankenstein - Edison Mfg. Co., 1910.webm',secs:730,book:84,mood:'eerie',
      card:'The first film of Frankenstein, made at the Edison studio with Charles Ogle as the creature, who is made in a cauldron. For decades it was thought lost, until a collector’s print came to light in the 1970s.'},
    {key:'inferno',title:'L’Inferno',year:'1911',maker:'Francesco Bertolini, Adolfo Padovan and Giuseppe de Liguoro',hash:'a/a1',file:'L\'Inferno (1911).webm',secs:3908,book:8800,noMov:true,mood:'eerie',
      card:'Milano Films’ Inferno, with Dante and Virgil going down through the circles of Hell in scenes staged after Gustave Doré’s engravings. It is usually counted the first full-length Italian feature film.'},
    {key:'gertie',title:'Gertie the Dinosaur',year:'1914',maker:'Winsor McCay',hash:'3/3b',file:'Gertie the Dinosaur.ogv',secs:831,mood:'bright',
      card:'Winsor McCay drew Gertie by hand, thousands of drawings, and took her on the vaudeville stage, where he talked to her and she seemed to answer. She is one of the first cartoon characters with a personality of her own.'},
    {key:'leagues',short:'20,000 Leagues',title:'20,000 Leagues Under the Sea',year:'1916',maker:'Stuart Paton, for Universal',hash:'e/e0',file:'20,000 Leagues Under the Sea (1916).webm',secs:5153,book:164,mood:'tender',
      card:'Universal’s Twenty Thousand Leagues, which also borrows from The Mysterious Island. Its scenes under the sea were filmed in the Bahamas by the Williamson brothers, through a tube and chamber of their own.'},
    {key:'snowwhite',title:'Snow White',year:'1916',maker:'J. Searle Dawley, for Famous Players',hash:'9/9a',file:'Snow White (1916).webm',secs:3777,book:2591,mood:'tender',
      card:'Marguerite Clark as Snow White, for the director J. Searle Dawley, from a stage play of the tale. Walt Disney saw it as a boy in Kansas City, and said later that it gave him the idea for his own Snow White.'},
    {key:'kidnapped',title:'Kidnapped',year:'1917',maker:'Alan Crosland, for the Edison company',hash:'d/dd',file:'Kidnapped (1917).webm',secs:3729,book:421,noMov:true,mood:'tender',
      card:'One of the last films of the Edison studio: Stevenson’s David Balfour cheated by his uncle, carried off to sea, and taken across the Highlands by Alan Breck.'},
    {key:'caligari',short:'Dr. Caligari',title:'The Cabinet of Dr. Caligari',year:'1920',maker:'Robert Wiene',hash:'8/88',file:'The Cabinet of Dr. Caligari (1920).webm',secs:4527,mood:'eerie',
      card:'Robert Wiene’s Das Cabinet des Dr. Caligari: a showman, a sleepwalker and a string of murders, in a town painted all slants and shadows on canvas. It is the best known of the German expressionist films.'},
    {key:'jekyll',title:'Dr. Jekyll and Mr. Hyde',year:'1920',maker:'John S. Robertson',hash:'8/88',file:'Dr. Jekyll and Mr. Hyde (1920) by John S. Robertson.webm',secs:4774,book:43,mood:'eerie',
      card:'John Barrymore as Jekyll and Hyde, for the director John S. Robertson. He made the first change from one to the other by contorting his face, before any make-up was used.'},
    {key:'mohicans',short:'The Last of the Mohicans',title:'The Last of the Mohicans',year:'1920',maker:'Maurice Tourneur and Clarence Brown',hash:'0/0f',file:'The Last of the Mohicans (1920).webm',secs:4266,book:940,original:true,mood:'tender',
      card:'Cooper’s novel filmed by Maurice Tourneur and Clarence Brown, with Wallace Beery as Magua, among mountains and forests in California. It was added to the United States National Film Registry in 1995.'},
    {key:'hunchback',short:'The Hunchback',title:'The Hunchback of Notre Dame',year:'1923',maker:'Wallace Worsley, for Universal',hash:'6/6b',file:'The Hunchback of Notre Dame (1923).webm',secs:6541,book:2610,mood:'eerie',
      card:'Lon Chaney as Quasimodo, under a hump and make-up he devised himself, before a great set of the cathedral’s front built at Universal City.'},
    {key:'peter',title:'Peter Pan',year:'1924',maker:'Herbert Brenon',hash:'4/47',file:'Peter Pan (1924).webm',secs:6075,book:16,mood:'bright',
      card:'The first film of Peter Pan, with Betty Bronson as Peter, a part Barrie himself approved her for. Anna May Wong is Tiger Lily.'},
    {key:'sherlockjr',title:'Sherlock Jr.',year:'1924',maker:'Buster Keaton',hash:'9/95',file:'Sherlock Jr. (1924).webm',secs:2646,mood:'bright',
      card:'Buster Keaton as a cinema projectionist who would rather be a detective. He falls asleep at his projector, walks down the aisle and into the film on the screen, where the scenes keep changing round him.'},
    {key:'lostworld',title:'The Lost World',year:'1925',maker:'Harry O. Hoyt',hash:'0/0d',file:'The Lost World (1925) (640x480).webm',secs:4085,book:139,mood:'bright',
      card:'Conan Doyle’s plateau and its dinosaurs, which Willis O’Brien made move a frame at a time in stop motion; a brontosaurus ends up loose in London.'},
    {key:'usher',short:'The House of Usher',title:'The Fall of the House of Usher',year:'1928',maker:'James Sibley Watson and Melville Webber',hash:'1/19',file:'The Fall of the House of Usher (1928).webm',secs:792,book:2148,mood:'eerie',
      card:'An amateur film made in Rochester, New York, by James Sibley Watson and Melville Webber, who told Poe’s tale with prisms, mirrors and sets of slanted shapes, and almost no words on the screen.'},
    {key:'zvenyhora',title:'Zvenyhora',year:'1928',maker:'Oleksandr Dovzhenko',hash:'c/cc',file:'Zvenigora (1928) by Alexander Dovzhenko.webm',secs:5500,mood:'tender',
      card:'Oleksandr Dovzhenko’s Звенигора, made at the Odesa film studio: an old man, a hidden treasure in the hills and a thousand years of Ukraine’s history. It is the first of his Ukrainian trilogy, with Arsenal and Earth.'}
  ];
  const LOST={title:'London After Midnight',year:'1927',
    card:'Tod Browning’s London After Midnight, with Lon Chaney, was made by MGM in 1927. No copy of it is known to survive: the last print is believed to have been lost in a fire in an MGM vault in 1965. Many of the films of the silent years are lost; these are only some that were kept.'};
  // The books the films were made from, on the shelf FROM THE BOOK; the books about the pictures are `cinema-books`.
  const OWN=[46,83,829,521,11,84,164,43,2610,16,139,29021,55,8800,2591,421,940,2148];
  const CARDS={
    sign:['The Picture Palace','A cinema as they were built in the 1920s, for films that were made without sound and shown with music. Everything showing here is public domain, and comes from Wikimedia Commons as you watch.'],
    screen:['The screen','Silent films ran at between about sixteen and twenty-four frames a second, and the projectionist set the speed by hand. Look at the programme board to choose a film; look at the screen to stop and start it.'],
    pianola:['The pianola','Silent films were hardly ever shown in silence: a pianist, an organist or a whole orchestra played along, often making it up to suit the picture. This pianola plays the library’s own music, made up as it goes, bright, tender or uneasy to suit the film.'],
    projector:['The projector','The projectionist threaded each reel by hand through the gate, before a lamp so hot that a stopped film could catch fire. Nitrate film burned fiercely, which is why projection boxes were built of brick and iron.'],
    office:['The box office','A ticket for the stalls, a ticket for the boxes. Nobody pays here: the films are public domain, and so is the library.'],
    boxes:['The boxes','A gilt box each side, as in a theatre. Many picture palaces were built by theatre architects, and looked it.'],
    board:['Tonight’s programme','Every film on it is public domain and on Wikimedia Commons. Look at a title to show it.'],
    curtain:['The curtains','Red velvet, drawn back for the programme. In the grand picture palaces the curtains opened on each film to music.'],
    rack:['The film cans','Reels in their cans, each labelled. One can is labelled only LOST.']
  };
  const FOUND_KEY='athenaeum-cinema-lost';
  const urlFor=f=>{const name=encodeURIComponent(f.file.replace(/ /g,'_')).replace(/[()'!*]/g,c=>'%'+c.charCodeAt(0).toString(16).toUpperCase());
    // `noMov`: Commons made no QuickTime copy of this one, so there is no second source.
    const mov=f.noMov?null:COMMONS+'transcoded/'+f.hash+'/'+name+'/'+name+'.360p.mpeg4.mov';
    return f.original?{webm:COMMONS+f.hash+'/'+name,mov}:{webm:COMMONS+'transcoded/'+f.hash+'/'+name+'/'+name+'.480p.vp9.webm',mov}};
  const christmas=date=>{const m=date.getMonth()+1,d=date.getDate();return m===12||(m===1&&d<=6)};
  // The pianola's three moods: a key, a chord progression (semitones above the key note) and a pace.
  const MOODS={
    bright:{key:60,chords:[[0,4,7],[9,12,16],[5,9,12],[7,11,14]],scale:[0,2,4,5,7,9,11],beat:.42,stride:true},
    tender:{key:57,chords:[[0,3,7],[5,8,12],[3,7,10],[7,11,14]],scale:[0,2,3,5,7,8,11],beat:.62,stride:false},
    eerie:{key:57,chords:[[0,3,6,9],[1,4,7,10],[0,3,6,9],[-1,2,5,8]],scale:[0,1,3,4,6,7,9,10],beat:.7,stride:false}
  };

  window.createCinemaRoom=function(options){
    const {THREE,scene,MAT,player,interactables,canvasTexture,bookMaterial,findBook,arrivals={},showNotice,playSample,tone=null,move,analytics,isHolding=()=>false,registerSeat=null,doorKit=null,
      corridor=null,storage=null,search='',openBook=null,openLink=null,isReduced=()=>false,now=()=>new Date()}=options;
    const DOOR=corridor?.cinemaDoor||{x:1697.67,z:-10,yaw:Math.PI/2};
    const ROOM={cx:4200,cz:300,w:14,d:22,h:8};
    const PRELOAD=8,KEEP=25,AISLE=1.05,BLOCK=3.7,ROWS=8,ROW0=6.5,PITCH=1,SEATS=7;
    const STAGE={d:2.2,h:.9},SCREEN={w:6.4,h:4.8,y:3.75};
    const BOOTH={w:3.6,d:3,h:3,z:ROOM.cz+ROOM.d/2-2.4-1.5};// its centre: 2.4 m off the back wall, so there is a passage behind it to its door
    const ENTRY={x:ROOM.cx+4.5};
    const DOOR_LOOK={style:'painted',color:0x7a1622,fanColor:0xffd9a0,width:1.7,height:2.9};
    const through=(data,go)=>doorKit&&data.kit?doorKit.pass(data.kit,data,go):go();
    const wasFound=()=>{try{return storage?.getItem(FOUND_KEY)==='1'||/[?&]lostfilm\b/.test(search)}catch(e){return false}};
    let root=null,time=0,lastNeeded=-1e9,canopy=null,film=-1,video=null,videoTexture=null,screen=null,spill=null,beam=null,dust=null,lostBook=null,
      state='idle',stateUntil=0,lostStep=0,pianolaOn=true,nextBar=0,bar=0,lastNote=0,entered=false,resume=new Map();
    const owned=[],ours=[],books=[],blockers=[];
    const own=thing=>{owned.push(thing);return thing};
    const std=params=>own(new THREE.MeshStandardMaterial(params));
    function add(geometry,material,x,y,z,parent){const m=new THREE.Mesh(geometry,material);m.position.set(x,y,z);parent.add(m);return m}
    const box=(w,h,d,material,x,y,z,parent)=>add(own(new THREE.BoxGeometry(w,h,d)),material,x,y,z,parent);
    function mark(object,data){object.userData=data;interactables.push(object);ours.push(object);return object}
    function markDoor(object,data){object.userData=data;interactables.push(object);return object}
    function block(x,z,w,d){blockers.push({minX:x-w/2,maxX:x+w/2,minZ:z-d/2,maxZ:z+d/2})}
    const card=key=>({type:'cinema-card',title:CARDS[key][0],author:CARDS[key][1],action:'READ'});
    const shelfBooks=(ids,room,max)=>[...new Set([...ids,...(arrivals[room]||[])])].map(id=>findBook(id)).filter(Boolean).slice(0,max);
    function catalogue(){return {own:shelfBooks(OWN,'-',18),about:shelfBooks([],'cinema-books',10),lost:shelfBooks([],'cinema-lost',1)}}
    const gilt=()=>std({color:0x8e6c32,metalness:.4,roughness:.45,emissive:0x140c04,emissiveIntensity:.3});

    // A lobby card, drawn: the title in a frame, the year and maker, and a motif for the film.
    function poster(f,W=360,H=520){return canvasTexture((c)=>{
      const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,f.dark?'#1a1420':'#2a1612');g.addColorStop(1,f.dark?'#0c0a10':'#120a08');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.strokeStyle='#d8b25a';c.lineWidth=6;c.strokeRect(10,10,W-20,H-20);c.lineWidth=2;c.strokeRect(22,22,W-44,H-44);
      c.fillStyle='#d8b25a';c.textAlign='center';c.font='bold 22px Georgia';c.fillText('THE PICTURE PALACE',W/2,56);
      c.save();c.translate(W/2,H*.43);motif(c,f.key);c.restore();
      c.fillStyle='#f4e7c8';let size=44;c.font=`bold ${size}px Georgia`;const words=f.title.toUpperCase().split(' ');let lines=[''];
      for(const w of words){const t=(lines.at(-1)+' '+w).trim();c.font=`bold ${size}px Georgia`;if(c.measureText(t).width>W-60&&lines.at(-1))lines.push(w);else lines[lines.length-1]=t}
      if(lines.length>2)size=34;c.font=`bold ${size}px Georgia`;lines.forEach((l,i)=>c.fillText(l,W/2,H*.72+i*(size+6)));
      c.fillStyle='#d8b25a';const by=f.year+' · '+f.maker.replace(/, for .*/,'');let bs=20;c.font=`italic ${bs}px Georgia`;while(bs>11&&c.measureText(by).width>W-60){bs--;c.font=`italic ${bs}px Georgia`}c.fillText(by,W/2,H-44)},W,H)}
    function motif(c,key){
      c.strokeStyle='#f4e7c8';c.fillStyle='#f4e7c8';c.lineWidth=3;
      if(key==='moon'){c.beginPath();c.arc(0,0,80,0,7);c.fill();c.fillStyle='#2a1612';c.beginPath();c.arc(-26,-14,9,0,7);c.arc(26,-14,9,0,7);c.fill();c.beginPath();c.arc(0,22,26,.2,Math.PI-.2);c.stroke();
        c.fillStyle='#8a8a90';c.beginPath();c.moveTo(18,-30);c.lineTo(52,-54);c.lineTo(40,-20);c.closePath();c.fill()}
      else if(key==='frankenstein'||key==='jekyll'||key==='caligari'){c.beginPath();c.moveTo(-60,90);c.quadraticCurveTo(-70,-40,0,-80);c.quadraticCurveTo(70,-40,60,90);c.fill();
        c.fillStyle='#2a1612';c.fillRect(-34,-20,22,8);c.fillRect(12,-20,22,8);c.fillRect(-20,30,40,5);if(key==='caligari'){c.strokeStyle='#d8b25a';for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*30,100);c.lineTo(i*18-10,-100);c.stroke()}}}
      else if(key==='gertie'||key==='lostworld'){c.beginPath();c.ellipse(0,20,70,36,0,0,7);c.fill();c.beginPath();c.moveTo(40,10);c.quadraticCurveTo(90,-40,74,-80);c.lineWidth=18;c.stroke();c.beginPath();c.arc(74,-86,14,0,7);c.fill();
        c.lineWidth=14;for(const x of [-40,-10,20,44]){c.beginPath();c.moveTo(x,40);c.lineTo(x,86);c.stroke()}c.beginPath();c.moveTo(-66,20);c.quadraticCurveTo(-110,40,-120,10);c.stroke()}
      else if(key==='leagues'){c.beginPath();c.ellipse(0,0,100,26,0,0,7);c.fill();c.fillRect(-20,-44,40,22);c.fillStyle='#2a1612';for(let i=-2;i<=2;i++){c.beginPath();c.arc(i*30,0,6,0,7);c.fill()}}
      else if(key==='train'||key==='robbery'){c.fillRect(-90,-10,120,60);c.fillRect(30,-40,50,90);c.fillRect(-70,-50,22,40);c.fillStyle='#2a1612';for(const x of [-60,-10,50])c.beginPath(),c.arc(x,58,18,0,7),c.fill()}
      else if(key==='scrooge'||key==='carol'){c.beginPath();c.arc(0,-10,64,0,7);c.stroke();c.beginPath();c.arc(0,-10,40,0,7);c.stroke();c.fillRect(-6,54,12,40);c.beginPath();c.arc(-20,-24,6,0,7);c.arc(20,-24,6,0,7);c.fill()}
      else if(key==='peter'||key==='fairies'||key==='alice'){for(let i=0;i<9;i++){const a=i*.7,r=20+i*9;c.beginPath();c.arc(Math.cos(a)*r,Math.sin(a)*r-10,3+i%3,0,7);c.fill()}c.beginPath();c.moveTo(-30,60);c.lineTo(0,10);c.lineTo(30,60);c.closePath();c.fill()}
      else if(key==='hunchback'){c.fillRect(-80,-60,50,150);c.fillRect(30,-60,50,150);c.fillRect(-30,0,60,90);c.fillStyle='#2a1612';c.beginPath();c.arc(0,30,22,0,7);c.fill()}
      else if(key==='crusoe'||key==='gulliver'||key==='kidnapped'){c.beginPath();c.arc(0,60,90,Math.PI,0);c.fill();c.fillRect(-4,-60,8,80);c.beginPath();c.moveTo(4,-60);c.lineTo(60,-30);c.lineTo(4,-10);c.fill()}
      else if(key==='usher'){c.beginPath();c.moveTo(-90,90);c.lineTo(-90,-10);c.lineTo(-50,-60);c.lineTo(50,-60);c.lineTo(90,-10);c.lineTo(90,90);c.closePath();c.fill();c.strokeStyle='#2a1612';c.lineWidth=5;c.beginPath();c.moveTo(4,-60);c.lineTo(-10,-10);c.lineTo(12,30);c.lineTo(-4,90);c.stroke();
        c.fillStyle='#2a1612';for(const [x,y] of [[-60,0],[40,0],[-60,40],[40,40]])c.fillRect(x,y,22,22)}
      else if(key==='oz'){for(const [x,h] of [[-50,90],[-20,130],[10,110],[40,150],[70,80]])c.fillRect(x-12,-40-h/2,24,h);c.beginPath();c.moveTo(-100,100);c.quadraticCurveTo(0,40,-10,20);c.lineTo(10,20);c.quadraticCurveTo(20,40,100,100);c.closePath();c.fill()}
      else if(key==='cinderella'){c.beginPath();c.moveTo(-70,40);c.quadraticCurveTo(-60,0,-10,10);c.lineTo(40,-30);c.quadraticCurveTo(70,-40,70,0);c.lineTo(60,40);c.closePath();c.fill();c.fillRect(48,40,10,40);c.beginPath();c.arc(0,-70,22,0,7);c.stroke();c.beginPath();c.moveTo(0,-70);c.lineTo(0,-84);c.moveTo(0,-70);c.lineTo(12,-70);c.stroke()}
      else if(key==='snowwhite'){c.beginPath();c.arc(0,10,60,0,7);c.fill();c.fillStyle='#2a1612';c.beginPath();c.arc(0,-48,10,0,7);c.fill();c.fillStyle='#f4e7c8';c.fillRect(-3,-80,6,30);c.beginPath();c.ellipse(22,-70,20,9,-.5,0,7);c.fill()}
      else if(key==='inferno'){for(let i=-3;i<=3;i++){c.beginPath();c.moveTo(i*28-18,90);c.quadraticCurveTo(i*28-24,10,i*28+6*(i%2?1:-1),-60-30*Math.cos(i));c.quadraticCurveTo(i*28+20,20,i*28+18,90);c.closePath();c.fill()}}
      else if(key==='mohicans'){for(const [x,h] of [[-70,150],[-25,190],[25,170],[70,140]]){c.beginPath();c.moveTo(x,90-h);c.lineTo(x-34,90);c.lineTo(x+34,90);c.closePath();c.fill()}}
      else if(key==='sherlockjr'){c.lineWidth=12;c.beginPath();c.arc(-14,-14,50,0,7);c.stroke();c.lineWidth=18;c.beginPath();c.moveTo(22,22);c.lineTo(80,80);c.stroke()}
      else if(key==='faces'){c.beginPath();c.arc(0,0,70,0,7);c.stroke();c.beginPath();c.arc(-24,-16,8,0,7);c.arc(24,-16,8,0,7);c.fill();c.beginPath();c.arc(0,18,30,.3,Math.PI-.3);c.stroke()}
      else {c.beginPath();c.moveTo(-90,80);c.lineTo(-30,-40);c.lineTo(10,20);c.lineTo(50,-60);c.lineTo(100,80);c.closePath();c.fill()}}

    // ---------- the door in the corridor ----------
    function buildDoor(){
      const g=new THREE.Group();g.name='cinema-door';g.position.set(DOOR.x,0,DOOR.z);g.rotation.y=DOOR.yaw;scene.add(g);
      const data={type:'cinema-door',title:'The Picture Palace',author:'A cinema of the 1920s, showing the films of the silent years, with a pianola in the pit.',action:'ENTER'};
      if(!doorKit?.hang(g,{data,mark:markDoor,...DOOR_LOOK,...doorKit.readingRoom?.('THE PICTURE PALACE','Films of the silent years')}))markDoor(add(new THREE.BoxGeometry(1.7,2.9,.14),new THREE.MeshStandardMaterial({color:DOOR_LOOK.color,roughness:.7}),0,1.45,.08,g),data);
      // The canopy: a board with the name and NOW SHOWING, and bulbs round it that chase (instance colours; no light).
      const face=canvasTexture((c,W,H)=>{c.fillStyle='#1a0e0a';c.fillRect(0,0,W,H);c.strokeStyle='#d8b25a';c.lineWidth=6;c.strokeRect(8,8,W-16,H-16);
        c.fillStyle='#f4dc9a';c.textAlign='center';c.font='bold 64px Georgia';c.fillText('THE PICTURE PALACE',W/2,H*.5);c.fillStyle='#d8b25a';c.font='italic 30px Georgia';c.fillText('NOW SHOWING · THE SILENT YEARS',W/2,H*.82)},1024,200);
      const board=new THREE.MeshStandardMaterial({map:face,emissive:0xffffff,emissiveMap:face,emissiveIntensity:.55,roughness:.6}),frame=new THREE.MeshStandardMaterial({color:0x2a1610,roughness:.5});
      const W=2.9,H=.56,Y=3.45,Z=.42;
      const shell=new THREE.Mesh(new THREE.BoxGeometry(W+.12,H+.12,.7),frame);shell.position.set(0,Y,Z-.05);g.add(shell);
      const front=new THREE.Mesh(new THREE.PlaneGeometry(W,H),board);front.position.set(0,Y,Z+.31);g.add(front);markDoor(front,data);
      const N=34,bulbs=new THREE.InstancedMesh(new THREE.SphereGeometry(.028,8,6),new THREE.MeshBasicMaterial({color:0xffffff}),N),dummy=new THREE.Object3D(),colour=new THREE.Color();
      for(let i=0;i<N;i++){const top=i<N/2,k=top?i:i-N/2,x=-W/2+.05+k*(W-.1)/(N/2-1);dummy.position.set(x,Y+(top?1:-1)*(H/2+.04),Z+.33);dummy.updateMatrix();bulbs.setMatrixAt(i,dummy.matrix);bulbs.setColorAt(i,colour.setHex(0xffe4a0))}
      bulbs.instanceMatrix.needsUpdate=true;g.add(bulbs);
      // A poster either side of the door, in a gilt frame.
      const gold=new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:.6,roughness:.35});
      [['moon',-1.5],['frankenstein',1.5]].forEach(([key,x])=>{const f=FILMS.find(m=>m.key===key);
        const fr=new THREE.Mesh(new THREE.BoxGeometry(.52,.74,.04),gold);fr.position.set(x,1.65,.04);g.add(fr);
        const p=new THREE.Mesh(new THREE.PlaneGeometry(.46,.67),new THREE.MeshStandardMaterial({map:poster(f),emissive:0xffffff,emissiveMap:null,emissiveIntensity:0,roughness:.7}));p.position.set(x,1.65,.07);g.add(p);
        markDoor(p,{type:'cinema-door-poster',title:`${f.title} (${f.year})`,author:'A poster outside the Picture Palace.',action:'READ',film:f.key})});
      canopy={g,bulbs,colour,N,t:0};
    }

    // ---------- the room ----------
    function buildRoom(){
      root=new THREE.Group();root.name='cinema-room';const {cx,cz,w,d,h}=ROOM,x0=cx-w/2,x1=cx+w/2,z0=cz-d/2,z1=cz+d/2;
      let k=11;const rnd=()=>(k=(k*9301+49297)%233280)/233280;
      const flock=own(canvasTexture((c,W,H)=>{c.fillStyle='#5a0e16';c.fillRect(0,0,W,H);c.fillStyle='rgba(120,24,34,.75)';
        for(let y=0;y<H;y+=128)for(let x=0;x<W;x+=128){const ox=(y/128)%2?64:0;c.save();c.translate(x+ox+64,y+64);for(let i=0;i<4;i++){c.rotate(Math.PI/2);c.beginPath();c.ellipse(0,-26,12,26,0,0,7);c.fill()}c.beginPath();c.arc(0,0,9,0,7);c.fill();c.restore()}
        for(let i=0;i<400;i++){c.fillStyle=`rgba(0,0,0,${rnd()*.08})`;c.fillRect(rnd()*W,rnd()*H,4,4)}},256,256));
      flock.wrapS=flock.wrapT=THREE.RepeatWrapping;flock.repeat?.set?.(6,3);
      const carpet=own(canvasTexture((c,W,H)=>{c.fillStyle='#4a0c12';c.fillRect(0,0,W,H);c.strokeStyle='rgba(200,150,70,.5)';c.lineWidth=3;
        for(let y=0;y<H;y+=64)for(let x=0;x<W;x+=64){c.beginPath();c.moveTo(x+32,y+6);c.lineTo(x+58,y+32);c.lineTo(x+32,y+58);c.lineTo(x+6,y+32);c.closePath();c.stroke()}},256,256));
      carpet.wrapS=carpet.wrapT=THREE.RepeatWrapping;carpet.repeat?.set?.(5,8);
      const wall=std({color:0xb04050,map:flock,roughness:.95}),dado=std({color:0x2a1410,roughness:.6}),goldM=gilt(),plum=std({color:0x1c1018,roughness:.9}),velvet=std({color:0x8a1020,roughness:.85});
      box(w,.3,d,std({color:0x8a3038,map:carpet,roughness:1}),cx,-.15,cz,root);
      // The ceiling, with a great rose of gilt plaster in the middle.
      box(w,.2,d,plum,cx,h+.1,cz,root);
      const rose=own(canvasTexture((c,W,H)=>{c.clearRect(0,0,W,H);c.translate(W/2,H/2);c.strokeStyle='#c9a24a';c.fillStyle='rgba(201,162,74,.85)';c.lineWidth=5;
        for(const r of [240,200,120]){c.beginPath();c.arc(0,0,r,0,7);c.stroke()}for(let i=0;i<24;i++){c.save();c.rotate(i*Math.PI/12);c.beginPath();c.ellipse(0,-160,14,36,0,0,7);c.fill();c.restore()}
        for(let i=0;i<12;i++){c.save();c.rotate(i*Math.PI/6);c.beginPath();c.ellipse(0,-70,20,46,0,0,7);c.fill();c.restore()}c.beginPath();c.arc(0,0,26,0,7);c.fill()},512,512));
      const ro=add(own(new THREE.PlaneGeometry(7,7)),std({map:rose,transparent:true,roughness:.6,emissive:0x2a1a08,emissiveIntensity:.4}),cx,h-.01,cz+2,root);ro.rotation.x=Math.PI/2;
      for(const [bx,bz,bw,bd] of [[cx,z0,w,.3],[cx,z1,w,.3],[x0,cz,.3,d],[x1,cz,.3,d]]){box(bw,h,bd,wall,bx,h/2,bz,root)}
      for(const [bx,bz,bw,bd] of [[cx,z1-.17,w,.06],[x0+.17,cz,.06,d],[x1-.17,cz,.06,d]]){box(bw,1.1,bd,dado,bx,.55,bz,root);box(bw,.08,bd,goldM,bx,1.12,bz,root);box(bw,.14,bd,goldM,bx,h-.3,bz,root)}
      // Gilt pilasters down each side wall, with a drawn sconce (emissive, no light) on each.
      const glow=std({color:0xffe2b0,emissive:0xffb35c,emissiveIntensity:1.4,roughness:.4});
      for(let i=0;i<7;i++){const z=z0+4+i*3;for(const [x,s] of [[x0,1],[x1,-1]]){box(.16,h-.4,.36,goldM,x+s*.22,h/2-.1,z,root);if(i>0&&i<6){box(.06,.06,.2,goldM,x+s*.38,3.2,z,root);add(own(new THREE.SphereGeometry(.1,10,8)),glow,x+s*.5,3.3,z,root)}}}

      buildStage(goldM,velvet,dado);
      buildSeats(velvet,goldM);
      buildBoxes(goldM,velvet,glow);
      buildBooth(goldM,dado);
      buildPosters(goldM);
      buildBoard(goldM,dado);
      buildOffice(goldM,dado,glow);
      buildPianola(dado,goldM);
      buildShelves(dado,goldM);
      buildBeam();
      // The house lamp and the screen's spill.
      const lamp=new THREE.PointLight(0xffc89a,3.2,26,2);lamp.position.set(cx,h-1.2,cz-1);root.add(lamp);
      spill=new THREE.PointLight(0xd8e0ff,.6,20,2);spill.position.set(cx,3.2,z0+4.5);root.add(spill);
      const exit={type:'cinema-exit',title:'Back to the Long Corridor',author:'Out under the canopy, and along the corridor to the Grand Hall.',action:'RETURN'};
      if(!doorKit?.hang(root,{data:exit,mark,x:ENTRY.x,z:z1-.2,yaw:Math.PI,onward:'towards the Grand Hall',label:'THE LONG CORRIDOR',own,...DOOR_LOOK}))mark(box(1.7,2.9,.16,std({color:DOOR_LOOK.color,roughness:.7}),ENTRY.x,1.45,z1-.2,root),exit);
      mark(sign(root,'THE PICTURE PALACE',2.6,.42,ENTRY.x,4.3,z1-.18,Math.PI),card('sign'));
      scene.add(root);
      showIdle();
    }
    function sign(parent,text,w,hh,x,y,z,yaw=0){
      const map=own(canvasTexture((c,W,H)=>{c.fillStyle='#1a0e0a';c.fillRect(0,0,W,H);c.strokeStyle='#d8b25a';c.lineWidth=4;c.strokeRect(6,6,W-12,H-12);c.fillStyle='#f4dc9a';c.textAlign='center';
        let size=Math.round(H*.5);c.font=`bold ${size}px Georgia`;while(c.measureText(text).width>W-30&&size>12){size-=2;c.font=`bold ${size}px Georgia`}c.fillText(text,W/2,H/2+size*.36)},640,Math.round(640*hh/w)));
      const m=add(own(new THREE.PlaneGeometry(w,hh)),std({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:.35,roughness:.7}),x,y,z,parent);m.rotation.y=yaw;return m}

    function buildStage(goldM,velvet,dado){
      const {cx,cz,w,d}=ROOM,z0=cz-d/2;
      box(12,STAGE.h,STAGE.d,dado,cx,STAGE.h/2,z0+STAGE.d/2,root);box(12,.06,.06,goldM,cx,STAGE.h,z0+STAGE.d,root);block(cx,z0+STAGE.d/2,12.2,STAGE.d+.2);
      // The screen: the video, or a drawn card, on a plane that takes no light.
      screen=add(own(new THREE.PlaneGeometry(SCREEN.w,SCREEN.h)),own(new THREE.MeshBasicMaterial({color:0xffffff,toneMapped:false})),cx,SCREEN.y,z0+.4,root);
      mark(screen,{...card('screen'),type:'cinema-screen',action:'STOP',reach:9,quiet:true});
      box(SCREEN.w+.3,SCREEN.h+.3,.04,own(new THREE.MeshBasicMaterial({color:0x050404})),cx,SCREEN.y,z0+.37,root);
      // The proscenium: gilt columns, a moulded arch and a pelmet of velvet with a gold fringe.
      const PW=8.6,PH=7.1;
      for(const s of [-1,1]){box(.6,PH,.5,goldM,cx+s*PW/2,PH/2,z0+.6,root);box(.8,.3,.7,goldM,cx+s*PW/2,.15,z0+.6,root);box(.8,.3,.7,goldM,cx+s*PW/2,PH-.1,z0+.6,root)}
      box(PW+.6,.8,.5,goldM,cx,PH+.25,z0+.6,root);
      const pel=box(PW-.4,.9,.12,velvet,cx,PH-.4,z0+.9,root);box(PW-.4,.1,.13,goldM,cx,PH-.88,z0+.9,root);mark(pel,card('curtain'));
      // The curtains, drawn back each side: folded planes.
      for(const s of [-1,1]){const g=own(new THREE.PlaneGeometry(1.5,PH-.9,18,4)),pos=g.attributes.position;
        for(let i=0;i<pos.count;i++){const px=pos.getX(i),py=pos.getY(i);pos.setZ(i,Math.sin(px*13)*.08+(py<-1?(-py-1)*.04*Math.sin(px*5):0))}g.computeVertexNormals();
        const c=add(g,velvet,cx+s*(PW/2-1),(PH-.9)/2,z0+.95,root);mark(c,card('curtain'));
        const tie=box(.2,.1,.2,goldM,cx+s*(PW/2-1.1),2.6,z0+1.05,root);void tie}
    }

    // Eight rows of seats either side of the middle aisle: each row one InstancedMesh of a unit box (cushions, backs and
    // arms, each instance scaled), standing at the row's middle, and one of the library's seats.
    function buildSeats(velvet,goldM){
      const {cx,cz,d}=ROOM,z0=cz-d/2,unit=own(new THREE.BoxGeometry(1,1,1)),dummy=new THREE.Object3D(),dark=new THREE.Color(0x3a1410),red=new THREE.Color(0x9a1828);
      const per=SEATS*3+2*(SEATS+1),bookIds=catalogue().own.map(b=>b.id);
      for(let r=0;r<ROWS;r++){
        const z=z0+ROW0+r*PITCH,g=new THREE.Group();g.position.set(cx,0,z);root.add(g);
        const m=new THREE.InstancedMesh(unit,own(new THREE.MeshStandardMaterial({color:0xffffff,roughness:.85})),per);let n=0;
        const put=(x,y,zz,sx,sy,sz,col)=>{dummy.position.set(x,y,zz);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();m.setMatrixAt(n,dummy.matrix);m.setColorAt(n,col);n++};
        for(const s of [-1,1]){const start=s*AISLE,step=BLOCK/SEATS;
          for(let i=0;i<SEATS;i++){const x=start+s*(step/2+i*step);put(x,.46,.05,step-.1,.14,.46,red);put(x,.82,.27,step-.1,.62,.1,red);put(x,.2,.05,step-.14,.4,.3,dark)}
          for(let i=0;i<=SEATS;i++){const x=start+s*i*step;put(x,.62,.08,.06,.08,.52,dark)}}
        m.count=n;m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true;g.add(m);
        // Sitting here watches the film (from the seat nearest the reader, and starts it if none is running); a reader who
        // brings a book can still sit and read it.
        const eyeFor=p=>{const step=BLOCK/SEATS;let best=null;for(const s of [-1,1])for(let i=0;i<SEATS;i++){const x=cx+s*(AISLE+step/2+i*step);if(!best||Math.abs(x-p.x)<Math.abs(best.x-p.x))best=new THREE.Vector3(x,1.32,z+.08)}return best};
        registerSeat?.([m],g,new THREE.Vector3(-(AISLE+BLOCK/SEATS/2),1.15,.05),0,{title:'A seat in the stalls',author:'Sit back and watch the picture.',action:'SIT & WATCH',watch:true,eyeFor,onSit:watchFilm,bookIds});ours.push(m);
      }
      const zA=z0+ROW0-.3,zB=z0+ROW0+(ROWS-1)*PITCH+.6;
      for(const s of [-1,1])block(cx+s*(AISLE+BLOCK/2),(zA+zB)/2,BLOCK+.1,zB-zA);
    }

    // A gilt box on each side wall, near the stage, above the side aisles.
    function buildBoxes(goldM,velvet,glow){
      const {cx,cz,w,d}=ROOM,z0=cz-d/2;
      for(const [x,s] of [[cx-w/2,1],[cx+w/2,-1]]){const z=z0+3.6,bx=x+s*.6;
        box(1.0,.12,2.4,goldM,bx,2.9,z,root);box(.08,.8,2.4,velvet,x+s*1.1,3.34,z,root);box(.12,.08,2.5,goldM,x+s*1.1,3.76,z,root);
        for(const dz of [-1.1,1.1])box(1,.8,.06,velvet,bx,3.34,z+dz,root);
        const front=box(.04,.7,2.2,velvet,x+s*1.13,3.3,z,root);box(.06,.06,2.3,goldM,x+s*1.14,2.98,z,root);mark(front,card('boxes'));
        add(own(new THREE.SphereGeometry(.09,10,8)),glow,x+s*.9,3.9,z-.9,root)}
    }

    // The projection box at the back, its door in its south side, with the projector at its window and the rack of cans.
    function buildBooth(goldM,dado){
      const {cx}=ROOM,bz=BOOTH.z,hw=BOOTH.w/2,hd=BOOTH.d/2,H=BOOTH.h,brick=std({color:0x3a2016,roughness:.7}),iron=std({color:0x2a2a2e,metalness:.15,roughness:.6});
      const zN=bz-hd,zS=bz+hd;
      // North wall with the window; west and east walls; the south wall either side of its door; a roof.
      box(BOOTH.w,1.9,.2,brick,cx,.95,zN,root);box(BOOTH.w,H-2.7,.2,brick,cx,2.7+(H-2.7)/2,zN,root);for(const s of [-1,1])box(hw-.45,.8,.2,brick,cx+s*(hw+.45)/2,2.3,zN,root);
      for(const s of [-1,1])box(.2,H,BOOTH.d,brick,cx+s*hw,H/2,bz,root);
      for(const s of [-1,1])box(hw-.55,H,.2,brick,cx+s*(hw+.55)/2,H/2,zS,root);box(1.1,H-2.3,.2,brick,cx,2.3+(H-2.3)/2,zS,root);
      box(BOOTH.w+.2,.16,BOOTH.d+.2,brick,cx,H+.08,bz,root);box(BOOTH.w+.3,.08,.08,goldM,cx,H+.18,zN-.1,root);
      mark(sign(root,'PROJECTION',1.4,.26,cx,2.55,zS+.11,Math.PI),card('projector'));
      block(cx,zN,BOOTH.w+.1,.3);for(const s of [-1,1])block(cx+s*hw,bz,.3,BOOTH.d+.1);for(const s of [-1,1])block(cx+s*(hw+.55)/2,zS,hw-.55+.05,.3);
      // The projector: a stand, the lamphouse, the gate, two spools and the lens through the window.
      const p=new THREE.Group();p.position.set(cx,0,zN+.85);root.add(p);const parts=[];
      parts.push(add(own(new THREE.CylinderGeometry(.12,.2,1.6,10)),iron,0,.8,0,p),add(own(new THREE.BoxGeometry(.5,.45,.7)),iron,0,1.85,.05,p),add(own(new THREE.BoxGeometry(.3,.5,.3)),iron,0,2.3,-.15,p));
      const lens=add(own(new THREE.CylinderGeometry(.07,.08,.4,12)),std({color:0x111111,metalness:.7,roughness:.3}),0,2.35,-.45,p);lens.rotation.x=Math.PI/2;parts.push(lens);
      const spools=[];for(const [y,zz] of [[2.75,-.05],[1.45,.2]]){const s=add(own(new THREE.CylinderGeometry(.28,.28,.04,24)),std({color:0x8a8a90,metalness:.2,roughness:.5}),.27,y,zz,p);s.rotation.z=Math.PI/2;spools.push(s);parts.push(s)}
      for(const part of parts)mark(part,{...card('projector'),type:'cinema-projector',action:'STOP'});block(cx,zN+.85,.6,.8);
      booth.spools=spools;booth.lens=new THREE.Vector3(cx,2.35,zN-.1);
      // The rack of cans on the booth's west wall, one of them LOST; and the rewind bench on its east wall.
      const rack=new THREE.Group();rack.position.set(cx-hw+.28,0,bz);root.add(rack);
      for(const y of [1.0,1.6,2.2])add(own(new THREE.BoxGeometry(.36,.04,2)),dado,0,y-.04,0,rack);
      const tin=own(new THREE.CylinderGeometry(.19,.19,.06,22)),tinMat=std({color:0x6e7278,metalness:.2,roughness:.5});
      let i=0;for(const y of [1.0,1.6,2.2])for(let j=0;j<5;j++){if(y===1.6&&j===2){i++;continue}const c=add(tin,tinMat,0,y+.17,-.8+j*.4,rack);c.rotation.z=Math.PI/2;c.rotation.y=(i%3)*.05;i++}
      const lostMat=std({color:0x6a5a40,metalness:.4,roughness:.6,map:own(canvasTexture((c,W,H)=>{c.fillStyle='#6a5a40';c.fillRect(0,0,W,H);c.fillStyle='#efe2c0';c.fillRect(W*.15,H*.3,W*.7,H*.4);c.fillStyle='#3a1a10';c.textAlign='center';c.translate(W/2,H/2);c.rotate(Math.PI);c.font='bold 40px Georgia';c.fillText('LOST',0,H*.1)},256,256))});
      const lost=add(own(new THREE.CylinderGeometry(.19,.19,.06,22)),[std({color:0x6a5a40,metalness:.4,roughness:.6}),lostMat,lostMat],0,1.77,0,rack);lost.rotation.z=Math.PI/2;
      mark(lost,{type:'cinema-lost',title:'A film can marked LOST',author:'One reel, and no title but that.',action:'THREAD IT'});
      for(const t of rack.children)if(t!==lost&&t.geometry===tin)mark(t,card('rack'));
      block(cx-hw+.28,bz,.45,2.1);
      const bench=add(own(new THREE.BoxGeometry(.5,.08,1.4)),dado,cx+hw-.35,.9,bz+.2,root);for(const dz of [-.6,.6])add(own(new THREE.BoxGeometry(.06,.86,.06)),dado,cx+hw-.35,.45,bz+.2+dz,root);void bench;
      block(cx+hw-.35,bz+.2,.6,1.5);booth.bench=new THREE.Vector3(cx+hw-.35,1.0,bz+.2);
    }
    const booth={};

    // The beam, from the lens to the screen: a four-sided pyramid of additive light, and motes of dust drifting in it.
    function buildBeam(){
      const {cz,d}=ROOM,z0=cz-d/2,from=booth.lens,to=new THREE.Vector3(ROOM.cx,SCREEN.y,z0+.45),len=from.distanceTo(to);
      const geo=own(new THREE.CylinderGeometry(.02,1,len,4,1,true));geo.rotateY(Math.PI/4);geo.translate(0,-len/2,0);geo.rotateX(-Math.PI/2);
      const tex=own(canvasTexture((c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(255,255,255,.0)');g.addColorStop(.08,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.35)');g.addColorStop(1,'rgba(255,255,255,.08)');c.fillStyle=g;c.fillRect(0,0,W,H)},8,128));
      const mat=own(new THREE.MeshBasicMaterial({color:0xcfd8ff,map:tex,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,toneMapped:false}));
      beam=new THREE.Mesh(geo,mat);beam.position.copy(from);beam.lookAt(to);beam.scale.set(SCREEN.w*.72,SCREEN.h*.72,1);beam.renderOrder=2;beam.userData.noDetailCull=true;root.add(beam);
      const N=isReduced()?0:90,pos=new Float32Array(N*3),seeds=new Float32Array(N);
      for(let i=0;i<N;i++){seeds[i]=Math.random();const t=.15+Math.random()*.8;const p=from.clone().lerp(to,t);pos[i*3]=p.x+(Math.random()-.5)*SCREEN.w*.6*t;pos[i*3+1]=p.y+(Math.random()-.5)*SCREEN.h*.6*t;pos[i*3+2]=p.z}
      const g=own(new THREE.BufferGeometry());g.setAttribute('position',new THREE.BufferAttribute(pos,3));
      dust=new THREE.Points(g,own(new THREE.PointsMaterial({color:0xffffff,size:.012,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false})));dust.userData={seeds,from,to};root.add(dust);
    }

    // Posters down the side walls for the films made from books on the shelves; each card opens its book.
    function buildPosters(goldM){
      const {cx,cz,w,d}=ROOM,z0=cz-d/2,spots=[];
      // More films come from books than there are frames, so the posters change every night (the date picks them).
      const night=Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4-6*36e5)/864e5),withBooks=FILMS.filter(f=>f.book&&findBook(f.book)).map((f,i)=>[f,Math.sin((i+1)*12.9898+night*78.233)*43758.5453%1]).sort((p,q)=>p[1]-q[1]).map(p=>p[0]);
      for(const z of [z0+5.5,z0+8.5,z0+11.5,z0+14.5])for(const [x,s] of [[cx-w/2,1],[cx+w/2,-1]])spots.push([x,s,z]);
      withBooks.slice(0,spots.length).forEach((f,i)=>{const [x,s,z]=spots[i];
        box(.04,1.36,.96,goldM,x+s*.2,2.05,z,root);
        const p=add(own(new THREE.PlaneGeometry(.88,1.27)),std({map:own(poster(f)),roughness:.8,emissive:0x221208,emissiveIntensity:.3}),x+s*.23,2.05,z,root);p.rotation.y=s*Math.PI/2;
        mark(p,{type:'cinema-poster',title:`${f.title} (${f.year})`,author:`After the book on the shelves. ${f.maker}.`,action:'READ',film:f.key})});
    }

    // The programme board, on the east wall near the door: every film, a line each; looking at a line shows it.
    function buildBoard(goldM,dado){
      // Two columns once the programme is long, so every title stays large enough to read across the aisle.
      const {cx,cz,w,d}=ROOM,x=cx+w/2-.18,z=cz+d/2-4.5,cols=FILMS.length>16?2:1,BW=cols===2?2.62:2.2,BH=3.1,top=4.2,rows=Math.ceil(FILMS.length/cols);
      box(.06,BH+.16,BW+.16,goldM,x,top-BH/2,z,root);
      const W=cols===2?1024:640,H=Math.round(W*BH/BW),lineH=(H-150)/rows,colW=(W-40)/cols,at=i=>({col:Math.floor(i/rows),row:i%rows});
      const tex=own(canvasTexture((c)=>{c.fillStyle='#14100c';c.fillRect(0,0,W,H);c.strokeStyle='#d8b25a';c.lineWidth=4;c.strokeRect(8,8,W-16,H-16);
        c.fillStyle='#f4dc9a';c.textAlign='center';c.font='bold 44px Georgia';c.fillText('PROGRAMME',W/2,70);c.font='italic 22px Georgia';c.fillStyle='#d8b25a';c.fillText('Look at a title to show it',W/2,106);
        if(cols===2){c.strokeStyle='rgba(216,178,90,.45)';c.lineWidth=2;c.beginPath();c.moveTo(W/2,128);c.lineTo(W/2,H-24);c.stroke()}
        FILMS.forEach((f,i)=>{const {col,row}=at(i),y=130+row*lineH+lineH*.68,left=20+col*colW+14,right=20+(col+1)*colW-14;
          c.fillStyle='#d8b25a';c.textAlign='right';c.font=`italic ${Math.round(lineH*.42)}px Georgia`;c.fillText(f.year,right,y);const yearW=c.measureText(f.year).width+12;
          const name=f.short||f.title;c.textAlign='left';c.fillStyle='#efe6d0';let size=Math.round(lineH*.5);c.font=`${size}px Georgia`;while(size>10&&c.measureText(name).width>right-left-yearW){size--;c.font=`${size}px Georgia`}c.fillText(name,left,y)})},W,H));
      const face=add(own(new THREE.PlaneGeometry(BW,BH)),std({map:tex,emissive:0xffffff,emissiveMap:tex,emissiveIntensity:.35,roughness:.7}),x-.04,top-BH/2,z,root);face.rotation.y=-Math.PI/2;
      mark(face,card('board'));
      // A clear strip over each line, to look at.
      const strip=own(new THREE.PlaneGeometry(BW/cols-.12,BH*lineH/H*.9)),clear=own(new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false}));
      FILMS.forEach((f,i)=>{const {col,row}=at(i),y=top-BH*(130+row*lineH+lineH/2)/H,along=(cols===2?(col===0?-BW/4:BW/4):0),s=add(strip,clear,x-.06,y,z+along,root);s.rotation.y=-Math.PI/2;
        mark(s,{type:'cinema-choose',title:`${f.title} (${f.year})`,author:`${f.maker}. ${f.secs<1200?Math.max(1,Math.round(f.secs/60))+' minutes':'A feature, '+Math.round(f.secs/60)+' minutes'}.`,action:'SHOW THIS FILM',film:i})});
    }

    function buildOffice(goldM,dado,glow){
      const {cx,cz,w,d}=ROOM,x=cx+w/2-.6,z=cz+d/2-1.4;
      box(.9,1.1,1.3,dado,x,.55,z,root);box(.95,.06,1.35,goldM,x,1.13,z,root);box(.9,1.1,.06,dado,x,1.7,z-.62,root);box(.9,1.1,.06,dado,x,1.7,z+.62,root);
      box(.9,.08,1.35,goldM,x,2.28,z,root);const glass=add(own(new THREE.PlaneGeometry(1.2,1.0)),std({color:0x88a0a8,transparent:true,opacity:.25,roughness:.1}),x-.44,1.7,z,root);glass.rotation.y=-Math.PI/2;
      const roll=add(own(new THREE.CylinderGeometry(.09,.09,.12,16)),std({color:0xd04a3a,roughness:.7}),x-.2,1.25,z+.3,root);mark(roll,card('office'));
      mark(sign(root,'TICKETS',.9,.2,x-.46,2.45,z,-Math.PI/2),card('office'));add(own(new THREE.SphereGeometry(.07,10,8)),glow,x-.3,2.05,z-.4,root);
      block(x,z,1.0,1.4);
    }

    function buildPianola(dado,goldM){
      const {cx,cz,d}=ROOM,z0=cz-d/2,x=cx-4.4,z=z0+STAGE.d+.45,g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=Math.PI;root.add(g);
      const wood=std({color:0x3a1c10,roughness:.5}),parts=[];
      parts.push(add(own(new THREE.BoxGeometry(1.5,1.3,.6)),wood,0,.65,0,g),add(own(new THREE.BoxGeometry(1.5,.08,.36)),wood,0,.75,-.45,g));
      const keys=add(own(new THREE.BoxGeometry(1.36,.04,.18)),std({color:0xf2ead8,roughness:.4}),0,.8,-.42,g);parts.push(keys);
      const roll=add(own(new THREE.PlaneGeometry(.6,.36)),std({color:0xf0e6c8,emissive:0x302010,emissiveIntensity:.5,roughness:.9}),0,1.05,-.31,g);parts.push(roll);
      const stool=add(own(new THREE.CylinderGeometry(.2,.2,.5,14)),wood,0,.25,-.95,g);void stool;
      for(const part of parts)mark(part,{...card('pianola'),type:'cinema-pianola',action:'STOP IT'});pianola.roll=roll;
      block(x,z,1.6,.8);block(x,z+.95,.5,.5);
    }
    const pianola={};

    // Two shelves: the books the films were made from (the south wall, west of the box) and books about the pictures (the
    // west wall, at the back).
    function buildShelves(dado,goldM){
      const {cx,cz,w,d}=ROOM,x0=cx-w/2,z1=cz+d/2,{own:fromBooks,about}=catalogue(),geometry=own(new THREE.BoxGeometry(.5,.72,.1));
      const shelf=(list,name,sub,place)=>{if(!list.length)return;const rowsY=list.length>12?[.45,1.25,2.05]:[1.25,2.05],per=Math.ceil(list.length/rowsY.length),len=place.len,step=Math.min(.62,(len-.3)/per);
        for(const y of rowsY)place.board(y-.39,len);
        list.forEach((b,i)=>{const row=Math.floor(i/per),n=Math.min(per,list.length-row*per),col=i-row*per,off=(col-(n-1)/2)*step;placeBook(b,{...place.at(off),y:rowsY[rowsY.length-1-row]},geometry,name)});
        const label=sign(root,name,Math.min(2.6,len),.3,0,2.85,0);const p=place.at(0,.05);label.position.set(p.x,2.85,p.z);label.rotation.y=p.yaw;mark(label,{type:'cinema-card',title:name.charAt(0)+name.slice(1).toLowerCase(),author:sub,action:'READ'});
        place.block()};
      // South wall, from the west wall to the passage behind the box.
      {const len=4.4,mid=x0+.5+len/2,z=z1-.32;shelf(fromBooks,'FROM THE BOOK','The books these films were made from, as the library has them.',
        {len,at:(o,inset=0)=>({x:mid+o,z:z+inset,yaw:Math.PI}),board:(y,l)=>box(l,.04,.34,dado,mid,y,z,root),block:()=>block(mid,z,len+.2,.7)})}
      {const len=4.2,mid=z1-1.7-len/2,x=x0+.32;shelf(about,'ON THE PICTURES','Books about the films of the silent years, written while they were new.',
        {len,at:(o,inset=0)=>({x:x+inset,z:mid-o,yaw:Math.PI/2}),board:(y,l)=>box(.34,.04,l,dado,x,y,mid,root),block:()=>block(x,mid,.7,len+.2)})}
    }
    function placeBook(book,spot,geometry,shelf,parent=root){
      const mesh=add(geometry,own(bookMaterial(book)),spot.x,spot.y,spot.z,parent);mesh.rotation.order='YXZ';mesh.rotation.y=spot.yaw||0;mesh.rotation.x=spot.tilt??-.08;
      mesh.userData={type:'book',book,loaded:false,cinema:true,shelf,home:{position:mesh.position.clone(),quaternion:mesh.quaternion.clone(),parent}};
      interactables.push(mesh);ours.push(mesh);books.push(mesh);return mesh}

    // ---------- the screen ----------
    let slideCanvas=null,slideTexture=null;
    function slide(draw){
      if(!slideCanvas){slideCanvas=document.createElement('canvas');slideCanvas.width=640;slideCanvas.height=480;slideTexture=own(new THREE.CanvasTexture(slideCanvas));slideTexture.colorSpace=THREE.SRGBColorSpace}
      const c=slideCanvas.getContext('2d'),W=640,H=480;draw(c,W,H);slideTexture.needsUpdate=true;
      if(screen){screen.material.map=slideTexture;screen.material.needsUpdate=true}}
    // An intertitle in the manner of the period: white on black in a double ruled border, the lines centred.
    function intertitle(lines,{small=[],flicker=false}={}){slide((c,W,H)=>{c.fillStyle='#0b0a09';c.fillRect(0,0,W,H);c.strokeStyle='#d9d2c0';c.lineWidth=3;c.strokeRect(28,28,W-56,H-56);c.lineWidth=1;c.strokeRect(38,38,W-76,H-76);
      c.fillStyle='#ece6d6';c.textAlign='center';const total=lines.length*48+small.length*30;let y=H/2-total/2+34;
      for(const l of lines){c.font='bold 38px Georgia';c.fillText(l,W/2,y);y+=48}c.font='italic 22px Georgia';for(const l of small){wrap(c,l,W-120).forEach(t=>{c.fillText(t,W/2,y);y+=30})}
      if(flicker){for(let i=0;i<60;i++){c.fillStyle=`rgba(255,255,255,${Math.random()*.15})`;c.fillRect(Math.random()*W,Math.random()*H,1,Math.random()*40)}}})}
    function wrap(c,text,max){const out=[];let line='';for(const w of text.split(' ')){const t=line?line+' '+w:w;if(c.measureText(t).width>max&&line){out.push(line);line=w}else line=t}if(line)out.push(line);return out}
    function showIdle(){intertitle(['THE PICTURE PALACE'],{small:['Tonight: the films of the silent years.','Choose from the programme by the door.']})}

    function pickFirst(){if(film>=0)return film;const i=christmas(now())?FILMS.findIndex(f=>f.key==='scrooge'):0;return Math.max(0,i)}
    function ensureVideo(){
      if(video)return video;video=document.createElement('video');video.crossOrigin='anonymous';video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute('playsinline','');video.preload='auto';
      video.addEventListener('ended',()=>{if(state==='playing')afterFilm()});
      video.addEventListener('error',()=>{if(state==='loading'||state==='playing')jammed()});
      return video}
    function setSources(f){const v=ensureVideo(),u=urlFor(f);v.pause();while(v.firstChild)v.removeChild(v.firstChild);v.removeAttribute('src');
      for(const [src,type] of [[u.webm,'video/webm'],[u.mov,'video/quicktime'],[u.mov,'video/mp4']]){if(!src)continue;const s=document.createElement('source');s.src=src;s.type=type;v.appendChild(s)}
      const last=v.lastChild;last?.addEventListener('error',()=>{if(state==='loading')jammed()});v.load()}
    function show(i,{announce=true}={}){
      if(!root)return;film=(i+FILMS.length)%FILMS.length;const f=FILMS[film];state='loading';stateUntil=time+25;
      intertitle([f.title.toUpperCase()],{small:[f.year+' · '+f.maker]});setSources(f);
      const v=video,at=resume.get(f.key)||0;
      const begin=()=>{v.removeEventListener('loadeddata',begin);if(state!=='loading'||FILMS[film]!==f)return;if(at>1)try{v.currentTime=at}catch(e){}
        if(!canDraw(v)){jammed('cors');return}
        if(!videoTexture){videoTexture=own(new THREE.VideoTexture(v));videoTexture.colorSpace=THREE.SRGBColorSpace}
        stateUntil=time+2.2;state='title'};
      v.addEventListener('loadeddata',begin);
      if(announce)showNotice(`${f.title} (${f.year}). ${f.card}`,f.card.length>200?14:10);
    }
    // A video from another site that does not allow it cannot be drawn into the picture: find out before it is tried.
    function canDraw(v){try{const c=document.createElement('canvas');c.width=c.height=2;const x=c.getContext('2d');x.drawImage(v,0,0,2,2);x.getImageData(0,0,1,1);return true}catch(e){return false}}
    function roll(){if(!video||!videoTexture)return;screen.material.map=videoTexture;screen.material.needsUpdate=true;state='playing';
      const p=video.play();p?.catch?.(()=>{state='paused';intertitle(['THE PROJECTOR IS READY'],{small:['Look at the screen to start the film.']})})}
    function jammed(why){state='jammed';video?.pause();const f=FILMS[film];
      intertitle(['THE FILM HAS JAMMED'],{small:[why==='cors'?'The film came, but could not be shown here.':'This browser could not play this film from Wikimedia Commons.','Choose another from the programme.']});
      showNotice(`${f?f.title+': ':''}the projector has jammed. This browser could not play the film from Wikimedia Commons; another may work.`,8)}
    function afterFilm(){const f=FILMS[film];resume.delete(f.key);state='end';stateUntil=time+5;intertitle(['THE END'],{small:[f.title]})}
    function watchFilm(){if(!['playing','loading','title','lost'].includes(state))toggle()}
    function toggle(){
      if(state==='playing'){video.pause();state='paused';resume.set(FILMS[film].key,video.currentTime);showNotice('The film stops. Look again to start it.',3);return}
      if(state==='paused'&&videoTexture){roll();return}
      if(state==='lost')return;
      show(film<0?pickFirst():film)}

    // The secret: the LOST can, threaded.
    function threadLost(){
      if(state==='lost')return;if(state==='playing'){resume.set(FILMS[film].key,video.currentTime);video.pause()}
      state='lost';lostStep=0;stateUntil=time+1.6;slide((c,W,H)=>{c.fillStyle='#f2efe6';c.fillRect(0,0,W,H)});
      playSample?.('doorOpen',.3,1.6);showNotice('You thread the reel. The screen goes white, and stays white for a long moment.',5)}
    function lostSequence(){
      lostStep++;
      if(lostStep===1){intertitle([LOST.title.toUpperCase(),LOST.year],{small:['Lon Chaney · directed by Tod Browning'],flicker:true});stateUntil=time+6}
      else if(lostStep===2){intertitle(['No print of this film'],{small:['is known to survive. The last was lost in a fire in a vault at MGM in 1965.'],flicker:true});stateUntil=time+7}
      else if(lostStep===3){intertitle(['THE END'],{small:['Some films are only remembered.']});stateUntil=time+4;revealLost(true)}
      else{state='idle';showIdle();if(film>=0)stateUntil=time+1.5,state='next-after-lost'}}
    function revealLost(announce){
      const first=!wasFound();try{storage?.setItem(FOUND_KEY,'1')}catch(e){}
      if(!lostBook&&root&&booth.bench){const b=catalogue().lost[0];if(b){lostBook=placeBook(b,{x:booth.bench.x,y:booth.bench.y+.06,z:booth.bench.z,yaw:-Math.PI/2,tilt:-Math.PI/2},own(new THREE.BoxGeometry(.5,.72,.1)),'cinema-lost')}}
      if(announce){showNotice(`${LOST.card}${lostBook?' A book has been left on the rewind bench.':''}`,16);if(first)analytics?.track('Secret Found',{secret:'cinema-lost'})}}

    // The pianola: a bar at a time, a little ahead, to the mood of the film; only while a film runs and the reader is in.
    const freq=n=>440*Math.pow(2,(n-69)/12);
    function playBar(){
      const f=FILMS[film],mood=MOODS[(state==='lost'?'eerie':f?.mood)||'tender'],chord=mood.chords[bar%mood.chords.length],root_=mood.key-12,b=mood.beat;bar++;
      if(!tone)return b*4;
      for(let beat=0;beat<4;beat++){const at=beat*b;
        if(mood.stride){if(beat%2===0)tone(freq(root_+chord[0]-(beat?5:0)),at,b*.9,.034);else chord.slice(0,3).forEach(n=>tone(freq(mood.key+n-12+12),at,b*.7,.018))}
        else if(beat===0){chord.forEach((n,j)=>tone(freq(root_+n),at+j*.07,b*3.6,.024))}
        // The right hand: a line that walks the scale near the last note, now and then leaning on a chord note.
        const steps=mood.stride?2:(Math.random()<.4?2:1);for(let s=0;s<steps;s++){
          const scale=mood.scale,choices=[];for(let o=0;o<2;o++)for(const n of scale)choices.push(mood.key+12*o+n);
          let next=choices.reduce((best,n)=>Math.abs(n-lastNote)<Math.abs(best-lastNote)?n:best,choices[0]);const idx=choices.indexOf(next)+Math.round((Math.random()-.5)*4);
          next=choices[Math.max(0,Math.min(choices.length-1,idx))];if(s===0&&beat===0)next=mood.key+12+chord[Math.floor(Math.random()*chord.length)]%12;lastNote=next;
          tone(freq(next),at+s*b/steps,b/steps*1.1,mood.stride?.03:.026)}}
      return b*4}

    // ---------- moving about ----------
    function contains(x,z){return x>ROOM.cx-ROOM.w/2&&x<ROOM.cx+ROOM.w/2&&z>ROOM.cz-ROOM.d/2&&z<ROOM.cz+ROOM.d/2}
    function floorAt(x,z){return contains(x,z)?0:null}
    function allowed(x,z){
      if(!contains(x,z))return false;const r=player.radius||.42;
      if(x-r<ROOM.cx-ROOM.w/2+.45||x+r>ROOM.cx+ROOM.w/2-.45||z-r<ROOM.cz-ROOM.d/2+.45||z+r>ROOM.cz+ROOM.d/2-.45)return false;
      return !blockers.some(b=>x+r>b.minX&&x-r<b.maxX&&z+r>b.minZ&&z-r<b.maxZ)}
    function enter(){
      activate();move(ENTRY.x,ROOM.cz+ROOM.d/2-1.4,0);playSample?.('doorOpen',.8,.95);
      showNotice('The Picture Palace. The films are silent and public domain, streamed from Wikimedia Commons; the pianola plays along. The programme board is on your right.',9);
      if(!entered){entered=true;analytics?.track('Room Explored',{room:'cinema'})}
      if(state==='idle')show(pickFirst(),{announce:false})}
    function leave(){const p=corridor?.standBefore?.(DOOR,2.2)||{x:DOOR.x+2.2,z:DOOR.z,yaw:-Math.PI/2};move(p.x,p.z,p.yaw);playSample?.('doorOpen',.8,1);showNotice('The Long Corridor again.',3)}
    function interact(object){
      const data=object?.userData;if(!data||typeof data.type!=='string'||!data.type.startsWith('cinema-'))return false;
      if(data.type==='cinema-door'){through(data,enter);return true}
      if(data.type==='cinema-exit'){through(data,leave);return true}
      if(data.type==='cinema-choose'){show(data.film);return true}
      if(data.type==='cinema-screen'||data.type==='cinema-projector'){toggle();return true}
      if(data.type==='cinema-pianola'){pianolaOn=!pianolaOn;showNotice(pianolaOn?'The pianola starts up again.':'The pianola stops. The film goes on in silence, as no audience ever saw one.',5);return true}
      if(data.type==='cinema-lost'){threadLost();return true}
      if(data.type==='cinema-poster'||data.type==='cinema-door-poster'){const f=FILMS.find(m=>m.key===data.film),book=f?.book&&findBook(f.book);
        if(openLink&&book&&openBook)openLink({kicker:'NOW SHOWING',title:`${f.title} (${f.year})`,text:`${f.card} The book is on the shelves: ${book.title}, by ${book.author}.`,go:()=>openBook(f.book),label:'Read the book',note:''});
        else showNotice(`${f.title} (${f.year}). ${f.card}`,12);return true}
      if(data.type==='cinema-card'){showNotice(`${data.title}: ${data.author}`,data.author.length>200?14:9);return true}
      return false}

    function activate(){if(!root){buildRoom();if(wasFound())revealLost(false)}lastNeeded=time}
    function unload(){
      if(!root)return;
      if(video){video.pause();while(video.firstChild)video.removeChild(video.firstChild);video.removeAttribute('src');try{video.load()}catch(e){}video=null}
      root.removeFromParent();root.traverse(object=>{if(object.isLight)object.userData.freed=true});root=null;screen=spill=beam=dust=lostBook=null;videoTexture=null;slideCanvas=slideTexture=null;
      state='idle';
      for(let i=interactables.length-1;i>=0;i--)if(ours.includes(interactables[i]))interactables.splice(i,1);
      for(const thing of owned.splice(0))thing.dispose?.();ours.length=0;books.length=0;blockers.length=0}
    function update(t){
      const dt=Math.min(.1,Math.max(0,t-time));time=t;const inside=contains(player.pos.x,player.pos.z),near=Math.hypot(player.pos.x-DOOR.x,player.pos.z-DOOR.z)<PRELOAD;
      if(inside||near&&(root||window.libraryMayBuild?.()!==false))activate();
      else if(root&&t-lastNeeded>KEEP&&!isHolding()&&!books.some(b=>b.parent!==b.userData.home.parent))unload();
      // The canopy's bulbs chase while the reader is in the corridor near it.
      if(canopy&&Math.hypot(player.pos.x-DOOR.x,player.pos.z-DOOR.z)<14){canopy.t+=dt;if(canopy.t>.28){canopy.t=0;canopy.step=((canopy.step||0)+1)%3;
        for(let i=0;i<canopy.N;i++)canopy.bulbs.setColorAt(i,canopy.colour.setHex(isReduced()||(i%3)!==canopy.step?0xffe4a0:0x6a4a28));canopy.bulbs.instanceColor.needsUpdate=true}}
      if(!root)return;
      if(!inside){if(state==='playing'){resume.set(FILMS[film].key,video.currentTime);video.pause();state='paused-away'}return}
      if(state==='paused-away'&&videoTexture)roll();
      if(state==='loading'&&time>stateUntil)jammed();
      if(state==='title'&&time>stateUntil)roll();
      if(state==='end'&&time>stateUntil)show(film+1);// round the programme
      if(state==='lost'&&time>stateUntil)lostSequence();
      if(state==='next-after-lost'&&time>stateUntil)show(film,{announce:false});
      const running=state==='playing'||state==='lost';
      // The beam and the spill follow the film; the picture flickers a little, as a projector's lamp did.
      const target=running||state==='title'||state==='end'?1:.15;
      if(beam){beam.material.opacity+=((running?.016:0)-beam.material.opacity)*Math.min(1,dt*3)}
      if(dust){dust.material.opacity+=((running?.35:0)-dust.material.opacity)*Math.min(1,dt*2);if(running){const pos=dust.geometry.attributes.position,s=dust.userData.seeds;
        for(let i=0;i<s.length;i++){pos.array[i*3+1]+=Math.sin(t*.3+s[i]*20)*.0015;pos.array[i*3]+=Math.cos(t*.2+s[i]*13)*.0012}pos.needsUpdate=true}}
      if(spill){const flick=isReduced()?1:.88+Math.random()*.12;spill.intensity=(target>.5?2.2:.5)*flick}
      if(screen){const flick=running&&!isReduced()?.93+Math.random()*.07:1;screen.material.color.setScalar(flick)}
      for(const s of booth.spools||[])if(running)s.rotation.x+=dt*3;
      if(pianola.roll&&running)pianola.roll.material.emissiveIntensity=.4+.2*Math.sin(t*6);
      if(running&&pianolaOn&&tone&&time>=nextBar-.25)nextBar=Math.max(nextBar,time)+playBar();
      if(!running)nextBar=0;
    }
    buildDoor();
    return {contains,floorAt,allowed,interact,update,enter,leave,activate,unload,catalogue,door:DOOR,room:ROOM,films:FILMS,lost:LOST,cards:CARDS,urlFor,
      show:i=>show(i),threadLost,get state(){return state},get film(){return film},get built(){return !!root},get books(){return books.slice()},get found(){return wasFound()},
      zoneAt:(x,z)=>contains(x,z)?'cinema':null};
  };
})();
