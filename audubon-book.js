// The Birds of America, a facsimile: the Naturalist's Cabinet's great book, open on its folio stand by the hummingbirds
// (naturalist-room.js). John James Audubon's 435 plates, engraved, printed and coloured in London by Robert Havell
// junior (the first ten by W. H. Lizars of Edinburgh), issued in parts of five from 1827 to 1838, life size on double
// elephant paper. Ten plates from the copy in the Bibliothèque nationale de France, photographs in the public domain on
// Wikimedia Commons (scripts/fetch-book-pages.mjs, assets/audubon), each facing a page that names it, as the plates were
// printed on one side only; with a title page and a colophon, on thick board leaves (fine-books.js).
(function(){
  'use strict';

  // The plates, in the order they were issued, keyed by plate number, each with its card. Their names are the plates' own.
  const FOLIOS={
    '001':['Plate I','The Wild Turkey','“Great American Cock Male, Vulgo Wild Turkey”: the first plate of the first part, issued in 1827. W. H. Lizars of Edinburgh engraved it, and the next nine; after that the work went to Robert Havell junior in London, who engraved, printed and coloured the rest.'],
    '011':['Plate 11','The Bird of Washington','“The Bird of Washington, or Great American Sea Eagle.” Audubon believed it a new species and named it after George Washington. It is now generally taken to be a young bald eagle, before its head and tail turn white.'],
    '021':['Plate 21','Mocking Birds and a rattlesnake','Mockingbirds defending their nest in yellow jessamine against a rattlesnake. Critics in Audubon’s day doubted that a rattlesnake would climb to a nest.'],
    '047':['Plate 47','The Ruby-throated Humming Bird','Male, female and young, as the plate names them, among the flowers of a trumpet vine.'],
    '061':['Plate 61','The Great Horned Owl','A pair, drawn life size, as every bird in the book is, on a lichened branch.'],
    '062':['Plate 62','The Passenger Pigeon','A pair, one passing food to the other. In Audubon’s day their flocks were counted in millions; the last, Martha, died in the Cincinnati Zoo on 1 September 1914.'],
    '066':['Plate 66','The Ivory-billed Woodpecker','A male, with the red crest, and two females, at work on a dead branch. The last sighting that all agree on was in Louisiana in 1944.'],
    '081':['Plate 81','The Fish Hawk, or Osprey','An osprey rising with a fish in its talons, over a low shore far below.'],
    '102':['Plate 102','The Blue Jay','Three jays, a male and two females as the plate names them, on a flowering branch.'],
    '121':['Plate 121','The Snowy Owl','A male and a female on a dead tree under a night sky.']
  };
  // In order (Object.keys would put 102 and 121 first, as numbers).
  const PLATES=['001','011','021','047','061','062','066','081','102','121'];
  // Each plate faces a printed page naming it: [plate as engraved, name, part, year, engraver].
  const NAMES={
    '001':['PLATE I','Great American Cock Male','Vulgo Wild Turkey',1,1827,'Engraved by W. H. Lizars, Edinburgh'],
    '011':['PLATE XI','The Bird of Washington','or Great American Sea Eagle',3,1827,'Engraved by R. Havell jun.'],
    '021':['PLATE XXI','The Mocking Bird','Plant, vulgo Yellow Jessamine; Rattlesnake',5,1827,'Engraved by R. Havell jun.'],
    '047':['PLATE XLVII','Ruby-throated Humming Bird','Plant, vulgo Trumpet Flower',10,1828,'Engraved by R. Havell jun.'],
    '061':['PLATE LXI','Great Horned Owl','',12,1829,'Engraved by R. Havell jun.'],
    '062':['PLATE LXII','Passenger Pigeon','',12,1829,'Engraved by R. Havell jun.'],
    '066':['PLATE LXVI','Ivory-billed Woodpecker','',13,1829,'Engraved by R. Havell jun.'],
    '081':['PLATE LXXXI','Fish Hawk','or Osprey',17,1830,'Engraved by R. Havell jun.'],
    '102':['PLATE CII','Blue Jay','',21,1830,'Engraved by R. Havell jun.'],
    '121':['PLATE CXXI','Snowy Owl','',25,1831,'Engraved by R. Havell']
  };
  const DRAWN={
    'paste-front':['The front pastedown','Ex libris','The library’s bookplate.'],
    'b-title':['The title page','The Birds of America','From original drawings by John James Audubon: ten of its plates, in facsimile.'],
    colophon:['The colophon','The Birds of America','How the book was made.'],
    'paste-back':['The back pastedown','Finis','The end.']
  };
  for(const key of PLATES)DRAWN[`about-${key}`]=[`Facing plate ${Number(key)}`,FOLIOS[key][1],'The page that faces the plate: the plates were printed on one side of the sheet only.'];
  // The faces of the leaves that turn, front then back of each: each plate opens with its name on the left.
  const FACES=['cover','paste-front','b-title',...PLATES.flatMap(key=>[`about-${key}`,key]),'colophon'];
  const INK='#1d1a16',SEPIA='#5b4632',PAPER='#f1ead9';

  // Whatman's wove paper: smooth, a warm white, faintly foxed, with no laid lines.
  function paper(c,w,h,seed=1){
    c.fillStyle=PAPER;c.fillRect(0,0,w,h);
    let s=seed*9301+49297;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
    for(let i=0;i<40;i++){const x=rnd()*w,y=rnd()*h,r=60+rnd()*200,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rnd()<.5?'170,140,96':'255,252,242'},${.03+rnd()*.05})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
    for(let i=0;i<w*h/9000;i++){c.fillStyle=`rgba(150,105,55,${.05+rnd()*.12})`;c.beginPath();c.arc(rnd()*w,rnd()*h,.7+rnd()*1.8,0,Math.PI*2);c.fill()}
    const edge=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.75);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(1,'rgba(120,92,52,.18)');c.fillStyle=edge;c.fillRect(0,0,w,h);
  }
  // A feather, drawn in a few strokes, for the title page and the ends.
  function feather(c,x,y,size,ink=SEPIA){
    c.save();c.translate(x,y);c.rotate(-.5);c.strokeStyle=ink;c.lineCap='round';
    c.lineWidth=size*.05;c.beginPath();c.moveTo(0,size);c.quadraticCurveTo(size*.06,0,0,-size);c.stroke();
    c.lineWidth=size*.018;for(let t=-.85;t<.9;t+=.07){const y0=t*size,len=size*.34*(1-Math.abs(t)*.55);for(const side of [-1,1]){c.beginPath();c.moveTo(size*.02,y0);c.quadraticCurveTo(side*len*.6,y0-size*.05,side*len,y0-size*.16);c.stroke()}}
    c.restore();
  }
  function rule(c,x0,x1,y,ink=INK){c.strokeStyle=ink;c.lineWidth=2;c.beginPath();c.moveTo(x0,y);c.lineTo(x1,y);c.stroke()}

  const AUDUBON={id:'audubon',base:'assets/audubon/',manifestFile:'audubon.json',aspect:1780/1190,FOLIOS,DRAWN,FACES,
    header:'JOHN JAMES AUDUBON · THE BIRDS OF AMERICA, 1827–1838',label:'The Birds of America, a facsimile',source:'The Birds of America, London, 1827–1838: the Bibliothèque nationale de France’s copy.',
    coverCard:['The Birds of America','A facsimile in green morocco, gilt. Turn the cover to open it.'],
    font:{family:'Audubon Garamond',url:'assets/fonts/cormorant-garamond-latin-500-normal.woff2'},
    binding:{leather:0x23402c,edges:0xd8b866},
    paper,
    painters({lines,fontFamily}){
      const about=key=>(c,w,h)=>{const [plate,name,sub,part,year,engraver]=NAMES[key];paper(c,w,h,Number(key)+3);
        c.fillStyle=INK;c.textAlign='center';c.font=`40px ${fontFamily()}`;c.fillText(`No. ${part}`,w/2,h*.2);
        rule(c,w*.38,w*.62,h*.2+34);
        c.font=`66px ${fontFamily()}`;c.fillText(plate,w/2,h*.36);
        c.font=`italic 62px ${fontFamily()}`;let y=lines(c,name,w/2,h*.36+110,w-260,72);
        if(sub){c.font=`italic 40px ${fontFamily()}`;y=lines(c,sub,w/2,y+20,w-300,52)}
        feather(c,w/2,Math.max(y+170,h*.62),80);
        c.font=`34px ${fontFamily()}`;c.fillText('Drawn from nature by John J. Audubon',w/2,h*.8);c.fillText(engraver,w/2,h*.8+50);
        c.fillStyle=SEPIA;c.font=`italic 32px ${fontFamily()}`;c.fillText(`issued ${year}`,w/2,h*.8+110)};
      const out={
        'paste-front':(c,w,h)=>{paper(c,w,h,2);const bw=w*.5,bh=h*.22,x=(w-bw)/2,y=h*.34;c.strokeStyle=INK;c.lineWidth=4;c.strokeRect(x,y,bw,bh);c.lineWidth=1.4;c.strokeRect(x+12,y+12,bw-24,bh-24);
          c.fillStyle=INK;c.textAlign='center';c.font=`italic 44px ${fontFamily()}`;c.fillText('Ex libris',w/2,y+bh*.36);c.font=`40px ${fontFamily()}`;c.fillText('THE LIBRARY',w/2,y+bh*.6);c.fillText('AFTER DARK',w/2,y+bh*.6+46);feather(c,w/2,y+bh+110,60)},
        'b-title':(c,w,h)=>{paper(c,w,h,5);
          c.fillStyle=INK;c.textAlign='center';c.font=`50px ${fontFamily()}`;c.fillText('THE',w/2,h*.17);
          c.font=`100px ${fontFamily()}`;c.fillText('BIRDS',w/2,h*.17+110);c.font=`50px ${fontFamily()}`;c.fillText('OF',w/2,h*.17+180);c.font=`100px ${fontFamily()}`;c.fillText('AMERICA;',w/2,h*.17+290);
          c.font=`italic 40px ${fontFamily()}`;c.fillText('from original drawings by',w/2,h*.43);c.font=`58px ${fontFamily()}`;c.fillText('John James Audubon',w/2,h*.43+76);
          feather(c,w/2,h*.6,90);
          c.font=`italic 38px ${fontFamily()}`;c.fillText('ten of its plates, in facsimile',w/2,h*.72);
          c.font=`34px ${fontFamily()}`;c.fillText('London: published by the author, 1827–1838',w/2,h*.77);c.fillStyle=SEPIA;c.font=`34px ${fontFamily()}`;c.fillText('FOR THE LIBRARY AFTER DARK',w/2,h*.85)},
        colophon:(c,w,h)=>{paper(c,w,h,7);
          c.fillStyle=SEPIA;c.font=`120px ${fontFamily()}`;c.textAlign='left';c.fillText('T',120,300);
          c.fillStyle=INK;c.font=`34px ${fontFamily()}`;let y=232;
          y=lines(c,'he Birds of America is 435 plates, every bird in it drawn life size, on sheets of double elephant paper about thirty-nine inches by twenty-six. It came out in eighty-seven parts of five plates each, from 1827 to 1838, to subscribers who paid by the part.',200,y,w-320,48);
          c.textAlign='left';y=lines(c,'Audubon, who was born in Saint-Domingue in 1785 and grew up in France, drew the birds in America from birds he had shot and wired into life-like poses. The plates were engraved, printed and coloured by hand in London by Robert Havell junior, after W. H. Lizars of Edinburgh had done the first ten. The words were published apart, as the Ornithological Biography, at Edinburgh from 1831 to 1839, so that the plates were a book of pictures alone.',120,y+30,w-240,48);
          y=lines(c,'About two hundred sets are thought to have been made; about 120 complete sets are known today.',120,y+30,w-240,48);
          c.font=`italic 32px ${fontFamily()}`;y=lines(c,'This facsimile, made for the library, holds ten of the plates, from photographs in the public domain on Wikimedia Commons of the copy in the Bibliothèque nationale de France; each is credited beneath it. Its leaves are board, so that they stay stiff as they turn.',120,y+30,w-240,46);
          feather(c,w/2,Math.min(h-180,y+110),60)},
        'paste-back':(c,w,h)=>{paper(c,w,h,11);feather(c,w/2,h*.44,80);c.fillStyle=INK;c.textAlign='center';c.font=`64px ${fontFamily()}`;c.fillText('FINIS',w/2,h*.6)}
      };
      for(const key of PLATES)out[`about-${key}`]=about(key);
      return out;
    },
    // Green morocco over boards, with a gilt border of two fillets and a roll of leaves, a gilt eagle's feather at the
    // centre and the title above it: the kind of binding a subscriber had the parts bound in.
    paintCover(c,w,h,{fontFamily}){
      c.fillStyle='#23402c';c.fillRect(0,0,w,h);
      let s=17;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
      for(let i=0;i<w*h/180;i++){c.fillStyle=`rgba(${rnd()<.5?'8,20,12':'70,110,80'},${.05+rnd()*.1})`;c.fillRect(rnd()*w,rnd()*h,1+rnd()*2.5,1+rnd()*2.5)}
      const GOLD='#d8b866',DARK='#7a6024';
      const fillet=(x,y,ww,hh,lw)=>{c.strokeStyle=DARK;c.lineWidth=lw+3;c.strokeRect(x,y,ww,hh);c.strokeStyle=GOLD;c.lineWidth=lw;c.strokeRect(x,y,ww,hh)};
      fillet(36,36,w-72,h-72,4);fillet(56,56,w-112,h-112,2);
      c.fillStyle=GOLD;for(const [x0,y0,x1,y1,horizontal] of [[80,78,w-80,78,1],[80,h-78,w-80,h-78,1],[78,96,78,h-96,0],[w-78,96,w-78,h-96,0]]){const len=horizontal?x1-x0:y1-y0;for(let t=12;t<len-6;t+=26){const x=horizontal?x0+t:x0,y=horizontal?y0:y0+t;c.beginPath();c.ellipse(x,y,horizontal?9:4,horizontal?4:9,0,0,Math.PI*2);c.fill()}}
      fillet(104,104,w-208,h-208,2);
      feather(c,w/2,h*.6,w*.16,GOLD);
      c.fillStyle=GOLD;c.textAlign='center';c.font=`64px ${fontFamily()}`;c.fillText('THE BIRDS',w/2,h*.22);c.fillText('OF AMERICA',w/2,h*.22+72);
      c.font=`italic 34px ${fontFamily()}`;c.fillText('Audubon',w/2,h*.22+130);
    }
  };
  window.AUDUBON_BOOK=AUDUBON;
  window.createAudubonBook=options=>window.createFineBook(options,AUDUBON);
})();
