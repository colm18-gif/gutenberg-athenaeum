// Christmas sounds (24 December 2026, the owner's wish: some Christmas sounds for the next few days), in the season of
// christmas.js (1 December to Twelfth Night, or any day with ?christmas; ?carols brings the singers within seconds).
//
// Outside the Grand Hall, in the cold: carol singers come and stand under the north windows, a sleigh goes by, and the
// church bells ring, most of all on Christmas Day. They are heard through the glass, muffled and quiet from the rug and
// clearer the nearer a reader goes to the windows. One thing at a time, with long gaps, and never over a record, a book
// being read aloud or a menu. On a stool under the windows are the mince pies: KNOCK ON THE GLASS asks for a carol,
// GIVE THEM THE PIES sends the singers home content for the rest of the visit, and a fresh plate brings them back.
//
// By the gramophone, a stand of old Christmas records (`RECORDS`), played through its horn: each press puts on the next,
// or lifts the needle. The gramophone goes on reading books aloud as before; one stops for the other.
//
// Every recording is from Wikimedia Commons, public domain or CC0 (assets/audio/CREDITS.md). The singers and the sleigh
// are decoded one at a time at a low rate, as they are heard through glass, and let go when they are done; the records
// stream. Nothing is fetched until it is about to be heard, and in low-bandwidth mode only what the reader asks for.
// No lights.
(function(){
  'use strict';
  const AUDIO='assets/audio/';
  const CAROLS=[
    {key:'carol-wenceslas',title:'Good King Wenceslas'},
    {key:'carol-wassail',title:'Here We Come A-wassailing'},
    {key:'carol-angels',title:'Angels We Have Heard on High'},
    {key:'carol-rose',title:'Lo, How a Rose E’er Blooming'},
    {key:'carol-silent-night',title:'Silent Night'}
  ];
  const RECORDS=[
    {key:'record-god-rest',title:'God Rest You Merry, Gentlemen',by:'The Carol Singers',label:'#1f3a5c',note:'An Edison Blue Amberol, number 3346.'},
    {key:'record-stille-nacht',title:'Stille Nacht',by:'Ernestine Schumann-Heink',label:'#7a1f22',note:'Franz Gruber’s tune, in its own German.'},
    {key:'record-symphony',title:'Christmas Symphony',by:'Prince’s Orchestra',label:'#2f4a35',note:'Recorded in 1912.'},
    {key:'record-shchedryk',title:'Щедрик · Shchedryk',by:'the Ukrainian choir of Oleksandr Koshyts',label:'#20466e',note:'New York, 1922: Leontovych’s song, before it was ever called Carol of the Bells.'}
  ];
  const STAND={x:-18.32,z:11.28},HORN={x:-18.25,z:10},STOOL={x:1.55,z:-28.75},WINDOWS_Z=-30;
  const RATE=24000,HALL=['main-library','upper-floor'],WINGS=['east-wing','west-wing'];
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const isChristmasDay=date=>date.getMonth()===11&&date.getDate()===25;
  const isChristmasEve=date=>date.getMonth()===11&&date.getDate()===24;

  // What is heard outside, in turn: a carol, then something else, then a carol. On Christmas Day the bells come first and
  // come back oftener; on Christmas Eve the first carol is Silent Night.
  function programme(date=new Date(),random=Math.random){
    const deck=[];let n=0;
    const carol=()=>{if(!deck.length){const all=[...CAROLS];while(all.length)deck.push(all.splice(Math.floor(random()*all.length),1)[0])}
      if(n===0&&isChristmasEve(date)){const i=deck.findIndex(c=>c.key==='carol-silent-night');deck.unshift(deck.splice(i,1)[0])}
      n++;return {kind:'carol',...deck.shift()}};
    const bells={kind:'bells',key:'scrooge-bells'},sleigh={kind:'sleigh',key:'christmas-sleigh'};
    const order=isChristmasDay(date)?['bells','carol','sleigh','carol']:['carol','sleigh','carol','bells'];let i=0;
    return {next(){const kind=order[i++%order.length];return kind==='carol'?carol():kind==='bells'?bells:sleigh},carol};
  }
  // How the outside is heard from z in the hall: `near` runs from 0 at the entrance to 1 under the north windows.
  function through(z){const near=clamp((8-z)/(8-(WINDOWS_Z+4)),0,1),k=near*near;return {near,gain:.7+2.7*k,cutoff:750+3450*k}}

  window.ATHENAEUM_CHRISTMAS_SOUNDS={CAROLS,RECORDS,programme,through,STAND,STOOL};

  window.createChristmasSounds=function(options){
    const {THREE,scene,MAT,canvasTexture,interactables,collider,player,showNotice,audio,place,covered=()=>false,reading=()=>false,listening=()=>false,quietBook=()=>{},
      lowBandwidth=()=>false,muted=()=>false,platter=null,analytics=null,search=location.search,now=()=>new Date(),random=Math.random,fetcher=(...a)=>fetch(...a),makeAudio=()=>new Audio()}=options;
    const query=new URLSearchParams(search),asked=query.has('carols'),date=now();
    if(!window.christmasSeason?.inSeason(date)&&!query.has('christmas')&&!asked)return null;
    const between=(a,b)=>a+random()*(b-a);
    const session=(()=>{try{return window.sessionStorage}catch(e){return null}})();
    const HOME='athenaeum-carols-home';
    let home=false;try{home=session?.getItem(HOME)==='true'}catch(e){}
    if(asked)home=false;

    // ---------- the things in the hall ----------
    const owned=[],own=x=>{owned.push(x);return x},std=p=>own(new THREE.MeshStandardMaterial(p));
    const wood=MAT.darkWood||std({color:0x3a2416,roughness:.7}),brass=MAT.brass||std({color:0xb08d3a,metalness:.6,roughness:.4});
    const root=new THREE.Group();root.name='christmas-sounds';scene.add(root);
    const add=(parent,geometry,material,x,y,z)=>{const m=new THREE.Mesh(own(geometry),material);m.position.set(x,y,z);parent.add(m);return m};
    const mark=(m,data)=>{m.userData=data;interactables.push(m);return m};
    const holly=std({color:0x24452c,roughness:.8,flatShading:true}),berry=std({color:0x9a1f22,roughness:.5});
    const sprig=(parent,x,y,z,s=1)=>{for(let i=0;i<5;i++){const leaf=add(parent,new THREE.ConeGeometry(.028*s,.12*s,5),holly,x+Math.cos(i*1.26)*.05*s,y,z+Math.sin(i*1.26)*.05*s);leaf.scale.z=.35;leaf.rotation.set(Math.PI/2,0,i*1.26+Math.PI/2)}
      for(let i=0;i<3;i++)add(parent,new THREE.SphereGeometry(.014*s,8,6),berry,x+Math.cos(i*2.1)*.018*s,y+.016*s,z+Math.sin(i*2.1)*.018*s)};
    const paper=(draw,w,h)=>std({map:own(canvasTexture(draw,w,h)),roughness:.95});

    // The stand of records: a small table, a box of sleeves on edge, one leaning out, and a written card.
    const standData={type:'christmas-records',title:'The Christmas records',action:'PLAY ONE',author:''};
    {const g=new THREE.Group();g.position.set(STAND.x,0,STAND.z);g.rotation.y=Math.PI/2;root.add(g);
      const parts=[add(g,new THREE.BoxGeometry(.62,.05,.52),wood,0,.72,0)];
      for(const [x,z] of [[-.26,-.21],[.26,-.21],[-.26,.21],[.26,.21]])parts.push(add(g,new THREE.BoxGeometry(.045,.7,.045),wood,x,.35,z));
      parts.push(add(g,new THREE.BoxGeometry(.6,.03,.46),wood,0,.2,0));
      const crate=MAT.wood||wood;for(const [w,h,d,x,y,z] of [[.46,.02,.34,0,.755,-.03],[.46,.2,.02,0,.85,.14],[.46,.2,.02,0,.85,-.2],[.02,.2,.34,-.22,.85,-.03],[.02,.2,.34,.22,.85,-.03]])parts.push(add(g,new THREE.BoxGeometry(w,h,d),crate,x,y,z));
      // Brown and buff sleeves, seen from the front with the label showing through the hole.
      const sleeve=RECORDS.map((r,i)=>paper((c,w,h)=>{c.fillStyle=['#b49a72','#a88f6c','#bda57e','#9f8a68'][i];c.fillRect(0,0,w,h);c.strokeStyle='rgba(60,40,20,.4)';c.lineWidth=3;c.strokeRect(6,6,w-12,h-12);
        for(let k=0;k<260;k++){c.fillStyle=`rgba(70,45,20,${.03+(k*37%10)/160})`;c.fillRect(k*71%w,k*113%h,2+k%4,1+k%3)}
        c.fillStyle='#14110f';c.beginPath();c.arc(w/2,h/2,w*.23,0,7);c.fill();c.fillStyle=r.label;c.beginPath();c.arc(w/2,h/2,w*.2,0,7);c.fill();c.strokeStyle='#c9a95c';c.lineWidth=2;c.beginPath();c.arc(w/2,h/2,w*.17,0,7);c.stroke();c.fillStyle='#14110f';c.beginPath();c.arc(w/2,h/2,4,0,7);c.fill()},256,256));
      RECORDS.forEach((r,i)=>{const s=add(g,new THREE.BoxGeometry(.4,.4,.012),sleeve[i],-.01+i*.008,.95+(i===3?.05:0),-.15+i*.072);s.rotation.x=-.16;s.rotation.z=(i-1.5)*.02;parts.push(s)});
      const card=add(g,new THREE.PlaneGeometry(.44,.17),paper((c,w,h)=>{c.fillStyle='#e4d6b4';c.fillRect(0,0,w,h);c.strokeStyle='#7a2a24';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18);c.fillStyle='#3a2416';c.textAlign='center';c.font='bold 40px Georgia';c.fillText('CHRISTMAS RECORDS',w/2,82);c.font='italic 30px Georgia';c.fillText('Please wind gently',w/2,132)},512,192),0,.85,.153);
      parts.push(card);sprig(g,.2,.965,.15,1.1);
      for(const m of parts)mark(m,standData);
      collider?.(STAND.x,STAND.z,.56,.66,'christmas records')}

    // Under the windows: a stool, a plate of mince pies under a cloth's edge, a jug and a card for the singers.
    const pieData={type:'christmas-pies',title:'Mince pies, for the carol singers',action:'KNOCK ON THE GLASS',author:''};
    const pies=new THREE.Group();
    {const g=new THREE.Group();g.position.set(STOOL.x,0,STOOL.z);root.add(g);
      const parts=[add(g,new THREE.CylinderGeometry(.36,.34,.05,24),wood,0,.74,0)];
      for(let i=0;i<4;i++){const a=i*Math.PI/2+.78,leg=add(g,new THREE.CylinderGeometry(.022,.03,.74,8),wood,Math.cos(a)*.24,.36,Math.sin(a)*.24);leg.rotation.set(Math.sin(a)*.1,0,-Math.cos(a)*.1);parts.push(leg)}
      const china=std({color:0xd9d2c0,roughness:.45}),crust=std({color:0xb07f45,roughness:.9}),dark=std({color:0x8a5c2f,roughness:.95});
      parts.push(add(g,new THREE.CylinderGeometry(.2,.13,.025,28),china,-.08,.778,.05));
      g.add(pies);pies.position.set(-.08,.79,.05);
      for(const [x,y,z] of [[-.08,0,-.05],[.05,0,-.08],[.09,0,.05],[-.03,0,.08],[.01,.045,0]]){const pie=new THREE.Group();pie.position.set(x,y,z);pies.add(pie);
        parts.push(add(pie,new THREE.CylinderGeometry(.056,.042,.04,14),crust,0,.02,0),add(pie,new THREE.CylinderGeometry(.05,.054,.012,14),dark,0,.045,0));add(pie,new THREE.ConeGeometry(.018,.006,5),crust,0,.054,0)}
      const pewter=std({color:0x77716a,metalness:.5,roughness:.5});parts.push(add(g,new THREE.CylinderGeometry(.055,.075,.19,18),pewter,.2,.86,-.08));const handle=add(g,new THREE.TorusGeometry(.05,.01,6,16,Math.PI),pewter,.265,.86,-.08);handle.rotation.z=-Math.PI/2;
      const card=add(g,new THREE.PlaneGeometry(.27,.14),paper((c,w,h)=>{c.fillStyle='#e4d6b4';c.fillRect(0,0,w,h);c.strokeStyle='#7a2a24';c.lineWidth=3;c.strokeRect(8,8,w-16,h-16);c.fillStyle='#3a2416';c.textAlign='center';c.font='italic 34px Georgia';c.fillText('For the singers.',w/2,62);c.fillText('Clio: not for you.',w/2,110)},320,166),.13,.84,.2);card.rotation.x=-.2;parts.push(card);
      sprig(g,-.27,.785,-.14,1);
      for(const m of parts)mark(m,pieData);
      collider?.(STOOL.x,STOOL.z,.7,.7,'mince pies')}

    // ---------- outside ----------
    const list=programme(date,random);
    let wait=asked?2:between(20,35),current=null,loading=null,singers=0,told=false,generation=0;
    const label=()=>{
      if(home){pieData.action='PUT OUT MORE PIES';pieData.author='Crumbs. The carol singers have had them all, and gone home singing. A fresh plate would bring them back.'}
      else if(current?.kind==='carol'){pieData.action='GIVE THEM THE PIES';pieData.author=`They are under the windows now, singing ${current.title}. Give them the pies, and they will go home content.`}
      else{pieData.action='KNOCK ON THE GLASS';pieData.author='A plate of five, kept warm by nobody in particular. Knock, and the carol singers will come to the window.'}
      pies.visible=!home;
      const r=playing&&RECORDS[side];standData.action=r?'LIFT THE NEEDLE':'PLAY ONE';
      standData.author=r?`Now playing: ${r.title}, by ${r.by}. ${r.note}`:'Four old Christmas records in paper sleeves, for the gramophone. They crackle. So does the fire.'};
    // One buffer at a time, at a low rate: a carol heard through a window needs no more, and a phone's memory is spared.
    async function decode(key,ctx){
      const response=await fetcher(`${AUDIO}${key}.ogg`);if(!response.ok)throw new Error('Recording unavailable');const data=await response.arrayBuffer();
      const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
      if(Offline){try{return await new Offline(1,1,RATE).decodeAudioData(data.slice(0))}catch(e){}}
      return ctx.decodeAudioData(data)}
    const outside=()=>place()==='main-library'||place()==='upper-floor'||place()==='christmas-parlour';
    function begin(item){
      const {ctx,master}=audio()||{};if(!ctx||loading)return false;
      const mine=++generation;loading=item;
      decode(item.key,ctx).then(buffer=>{if(mine!==generation)return;loading=null;
        if(home&&!item.anyway||playing||listening()||!outside()){wait=between(40,80);return}
        const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner?.();
        source.buffer=buffer;filter.type='lowpass';filter.frequency.value=700;gain.gain.value=0;source.connect(filter).connect(gain);
        if(pan){gain.connect(pan).connect(master);const t=ctx.currentTime,from=random()<.5?-.9:.9;if(item.kind==='sleigh'){pan.pan.setValueAtTime(from,t);pan.pan.linearRampToValueAtTime(-from,t+buffer.duration)}else pan.pan.value=item.kind==='bells'?-.4:.1}else gain.connect(master);
        current={...item,source,filter,gain,pan,started:ctx.currentTime,length:buffer.duration};
        source.onended=()=>finish(source);source.start();
        if(item.kind==='carol'){singers++;if(!told&&place()==='main-library'){told=true;showNotice('Somebody is singing outside in the cold, under the north windows. It is clearer from up there.',7)}}
        label();
      }).catch(()=>{if(mine===generation){loading=null;wait=between(90,170)}});
      return true}
    function finish(source){if(!current||current.source!==source)return;const c=current;current=null;for(const n of [c.source,c.filter,c.gain,c.pan])try{n?.disconnect()}catch(e){}wait=asked?between(12,20):between(90,170);label()}
    function hush(seconds=1.5){generation++;loading=null;if(!current)return;const {ctx}=audio()||{},c=current;
      if(c.leaving)return;c.leaving=true;try{c.gain.gain.cancelScheduledValues(ctx.currentTime);c.gain.gain.setTargetAtTime(0,ctx.currentTime,seconds/3);c.source.stop(ctx.currentTime+seconds)}catch(e){finish(c.source)}}

    // The bells for midnight on New Year's Eve (new-year.js), whether or not the singers have gone home.
    function ring(){if(playing||muted()||lowBandwidth()||listening())return false;hush(.6);return begin({kind:'bells',key:'scrooge-bells',anyway:true})}

    // ---------- the records ----------
    let playing=false,side=-1,disc=null,discGain=null,discFilter=null,discSource=null;
    function play(){
      const {ctx,master}=audio()||{};if(!ctx)return false;
      side=(side+1)%RECORDS.length;const r=RECORDS[side];
      if(!disc){disc=makeAudio();disc.preload='none';disc.playsInline=true;discSource=ctx.createMediaElementSource(disc);discFilter=ctx.createBiquadFilter();discFilter.type='lowpass';discGain=ctx.createGain();discGain.gain.value=0;discSource.connect(discFilter).connect(discGain).connect(master);
        disc.addEventListener('ended',()=>{stop();wait=Math.max(wait,between(40,80))});disc.addEventListener('error',()=>{if(!playing)return;stop();showNotice('The record is cracked across. Try the next one.',5)})}
      quietBook();hush(1);playing=true;disc.src=`${AUDIO}${r.key}.ogg`;
      disc.play()?.catch?.(error=>{if(error?.name==='AbortError'||!playing)return;stop();showNotice('The needle skips and stops. Try again in a moment.',5)});
      showNotice(`The needle drops. ${r.title}, by ${r.by}. ${r.note}`,8);analytics?.track?.('Christmas Record Played');label();return true}
    function stop(){if(!playing)return;playing=false;const {ctx}=audio()||{};try{discGain.gain.setTargetAtTime(0,ctx.currentTime,.05)}catch(e){}const mine=side;setTimeout(()=>{if(!playing&&side===mine)disc?.pause()},220);wait=Math.max(wait,30);label()}

    function interact(object){
      const type=object?.userData?.type;
      if(type==='christmas-records'){
        if(playing){stop();return true}
        if(muted()){showNotice('The record turns, and makes no sound: the library’s sound is off.',5);return true}
        play();return true}
      if(type==='christmas-pies'){
        if(home){home=false;try{session?.removeItem(HOME)}catch(e){}wait=between(6,10);label();showNotice('Five more pies. Boots are coming back up the path.',5);return true}
        if(current?.kind==='carol'){home=true;try{session?.setItem(HOME,'true')}catch(e){}hush(3);label();showNotice('The window goes up an inch and the plate goes out. Thank you, says somebody, with a mouthful. A merry Christmas to the library!',8);return true}
        if(muted()){showNotice('You knock. If anybody is singing you will not hear it: the library’s sound is off.',5);return true}
        if(loading?.kind==='carol'){showNotice('They are clearing their throats.',4);return true}
        stop();hush(.6);begin(list.carol());showNotice('You knock on the glass. Somebody outside gives a note, and the others look for it.',5);return true}
      return false}

    // Four times a second (game.js), whether or not a book is open: what is heard, how loudly, and what comes next.
    let last=null;
    // The library's own level is low (13 in 100 to begin with), so these are raised above it, but never past full scale
    // for a reader who has turned the sound up.
    const loud=gain=>Math.min(gain,.95/Math.max(.05,audio().level??.13));
    function tick(){
      const {ctx}=audio()||{};if(!ctx||ctx.state!=='running')return;
      const t=ctx.currentTime,dt=last===null?0:Math.min(1,t-last);last=t;
      const where=place(),here=outside(),menu=covered()&&!reading(),level=menu?.15:reading()?.55:1;
      if(current&&!current.leaving){
        if(!here||listening())hush(here?1:2.5);
        else{const heard=where==='christmas-parlour'?{gain:1.3,cutoff:1600}:through(player.pos.z);
          // A sleigh comes up, goes by and is gone.
          const swell=current.kind==='sleigh'?Math.pow(Math.sin(Math.PI*clamp((t-current.started)/current.length,0,1)),1.4):1,own=current.kind==='bells'?.5:current.kind==='sleigh'?.7:1;
          current.gain.gain.setTargetAtTime(loud(heard.gain)*own*swell*level,t,.35);current.filter.frequency.setTargetAtTime(heard.cutoff,t,.35)}}
      if(playing){
        if(listening())stop();
        else{const hall=HALL.includes(where),wing=WINGS.includes(where),far=Math.hypot(player.pos.x-HORN.x,player.pos.z-HORN.z);
          if(!hall&&!wing)stop();else{const near=clamp(1-(far-3)/34,0,1);discGain.gain.setTargetAtTime(loud(hall?1.2+3.2*near*near:.8)*level,t,.3);discFilter.frequency.setTargetAtTime(hall?3200+4800*near:900,t,.3)}}}
      if(!current&&!loading&&!playing&&!home&&here&&!menu&&!muted()&&!listening()&&!lowBandwidth()){wait-=dt;if(wait<=0){wait=between(90,170);begin(list.next())}}}
    // The gramophone's plate turns while a record is on it.
    function update(t,dt){if(playing&&platter)platter.rotation.y-=dt*4.6}
    label();
    return {tick,update,interact,root,ring,get playing(){return playing?RECORDS[side]:null},get outside(){return current},get home(){return home},get wait(){return wait},stop,hush};
  };
})();
