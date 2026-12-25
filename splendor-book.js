// Splendor Solis, a facsimile: the book on the stand in the Alchemist's Laboratory (alchemist-room.js, 25 December 2026).
// All twenty-two of its paintings, from the British Library's copy of 1582 (Harley MS 3469), photographs in the public
// domain on Wikimedia Commons (scripts/fetch-book-pages.mjs, assets/splendor). Each faces a drawn page that says what is in
// it, in the library's words, since the pages of text between them are left out; with a title page and a colophon, on thick
// board leaves (fine-books.js). What the paintings mean is not agreed, and the cards say so.
(function(){
  'use strict';
  // [where it comes in the book, name, what is painted]
  const PLATES={
    '002r':['The beginning','The arms of the art','Arma Artis, it says over the top: the arms of the art. The sun is on the shield and on the banner over it, and two men have stopped outside to talk about it. The borders are full of birds, and there is an ape at each bottom corner, which may be a comment.'],
    '004r':['The first treatise','The philosopher and his flask','He holds up a flask, and what comes out of the top is a scroll. It says to go and look for the natures of the four elements. He has his good coat on, which nobody ever wore to do this.'],
    '007r':['The second treatise','The knight on two fountains','One fountain runs into the other. The shield tells whoever can read it to make one water out of two waters. He has seven stars round his head, one for each metal.'],
    '010r':['The third treatise','The king and the queen','She stands on the moon and he stands in a fire, and neither of them seems to mind. The sun is gold and the moon silver, and so are they. They will be married as soon as the book can manage it.'],
    '013v':['The first parable','The hill','Two men are digging into a rock for ore. It is the most practical picture in the book, and the smallest thing in it is the work.'],
    '015r':['The second parable','The tree','A young man up a ladder hands down a branch, and the birds fly away. The crown is round the trunk, at the roots. Two philosophers stand below and discuss it, and do not hold the ladder.'],
    '016v':['The third parable','The drowning king','An old king in the river far behind calls out for help. The young one in front, with the orb and the sceptre, is what he will be when he has been got out and dried.'],
    '018r':['The fourth parable','The man in the mud','He is climbing out of the swamp, black, with one red arm and one white one. The queen with wings has brought him something to put on. The three colours are the three stages of the work, and he is all of them at once.'],
    '019v':['The fifth parable','Two heads and an egg','A person with two heads, a man’s and a woman’s, and a pair of wings, holds an egg in one hand and a target in the other. An egg has everything in it that it is going to need. It was also the usual name for the flask.'],
    '020v':['The sixth parable','The head of gold','He has cut a man to pieces in front of a very handsome building, and is keeping the head, which is gold. It is all meant for the best. What is taken apart can be put together better.'],
    '021v':['The seventh parable','The old man in the bath','An old man is being simmered until he is young again, with a dove on his head to show that it is working. The servant with the bellows has the only real job in the picture.'],
    '023r':['The seven flasks: Saturn','The child and the dragon','The first of seven flasks, each with a planet driving over it. Saturn has dragons to pull his carriage. In the glass a child is pouring something into a dragon. Below, people do what Saturn’s people do: dig, carry water, and go about on crutches.'],
    '024r':['The seven flasks: Jupiter','Three birds','Jupiter goes by behind peacocks. In the glass a red bird, a white one and a black one are fighting. Down in the street the lawyers and the clergy are at it as well.'],
    '025r':['The seven flasks: Mars','The bird with three heads','Mars has a wolf in front. The three birds have become one, with three crowned heads, and it is very still. Outside it is a war.'],
    '026r':['The seven flasks: the Sun','The dragon with three heads','The Sun drives his own horses. In the glass is a dragon with one white head, one red and one black. Round it people wrestle, fence and throw the stone, and a king and his court have come to watch.'],
    '027r':['The seven flasks: Mercury','The white queen','Mercury, with his staff, behind a cock and a hen. In the glass stands a queen in blue, with light all round her: the white stage, and half the work. In the street below they play the organ, look at the stars and do the accounts, all at one table.'],
    '028r':['The seven flasks: Venus','The peacock’s tail','Venus drives two doves, and Cupid takes aim at them. The flask is full of peacock: every colour there is, one after another, before it settles down. Below there is supper, a lute, dancing, and a couple under a tree who have not noticed any alchemy.'],
    '029r':['The seven flasks: the Moon','The red king','The Moon is drawn by two girls. In the last flask stands the king in red, and that is that: it is finished. Outside, everybody has gone fishing.'],
    '030v':['The fifth treatise','The black sun','The sun has a face, and is going down black into the hill. Nothing in the picture is alive except the border.'],
    '031v':['The sixth treatise','Children’s play','Making the stone, the book says, is no more than children’s play. Here are the children. The woman by the stove looks tired.'],
    '032v':['The seventh treatise','Women’s work','And otherwise it is women’s work: washing, boiling, wringing out, and hanging in the sun until it is white. It is exactly what the crow in the flask needs, and the woman at the tub could have told them.'],
    '033v':['The end','The red sun','The sun comes up red over the town, in front of the same dead tree. The book shuts on that, and does not say how much of it they got.']
  };
  const ORDER=['002r','004r','007r','010r','013v','015r','016v','018r','019v','020v','021v','023r','024r','025r','026r','027r','028r','029r','030v','031v','032v','033v'];
  const folio=k=>`Folio ${Number(k.slice(0,3))} ${k[3]==='v'?'verso':'recto'}`;
  const FOLIOS=Object.fromEntries(ORDER.map(k=>[k,[folio(k),PLATES[k][1],PLATES[k][2]]]));
  const DRAWN={
    'paste-front':['The front pastedown','Ex libris','The library’s bookplate.'],
    'b-title':['The title page','Splendor Solis','The splendour of the sun: all twenty-two of its paintings, in facsimile.'],
    colophon:['The colophon','Splendor Solis','Whose book it was said to be, and whose it was.'],
    'paste-back':['The back pastedown','Finis','The end.']
  };
  for(const k of ORDER)DRAWN[`about-${k}`]=[`Facing ${folio(k).toLowerCase()}`,PLATES[k][1],'A page of the library’s own, in place of the text.'];
  const FACES=['cover','paste-front','b-title',...ORDER.flatMap(k=>[`about-${k}`,k]),'colophon'];
  const INK='#2b2118',GOLD='#a87c2a',RED='#95382a';
  function paper(c,w,h,seed=1){c.fillStyle='#ece2cb';c.fillRect(0,0,w,h);let s=seed*9301+49297;const rnd=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<36;i++){const x=rnd()*w,y=rnd()*h,r=60+rnd()*200,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,`rgba(${rnd()<.5?'164,132,84':'255,251,238'},${.04+rnd()*.05})`);g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
    const e=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.4,w/2,h/2,Math.max(w,h)*.75);e.addColorStop(0,'rgba(0,0,0,0)');e.addColorStop(1,'rgba(112,84,46,.18)');c.fillStyle=e;c.fillRect(0,0,w,h)}
  function sun(c,x,y,r,ink=GOLD){c.strokeStyle=c.fillStyle=ink;c.lineWidth=r*.045;c.beginPath();c.arc(x,y,r*.52,0,7);c.stroke();for(let i=0;i<24;i++){const a=i*Math.PI/12;c.beginPath();if(i%2){c.moveTo(x+Math.cos(a)*r*.6,y+Math.sin(a)*r*.6);c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r)}else{c.moveTo(x+Math.cos(a-.07)*r*.58,y+Math.sin(a-.07)*r*.58);c.quadraticCurveTo(x+Math.cos(a+.1)*r*.8,y+Math.sin(a+.1)*r*.8,x+Math.cos(a)*r*1.12,y+Math.sin(a)*r*1.12);c.quadraticCurveTo(x+Math.cos(a+.02)*r*.78,y+Math.sin(a+.02)*r*.78,x+Math.cos(a+.07)*r*.58,y+Math.sin(a+.07)*r*.58)}c.stroke()}
    c.lineWidth=r*.035;for(const s of [-1,1]){c.beginPath();c.arc(x+s*r*.18,y-r*.1,r*.07,0,7);c.stroke();c.beginPath();c.arc(x+s*r*.18,y-r*.14,r*.14,Math.PI*1.15,Math.PI*1.85);c.stroke()}c.beginPath();c.moveTo(x-r*.02,y-r*.1);c.lineTo(x-r*.07,y+r*.1);c.lineTo(x+r*.04,y+r*.11);c.stroke();c.beginPath();c.arc(x,y+r*.14,r*.13,.25,Math.PI-.25);c.stroke()}
  function rule(c,w,h){c.strokeStyle=GOLD;c.lineWidth=5;c.strokeRect(58,58,w-116,h-116);c.lineWidth=1.6;c.strokeRect(74,74,w-148,h-148)}
  const SPLENDOR={id:'splendor',base:'assets/splendor/',manifestFile:'splendor.json',aspect:1580/1040,FOLIOS,DRAWN,FACES,
    header:'SPLENDOR SOLIS, 1582',label:'Splendor Solis, a facsimile',source:'The British Library, Harley MS 3469.',
    coverCard:['Splendor Solis','A facsimile in blue goatskin, gilt. Turn the cover to open it.'],
    font:{family:'Splendor Garamond',url:'assets/fonts/cormorant-garamond-latin-500-normal.woff2'},binding:{leather:0x2f4560,edges:0xd8b866},paper,
    painters({lines,fontFamily}){const out={
      'paste-front':(c,w,h)=>{paper(c,w,h,2);const bw=w*.54,bh=h*.24,x=(w-bw)/2,y=h*.33;c.strokeStyle=INK;c.lineWidth=4;c.strokeRect(x,y,bw,bh);c.fillStyle=INK;c.textAlign='center';c.font=`italic 42px ${fontFamily()}`;c.fillText('Ex libris',w/2,y+bh*.36);c.font=`38px ${fontFamily()}`;c.fillText('THE LIBRARY',w/2,y+bh*.6);c.fillText('AFTER DARK',w/2,y+bh*.6+44)},
      'b-title':(c,w,h)=>{paper(c,w,h,5);rule(c,w,h);sun(c,w/2,h*.3,170);c.fillStyle=RED;c.textAlign='center';c.font=`92px ${fontFamily()}`;c.fillText('SPLENDOR',w/2,h*.55);c.fillText('SOLIS',w/2,h*.55+94);c.fillStyle=INK;c.font=`italic 40px ${fontFamily()}`;c.fillText('the splendour of the sun',w/2,h*.68);c.font=`34px ${fontFamily()}`;c.fillText('twenty-two paintings, 1582',w/2,h*.78);c.fillStyle=GOLD;c.font=`30px ${fontFamily()}`;c.fillText('FOR THE LIBRARY AFTER DARK',w/2,h*.88)},
      colophon:(c,w,h)=>{paper(c,w,h,7);c.fillStyle=RED;c.textAlign='left';c.font=`110px ${fontFamily()}`;c.fillText('N',104,254);c.fillStyle=INK;c.font=`33px ${fontFamily()}`;let y=lines(c,'obody knows who wrote it. It was given out as the work of Salomon Trismosin, who was said to have taught Paracelsus, and who was probably made up. The oldest copy, in Berlin, was painted in the early 1530s; there are others in Paris, Nuremberg and Kassel.',190,206,w-300,46);
        c.textAlign='left';y=lines(c,'This one is in the British Library, Harley manuscript 3469, and is dated 1582. The gold is real, which is more than was ever said for the recipe.',104,y+26,w-208,46);c.textAlign='left';y=lines(c,'It does have a recipe in it, of a kind. The black, the white and the red come round again and again, and the peacock comes between. What anybody did with it is another matter.',104,y+26,w-208,46);
        c.textAlign='left';c.font=`italic 31px ${fontFamily()}`;y=lines(c,'The paintings are from the British Library’s photographs, in the public domain on Wikimedia Commons; each is credited beneath it. The pages of German between them have been left out, and the library has written its own.',104,y+26,w-208,43);sun(c,w/2,Math.min(h-190,y+130),84)},
      'paste-back':(c,w,h)=>{paper(c,w,h,11);sun(c,w/2,h*.42,120);c.fillStyle=INK;c.textAlign='center';c.font=`58px ${fontFamily()}`;c.fillText('FINIS',w/2,h*.62)}};
      ORDER.forEach((k,i)=>out[`about-${k}`]=(c,w,h)=>{paper(c,w,h,i+20);rule(c,w,h);c.textAlign='center';c.fillStyle=GOLD;c.font=`34px ${fontFamily()}`;c.fillText(PLATES[k][0],w/2,h*.17);c.fillStyle=RED;c.font=`62px ${fontFamily()}`;let y=lines(c,PLATES[k][1],w/2,h*.17+88,w-260,68);c.fillStyle=INK;c.font=`37px ${fontFamily()}`;y=lines(c,PLATES[k][2],w/2,y+50,w-250,53);sun(c,w/2,Math.max(y+130,h*.8),70)});return out},
    paintCover(c,w,h,{fontFamily}){c.fillStyle='#2f4560';c.fillRect(0,0,w,h);let s=31;const rnd=()=>(s=(s*9301+49297)%233280)/233280;for(let i=0;i<w*h/170;i++){c.fillStyle=`rgba(${rnd()<.5?'10,18,30':'96,124,152'},${.05+rnd()*.1})`;c.fillRect(rnd()*w,rnd()*h,1+rnd()*2.5,1+rnd()*2.5)}const G='#d8b866';c.strokeStyle=G;for(const [m,l] of [[34,5],[52,2],[96,2]]){c.lineWidth=l;c.strokeRect(m,m,w-2*m,h-2*m)}
      c.fillStyle=G;for(let x=74;x<w-60;x+=(w-148)/14)for(const y of [74,h-74]){c.beginPath();c.arc(x,y,5,0,7);c.fill()}for(let y=74;y<h-60;y+=(h-148)/21)for(const x of [74,w-74]){c.beginPath();c.arc(x,y,5,0,7);c.fill()}
      sun(c,w/2,h*.42,200,G);c.fillStyle=G;c.textAlign='center';c.font=`66px ${fontFamily()}`;c.fillText('SPLENDOR SOLIS',w/2,h*.74)}
  };
  window.SPLENDOR_BOOK=SPLENDOR;window.createSplendorBook=options=>window.createFineBook(options,SPLENDOR);
})();
