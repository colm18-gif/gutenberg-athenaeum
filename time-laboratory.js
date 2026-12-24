// The Time Laboratory (23 December 2026, the owner's wish: the emptiest room in the library, a hall 72 m by 30 with its
// books and little else). Now a laboratory 28 m by 20 (game.js's theme room `wells`, x 206–234, z 100–120), furnished from
// H. G. Wells's stories. In the middle stands the Time Machine, before a great window in the south wall. Its starting lever
// (or its saddle, which is a place to watch from) sends the window, not the reader, through the ages: night following day,
// the blue greyness, the year 802,701 with the White Sphinx, the red beach and its crabs, the eclipse more than thirty
// million years on, and home. It takes seventy-two seconds; the stopping lever turns back at any time.
//
// Everything the window shows is worked out from the time alone (`pose`), by one shader over four drawn pictures: no files
// and no lights. Night and day never change faster than about one and a half times a second, and a reader who asks for
// less motion sees no blinking at all. Every quotation (`QUOTES`) is checked against its book by time-laboratory.test.cjs.
//
// The secret: Weena's two white flowers. A reader who has been as far as 802,701 finds them on the bench when the
// laboratory comes back, for good (athenaeum-time-flowers; ?flowers shows them).
(function(){
  'use strict';
  const QUOTES={
    machine:[35,'Parts were of nickel, parts of ivory, parts had certainly been filed or sawn out of rock crystal'],
    dials:[35,'One dial records days, and another thousands of days, another millions of days, and another thousands of millions'],
    bars:[35,'the twisted crystalline bars lay unfinished upon the bench beside some sheets of drawings'],
    model:[35,'was seen as a ghost for a second perhaps, as an eddy of faintly glittering brass and ivory; and it was gone'],
    camphor:[35,'the odour of camphor was unmistakable'],
    flowers:[35,'to witness that even when mind and strength had gone, gratitude and a mutual tenderness still lived on in the heart of man'],
    invisible:[5230,'an empty sleeve'],
    cypher:[5230,'It’s all cypher'],
    cylinder:[36,'Something within the cylinder was unscrewing the top!'],
    redweed:[36,'grew with astonishing vigour and luxuriance'],
    egg:[27365,'worked into the shape of an egg and brilliantly polished'],
    sphere:[1013,'this incredible substance was made!'],
    accelerator:[1743,'Nothing. A slight feeling of exhilaration, perhaps. Nothing more.'],
    littlewars:[3691,'capable of hitting a toy soldier nine times out of ten at a distance of nine yards']
  };
  const SOURCE={35:'The Time Machine, 1895',5230:'The Invisible Man, 1897',36:'The War of the Worlds, 1898',27365:'The Crystal Egg, in Tales of Space and Time, 1899',1013:'The First Men in the Moon, 1901',1743:'The New Accelerator, in Twelve Stories and a Dream, 1903',3691:'Little Wars, 1913'};
  // title, text (with % for the quotation), and the word on the prompt
  const CARDS={
    machine:['The Time Machine','The Time Traveller’s guests saw it by lamplight, not quite finished. “%.” Its rider sits in the saddle, with one lever for starting and one for stopping. Press the first, and watch the window.'],
    dials:['The four dials','“%.” When he came to look at them on his way out of the year 802,701, the thousands hand was sweeping round as fast as the seconds hand of a watch.'],
    bars:['Quartz bars and sheets of drawings','When the guests were shown into the laboratory, “%”. One of them took a bar up for a better look at it.'],
    model:['The little model','A machine no larger than a small clock, on an octagonal table. The Psychologist’s finger was put to the lever: it “%”. When he recovered, he looked under the table.'],
    camphor:['A sealed jar, and a box of matches','From a glass case in the Palace of Green Porcelain, a museum gone to ruin. He took the jar for paraffin wax and smashed it, but “%”. It burns with a bright flame, and the Morlocks were afraid of fire.'],
    flowers:['Two white flowers','Weena put them in his pocket. He laid them on the table before his guests, and the Medical Man could not tell their natural order. The story ends with them, shrivelled now, and brown and flat and brittle, “%”.'],
    invisible:['The stranger from the Coach and Horses','A dressing-gown, a hat, blue spectacles, and bandages with nobody inside them. When Cuss, the village doctor of Iping, went to look at him he saw “%”, and then something pinched his nose.'],
    cypher:['Three volumes of notes','Griffin’s own record of how it was done. Cuss had hoped to read them: “%, Bunting,” he told the vicar. The secret went no further than the landlord of a little inn near Port Stowe, who cannot read it either.'],
    cylinder:['The cylinder on Horsell Common','A model, much smaller than life: the first of them was some thirty yards across. Ogilvy the astronomer stood by the pit and saw the end begin to turn. “%”'],
    redweed:['The red weed','Seed that came with the Martians, by design or by accident. It “%”, choked the Thames, and then withered as quickly as it had spread, killed by the same earthly bacteria as its masters.'],
    egg:['The crystal egg','A mass of crystal, “%”, from Mr Cave’s dirty little shop near Seven Dials. Held in the dark at the right angle it showed a wide valley under two small moons, and now and then a face with very large eyes, looking back.'],
    sphere:['Mr Cavor’s sphere','Glass within and steel without, with blinds of Cavorite. Shut them all and no gravitation can reach you; open the one that faces the Moon, and you fall towards it. “On the 14th of October, 1899, %”'],
    accelerator:['The New Accelerator','Professor Gibberne’s green phial. It makes the drinker live many hundreds of times faster, so that all the rest of the world seems to stand still.'],
    littlewars:['Little Wars','Wells’s own rules for a war with toy soldiers, played on the floor with a spring gun, “%”. He ends the book by saying how much better it is than the real thing.']
  };
  // Words shown as the window goes by: [second, book, words].
  const STAGES=[
    [2.2,35,'night followed day like the flapping of a black wing'],
    [11.5,35,'I saw trees growing and changing like puffs of vapour, now brown, now green; they grew, spread, shivered, and passed away'],
    [18.6,35,'It was of white marble, in shape something like a winged sphinx, but the wings, instead of being carried vertically at the sides, were spread so that it seemed to hover'],
    [25,35,'the west was flaming gold, touched with some horizontal bars of purple and crimson'],
    [31.5,35,'the sun had ceased to set—it simply rose and fell in the west, and grew ever broader and more red'],
    [38.5,35,'what I had taken to be a reddish mass of rock was moving slowly towards me'],
    [50.5,35,'the huge red-hot dome of the sun had come to obscure nearly a tenth part of the darkling heavens'],
    [56.5,35,'All the sounds of man, the bleating of sheep, the cries of birds, the hum of insects, the stir that makes the background of our lives—all that was over'],
    [64.2,35,'The hands spun backward upon the dials']
  ];
  const T={start:1.2,fused:10,garden:18,leave:30,beach:37,stride:48,last:51,back:63,home:72};
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),ramp=(t,a,b)=>{const u=clamp((t-a)/(b-a));return u*u*(3-2*u)},mix=(a,b,u)=>a+(b-a)*u,mix3=(a,b,u)=>a.map((v,i)=>mix(v,b[i],u));
  const HORIZON=.36;

  // Days gone by, counted slowly at first and never more than about 1.6 a second.
  function cycles(t){const u=clamp((t-T.start)/8.8);return 8.8*(.22*u+.68*u*u)}
  const NIGHT={top:[.012,.02,.06],low:[.05,.075,.15],land:[.3,.36,.52]},DAY={top:[.2,.42,.72],low:[.68,.8,.88],land:[1,1,.95]},GREY={top:[.05,.12,.34],low:[.22,.36,.62],land:[.5,.58,.75]},
    EVENING={top:[.13,.14,.34],low:[1.0,.62,.2],land:[1.0,.82,.6]},RED={top:[.13,.014,.014],low:[.5,.055,.018],land:[.82,.5,.42]},LAST={top:[.035,.006,.01],low:[.3,.028,.016],land:[.5,.36,.36]},BLACK={top:[0,0,.002],low:[.004,.004,.008],land:[.035,.035,.05]};
  const blend=(a,b,u)=>({top:mix3(a.top,b.top,u),low:mix3(a.low,b.low,u),land:mix3(a.land,b.land,u)});
  // What the window shows at second t of the journey (0 and T.home are tonight). calm: no blinking of days and nights.
  function pose(t,calm=false){
    t=clamp(t,0,T.home);
    const p={t,stars:1,moon:1,moonX:.78,moonY:.8,sunX:-1,sunY:0,sunR:.03,sunA:0,sunCol:[1,.86,.55],band:0,bandY:.6,now:1,garden:0,beach:0,rush:0,era:0,snow:0,flakes:0,crabs:0,eclipse:0,room:1,hands:0,label:'TONIGHT'};
    let sky=NIGHT;
    if(t>=T.back){
      const u=(t-T.back)/(T.home-T.back),h=ramp(t,T.home-1.6,T.home);
      sky=blend(blend(LAST,GREY,ramp(t,T.back,T.back+2.2)),NIGHT,h);p.band=ramp(t,T.back+1,T.back+3)*(1-ramp(t,T.home-2.6,T.home-.8));p.bandY=.62+Math.sin((T.home-t)*1.4)*.12;
      p.now=ramp(t,T.home-3,T.home-.6);p.beach=1-ramp(t,T.back,T.back+2.4);p.garden=ramp(t,T.back+1.6,T.back+3.2)*(1-ramp(t,T.back+4,T.back+6));p.rush=ramp(t,T.back+.6,T.back+2)*(1-ramp(t,T.home-3,T.home-1));p.era=(T.home-t)*.7;
      p.stars=h;p.moon=h;p.room=mix(.45,1,h);p.hands=-(1-u)*9;p.label=t>T.home-1.4?'TONIGHT':'RETURNING';
    }else if(t<T.garden){
      const c=cycles(t),frac=c%1,fuse=calm?ramp(t,1.5,3.5):ramp(t,6.4,T.fused),day=calm?0:.5-.5*Math.cos(c*Math.PI*2),arrive=ramp(t,T.garden-2,T.garden);
      sky=blend(blend(blend(NIGHT,DAY,day),GREY,fuse),EVENING,arrive);
      if(t>T.start&&!calm){p.sunA=clamp((day-.25)*3)*(1-fuse);p.sunX=mix(.02,.98,(frac-.25)/.5);p.sunY=HORIZON+Math.sin(clamp((frac-.25)/.5)*Math.PI)*.5;const m=(frac+.25)%1;p.moon=clamp((.75-day)*2)*(1-fuse);p.moonX=mix(1.03,.1,(m)/.5)*(m<.5?1:1);p.moonY=HORIZON+Math.sin(clamp(m/.5)*Math.PI)*.45}
      if(calm)p.moon=1-fuse;
      p.stars=(1-day)*(1-fuse);p.band=fuse*(1-arrive);p.bandY=.62+Math.sin(t*1.5)*.12;
      p.now=1-ramp(t,7.5,11);p.garden=ramp(t,T.garden-3.4,T.garden-.4);p.rush=ramp(t,8,10.5)*(1-ramp(t,T.garden-2.6,T.garden-.4));p.era=(t-8)*.75;p.snow=fuse*(1-arrive)*clamp(Math.sin(t*1.5+2)*1.4-.3);
      p.room=mix(1,.5,ramp(t,T.start,5));p.hands=c;p.label=t<T.start?'TONIGHT':t<6.4?'TOMORROW NIGHT':t<T.garden-.5?'':'A.D. 802,701';
      if(!p.label){const y=Math.round(Math.exp(mix(Math.log(2000),Math.log(802701),ramp(t,6,T.garden-.5))));p.label='A.D. '+y.toLocaleString('en-GB')}
    }else if(t<T.leave){
      const u=ramp(t,T.garden+3,T.leave);sky=blend(EVENING,blend(EVENING,NIGHT,.6),u);
      p.garden=1;p.now=0;p.stars=u*.6;p.moon=u;p.moonX=.2;p.moonY=.72;p.room=.55;p.hands=cycles(99);p.label='A.D. 802,701';p.sunA=1-ramp(t,T.garden,T.garden+5);p.sunX=.8;p.sunY=mix(HORIZON+.05,HORIZON-.05,ramp(t,T.garden,T.garden+5));p.sunR=.035;p.sunCol=[1,.72,.3];
    }else if(t<T.beach){
      const u=ramp(t,T.leave,T.leave+2),v=ramp(t,T.beach-3.2,T.beach);sky=blend(blend(blend(EVENING,NIGHT,.6),GREY,u),RED,v);
      p.now=0;p.stars=.6*(1-u);p.moon=1-u;p.moonX=.2;p.moonY=.72;p.band=u*(1-ramp(t,T.leave+3,T.leave+4.6));p.bandY=.6+Math.sin(t*1.5)*.1;p.garden=1-ramp(t,T.leave+.6,T.leave+2.6);p.beach=ramp(t,T.beach-2.6,T.beach-.2);p.rush=u*(1-v);p.era=t*.75;
      p.sunA=ramp(t,T.leave+3.4,T.leave+5);p.sunX=.68;p.sunR=mix(.05,.13,v);p.sunY=HORIZON+.03+Math.abs(Math.sin((t-T.leave)*1.3))*.12*(1-v);p.sunCol=[.95,.085,.022];p.room=.5;p.hands=cycles(99)+(t-T.leave)*2;p.label='MILLIONS OF DAYS';
    }else{
      const s=ramp(t,T.stride,T.last),dark=ramp(t,55.5,58.5)*(1-ramp(t,60.4,T.back)*.75);
      sky=blend(blend(RED,LAST,s),BLACK,dark);
      p.now=0;p.beach=1;p.stars=mix(.35,1,Math.max(s*.7,dark));p.moon=0;p.sunA=1;p.sunX=mix(.68,.62,s);p.sunY=HORIZON+mix(.03,.06,s);p.sunR=mix(.13,.25,s);p.sunCol=mix3([.95,.085,.022],[.8,.06,.016],s);
      p.crabs=ramp(t,T.beach,T.beach+1.5)*(1-ramp(t,T.stride,T.stride+1.6));p.snow=s*.8;p.flakes=ramp(t,T.last,T.last+2)*(1-ramp(t,T.back-1,T.back));
      p.eclipse=t<T.last+2?0:mix(0,1,ramp(t,T.last+2,58.4))+ramp(t,60,T.back+.4)*.32;p.room=mix(.5,.3,dark);p.hands=cycles(99)+14+(Math.min(t,T.last)-T.beach)*.4;
      p.label=t<T.stride?'THE FURTHER VISION':'MORE THAN THIRTY MILLION YEARS HENCE';
    }
    p.top=sky.top;p.low=sky.low;p.land=sky.land;return p;
  }

  const VERT='varying vec2 vUv;varying vec3 vEye;uniform vec2 uSize;void main(){vUv=uv;vec3 e=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;vEye=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
  const FRAG=`
    varying vec2 vUv;varying vec3 vEye;
    uniform sampler2D tNow,tGarden,tBeach,tCrab;uniform vec3 uTop,uLow,uLand,uSunCol;uniform vec2 uSun,uMoon,uSize;
    uniform float uTime,uSunR,uSunA,uMoonA,uStars,uBand,uBandY,uNow,uGarden,uBeach,uRush,uEra,uSnow,uFlakes,uCrabs,uEclipse;
    float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    vec4 over(vec4 a,vec4 b){return vec4(mix(a.rgb,b.rgb,b.a),1.);}
    void main(){
      float asp=uSize.x/uSize.y;
      // the far things shift a little as the reader moves, as they would through a real window
      vec2 shift=vec2(clamp(vEye.x*.006,-.05,.05),0.);
      vec2 s=vUv+shift*1.0,g=vec2((vUv.x+shift.x*.7)*.9+.05,vUv.y);
      const float H=${HORIZON.toFixed(2)};
      float up=clamp((s.y-H)/(1.-H),0.,1.);
      vec3 c=mix(uLow,uTop,pow(up,.62));
      // the red beach's sky is black to the east (the left), bright by the sun
      c*=mix(1.,smoothstep(-.15,.75,s.x),max(uBeach-uRush,0.)*.92);
      // stars
      vec2 q=vec2(s.x*asp,s.y)*34.;vec2 id=floor(q);float h=hash(id);vec2 o=vec2(hash(id+7.1),hash(id+3.7))*.7+.15;
      float star=smoothstep(.075,.0,length(fract(q)-o))*step(.8,h)*(.4+.6*hash(id+1.3));
      c+=vec3(.85,.9,1.)*star*uStars*mix(1.,1.-smoothstep(.2,.7,s.x),max(uBeach-uRush,0.)*(1.-smoothstep(.3,1.,uStars)));
      // moon
      vec2 m=vec2((s.x-uMoon.x)*asp,s.y-uMoon.y);float md=length(m);c+=vec3(.9,.93,1.)*uMoonA*(smoothstep(.034,.03,md)*(1.-.18*noise(m*90.))+.10*exp(-md*9.));
      // the sun's belt
      float by=H+(uBandY-H)*2.*(1.-pow(abs(s.x-.5)*1.55,2.)),bd=abs(s.y-by);c+=vec3(1.,.74,.36)*uBand*(exp(-bd*70.)*.95+exp(-bd*11.)*.22)*step(H-.02,s.y);
      float mb=abs(s.y-by+.12+.03*sin(uTime*.9));c+=vec3(.6,.7,1.)*uBand*exp(-mb*46.)*.16;
      // the sun, and whatever passes before it
      vec2 d=vec2((s.x-uSun.x)*asp,s.y-uSun.y);float r=length(d),disc=smoothstep(uSunR+.004,uSunR-.004,r);
      vec2 e=d-vec2(mix(2.15,0.,min(uEclipse,1.))+max(uEclipse-1.,0.)*-1.4,.0)*uSunR;float bite=1.-smoothstep(uSunR*1.02-.004,uSunR*1.02+.004,length(e))*1.;bite*=step(.001,uEclipse);
      vec3 face=uSunCol*(1.25-.35*r/max(uSunR,.001));face*=.92+.12*noise(d*28.+uTime*.05);
      c=mix(c,face,disc*uSunA*(1.-bite));c+=uSunCol*uSunA*exp(-max(r-uSunR,0.)*7.)*.32*(1.-clamp(uEclipse,0.,1.)*.97)*step(uSunR,r);
      // land: one country melting into another
      float melt=noise(vec2(g.x*9.,g.y*7.+uEra*2.))*.5+noise(vec2(g.x*27.,g.y*20.-uEra*3.))*.25;
      vec4 a=texture2D(tNow,g),b=texture2D(tGarden,g),k=texture2D(tBeach,g);
      float hills=H-.03+.05*noise(vec2(g.x*3.+uEra*.7,1.))+.02*noise(vec2(g.x*11.,uEra));
      // buildings rising faint and fair, trees like puffs of vapour
      float cell=floor(g.x*22.),bh=hash(vec2(cell,floor(uEra+hash(vec2(cell,2.))))),life=sin(3.14159*fract(uEra+hash(vec2(cell,2.))));
      float tower=smoothstep(.012,0.,g.y-(hills+.30*bh*bh*life))*step(H-.02,g.y);c=mix(c,mix(c,uLow*1.25+.05,.55),tower*uRush*.65);
      float puff=smoothstep(.02,-.02,g.y-(hills+.02+.19*noise(vec2(g.x*19.,uEra*2.6))*noise(vec2(g.x*5.,uEra*1.7+9.))));
      vec3 leaf=mix(vec3(.10,.19,.06),vec3(.22,.13,.05),noise(vec2(g.x*13.,g.y*17.+uEra*3.)));leaf*=.75+.5*noise(vec2(g.x*41.,g.y*52.-uEra*5.));leaf=mix(leaf,vec3(.75,.8,.88),uSnow*.8)*(uLand*.9+.1);
      c=mix(c,leaf,puff*uRush);
      #define SHOW(w) smoothstep(melt-.12,melt+.12,(w)*1.1-.14)
      float wn=a.a*SHOW(uNow),wg=b.a*SHOW(uGarden),wk=k.a*SHOW(uBeach);
      c=mix(c,a.rgb*uLand+a.rgb*vec3(1.,.6,.25)*step(.9,a.r)*1.2*(1.-uLand.r),wn);c=mix(c,b.rgb*uLand,wg);
      vec3 sand=k.rgb;float white=uSnow*max(uBeach-uRush,0.);sand=mix(sand,vec3(.74,.68,.74),white*smoothstep(.2,.75,noise(g*vec2(14.,46.))*.8+.4*noise(g*vec2(70.,110.))));
      sand*=uLand;float glint=smoothstep(.10+uSunR*.7,0.,abs(g.x-uSun.x+.02*sin(g.y*160.+uTime*.6)))*step(g.y,H)*step(H-.10,g.y);sand+=uSunCol*glint*.33*uSunA*(1.-clamp(uEclipse,0.,1.));
      c=mix(c,sand,wk);
      // the crabs, in no hurry
      for(int i=0;i<4;i++){float f=float(i),sc=.10+.075*f,gait=sin(uTime*2.3+f*2.);vec2 at=vec2(fract(.16+f*.27+uTime*.0045*(mod(f,2.)*2.-1.)),H-.115-.062*f+.0025*gait);vec2 cu=vec2((g.x-at.x)/sc,(g.y-at.y)*uSize.y/uSize.x/sc*2.)+.5;cu.x+=.012*sin(uTime*2.3+f+cu.y*5.);
        if(cu.x>0.&&cu.x<1.&&cu.y>0.&&cu.y<1.){vec4 cr=texture2D(tCrab,cu);c=mix(c,cr.rgb*uLand,cr.a*uCrabs);}}
      // snow falling
      if(uFlakes>0.){for(int i=0;i<3;i++){float f=float(i)+1.;vec2 w=vec2(g.x*asp+.05*sin(uTime*.7+f)+uTime*.02*f,g.y+uTime*(.045+.025*f))*(17.-3.5*f);vec2 wi=floor(w);float fh=hash(wi+f*13.);vec2 fo=vec2(hash(wi+5.),hash(wi+9.))*.6+.2;c+=vec3(.8,.76,.8)*(uLand+.12)*smoothstep(.09,.02,length(fract(w)-fo))*step(.62,fh)*uFlakes*.8;}}
      // the whole of it like a coloured engraving behind old glass: duller, cut in fine lines where it is dark, varnished
      float lum=dot(c,vec3(.3,.59,.11));c=mix(c,vec3(lum)*vec3(1.08,1.,.86),.42);c=c/(1.+.35*lum);
      float cut=(vUv.y+.0035*sin(vUv.x*31.)+.002*sin(vUv.x*83.))*150.,fine=clamp(1.-fwidth(cut)*1.6,0.,1.);
      c*=1.-(.34*fine)*(1.-smoothstep(.25,.85,lum))*smoothstep(.35,.95,abs(fract(cut)*2.-1.));
      c*=vec3(1.,.95,.84)*mix(1.,.72,smoothstep(.35,.75,length((vUv-.5)*vec2(1.,.9))));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }`;

  // The four pictures behind the glass, drawn by the library. The sky is left clear; the horizon is at HORIZON.
  const seeded=s=>()=>{s=(s*16807)%2147483647;return (s-1)/2147483646};
  function drawTree(c,x,y,h,col,r){c.fillStyle=col;c.fillRect(x-h*.03,y-h*.5,h*.06,h*.5);for(let i=0;i<9;i++){c.beginPath();c.arc(x+(r()-.5)*h*.55,y-h*(.45+r()*.5),h*(.12+r()*.13),0,7);c.fill()}}
  function drawNow(c,W,H){const r=seeded(1895),hy=H*(1-HORIZON);c.clearRect(0,0,W,H);
    // Richmond Hill: the river's bend, roofs with lamps in the windows, the garden's own trees and wall.
    c.fillStyle='#33413e';c.beginPath();c.moveTo(0,hy+4);for(let x=0;x<=W;x+=20)c.lineTo(x,hy-10-14*Math.sin(x*.006)-r()*4);c.lineTo(W,H);c.lineTo(0,H);c.fill();
    c.fillStyle='#2b3a30';c.fillRect(0,hy+16,W,H);c.strokeStyle='#8fa4b4';c.lineWidth=13;c.beginPath();c.moveTo(W*.28,hy+22);c.bezierCurveTo(W*.42,hy+24,W*.6,hy+32,W*.5,hy+48);c.bezierCurveTo(W*.42,hy+64,W*.62,hy+70,W*.86,hy+62);c.stroke();
    for(let i=0;i<34;i++){const x=r()*W,y=hy+16+r()*50,w=16+r()*20;c.fillStyle='#3a3230';c.fillRect(x,y,w,14);c.fillStyle='#2a2322';c.beginPath();c.moveTo(x-3,y);c.lineTo(x+w/2,y-10);c.lineTo(x+w+3,y);c.fill();if(r()<.62){c.fillStyle='#ffd27a';c.fillRect(x+4+r()*(w-10),y+4,3.4,4.4)}}
    for(let i=0;i<70;i++)drawTree(c,r()*W,hy+34+r()*60,18+r()*20,['#1d2c20','#24361f','#2a3a28'][i%3],r);
    c.fillStyle='#243322';c.fillRect(0,hy+104,W,H);c.fillStyle='#5a3b30';c.fillRect(0,hy+100,W,22);c.strokeStyle='rgba(20,12,10,.5)';c.lineWidth=1;for(let y=hy+100;y<hy+122;y+=6){c.beginPath();c.moveTo(0,y);c.lineTo(W,y);c.stroke()}
    drawTree(c,W*.07,H,250,'#17221a',r);drawTree(c,W*.95,H,220,'#1a261b',r);for(let i=0;i<26;i++)drawTree(c,r()*W,H,40+r()*26,'#1c2a1c',r)}
  function drawGarden(c,W,H){const r=seeded(802701),hy=H*(1-HORIZON);c.clearRect(0,0,W,H);
    c.fillStyle='#7f8f74';c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=16)c.lineTo(x,hy-16-18*Math.sin(x*.005+1)-6*Math.sin(x*.021));c.lineTo(W,H);c.fill();
    // the Palace of Green Porcelain on the far hill, and great buildings among the trees
    c.fillStyle='#7fb09a';c.fillRect(W*.13,hy-52,130,36);c.fillStyle='#5f937e';for(let i=0;i<9;i++)c.fillRect(W*.13+6+i*14,hy-46,7,24);c.fillStyle='#93c4ae';for(const dx of [0,40,84,122]){c.beginPath();c.moveTo(W*.13+dx-7,hy-52);c.lineTo(W*.13+dx+2,hy-82);c.lineTo(W*.13+dx+11,hy-52);c.fill()}
    c.fillStyle='#b8ad96';for(const [x,w,h] of [[.36,70,40],[.44,44,58],[.83,88,42],[.91,40,64]]){c.fillRect(W*x,hy-h+16,w,h);c.fillStyle='#8d846f';for(let k=0;k<w-8;k+=11)c.fillRect(W*x+4+k,hy-h+24,5,h-14);c.fillStyle='#b8ad96';if(w>60){c.beginPath();c.arc(W*x+w/2,hy-h+16,w*.24,Math.PI,0);c.fill()}}
    const g=c.createLinearGradient(0,hy,0,H);g.addColorStop(0,'#74884f');g.addColorStop(1,'#3e5a2c');c.fillStyle=g;c.fillRect(0,hy+4,W,H);
    c.strokeStyle='#d9dfe2';c.lineWidth=15;c.beginPath();c.moveTo(0,hy+34);c.bezierCurveTo(W*.3,hy+20,W*.35,hy+58,W*.62,hy+44);c.bezierCurveTo(W*.8,hy+34,W*.9,hy+48,W,hy+36);c.stroke();
    for(let i=0;i<60;i++)drawTree(c,r()*W,hy+20+r()*52,14+r()*20,['#4d6b32','#5c7a3a','#6a7f3e','#3f5c30'][i%4],r);
    // the White Sphinx on its bronze pedestal, a silver birch at its shoulder
    const sx=W*.52,sy=hy+118;c.fillStyle='#4f7a68';c.fillRect(sx-92,sy-14,184,56);c.fillStyle='#3d6354';for(let i=0;i<4;i++)c.fillRect(sx-84+i*43,sy-6,36,40);c.fillStyle='#6b9582';c.fillRect(sx-98,sy-18,196,8);
    c.fillStyle='#efece2';c.beginPath();c.moveTo(sx-78,sy-18);c.quadraticCurveTo(sx-86,sy-54,sx-44,sy-58);c.quadraticCurveTo(sx+6,sy-64,sx+26,sy-74);c.quadraticCurveTo(sx+30,sy-42,sx+42,sy-34);c.lineTo(sx+84,sy-28);c.lineTo(sx+84,sy-18);c.fill();
    c.beginPath();c.ellipse(sx+36,sy-92,17,22,0,0,7);c.fill();c.beginPath();c.moveTo(sx+16,sy-104);c.quadraticCurveTo(sx+8,sy-74,sx+16,sy-62);c.lineTo(sx+32,sy-66);c.fill();
    c.fillStyle='#fbf9f2';for(const [dir,k] of [[-1,1],[1,.8]]){c.beginPath();c.moveTo(sx,sy-58);c.bezierCurveTo(sx+dir*50*k,sy-128,sx+dir*130*k,sy-126,sx+dir*168*k,sy-96);c.bezierCurveTo(sx+dir*120*k,sy-98,sx+dir*70*k,sy-76,sx+dir*18,sy-44);c.fill();c.strokeStyle='rgba(120,116,104,.5)';c.lineWidth=2;for(let i=1;i<6;i++){c.beginPath();c.moveTo(sx+dir*14*i*k,sy-56-4*i);c.quadraticCurveTo(sx+dir*(30+18*i)*k,sy-84-6*i,sx+dir*(40+24*i)*k,sy-90-3*i);c.stroke()}}
    c.fillStyle='#8c887c';c.fillRect(sx+30,sy-97,5,3);c.fillRect(sx+41,sy-97,5,3);c.strokeStyle='#a09b8d';c.lineWidth=2;c.beginPath();c.arc(sx+38,sy-88,7,.35,2.4);c.stroke();
    c.strokeStyle='#e9e6dc';c.lineWidth=5;c.beginPath();c.moveTo(sx+128,sy+42);c.quadraticCurveTo(sx+118,sy-30,sx+132,sy-110);c.stroke();c.fillStyle='rgba(126,150,70,.9)';for(let i=0;i<34;i++){c.beginPath();c.arc(sx+132+(r()-.5)*74,sy-112+(r()-.5)*84,5+r()*7,0,7);c.fill()}
    // rhododendrons, mauve and purple, and the lawn
    for(let i=0;i<30;i++){const x=(i/29)*W,near=Math.abs(x-sx)<190;if(near)continue;const y=H-6-r()*14,s=26+r()*26;c.fillStyle='#35502a';for(let k=0;k<7;k++){c.beginPath();c.arc(x+(r()-.5)*s*1.6,y-r()*s,s*.42,0,7);c.fill()}for(let k=0;k<14;k++){c.fillStyle=['#a878b8','#8a5aa8','#c49ad0'][k%3];c.beginPath();c.arc(x+(r()-.5)*s*1.8,y-r()*s*1.2,3+r()*3.4,0,7);c.fill()}}
    c.fillStyle='#fbfaf2';for(let i=0;i<9;i++){const x=sx-170+i*42+(r()-.5)*20,y=H-10-r()*18;c.fillRect(x-1,y,2,14);for(let k=0;k<5;k++){c.beginPath();c.arc(x+Math.cos(k*1.26)*4,y+Math.sin(k*1.26)*4,3,0,7);c.fill()}}}
  function drawBeach(c,W,H){const r=seeded(30),hy=H*(1-HORIZON);c.clearRect(0,0,W,H);
    const sea=c.createLinearGradient(0,hy,0,hy+70);sea.addColorStop(0,'#5a1410');sea.addColorStop(1,'#8a2018');c.fillStyle=sea;c.fillRect(0,hy,W,H-hy);c.strokeStyle='rgba(255,130,90,.16)';c.lineWidth=2;for(let i=0;i<16;i++){const y=hy+4+i*i*.42;c.beginPath();c.moveTo(0,y);for(let x=0;x<=W;x+=40)c.lineTo(x,y+Math.sin(x*.02+i)*1.6);c.stroke()}
    // the undulating hillocks inland, to the left
    c.fillStyle='#4a1a18';c.beginPath();c.moveTo(0,hy+40);for(let x=0;x<=W*.36;x+=14)c.lineTo(x,hy-34*(1-x/(W*.36))-7*Math.sin(x*.05)-4*Math.sin(x*.13)+6);c.lineTo(W*.4,hy+40);c.fill();
    c.fillStyle='#9a4a38';c.beginPath();c.moveTo(0,hy+34);for(let x=0;x<=W;x+=20)c.lineTo(x,hy+44+22*Math.sin(x*.004+.4)+5*Math.sin(x*.03));c.lineTo(W,H);c.lineTo(0,H);c.fill();
    c.strokeStyle='#e0a29c';c.lineWidth=6;c.beginPath();for(let x=0;x<=W;x+=20)c.lineTo(x,hy+44+22*Math.sin(x*.004+.4)+5*Math.sin(x*.03));c.stroke();
    for(let i=0;i<520;i++){c.fillStyle=['#7d3528','#b05a44','#8c3e2f','#6a2a22'][i%4];const y=hy+76+r()*(H-hy-76),s=2+(y-hy)*.03*r();c.beginPath();c.ellipse(r()*W,y,s*1.6,s,0,0,7);c.fill()}
    // harsh reddish rocks, the green growing on the side that faces the sun (the right)
    for(let i=0;i<20;i++){const x=(i*.137%1)*W,y=hy+82+(i*.31%1)*(H-hy-90),s=14+(y-hy)*.24*(.6+r()*.7);c.fillStyle='#6b2c24';c.beginPath();c.moveTo(x-s*1.3,y);c.lineTo(x-s*.7,y-s*.8);c.lineTo(x+s*.1,y-s);c.lineTo(x+s*.9,y-s*.55);c.lineTo(x+s*1.3,y);c.fill();c.fillStyle='#2f8a2c';c.beginPath();c.moveTo(x+s*.1,y-s);c.lineTo(x+s*.9,y-s*.55);c.lineTo(x+s*1.25,y-s*.05);c.lineTo(x+s*.75,y-s*.3);c.lineTo(x+s*.3,y-s*.7);c.fill();for(let k=0;k<5;k++){c.beginPath();c.ellipse(x+s*(.2+r()*.9),y-s*(.1+r()*.6),s*.13,s*.07,.5,0,7);c.fill()}}}
  function drawCrab(c,W,H){c.clearRect(0,0,W,H);const x=W/2,y=H*.55;c.strokeStyle='#5c1f18';c.lineCap='round';for(const d of [-1,1]){for(let i=0;i<4;i++){c.lineWidth=7;c.beginPath();c.moveTo(x+d*44,y+4);c.lineTo(x+d*(78+i*9),y-14+i*13);c.lineTo(x+d*(92+i*7),y+36+i*5);c.stroke()}
      c.lineWidth=12;c.beginPath();c.moveTo(x+d*42,y-6);c.lineTo(x+d*76,y-32);c.stroke();c.fillStyle='#8c3324';c.beginPath();c.ellipse(x+d*88,y-46,22,13,d*-.7,0,7);c.fill();c.fillStyle='rgba(0,0,0,.6)';c.beginPath();c.moveTo(x+d*90,y-46);c.lineTo(x+d*108,y-62);c.lineTo(x+d*98,y-46);c.fill();
      c.lineWidth=2;c.strokeStyle='#b0604a';c.beginPath();c.moveTo(x+d*12,y-26);c.quadraticCurveTo(x+d*30,y-66,x+d*62,y-64);c.stroke();c.strokeStyle='#5c1f18';c.lineWidth=4;c.beginPath();c.moveTo(x+d*14,y-24);c.lineTo(x+d*17,y-42);c.stroke();c.fillStyle='#ffc9a0';c.beginPath();c.arc(x+d*17,y-44,5,0,7);c.fill()}
    const g=c.createRadialGradient(x-12,y-18,6,x,y,64);g.addColorStop(0,'#b5503a');g.addColorStop(1,'#5a1d16');c.fillStyle=g;c.beginPath();c.ellipse(x,y,58,32,0,0,7);c.fill();c.fillStyle='#4f8a40';for(const [dx,dy,s] of [[-26,-10,8],[10,-16,6],[28,2,9],[-8,8,7]]){c.beginPath();c.ellipse(x+dx,y+dy,s*1.4,s*.7,.3,0,7);c.fill()}c.fillStyle='#8c3a2a';for(let i=0;i<7;i++){c.beginPath();c.arc(x-40+i*13,y-14-Math.sin(i/6*3.14)*9,4,0,7);c.fill()}}

  const PERIOD=window.ATHENAEUM_PERIOD||{colour:c=>c,print:d=>d,paint:(T,k,o)=>o};// period-finish.js: old pigments and prints
  window.createTimeLaboratory=function(options){
    const {THREE,scene,MAT={},interactables,collider,canvasTexture,showNotice=()=>{},showCard,openBook,room,player,watch,sound=()=>{},tone=()=>{},lamp=null,calm=()=>false,storage=null,shown=false}=options;
    const root=new THREE.Group();root.name='time-laboratory';root.position.set(room.cx,0,room.cz);scene.add(root);
    const X=room.w/2,Z=room.d/2,std=(color,extra={})=>new THREE.MeshStandardMaterial(PERIOD.paint(THREE,canvasTexture,Object.assign({color,roughness:.7},extra)));
    const brass=std(0xd8ab55,{metalness:.42,roughness:.34}),darkWood=MAT.darkWood||std(0x2c1a10),wood=MAT.wood||std(0x5a3a22),ebony=std(0x15110f,{roughness:.35}),ivory=std(0xe9dfc6,{roughness:.45}),nickel=std(0xb4b7b8,{metalness:.85,roughness:.28}),
      steel=std(0x6f7478,{metalness:.75,roughness:.4}),glass=std(0xcfe6ea,{transparent:true,opacity:.22,roughness:.05,depthWrite:false}),leather=std(0x3f1f18,{roughness:.55}),linen=std(0xd9d0ba,{roughness:.95}),
      quartz=std(0xb4bcb8,{emissive:0x9aa8a8,emissiveIntensity:.14,transparent:true,opacity:.6,roughness:.06}),quartzStill=std(0xbcc2bc,{emissive:0x9aa8a8,emissiveIntensity:.12,transparent:true,opacity:.75,roughness:.06}),clear=new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false});
    const picks=[],moving=m=>{m.userData.performanceDynamic=true;m.userData.noDetailCull=true;return m};
    const add=(geo,mat,x,y,z,parent=root)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);parent.add(m);return m};
    const box=(w,h,d,mat,x,y,z,parent)=>add(new THREE.BoxGeometry(w,h,d),mat,x,y,z,parent);
    const cyl=(a,b,h,mat,x,y,z,parent,seg=12)=>add(new THREE.CylinderGeometry(a,b,h,seg),mat,x,y,z,parent);
    const tube=(pts,r,mat,parent,seg=22)=>add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))),seg,r,7),mat,0,0,0,parent);
    const group=(x,y,z,ry=0,parent=root)=>{const g=new THREE.Group();g.position.set(x,y,z);g.rotation.y=ry;parent.add(g);return g};
    const flat=(w,h,draw,pw,ph,extra={})=>new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial(Object.assign({map:canvasTexture(PERIOD.print(draw),pw,ph),roughness:.9},extra)));
    const block=(x,z,w,d,name)=>collider(room.cx+x,room.cz+z,w,d,name,-1,3);
    // A thing the reader can look at (its card) or use.
    const pick=(meshes,key,action='LOOK',use=null)=>{for(const m of [].concat(meshes)){Object.assign(m.userData,{type:'time-lab',key,title:CARDS[key]?.[0]||key,author:'From '+(CARDS[key]?SOURCE[QUOTES[key][0]].replace(/, \d+$/,''):'H. G. Wells'),action,use});interactables.push(m);picks.push(m)}return meshes};
    const quote=k=>QUOTES[k][1];
    function card(key){const [title,text]=CARDS[key],[id,q]=QUOTES[key];showCard?.({kicker:'H. G. WELLS',title,text:text.includes('%')?text.replace('%',q):text,note:SOURCE[id]+'.',label:'Read it in the story',go:()=>openBook?.(id,q)})}

    // ── the great window ───────────────────────────────────────────────────────────────────────────────
    const WIN={w:10,h:4.1,y:3.2,z:Z-.52},uniforms={uSize:{value:new THREE.Vector2(WIN.w,WIN.h)},uTime:{value:0}};
    for(const [k,draw,w,h] of [['tNow',drawNow,1200,512],['tGarden',drawGarden,1200,512],['tBeach',drawBeach,1200,512],['tCrab',drawCrab,256,128]]){const t=canvasTexture(PERIOD.print(draw,{how:.75}),w,h);uniforms[k]={value:t}}
    for(const k of ['uTop','uLow','uLand','uSunCol'])uniforms[k]={value:new THREE.Vector3()};for(const k of ['uSun','uMoon'])uniforms[k]={value:new THREE.Vector2()};
    for(const k of ['uSunR','uSunA','uMoonA','uStars','uBand','uBandY','uNow','uGarden','uBeach','uRush','uEra','uSnow','uFlakes','uCrabs','uEclipse'])uniforms[k]={value:0};
    const view=add(new THREE.PlaneGeometry(WIN.w,WIN.h),new THREE.ShaderMaterial({uniforms,vertexShader:VERT,fragmentShader:FRAG}),0,WIN.y,WIN.z);view.rotation.y=Math.PI;moving(view);
    for(const [w,h,y] of [[WIN.w+.5,.2,WIN.y+WIN.h/2+.08],[WIN.w+.7,.14,WIN.y-WIN.h/2-.05],[WIN.w,.07,WIN.y+1.15]])box(w,h,.5,darkWood,0,y,WIN.z+.07);box(WIN.w+.7,.06,.42,brass,0,WIN.y-WIN.h/2+.04,WIN.z-.12);
    for(const x of [-5.1,5.1])box(.22,WIN.h+.2,.5,darkWood,x,WIN.y,WIN.z+.07);for(const x of [-3,-1,1,3])box(.08,WIN.h,.12,darkWood,x*WIN.w/10,WIN.y,WIN.z-.05);
    // The plate over it says when the window is.
    let label='';const plateTex=canvasTexture((c,W,H)=>{c.fillStyle='#17100b';c.fillRect(0,0,W,H);c.strokeStyle='#b89a5a';c.lineWidth=5;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#ffd68c';c.textAlign='center';c.textBaseline='middle';let s=52;do{c.font=`bold ${s}px Georgia`;s-=3}while(c.measureText(label).width>W-60&&s>18);c.fillText(label,W/2,H/2+3)},1024,96);
    const redraw=()=>{const img=plateTex.image,c=img?.getContext?.('2d');if(!c)return;const W=img.width,H=img.height;c.fillStyle='#17100b';c.fillRect(0,0,W,H);c.strokeStyle='#b89a5a';c.lineWidth=5;c.strokeRect(5,5,W-10,H-10);c.fillStyle='#ffd68c';c.textAlign='center';c.textBaseline='middle';let s=52;do{c.font=`bold ${s}px Georgia`;s-=3}while(c.measureText(label).width>W-60&&s>18);c.fillText(label,W/2,H/2+3);plateTex.needsUpdate=true};
    const plate=add(new THREE.PlaneGeometry(4.6,.43),new THREE.MeshStandardMaterial({map:plateTex,emissiveMap:plateTex,emissive:0xffffff,emissiveIntensity:.55,roughness:.7}),0,5.66,WIN.z-.1);plate.rotation.y=Math.PI;moving(plate);

    // ── the Time Machine ───────────────────────────────────────────────────────────────────────────────
    // Built once at full size and once as the little model.
    function buildMachine(g,q){
      for(const s of [-1,1]){box(.12,.12,2.5,ebony,s*.62,.1,0,g);const bent=s>0?.09:0;
        tube([[s*.62,.16,-1.15],[s*.66,.7,-1.2],[s*.62,1.02,-.7],[s*.58,.92+bent,.1],[s*.6,.98,.75],[s*.56,1.3,1.12],[s*.5,1.12,1.32],[s*.5,.95,1.16]],.032,brass,g,30);
        tube([[s*.62,.16,1.12],[s*.64,.5,1.05],[s*.6,.98,.75]],.026,brass,g,10);
        for(const z of [-1.02,.98]){// twisted bars of quartz at the corners, capped in nickel
          const pts=[];for(let i=0;i<=16;i++){const a=i*.8;pts.push([s*.62+Math.cos(a)*.03,.2+i*.108,z+Math.sin(a)*.03])}tube(pts,.034,q,g,34);cyl(.055,.07,.1,nickel,s*.62,.2,z,g,10);cyl(.06,.045,.08,nickel,s*.62,1.95,z,g,10)}
        tube([[s*.62,1.98,-1.02],[s*.66,2.16,0],[s*.62,1.98,.98]],.024,brass,g,14)}
      for(const z of [-1.02,-.35,.4,.98])box(1.24,.055,.075,ivory,0,.18,z,g);for(const z of [-1.02,.98])tube([[-.62,1.98,z],[0,2.12,z],[.62,1.98,z]],.024,brass,g,12);
      cyl(.05,.09,.55,brass,0,.45,-.28,g,10);const seat=add(new THREE.SphereGeometry(.3,18,10),leather,0,.78,-.3,g);seat.scale.set(1,.34,1.2);const back=box(.42,.26,.07,leather,0,1.0,-.68,g);back.rotation.x=-.16;for(const s of [-1,1])tube([[s*.16,.75,-.5],[s*.18,.88,-.68],[s*.16,1.02,-.72]],.018,brass,g,6);
      return {seat,back};
    }
    const machine=group(0,0,-.6),parts=buildMachine(machine,quartz);block(0,-.6,1.5,2.7,'the Time Machine');
    const dash=group(0,1.16,.5,0,machine);dash.rotation.x=.42;box(1.02,.36,.05,ebony,0,0,.03,dash);for(const s of [-1,1])tube([[s*.42,-.12,.05],[s*.5,-.2,.2],[s*.58,-.18,.26]],.02,brass,dash,6);
    const hands=[];['DAYS','THOUSANDS','MILLIONS','THOUSANDS OF MILLIONS'].forEach((name,i)=>{const x=.375-i*.25,face=flat(.22,.22,(c,W,H)=>{c.fillStyle='#efe6cf';c.beginPath();c.arc(W/2,H/2,W*.49,0,7);c.fill();c.strokeStyle='#2a2018';c.lineWidth=2;for(let k=0;k<40;k++){const a=k/40*6.2832,o=W*.46,n=W*(k%4?.42:.37);c.beginPath();c.moveTo(W/2+Math.cos(a)*o,H/2+Math.sin(a)*o);c.lineTo(W/2+Math.cos(a)*n,H/2+Math.sin(a)*n);c.stroke()}c.fillStyle='#2a2018';c.textAlign='center';c.font='bold 13px Georgia';name.split(' OF ').forEach((l,j,all)=>c.fillText((j?'OF ':'')+l,W/2,H*.7+j*14-(all.length-1)*5));},128,128,{transparent:true,alphaTest:.5});
      face.position.set(x,.01,-.001);face.rotation.y=Math.PI;dash.add(face);pick(face,'dials');const rim=add(new THREE.TorusGeometry(.115,.012,6,24),brass,x,.01,-.006,dash);const pivot=group(x,.01,-.012,Math.PI,dash);const hand=box(.009,.085,.006,ebony,0,.036,0,pivot);moving(hand);hands.push(pivot)});
    const lever=(x,mat)=>{const g=group(x,.98,.2,0,machine),rod=cyl(.014,.014,.36,nickel,0,.18,0,g,8),knob=add(new THREE.SphereGeometry(.05,12,9),mat,0,.38,0,g);moving(rod);moving(knob);const hit=add(new THREE.BoxGeometry(.24,.6,.3),clear,0,.24,0,g);hit.userData.noDetailCull=true;return {g,hit}};
    const go=lever(-.36,ivory),stop=lever(.36,ebony);
    const frame=box(1.36,.9,2.4,clear,0,.62,0,machine);pick(frame,'machine');const saddleHit=box(.7,.62,.7,clear,0,.98,-.42,machine);
    pick(go.hit,'machine','PRESS',()=>start());Object.assign(go.hit.userData,{title:'The starting lever',author:'Ivory-topped, and it moves at a touch. Watch the window.'});
    pick(stop.hit,'machine','PULL',()=>halt());Object.assign(stop.hit.userData,{title:'The stopping lever',author:'Ebony-topped. It brings the window home.'});
    const saddleSeat={group:machine,eye:new THREE.Vector3(0,1.75,-.55),yaw:Math.PI,watch:true,onSit:()=>{if(clock<0)start()}};
    pick(saddleHit,'machine','CLIMB ON',()=>{if(watch)watch(saddleSeat);else start()});Object.assign(saddleHit.userData,{title:'The saddle',author:'Worn leather, facing the window, with a lever under either hand.'});

    // ── the octagonal table and the little model ───────────────────────────────────────────────────────
    const oct=group(5.3,0,-4.4,.25);cyl(.55,.55,.06,wood,0,.78,0,oct,8);cyl(.5,.5,.05,darkWood,0,.72,0,oct,8);for(let i=0;i<4;i++){const a=i*Math.PI/2+.39;box(.07,.72,.07,darkWood,Math.cos(a)*.4,.36,Math.sin(a)*.4,oct)}block(5.3,-4.4,1.15,1.15,'an octagonal table');
    const modelQuartz=quartzStill.clone(),model=group(0,.81,0,0,oct);buildMachine(model,modelQuartz);model.scale.setScalar(.17);model.traverse(o=>{if(o.isMesh)moving(o)});
    const candle=cyl(.022,.022,.16,ivory,.36,.89,.12,oct,8);cyl(.06,.07,.02,brass,.36,.82,.12,oct,10);const flame=add(new THREE.SphereGeometry(.018,8,6),new THREE.MeshBasicMaterial({color:0xffd27a}),.36,.995,.12,oct);flame.scale.y=1.9;moving(flame);
    let modelGone=0;const modelHit=add(new THREE.BoxGeometry(.6,.62,.6),clear,0,1.05,0,oct);
    pick(modelHit,'model','PRESS THE LEVER',()=>{if(modelGone>0){card('model');return}modelGone=26;sound(520,.5,'triangle',.08);showNotice(`The little machine “${quote('model')}”. It has not moved from the table. It is only somewhere later on.`,8)});

    // ── the long bench, under the west wall ────────────────────────────────────────────────────────────
    const bx=-X+.85;box(.95,.09,6.6,wood,bx,.93,-4.9);for(const z of [-8,-5.9,-3.8,-1.8])for(const dx of [-.36,.36])box(.09,.9,.09,darkWood,bx+dx,.45,z);box(.8,.05,6.3,darkWood,bx,.25,-4.9);block(bx-.1,-4.9,1.2,6.8,'the workbench');
    {const sheet=flat(.62,.85,(c,W,H)=>{c.fillStyle='#d9cfae';c.fillRect(0,0,W,H);c.strokeStyle='#31465a';c.lineWidth=2;c.strokeRect(12,12,W-24,H-24);const ox=W/2;c.beginPath();c.moveTo(60,300);c.lineTo(W-60,300);c.moveTo(80,300);c.bezierCurveTo(50,180,110,120,170,170);c.lineTo(W-120,170);c.bezierCurveTo(W-60,170,W-50,90,W-90,110);c.stroke();for(const x of [80,W-90]){c.beginPath();for(let y=90;y<300;y+=4)c.lineTo(x+Math.sin(y*.16)*6,y);c.stroke()}c.beginPath();c.ellipse(ox,205,40,12,0,0,7);c.stroke();for(let i=0;i<4;i++){c.beginPath();c.arc(90+i*62,400,24,0,7);c.stroke()}c.fillStyle='#31465a';c.font='italic 15px Georgia';for(let i=0;i<5;i++)c.fillRect(60,452+i*12,W-120-i*34,2)},400,540);sheet.rotation.set(-Math.PI/2,0,1.45);sheet.position.set(bx+.05,.982,-5.6);root.add(sheet);
      const under=flat(.62,.85,(c,W,H)=>{c.fillStyle='#cfc4a2';c.fillRect(0,0,W,H);c.strokeStyle='#5a4a3a';c.strokeRect(10,10,W-20,H-20)},64,88);under.rotation.set(-Math.PI/2,0,1.8);under.position.set(bx-.02,.979,-5.45);root.add(under);
      const bars=[];for(let k=0;k<3;k++){const g=group(bx+.18,1.01,-4.95+k*.13,.08*k);const pts=[];for(let i=0;i<=14;i++){const a=i*.8;pts.push([-.28+i*.04,Math.cos(a)*.014,Math.sin(a)*.014])}bars.push(tube(pts,.017,quartzStill,g,28))}pick([sheet],'bars');const hit=box(.75,.12,.55,clear,bx+.12,1.03,-4.8);pick(hit,'bars')}
    // The jar of camphor and the matches from the Palace of Green Porcelain; and the lever he broke off for a mace.
    {const jar=cyl(.11,.11,.24,glass,bx,1.1,-3.6,root,16),wax=cyl(.09,.09,.13,std(0xf2f2ec,{roughness:.4}),bx,1.05,-3.6,root,14);cyl(.115,.115,.03,brass,bx,1.235,-3.6,root,16);const mbox=box(.13,.04,.08,std(0x8a2a1c),bx+.24,.995,-3.42);mbox.rotation.y=.4;for(let i=0;i<3;i++){const m=box(.09,.006,.006,ivory,bx+.3,.982,-3.68+i*.03);m.rotation.y=.5+i*.4}pick([wax,mbox],'camphor')}
    // A retort at the boil, and Professor Gibberne's green phial.
    const flask=group(bx-.05,.98,-7.55);add(new THREE.SphereGeometry(.17,18,12),glass,0,.42,0,flask);const brew=add(new THREE.SphereGeometry(.155,16,9,0,Math.PI*2,Math.PI*.52,Math.PI*.48),std(0x5a7a4c,{emissive:0x33482a,emissiveIntensity:.35,transparent:true,opacity:.85}),0,.42,0,flask);tube([[0,.57,0],[0,.72,0],[.1,.78,.1],[.12,.62,.42],[.12,.4,.55]],.028,glass,flask,16);cyl(.05,.06,.2,glass,.12,.1,.56,flask,12);for(let i=0;i<3;i++){const a=i*2.09;const leg=cyl(.008,.008,.3,steel,Math.cos(a)*.12,.14,Math.sin(a)*.12,flask,5)}cyl(.04,.05,.1,brass,0,.05,0,flask,10);const burner=add(new THREE.ConeGeometry(.03,.12,8),new THREE.MeshBasicMaterial({color:0x7c8ca0,transparent:true,opacity:.6,depthWrite:false}),0,.17,0,flask);moving(burner);
    const BUBBLES=9,bubbles=new THREE.InstancedMesh(new THREE.SphereGeometry(.014,6,5),std(0xd4dcc4,{emissive:0x7c8a68,emissiveIntensity:.35}),BUBBLES);moving(bubbles);bubbles.frustumCulled=false;flask.add(bubbles);const m4=new THREE.Matrix4();
    let slow=0;{const phial=cyl(.035,.045,.15,std(0x4a7444,{emissive:0x2a4426,emissiveIntensity:.35,transparent:true,opacity:.9,roughness:.1}),bx+.12,1.055,-6.7,root,12);cyl(.02,.02,.05,wood,bx+.12,1.15,-6.7,root,8);const hit=box(.24,.34,.24,clear,bx+.12,1.1,-6.7);cyl(.04,.034,.1,glass,bx+.24,1.03,-6.5,root,12);
      pick([phial,hit],'accelerator','DRINK',()=>{if(slow>0){card('accelerator');return}slow=10;sound(900,.9,'sine',.07);showNotice(`You feel nothing out of the way. “${quote('accelerator')}” But look at the flame, the bubbles, and the bee.`,8)})}
    // The bee that Gibberne and his friend saw hanging in the air on the Leas.
    const bee=group(0,0,0);{const body=add(new THREE.SphereGeometry(.03,10,8),std(0x4a3212),0,0,0,bee);body.scale.z=1.6;const stripe=add(new THREE.TorusGeometry(.027,.007,5,12),std(0xe0a52c),0,0,.012,bee);moving(body);moving(stripe)}
    const wings=[-1,1].map(s=>{const p=group(s*.012,.025,0,0,bee),w=add(new THREE.CircleGeometry(.035,8),std(0xe8f0f4,{transparent:true,opacity:.55,side:THREE.DoubleSide,depthWrite:false}),s*.032,0,0,p);w.rotation.x=-Math.PI/2;w.scale.y=.6;moving(w);return {p,s}});

    // ── the Invisible Man ──────────────────────────────────────────────────────────────────────────────
    const man=group(-8.2,0,-Z+1.05);const gown=new THREE.Mesh(new THREE.LatheGeometry([[.42,.04],[.36,.4],[.3,.85],[.25,1.12],[.27,1.32],[.24,1.46],[.1,1.54]].map(p=>new THREE.Vector2(...p)),20),std(0x4a2a3a,{roughness:.95,side:THREE.DoubleSide}));gown.scale.z=.72;man.add(gown);
    const cord=add(new THREE.TorusGeometry(.262,.018,6,20),brass,0,1.1,0,man);cord.rotation.x=Math.PI/2;cord.scale.y=.72;
    {const arm=cyl(.062,.08,.6,std(0x4a2a3a,{roughness:.95}),-.33,1.14,.05,man,10);arm.rotation.set(-.25,0,-.22);const glove=add(new THREE.SphereGeometry(.07,10,8),std(0x2a2422),-.4,.82,.12,man);glove.scale.y=1.3;const sleeve=new THREE.Mesh(new THREE.CylinderGeometry(.062,.095,.56,12,1,true),std(0x4a2a3a,{roughness:.95,side:THREE.DoubleSide}));sleeve.position.set(.34,1.22,.24);sleeve.rotation.set(-1.15,0,.2);man.add(sleeve)}
    const head=group(0,1.72,0,0,man),wrapTex=canvasTexture(PERIOD.print((c,W,H)=>{c.fillStyle='#e6dfcb';c.fillRect(0,0,W,H);c.strokeStyle='rgba(110,96,70,.55)';c.lineWidth=3;for(let i=-4;i<14;i++){c.beginPath();c.moveTo(0,i*20);c.lineTo(W,i*20+(i%3-1)*36);c.stroke()}}),256,192);
    {const skull=add(new THREE.SphereGeometry(.17,18,14),new THREE.MeshStandardMaterial({map:wrapTex,roughness:.95}),0,0,0,head);skull.scale.y=1.2;const nose=add(new THREE.SphereGeometry(.024,12,9),std(0xa8786c,{roughness:.6}),0,-.012,.172,head);nose.scale.set(.75,1.35,1.1);/* big dark spectacles, brass-rimmed, and the bandage wound over his mouth and under his hat */for(const [y,tilt] of [[-.085,.12],[-.045,-.1],[.1,.14],[-.125,-.16]]){const w=add(new THREE.TorusGeometry(.158,.017,6,28),new THREE.MeshStandardMaterial({map:wrapTex,roughness:1}),0,y,0,head);w.rotation.set(Math.PI/2+tilt*.5,tilt,0);w.scale.set(1.02-Math.abs(y)*1.1,1.02-Math.abs(y)*1.1,1.4)}const muffler=add(new THREE.TorusGeometry(.12,.055,8,22),std(0x3c4038,{roughness:1}),0,-.2,0,head);muffler.rotation.x=Math.PI/2;const lensMat=std(0x0a0d12,{roughness:.55,metalness:.31});for(const s of [-1,1]){const rim=add(new THREE.TorusGeometry(.05,.006,6,22),brass,s*.068,.045,.196,head);moving(rim)}for(const s of [-1,1]){const l=add(new THREE.CylinderGeometry(.05,.05,.02,16),lensMat,s*.068,.045,.186,head);l.rotation.x=Math.PI/2;const arm=box(.012,.012,.16,steel,s*.165,.05,.08,head);moving(l);moving(arm)}{const felt=std(0x241f1a,{roughness:1}),brim=cyl(.31,.31,.016,felt,0,.128,0,head,26);brim.scale.z=1.08;brim.rotation.x=.07;const crown=add(new THREE.LatheGeometry([[.172,0],[.168,.1],[.15,.15],[.09,.165],[0,.14]].map(p=>new THREE.Vector2(...p)),22),felt,0,.13,0,head);crown.rotation.x=.07;cyl(.174,.176,.035,ebony,0,.152,0,head,22)};head.traverse(o=>{if(o.isMesh)moving(o)});pick(skull,'invisible')}
    pick(gown,'invisible');block(-8.2,-Z+1.05,.9,.8,'a dressing-gown on nobody');
    {const g=group(-10.2,0,-Z+.95);box(1.7,.06,.8,wood,0,.8,0,g);for(const dx of [-.75,.75])for(const dz of [-.32,.32])box(.06,.78,.06,darkWood,dx,.39,dz,g);block(-10.2,-Z+.95,1.8,.9,'the stranger’s table');
      const cols=[0x355a7a,0x7a5a2a,0x4a6a3a,0x6a2f3a,0x8a8a72];for(let i=0;i<9;i++){const h=.12+(i*7%5)*.03;cyl(.035,.04,h,std(cols[i%5],{transparent:true,opacity:.8,roughness:.12}),-.72+i*.1,.83+h/2,-.24+(i%2)*.1,g,10);cyl(.014,.014,.05,glass,-.72+i*.1,.85+h,-.24+(i%2)*.1,g,6)}
      const vols=[];for(let i=0;i<3;i++){const b=box(.3,.055,.22,std([0x3a2a20,0x2a3440,0x402024][i]),.5,.86+i*.057,.08,g);b.rotation.y=i*.16-.1;vols.push(b)}const page=flat(.42,.28,(c,W,H)=>{c.fillStyle='#e6dcbd';c.fillRect(0,0,W,H);c.fillStyle='#3a3024';c.font='13px monospace';const s='7Ξ4λ91Ϟ3Δ8ϟ20ψ5Θ6ξ';const r=seeded(97);for(let y=20;y<H-8;y+=15){let l='';for(let k=0;k<30;k++)l+=k%6===5?' ':s[Math.floor(r()*s.length)];c.fillText(l,14,y)}c.fillStyle='rgba(0,0,0,.2)';c.fillRect(W/2-1,0,2,H)},256,172);page.rotation.x=-Math.PI/2;page.position.set(0,.835,.12);g.add(page);pick([...vols,page],'cypher')}

    // ── the Martians ───────────────────────────────────────────────────────────────────────────────────
    const pit=group(8.2,0,-Z+1.5);box(3.4,.34,1.9,darkWood,0,.17,0,pit);const sand=add(new THREE.PlaneGeometry(3.2,1.7,18,10),std(0x7a6240,{roughness:1}),0,.36,0,pit);sand.rotation.x=-Math.PI/2;{const p=sand.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),d=Math.hypot(x*.9,y*1.3);p.setZ(i,Math.exp(-((d-.85)**2)*14)*.2-Math.exp(-d*d*3)*.1+Math.sin(x*9+y*7)*.012)}p.needsUpdate=true;sand.geometry.computeVertexNormals()}block(8.2,-Z+1.5,3.5,2,'the pit on Horsell Common');
    const shell=group(-.05,.72,0,0,pit);shell.rotation.set(0,-.5,.42);const crust=std(0x4a4238,{roughness:1}),hull=cyl(.42,.42,1.25,crust,0,0,0,shell,22);hull.rotation.z=Math.PI/2;const lid=group(.66,0,0,0,shell),cap=cyl(.4,.4,.1,std(0x8c8478,{metalness:.5,roughness:.5}),0,0,0,lid,22);cap.rotation.z=Math.PI/2;for(let i=0;i<4;i++){const a=i*Math.PI/2,s=box(.05,.12,.12,steel,.06,Math.cos(a)*.24,Math.sin(a)*.24,lid);moving(s)}moving(cap);const seam=add(new THREE.TorusGeometry(.405,.012,6,28),new THREE.MeshBasicMaterial({color:0x9aa874}),.605,0,0,shell);seam.rotation.y=Math.PI/2;moving(seam);pick([hull,cap],'cylinder');
    // A fighting-machine, three metres of it, on its three legs in the corner.
    const tripod=group(12,0,-Z+1.9,-2.5);{const met=std(0x6e6a60,{metalness:.6,roughness:.5});for(let i=0;i<3;i++){const a=i*2.094+.5;tube([[Math.cos(a)*.16,2.62,Math.sin(a)*.16],[Math.cos(a)*.75,2.35,Math.sin(a)*.75],[Math.cos(a)*.72,1.2,Math.sin(a)*.72],[Math.cos(a)*.95,.03,Math.sin(a)*.95]],.035,met,tripod,18);add(new THREE.SphereGeometry(.06,8,6),met,Math.cos(a)*.72,1.2,Math.sin(a)*.72,tripod);cyl(.05,.1,.05,met,Math.cos(a)*.95,.03,Math.sin(a)*.95,tripod,8)}
      const hood=add(new THREE.SphereGeometry(.46,20,12,0,Math.PI*2,0,Math.PI*.55),met,0,2.72,0,tripod);hood.scale.set(1.1,.95,1.25);cyl(.42,.2,.22,met,0,2.6,0,tripod,18);for(const s of [-1,1]){const eye=add(new THREE.SphereGeometry(.05,10,8),new THREE.MeshBasicMaterial({color:0xa8b27c}),s*.2,2.76,.5,tripod)}
      for(let i=0;i<5;i++){const a=.6+i*.45;tube([[Math.cos(a)*.3,2.55,Math.sin(a)*.3],[Math.cos(a)*.55,2.2,Math.sin(a)*.5],[Math.cos(a)*.45,1.8,Math.sin(a)*.55],[Math.cos(a)*.6,1.55,Math.sin(a)*.5]],.014,met,tripod,14)}pick(hood,'cylinder');hood.userData.title='A fighting-machine';hood.userData.reach=5;const hit=box(1.2,1.7,1.2,clear,0,1.4,0,tripod);pick(hit,'cylinder');hit.userData.title='A fighting-machine';block(12,-Z+1.9,1.9,1.9,'a fighting-machine')}
    {const weed=flat(5.4,3.6,(c,W,H)=>{c.clearRect(0,0,W,H);const r=seeded(36);const branch=(x,y,a,l,w)=>{if(l<9)return;const nx=x+Math.cos(a)*l,ny=y+Math.sin(a)*l;c.strokeStyle=`rgb(${70+r()*50|0},${10+r()*14|0},${14+r()*14|0})`;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+Math.cos(a+.5)*l*.6,y+Math.sin(a+.5)*l*.6,nx,ny);c.stroke();if(r()<.65){c.fillStyle='rgba(120,24,30,.95)';c.beginPath();c.ellipse(nx,ny,5+r()*6,3+r()*3,a,0,7);c.fill()}branch(nx,ny,a+(r()-.35)*.9,l*(.74+r()*.14),w*.78);if(r()<.72)branch(nx,ny,a-(r()+.2)*.9,l*.68,w*.66)};for(let i=0;i<13;i++)branch(20+i*(W-40)/12,H,-Math.PI/2+(r()-.5)*.7,44+r()*44,7)},900,600,{transparent:true,alphaTest:.35,side:THREE.DoubleSide});weed.position.set(9.6,1.85,-Z+.3);root.add(weed);pick(weed,'redweed');
      const hit=box(.5,1,.5,clear,6.1,.7,-Z+.7);pick(hit,'redweed')}

    // ── the orrery its card always spoke of ────────────────────────────────────────────────────────────
    const orrery=group(X-2.7,0,-1.6);cyl(.5,.42,.06,wood,0,.86,0,orrery,24);cyl(.07,.1,.84,darkWood,0,.43,0,orrery,10);cyl(.3,.34,.05,darkWood,0,.03,0,orrery,16);cyl(.02,.02,.34,brass,0,1.05,0,orrery,8);const sol=add(new THREE.SphereGeometry(.09,16,12),std(0xffc65a,{emissive:0xff9a2a,emissiveIntensity:.9}),0,1.24,0,orrery);block(X-2.7,-1.6,1.1,1.1,'an orrery');
    const planets=[[.17,.018,0xb8a48a,4.1],[.25,.027,0xe3cf9a,1.6],[.34,.03,0x4f86b8,1],[.44,.024,0xc2452a,.53]].map(([r,s,col,v],i)=>{const g=group(0,1.24-.02*i,0,i*1.7,orrery),arm=box(r,.007,.007,brass,r/2,-.03,0,g),ball=add(new THREE.SphereGeometry(s,12,9),std(col,{roughness:.6}),r,0,0,g);moving(arm);moving(ball);if(i===2){const moon=add(new THREE.SphereGeometry(.009,8,6),ivory,r+.05,0,0,g);moving(moon)}return {g,v}});
    {const hit=box(.95,.7,.95,clear,0,1.1,0,orrery);hit.userData={type:'time-lab',key:'orrery',title:'An orrery set to an unfamiliar century',author:'Earth advances while Mars waits, red and patient. It keeps time with the window.',action:'EXAMINE',use:()=>showNotice(clock<0?'Mercury, Venus, Earth and Mars, going round at the usual rate. Mars, across the gulf of space, does not look asleep.':'The planets are going round too fast to count.',6)};interactables.push(hit)}

    // ── the crystal egg ────────────────────────────────────────────────────────────────────────────────
    const eggAt=group(X-1.2,0,-5.4,-Math.PI/2);box(.56,1,.56,darkWood,0,.5,0,eggAt);box(.62,.06,.62,brass,0,1.02,0,eggAt);block(X-1.2,-5.4,.75,.75,'the crystal egg');{const cushion=add(new THREE.SphereGeometry(.2,14,8),std(0x2a1440,{roughness:1}),0,1.08,0,eggAt);cushion.scale.y=.35;const back=new THREE.Mesh(new THREE.SphereGeometry(.42,18,12,Math.PI,Math.PI),std(0x0a0810,{side:THREE.DoubleSide,roughness:1}));back.position.set(0,1.05,0);back.scale.y=1.25;eggAt.add(back)}
    const visionTex=canvasTexture(PERIOD.print((c,W,H)=>{const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1c2450');g.addColorStop(.5,'#8a5a86');g.addColorStop(.55,'#c98a6a');g.addColorStop(1,'#5a2430');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#f4eede';for(const [x,y,s] of [[.34,.2,7],[.62,.3,4]]){c.beginPath();c.arc(W*x,H*y,s,0,7);c.fill()}
      c.fillStyle='#7a3a34';c.beginPath();c.moveTo(0,H*.56);for(let x=0;x<=W;x+=12)c.lineTo(x,H*(.5-.05*Math.sin(x*.05)-.03*Math.sin(x*.021)));c.lineTo(W,H*.62);c.lineTo(0,H*.62);c.fill();c.fillStyle='#d8b8b0';for(let i=0;i<9;i++){c.fillRect(W*(.1+i*.09),H*(.52-.04*(i%3)),9,H*.09)}c.fillStyle='#bfe0ea';c.fillRect(0,H*.64,W,H*.06);c.fillStyle='#a02430';for(let i=0;i<40;i++){c.beginPath();c.arc((i*53)%W,H*(.72+.03*(i%4)),6,0,7);c.fill()}c.strokeStyle='#e8e0d0';c.lineWidth=2;for(let i=0;i<7;i++){const x=W*(.12+i*.13);c.beginPath();c.moveTo(x,H*.98);c.lineTo(x,H*.66);c.stroke();c.fillStyle='#fff2b0';c.beginPath();c.arc(x,H*.65,4,0,7);c.fill()}}),256,256);
    const egg=add(new THREE.SphereGeometry(.12,24,18),new THREE.MeshStandardMaterial({map:visionTex,emissiveMap:visionTex,emissive:0xffffff,emissiveIntensity:.12,roughness:.04,metalness:.1}),0,1.27,0,eggAt);egg.scale.y=1.32;egg.rotation.y=-Math.PI/2;moving(egg);pick(egg,'egg','LOOK INTO IT');const eggHit=box(.5,.6,.5,clear,0,1.25,0,eggAt);pick(eggHit,'egg','LOOK INTO IT');

    // ── Cavorite, and the sphere ───────────────────────────────────────────────────────────────────────
    const cav=group(X-1.15,0,3.3);box(1.1,.07,1.7,wood,0,.72,0,cav);for(const dx of [-.46,.46])for(const dz of [-.74,.74])box(.07,.7,.07,darkWood,dx,.35,dz,cav);block(X-1.15,3.3,1.2,1.8,'the Cavorite bench');for(const s of [-1,1])box(.07,.09,1.2,steel,s*.42,.8,0,cav);cyl(.06,.06,.92,steel,0,.83,-.62,cav,12).rotation.z=Math.PI/2;box(.86,.02,1.15,std(0x05060a,{roughness:1}),0,.765,0,cav);
    const blind=group(0,.815,-.58,0,cav),slats=box(.8,.02,1.16,std(0x9aa4ae,{metalness:.7,roughness:.3}),0,0,.58,blind);moving(slats);let blindOpen=0,blindWant=0;
    const LIGHT=[];for(let i=0;i<8;i++){const kind=i%4,m=kind===0?flat(.2,.27,(c,W,H)=>{c.fillStyle='#e2d8b8';c.fillRect(0,0,W,H);c.fillStyle='#6a5c44';for(let y=14;y<H-10;y+=9)c.fillRect(8,y,W-16-(y%4)*5,2)},64,88,{side:THREE.DoubleSide}):kind===1?new THREE.Mesh(new THREE.IcosahedronGeometry(.045,0),linen):kind===2?new THREE.Mesh(new THREE.BoxGeometry(.1,.035,.14),std(0x5a2a20)):new THREE.Mesh(new THREE.ConeGeometry(.03,.24,5),ivory);cav.add(moving(m));LIGHT.push({m,x:-.28+(i%3)*.28,z:-.36+Math.floor(i/3)*.32,s:i*1.7,top:2.6+(i*.37%1)*2})}
    const cavHit=box(1,.5,1.5,clear,0,.95,0,cav);pick(cavHit,'sphere','OPEN THE BLIND',()=>{blindWant=blindWant?0:1;sound(blindWant?300:160,.4,'triangle',.08);cavHit.userData.action=blindWant?'CLOSE THE BLIND':'OPEN THE BLIND';showNotice(blindWant?'The blind runs back, and everything above the sheet of Cavorite stops weighing anything.':'The blind closes, and things remember which way is down.',6)});Object.assign(cavHit.userData,{title:'A sheet of Cavorite under a blind',author:'Mr Cavor’s metal, through which gravitation does not pass.'});
    const ball=group(X-1.75,0,6.6);{const s=add(new THREE.IcosahedronGeometry(.95,1),new THREE.MeshStandardMaterial({color:0x77756c,metalness:.6,roughness:.5,flatShading:true}),0,1.12,0,ball);const ring=cyl(.62,.75,.22,darkWood,0,.11,0,ball,20);const door=add(new THREE.CylinderGeometry(.26,.26,.06,18),std(0x1d2a30,{metalness:.4,roughness:.12,emissive:0xffb25a,emissiveIntensity:.18}),-.86,1.05,.1,ball);door.rotation.z=Math.PI/2;const rim=add(new THREE.TorusGeometry(.27,.03,8,22),brass,-.9,1.05,.1,ball);rim.rotation.y=Math.PI/2;pick([s,door],'sphere');block(X-1.75,6.6,2,2,'Mr Cavor’s sphere')}

    // ── Little Wars, on the floor ──────────────────────────────────────────────────────────────────────
    const war=group(5.7,0,3.3);{const field=box(3.1,.03,2.3,std(0x35502c,{roughness:1}),0,.02,0,war);const river=add(new THREE.PlaneGeometry(.34,2.3),std(0x5a7f96,{roughness:.3}),0,.037,0,war);river.rotation.x=-Math.PI/2;box(.5,.025,.3,wood,0,.06,.2,war);for(const [x,z,w,h,d,col] of [[-.75,-.75,.4,.26,.3,0xb08a5a],[.8,.78,.36,.3,.32,0x9a5a42],[-.35,.8,.3,.18,.26,0xc2a878]]){box(w,h,d,std(col),x,.035+h/2,z,war);const roof=add(new THREE.ConeGeometry(Math.max(w,d)*.75,.16,4),std(0x6a3026),x,.115+h,z,war);roof.rotation.y=Math.PI/4}for(let i=0;i<9;i++){const x=-1.3+((i*.37)%1)*2.6,z=-1+((i*.61)%1)*2;if(Math.abs(x)<.3)continue;add(new THREE.ConeGeometry(.07,.2,7),std(0x2c5a34),x,.14,z,war)}block(5.7,3.3,3.2,2.4,'Little Wars')}
    const SOLDIERS=22,bodies=new THREE.InstancedMesh(new THREE.CylinderGeometry(.022,.03,.13,8),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.5}),SOLDIERS),heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.02,8,6),std(0xe0b090),SOLDIERS),hats=new THREE.InstancedMesh(new THREE.CylinderGeometry(.018,.021,.045,8),std(0x15130f),SOLDIERS),men=[];
    for(let i=0;i<SOLDIERS;i++){const red=i<11;men.push({x:(red?-1.05:.7)+((i*.618)%1)*.42,z:-.8+(i%11)*.16,fall:0,down:false,dir:(i*1.3)%6});bodies.setColorAt?.(i,new THREE.Color(PERIOD.colour(red?0xb02a24:0x2a4a8a)))}for(const m of [bodies,heads,hats]){moving(m);m.frustumCulled=false;war.add(m)}
    const gun=group(-1.38,.04,.05,0,war);{const b=cyl(.022,.028,.32,brass,.1,.11,0,gun,10);b.rotation.z=-Math.PI/2+.12;for(const s of [-1,1]){const w=add(new THREE.TorusGeometry(.06,.013,6,16),darkWood,0,.07,s*.055,gun)}box(.22,.02,.05,wood,-.12,.05,0,gun)}
    let hits=0;const shot=moving(add(new THREE.CylinderGeometry(.009,.009,.03,6),ivory,0,-1,0,war));let shotT=-1,target=null;
    const place=()=>{const q=new THREE.Quaternion(),e=new THREE.Euler(),one=new THREE.Vector3(1,1,1),v=new THREE.Vector3(),up=new THREE.Vector3();men.forEach((s,i)=>{const a=s.fall*1.5;e.set(Math.sin(s.dir)*a,0,Math.cos(s.dir)*a);q.setFromEuler(e);for(const [mesh,h] of [[bodies,.065],[heads,.15],[hats,.185]]){up.set(0,h,0).applyQuaternion(q);v.set(s.x+up.x,.042+up.y,s.z+up.z);m4.compose(v,q,one);mesh.setMatrixAt(i,m4)}});for(const m of [bodies,heads,hats])m.instanceMatrix.needsUpdate=true};place();
    const fire=()=>{if(shotT>=0)return;const up=men.filter((s,i)=>i>=11&&!s.down);if(!up.length){for(const s of men){s.down=false}hits=0;showNotice('Peace is declared, and everyone stands up again.',5);return}target=Math.random()<.9?up[Math.floor(Math.random()*up.length)]:null;const aim=target||{x:1.2,z:Math.random()-.5};gun.rotation.y=-Math.atan2(aim.z-.05,aim.x+1.38);shotT=0;shot.userData.aim=aim;sound(420,.07,'square',.07)};
    {const hit=box(3.1,.5,2.3,clear,0,.27,0,war);pick(hit,'littlewars','FIRE',fire);const bookPick=box(.3,.05,.4,std(0x9a2f26),1.35,.06,-.9,war);bookPick.rotation.y=.4;pick(bookPick,'littlewars','LOOK')}

    // ── Weena's flowers ────────────────────────────────────────────────────────────────────────────────
    const posy=group(bx+.08,.98,-2.35);{const petal=std(0xe8dfc4,{roughness:.9,side:THREE.DoubleSide}),stem=std(0x6a5a34);for(const [dx,dz,r] of [[0,-.07,.3],[.04,.12,-.35]]){const g=group(dx,.012,dz,r,posy);for(let i=0;i<6;i++){const a=i*Math.PI/3,p=add(new THREE.CircleGeometry(.05,10),petal,Math.cos(a)*.055,.004*(i%2),Math.sin(a)*.055,g);p.rotation.set(-Math.PI/2,0,-a);p.scale.set(1.25,.7,1)}add(new THREE.SphereGeometry(.018,8,6),std(0xa8823a),0,.012,0,g);const s=cyl(.005,.006,.2,stem,-.15,.004,0,g,5);s.rotation.z=Math.PI/2}
      const hit=box(.5,.24,.55,clear,0,.08,0,posy);pick(hit,'flowers')}
    const KEY='athenaeum-time-flowers';let found=shown;try{found=found||storage?.getItem(KEY)==='1'}catch{}posy.visible=found;const flowerHit=posy.children[posy.children.length-1];if(!found)interactables.splice(interactables.indexOf(flowerHit),1);

    // ── the journey ────────────────────────────────────────────────────────────────────────────────────
    let clock=-1,stage=0,reached=false,world=0,labelAt=0,lampBase=lamp?.intensity||0,turning=0,lastBeat=0;const lampColor=lamp?.color?.clone?.();
    function show(p,time){const u=uniforms;u.uTime.value=time;u.uTop.value.set(...p.top);u.uLow.value.set(...p.low);u.uLand.value.set(...p.land);u.uSunCol.value.set(...p.sunCol);u.uSun.value.set(p.sunX,p.sunY);u.uMoon.value.set(p.moonX,p.moonY);
      for(const [k,v] of [['uSunR',p.sunR],['uSunA',p.sunA],['uMoonA',p.moon],['uStars',p.stars],['uBand',p.band],['uBandY',p.bandY],['uNow',p.now],['uGarden',p.garden],['uBeach',p.beach],['uRush',p.rush],['uEra',p.era],['uSnow',p.snow],['uFlakes',p.flakes],['uCrabs',p.crabs],['uEclipse',p.eclipse]])u[k].value=v;
      hands[0].rotation.z=-p.hands*Math.PI*2;hands[1].rotation.z=-p.hands*1.7;hands[2].rotation.z=-Math.max(0,p.hands-5)*.6;hands[3].rotation.z=-Math.max(0,p.hands-12)*.12;quartz.emissiveIntensity=.14+(1-p.room)*1.1;
      if(lamp)lamp.intensity=lampBase*p.room;if(p.label!==label&&(time-labelAt>.16||time<labelAt||!/\d/.test(p.label)||p.t>=T.garden-.5)){label=p.label;labelAt=time;redraw()}}
    function start(){if(clock>=0){showNotice('It is already under way. The other lever brings it home.',4);return}clock=0;stage=0;reached=false;lastBeat=0;if(lamp)lampBase=lamp.intensity||lampBase;sound(70,.7,'sine',.2);showNotice('You press the lever. The laboratory gets hazy and goes dark.',3)}
    function halt(){if(clock<0){showNotice('It is tonight already. This lever only stops the other.',4);return}if(clock<T.back){clock=clock<4?T.home-1.6:T.back;stage=STAGES.length-(clock<T.home-2?1:0);sound(120,.6,'triangle',.12)}}
    function arrive(){clock=-1;sound(95,.5,'sine',.18);show(pose(0),world);if(lamp)lamp.intensity=lampBase;
      if(reached&&!found){found=true;try{storage?.setItem(KEY,'1')}catch{}posy.visible=true;interactables.push(flowerHit);showNotice('The laboratory comes round you again, and the lamp is still warm. On the bench by the wall, where there was nothing before, lie two white flowers.',10)}
      else showNotice('The old walls of the laboratory come round you again. The clock says it has been a minute or so.',6)}
    const inside=()=>Math.abs(player.pos.x-room.cx)<room.w/2+1&&Math.abs(player.pos.z-room.cz)<room.d/2+1;
    function update(t,dt){
      if(!inside()){if(clock>=0){clock=-1;show(pose(0),world);if(lamp)lamp.intensity=lampBase}slow=0;return}
      if(slow>0){slow-=dt;if(slow<=0)showNotice('The world catches up with you, all at once.',4)}
      const d=dt*(slow>0?.02:1);world+=d;
      if(clock>=0){clock+=dt;if(clock>=T.garden)reached=reached||clock<T.back;
        while(stage<STAGES.length&&clock>=STAGES[stage][0]){showNotice('“'+STAGES[stage][2]+'.”',6.2);stage++}
        const beat=Math.floor(cycles(clock));if(clock<T.fused&&beat!==lastBeat){lastBeat=beat;sound(150+beat*14,.16,'sine',.06)}
        if(clock>=T.home)arrive();else show(pose(clock,calm()),world)}
      else show(pose(0),world);
      go.g.rotation.x+=((clock>=0&&clock<T.back?.6:0)-go.g.rotation.x)*Math.min(1,dt*7);stop.g.rotation.x+=((clock>=T.back?.6:0)-stop.g.rotation.x)*Math.min(1,dt*7);
      const speed=clock<0?.12:clock<T.garden||clock>=T.back?3.4:clock<T.leave?.12:clock<T.beach?4.5:.05;turning+=((clock>=T.back?-speed:speed)-turning)*Math.min(1,dt*2);for(const p of planets)p.g.rotation.y+=d*turning*p.v;
      if(modelGone>0){modelGone-=dt;const k=26-modelGone;const v=k<1.4?1-k/1.4:modelGone<1.2?1-modelGone/1.2:0;model.visible=v>.02;model.rotation.y=(k<2?k*k*7:0);model.scale.setScalar(.17*(.6+.4*v));modelQuartz.opacity=.75*v;if(modelGone<=0){model.rotation.y=0;model.scale.setScalar(.17);model.visible=true;showNotice('Something the size of a small clock is on the octagonal table again.',4)}}
      flame.scale.set(1+.1*Math.sin(world*13),1.9+.25*Math.sin(world*9.3),1);flame.position.x=.36+.003*Math.sin(world*7);burner.scale.y=1+.12*Math.sin(world*17);
      for(let i=0;i<BUBBLES;i++){const f=(world*.5+i*.113)%1;m4.makeScale(1+f*.5,1+f*.5,1+f*.5);m4.setPosition(Math.sin(i*2.4)*.075,.29+f*.13,Math.cos(i*2.4)*.075);bubbles.setMatrixAt(i,m4)}bubbles.instanceMatrix.needsUpdate=true;
      const a=world*1.1;bee.position.set(bx+.45+Math.cos(a)*.35,1.42+Math.sin(world*2.3)*.09,-5.6+Math.sin(a*.7)*1.5);bee.rotation.y=-a;for(const w of wings)w.p.rotation.z=w.s*(.2+.8*Math.sin(world*70));
      const hx=player.pos.x-room.cx+8.2,hz=player.pos.z-room.cz+Z-1.05,near=Math.hypot(hx,hz)<7,look=near?Math.max(-1.1,Math.min(1.1,Math.atan2(hx,Math.max(.2,hz)))):0;head.rotation.y+=(look-head.rotation.y)*Math.min(1,d*1.4);
      lid.rotation.x+=d*Math.max(0,Math.sin(world*.7))*.7;lid.position.x=.66+.02*Math.sin(world*.2);
      const close=Math.hypot(player.pos.x-room.cx-X+1.2,player.pos.z-room.cz+5.4)<3.4;egg.material.emissiveIntensity+=((close?.95:.12)-egg.material.emissiveIntensity)*Math.min(1,d*1.2);
      blindOpen+=(blindWant-blindOpen)*Math.min(1,d*2.4);slats.scale.z=1-.94*blindOpen;slats.position.z=.58*(1-.94*blindOpen);for(const l of LIGHT){const f=blindOpen*blindOpen;l.m.position.set(l.x+f*.08*Math.sin(world*.6+l.s),.85+f*(l.top-.85+.12*Math.sin(world*.8+l.s)),l.z+f*.08*Math.cos(world*.5+l.s));l.m.rotation.set(-Math.PI/2*(1-f)+f*world*.3+f*l.s,f*world*.2,l.s*.4)}
      if(shotT>=0){shotT+=d*4;const aim=shot.userData.aim,f=Math.min(1,shotT);shot.position.set(-1.25+(aim.x+1.25)*f,.13+.05*Math.sin(f*Math.PI)-.03*f,.05+(aim.z-.05)*f);shot.rotation.z=Math.PI/2;if(shotT>=1){shotT=-1;shot.position.y=-1;if(target){target.down=true;hits++;sound(1500,.09,'triangle',.05);showNotice(hits>=11?'The blue army is no more. Fire again to call a peace.':hits===1?'A hit. One man down, and nobody hurt.':`${hits} down.`,3)}else showNotice('A miss. One in ten is.',3)}}
      let moved=false;for(const s of men){const w=s.down?1:0;if(Math.abs(w-s.fall)>.002){s.fall+=(w-s.fall)*Math.min(1,d*9);moved=true}}if(moved)place();
    }
    function interact(focus){const u=focus?.userData;if(u?.type!=='time-lab')return false;if(u.use)u.use();else card(u.key);return true}
    label='';show(pose(0),0);
    return {root,update,interact,start,halt,picks,view,machine,pose,get clock(){return clock},set clock(v){clock=v;stage=STAGES.length},get found(){return found},reachesFlowers:()=>posy.visible};
  };
  Object.assign(window.createTimeLaboratory,{QUOTES,CARDS,STAGES,SOURCE,T,pose,cycles});
})();
