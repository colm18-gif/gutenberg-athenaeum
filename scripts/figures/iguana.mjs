// A marine iguana basking on the lava at Post Office Bay, belly down and head up: blunt snout, knobbed crown white with salt,
// a comb of spines from the neck to the tail. Faces +z, in metres. One bone: they lie still, and there are several.
import {limb,egg,squash,skinOf,mesh,noise,mix,smooth,hill,V,rigid,tube} from './sculpt.mjs';
export const JOINTS={body:[0,.08,0]},PARENT={body:null};
const both=fn=>[1,-1].flatMap(s=>fn(s)),B=(f,k)=>({bone:'body',f,k});
const TAIL=[[0,.062,-.17],[.012,.045,-.3],[.05,.036,-.44],[.105,.03,-.57],[.13,.026,-.7],[.1,.022,-.82]],TR=[.052,.038,.029,.021,.014,.006];
const trunk=[B(egg([0,.072,.02],[.088,.066,.19])),B(egg([0,.066,-.13],[.066,.055,.1]),.05),B(egg([0,.09,.13],[.074,.066,.09]),.05),B(limb([0,.105,.16],[0,.165,.255],.058,.044),.05),B(egg([0,.13,.235],[.034,.05,.05]),.03),...TAIL.slice(1).map((p,i)=>B(squash(limb(TAIL[i],p,TR[i],TR[i+1]),TAIL[i],[1,0,0],.8),.025)),
  ...both(s=>[B(limb([s*.06,.085,.12],[s*.145,.092,.075],.031,.024),.03),B(limb([s*.145,.09,.075],[s*.172,.018,.135],.022,.015),.015),B(egg([s*.175,.014,.15],[.02,.011,.026]),.012),B(limb([s*.05,.07,-.12],[s*.145,.092,-.05],.038,.029),.03),B(limb([s*.145,.09,-.05],[s*.172,.02,-.13],.027,.017),.015),B(egg([s*.18,.014,-.115],[.021,.011,.036]),.012)])];
const head=[B(limb([0,.14,.22],[0,.172,.262],.043,.04)),B(egg([0,.182,.285],[.041,.036,.044]),.025),B(egg([0,.172,.322],[.034,.028,.028]),.022),B(egg([0,.15,.3],[.03,.016,.036]),.014),...both(s=>[B(egg([s*.032,.194,.292],[.0125,.011,.015]),.01)])];
const cuts=[...both(s=>[{f:egg([s*.0415,.189,.296],[.006,.0065,.0085]),k:.003},{f:egg([s*.012,.183,.3485],[.0035,.003,.004]),k:.002}])];
const eyes=both(s=>[B(egg([s*.036,.189,.296],[.0065,.0065,.0075]))]);
const COAL=[.05,.046,.043],RUST=[.115,.05,.038],MOSS=[.085,.1,.07],SALT=[.42,.4,.36];
function paint(p,n,name){const [x,y,z]=p,ax=Math.abs(x),w=noise(x*60,y*60,z*60),b=noise(x*13+4,y*13,z*13),c2=noise(x*9,y*9+3,z*9);if(name==='eye')return {color:[.11,.06,.04],fur:0,kind:3,comb:[0,1,0]};
  let col=COAL;const mass=name==='trunk'?hill(z-.0,.17)*smooth(.03,.06,ax):0;col=col.map((c,i)=>mix(mix(c,RUST[i],mass*smooth(.45,.62,b)),MOSS[i],.7*mass*smooth(.5,.68,c2)));if(name==='head')col=col.map((c,i)=>mix(c,SALT[i],smooth(.178,.205,y)*smooth(.35,.62,w+.25*b)*smooth(.24,.27,z)));if(name==='spine')col=[.13,.12,.1].map(c=>c*(.7+.6*smooth(.1,.2,y)));if(name==='claw')col=[.03,.028,.026];
  if(n[1]<-.3)col=col.map(c=>c*.7);return {color:col.map(c=>Math.sqrt(c*(.7+.6*w))),fur:name==='head'&&y>.17?1:.25,kind:name==='spine'||name==='claw'?3:2,comb:[0,1,0]}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms}),floor=f=>p=>Math.max(f(p),.002-p[1]);
  add('trunk',floor(skinOf(trunk,[],p=>.004*(noise(p[0]*40,p[1]*40,p[2]*40)-.5)+.004*smooth(.05,.09,Math.abs(p[0]))*Math.sin(p[2]*90)*hill(p[2],.12)*hill(p[1]-.06,.03))),[-.24,-.02,-.86],[.24,.24,.3],.0165,trunk);
  add('head',skinOf(head,cuts,p=>.006*smooth(.176,.195,p[1])*(noise(p[0]*110,p[1]*110,p[2]*110)-.2)),[-.06,.1,.2],[.06,.24,.36],.0088,head);add('eye',skinOf(eyes),[-.05,.17,.28],[.05,.21,.31],.004,eyes);
  // the comb down his back: long on the neck, a low saw along the tail
  const top=z=>z>.1?mix(.146,.222,smooth(.1,.255,z)):z>-.17?.128+.012*hill(z-.06,.12)-.018*smooth(0,-.17,z):null;
  for(let i=0;i<34;i++){const t=i/33;let p,h;if(t<.5){const z=.262-.44*(t/.5);p=[0,top(z)-.008,z];h=.034*(1-t*1.15)}else{const s=(t-.5)/.5*4.6,j=Math.min(4,Math.floor(s)),f=s-j,a=TAIL[j],b=TAIL[j+1];p=[0,1,2].map(k=>mix(a[k],b[k],f));p[1]+=mix(TR[j],TR[j+1],f)-.003;h=.014*(1.15-t)}
    parts.push(rigid(tube([p,[p[0],p[1]+h*.6,p[2]-h*.18],[p[0]+.002*(i%3-1),p[1]+h,p[2]-h*.55]],v=>.0045*(1-v)+.0004,2,3),'spine','body'))}
  for(const s of [1,-1])for(const [z0,x0,L] of [[.165,.176,.045],[-.09,.183,.06]])for(let i=0;i<5;i++){const a=(i-2)*.36+s*.25,d=[Math.sin(a),0,Math.cos(a)],l=L*(1-.12*Math.abs(i-2.5));parts.push(rigid(tube([[s*x0,.014,z0],[s*x0+d[0]*l*.55,.018,z0+d[2]*l*.55],[s*x0+d[0]*l,.005,z0+d[2]*l]],v=>.0055*(1-v)+.0012,2,4),'claw','body'))}
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.03,box:[[-.4,-.1,-1],[.4,.4,.5]]}}
