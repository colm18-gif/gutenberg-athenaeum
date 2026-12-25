// The Art of the Messer, a facsimile: the book open on the stand in the Fighting School (combat-room.js), asked for by the
// owner on 25 December 2026 after a modern study of it. Johannes Lecküchner, a priest who fenced, finished this first
// version in 1478 (Heidelberg University Library, Cod. Pal. germ. 430); a second, with drawings, is in Munich. Twelve
// pages from Heidelberg's photographs, in the public domain on Wikimedia Commons (scripts/fetch-book-pages.mjs,
// assets/fight), as real openings, with a title page and a colophon, on thick board leaves (fine-books.js). Every word of
// his given here was read off the photographs. The whole book is a button away (whole-book.js).
(function(){
  'use strict';
  const FOLIOS={
    '001v':['Folio 1 verso','The arms of the Count Palatine','A man in half armour holds a red pennon and the arms of the Counts Palatine of the Rhine: the lion of the Palatinate and the lozenges of Bavaria. The book was made for Philip, the Elector. The man’s sallet and laminated skirt are what was worn that year.'],
    '002r':['Folio 2 recto','The beginning','“Das ist herr hansen lecküchners von Nürenberg künst vnd zedl ym messer”: this is Master Hans Lecküchner of Nuremberg’s art, and his verses, of the messer. The large writing is the verse, to be learnt by heart. It opens by asking whether you mean to think about fighting with the messer at all.'],
    '004v':['Folio 4 verso','How to stand','The master says how to hold yourself: fight with the messer in one hand, and keep the other on your back. With the hand out of the way, it cannot be cut off.'],
    '005r':['Folio 5 recto','The six hidden cuts','He names them one by one: the Zornhaw or wrath cut, the Wecker, which wakes you up, the Entrüsthaw, the Zwinger, the Geferhaw and the Wincker. Below, in the large hand, come the next pieces of the verse: the Pasteyn, or bastion, is the first word of them.'],
    '008v':['Folio 8 verso','Before, after, and at the same moment','“Vor vnd nach yndes hab acht”: mind the before and the after and the just-now. If the blades meet, feel whether his is soft or hard, and do the opposite.'],
    '009r':['Folio 9 recto','The war','“Oben nyden wartt der plös”: above, below, watch for the opening. There are four openings on a man, two up and two down. When the blades are crossed and both are working for one, the master calls it the krieg, the war.'],
    '015v':['Folio 15 verso','More of the Wecker','The commentary, in the small hand, goes through what he may do, and what you do then, and what he does about that.'],
    '016r':['Folio 16 recto','The Entrüsthaw','“Er entrüst nymbt was von oben dar kümptt”: the Entrüsthaw takes whatever comes down from above. It breaks the guard called Luginsland, the watch-tower, says the master. The two wooden scholars in the sand will show you.'],
    '045v':['Folio 45 verso','Breaks','Each paragraph begins “Item aber ein pruch”, another break: what to do if he has hold of your arm, and what to do if he knows what to do.'],
    '046r':['Folio 46 recto','A costly piece','“Da mit yn magst füren”: a lock on the arm with which you may lead a man about. The master calls it a fine piece. With it, he says, the man must creep into a sack by himself, if you want him to.'],
    '075v':['Folio 75 verso','Wrestling','He has thrown the messer aside, or lost it, and it has come to hips and heels.'],
    '076r':['Folio 76 recto','Luck','“Wil gelück des kanst genyssen”: if luck will have it, you may enjoy this one. If these pieces are to come off, says the master, some luck must be there too. It is not a thing that every fencing book admits.']
  };
  const PAGES=['001v','002r','004v','005r','008v','009r','015v','016r','045v','046r','075v','076r'];
  const DRAWN={
    'paste-front':['The front pastedown','Ex libris','The library’s bookplate.'],
    'b-title':['The title page','The Art of the Messer','Twelve pages, in facsimile. A messer is a knife; a langes messer is a knife about as long as a sword, sharp on one side.'],
    colophon:['The colophon','The Art of the Messer','How the book was made, and what became of it.'],
    'paste-back':['The back pastedown','Finis','The end.']
  };
  // An opening is a verso on the left and the next leaf's recto on the right.
  const FACES=['cover','paste-front','b-title',...PAGES,'colophon'];
  const INK='#2a1d14',RED='#96352a',PAPER='#eadfc4';
  function paper(c,w,h,seed=1){
    c.fillStyle=PAPER;c.fillRect(0,0,w,h);let s=seed*9301+49297;const rnd=()=>(s=(s*9301+49297)%233280)/233280;
    for(let y=6;y<h;y+=9){c.fillStyle='rgba(120,96,60,.05)';c.fillRect(0,y,w,1.4)}for(let x=40;x<w;x+=118){c.fillStyle='rgba(120,96,60,.07)';c.fillRect(x,0,2,h)}
    for(let i=0;i<34;i++){const x=rnd()*w,y=rnd()*h,r=60+rnd()*190,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rnd()<.5?'156,122,72':'255,250,234'},${.04+rnd()*.05})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
    const edge=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.75);edge.addColorStop(0,'rgba(0,0,0,0)');edge.addColorStop(1,'rgba(110,80,42,.2)');c.fillStyle=edge;c.fillRect(0,0,w,h)}
  // Two messers crossed, points up: one edge, a slab grip with rivets, and the Nagel out at the side.
  function knives(c,x,y,size,ink=INK){for(const s of [-1,1]){c.save();c.translate(x,y);c.scale(s,1);c.rotate(.62);c.scale(size/100,size/100);c.strokeStyle=c.fillStyle=ink;c.lineWidth=3;c.lineJoin='round';
    c.beginPath();c.moveTo(-7,30);c.lineTo(-7,-82);c.quadraticCurveTo(6,-76,9,-50);c.lineTo(8,30);c.closePath();c.stroke();c.fillRect(-26,30,52,6);c.beginPath();c.rect(-7,36,14,46);c.stroke();for(const q of [46,59,72]){c.beginPath();c.arc(0,q,2.4,0,7);c.fill()}c.restore()}}
  const MESSER={id:'messer',base:'assets/fight/',manifestFile:'fight.json',aspect:1540/1100,FOLIOS,DRAWN,FACES,
    header:'JOHANNES LECKÜCHNER · THE ART OF THE MESSER, 1478',label:'The Art of the Messer, a facsimile',source:'Heidelberg University Library, Cod. Pal. germ. 430.',
    coverCard:['The Art of the Messer','A facsimile in white pigskin over boards. Turn the cover to open it.'],
    font:{family:'Messer Garamond',url:'assets/fonts/cormorant-garamond-latin-500-normal.woff2'},
    binding:{leather:0xcdbd97,edges:0xcbb887},paper,
    painters({lines,fontFamily}){return {
      'paste-front':(c,w,h)=>{paper(c,w,h,2);const bw=w*.54,bh=h*.24,x=(w-bw)/2,y=h*.33;c.strokeStyle=INK;c.lineWidth=4;c.strokeRect(x,y,bw,bh);c.lineWidth=1.4;c.strokeRect(x+11,y+11,bw-22,bh-22);c.fillStyle=INK;c.textAlign='center';c.font=`italic 42px ${fontFamily()}`;c.fillText('Ex libris',w/2,y+bh*.36);c.font=`38px ${fontFamily()}`;c.fillText('THE LIBRARY',w/2,y+bh*.6);c.fillText('AFTER DARK',w/2,y+bh*.6+44)},
      'b-title':(c,w,h)=>{paper(c,w,h,5);c.fillStyle=RED;c.textAlign='center';c.font=`48px ${fontFamily()}`;c.fillText('THE ART OF THE',w/2,h*.17);c.font=`118px ${fontFamily()}`;c.fillText('MESSER',w/2,h*.17+118);c.fillStyle=INK;c.font=`italic 42px ${fontFamily()}`;c.fillText('written by',w/2,h*.345);c.font=`54px ${fontFamily()}`;c.fillText('Johannes Lecküchner',w/2,h*.345+66);c.font=`italic 38px ${fontFamily()}`;c.fillText('priest and fencer',w/2,h*.345+116);knives(c,w/2,h*.6,150);c.font=`38px ${fontFamily()}`;c.fillText('in the year 1478',w/2,h*.78);c.font=`italic 34px ${fontFamily()}`;c.fillText('twelve pages in facsimile',w/2,h*.78+52);c.fillStyle=RED;c.font=`32px ${fontFamily()}`;c.fillText('FOR THE LIBRARY AFTER DARK',w/2,h*.89)},
      colophon:(c,w,h)=>{paper(c,w,h,7);c.fillStyle=RED;c.textAlign='left';c.font=`116px ${fontFamily()}`;c.fillText('J',106,262);c.fillStyle=INK;c.font=`33px ${fontFamily()}`;
        let y=lines(c,'ohannes Lecküchner came from Nuremberg and was at the university of Leipzig in the 1450s. He became a priest, and in 1480 the parish priest of Herzogenaurach, where he died on the last day of 1482. In between he wrote the longest book there is on fighting with the messer.',170,206,w-280,46);
        c.textAlign='left';y=lines(c,'This is the earlier of his two manuscripts, finished in 1478 for Philip, Count Palatine of the Rhine. It has a coat of arms at the front, and after that nothing but words. The second, finished in January 1482, has more than four hundred drawings, and is in the Bavarian State Library in Munich.',106,y+26,w-212,46);
        c.textAlign='left';y=lines(c,'A messer is a knife. It had one edge, a grip of wood riveted on like a kitchen knife’s, and a nail at the side to save the knuckles. Townsmen and farmers wore one. His way of using it follows an older verse, for the long sword, by a master called Liechtenauer.',106,y+26,w-212,46);
        c.textAlign='left';c.font=`italic 31px ${fontFamily()}`;y=lines(c,'The pages are from Heidelberg University Library’s photographs, in the public domain on Wikimedia Commons; each is credited beneath it. The library’s readings of them are plain ones, and a scholar would do better.',106,y+26,w-212,43);knives(c,w/2,Math.min(h-150,y+110),80)},
      'paste-back':(c,w,h)=>{paper(c,w,h,11);knives(c,w/2,h*.44,110);c.fillStyle=INK;c.textAlign='center';c.font=`60px ${fontFamily()}`;c.fillText('FINIS',w/2,h*.62)}}},
    // White pigskin over beech boards, tooled blind, with two brass clasps: a German binding of the time, the library's own.
    paintCover(c,w,h,{fontFamily}){c.fillStyle='#cdbd97';c.fillRect(0,0,w,h);let s=23;const rnd=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<w*h/150;i++){c.fillStyle=`rgba(${rnd()<.55?'110,84,48':'240,230,200'},${.05+rnd()*.12})`;c.fillRect(rnd()*w,rnd()*h,1+rnd()*2.4,1+rnd()*2.4)}
      const tool='rgba(96,70,38,.62)';c.strokeStyle=tool;for(const [m,l] of [[34,3],[46,3],[112,3],[124,3]]){c.lineWidth=l;c.strokeRect(m,m,w-2*m,h-2*m)}
      const flower=(x,y,r)=>{c.lineWidth=2.4;for(let i=0;i<4;i++){c.beginPath();c.ellipse(x+Math.cos(i*Math.PI/2)*r*.5,y+Math.sin(i*Math.PI/2)*r*.5,r*.42,r*.26,i*Math.PI/2,0,7);c.stroke()}c.beginPath();c.arc(x,y,r*.16,0,7);c.stroke()};
      for(let x=79;x<w-50;x+=(w-158)/10){flower(x,79,24);flower(x,h-79,24)}for(let y=79+(h-158)/15;y<h-90;y+=(h-158)/15){flower(79,y,24);flower(w-79,y,24)}
      c.save();c.beginPath();c.rect(124,124,w-248,h-248);c.clip();c.lineWidth=3;for(let i=-12;i<24;i++){for(const k of [-1,1]){c.beginPath();c.moveTo(i*150,0);c.lineTo(i*150+k*h*.62,h);c.stroke()}}c.restore();
      c.fillStyle='#d6c7a2';c.fillRect(w*.2,h*.2,w*.6,h*.15);c.lineWidth=3;c.strokeRect(w*.2,h*.2,w*.6,h*.15);c.fillStyle='#4a3420';c.textAlign='center';c.font=`50px ${fontFamily()}`;c.fillText('THE ART OF',w/2,h*.265);c.fillText('THE MESSER',w/2,h*.265+56);
      for(const y of [h*.3,h*.7]){c.fillStyle='#a8854a';c.fillRect(w-62,y-24,62,48);c.strokeStyle='#5e4620';c.lineWidth=3;c.strokeRect(w-62,y-24,62,48);c.strokeStyle=tool}}
  };
  // The whole manuscript, as Heidelberg photographed it: leaf n verso is image 2n+10, and leaf n recto 2n+9.
  MESSER.whole={id:'messer',title:'The Art of the Messer',sub:'Johannes Lecküchner, 1478: all of it',pages:256,widths:[960,1280],file:'Kunst des Messerfechtens (Cod.Pal.Germ.430).pdf',hash:'d/df',
    commons:'https://commons.wikimedia.org/wiki/File:Kunst_des_Messerfechtens_(Cod.Pal.Germ.430).pdf',source:'Heidelberg University Library, Cod. Pal. germ. 430.',label:n=>`Image ${n} of the scan, of 256`,goLabel:'Go to an image of the scan',goPlaceholder:'1–256',start:12,
    marks:[['The binding',1],['The arms of the Count Palatine (1v)',12],['The beginning (2r)',13],['The six hidden cuts (5r)',19],['The war (9r)',27],['The Entrüsthaw (16r)',41],['The arm lock and the sack (46r)',101],['Luck (76r)',161],['The back of the binding',256]],
    pageFor:key=>/^\d{3}[rv]$/.test(key)?Number(key.slice(0,3))*2+(key[3]==='v'?10:9):null};
  window.MESSER_BOOK=MESSER;window.createMesserBook=options=>window.createFineBook(options,MESSER);
})();
