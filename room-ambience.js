// Room ambience for The Library After Dark.
//
// Every room has its own quiet bed of sound: clocks in the horologist's study, a fountain and
// crickets in the night conservatory, wind in the attic rafters, water dripping below the
// catalogue, waves at the tide station. Like the rest of the soundscape it is generated with the
// Web Audio API, so it costs no downloads and has no licensing strings attached.
//
// A room is made of continuous "beds" (wind, water, fire, hum) and occasional "events" (a tick, a
// drip, a gull). Beds are built the first time a room is entered and crossfade as the reader
// walks between rooms; rooms left behind are torn down once silent, so only nearby sound runs.
(function(){
  'use strict';
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
  const rand=(a,b)=>a+Math.random()*(b-a);
  const pick=list=>list[Math.floor(Math.random()*list.length)];

  window.createRoomAmbience=function({audioCtx,master},allowExternalSounds=()=>true){
    const ctx=audioCtx,sr=ctx.sampleRate;
    const bus=ctx.createGain();bus.gain.value=1;bus.connect(master);

    // ---------- Buffers (built once, on first use) ----------
    const cache=new Map();
    // Big buffers are filled by generator functions that pause every few thousand samples, so they can be
    // built a slice at a time while the reader walks (see warmUp) instead of freezing a frame on room entry.
    const jobs=new Map();
    function once(key,build){if(!cache.has(key)){const job=jobs.get(key);if(job){for(const _ of job.steps);jobs.delete(key);cache.set(key,job.buffer)}else cache.set(key,build())}return cache.get(key)}
    function startBuffer(seconds,fill,channels=1){const length=Math.max(1,Math.floor(sr*seconds)),b=ctx.createBuffer(channels,length,sr);const steps=(function*(){for(let c=0;c<channels;c++){const r=fill(b.getChannelData(c),length,c);if(r&&typeof r.next==='function')yield* r}})();return {buffer:b,steps}}
    function buffer(seconds,fill,channels=1){const job=startBuffer(seconds,fill,channels);for(const _ of job.steps);return job.buffer}
    // Loopable noise; the seam is crossfaded so it never clicks.
    function seamless(data,length){const fade=Math.floor(sr*.08);for(let i=0;i<fade;i++){const w=i/fade;data[i]=data[i]*w+data[length-fade+i]*(1-w)}}
    function normalise(data,length,rms){let sum=0;for(let i=0;i<length;i++)sum+=data[i]*data[i];const scale=rms/Math.max(1e-6,Math.sqrt(sum/length));for(let i=0;i<length;i++)data[i]*=scale}
    const NOISE_FILL=color=>function*(d,n){let pink=0,brown=0;for(let i=0;i<n;i++){if((i&16383)===0)yield;const w=Math.random()*2-1;pink=pink*.97+w*.03;brown=brown*.996+w*.004;d[i]=color==='white'?w:color==='pink'?pink*3:brown*9}seamless(d,n);yield;normalise(d,n,.25)};
    const noise=color=>once('noise-'+color,()=>buffer(6,NOISE_FILL(color),2));
    // Water falling into a basin: noise whose level flickers like breaking bubbles.
    const FOUNTAIN_FILL=function*(d,n){let flicker=.6,target=.6;for(let i=0;i<n;i++){if((i&16383)===0)yield;if(i%64===0)target=.35+Math.random()*.65;flicker+=(target-flicker)*.02;d[i]=(Math.random()*2-1)*flicker}seamless(d,n);yield;normalise(d,n,.25)};
    const fountain=()=>once('fountain',()=>buffer(5,FOUNTAIN_FILL,2));
    // Waves: two swells per loop, so the loop edges fall in the quiet trough between them.
    const WAVES_FILL=function*(d,n,c){let pink=0,brown=0;for(let i=0;i<n;i++){if((i&16383)===0)yield;const t=i/sr,w=Math.random()*2-1;pink=pink*.97+w*.03;brown=brown*.996+w*.004;const swell=Math.pow(Math.sin(Math.PI*(t+c*.4)/6),2),hiss=Math.pow(Math.max(0,Math.sin(Math.PI*(t+c*.4)/6-.35)),6);d[i]=(brown*7+pink*2)*(.25+swell*.9)+w*hiss*.35}seamless(d,n);yield;normalise(d,n,.25)};
    const waves=()=>once('waves',()=>buffer(12,WAVES_FILL,2));
    // Embers: a hiss with pops, the same recipe as the hall fireplace.
    const EMBERS_FILL=function*(d,n){let ember=0;for(let i=0;i<n;i++){if((i&16383)===0)yield;if(Math.random()<.0014)ember=.45+Math.random()*.85;ember*=.994;d[i]=(Math.random()*2-1)*(.02+ember)}seamless(d,n);yield;normalise(d,n,.2)};
    const embers=()=>once('embers',()=>buffer(4,EMBERS_FILL,1));

    // One-shot sounds, each a short synthesised buffer replayed at slightly different pitches.
    const decay=(t,rate)=>Math.exp(-t*rate);
    const EVENTS={
      tick:()=>buffer(.05,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=(Math.sin(t*2*Math.PI*2600)*.5+Math.sin(t*2*Math.PI*1150)*.5+(Math.random()*2-1)*.35)*decay(t,150)}}),
      tock:()=>buffer(.12,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=(Math.sin(t*2*Math.PI*820)*.6+Math.sin(t*2*Math.PI*1640)*.2+(Math.random()*2-1)*.25*decay(t,400))*decay(t,45)}}),
      chime:()=>buffer(3,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=[[1,1,1.1],[2.76,.5,1.8],[5.4,.28,3],[8.93,.14,4.5]].reduce((sum,[ratio,amp,k])=>sum+Math.sin(t*2*Math.PI*660*ratio)*amp*decay(t,k),0)*.5}}),
      drip:()=>buffer(.22,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,f=1500-700*Math.min(1,t/.04);phase+=2*Math.PI*f/sr;d[i]=Math.sin(phase)*decay(t,26)*.8+(t<.004?(Math.random()*2-1)*.4:0)}}),
      cricket:()=>buffer(.2,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr,pulse=t%.045<.022?Math.sin(Math.PI*(t%.045)/.022):0;d[i]=Math.sin(t*2*Math.PI*4700)*pulse*(t<.14?1:0)*.6}}),
      bird:()=>buffer(.5,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,k=Math.floor(t/.12),u=(t%.12)/.12,on=k<3&&u<.75?Math.sin(Math.PI*u/.75):0,f=2600+k*260+1400*u;phase+=2*Math.PI*f/sr;d[i]=Math.sin(phase+Math.sin(t*2*Math.PI*55)*.8)*on*.45}}),
      owl:()=>buffer(1.3,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,first=t<.45?Math.sin(Math.PI*t/.45):0,second=t>.65&&t<1.25?Math.sin(Math.PI*(t-.65)/.6):0,f=390-(t>.65?25:0)+Math.sin(t*2*Math.PI*6)*4;phase+=2*Math.PI*f/sr;d[i]=Math.sin(phase)*(first*.8+second)*.45}}),
      // A great globe given a turn: a low rumble of its bearing, and the ticks of the meridian ring slowing to a stop (the
      // Map Room's, heard through its door by a reader who has not yet gone in).
      globe:()=>buffer(4.5,(d,n)=>{let lp=0,lp2=0,next=0,gap=.26,tick=0;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1;lp+=(w-lp)*.02;lp2+=(lp-lp2)*.05;const env=Math.min(1,t/.25)*Math.max(0,1-t/4.4);
        if(i>=next&&t<3.9){tick=1;next=i+Math.floor(sr*gap);gap*=1.13}tick*=.9965;d[i]=lp2*9*env+Math.sin(t*2*Math.PI*520)*tick*.35*env}}),
      // A floorboard or shelf taking weight: slow, irregular stick-slip catches exciting a low wooden body.
      // (An earlier, higher and faster version read as crickets.)
      creak:()=>buffer(1.1,(d,n)=>{let next=0,lp=0,b1=0,v1=0,b2=0,v2=0,hp=0,prev=0;const w1=2*Math.PI*190/sr,w2=2*Math.PI*310/sr;for(let i=0;i<n;i++){const t=i/sr,env=Math.pow(Math.sin(Math.PI*t/1.1),1.5);let kick=0;if(i>=next){kick=.6+Math.random()*.4;next=i+Math.floor(sr/(16+22*Math.sin(Math.PI*t/1.1)+Math.random()*9))}const w=Math.random()*2-1;lp+=(w-lp)*.08;const drive=kick+lp*.05;v1=v1*.9985-b1*w1*w1+drive*.02;b1+=v1;v2=v2*.998-b2*w2*w2+drive*.012;b2+=v2;const x=b1*1.4+b2*.8;hp=x-prev+.96*hp;prev=x;d[i]=hp*env}let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.45/Math.max(1e-6,peak)}),
      // Pack ice against the hull: a slow, low groan, stick-slip catches through a heavy body, its pitch sagging as
      // the floe gives; and a crack, a hard snap with the falling "pew" that cracks sing across ice, and a boom under it.
      icegroan:()=>buffer(2.8,(d,n)=>{let next=0,lp=0,b1=0,v1=0,b2=0,v2=0,hp=0,prev=0;const glide=rand(-.25,.2);for(let i=0;i<n;i++){const t=i/sr,u=t/2.8,env=Math.pow(Math.sin(Math.PI*u),1.2),w1=2*Math.PI*68*(1+glide*u)/sr,w2=2*Math.PI*112*(1+glide*u)/sr;let kick=0;if(i>=next){kick=.5+Math.random()*.5;next=i+Math.floor(sr/(7+9*Math.sin(Math.PI*u)+Math.random()*5))}const w=Math.random()*2-1;lp+=(w-lp)*.03;const drive=kick+lp*.08;v1=v1*.9993-b1*w1*w1+drive*.01;b1+=v1;v2=v2*.999-b2*w2*w2+drive*.006;b2+=v2;const x=b1*1.2+b2*.9;hp=x-prev+.985*hp;prev=x;d[i]=hp*env}let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.5/Math.max(1e-6,peak)}),
      icecrack:()=>buffer(1.4,(d,n)=>{let phase=0,boom=0;for(let i=0;i<n;i++){const t=i/sr,f=300+2600*Math.exp(-t*9);phase+=2*Math.PI*f/sr;boom+=2*Math.PI*(46-10*Math.min(1,t))/sr;d[i]=(t<.012?(Math.random()*2-1)*(1-t/.012):0)+Math.sin(phase)*.35*Math.exp(-t*5)*Math.min(1,t/.004)+Math.sin(boom)*.55*Math.exp(-t*3.2)*Math.min(1,t/.02)+(Math.random()*2-1)*.06*Math.exp(-t*12)}let peak=0;for(let i=0;i<n;i++)peak=Math.max(peak,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.6/Math.max(1e-6,peak)}),
      // A coal fire crackling: a run of sharp little pops, each a click of bright noise that dies in a few milliseconds.
      crackle:()=>buffer(.7,(d,n)=>{let pops=7+Math.floor(Math.random()*6);const at=[];while(pops--)at.push(Math.floor(Math.random()*(n-sr*.02)));for(const start of at){const size=.3+Math.random()*.7,length=Math.floor(sr*(.002+Math.random()*.006));let prev=0;for(let j=0;j<length;j++){const w=Math.random()*2-1,hp=w-prev;prev=w;d[start+j]+=hp*size*Math.exp(-j/(length*.3))}}}),
      // A single louder snap, as a lump of coal splits.
      // A bullfrog's trump from the shore: a low, rough tr-r-r-oonk, a buzz of quick pulses falling into a hollow note.
      frog:()=>buffer(.9,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,f=t<.45?150-30*t:118,buzz=t<.45?(Math.sin(t*2*Math.PI*38)>0?1:.25):1;phase+=2*Math.PI*f/sr;d[i]=(Math.sin(phase)+.35*Math.sin(phase*2))*buzz*Math.sin(Math.PI*Math.min(1,t/.9))*.5}}),
      // A Caribbean whistling frog after dark: two quick, clear notes, the second higher and sliding up, ko-KEE.
      treefrog:()=>buffer(.42,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,first=t<.09,u=first?t/.09:(t-.13)/.2,on=t<.09||(t>=.13&&t<.33)?Math.sin(Math.PI*Math.min(1,Math.max(0,u))):0,f=first?2300:2600+900*u;phase+=2*Math.PI*f/sr;d[i]=Math.sin(phase)*on*.35}}),
      // A house gecko in the thatch at dusk: a run of six to nine dry chucks, quick at first and slowing.
      gecko:()=>buffer(1.2,(d,n)=>{const count=6+Math.floor(Math.random()*4),at=[];let t0=0;for(let k=0;k<count;k++){at.push(t0);t0+=.075+k*.012}
        for(const start of at){const s=Math.floor(start*sr),len=Math.floor(.035*sr);for(let j=0;j<len&&s+j<n;j++){const t=j/sr;d[s+j]+=(Math.sin(t*2*Math.PI*3100)*.6+Math.sin(t*2*Math.PI*1650)*.3+(Math.random()*2-1)*.25)*decay(t,110)*(1-start/t0*.35)*.7}}}),
      // The mountain chicken's call: a deep, hollow whoop, rising and falling.
      whoop:()=>buffer(.7,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,u=t/.7,f=170+110*Math.sin(Math.PI*u);phase+=2*Math.PI*f/sr;d[i]=(Math.sin(phase)+.3*Math.sin(phase*2))*Math.pow(Math.sin(Math.PI*u),1.5)*.45}}),
      // A whippoorwill: three quick whistled notes, whip-poor-will, the last rising.
      whippoorwill:()=>buffer(1.1,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,k=t<.18?0:t<.42?1:t<.9?2:3,u=k===0?t/.18:k===1?(t-.18)/.24:k===2?(t-.42)/.48:1,f=k===0?1700+600*u:k===1?1500-200*u:2000+900*u*u,on=k<3?Math.sin(Math.PI*u):0;phase+=2*Math.PI*f/sr;d[i]=Math.sin(phase)*on*.42}}),
      // A loon's wail across the water: a long note that climbs, holds and falls back, with a tremble in it.
      loon:()=>buffer(2.6,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,u=t/2.6,f=(u<.25?560+260*Math.sin(Math.PI*u/.5):u<.7?820+Math.sin(t*2*Math.PI*5)*12:820-200*((u-.7)/.3))*(1+.004*Math.sin(t*2*Math.PI*7));phase+=2*Math.PI*f/sr;d[i]=(Math.sin(phase)+.18*Math.sin(phase*2))*Math.sin(Math.PI*u)*.4}}),
      snap:()=>buffer(.25,(d,n)=>{let prev=0;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1,hp=w-prev;prev=w;d[i]=(hp*.9*decay(t,140)+Math.sin(t*2*Math.PI*900)*.25*decay(t,60))*(t<.0015?t/.0015:1)}}),
      clink:()=>buffer(.6,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=(Math.sin(t*2*Math.PI*2900)*.5+Math.sin(t*2*Math.PI*4350)*.3+Math.sin(t*2*Math.PI*6120)*.2)*decay(t,9)*.6}}),
      rustle:()=>buffer(.45,(d,n)=>{let hp=0,lp=0;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1;lp+=(w-lp)*.5;hp=w-lp;const env=Math.pow(Math.sin(Math.PI*t/.45),2)*(.6+.4*Math.sin(t*70));d[i]=hp*env*.5}}),
      gull:()=>buffer(1.1,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,k=t<.45?0:1,u=((t-(k?.55:0))/.45),on=u>=0&&u<=1?Math.sin(Math.PI*u):0,f=1750-650*clamp(u,0,1);phase+=2*Math.PI*f/sr;d[i]=(Math.sin(phase)+Math.sin(phase*2)*.35+Math.sin(phase*3)*.15)*on*.3}}),
      foghorn:()=>buffer(3.4,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr,env=Math.min(1,t/.5)*Math.min(1,(3.4-t)/1.2);let s=0;for(let h=1;h<=7;h++)s+=Math.sin(t*2*Math.PI*98*h)/(h*h*.8);d[i]=s*env*.35}}),
      clop:()=>buffer(1.3,(d,n)=>{let lp=0;for(let i=0;i<n;i++){const t=i/sr;let s=0;for(const at of [0,.27,.62,.89]){const u=t-at;if(u>=0&&u<.09){const w=Math.random()*2-1;lp+=(w-lp)*.25;s+=(lp*.8+Math.sin(u*2*Math.PI*310)*.5)*decay(u,60)}}d[i]=s*.55}}),
      musicbox:()=>buffer(1.6,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;d[i]=(Math.sin(t*2*Math.PI*880)+Math.sin(t*2*Math.PI*1760)*.3+Math.sin(t*2*Math.PI*2651)*.12)*decay(t,3.2)*.4}}),
      telegraph:()=>buffer(.35,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;let s=0;for(const at of [0,.09,.14,.26]){const u=t-at;if(u>=0&&u<.02)s+=(Math.random()*2-1)*decay(u,300)+Math.sin(u*2*Math.PI*1900)*decay(u,200)}d[i]=s*.5}}),
      bubble:()=>buffer(.12,(d,n)=>{let phase=0;for(let i=0;i<n;i++){const t=i/sr,f=320+900*t/.12;phase+=2*Math.PI*f/sr;d[i]=Math.sin(phase)*decay(t,30)*.6}}),
      whisper:()=>buffer(1.4,(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1;a+=(w-a)*.18;b+=(a-b)*.18;const env=Math.pow(Math.sin(Math.PI*t/1.4),2)*(.5+.5*Math.sin(t*2*Math.PI*(3.2+Math.sin(t*2))));d[i]=(a-b)*env*1.6}}),
      scratch:()=>buffer(.9,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr,stroke=Math.max(0,Math.sin(t*2*Math.PI*3.6));d[i]=(Math.random()*2-1)*stroke*stroke*.18}}),
      // A cowbell somewhere below, out of sight: a hollow clank, two or three times as the animal moves.
      cowbell:()=>buffer(1.6,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;let s=0;for(const at of [0,.32,.71]){const u=t-at;if(u>=0)s+=[[1,1,9],[1.48,.7,12],[2.31,.45,16],[3.6,.2,22]].reduce((sum,[r,amp,k])=>sum+Math.sin(u*2*Math.PI*410*r)*amp*decay(u,k),0)*(at?.6:1)}d[i]=s*.22}}),
      bell:()=>buffer(2.4,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr;let s=0;for(const at of [0,.55,1.1]){const u=t-at;if(u>=0)s+=[[1,1,1.6],[2.4,.4,2.6],[4.1,.18,4]].reduce((sum,[r,amp,k])=>sum+Math.sin(u*2*Math.PI*740*r)*amp*decay(u,k),0)}d[i]=s*.28}}),
      hoot:()=>buffer(1.8,(d,n)=>{for(let i=0;i<n;i++){const t=i/sr,env=Math.min(1,t/.3)*Math.min(1,(1.8-t)/.6);d[i]=(Math.sin(t*2*Math.PI*440)+Math.sin(t*2*Math.PI*554)*.8+Math.sin(t*2*Math.PI*659)*.6)*env*.18}}),
      thump:()=>buffer(.5,(d,n)=>{let lp=0;for(let i=0;i<n;i++){const t=i/sr,w=Math.random()*2-1;lp+=(w-lp)*.04;d[i]=(lp*3+Math.sin(t*2*Math.PI*55))*decay(t,9)*.5}})
    };
    const eventBuffer=type=>once('event-'+type,EVENTS[type]);

    // ---------- Warm-up: build every sound in the background, a few milliseconds at a time ----------
    const WARM=[['noise-brown',6,NOISE_FILL('brown'),2],['noise-pink',6,NOISE_FILL('pink'),2],['embers',4,EMBERS_FILL,1],['fountain',5,FOUNTAIN_FILL,2],['noise-white',6,NOISE_FILL('white'),2],['waves',12,WAVES_FILL,2]];
    const warmQueue=[...WARM.map(([key,seconds,fill,channels])=>()=>{if(!cache.has(key)&&!jobs.has(key))jobs.set(key,startBuffer(seconds,fill,channels));return key}),...Object.keys(EVENTS).map(type=>Object.assign(()=>{eventBuffer(type);return null},{whole:true}))];
    const idle=cb=>window.requestIdleCallback?window.requestIdleCallback(cb,{timeout:400}):typeof setTimeout==='function'?setTimeout(()=>cb({timeRemaining:()=>6}),120):null;
    let warming=null;
    function warmUp(deadline){if(typeof performance==='undefined')return;const until=performance.now()+Math.min(6,Math.max(2,deadline?.timeRemaining?.()??4));
      /* A short event sound is built whole, in one go: only one per call, and only when the page is truly idle
         (not when the timeout forced the call), so it never holds up a tap. */
      let wholeDone=false;
      while(performance.now()<until){if(warming){const job=jobs.get(warming);if(!job){warming=null;continue}if(job.steps.next().done){jobs.delete(warming);cache.set(warming,job.buffer);warming=null}continue}const next=warmQueue[0];if(!next)return;if(next.whole&&(wholeDone||deadline?.didTimeout||(deadline?.timeRemaining?.()??0)<8))break;warmQueue.shift();if(next.whole)wholeDone=true;warming=next()}
      idle(warmUp)}
    idle(warmUp);

    // ---------- Room recipes ----------
    // beds: [kind, gain, options]; events: [type, per minute, gain, options]; ticks: [interval s, type, gain].
    // A bed or event named in RECORDINGS plays that recording; options.lowpass puts it further off. The Commons recordings
    // are normalised to −20 LUFS, about 10 dB below the synthesised beds (RMS .25), so their gains run about three times higher.
    const QUIET_ROOM={beds:[['air',.05]],events:[['creak',.8,.05],['rustle',1,.04]]};
    // Other readers, heard and never seen (11 December 2026): now and then, somewhere off in the room, pages leafed, a
    // chair turned, a pencil, a dictionary searched. Each is low-passed and quiet, so it is never at the reader's elbow.
    const READERS=(level=1)=>[['pages',.8,.09*level,{lowpass:2800}],['chair',.25,.07*level,{lowpass:2400}],['pencil',.3,.06*level,{lowpass:3200}],['dictionary',.15,.07*level,{lowpass:2800}]];
    const RECIPES={
      // The Grand Hall and its gallery keep their own rain, fire and lamplit hum, with a real reading room's quiet very
      // low under them, other readers now and then, someone crossing the gallery overhead, and the clock on the hour.
      'main-library':{beds:[['readingroom',.04]],events:[...READERS(),['steps',.2,.1]],strikes:true},
      'upper-floor':{beds:[['readingroom',.03]],events:READERS(.8),strikes:true},
      'east-wing':{...QUIET_ROOM,events:[...QUIET_ROOM.events,...READERS(.9)]},'west-wing':{...QUIET_ROOM,events:[...QUIET_ROOM.events,...READERS(.9)]},
      'restricted-stacks':{beds:[['air',.06]],events:[['whisper',1.2,.04],['creak',.8,.05]]},
      'roof-garden':{beds:[['wind',.14]],events:[['chimes',2.2,.08],['owl',.4,.06],['nightingale',.5,.15]]},
      'daily-room':{beds:[['air',.04]],events:[['rustle',1.2,.04]]},
      'evening-room':{beds:[['fire',.07]],ticks:[[1.5,'tock',.03]],events:[['rustle',1.2,.035],...READERS(.8)]},
      // The Irish Room: a turf fire, and pages turning.
      'irish-room':{beds:[['fire',.06]],events:[['rustle',1,.035],['creak',.4,.03]]},
      // The Antipodes: a quiet hall under the stars; a fire, crickets and now and then a bird in the Australian Room; a
      // night wind and a morepork (the ruru, New Zealand's little owl) in the New Zealand Room.
      antipodes:{beds:[['air',.035]],events:[['rustle',.8,.035],['creak',.3,.03]]},
      'australian-room':{beds:[['fire',.05],['insects',.04]],events:[['cricket',5,.03],['kookaburra',.3,.15,{lowpass:3000,fallback:['bird',.035]}],['rustle',.8,.03]]},
      'new-zealand-room':{beds:[['wind',.04],['air',.025]],events:[['morepork',.6,.15,{lowpass:3000,fallback:['owl',.045]}],['rustle',1,.035]]},
      'antarctic-quay':{beds:[['waves',.07],['air',.025]],events:[['creak',1.1,.04]]},
      'antarctic-deck':{beds:[['waves',.13],['wind',.055]],events:[['creak',1.8,.055]]},
      antarctica:{beds:[['wind',.07],['waves',.035]],events:[['rustle',.5,.025],['creak',.4,.025]]},
      // The African Reading Room: night insects and a breeze in the courtyard; pages turning inside.
      'african-courtyard':{beds:[['insects',.06],['wind',.03]],events:[['cricket',8,.035],['owl',.25,.035]]},
      'african-room':{beds:[['air',.035]],events:[['rustle',1,.035],['creak',.3,.03]]},
      // The Thousand and One Nights: the fountain and crickets in the courtyard; inside, the fountain far off, and pages.
      'nights-courtyard':{beds:[['fountain',.05],['fountainrec',.24],['insects',.035]],events:[['cricket',6,.03],['owl',.2,.03]]},
      'nights-room':{beds:[['fountain',.025],['air',.03]],events:[['rustle',1,.035],['creak',.3,.025]]},
      // The Set Texts Room: a classroom after hours, a clock, and pages turning at the long table.
      'set-texts-room':{beds:[['air',.03]],ticks:[[1,'tock',.022]],events:[['rustle',1.1,.04],...READERS(.8)]},
      'cinder-archive':{beds:[['air',.035]],events:[['rustle',1.4,.04],['creak',1.1,.055]]},
      // Back ways (passages.js): a dripping cellar stair, wind at the Night Corridor's window, a clock in the Long Gallery,
      // old treads on the stairs, pages and parcels in the Sorting Corridor.
      'cellar-stair':{beds:[['air',.035]],events:[['drip',3,.04],['creak',.3,.03]]},
      'night-corridor':{beds:[['wind',.05],['air',.02]],events:[['creak',.6,.035]]},
      'long-gallery':{beds:[['air',.03]],ticks:[[1.3,'tock',.02]],events:[['rustle',.6,.03]]},
      'back-stair':{beds:[['air',.03]],events:[['creak',1.2,.045]]},
      'stacks-stair':{beds:[['air',.03]],events:[['rustle',1.2,.04],['creak',.8,.04]]},
      'servants-passage':{beds:[['air',.03]],ticks:[[1,'tick',.015]],events:[['creak',.6,.035]]},
      'sorting-corridor':{beds:[['air',.03]],events:[['rustle',1.2,.04],['thump',.4,.03]]},
      // The Portage: a night wind in the trees, leaves stirring, an owl, and a loon from the frozen lake ahead.
      'portage':{beds:[['wind',.05],['air',.02]],events:[['rustle',1.3,.04],['owl',.3,.03],['loon',.15,.03]]},
      // The Coppermine Trail: wind over the snow and the tundra, the ice creaking as the way comes to the frozen sea.
      'coppermine-trail':{beds:[['wind',.06],['air',.02]],events:[['creak',.5,.03],['owl',.15,.025]]},
      // The Homestead Stair: old painted treads and a clock somewhere in the house; the Stoa: stone, and a breeze from the court.
      'homestead-stair':{beds:[['air',.03]],ticks:[[1,'tock',.012]],events:[['creak',1.1,.04]]},
      'stoa':{beds:[['air',.03],['wind',.02]],events:[['bird',.4,.025]]},
      // The back ways of 25 December 2026: two paths to the polonyna, and the stairs and halls between rooms.
      'shepherds-path':{beds:[['wind',.055],['air',.02]],events:[['owl',.15,.025]]},
      'spring-path':{beds:[['wind',.035],['air',.02]],events:[['rustle',1,.035],['owl',.3,.03]]},
      'mending-stair':{beds:[['air',.03]],events:[['creak',1,.04],['rustle',.8,.035]]},
      'staff-stair':{beds:[['air',.03]],ticks:[[1,'tick',.012]],events:[['creak',1.1,.04]]},
      'road-of-the-books':{beds:[['air',.03]],events:[['rustle',1.2,.035]]},
      'strata-stair':{beds:[['air',.03]],events:[['drip',1.4,.03]]},
      'clockmakers-stair':{beds:[['air',.03]],ticks:[[1,'tick',.02],[1.7,'tock',.014]],events:[['creak',.8,.035]]},
      'spice-road':{beds:[['air',.03]],events:[['creak',.6,.03],['rustle',.6,.025]]},
      'luggage-passage':{beds:[['air',.03]],events:[['creak',.6,.03],['thump',.3,.025]]},
      'candle-stair':{beds:[['wind',.03],['air',.025]],events:[['creak',1.2,.045]]},
      'armoury-passage':{beds:[['wind',.025],['air',.03]],events:[['creak',.5,.03]]},
      'glass-passage':{beds:[['air',.03]],events:[['drip',1.8,.03],['rustle',.6,.025]]},
      'nursery-stair':{beds:[['air',.03]],ticks:[[1,'tock',.012]],events:[['creak',1.1,.04]]},
      'cats-way':{beds:[['air',.03]],events:[['creak',.5,.025]]},
      'seventeen-steps':{beds:[['air',.03]],ticks:[[1,'tock',.012]],events:[['creak',1,.04]]},
      'gangway':{beds:[['wind',.035],['air',.02]],events:[['creak',1.4,.045]]},
      'open-question':{beds:[['air',.03]],ticks:[[1.3,'tick',.012]]},
      'dark-passage':{beds:[['air',.03]],events:[['creak',.5,.03]]},
      'unbuilt-passage':{beds:[['air',.03]],events:[['rustle',.5,.025]]},
      // The quarters' halls (passages.js): quiet panelled halls between rooms, a clock somewhere, a door now and then.
      'quarter-britain':{beds:[['air',.03]],ticks:[[1,'tick',.012]],events:[['creak',.7,.035]]},
      'quarter-americas':{beds:[['air',.03]],ticks:[[1,'tock',.012]],events:[['creak',.7,.035]]},
      'chance-room':{beds:[['air',.03]],events:[['rustle',1.3,.05],['creak',.9,.04]]},
      // The Uncatalogued: a store room full of books, pages stirring, a heap settling, the boards creaking underfoot.
      'uncatalogued':{beds:[['air',.035]],events:[['rustle',1.5,.05],['thump',.35,.03],['creak',.7,.04]]},
      'lost-property':{beds:[['air',.03]],events:[['creak',1.1,.05],['rustle',1.2,.04]]},
      // The Map Room: a quiet room, a clock, and big sheets of paper being turned over.
      'map-room':{beds:[['air',.035]],ticks:[[1.6,'tock',.025]],events:[['rustle',1.4,.04],['globe',.4,.07]]},
      // The explorers' anteroom: a store room with the wind outside it, and the timbers of a ship's locker creaking.
      'explorers-anteroom':{beds:[['wind',.035],['air',.04]],events:[['creak',.7,.03]]},
      // The Arctic Room: a ship's cabin in the ice, the wind over the housing, the timbers working, the stove ticking.
      'arctic-room':{beds:[['wind',.04],['fire',.02],['air',.03]],events:[['creak',.9,.045],['crackle',16,.03],['icegroan',.6,.09],['icecrack',.3,.07]]},
      // The Railway Room: a waiting room at night, the coal fire, the station clock, the wind in the cutting.
      'railway-room':{beds:[['fire',.025],['air',.03],['wind',.015]],ticks:[[1,'tick',.02]],events:[['crackle',14,.03],['creak',1.4,.03]]},
      // Clio's gallery: a quiet room, a clock, the boards creaking now and then.
      'clio-gallery':{beds:[['air',.025]],ticks:[[1,'tick',.014]],events:[['creak',.5,.02],['rustle',.6,.02]]},
      // The Basque Room: a farmhouse kitchen on a winter night, the fire banked, the wind off the hills, the old house creaking.
      'house-of-wisdom':{beds:[['air',.03],['waves',.012]],events:[['rustle',1.1,.03],['cricket',.5,.02],['creak',.3,.02]]},
      // The Dinosaur Gallery: a great empty hall, the wind on its glass roof, old wood and wire creaking; and inside the
      // Iguanodon, candles, and the tent moving a little.
      'dinosaur':{beds:[['air',.035],['wind',.012]],ticks:[[1.2,'tock',.012]],events:[['creak',.7,.035],['rustle',.2,.015]]},
      'alchemist-room':{beds:[['fire',.02],['wind',.006]],ticks:[],events:[['crackle',12,.03],['creak',.6,.025]]},
      'combat-room':{beds:[['wind',.016],['fire',.006]],ticks:[],events:[['creak',.6,.03],['rustle',.5,.02]]},
      'dinosaur-dinner':{beds:[['air',.02],['fire',.008]],events:[['creak',1.1,.03],['rustle',.9,.03]]},
      // The Picture Palace: a hushed house, the projector clattering in its box, a seat creaking now and then.
      'cinema':{beds:[['air',.03]],ticks:[[.25,'tick',.008]],events:[['creak',.6,.02],['rustle',.4,.015]]},
      'basque-room':{beds:[['fire',.025],['wind',.02],['air',.02]],events:[['crackle',12,.03],['creak',1.1,.03]]},
      // The Medicine Room: a still room, a clock, and the heavy leaves of the Fabrica being turned.
      'medicine-room':{beds:[['air',.03]],ticks:[[1.2,'tock',.022]],events:[['rustle',1,.04],['creak',.4,.03]]},
      // The Naturalist's Cabinet: a study at dusk, a clock, a page turned, and now and then a bird beyond the window.
      'naturalist-room':{beds:[['air',.03]],ticks:[[1.2,'tock',.02]],events:[['rustle',1,.04],['bird',.3,.025],['creak',.3,.03]]},
      // The Austen Room: a quiet drawing room at night, a mantel clock, a page turned, and now and then the door.
      // The Burns Room: a cottage at night, the fire, rain at the window, and the clock on the wall.
      // Walden Pond on a summer night: crickets, a breath of wind in the pines, the bullfrogs' trump from the shore and
      // the whippoorwill's vespers; in the house, the same, through the open door and the windows.
      walden:{beds:[['insects',.05],['wind',.035]],events:[['cricket',7,.03],['frog',1.1,.05],['whippoorwills',.5,.18,{fallback:['whippoorwill',.04]}],['owl',.12,.025],['whistle',.2,.045,{lowpass:1400}]]},
      'walden-house':{beds:[['insects',.025],['air',.03]],events:[['cricket',4,.018],['frog',.6,.025],['whippoorwills',.3,.09,{lowpass:1500,fallback:['whippoorwill',.022]}],['creak',.3,.025],['whistle',.2,.025,{lowpass:900}]]},
      // The Deep Wood: wind high in the firs, owls, and things moving in the leaves; nothing that howls.
      // The mountain in the painting: a breeze and a cowbell in the meadow, the wind rising as the path climbs, and at
      // the summit nothing but wind.
      mountain:{beds:[['wind',.04],['air',.02],['cowbells',.18]],events:[['cowbell',.5,.035],['owl',.15,.025]]},
      'mountain-heights':{beds:[['wind',.1],['air',.03]],events:[['creak',.2,.02]]},
      'mountain-summit':{beds:[['wind',.15],['air',.035]],events:[]},
      // The falls at the meadow's edge, and the cave behind them: the water loud outside, a roar through rock within, and drips.
      'mountain-falls':{beds:[['fountain',.17],['waves',.05],['wind',.03]],events:[['owl',.1,.02]]},
      // The Library of Celsus: an open court at dusk with swifts over it, the hall behind quiet and stony, and the
      // vault under the apse quieter still.
      'celsus-court':{beds:[['air',.03],['wind',.02],['cicadas',.12]],events:[['bird',.7,.03],['rustle',.4,.025]]},
      'celsus-hall':{beds:[['air',.035]],events:[['rustle',.5,.03],['creak',.2,.02]]},
      'celsus-crypt':{beds:[['air',.025],['rumble',.02]],events:[['drip',4,.03]]},
      // Emily Dickinson's room: a quiet upstairs bedroom, a clock somewhere in the house, a bird in the garden.
      // Montserrat at night: the whistling frogs, insects, the sea far below, and now and then the mountain chicken's whoop.
      // Pitcairn at dawn: the sea far below, the wind over the height, birds waking, gulls over the bay.
      // Tristan da Cunha after a gale: the surf on the shore below the plain, the wind still up, gulls and seabirds.
      // St Helena: the lawn of Plantation House on a misty afternoon, the wind in the pines, birds, the hills quiet.
      // Norfolk Island at Kingston in the evening: the surf on the reef below, the wind in the pines, seabirds.
      // The Faroe Islands on a light night: the sea in the fjord below, the wind off the hills, gulls, oystercatchers and the turf fire.
      faroe:{beds:[['waves',.04],['wind',.045],['fire',.03]],events:[['gull',.5,.03],['oystercatcher',.5,.15,{fallback:['bird',.025]}],['creak',.2,.02]]},
      norfolk:{beds:[['waves',.045],['wind',.035]],events:[['gull',.4,.03],['bird',.4,.025],['rustle',.3,.02]]},
      // Tahiti at sunset: the lagoon lapping on the black sand, the surf on the reef across the bay (Pitcairn's
      // recording, further off), the wind in the palms, birds going to roost, a house gecko in the thatch, and now and
      // then a song from along the shore (Ute, a Mareva record of 1950).
      tahiti:{beds:[['waves',.04],['wind',.03],['surf',.22,{lowpass:900}]],events:[['bird',.6,.03],['rustle',.5,.025],['gull',.2,.018],['gecko',.7,.03],['ute',.12,.11,{lowpass:2400}]]},
      galapagos:{beds:[['waves',.04],['wind',.025]],events:[['gull',.5,.03],['bird',.4,.02],['creak',.15,.015],['sealions',.5,.22]]},
      'st-helena':{beds:[['wind',.035],['air',.03]],events:[['bird',.5,.035],['rustle',.3,.02]]},
      tristan:{beds:[['waves',.05],['wind',.045]],events:[['gull',.4,.03],['bird',.4,.025],['creak',.3,.02]]},
      pitcairn:{beds:[['waves',.025],['wind',.03],['surf',.36,{lowpass:2600}]],events:[['bird',1.2,.035],['gull',.3,.025],['rustle',.5,.02]]},
      montserrat:{beds:[['insects',.045],['waves',.02],['wind',.015]],events:[['treefrog',14,.03],['whoop',.15,.03],['creak',.2,.02]]},
      'dickinson-room':{beds:[['air',.02]],ticks:[[1,'tock',.014]],events:[['robin',.5,.1,{lowpass:3000,fallback:['bird',.03]}],['creak',.3,.025]]},
      // The Indian room: crickets in the courtyard, a lamp, the air, an old house settling.
      'camera-obscura':{beds:[['wind',.025],['air',.02]],events:[['creak',.3,.025]]},
      bindery:{beds:[['fire',.035],['air',.022]],events:[['crackle',8,.05],['rustle',.6,.03],['creak',.3,.025]]},
      'india-room':{beds:[['insects',.03],['air',.02]],events:[['rustle',.4,.025],['creak',.25,.02],['bird',.3,.02],['chime',.2,.012]]},
      // Scrooge's chambers: a very low fire, a clock on the stairs, the old house creaking in the fog.
      'scrooge-room':{beds:[['fire',.05],['air',.03]],ticks:[[1.2,'tock',.016]],events:[['crackle',14,.05],['creak',.5,.035],['churchbells',.15,.12,{lowpass:1500}]]},
      // The library that was never built: a very large stone room, air moving high up, a page turned somewhere far off.
      'boullee-library':{beds:[['air',.05],['wind',.015]],events:[['rustle',.6,.03],['creak',.2,.02]]},
      'falls-cave':{beds:[['fountain',.07],['rumble',.05],['air',.03]],events:[['drip',5,.045]]},
      forest:{beds:[['wind',.07],['air',.03]],events:[['tawnyowl',.6,.18,{fallback:['owl',.05]}],['rustle',1.6,.05],['creak',.7,.04]]},
      // The Forest Song: a spring night by a forest lake in Volyn, frogs in the reeds, birds in the dark, a breeze.
      'forest-song':{beds:[['wind',.04],['air',.03]],events:[['frog',1.1,.035],['bird',.9,.03],['rustle',1,.035],['drip',.5,.02],['owl',.25,.025]]},
      // The polonyna under Chornohora: wind over the high pasture, the shepherds' fire, a cowbell under the forest, crickets.
      carpathians:{beds:[['wind',.07],['fire',.025],['air',.02]],events:[['cowbell',.6,.035],['crackle',5,.03],['cricket',2,.02],['owl',.12,.02]]},
      // The Waterford room: a coal fire in a Georgian room on the Mall, a clock on the landing, and now and then the river.
      'christmas-parlour':{beds:[['fire',.07],['air',.02]],ticks:[[1.1,'tock',.012]],events:[['crackle',.9,.035],['snap',.25,.03]]},
      'waterford-room':{beds:[['fire',.07],['air',.025]],ticks:[[1.2,'tock',.015]],events:[['crackle',.9,.035],['creak',.4,.03]]},
      'burns-room':{beds:[['fire',.09],['window-rain',.045]],ticks:[[1.1,'tock',.018]],events:[['crackle',24,.055],['snap',7,.045],['creak',.5,.03]]},
      // The Canadian Room: a log room on a winter night, the box stove roaring, wind round the eaves, and now and then
      // a loon out on the lake (in winter they have gone south, but the room keeps one).
      'canada-room':{beds:[['fire',.08],['wind',.04]],events:[['crackle',24,.08],['snap',5,.07],['creak',.6,.035],['loons',.25,.15,{lowpass:2200,fallback:['loon',.035]}]]},
      // Lilliput: a summer night by the sea, waves small on the shore, crickets, a bird in the royal park. Brobdingnag: a
      // great still room, a clock that ticks once in two seconds, and its timbers settling a long way off.
      lilliput:{beds:[['waves',.03],['insects',.03],['air',.02]],events:[['cricket',3,.02],['bird',.3,.02]]},
      brobdingnag:{beds:[['rumble',.03],['air',.04]],ticks:[[2.2,'tock',.05]],events:[['creak',.25,.045]]},
      // Captain Nemo's Salon: the engines' hum through the hull, bubbles at the panel, the boat's frames settling.
      'nemo-room':{beds:[['rumble',.07],['air',.025]],events:[['bubble',8,.04],['creak',.5,.035],['whale',.3,.18,{lowpass:1800}]]},
      // Books Within Books: a still room, a clock, pages turning, and now and then a drawer in the catalogue.
      'within-room':{beds:[['air',.03]],ticks:[[1.2,'tock',.02]],events:[['rustle',1.2,.045],['creak',.4,.03]]},
      'austen-room':{beds:[['air',.025]],ticks:[[1,'tick',.016]],events:[['rustle',.8,.035],['creak',.3,.03]]},
      // The Poe Room: a still house, its floorboards settling (the heart under them is poe-room.js's own).
      'poe-room':{beds:[['air',.03]],events:[['creak',.9,.05],['rustle',.6,.03]]},
      // The Gastronomic Athenaeum: a quiet reading hall, a cup set down now and then. The Ancient Kitchen: the fire,
      // pots simmering, a ladle against a pot, birds in the Roman courtyard and, far off, now and then a bell.
      // The Long Corridor: a quiet panelled corridor, the boards creaking now and then underfoot.
      'long-corridor':{beds:[['air',.03]],events:[['creak',.5,.035]]},
      'food-history':{beds:[['air',.03]],events:[['rustle',.8,.035],['clink',.3,.02]]},
      // The kitchen below stairs: the range, the clock on the mantel, a pan lid, footsteps on the floor above.
      'victorian-kitchen':{beds:[['fire',.035],['air',.025]],ticks:[[1,'tick',.018]],events:[['crackle',10,.05],['clink',1.2,.03],['bubble',3,.02],['thump',.4,.025],['creak',.5,.03]]},
      // The dining room: the fire, the clock on the chimneypiece, glass and silver set down, a carriage in the street.
      'victorian-dining':{beds:[['fire',.03],['air',.02]],ticks:[[1,'tick',.014]],events:[['crackle',8,.04],['clink',.9,.025],['clop',.25,.02],['creak',.4,.025]]},
      'ancient-kitchen':{beds:[['fire',.07],['air',.02]],events:[['crackle',28,.08],['snap',5,.06],['bubble',7,.03],['clink',.8,.03],['bird',.5,.015],['drip',.4,.02],['bell',.15,.02]]},
      // The periodicals room: a clock, and pages turning at the reading slopes.
      'periodicals-room':{beds:[['air',.02]],ticks:[[1,'tock',.028]],events:[['rustle',.8,.045],...READERS(.8)]},
      'learners-room':{beds:[['air',.035]],events:[['rustle',1.6,.035],['creak',.5,.04],...READERS(.8)]},
      // The International Wing: a quiet reading room, pages turning at the long table.
      polish:{beds:[['fire',.05],['air',.03]],ticks:[[1.2,'tock',.03]],events:[['rustle',.9,.035],['creak',.5,.035]]},
      'international-wing':{beds:[['air',.03]],events:[['rustle',1.3,.04],['creak',.4,.035]]},
      boathouse:{beds:[['waves',.08],['air',.03]],events:[['creak',1.4,.06],['drip',3,.035]]},
      'crusoe-grotto':{beds:[['air',.03],['rumble',.03]],events:[['drip',2.6,.05]]},
      'crusoe-island':{beds:[['waves',.08],['wind',.05],['pebbles',.3]],events:[['gull',1.4,.05],['bird',2.5,.04]]},
      'librarian-snug':{beds:[['air',.025]],ticks:[[1,'tick',.04]],events:[['rustle',2.2,.04]]},
      'librarian-office':{beds:[['air',.04]],ticks:[[1,'tick',.06]],events:[['scratch',2.5,.05],['rustle',1.5,.04]]},
      'portrait-room':{beds:[['air',.06]],events:[['whisper',1.4,.035],['creak',.7,.05]]},
      'tunnel':{beds:[['rumble',.12],['air',.05]],events:[['drip',9,.07]]},
      'archive':{beds:[['rumble',.08]],events:[['drip',4,.05],['whisper',.8,.03]]},
      'below-catalogue':{beds:[['rumble',.13]],events:[['drip',12,.08],['thump',.5,.05],['crackle',12,.03]]},
      'rabbit-room':{beds:[['air',.05]],ticks:[[.5,'tick',.05]],events:[['musicbox',1,.05]]},
      'afterdark-sorting':{beds:[['air',.05]],events:[['rustle',4,.05],['thump',.8,.04]]},
      'afterdark-departures':{beds:[['air',.06],['wind',.04]],events:[['bell',.3,.05],['rustle',1.5,.035]]},
      returning:{beds:[['air',.05]],events:[['whisper',1.4,.03],['rustle',1,.035]]},
      quiet:{beds:[['air',.04]],events:[['creak',.5,.035]]},
      unread:{beds:[['air',.06],['rumble',.05]],events:[['whisper',2,.035]]},
      repository:{beds:[['air',.05]],ticks:[[2,'tock',.04]],events:[['rustle',1.2,.035]]},
      gothic:{beds:[['wind',.07],['air',.04]],events:[['owl',.7,.05],['creak',1.2,.06]]},
      inquiry:{beds:[['air',.04]],ticks:[[1,'tick',.05]],events:[['scratch',1.5,.04]]},
      chart:{beds:[['waves',.1]],events:[['gull',.8,.045],['creak',.8,.05]]},
      drawing:{beds:[['fire',.07]],ticks:[[1.5,'tock',.035]],events:[['clink',1.5,.05]]},
      study:{beds:[['fire',.05],['air',.03]],ticks:[[1,'tick',.045]],events:[['rustle',1.5,.04]]},
      garden:{beds:[['wind',.06],['fountain',.07]],events:[['bird',3,.05],['cricket',6,.035]]},
      verne:{beds:[['rumble',.08],['waves',.05]],events:[['bubble',8,.05],['creak',1,.05]]},
      wells:{beds:[['hum',.05]],events:[['telegraph',.6,.04]]},
      haggard:{beds:[['wind',.08],['insects',.07]],events:[['thump',.6,.045]]},
      doyle:{beds:[['fire',.06]],ticks:[[1,'tock',.04]],events:[['clop',.8,.045],['rustle',1,.035]]},
      contested:{beds:[['fire',.05],['air',.05]],events:[['crackle',20,.07],['snap',3,.05],['whisper',2.2,.03],['scratch',.8,.035]]},
      // No ticking: it pulled attention from the page. The clocks only chime, softly and rarely.
      'curious-horologist':{beds:[['air',.04]],events:[['chime',.35,.05]]},
      'curious-conservatory':{beds:[['fountain',.12],['insects',.08]],events:[['cricket',14,.04],['owl',.6,.045],['drip',3,.035]]},
      'curious-parlour':{beds:[['fire',.12]],ticks:[[1.2,'tock',.035]],events:[['creak',.8,.05],['clink',.4,.035]]},
      'curious-attic':{beds:[['wind',.12]],events:[['creak',3,.07],['musicbox',.6,.04]]},
      'station-subway':{beds:[['rumble',.07],['air',.04]],events:[['drip',2,.03],['thump',.4,.03]]},
      'railway-platform':{beds:[['wind',.06]],events:[['bell',.4,.05],['steam',.25,.2]]},
      'railway-carriage':{beds:[],events:[['rustle',1,.035]]},
      'railway-depot':{beds:[['air',.05]],events:[['telegraph',.8,.04],['clink',.6,.04],['thump',.6,.04]]},
      'fog-stop':{beds:[['wind',.05],['air',.05]],events:[['foghorn',.5,.07],['drip',4,.04]]},
      'signal-stop':{beds:[['wind',.1]],events:[['telegraph',2,.05],['bell',.3,.04]]},
      'tide-stop':{beds:[['waves',.1],['wind',.05]],events:[['gull',1.6,.05]]},
      'high-staircase':{beds:[['wind',.06,{rises:true}]],events:[['creak',1,.04]]},
      'rocket':{beds:[['hum',.05]],events:[['telegraph',1,.04]]},
      // Almost nothing on the Moon: a faint rush in the helmet and the reader's own heartbeat.
      'moon':{beds:[['air',.02]],ticks:[[1.1,'thump',.025]]},
      // Mars: a thin, cold wind over the dust.
      'mars':{beds:[['wind',.07],['air',.03]]},
      'verne-descent':{beds:[['rumble',.14]],events:[['drip',10,.07],['bubble',3,.04]]},
      // The shore: surf in a closed space, and wind that comes from nowhere.
      'verne-sea':{beds:[['waves',.06],['wind',.035],['surf',.3,{lowpass:1500}]],events:[['drip',1.5,.04]]}
    };

    // ---------- Beds ----------
    function loop(source){const node=ctx.createBufferSource();node.buffer=source;node.loop=true;node.loopStart=0;node.playbackRate.value=rand(.97,1.03);return node}
    function lfo(frequency,depth,target){const osc=ctx.createOscillator(),gain=ctx.createGain();osc.frequency.value=frequency;gain.gain.value=depth;osc.connect(gain).connect(target);osc.start();return [osc,gain]}
    // Recordings (assets/audio; credits in CREDITS.md and sounds.json): each is fetched only when a room that uses it
    // is entered, once, and never in low-bandwidth mode. The synthesised beds under them carry the room until then.
    // A decoded recording is held uncompressed (about 4 MB for 20 s), so only those of rooms still built and the few
    // last used are kept (`trimRecordings`); a room entered again fetches its own from the browser's cache.
    const RECORDINGS={'window-rain':'assets/audio/rain-window.ogg',surf:'assets/audio/pitcairn-surf.ogg',sealions:'assets/audio/galapagos-sea-lion.ogg',whistle:'assets/audio/train-whistle.ogg',
      loons:'assets/audio/canada-loon.ogg',whippoorwills:'assets/audio/walden-whippoorwill.ogg',tawnyowl:'assets/audio/forest-owl.ogg',nightingale:'assets/audio/roof-nightingale.ogg',
      robin:'assets/audio/dickinson-robin.ogg',whale:'assets/audio/nemo-whale.ogg',oystercatcher:'assets/audio/faroe-oystercatcher.ogg',kookaburra:'assets/audio/australia-kookaburra.ogg',
      morepork:'assets/audio/nz-morepork.ogg',steam:'assets/audio/railway-steam.ogg',churchbells:'assets/audio/scrooge-bells.ogg',cicadas:'assets/audio/celsus-cicadas.ogg',
      cowbells:'assets/audio/mountain-cowbells.ogg',fountainrec:'assets/audio/nights-fountain.ogg',pebbles:'assets/audio/crusoe-surf.ogg',ute:'assets/audio/tahiti-ute.ogg',
      pages:'assets/audio/readers-pages.ogg',chair:'assets/audio/readers-chair.ogg',pencil:'assets/audio/readers-pencil.ogg',dictionary:'assets/audio/readers-dictionary.ogg',
      readingroom:'assets/audio/reading-room-air.ogg',step0:'assets/audio/footsteps/wood-000.ogg',step1:'assets/audio/footsteps/wood-001.ogg',step2:'assets/audio/footsteps/wood-002.ogg'};
    // An event made of recordings: someone crossing the gallery overhead is a walk of the library's own wooden steps.
    const COMPOSED={steps:['step0','step1','step2']};
    const KEEP_RECORDINGS=3;let recordingUses=0;
    const recorded=new Map();
    function loadRecording(name){
      let entry=recorded.get(name);
      if(!entry){entry={buffer:null,promise:null};recorded.set(name,entry);entry.promise=fetch(RECORDINGS[name]).then(response=>{if(!response.ok)throw new Error('Recording unavailable');return response.arrayBuffer()}).then(data=>ctx.decodeAudioData(data)).then(decoded=>(entry.buffer=decoded)).catch(error=>{recorded.delete(name);throw error})}
      entry.used=++recordingUses;
      return entry.buffer?Promise.resolve(entry.buffer):entry.promise;
    }
    // Drops decoded recordings no built room uses, beyond the few last used. A sound still playing keeps its own.
    function trimRecordings(){
      const wanted=new Set();for(const room of rooms.values())for(const [name] of [...room.recipe.beds,...(room.recipe.events||[])]){wanted.add(name);for(const part of COMPOSED[name]||[])wanted.add(part)}
      const spare=[...recorded].filter(([name,entry])=>entry.buffer&&!wanted.has(name)).sort((a,b)=>b[1].used-a[1].used);
      for(const [name] of spare.slice(KEEP_RECORDINGS))recorded.delete(name);
    }
    const recordedBuffer=name=>recorded.get(name)?.buffer||null;
    function makeBed(kind,level,options={},out){
      const nodes=[],gain=ctx.createGain();gain.gain.value=level;gain.connect(out);nodes.push(gain);
      const filter=type=>{const f=ctx.createBiquadFilter();f.type=type;nodes.push(f);return f},start=node=>{node.start(ctx.currentTime+rand(0,.3));nodes.push(node);return node};
      if(kind==='air'){const src=start(loop(noise('brown'))),f=filter('lowpass');f.frequency.value=320;src.connect(f).connect(gain)}
      else if(kind==='rumble'){const src=start(loop(noise('brown'))),f=filter('lowpass');f.frequency.value=110;f.Q.value=.8;src.connect(f).connect(gain);gain.gain.value=level*.8}
      else if(kind==='wind'){const src=start(loop(noise('pink'))),f=filter('bandpass');f.frequency.value=460;f.Q.value=.9;src.connect(f).connect(gain);nodes.push(...lfo(.06,240,f.frequency),...lfo(.11,level*.45,gain.gain))}
      else if(kind==='fountain'){const src=start(loop(fountain())),f=filter('bandpass');f.frequency.value=1300;f.Q.value=.45;src.connect(f).connect(gain)}
      else if(kind==='waves'){const src=start(loop(waves())),f=filter('lowpass');f.frequency.value=1100;src.connect(f).connect(gain)}
      else if(kind==='fire'){const src=start(loop(embers())),f=filter('bandpass');f.frequency.value=1500;f.Q.value=.6;src.connect(f).connect(gain);const low=start(loop(noise('brown'))),lf=filter('lowpass'),lg=ctx.createGain();lf.frequency.value=160;lg.gain.value=.6;nodes.push(lg);low.connect(lf).connect(lg).connect(gain)}
      else if(kind==='hum'){for(const [f,a] of [[50,.5],[100,.3],[150,.12]]){const osc=ctx.createOscillator(),g=ctx.createGain();osc.frequency.value=f;g.gain.value=a;osc.connect(g).connect(gain);start(osc);nodes.push(g)}gain.gain.value=level*.6}
      else if(kind==='insects'){const src=start(loop(noise('white'))),f=filter('bandpass');f.frequency.value=5200;f.Q.value=6;src.connect(f).connect(gain);nodes.push(...lfo(13,level*.5,gain.gain))}
      else if(RECORDINGS[kind]&&allowExternalSounds()){
        let disposed=false,source=null,into=gain;
        if(options.lowpass){const f=filter('lowpass');f.frequency.value=options.lowpass;f.connect(gain);into=f}
        const pending={stop(){disposed=true;try{source?.stop()}catch(ignore){}},disconnect(){try{source?.disconnect()}catch(ignore){}}};
        nodes.push(pending);
        loadRecording(kind).then(decoded=>{if(disposed)return;source=ctx.createBufferSource();source.buffer=decoded;source.loop=true;source.connect(into);nodes.push(source);source.start(ctx.currentTime+rand(0,.3))}).catch(()=>{});
      }
      return {gain,nodes,level,rises:!!options.rises};
    }

    // ---------- Rooms: built on entry, crossfaded, torn down once silent ----------
    const rooms=new Map();let current=null,duck=1;
    function buildRoom(id){const recipe=RECIPES[id];if(!recipe)return null;const out=ctx.createGain(),muffle=ctx.createBiquadFilter();out.gain.value=0;muffle.type='lowpass';muffle.frequency.value=18000;out.connect(muffle).connect(bus);const room={id,recipe,out,muffle,beds:recipe.beds.map(([kind,level,options])=>makeBed(kind,level,options,out)),next:new Map(),silentSince:0};rooms.set(id,room);if(allowExternalSounds())for(const [type] of recipe.events||[])for(const name of COMPOSED[type]||[type])if(RECORDINGS[name])loadRecording(name).catch(()=>{});trimRecordings();return room}
    function teardown(room){for(const bed of room.beds)for(const node of bed.nodes){try{node.stop?.()}catch(ignore){}try{node.disconnect()}catch(ignore){}}try{room.out.disconnect();room.muffle.disconnect()}catch(ignore){}rooms.delete(room.id);trimRecordings()}
    function playEvent(room,type,gain,when,options={}){
      if(type==='chimes'){for(let i=0;i<5;i++)playEvent(room,'clink',gain*rand(.4,.9),when+i*rand(.08,.25));return}
      // Footsteps overhead: six to ten paces crossing from one side to the other, muffled by the boards, then stopping.
      if(COMPOSED[type]){if(!allowExternalSounds())return;const parts=COMPOSED[type].map(recordedBuffer);if(parts.some(part=>!part))return;
        const count=6+Math.floor(Math.random()*5),from=rand(-.8,.8),to=-from*rand(.5,1),pace=rand(.52,.62);
        for(let i=0;i<count;i++)playBuffer(room,parts[i%parts.length],gain*rand(.8,1),when+i*pace*rand(.95,1.05),{lowpass:700,pan:from+(to-from)*i/(count-1),rate:rand(.92,1)});return}
      // A recording not yet loaded (or not allowed) plays its synthesised fallback, if it names one, or is skipped.
      const sound=RECORDINGS[type]?(allowExternalSounds()?recordedBuffer(type):null):eventBuffer(type);
      if(!sound){if(options.fallback)playEvent(room,options.fallback[0],options.fallback[1]*gain/(room.recipe.events.find(e=>e[0]===type)?.[2]||gain),when);return}
      if(RECORDINGS[type])recorded.get(type).used=++recordingUses;
      playBuffer(room,sound,gain,when,{...options,rate:type==='musicbox'?pick([1,1.122,1.26,1.498,1.682]):type==='clink'?rand(.8,1.5):options.rate||rand(.9,1.1)});
    }
    function playBuffer(room,sound,gain,when,options={}){
      const src=ctx.createBufferSource(),amp=ctx.createGain();src.buffer=sound;src.playbackRate.value=options.rate||1;amp.gain.value=gain;
      let tail=amp;if(ctx.createStereoPanner){const pan=ctx.createStereoPanner();pan.pan.value=options.pan??rand(-.7,.7);amp.connect(pan);tail=pan}
      let head=amp,low=null;if(options.lowpass){low=ctx.createBiquadFilter();low.type='lowpass';low.frequency.value=options.lowpass;low.connect(amp);head=low}
      src.connect(head);tail.connect(room.out);src.start(when);src.onended=()=>{src.disconnect();amp.disconnect();low?.disconnect();if(tail!==amp)tail.disconnect()};
    }
    // The hall clock strikes the reader's own hour, once a strike, low and slow, within the minute after the hour.
    let struckHour=null;
    function strikeHour(room,now,date=new Date()){
      const hour=date.getHours(),key=date.toDateString()+hour;
      if(date.getMinutes()!==0||struckHour===key)return 0;
      struckHour=key;const count=hour%12||12;
      for(let i=0;i<count;i++)playEvent(room,'chime',.06,now+.4+i*2.4,{rate:.5,lowpass:1800,pan:-.25});
      return count;
    }
    function schedule(room){
      const now=ctx.currentTime,horizon=now+.35;
      if(room.recipe.strikes&&room.id===current)strikeHour(room,now);
      for(const [interval,type,gain] of room.recipe.ticks||[]){const key='tick'+interval+type;let at=room.next.get(key)??now+rand(.05,interval);while(at<horizon){playEvent(room,type,gain,Math.max(at,now));at+=interval}room.next.set(key,at)}
      for(const [type,perMinute,gain,options] of room.recipe.events||[]){const key='event'+type;let at=room.next.get(key);if(at===undefined){at=now+rand(.5,60/perMinute);room.next.set(key,at)}if(at<horizon){playEvent(room,type,gain*rand(.6,1.1),Math.max(at,now),options);room.next.set(key,at+(60/perMinute)*rand(.4,1.6))}}
    }

    // state: {place, covered, reading, height, leak}. A leak is a room not yet found, heard through its closed door:
    // {place, level}, played quietly and muffled by a low-pass filter, as through wood (exploration.js).
    function update(state){
      if(ctx.state!=='running')return;
      const now=ctx.currentTime,id=RECIPES[state.place]?state.place:null;
      if(id&&!rooms.has(id))buildRoom(id);current=id;const leak=state.leak&&RECIPES[state.leak.place]&&state.leak.place!==id?state.leak:null;if(leak&&!rooms.has(leak.place))buildRoom(leak.place);
      // Menus soften the room; a book keeps it, a little quieter, as company while reading.
      const target=state.covered?.25:state.listening?.5:state.reading?.7:1;/* Quieter still while a book is being read aloud. */if(target!==duck){duck=target;bus.gain.setTargetAtTime(duck,now,.4)}
      for(const room of [...rooms.values()]){
        const on=room.id===current,heard=!on&&!!leak&&room.id===leak.place;room.out.gain.setTargetAtTime(on?1:heard?leak.level:0,now,on?.9:.6);room.muffle.frequency.setTargetAtTime(heard?700:18000,now,.25);
        if(heard){room.silentSince=0;schedule(room)}
        else if(on){room.silentSince=0;schedule(room);for(const bed of room.beds)if(bed.rises)bed.gain.gain.setTargetAtTime(bed.level*(1+clamp(state.height/30,0,1)*2.5),now,.8)}
        else{room.silentSince||=now;if(now-room.silentSince>6)teardown(room)}
      }
    }
    return {update,get room(){return current},get active(){return rooms.size},recipes:RECIPES};
  };
})();

