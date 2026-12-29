// The library's days (30 December 2026, the owner's wish: something new each day, so that the hall feels lived in and used).
// A new day begins at six in the morning by the reader's own clock, and data/day-book.js says what it holds. Together they make
// one story that goes round in sixty days:
//   the day book, a ledger on a clerk's desk against the south end of the eastern returns table, with last night's entries
//     (it can be turned back a page at a time, for a week);
//   one thing left behind, somewhere in the hall (SPOTS), with a label; TAKE IT BACK goes to the room it came from, and the
//     day book then has a line to say so;
//   the job in hand, on the open floor west of the rug (WORK): a leak, a lamp in pieces, a book in a press;
//   now and then an evening just over (EVENT), its chairs still out, and marks on the floor;
//   and the librarian, who goes and does something about all this instead of only walking round, and late at night may be
//     found asleep on their feet at the ledger.
// Everything is made by island-camp.js's kit, a mesh or two each, when the day begins; no lights, no files. ?day=N shows a day.
(function(){
  'use strict';
  const EPOCH=Math.round(Date.UTC(2026,11,30)/864e5),SCALE=1.5;
  const DESK={x:7.6,z:8.98},WORK={x:-10.4,z:17.4},EVENT={x:-12.6,z:23.4},TURN=1;// the job's front is turned to the rug
  // Where a thing may be left: x, z, how high, and how the label says it.
  const SPOTS={rug:[-6.1,21.6,.03,'by the edge of the rug'],table:[-6.55,7.05,1.585,'on the returns table'],hearth:[-9.9,-26.2,.03,'near the fire'],window:[12,-28.85,.965,'on the window seat'],
    stair:[9.3,11.2,.03,'at the foot of the gallery stair'],globe:[2.1,-6.8,.03,'beside the great globe'],west:[-16.9,19.2,.03,'by the west wall']};
  // The day a moment belongs to: before six in the morning it is still the night before.
  const dayOf=d=>{const e=new Date(d.getTime()-6*36e5);return Math.round(Date.UTC(e.getFullYear(),e.getMonth(),e.getDate())/864e5)-EPOCH};
  const dateOf=n=>new Date((n+EPOCH)*864e5).toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',timeZone:'UTC'});

  window.createDayBook=function({THREE,scene,interactables,canvasTexture,collider,showNotice,showCard,openBook,roomLink,routeTo=()=>null,floorAt=()=>0,player=null,
    days=window.ATHENAEUM_DAYS||[],storage=null,now=()=>new Date(),random=Math.random,search='',analytics=null}){
    if(!days.length||!window.createIslandCamp)return null;
    const asked=new URLSearchParams(search).get('day'),fixed=/^\d+$/.test(asked||'')?Number(asked)-1:null;
    const today=()=>fixed??dayOf(now()),entry=n=>days[((n%days.length)+days.length)%days.length];
    const {kit,line}=window.createIslandCamp({THREE,canvasTexture,own:x=>x,seed:1887});
    const returned=n=>{try{return storage?.getItem('athenaeum-day-returned')===String(n)}catch(e){return false}};
    const TAU=Math.PI*2,flat={plain:true};
    let root=null,day=null,blocks=[],shown=[],things=null;

    // ---------- what things are made of ----------
    const C={oak:0x5b3f26,pine:0x7d6242,dark:0x352318,iron:0x3a3835,brass:0x8a6a2e,cloth:0x81796a,linen:0x6f695b,paper:0x968a70,green:0x2c3f30,red:0x5c241f,blue:0x27374a,tan:0x6b4a2c,clay:0x77472f,china:0x8f8a7e,straw:0x8f7a46,black:0x1d1b1a};
    const cloths=[C.red,C.green,C.blue,C.tan,0x4b3a4d,0x39302a];
    const mottle=(hex,by=.12)=>{const c=new THREE.Color(hex);return (u,v)=>{const s=1-by+by*Math.sin(u*37+v*23)*Math.sin(v*41-u*17);return [c.r*s,c.g*s,c.b*s]}};
    const turned=(k,x,y,z,profile,colour,sides=18)=>k.lathe(x,y,z,profile,colour,{sides,plain:true});
    // A book lying flat: two boards, a spine and the block of its leaves.
    function book(k,x,y,z,yaw=0,colour=C.red,w=.17,h=.24,t=.035){const c=Math.cos(yaw),s=Math.sin(yaw),at=(a,b)=>[x+a*c+b*s,z-a*s+b*c];
      for(const f of [0,1])k.plank(x,y+.003+f*(t-.006),z,w,.006,h,{yaw,colour,wear:.001});const [px,pz]=at(.004,0),[sx,sz]=at(-w/2+.003,0);
      k.plank(px,y+t/2,pz,w-.014,t-.01,h-.014,{yaw,colour:C.paper,wear:.001});k.plank(sx,y+t/2,sz,.007,t,h,{yaw,colour,wear:.001});return y+t}
    function pile(k,x,z,n,y=0){for(let i=0;i<n;i++)y=book(k,x+(random()-.5)*.03,y,z+(random()-.5)*.03,random()*.7-.35+(i%3?0:Math.PI/2*(i%2)),cloths[(i*5+n)%6],.15+random()*.06,.21+random()*.07,.028+random()*.028);return y}
    const leg=(k,a,b,r=.018,colour=C.oak)=>k.pole(line(a,b,2),r,{sides:6,colour,wobble:.03});
    function chair(k,x,z,yaw=0){const c=Math.cos(yaw),s=Math.sin(yaw),p=(a,y,b)=>[x+a*c+b*s,y,z-a*s+b*c];// its back is towards +z before it is turned
      for(const i of [-1,1]){leg(k,p(i*.18,0,-.19),p(i*.165,.45,-.165));leg(k,p(i*.18,0,.23),p(i*.165,.47,.17));leg(k,p(i*.165,.46,.17),p(i*.18,.92,.25),.017);leg(k,p(i*.175,.2,-.18),p(i*.175,.22,.2),.01)}
      leg(k,p(-.18,.27,-.18),p(.18,.27,-.18),.01);const seat=p(0,.455,0);k.plank(...seat,.4,.028,.38,{yaw,colour:C.tan,wear:.004});
      for(const [y,b,h] of [[.86,.238,.075],[.7,.212,.04],[.59,.194,.04]]){const m=p(0,y,b);k.plank(...m,.35,h,.016,{yaw,pitch:.17,colour:C.oak,wear:.003})}return [x,z]}
    const cup=(k,x,y,z)=>{turned(k,x,y,z,[[.0,.004],[.07,.004],[.076,.014],[.07,.011],[.03,.008]],mottle(C.china,.05),14);turned(k,x,y+.01,z,[[.02,0],[.026,.006],[.038,.04],[.041,.058],[.037,.056],[.034,.044],[0,.044]],(u,v)=>v>.8?[.13,.07,.035]:mottle(C.china,.05)(u,v),14);k.pole(Array.from({length:7},(_,i)=>{const a=-1.4+i/6*2.8;return [x+.036+Math.cos(a)*.018,y+.044-Math.sin(a)*.017,z]}),.0035,{sides:4,colour:C.china,wobble:0})};

    // Each thing the days ask for. k gathers what stands up and blocks the way, f what lies flat; T is the height of the bench.
    const T=.775,on=s=>s.has('bench')?T:0;
    const PROPS={
      sheet(k,f){f.grid(16,14,(u,v)=>[(u-.5)*2.05+.03*Math.sin(v*9),.008+.011*Math.abs(Math.sin(u*9+v*4)*Math.sin(v*11-u*3)),(v-.5)*1.75+.03*Math.sin(u*8)],mottle(C.linen,.13),{plain:true,uv:(u,v)=>[u*4,v*4]})},
      bench(k){k.plank(0,.755,-.15,1.5,.036,.58,{colour:C.pine,wear:.005});for(const x of [-.55,.55]){for(const s of [-1,1])leg(k,[x+s*.02,.735,-.15+s*.07],[x,0,-.15+s*.27],.022,C.pine);leg(k,[x,.3,-.33],[x,.3,.03],.014,C.pine);k.plank(x,.725,-.15,.05,.035,.5,{colour:C.pine})}},
      ladder(k){const x=.72,z=.05;for(const s of [-1,1]){leg(k,[x+s*.24,0,z+.42],[x+s*.17,1.78,z-.02],.022,C.pine);leg(k,[x+s*.22,0,z-.5],[x+s*.16,1.74,z-.06],.017,C.pine)}for(let i=1;i<7;i++){const t=i/7;k.plank(x,1.78*t,z+.42-.44*t,.46-.1*t,.022,.1,{colour:C.pine,wear:.004})}k.plank(x,1.79,z-.04,.42,.026,.2,{colour:C.pine});k.pole(line([x+.2,.75,z+.22],[x+.19,.75,z-.3],3,[0,-.07,0]),.004,{sides:4,colour:C.straw})},
      bucket(k,f,s){const x=s.has('ladder')?-.35:0,z=.35,p=[[0,.012],[.105,.012],[.112,0],[.15,.27],[.157,.275],[.15,.28],[.143,.265],[.13,.16],[0,.16]];turned(k,x,0,z,p,(u,v)=>v>.93?[.05,.065,.075]:mottle(0x5d6163,.16)(u,v),20);k.pole(Array.from({length:9},(_,i)=>{const a=i/8*Math.PI;return [x+Math.cos(a)*.155,.27-Math.sin(a)*.09,z+Math.sin(a)*.1]}),.004,{sides:4,colour:C.iron})},
      puddle(k,f){for(const [x,z,r] of [[.3,.55,.17],[-.24,.6,.1],[.46,.3,.05]])f.grid(18,2,(u,v)=>{const a=u*TAU,q=r*v*(1+.25*Math.sin(a*3+x*9)+.1*Math.sin(a*5));return [x+Math.cos(a)*q*1.3,.027,z+Math.sin(a)*q]},()=>[.055,.052,.045],flat)},
      lamp(k,f,s){const y=on(s),b=mottle(C.brass,.2);turned(k,-.5,y,-.12,[[0,0],[.1,0],[.1,.012],[.06,.03],[.02,.045],[.018,.09],[0,.09]],b);for(const [x,z,a] of [[-.22,-.25,.5],[-.12,-.06,.1]])k.pole(line([x,y+.014,z],[x+.26*Math.cos(a),y+.014,z+.26*Math.sin(a)],4),v=>.011+.004*Math.sin(v*12),{sides:8,colour:C.brass,wobble:0});
        turned(k,.4,y,-.2,[[.13,0],[.128,.02],[.05,.13],[.046,.13],[.12,.02]],mottle(0x35523c,.08),24);for(let i=0;i<7;i++)turned(k,-.35+i*.085,y,.06,[[0,0],[.013,0],[.013,.009],[.006,.011],[.006,.02],[0,.02]],b,8)},
      kettle(k,f,s){const y=on(s),x=-.2,z=-.15,m=mottle(0x5a3a22,.16);turned(k,x,y,z,[[0,0],[.12,0],[.135,.02],[.13,.09],[.09,.15],[.05,.165],[.052,.172],[.044,.168],[0,.12]],m,26);k.pole([[x+.11,y+.06,z],[x+.17,y+.09,z],[x+.21,y+.16,z]],v=>.024-.012*v,{sides:9,colour:0x5a3a22,wobble:0});k.pole(Array.from({length:11},(_,i)=>{const a=i/10*Math.PI;return [x+Math.cos(a)*.085,y+.14+Math.sin(a)*.12,z]}),.008,{sides:6,colour:C.dark,wobble:0});turned(k,x+.02,y,z+.22,[[0,0],[.055,0],[.05,.01],[.012,.022],[.016,.036],[0,.04]],m,18)},
      tools(k,f,s){const y=on(s),z=s.has('bench')?.03:.62,x=s.has('bench')?.45:-.5;k.pole(line([x,y+.014,z],[x+.3,y+.014,z+.06],3),v=>.011+.003*Math.sin(v*3),{sides:7,colour:C.pine});k.plank(x+.3,y+.02,z+.06,.03,.03,.11,{yaw:-.2,colour:C.iron,wear:.002});for(const q of [-1,1])k.pole([[x-.1,y+.01,z+.07],[x+.02,y+.01,z+.09+q*.012],[x+.09,y+.01,z+.1-q*.012]],.007,{sides:5,colour:C.iron});k.pole(line([x-.16,y+.012,z-.02],[x-.04,y+.012,z-.05],2),.012,{sides:7,colour:C.red});k.pole(line([x-.04,y+.01,z-.05],[x+.1,y+.01,z-.085],2),.004,{sides:5,colour:C.iron})},
      press(k,f,s){const y=on(s),x=-.2,z=-.15;k.plank(x,y+.025,z,.44,.045,.34,{colour:C.oak,wear:.003});const top=book(k,x,y+.05,z,0,C.blue,.25,.32,.1);k.plank(x,top+.03,z,.4,.045,.34,{colour:C.oak,wear:.003});k.plank(x,y+.42,z,.5,.05,.12,{colour:C.oak});for(const q of [-1,1])k.pole(line([x+q*.225,y+.02,z],[x+q*.225,y+.42,z],8),v=>.014+.003*Math.sin(v*90),{sides:8,colour:C.pine,wobble:0});
        k.pole(line([x,top+.05,z],[x,y+.52,z],10),v=>.021+.004*Math.sin(v*80),{sides:9,colour:C.pine,wobble:0});k.pole(line([x-.17,y+.535,z-.05],[x+.17,y+.535,z+.05],2),.013,{sides:7,colour:C.oak})},
      glue(k,f,s){const y=on(s),x=.32,z=s.has('bench')?-.2:.55;turned(k,x,y,z,[[0,0],[.055,0],[.06,.015],[.056,.09],[.062,.096],[.052,.09],[0,.075]],(u,v)=>v>.9?[.2,.12,.04]:mottle(C.iron,.2)(u,v));k.pole(line([x-.01,y+.07,z],[x+.09,y+.22,z-.03],3),v=>.012-.005*v,{sides:6,colour:C.pine})},
      stack(k,f,s){pile(k,s.has('bench')?.45:-.55,s.has('bench')?-.18:-.2,s.has('bench')?4:9,on(s))},stack2(k){pile(k,-.2,-.35,7);pile(k,-.32,.22,5)},stack3(k){pile(k,.22,-.3,10);pile(k,.3,.2,6)},
      book(k,f,s){const y=on(s);book(k,-.2,y,-.14,.35,C.green,.27,.37,.06);for(let i=0;i<5;i++)k.plank(.16+i*.018,y+.004+i*.004,-.12-i*.012,.25,.003,.35,{yaw:.12*i,colour:C.paper,wear:.002})},
      chair(k){chair(k,-.3,-.1,2.7)},chair2(k){const x=.45;chair(k,x,.05,-2.4)},
      cloth(k,f,s){const y=on(s),x=s.has('bench')?.52:.5,z=s.has('bench')?-.3:.5;for(let i=0;i<3;i++)k.grid(8,6,(u,v)=>[x+(u-.5)*(.3-i*.02)+.006*Math.sin(v*7),y+.008+i*.016+.008*Math.sin(Math.PI*u)*Math.sin(Math.PI*v)+.003*Math.sin(u*9),z+(v-.5)*(.24-i*.01)],mottle(C.cloth,.12),{plain:true,uv:(u,v)=>[u*2+i*.3,v*2]})},
      crate(k,f,s){const x=.1,z=-.25;for(const q of [-1,1]){for(let i=0;i<3;i++){k.plank(x,.09+i*.145,z+q*.27,.8,.13,.018,{colour:C.pine,wear:.005});k.plank(x+q*.39,.09+i*.145,z,.018,.13,.54,{colour:C.pine,wear:.005})}for(const r of [-1,1])k.plank(x+q*.36,.23,z+r*.285,.06,.44,.016,{colour:C.pine})}k.plank(x,.02,z,.78,.02,.54,{colour:C.pine});
        if(!s.has('straw')&&s.has('tools'))for(let i=0;i<4;i++)k.plank(x,.462,z-.21+i*.14,.82,.018,.125,{colour:C.pine,wear:.005});else for(let i=0;i<70;i++)k.blade([x+(random()-.5)*.68,.26,z+(random()-.5)*.42],[random()-.5,.8,random()-.5],.16+random()*.14,.006,.5,C.straw)},
      straw(k,f){for(let i=0;i<60;i++){const a=random()*TAU,r=.25+random()*.75;f.blade([Math.cos(a)*r,.03,Math.sin(a)*r*.8],[Math.cos(i*2.4),.03,Math.sin(i*2.4)],.12+random()*.12,.005,.06,C.straw)}},
      brushes(k,f,s){for(const [x,z,a] of [[-.05,.62,.3],[.12,.7,.05]]){const c=Math.cos(a),q=Math.sin(a);k.pole(line([x,.03,z],[x+.17*c,.03,z+.17*q],2),.011,{sides:6,colour:C.pine});k.plank(x+.21*c,.03,z+.21*q,.08,.022,.07,{yaw:-a,colour:C.iron});for(let i=0;i<14;i++)k.blade([x+.25*c,.03,z+.25*q+(i/13-.5)*.06],[c,.02,q],.075,.005,.03,C.black)}},
      tins(k){for(const [x,z,c] of [[-.62,.05,C.linen],[-.45,.28,C.brass],[-.72,.36,C.green]])turned(k,x,0,z,[[0,0],[.075,0],[.078,.006],[.075,.15],[.079,.156],[.066,.156],[.064,.135],[0,.135]],(u,v)=>v>.86?mottle(c,.05)(u,v):mottle(0x55534c,.16)(u,v))},
      plant(k){const x=0,z=-.1;turned(k,x,0,z,[[0,0],[.13,0],[.18,.27],[.2,.275],[.2,.32],[.175,.32],[.17,.29],[0,.285]],(u,v)=>v>.86?[.055,.04,.028]:mottle(C.clay,.15)(u,v),22);for(let i=0;i<17;i++){const a=i*2.4,l=.42+.24*random(),up=.9+.9*random();for(let j=1;j<11;j++){const t=j/11,w=Math.sin(Math.PI*Math.min(1,t*.9+.1))*.11,px=x+Math.cos(a)*l*t,pz=z+Math.sin(a)*l*t,py=.3+l*(up*t-1.05*t*t);for(const q of [-1,1])k.blade([px,py,pz],[Math.cos(a)*.4-q*Math.sin(a),.05,Math.sin(a)*.4+q*Math.cos(a)],w,.013,.35,0x2f4426,0x4d6434)}k.pole(Array.from({length:7},(_,j)=>{const t=j/6;return [x+Math.cos(a)*l*t,.3+l*(up*t-1.05*t*t),z+Math.sin(a)*l*t]}),.004,{sides:4,colour:0x3e4a26,wobble:0})}},
      can(k){turned(k,.5,0,.4,[[0,0],[.1,0],[.105,.01],[.095,.18],[.07,.21],[.066,.2],[0,.16]],mottle(0x44503f,.18));k.pole(line([.41,.05,.4],[.2,.25,.36],3),v=>.016-.006*v,{sides:7,colour:0x44503f});turned(k,.195,.245,.36,[[0,0],[.03,.012],[.03,.018],[0,.02]],mottle(0x44503f,.18),10);k.pole([[.59,.05,.4],[.67,.13,.41],[.63,.23,.41],[.55,.22,.4]],.008,{sides:5,colour:0x44503f})},
      sacks(k){for(const [x,z,s] of [[-.45,-.35,.25],[-.02,-.42,.22]]){k.lathe(x,0,z,[[0,0],[s*.85,.01],[s,.12],[s*.95,.3],[s*.55,.43],[s*.2,.47],[s*.3,.55],[s*.1,.53]],mottle(0x5b4c36,.2),{sides:16,wobble:.13,plain:true});k.pole(Array.from({length:9},(_,i)=>[x+Math.cos(i/8*TAU)*s*.23,.468,z+Math.sin(i/8*TAU)*s*.23]),.008,{sides:4,colour:C.straw})}},
      rods(k){for(let i=0;i<5;i++)k.pole(line([-.1+i*.05,.025+.012*(i%2),.75],[.35+i*.05,.025+.012*(i%2),-.65],4),.013,{sides:6,colour:C.pine});const x=.62,z=.15;for(let i=0;i<64;i++){const a=i*2.4,b=(i%4-1.5)*.18;k.blade([x,.16,z],[Math.cos(a),b,Math.sin(a)],.23,.005,.08,C.black)}turned(k,x,.12,z,[[0,0],[.035,0],[.035,.08],[0,.08]],mottle(C.oak),10);k.pole(line([x,.1,z],[x,.0,z],1),.013,{sides:6,colour:C.pine})},
      globe(k,f,s){const y=on(s),x=0,z=-.15,R=.2;turned(k,x,y,z,[[0,0],[.13,0],[.13,.02],[.05,.04],[.02,.07],[.018,.1],[0,.1]],mottle(C.dark,.2));k.grid(28,16,(u,v)=>{const a=u*TAU,b=(v-.5)*Math.PI;return [x+Math.cos(a)*Math.cos(b)*R,y+.33+Math.sin(b)*R,z+Math.sin(a)*Math.cos(b)*R]},(u,v)=>{const l=Math.sin(u*19+Math.sin(v*11)*1.7)+Math.sin(v*17+Math.cos(u*13)*2)+.4*Math.sin(u*47);return l>.75?[.2,.145,.07]:[.085,.115,.115]},{plain:true,round:true});
        k.pole(Array.from({length:15},(_,i)=>{const a=-1.95+i/14*Math.PI;return [x+Math.cos(a)*.222,y+.33+Math.sin(a)*.222,z]}),.007,{sides:5,colour:C.brass,wobble:0})},
      clock(k,f,s){const y=on(s),x=-.35,z=-.15;for(const q of [-1,1]){k.plank(x+q*.17,y+.13,z,.03,.26,.18,{colour:C.dark});k.plank(x,y+.13+q*.125,z,.37,.03,.2,{colour:C.dark})}turned(k,x,y+.03,z,[[0,0],[.075,0],[.075,.02],[0,.02]],mottle(C.brass),20);
        for(const [a,b,r] of [[.05,-.1,.055],[.18,-.24,.04],[.21,-.02,.03],[.33,-.12,.045]]){turned(k,a,y+.004,b,[[r*.72,0],[r,0],[r,.007],[r*.72,.007],[r*.72,0]],mottle(C.brass,.2),20);k.plank(a,y+.008,b,r*1.6,.005,.01,{colour:C.brass,wear:0});k.plank(a,y+.008,b,.01,.005,r*1.6,{colour:C.brass,wear:0})}
        turned(k,.55,y,-.22,[[0,.004],[.13,.004],[.135,.01],[.13,.013],[0,.012]],(u,v)=>{const t=(u*12)%1;return v>.5&&(t<.12||t>.88)&&v<.95?[.06,.05,.04]:[.3,.275,.215]},48)},
      boards(k,f,s){const y=on(s),z=s.has('bench')?.05:.1;for(let i=0;i<4;i++)k.plank(-.1+.03*i,y+.014+i*.024,z-.05*i,1.3-.1*i,.02,.16,{yaw:.05*(i%2?1:-1),colour:i%2?C.oak:C.tan,wear:.004})},
      shavings(k,f){for(let i=0;i<26;i++){const x=(random()-.5)*1.5,z=.25+random()*.55,a=random()*TAU,r=.018+random()*.014;f.grid(12,1,(u,v)=>{const t=u*9;return [x+Math.cos(a)*(u*.07+Math.cos(t)*r)-Math.sin(a)*(v-.5)*.03,.034+r+Math.sin(t)*r,z+Math.sin(a)*(u*.07+Math.cos(t)*r)+Math.cos(a)*(v-.5)*.03]},mottle(C.pine,.15),flat)}},
      broom(k){k.pole(line([.35,.12,.15],[-.55,1.35,-.35],5),.013,{sides:7,colour:C.pine});for(let i=0;i<46;i++){const a=i*2.4;k.blade([.35+Math.cos(a)*.03,.17,.15+Math.sin(a)*.03],[.35+Math.cos(a)*.35,-1,.22+Math.sin(a)*.35],.19,.007,-.02,C.straw,0x6a5630)}k.pole(Array.from({length:9},(_,i)=>[.345+Math.cos(i/8*TAU)*.036,.17,.15+Math.sin(i/8*TAU)*.036]),.006,{sides:4,colour:C.red});for(const q of [-1,1])k.pole(line([-.55,1.33,-.35+q*.09],[-.55+q*.02,0,-.35+q*.35],2),.016,{sides:6,colour:C.oak});k.plank(-.55,1.3,-.35,.05,.03,.24,{colour:C.oak})},
      papers(k,f,s){const y=on(s);for(let i=0;i<9;i++)k.plank(-.45+i*.11+random()*.05,y+.003+i*.0024,-.17+(random()-.5)*.22,.21,.002,.29,{yaw:random()*2.4,colour:i%4===2?0x51607a:C.paper,wear:.002})},
      bottle(k,f,s){const y=on(s);turned(k,.6,y,-.28,[[0,0],[.045,0],[.048,.01],[.048,.1],[.02,.125],[.018,.15],[.023,.152],[0,.15]],mottle(0x1f2a33,.1),16)},
      frame(k,f,s){pictureFrame(k,-.25,on(s),s.has('ladder')?-.5:-.32,.78,.6,true)},frame2(k){pictureFrame(k,.45,0,-.12,.5,.66,false)},
      basket(k){const x=.05,z=-.05;k.lathe(x,0,z,[[0,.015],[.2,.01],[.25,.1],[.27,.21],[.285,.215],[.27,.225],[.255,.2],[.22,.08],[0,.05]],(u,v)=>{const w=(Math.floor(u*34)+Math.floor(v*16))%2;return w?[.2,.14,.07]:[.12,.08,.04]},{sides:34,plain:true});k.pole(Array.from({length:13},(_,i)=>{const a=i/12*Math.PI;return [x+Math.cos(a)*.27,.21+Math.sin(a)*.24,z]}),.011,{sides:6,colour:C.tan});for(let i=0;i<26;i++)k.blade([x+(random()-.5)*.3,.09,z+(random()-.5)*.3],[random()-.5,.6,random()-.5],.13,.005,.5,C.straw)},
      letterpost(k){k.plank(.5,.012,.42,.2,.003,.13,{yaw:.4,colour:C.paper});turned(k,.6,0,.05,[[0,0],[.05,0],[.053,.01],[.053,.12],[.045,.13],[.05,.134],[.05,.16],[0,.163]],(u,v)=>v>.78?mottle(C.red)(u,v):mottle(0x35182a,.1)(u,v))},
      curtain(k){for(let i=0;i<5;i++)k.grid(26,6,(u,v)=>[(u-.5)*(1.2-.05*i),.035+i*.052+.022*Math.sin(u*31+i*2)*Math.sin(Math.PI*v)+.015*Math.sin(Math.PI*v),-.1+(v-.5)*(.62-.03*i)+.02*Math.sin(u*9+i)],mottle(i%2?0x4c2320:0x431e1c,.2),flat)},
      stands(k){for(const [x,z,yaw] of [[-.62,.35,.5],[.68,.35,-.5]]){leg(k,[x,.1,z],[x,1.05,z],.012,C.iron);for(let i=0;i<3;i++)leg(k,[x,.2,z],[x+Math.cos(i*2.09+yaw)*.24,0,z+Math.sin(i*2.09+yaw)*.24],.009,C.iron);k.plank(x,1.13,z,.44,.012,.3,{yaw,pitch:1.05,colour:C.dark});k.plank(x+.01*Math.sin(yaw),1.143,z+.016,.3,.003,.23,{yaw,pitch:1.05,colour:C.paper})}},
      drum(k){turned(k,0,.04,-.05,[[0,0],[.27,0],[.28,.01],[.28,.03],[.262,.035],[.262,.3],[.28,.305],[.28,.33],[.27,.335],[.255,.325],[0,.325]],(u,v)=>v>.88?mottle(C.china,.08)(u,v):v>.45&&v<.55?mottle(C.blue,.1)(u,v):mottle(C.red,.12)(u,v),32);for(let i=0;i<12;i++){const a=i/12*TAU,b=(i+.5)/12*TAU;for(const [p,q] of [[a,b],[b,a+TAU/12]])k.pole(line([Math.cos(p)*.274,p===a?.34:.08,-.05+Math.sin(p)*.274],[Math.cos(q)*.274,p===a?.08:.34,-.05+Math.sin(q)*.274],1),.004,{sides:4,colour:C.straw})}},
      candles(k,f,s){const y=on(s);for(let i=0;i<7;i++){const x=-.5+i*.15,z=-.2+.12*(i%2),h=.03+.05*((i*37)%7)/7;turned(k,x,y,z,[[0,.003],[.045,.003],[.05,.014],[.02,.01],[.018,.01],[.0165,h],[.011,h+.004],[0,h]],(u,v)=>v<.45?mottle(C.brass,.15)(u,v):mottle(0x9a8c6d,.06)(u,v),12);k.pole([[x,y+h,z],[x+.003,y+h+.012,z]],.0016,{sides:4,colour:C.black})}},
      cheese(k){k.plank(.12,.05,.35,.09,.04,.06,{yaw:.4,colour:0x8d6a24,wear:.003})},
      cups(k,f,s){const y=on(s);if(y){cup(k,.62,y,-.02);cup(k,.42,y,.05)}else{cup(k,.45,.0,.62);cup(k,.62,.0,.5)}},
      cake(k,f,s){const y=on(s),x=-.1,z=-.15;turned(k,x,y,z,[[0,0],[.06,0],[.05,.01],[.04,.05],[.15,.062],[.155,.07],[0,.068]],mottle(C.china,.05),26);k.grid(20,5,(u,v)=>{const a=.5+u*4.3,[r,h]=[[0,0],[.115,0],[.12,.04],[.118,.075],[.1,.083],[0,.083]][Math.round(v*5)];return [x+Math.cos(a)*r,y+.07+h,z+Math.sin(a)*r]},(u,v)=>v>.7?[.36,.32,.25]:[.19,.105,.045],flat);for(const a of [.5,4.8])k.plank(x+Math.cos(a)*.058,y+.108,z+Math.sin(a)*.058,.114,.07,.003,{yaw:-a,colour:0x8a6636,wear:0})}
    };
    function pictureFrame(k,x,y,z,w,h,cow){const lean=.24,p=(a,b,out=0)=>[x+a,y+b*Math.cos(lean)+out*Math.sin(lean),z+(h-b)*Math.sin(lean)*1+out*Math.cos(lean)],t=.05;
      for(const q of [-1,1])k.plank(...p(q*(w/2-t/2),h/2),t,h,.032,{pitch:-lean,colour:C.brass,wear:.003});for(const b of [t/2,h-t/2])k.plank(...p(0,b),w,t,.032,{pitch:-lean,colour:C.brass,wear:.003});
      // the picture: a field, a sky and, for the wider one, the cow
      const beast=(u,v)=>{const X=(u-.5)*1.5,Y=v,e=(a,b,r,s)=>((X-a)/r)**2+((Y-b)/s)**2<1;return e(0,.47,.27,.14)||e(-.33,.55,.09,.075)||e(-.24,.53,.12,.07)||[-.2,-.13,.13,.2].some(a=>Math.abs(X-a)<.022&&Y>.18&&Y<.45)||e(-.27,.63,.035,.02)||Math.abs(X-.275-.02*Math.sin(Y*9))<.009&&Y>.25&&Y<.5};
      k.grid(84,60,(u,v)=>p((u-.5)*(w-2*t),t+v*(h-2*t),.012),(u,v)=>{const g=.96+.05*Math.sin(u*61+v*13)+.04*Math.sin(v*83+u*9);if(cow&&beast(u,v)){const patch=Math.sin(u*21+1)+Math.sin(v*19+u*8)>.5;return patch?[.27*g,.245*g,.19*g]:[.105*g,.05*g,.028*g]}
        const hill=.36+.05*Math.sin(u*5+(cow?0:2))+.02*Math.sin(u*17);if(!cow&&((u-.7)/.12)**2+((v-.6)/.16)**2<1+.4*Math.sin(u*70)*Math.sin(v*50))return [.05*g,.075*g,.035*g];if(!cow&&Math.abs(u-.7)<.01&&v>hill-.05&&v<.6)return [.05,.035,.02];return v<hill?[(.075+.07*v)*g,(.09+.06*v)*g,.035*g]:[(.2+.09*(1-v))*g,(.205+.05*(1-v))*g,(.19+.02*v)*g]},flat)}

    // ---------- things left behind: each about its own middle, on the floor or a table ----------
    const LEFT={
      umbrella(k){const d=[.94,0,.2],at=t=>[(t-.5)*.82*d[0],.036,(t-.5)*.82*d[2]];k.pole(Array.from({length:13},(_,i)=>at(i/12*.8)),v=>v<.06?.006:.013+.02*Math.sin(Math.PI*Math.pow(v,.6)*.9)+.003*Math.sin(v*60),{sides:9,colour:C.black});k.pole([at(.78),at(.93),[at(.93)[0]+.04,.036,.12],[at(.93)[0]+.04,.036,.17],[at(.93)[0]-.01,.036,.18]],.011,{sides:7,colour:C.tan})},
      glove(k){const palm=(x0,z0,x1,z1,r)=>k.pole(line([x0,.02,z0],[x1,.016,z1],4),v=>r*(1-.25*v),{sides:8,colour:0x55534e,wobble:.12});k.grid(10,8,(u,v)=>{const w=.085+.02*Math.sin(v*2.6);return [(u-.5)*w,.006+.03*Math.sin(Math.PI*u)*(.7+.3*v),-.02+v*.15]},mottle(0x55534e,.15),flat);[[-.036,-.02,-.052,-.1],[-.013,-.02,-.018,-.125],[.011,-.02,.014,-.118],[.034,-.02,.046,-.09],[.045,.05,.1,-.005]].forEach(a=>palm(...a,.0125))},
      hat(k){k.lathe(0,0,0,[[.17,.018],[.175,.024],[.15,.012],[.105,.012],[.104,.05],[.1,.11],[.075,.135],[0,.14]],mottle(0x2b2621,.12),{sides:28,wobble:.02,plain:true});turned(k,0,.013,0,[[.108,0],[.109,.028],[.104,.03]],mottle(C.black,.05),28);for(let i=0;i<9;i++)k.blade([.09,.04,.05],[.3+i*.03,.9,.2],.17,.01,.4,C.red)},
      key(k){k.pole(line([-.09,.012,0],[.08,.012,0],3),.0085,{sides:8,colour:C.iron,wobble:.02});k.pole(Array.from({length:15},(_,i)=>{const a=i/14*TAU;return [-.125+Math.cos(a)*.036,.012,Math.sin(a)*.03]}),.0075,{sides:7,colour:C.iron,wobble:.02});for(const x of [.05,.072])k.plank(x,.012,.026,.012,.009,.036,{colour:C.iron,wear:0})},
      ticket(k){k.plank(0,.006,0,.16,.004,.085,{yaw:.4,colour:0x8d7a4c,wear:.002});k.plank(0,.0085,0,.11,.002,.012,{yaw:.4,colour:C.black,wear:0})},
      postcard(k){k.plank(0,.006,0,.21,.004,.14,{yaw:-.3,colour:C.paper,wear:.002});k.plank(0,.0085,0,.185,.002,.115,{yaw:-.3,colour:0x4b5f6c,wear:0})},
      letter(k){k.plank(0,.006,0,.22,.006,.13,{yaw:.3,colour:C.paper,wear:.002});turned(k,0,.009,0,[[0,0],[.017,0],[.018,.004],[0,.006]],mottle(C.red,.2),12)},
      dart(k){const c=mottle(C.paper,.1);for(const s of [-1,1]){k.grid(2,4,(u,v)=>[s*u*(.02+.13*v),.045+.012*u,-.17+v*.34],c,flat);k.grid(1,4,(u,v)=>[s*.003*(1-u),.045-.04*u*v,-.17+v*.34],c,flat)}},
      flower(k){for(let i=0;i<34;i++){const a=i*2.4,r=i/34;k.blade([Math.cos(a)*r*.03,.03+.02*(1-r),Math.sin(a)*r*.03],[Math.cos(a),.75-r*.75,Math.sin(a)],.05+.035*r,.014,.25,0x9c5a18,0xa8742c)}k.pole([[0,.03,0],[.06,.012,.06],[.15,.008,.1]],.005,{sides:5,colour:0x3e4a26})},
      petal(k){k.grid(12,14,(u,v)=>{const w=Math.sin(Math.PI*Math.pow(v,.7))*.07,a=(u-.5)*2;return [a*w,.008+.05*v*v+.03*a*a*Math.sin(Math.PI*v)+.004*Math.sin(v*22),-.11+v*.22]},(u,v)=>{const s=.9+.1*Math.sin((u-.5)*38);return [(.38-.04*v)*s,(.35-.02*v)*s,(.31-.06*(1-v))*s]},flat)},
      star(k){for(let i=0;i<16;i++){const a=i/16*TAU;k.pole(line([0,.012,0],[Math.cos(a)*(i%2?.09:.13),.012,Math.sin(a)*(i%2?.09:.13)],2),.004,{sides:4,colour:C.straw})}for(const r of [.03,.075])k.pole(Array.from({length:17},(_,i)=>[Math.cos(i/16*TAU)*r,.017,Math.sin(i/16*TAU)*r]),.0025,{sides:4,colour:C.red})},
      shell(k){k.grid(26,30,(u,v)=>{const t=v*TAU*2.6,r=.075*Math.pow(1-v,1.25),q=u*TAU;return [Math.cos(t)*r*.8+Math.cos(t)*Math.cos(q)*r*.75,.066+Math.sin(q)*r*.8,-.08+v*.2+Math.sin(t)*r*.5*Math.cos(q)]},(u,v)=>{const s=.75+.25*Math.sin(v*70);return [.33*s,.24*s,.17*s]},{plain:true,round:true})},
      feather(k){k.pole(Array.from({length:9},(_,i)=>[-.17+i*.0425,.012+.02*Math.sin(i/8*Math.PI),.02*Math.sin(i/8*3)]),v=>.0035*(1-v*.7),{sides:5,colour:C.paper});for(let i=0;i<44;i++){const t=.2+.8*i/44;for(const s of [-1,1])k.blade([-.17+t*.34,.012+.02*Math.sin(t*Math.PI),.02*Math.sin(t*3)],[.75,.02,s],.055*Math.sin(Math.PI*Math.min(1,.18+t*.8)),.005,.05,t>.8?0x3a3733:0x7d7b75)}},
      watch(k){turned(k,0,.004,0,[[0,0],[.045,.002],[.053,.012],[.05,.02],[.044,.022],[.043,.019],[0,.019]],(u,v)=>v>.75?((u*12)%1<.12&&v<.93?[.05,.045,.04]:[.32,.3,.25]):mottle(C.brass,.12)(u,v),36);k.plank(0,.025,.012,.004,.002,.026,{colour:C.black,wear:0});k.plank(.01,.025,-.008,.026,.002,.004,{yaw:.6,colour:C.black,wear:0});k.pole(Array.from({length:22},(_,i)=>[.055+.008*i,.008,.03*Math.sin(i*.55)]),v=>.0032+.0015*Math.sin(v*130),{sides:5,colour:C.brass,wobble:0})},
      button(k){turned(k,0,.004,0,[[0,0],[.028,0],[.032,.006],[.027,.012],[.022,.009],[0,.012]],mottle(0x9a8c72,.1),24)},
      coin(k){turned(k,0,.004,0,[[0,0],[.036,0],[.038,.004],[.036,.008],[.031,.007],[0,.0075]],(u,v)=>v>.82&&Math.sin(u*TAU*3)>.2?[.13,.09,.04]:mottle(0x65492a,.15)(u,v),26)},
      spectacles(k){for(const s of [-1,1]){k.pole(Array.from({length:19},(_,i)=>[s*.037+Math.cos(i/18*TAU)*.029,.032+Math.sin(i/18*TAU)*.026,0]),.0028,{sides:5,colour:C.brass,wobble:0});k.pole([[s*.066,.034,0],[s*.07,.034,.03],[s*.068,.02,.12],[s*.064,.007,.14]],.0022,{sides:4,colour:C.brass,wobble:0})}k.pole([[-.01,.036,0],[0,.043,0],[.01,.036,0]],.0025,{sides:4,colour:C.brass})},
      scarf(k){k.grid(30,8,(u,v)=>{const a=u*5.2,r=.05+u*.1;return [Math.cos(a)*r+(v-.5)*.09*Math.cos(a),.012+.03*Math.abs(Math.sin(v*5+u*7))*(1-u*.4),Math.sin(a)*r+(v-.5)*.09*Math.sin(a)]},(u,v)=>v<.12||v>.88?[.34,.31,.24]:mottle(0x7a1f1a,.14)(u,v),flat)},
      ribbon(k,c=0x36523e){k.grid(46,1,(u,v)=>{const a=u*20,r=u<.7?.016+u*.03:.037+(u-.7)*.5;return [Math.cos(a)*r,.006+v*.026,Math.sin(a)*r]},mottle(0x4c6b53,.1),flat)},
      bell(k){turned(k,0,.006,0,[[0,.066],[.018,.064],[.028,.045],[.034,.018],[.044,.002],[.04,.002],[.03,.016],[0,.05]],mottle(C.brass,.15),20);k.pole(Array.from({length:9},(_,i)=>[Math.cos(i/8*TAU)*.012,.084+Math.sin(i/8*TAU)*.012,0]),.003,{sides:5,colour:C.brass})},
      stone(k){k.stone(0,.028,0,.085,{squash:.42,detail:4,colour:0x5f5d57,jag:.16});k.plank(0,.058,0,.07,.002,.004,{yaw:.3,colour:0x8d8a80,wear:0})},
      compass(k){turned(k,0,.004,0,[[0,0],[.047,0],[.05,.004],[.05,.02],[.045,.023],[.043,.017],[0,.016]],(u,v)=>v>.8?((u*4)%1<.09?[.06,.05,.045]:[.33,.3,.24]):mottle(C.brass,.12)(u,v),32);k.plank(.012,.0235,0,.03,.002,.006,{yaw:.5,colour:C.red,wear:0});k.plank(-.014,.0235,.008,.03,.002,.006,{yaw:.5,colour:C.iron,wear:0})},
      tin(k){turned(k,0,.03,0,[[0,-.026],[.026,-.026],[.026,.05],[.028,.052],[.028,.075],[0,.077]],mottle(C.brass,.2),18)},
      pipe(k){turned(k,-.07,.004,0,[[0,0],[.018,.002],[.024,.02],[.025,.055],[.019,.055],[.016,.03],[0,.028]],(u,v)=>v>.85?[.04,.03,.028]:mottle(C.china,.08)(u,v),16);k.pole([[-.05,.014,0],[.02,.01,0],[.1,.01,.004]],v=>.0065-.002*v,{sides:7,colour:C.china,wobble:.02})},
      stick(k){k.pole(line([-.14,.013,.02],[.12,.013,-.02],5),v=>v>.9?.014:.0095,{sides:8,colour:C.tan});k.stone(.128,.016,-.021,.017,{detail:1,jag:.02,colour:C.tan})},
      dagger(k){k.plank(.05,.013,0,.21,.012,.03,{colour:C.pine,wear:.002});k.plank(.165,.013,0,.035,.01,.018,{yaw:.0,colour:C.red,wear:.002});k.plank(-.06,.014,0,.018,.018,.095,{colour:C.oak});k.pole(line([-.07,.015,0],[-.16,.015,0],2),.012,{sides:7,colour:C.oak})},
      pencil(k){k.pole(line([-.09,.008,0],[.07,.008,.01],2),.0068,{sides:6,colour:C.red,wobble:0});k.pole(line([.07,.008,.01],[.095,.008,.0115],1),v=>.0066-.006*v,{sides:6,colour:C.pine,wobble:0})},
      pen(k){k.pole(line([-.12,.009,0],[.1,.009,.02],4),v=>v>.93?.003:.0085,{sides:8,colour:0x7a5c2c,wobble:.02})},
      thimble(k){turned(k,0,.002,0,[[.02,0],[.021,.004],[.018,.006],[.0145,.036],[.009,.042],[0,.043]],(u,v)=>{const d=Math.sin(u*60)*Math.sin(v*50)>.4?.6:1;return [.27*d,.27*d,.265*d]},22)},
      block(k){k.plank(0,.024,0,.045,.042,.045,{yaw:.5,colour:0x6d3a22,wear:.003})},
      spoon(k){k.pole([[-.1,.014,0],[-.02,.02,0],[.045,.009,0]],v=>.0045+.003*(1-v),{sides:6,colour:0x807d74,wobble:0});k.grid(12,8,(u,v)=>{const a=u*TAU;return [.07+Math.cos(a)*v*.034,.004+.012*v*v,Math.sin(a)*v*.021]},mottle(0x8d8a80,.08),{plain:true,round:true})},
      brush(k){k.pole(line([-.12,.011,0],[.05,.011,0],4),v=>.006+.003*Math.sin(v*3),{sides:7,colour:C.red,wobble:0});k.pole(line([.05,.011,0],[.078,.011,0],1),.0085,{sides:8,colour:0x807d74,wobble:0});for(let i=0;i<14;i++)k.blade([.078,.011+.004*Math.sin(i),.004*Math.cos(i*2)],[1,.02,.1*Math.sin(i*3)],.05,.003,.05,C.tan)},
      candle(k){turned(k,0,.003,0,[[0,0],[.05,0],[.057,.014],[.05,.01],[.02,.008],[.021,.045],[.013,.06],[0,.052]],(u,v)=>v>.55?[.05,.045,.045]:mottle(C.china,.06)(u,v),20);k.pole([[0,.05,0],[.004,.072,0]],.002,{sides:4,colour:C.black})},
      ring(k){k.pole(Array.from({length:25},(_,i)=>[Math.cos(i/24*TAU)*.022,.004+.003,Math.sin(i/24*TAU)*.022]),.0042,{sides:8,colour:0x9a7426,wobble:0});k.stone(.023,.012,0,.008,{detail:1,colour:C.red,jag:.05})},
      lemon(k){k.lathe(0,0,0,[[0,-.055],[.008,-.05],[.026,-.036],[.037,0],[.028,.034],[.01,.048],[0,.055]].map(([r,y])=>[r,y+.056]),mottle(0xa07c14,.12),{sides:20,wobble:.03,plain:true})},
      egg(k){k.lathe(0,0,0,Array.from({length:33},(_,i)=>{const a=i/32*Math.PI;return [Math.sin(a)*(.028+.004*Math.cos(a)),.036-Math.cos(a)*.036]}),(u,v)=>Math.sin(u*89+Math.sin(v*31)*4)*Math.sin(v*71+Math.sin(u*44)*3)>.72?[.12,.08,.05]:[.27,.3,.26],{sides:44,plain:true})},
      tile(k){k.plank(0,.012,0,.15,.018,.15,{yaw:.35,colour:0x8d8d85,wear:.002});for(let i=0;i<4;i++)k.pole(Array.from({length:9},(_,j)=>{const a=-.06+j*.015,b=-.045+i*.03+.012*Math.sin(j*.8+i),c=Math.cos(.35),s=Math.sin(.35);return [a*c+b*s,.0215,-a*s+b*c]}),.0035,{sides:4,colour:0x22406b,wobble:0})},
      bottle(k){turned(k,0,.002,0,[[0,0],[.028,0],[.031,.006],[.031,.075],[.013,.095],[.012,.112],[.017,.114],[.017,.122],[0,.122]],(u,v)=>v>.9?[.16,.1,.05]:[.03+.02*Math.sin(u*70),.09+.04*Math.sin(u*70),.055],24);k.plank(0,.045,.0315,.036,.036,.002,{colour:C.paper,wear:.001})},
      lamp(k){turned(k,0,.002,0,[[0,0],[.04,0],[.042,.006],[.02,.014],[.05,.03],[.062,.05],[.045,.07],[.02,.078],[.012,.088],[0,.094]],mottle(C.brass,.25),24);k.pole([[.05,.045,0],[.1,.052,0],[.14,.07,0]],v=>.018-.009*v,{sides:8,colour:C.brass});k.pole([[-.05,.055,0],[-.09,.075,0],[-.1,.05,0],[-.075,.03,0],[-.045,.034,0]],.0055,{sides:6,colour:C.brass})}
    };
    // Small things are drawn larger than they are, as the hall's are, so that they can be seen from standing up.
    const SIZE={umbrella:1.45,hat:1.6,scarf:1.8,feather:1.8,dart:1.5,star:1.7,glove:2,shell:1.8,stone:1.7,postcard:1.6,letter:1.6,lamp:1.9,tile:1.7,stick:1.9,dagger:1.8,ribbon:2.2},SMALL=2.5;

    function label(text,w,h,{px=512,ink='#2b1d12',paper='#cdbf9c'}={}){// a card with a few words on it, in the library's small capitals
      const map=canvasTexture((c,W,H)=>{c.fillStyle=paper;c.fillRect(0,0,W,H);c.strokeStyle='rgba(60,36,18,.55)';c.lineWidth=W*.008;c.strokeRect(W*.03,W*.03,W*.94,H-W*.06);c.fillStyle=ink;c.textAlign='center';c.textBaseline='middle';const words=text.split(' '),rows=[''];const size=Math.min(H*.3,W*.12);c.font=`${size}px Georgia,serif`;for(const q of words){const n=(rows[rows.length-1]+' '+q).trim();if(c.measureText(n).width>W*.84&&rows[rows.length-1])rows.push(q);else rows[rows.length-1]=n}rows.forEach((r,i)=>c.fillText(r,W/2,H/2+(i-(rows.length-1)/2)*size*1.2))},px,Math.round(px*h/w));
      return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshStandardMaterial({map,color:0x9a9384,roughness:1,side:THREE.DoubleSide}))}
    const pickMat=new THREE.MeshBasicMaterial({visible:false});
    function pick(group,w,h,d,y,data){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),pickMat);m.position.y=y;m.userData={type:'day-book',...data};group.add(m);interactables.push(m);shown.push(m);return m}
    function group(name,x,z,y=0,yaw=0,s=1,parent=root){const g=new THREE.Group();g.name=name;g.position.set(x,y,z);g.rotation.y=yaw;g.scale.setScalar(s);parent.add(g);return g}
    const block=(x,z,w,d,name)=>{const c=collider?.(x,z,w,d,name);if(c)blocks.push(c)};
    // Lays out a list of things in a group and says how much floor what stands there takes.
    function lay(g,list){const k=kit(),f=kit(),names=new Set(list.map(s=>s.split(':')[0]));let sign=null;for(const item of list){const [name,text]=item.split(':');if(name==='sign')sign=text;else PROPS[name]?.(k,f,names)}
      if(f.faces)f.mesh(g);let box=null;if(k.faces){const m=k.mesh(g);m.geometry.computeBoundingBox();box=m.geometry.boundingBox}
      if(sign){const s=label(sign,.42,.26);s.position.set(-.5,.2,.8);s.rotation.x=-.22;g.add(s);const b=kit();b.plank(-.5,.2,.785,.46,.3,.014,{pitch:-.22,colour:C.oak});for(const q of [-1,1])b.pole(line([-.5+q*.18,.3,.76],[-.5+q*.18,0,.6],1),.009,{sides:5,colour:C.oak});b.mesh(g)}
      return box}

    // ---------- the day book itself ----------
    const book$={page:null};
    function lines(n){const e=entry(n),out=e.n.slice();if(n===day&&returned(n))out.push(`${e.l[2]}: gone back where it came from. We are obliged to whoever took it.`);return out}
    function openPage(n){const back=day-n;showCard({kicker:back?'THE DAY BOOK, A PAGE BACK':'THE DAY BOOK',title:dateOf(n),text:lines(n).join('\n\n')+(back?'':`\n\nIn hand: ${e0(n).w[0].replace(/^./,c=>c.toLowerCase())}.\nLeft behind: ${e0(n).l[2].replace(/^./,c=>c.toLowerCase())}${returned(n)?' (returned)':`, ${SPOTS[e0(n).l[4]][3]}`}.`),
      label:back>=6?'Back to today':'Turn back a page',note:'Kept by the librarian, and by whoever is passing.',go:()=>openPage(back>=6?day:n-1)});if(!back)analytics?.track?.('Day Book Read')}
    const e0=entry;
    function drawPages(c,W,H){c.fillStyle='#b9ab8a';c.fillRect(0,0,W,H);const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(80,52,24,.25)');g.addColorStop(.12,'rgba(80,52,24,0)');g.addColorStop(.46,'rgba(60,36,16,0)');g.addColorStop(.5,'rgba(40,22,10,.55)');g.addColorStop(.54,'rgba(60,36,16,0)');g.addColorStop(.9,'rgba(80,52,24,0)');g.addColorStop(1,'rgba(80,52,24,.25)');c.fillStyle=g;c.fillRect(0,0,W,H);
      c.lineWidth=1;for(const x0 of [0,W/2]){c.strokeStyle='rgba(70,90,110,.35)';for(let y=112;y<H-30;y+=30){c.beginPath();c.moveTo(x0+34,y);c.lineTo(x0+W/2-34,y);c.stroke()}c.strokeStyle='rgba(140,50,40,.45)';c.beginPath();c.moveTo(x0+70,60);c.lineTo(x0+70,H-24);c.stroke()}
      const page=(n,x0)=>{c.fillStyle='#24170d';c.textAlign='left';c.font='italic bold 26px Georgia,serif';c.fillText(dateOf(n),x0+78,70);c.font='italic 21px Georgia,serif';let y=106;for(const s of lines(n)){let row='';for(const w of s.split(' ')){if(c.measureText(row+w).width>W/2-126){c.fillText(row,x0+78,y);row='';y+=30}row+=w+' '}c.fillText(row,x0+78,y);y+=45}};page(day-1,0);page(day,W/2)}
    const fixedGroup=new THREE.Group();fixedGroup.name='day-book';scene.add(fixedGroup);let pages=null;
    {// a clerk's sloping desk, its back against the end of the table, the reader to the south of it
      const g=group('day-book-desk',DESK.x,DESK.z,0,0,1,fixedGroup),k=kit(),oak={colour:C.dark,wear:.004};
      for(const x of [-.56,.56]){for(const [z,h] of [[-.27,1.3],[.27,1.06]]){k.pole(line([x,0,z],[x,h,z],12),v=>.034+.012*Math.sin(v*24)*(v>.15&&v<.7?1:0),{sides:9,colour:C.dark,wobble:.01})}k.plank(x,.24,0,.05,.05,.5,oak);k.plank(x,1.12,0,.05,.16,.56,oak)}
      k.plank(0,.24,0,1.1,.045,.05,oak);k.plank(0,1.08,.28,1.16,.13,.035,oak);k.plank(0,1.2,-.29,1.16,.24,.035,oak);k.plank(0,1.24,.02,1.3,.035,.66,{...oak,pitch:.36});k.plank(0,1.36,-.33,1.3,.035,.14,oak);k.plank(0,1.155,.325,1.3,.05,.025,oak);
      turned(k,.45,1.378,-.33,[[0,0],[.05,0],[.053,.01],[.048,.05],[.02,.062],[.02,.075],[.027,.08],[0,.074]],mottle(0x2c3134,.12),18);k.pole([[.3,1.385,-.35],[.12,1.387,-.32],[-.02,1.385,-.31]],v=>.006-.002*v,{sides:6,colour:C.red});k.mesh(g);
      const vol=group('day-book-ledger',0,.03,1.262,0,1,g);vol.rotation.x=.36;const b=kit(),leaf=x=>.02+.05*Math.pow(Math.min(1,Math.abs(x)/.09),.55)*(1-.35*Math.abs(x)/.46);
      b.plank(0,.009,0,.98,.014,.57,{colour:C.green,wear:.002});b.grid(40,1,(u,v)=>[(u-.5)*.92,v?leaf((u-.5)*.92):.015,.262],mottle(0x7d6c4c,.2),flat);for(const s of [-1,1])b.grid(1,6,(u,v)=>[s*.46,u*leaf(.46)+.01*(1-u),(v-.5)*.524],mottle(0x7d6c4c,.2),flat);b.mesh(vol);
      const sheet=new THREE.PlaneGeometry(.92,.524,40,1);{const p=sheet.attributes.position;for(let i=0;i<p.count;i++)p.setXYZ(i,p.getX(i),leaf(p.getX(i))+.001,-p.getY(i));sheet.computeVertexNormals()}
      pages=new THREE.Mesh(sheet,new THREE.MeshLambertMaterial({color:0x8a8070}));vol.add(pages);
      const plate=label('THE DAY BOOK',.36,.09,{ink:'#2a1c0c',paper:'#8d7238'});plate.position.set(0,1.08,.3);g.add(plate);
      const m=new THREE.Mesh(new THREE.BoxGeometry(1.3,.5,.8),pickMat);m.position.y=1.3;m.userData={type:'day-book',id:'day-book',title:'The day book',author:'What happened here last night, more or less.',action:'READ',act:()=>openPage(day)};g.add(m);interactables.push(m);collider?.(DESK.x,DESK.z,1.3,.72,'the day book')}

    // ---------- laying out a day ----------
    function clear(){for(const m of shown){const i=interactables.indexOf(m);if(i>=0)interactables.splice(i,1)}shown=[];for(const b of blocks)b.inactive=true;blocks=[];things=null;if(root){scene.remove(root);root.traverse(o=>{if(!o.isMesh)return;o.geometry.dispose();if(o.material.map?.isTexture&&!o.material.vertexColors){o.material.map.dispose();o.material.dispose()}});root=null}}
    function begin(n){clear();day=n;const e=entry(n);root=new THREE.Group();root.name='the-day';scene.add(root);
      // the job in hand
      const g=group('day-work',WORK.x,WORK.z,.03,TURN,SCALE),box=lay(g,e.w[2]);pick(g,1.9,1.3,1.5,.65,{id:'work',title:e.w[0],author:e.w[1],action:'LOOK',reach:7});
      if(box){const w=(box.max.x-box.min.x)*SCALE,d=(box.max.z-box.min.z)*SCALE,cx=(box.max.x+box.min.x)/2*SCALE,cz=(box.max.z+box.min.z)/2*SCALE,c=Math.cos(TURN),s=Math.sin(TURN);block(WORK.x+cx*c+cz*s,WORK.z-cx*s+cz*c,Math.abs(w*c)+Math.abs(d*s)-.2,Math.abs(d*c)+Math.abs(w*s)-.2,'the job in hand')}
      // an evening just over: its chairs in a curve, one of them pushed back, round a small table
      if(e.e){const [title,text,id,count,table]=e.e,v=group('day-event',EVENT.x,EVENT.z,.03,0,SCALE),k=kit(),spare=n%count;
        for(let i=0;i<count;i++){const a=-.5+(i+.5)/count*(Math.PI+1),r=i===spare?1.36:1.1,yaw=Math.PI/2-a+(i===spare?.7:(random()-.5)*.24),[x,z]=chair(k,Math.cos(a)*r,Math.sin(a)*r,yaw);block(EVENT.x+x*SCALE,EVENT.z+z*SCALE,.62,.62,'a chair left out')}k.mesh(v);
        const t=group('day-event-table',0,-.1,0,0,1,v),q=kit();turned(q,0,0,-.15,[[0,0],[.2,0],[.2,.02],[.05,.06],[.03,.12],[.04,.3],[.03,.55],[.08,.72],[.08,.74],[0,.74]],mottle(C.dark,.15),18);q.plank(0,.757,-.15,.9,.03,.5,{colour:C.oak,wear:.003});const f=kit(),set=new Set(['bench']);for(const name of table)if(name==='cups'){cup(q,.3,T,-.02);cup(q,.34,T,-.24);cup(q,-.34,T,-.3)}else if(name==='book')book(q,-.24,T,-.05,.5,C.blue,.18,.25,.05);else PROPS[name](q,f,set);q.mesh(t);block(EVENT.x,EVENT.z-.37,1.35,.8,'a table left out');
        pick(t,1.1,1,.8,.6,{id:'event',title,author:text,reach:7,action:'LOOK',act:id?()=>showCard({kicker:'AN EVENING JUST OVER',title,text,label:'Take up the book',note:'It is still open at the beginning, for you.',go:()=>openBook(id)}):undefined})}
      // what was left behind
      if(!returned(n)){const [kind,room,name,text,spot]=e.l,[x,z,y,where]=SPOTS[spot],v=group('day-lost',x,z,y+.004,n*1.7%TAU,1),k=kit();(LEFT[kind]||LEFT.button)(k);k.mesh(v);v.children[0].scale.setScalar(SIZE[kind]||SMALL);const tag=label('FOUND',.17,.09,{px:256});tag.rotation.x=-Math.PI/2;tag.position.set(.24,.004,.16);v.add(tag);
        const back=()=>{try{storage?.setItem('athenaeum-day-returned',String(n))}catch(err){}things.lost.visible=false;const i=interactables.indexOf(things.lostPick);if(i>=0)interactables.splice(i,1);paint();analytics?.track?.('Lost Thing Returned');roomLink(room)?.()};
        things={lost:v,lostPick:pick(v,.9,.6,.9,.25,{id:'lost',title:name,author:`Left behind, ${where}. There is a label.`,action:'LOOK',act:()=>showCard({kicker:'LEFT BEHIND',title:name,text:`${text}\n\nFound last night, ${where}.`,label:'Take it back where it came from',note:'The library will show you the way.',go:back})})}}
      if(e.m)marks(e.m);paint()}
    function paint(){const old=pages.material.map;pages.material.map=canvasTexture(drawPages,1024,584);if(pages.material.map)pages.material.map.anisotropy=4;pages.material.needsUpdate=true;old?.dispose?.()}

    // Marks on the floor: paw prints in plaster dust, soot before the fire, petals and leaves. Flat, and nothing to be tripped over.
    function marks(kind){const f=kit();
      const scatter=(n,cx,cz,r,fn)=>{for(let i=0;i<n;i++){const a=random()*TAU,q=r*Math.sqrt(random());fn(cx+Math.cos(a)*q,cz+Math.sin(a)*q*.8,random()*TAU,i)}};
      if(kind==='paws'){const way=[[-8.6,17.9],[-6.8,18.4],[-4.9,17.2],[-3,16.9],[-1.2,18],[.7,17.4],[2.6,15.9],[4.4,14.9]];let odd=0;for(let i=0;i<way.length-1;i++){const [x0,z0]=way[i],[x1,z1]=way[i+1],L=Math.hypot(x1-x0,z1-z0),dx=(x1-x0)/L,dz=(z1-z0)/L;for(let t=0;t<L;t+=.21){const s=odd++%2?1:-1,x=x0+dx*t-dz*s*.05,z=z0+dz*t+dx*s*.05,fade=1-(i+t/L)/way.length*.72,pad=(a,b,r)=>f.grid(8,1,(u,v)=>[x+dx*a-dz*b+Math.cos(u*TAU)*r*v,.036,z+dz*a+dx*b+Math.sin(u*TAU)*r*v],()=>[.33*fade+.05,.32*fade+.05,.29*fade+.05],flat);pad(0,0,.026);for(const [a,b] of [[.036,-.03],[.052,-.011],[.052,.011],[.036,.03]])pad(a,b,.011)}}}
      else if(kind==='soot')scatter(120,-13,-25.9,1.9,(x,z,a,i)=>f.grid(9,1,(u,v)=>{const r=(.02+.09*(i%7===0))*v*(1+.3*Math.sin(u*TAU*3+i));return [x+Math.cos(u*TAU)*r,.034+i*.00003,z+Math.sin(u*TAU)*r]},()=>[.03,.028,.026],flat));
      else if(kind==='petals')scatter(60,EVENT.x+1,EVENT.z,2.6,(x,z,a)=>f.blade([x,.045,z],[Math.cos(a),.05,Math.sin(a)],.09,.03,.12,0x7d3a35,0x96665a));
      else if(kind==='leaves')scatter(54,-1,28.3,3.4,(x,z,a,i)=>{const c=[0x6b4a1f,0x7a3d1c,0x5d5426][i%3];f.blade([x,.045,z],[Math.cos(a),.06,Math.sin(a)],.17,.05,.12,c)});
      else if(kind==='feathers')scatter(20,-7.2,18.6,2.6,(x,z,a)=>{for(const s of [-.25,0,.25])f.blade([x,.045,z],[Math.cos(a+s),.1,Math.sin(a+s)],.14,.014,.1,0x7d7b75)});
      else if(kind==='papers')scatter(9,EVENT.x+1.2,EVENT.z+.2,2.2,(x,z,a,i)=>f.plank(x,.038+i*.001,z,.32,.002,.45,{yaw:a,colour:C.paper,wear:.003}));
      if(f.faces){const m=f.mesh(root);m.name='day-marks';m.raycast=()=>{}}}

    // ---------- the librarian, about the day's business ----------
    // Where they go, which way they look when they are there, and how they hold their head (residents.js reads `pose`).
    const JOBS={ledger:()=>({at:[DESK.x,10.05],to:[DESK.x,DESK.z],pose:'down'}),work:()=>({at:[-8.1,18.2],to:[WORK.x,WORK.z],pose:entry(day).w[2].includes('ladder')?'up':'down'}),
      event:()=>entry(day).e?{at:[-10,21],to:[EVENT.x,EVENT.z],pose:'down'}:null,lost:()=>{if(!things?.lost.visible)return null;const [x,z]=SPOTS[entry(day).l[4]],away=entry(day).l[4]==='window'||entry(day).l[4]==='hearth'?[0,1.4]:entry(day).l[4]==='table'?[1,1.7]:[1.2,.4];return {at:[x+away[0],z+away[1]],to:[x,z],pose:'down'}}};
    const life={mode:'stroll',left:40,job:null,way:null,near:0,turn:0};
    const late=()=>{const h=now().getHours();return h>=23||h<6};
    function choose(){const order=late()?['ledger','work','ledger']:['work','ledger','lost','event'];const name=order[life.turn++%order.length],job=JOBS[name]();if(!job)return null;if(name==='ledger'&&late())job.pose='nod';return {name,...job}}
    const face=(who,x,z,dt)=>{const want=Math.atan2(who.position.x-x,who.position.z-z),d=Math.atan2(Math.sin(want-who.rotation.y),Math.cos(want-who.rotation.y));who.rotation.y+=d*(1-Math.exp(-4*dt))};
    // True while the librarian is about something; false, and they go on with their usual round.
    function librarian(who,dt){
      if(life.mode==='stroll'){who.userData.pose=null;life.left-=dt;if(life.left>0)return false;const job=choose();if(!job){life.left=6;return false}const way=routeTo(who.position.x,who.position.z,...job.at);if(!way?.length){life.left=12;return false}life.job=job;life.way=way.slice();life.mode='go';return true}
      const p=who.position,seen=player?Math.hypot(player.pos.x-p.x,player.pos.z-p.z):99;
      if(life.mode==='go'){const next=life.way[0];if(!next){life.mode='there';life.left=life.job.pose==='nod'?150:26+random()*22;life.near=0;return true}const dx=next[0]-p.x,dz=next[1]-p.z,L=Math.hypot(dx,dz);if(L<.18){life.way.shift();return true}if(seen<1.1&&(player.pos.x-p.x)*dx+(player.pos.z-p.z)*dz>0)return true;const s=Math.min(L,dt*.85)/L;p.x+=dx*s;p.z+=dz*s;p.y+=(floorAt(p.x,p.z)-p.y)*Math.min(1,dt*8);face(who,next[0],next[1],dt);return true}
      life.left-=dt;const asleep=life.job.pose==='nod';if(asleep&&seen<2.8){life.near+=dt;if(life.near>1.6){life.job.pose='down';life.left=20;showNotice('The librarian opens one eye. “I was checking the entry for accuracy.”',5)}}
      const talk=!asleep&&seen<2.6;who.userData.pose=talk?null:life.job.pose;if(talk)face(who,player.pos.x,player.pos.z,dt);else face(who,...life.job.to,dt);
      if(life.left<=0&&!talk){who.userData.pose=null;life.mode='stroll';life.left=life.turn%2?8:35}return true}

    function interact(focus){const d=focus?.userData;if(d?.type!=='day-book')return false;if(d.act)d.act();else showNotice(`${d.title}. ${d.author}`,6);return true}
    let check=0;function update(t){if(t<check)return;check=t+30;if(today()!==day&&(!player||Math.hypot(player.pos.x-WORK.x,player.pos.z-WORK.z)>24||player.pos.y<-3||player.pos.y>9))begin(today())}
    begin(today());
    return {interact,update,librarian,life,begin,entry,openPage,tell:()=>{const s=entry(day).n;return `It is all in the day book, which nobody reads. ${s[0]} ${s[1]}`},get day(){return day},get root(){return root},get blocks(){return blocks},desk:DESK,work:WORK,event:EVENT,spots:SPOTS};
  };
  Object.assign(window.createDayBook,{dayOf,dateOf,SPOTS,DESK,WORK,EVENT});
})();
