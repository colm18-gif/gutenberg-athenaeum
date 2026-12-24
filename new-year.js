// New Year in the Grand Hall (24 December 2026, the owner's wish). At midnight on New Year's Eve, by the reader's own clock,
// the ebony clock under the gallery strikes twelve, and the hall's three stopped clocks (exploration.js) go for one minute:
// their hands run on to midnight as it strikes, tick once into the new year, and turn back to the hours their books stopped
// them at. Then the church bells ring outside the north windows (christmas-sounds.js). It waits up to five minutes for a
// reader who is reading or in another room, and happens once a year. From 31 December to Twelfth Night a card is pinned
// under the ebony clock with the bells of Tennyson's In Memoriam. `?newyear` brings midnight about twelve seconds after the
// reader comes into the hall, on any day. No lights; nothing kept but the year. With less motion the hands do not sweep.
(function(){
  const STROKE=2.4,FIRST=1,STRUCK=FIRST+11*STROKE,TICK=40,BACK=52,END=60,LATE=300;
  const VERSE=['Ring out, wild bells, to the wild sky,','The flying cloud, the frosty light:','The year is dying in the night;','Ring out, wild bells, and let him die.',
    'Ring out the old, ring in the new,','Ring, happy bells, across the snow:','The year is going, let him go;','Ring out the false, ring in the true.'];
  const PASSAGE='Ring out, wild bells',CARD={x:18.7,y:2.2,z:24.1};
  const ease=k=>{k=Math.max(0,Math.min(1,k));return k*k*(3-2*k)};
  // Minutes past noon or midnight that a clock stopped at `h`:`m` shows, t seconds after midnight. Forwards to twelve, a
  // minute more, and back.
  function shown(h,m,t,calm=false){
    const own=(h%12)*60+m,twelve=own?720:0;
    if(t<0||t>=END)return own;
    if(calm)return twelve+(t>=TICK?1:0);
    if(t<BACK)return own+(twelve-own)*ease(t/(STRUCK-3))+(t>=TICK?1:0);
    return own+(twelve+1-own)*(1-ease((t-BACK)/(END-BACK)))}
  // Seconds since the nearest New Year's midnight (less than nothing before it), and the year it begins.
  function since(date){const year=date.getFullYear()+(date.getMonth()>5?1:0);return {year,s:(date-new Date(year,0,1))/1000}}
  const cardUp=date=>date.getMonth()===11&&date.getDate()===31||date.getMonth()===0&&date.getDate()<=6;
  window.ATHENAEUM_NEW_YEAR={VERSE,PASSAGE,CARD,STROKE,STRUCK,TICK,BACK,END,LATE,shown,since,cardUp};

  window.createNewYear=function({THREE,scene,interactables,canvasTexture,showNotice,showCard,openBook=()=>false,bookId=null,dials=[],place,covered=()=>false,muted=()=>false,
    audio=()=>null,bells=()=>false,calm=()=>false,storage=null,search=location.search,now=()=>new Date(),analytics=null}){
    const asked=new URLSearchParams(search).has('newyear'),inHall=()=>place()==='main-library'||place()==='upper-floor';
    const KEY='athenaeum-new-year',done=year=>{try{return storage?.getItem(KEY)===String(year)}catch(e){return false}},keep=year=>{try{storage?.setItem(KEY,String(year))}catch(e){}};

    // ---------- the card under the ebony clock ----------
    let card=null;
    function pin(){
      if(card)return;const paper=canvasTexture((c,w,h)=>{
        c.fillStyle='#ddceaa';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){c.fillStyle=`rgba(90,60,25,${.02+(i*37%10)/170})`;c.fillRect(i*71%w,i*113%h,2+i%4,1+i%3)}
        c.strokeStyle='#5a3a20';c.lineWidth=5;c.strokeRect(14,14,w-28,h-28);c.lineWidth=1.5;c.strokeRect(23,23,w-46,h-46);
        // A bell, swung, and hatched as an engraving is.
        c.save();c.translate(w/2,58);c.rotate(.22);c.beginPath();c.moveTo(-12,8);c.bezierCurveTo(-46,28,-38,86,-66,112);c.lineTo(66,112);c.bezierCurveTo(38,86,46,28,12,8);c.closePath();c.fillStyle='#a98a50';c.fill();c.lineWidth=4;c.stroke();
        c.save();c.clip();c.lineWidth=1.6;for(let i=0;i<22;i++){c.beginPath();c.moveTo(4+i*4,0);c.lineTo(-6+i*5,116);c.stroke()}c.restore();
        c.beginPath();c.arc(-8,122,11,0,7);c.fillStyle='#5a3a20';c.fill();c.beginPath();c.arc(0,0,11,0,7);c.stroke();c.restore();
        c.fillStyle='#3a2416';c.textAlign='center';c.font='bold 40px Georgia,serif';c.fillText('THE NEW YEAR',w/2,238);c.font='italic 31px Georgia,serif';c.fillText('Ring out the old,',w/2,286);c.fillText('ring in the new.',w/2,322)},512,360);
      card=new THREE.Mesh(new THREE.BoxGeometry(.62,.436,.012),new THREE.MeshStandardMaterial({map:paper,roughness:.95}));card.name='new-year-card';
      card.position.set(CARD.x,CARD.y,CARD.z);card.rotation.set(0,-Math.PI/2,0);card.rotateZ(.03);
      card.userData={type:'new-year-card',title:'A card for the New Year',author:'Pinned under the ebony clock, where it can hear midnight.',action:'READ'};scene.add(card);interactables.push(card)}
    if(asked||cardUp(now()))pin();
    function read(){
      const text=`“${VERSE.slice(0,4).join(' ')}”\n\n“${VERSE.slice(4).join(' ')}”\n\nTennyson, In Memoriam. At midnight on New Year’s Eve, in this hall, the three stopped clocks go for one minute.`;
      if(!bookId){showNotice(text.replace(/\n+/g,' '),14);return}
      showCard({kicker:'THE NEW YEAR',title:'Ring out, wild bells',text,note:'',label:'Read it in the book',go:()=>openBook(bookId,PASSAGE)})}
    function interact(object){if(object?.userData?.type!=='new-year-card')return false;read();return true}

    // ---------- midnight ----------
    let hands=null,t=-1,struck=0,rang=false,ended=false,wait=asked?12:0,warned=false,minute=false,check=0;
    function raise(){const material=(ebony)=>new THREE.MeshStandardMaterial({color:ebony?0xd8c08a:0x1a120a,roughness:.6});
      hands=dials.map(d=>{const m=material(d.spec.ebony),was=d.face.material.map,bare=d.bare();d.face.material.map=bare;d.face.material.needsUpdate=true;
        const hand=(length,width,z)=>{const g=new THREE.BoxGeometry(width,length,.005);g.translate(0,length/2-.02,0);const mesh=new THREE.Mesh(g,m);mesh.position.z=z;mesh.userData={moving:true};d.group.add(mesh);return mesh};
        return {d,was,bare,m,hour:hand(.18,.025,.097),long:hand(.27,.014,.103)}});set(0)}
    function set(at){for(const h of hands){const min=shown(h.d.spec.h,h.d.spec.m,at,calm());h.hour.rotation.z=-min/720*Math.PI*2;h.long.rotation.z=-(min%60)/60*Math.PI*2}}
    function lower(){for(const h of hands){h.d.face.material.map=h.was;h.d.face.material.needsUpdate=true;h.bare.dispose?.();for(const o of [h.hour,h.long]){h.d.group.remove(o);o.geometry.dispose()}h.m.dispose()}hands=null}
    // A clock's bell: a hum under it, a strike tone and a few partials that die sooner.
    function strike(){const a=audio();if(!a||muted())return;const {ctx,master}=a,at=ctx.currentTime;
      for(const [ratio,level,long] of [[.5,.16,3.6],[1,.3,2.8],[1.19,.12,1.9],[2,.14,1.4],[2.74,.07,.8],[4.1,.035,.35]]){const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=246*ratio;
        g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(level,at+.008);g.gain.exponentialRampToValueAtTime(.0001,at+long);o.connect(g).connect(master);o.start(at);o.stop(at+long+.05);o.onended=()=>{o.disconnect();g.disconnect()}}}
    let year=since(now()).year;
    function begin(){t=0;struck=0;rang=false;pin();raise();if(!asked)keep(year);
      showNotice('Midnight. The ebony clock begins to strike, and on the walls the hands of the stopped clocks are moving.',9);analytics?.track?.('New Year Rung In')}
    function update(clock,dt){
      if(ended)return;
      if(t<0){
        if(asked){if(inHall()&&!covered()&&(wait-=dt)<=0)begin();return}
        if(clock<check)return;check=clock+.25;const n=since(now());year=n.year;
        if(n.s<-330||n.s>LATE)return;
        if(done(year)){ended=true;return}
        if(covered())return;
        if(n.s<0){if(!warned&&n.s>-300&&n.s<-75){warned=true;showNotice(inHall()?'Not long to midnight. Three clocks in this hall stopped years ago; one of them has just ticked.':'Not long to midnight. In the Grand Hall, somebody says, a clock that stopped years ago has just ticked.',8)}
          if(!minute&&n.s>-60&&inHall()){minute=true;showNotice('A minute to midnight. The hall is very quiet.',7)}return}
        if(inHall())begin();return}
      t+=Math.min(dt,.5);
      while(struck<12&&t>=FIRST+struck*STROKE){struck++;if(inHall())strike()}
      if(!rang&&t>STRUCK+1.6){rang=true;if(inHall()){bells();showNotice('Twelve. All three clocks agree, which they have never done. A happy New Year from the library.',9)}}
      if(t>=END){lower();t=-1;ended=true;if(inHall())showNotice('Twenty to nine, six o’clock and midnight again. That was their minute. There is a card under the ebony clock, beneath the gallery.',9);return}
      set(t)}
    return {update,interact,pin,get card(){return card},get time(){return t},get running(){return t>=0},get struck(){return struck}};
  };
})();
