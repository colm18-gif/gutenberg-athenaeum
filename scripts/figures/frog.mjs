// The mountain chicken, Leptodactylus fallax, sitting up among the ferns on Montserrat (montserrat-room.js), after the photograph that
// hangs there once it is found: a broad flat head, great dark eyes rimmed with gold, a fold from the eye down either side of the back, barred
// thighs, stout forearms and long toes with pale tips. Faces +z, in metres, and rather larger than life, as things in the library are.
import {limb,egg,squash,turned,skinOf,mesh,noise,mix,smooth,hill,V,rigid,tube} from './sculpt.mjs';
export const JOINTS={body:[0,.07,-.03],head:[0,.115,.05],throat:[0,.09,.085]},PARENT={body:null,head:'body',throat:'head'};
const both=fn=>[1,-1].flatMap(s=>fn(s)),B=(f,k,bone='body')=>({bone,f,k});
const trunk=[B(turned(egg([0,.09,-.025],[.062,.05,.098]),[0,.09,-.025],'x',-.42)),B(egg([0,.058,-.075],[.055,.044,.055]),.05),B(egg([0,.082,.025],[.056,.05,.05]),.05),
  // his arms, stout, the elbows out and the hands turned in
  ...both(s=>[B(limb([s*.045,.082,.035],[s*.083,.05,.03],.025,.022),.022),B(limb([s*.083,.05,.03],[s*.066,.014,.074],.0225,.0125),.012),
  // and his legs folded: thigh forward, shank back, the long foot forward again
  B(limb([s*.038,.062,-.082],[s*.1,.062,-.012],.034,.026),.03),B(limb([s*.1,.056,-.012],[s*.088,.022,-.094],.023,.0165),.012),B(limb([s*.088,.018,-.094],[s*.106,.013,-.02],.0145,.0115),.008)])];
const head=[B(egg([0,.122,.062],[.053,.029,.05]),.03,'head'),B(squash(limb([0,.124,.085],[0,.118,.127],.045,.023),[0,.121,.11],[0,1,0],.6),.03,'head'),B(limb([0,.098,.01],[0,.112,.055],.048,.043),.05,'head'),...both(s=>[B(egg([s*.0365,.1435,.083],[.0195,.0165,.0215]),.013,'head')])];
const throat=[B(egg([0,.1,.078],[.041,.021,.047]),.02,'throat')];
export const EYE=s=>[s*.0445,.1475,.088];const cuts=both(s=>[{f:egg([s*.0535,.1475,.0905],[.0125,.0128,.0148]),k:.003},{f:egg([s*.0115,.1285,.1475],[.0024,.002,.0032]),k:.002},{f:egg([s*.0535,.1225,.0535],[.0045,.0085,.0085]),k:.003}]);
// The mouth: a line drawn back under the eye, turning down at its corner.
const lip=(x,z)=>.1045+.004*smooth(.15,.06,z)-.006*smooth(.05,.03,z);
const fold=p=>{const x=Math.abs(p[0]),z=p[2],w=mix(.03,.043,smooth(-.11,.03,z));return z<.055&&z>-.115&&p[1]>.075?hill(x-w,.0042)*smooth(.055,.035,z)*smooth(-.115,-.08,z):0};
const BACK=[.098,.074,.054],DARK=[.03,.021,.016],RUST=[.14,.07,.036],PALE=[.36,.3,.21],GOLD=[.2,.145,.07],BUFF=[.22,.17,.095];
function paint(p,n,name){const [x,y,z]=p,ax=Math.abs(x),w=noise(x*70,y*70,z*70),b=noise(x*24+4,y*24,z*24),c2=noise(x*11,y*11+3,z*11),m=(a,c,t)=>a.map((q,i)=>mix(q,c[i],t));
  if(name==='toe'){const tip=p.tip||0;return {color:m(BACK,DARK,.3+.3*w).map(Math.sqrt),fur:0,kind:0,comb:[0,1,0]}}if(name==='tip')return {color:[.2,.155,.13].map(Math.sqrt),fur:0,kind:0,comb:[0,1,0]};
  const front=smooth(.035,.055,z)*smooth(.088,.097,y);let c=m(BACK,DARK,.55*smooth(.5,.75,b)+.25*w);const side=smooth(.03,.05,ax)*smooth(.105,.07,y);
  {c=m(c,RUST,.8*(1-front)*side*smooth(.35,.65,c2+.15*b)*smooth(-.13,-.05,z));const under=smooth(-.15,-.65,n[1])*smooth(.085,.03,ax)*smooth(-.1,-.03,z);c=m(c,PALE,under*.9*(1-front));
    c=m(c,DARK,.75*smooth(.35,1,fold([p[0]*1.0+Math.sign(x)*-.004,p[1]+.004,p[2]])));c=m(c,BUFF,.35*fold(p));
    if(ax>.06&&z<.0&&y>.015)c=m(c,DARK,.72*smooth(.15,.75,Math.sin((z*1.0+y*.35)*175+b*1.5)))}
  if(front>0){const was=c;const e=Math.min(...[1,-1].map(s=>V.len(V.sub(p,[s*.052,.1475,.0905]))));c=m(c,GOLD,.75*smooth(.0205,.0155,e));const mask=smooth(.011,.004,Math.abs(y-(.138+(z-.075)*.25)))*smooth(.075,.066,z)*smooth(.03,.045,ax)+.7*smooth(.008,.003,Math.abs(y-.132))*smooth(.1,.115,z);c=m(c,DARK,Math.min(1,mask)*.85);c=m(c,BUFF,.7*smooth(.007,.002,Math.abs(y-lip(x,z)-.0085))*smooth(.075,.05,z)*smooth(.2,.5,w+.2));
    c=m(c,DARK,.85*smooth(.0052,.001,Math.abs(y-lip(x,z)))*smooth(.03,.045,z));if(y<lip(x,z)-.002)c=m(m(c,BUFF,.4),DARK,.3+.25*b);c=c.map((q,i)=>mix(was[i],q,front))}
  return {color:c.map(q=>Math.sqrt(Math.max(0,q*(.78+.44*w)))),fur:.0,kind:0,comb:[0,1,0]}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms}),floor=f=>p=>Math.max(f(p),.0015-p[1]);
  const grain=p=>.0022*(noise(p[0]*95,p[1]*95,p[2]*95)-.5);
  const skin=[...trunk,...head,...throat],up=p=>smooth(.035,.05,p[2])*smooth(.088,.097,p[1]);
  add('skin',floor(skinOf(skin,cuts,p=>grain(p)+.0036*fold(p)-.002*fold([p[0]-Math.sign(p[0])*.005,p[1],p[2]])-.0014*hill(p[1]-lip(p[0],p[2]),.004)*up(p))),[-.14,-.01,-.15],[.14,.18,.18],.0068,skin);
  // fingers and toes, each with its pale round tip
  const digit=(at,dir,L,r,hump)=>{const e=[at[0]+dir[0]*L,.0045,at[2]+dir[1]*L],m=[at[0]+dir[0]*L*.5,hump,at[2]+dir[1]*L*.5];parts.push(rigid(tube([at,m,e],v=>r*(1-.35*v),6,6),'toe','body'));parts.push({...mesh(p=>Math.max(egg(e,[r*.86,r*.7,r*.95])(p),.001-p[1]),[e[0]-.009,-.001,e[2]-.009],[e[0]+.009,.012,e[2]+.009],.0026),name:'tip',forms:[{bone:'body',f:()=>0}]})};
  for(const s of [1,-1]){for(const [a,L] of [[-1.15,.026],[-.55,.031],[.0,.034],[.6,.028]])digit([s*.066,.0115,.076],[Math.sin(-s*.45+s*a),Math.cos(-.45+a)],L,.0052,.0105);
    for(const [a,L] of [[-.75,.026],[-.35,.04],[0,.054],[.35,.046],[.75,.03]])digit([s*.106,.0105,-.02],[Math.sin(s*(.32+a)),Math.cos(.32+a)],L,.005,.0095)}
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.02,box:[[-.2,-.05,-.2],[.2,.25,.2]]}}
