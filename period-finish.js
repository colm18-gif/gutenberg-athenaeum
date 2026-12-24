// The period finish (24 December 2026, the owner's wish: the day's new rooms were too modern, all poster colours and
// plastic). One look for everything drawn for a room after the hall: colours an old paint-box could mix, pictures that have
// been printed on paper and hung for a hundred years, and paint with some wear in it. The furnishing modules
// (more-rooms.js and late-rooms.js, language-rooms.js, learners-furnishings.js, medicine-furnishings.js) paint through it:
//   colour(hex)          the same colour as a pigment: duller, a little warm, never white and never neon;
//   print(draw)          a canvas drawing, then toned, hatched where it is dark, foxed and dimmed at the edges;
//   wear(THREE,...)      the one shared texture of brushed, rubbed paint that plain surfaces wear.
// Nothing here is a light or a file. Without a document (the tests) drawings are left as they are.
(function(){
  'use strict';
  const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
  function hsl(hex){const r=(hex>>16&255)/255,g=(hex>>8&255)/255,b=(hex&255)/255,M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return [0,0,l];const s=l>.5?d/(2-M-m):d/(M+m),h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;return [h/6,s,l]}
  function rgb(h,s,l){const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q,f=t=>{t=(t%1+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};return [f(h+1/3),f(h),f(h-1/3)]}
  // A pigment: the hue kept, the colour let down, and everything seen through a little old varnish.
  function colour(hex){
    const [h,s,l]=hsl(hex),cool=h>.25&&h<.9,S=Math.min(cool?.3:.46,s*(cool?.55:.68)),L=l>.72?.72+(l-.72)*.55:l*.94,[r,g,b]=rgb(h,S,L),v=[.985,.955,.88],c=x=>Math.round(clamp(x)*255);
    return c(r*v[0])<<16|c(g*v[1])<<8|c(b*v[2]);
  }
  const doc=typeof document==='undefined'?null:document;
  let hatch=null,spare=null;
  const canvas=(w,h)=>{const c=doc.createElement('canvas');c.width=w;c.height=h;return c};
  // The graver's lines: burnt in, so that they show in the darks and leave the lights as paper.
  function lines(){
    if(hatch)return hatch;const n=128;hatch=canvas(n,n);const c=hatch.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,n,n);c.lineWidth=1.25;
    for(let y=0;y<n;y+=4){c.strokeStyle='rgba(60,42,24,.5)';c.beginPath();for(let x=0;x<=n;x+=4)c.lineTo(x,y+1.3*Math.sin(x/n*Math.PI*4+y));c.stroke()}
    c.lineWidth=.9;for(let i=-n;i<n;i+=8){c.strokeStyle='rgba(60,42,24,.26)';c.beginPath();c.moveTo(i,0);c.lineTo(i+n,n);c.stroke()}return hatch;
  }
  function age(c,W,H,how=1){
    if(!doc||!c.canvas)return;const w=c.canvas.width,h=c.canvas.height;if(!spare)spare=canvas(w,h);if(spare.width<w)spare.width=w;if(spare.height<h)spare.height=h;
    const s=spare.getContext('2d');s.globalCompositeOperation='copy';s.drawImage(c.canvas,0,0);
    c.save();c.setTransform(1,0,0,1,0,0);c.setLineDash([]);c.shadowBlur=0;
    c.globalCompositeOperation='saturation';c.globalAlpha=.5*how;c.fillStyle='#808080';c.fillRect(0,0,w,h);
    c.globalCompositeOperation='color-burn';c.globalAlpha=.85*how;c.fillStyle=c.createPattern(lines(),'repeat');c.fillRect(0,0,w,h);
    c.globalCompositeOperation='multiply';c.globalAlpha=.8*how;c.fillStyle='#ead9b2';c.fillRect(0,0,w,h);
    let q=w*31+h;const rnd=()=>(q=(q*16807+11)%2147483647)/2147483647;for(let i=0;i<9;i++){const x=rnd()*w,y=rnd()*h,r=(.06+.16*rnd())*Math.max(w,h),g=c.createRadialGradient(x,y,1,x,y,r);g.addColorStop(0,'rgba(150,108,58,.22)');g.addColorStop(1,'rgba(150,108,58,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2)}
    const e=c.createRadialGradient(w/2,h/2,Math.min(w,h)*.3,w/2,h/2,Math.hypot(w,h)*.56);e.addColorStop(0,'rgba(92,62,32,0)');e.addColorStop(1,'rgba(92,62,32,.34)');c.fillStyle=e;c.fillRect(0,0,w,h);
    // whatever was cut out stays cut out
    c.globalCompositeOperation='destination-in';c.globalAlpha=1;c.drawImage(spare,0,0,w,h,0,0,w,h);c.restore();
  }
  // `tile`: for walls and floors, which repeat, so nothing is darker at an edge or in one place.
  function tone(c){if(!doc||!c.canvas)return;const w=c.canvas.width,h=c.canvas.height;c.save();c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='saturation';c.globalAlpha=.42;c.fillStyle='#808080';c.fillRect(0,0,w,h);c.globalCompositeOperation='multiply';c.globalAlpha=.6;c.fillStyle='#eadcbc';c.fillRect(0,0,w,h);c.restore()}
  const print=(draw,{tile=false,how=1}={})=>(c,W,H)=>{draw(c,W,H);if(tile)tone(c);else age(c,W,H,how)};
  // Rubbed and brushed paint, near white, to lie over a plain colour.
  let worn=null;
  function wear(THREE,canvasTexture){
    if(worn)return worn;worn=canvasTexture((c,W,H)=>{c.fillStyle='#e2ded4';c.fillRect(0,0,W,H);let q=1851;const r=()=>(q=q*16807%2147483647)/2147483647;
      for(let i=0;i<260;i++){const x=r()*W,y=r()*H,l=20+r()*90;c.strokeStyle=r()>.5?'rgba(255,252,240,.16)':'rgba(96,76,52,.1)';c.lineWidth=.8+r()*2.4;for(const dx of [-W,0,W]){c.beginPath();c.moveTo(x+dx,y);c.quadraticCurveTo(x+dx+l/2,y+(r()-.5)*4,x+dx+l,y+(r()-.5)*3);c.stroke()}}
      for(let i=0;i<34;i++){const x=r()*W,y=r()*H,t=8+r()*26,g=c.createRadialGradient(x,y,1,x,y,t);g.addColorStop(0,'rgba(92,68,42,.07)');g.addColorStop(1,'rgba(92,68,42,0)');c.fillStyle=g;c.fillRect(x-t,y-t,t*2,t*2)}for(let i=0;i<120;i++){c.fillStyle='rgba(70,50,32,.28)';c.fillRect(r()*W,r()*H,1+r()*1.6,1)}},256,256);
    if(THREE.RepeatWrapping)worn.wrapS=worn.wrapT=THREE.RepeatWrapping;const keep=worn;worn.dispose=()=>{};return keep;
  }
  // A MeshStandardMaterial's settings, as this library would have painted it.
  function paint(THREE,canvasTexture,settings){
    const o=Object.assign({},settings),plain=!o.map&&!o.transparent&&!(o.metalness>.3);if(!o.map)o.color=colour(o.color??0xffffff);if(plain){o.map=wear(THREE,canvasTexture);if((o.roughness??1)<.5)o.roughness=.5}
    if(o.map&&o.emissiveMap)o.emissiveIntensity=(o.emissiveIntensity??1)*.55;return o;
  }
  window.ATHENAEUM_PERIOD={colour,print,wear,paint};
})();
