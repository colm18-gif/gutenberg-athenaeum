// Jonathan of St Helena, and the younger tortoises on his lawn: a Seychelles giant after the photograph of about 1886 that
// hangs in the room, a high shell worn smooth, its plates still to be read, and a long creased neck. Faces +z, in metres,
// standing. The seams, rings and scales are finer than these points: residents.js's `hide` draws them, on the same PLATES.
import {limb,egg,squash,skinOf,mesh,noise,mix,smooth,hill,V,rigid,tube} from './sculpt.mjs';
export const JOINTS={body:[0,.3,0],neck:[0,.32,.4],neck2:[0,.34,.56],neck3:[0,.385,.69],head:[0,.43,.81],jaw:[0,.415,.845],armL:[.27,.36,.33],foreL:[.36,.22,.44],armR:[-.27,.36,.33],foreR:[-.36,.22,.44],thighL:[.25,.32,-.34],shinL:[.32,.2,-.33],thighR:[-.25,.32,-.34],shinR:[-.32,.2,-.33],tail:[0,.25,-.5]};
export const PARENT={body:null,neck:'body',neck2:'neck',neck3:'neck2',head:'neck3',jaw:'head',armL:'body',foreL:'armL',armR:'body',foreR:'armR',thighL:'body',shinL:'thighL',thighR:'body',shinR:'thighR',tail:'body'};
// The middles of the shell's great plates, one side of it: five down the back and four along the flank. Round them, a rim of small ones.
export const PLATES=[[0,.66,.44],[0,.744,.22],[0,.76,0],[0,.744,-.22],[0,.66,-.44],[.32,.597,.36],[.32,.673,.12],[.32,.673,-.12],[.32,.597,-.36]];
export const RIM=.4;
const {abs,min,max,hypot,pow,atan2,floor,PI}=Math;
// How far a place on the shell is from the nearest seam, and from the middle of its plate.
export function plateAt(p){const x=abs(p[0]),y=p[1],z=p[2];if(y<RIM){const a=atan2(x/.5,z/.63)/PI*11,f=a-floor(a);return [min(RIM-y,(.5-abs(f-.5))*.155),0]}
  let a=9,b=9;for(const c of PLATES){const d=hypot(x-c[0],y-c[1],z-c[2]);if(d<a){b=a;a=d}else if(d<b)b=d}return [min((b-a)/2,y-RIM),a]}
const both=fn=>[1,-1].flatMap(s=>fn(s,s>0?'L':'R'));
const low=p=>.245+.03*smooth(.2,.6,abs(p[2]))+.085*hill(p[0],.24)*smooth(.2,.6,p[2])+.05*hill(p[0],.2)*smooth(-.3,-.6,p[2]);
function dome(p){const n=2.4,flare=1+.085*hill(p[1]-low(p),.075)*(1+.5*smooth(.3,.6,abs(p[2]))),x=abs(p[0])/(.485*flare),y=max(0,p[1]-.3)/.46,z=abs(p[2])/(.62*flare)*(p[2]>0?1.02:1),k=pow(pow(x,n)+pow(y,n)+pow(z,n),1/n);return k<1e-3?-.4:(k-1)*min(.5,hypot(p[0],p[1]-.3,p[2])/k)}
const smax=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return max(a,b)+h*h*k*.25};
function shell(p){let d=smax(dome(p),low(p)-p[1],.022);// the hollows his neck, legs and tail draw back into
  for(const c of [egg([0,.24,.62],[.33,.15,.3]),egg([.3,.18,.42],[.16,.17,.2]),egg([-.3,.18,.42],[.16,.17,.2]),egg([.3,.18,-.4],[.16,.17,.22]),egg([-.3,.18,-.4],[.16,.17,.22]),egg([0,.2,-.62],[.2,.12,.16])])d=smax(d,-max(c(p),dome(p)+.058),.012);
  const under=smax(egg([0,.27,0],[.42,.115,.5])(p),-.4,.01);d=min(d,under);if(p[1]>low(p)+.02){const [e,m]=plateAt(p);d-=p[1]<RIM?.004*smooth(0,.03,e):.017*smooth(0,.085,e)-.006*smooth(.05,0,m)}return d-.003*(noise(p[0]*9,p[1]*9,p[2]*9)-.5)}
const neck=[{bone:'body',f:limb([0,.3,.2],[0,.31,.42],.13,.115)},{bone:'neck',f:limb([0,.315,.4],[0,.335,.56],.108,.085),k:.05},{bone:'neck2',f:limb([0,.335,.56],[0,.382,.69],.08,.068),k:.04},{bone:'neck3',f:limb([0,.382,.69],[0,.43,.82],.065,.058),k:.035},{bone:'neck3',f:limb([0,.33,.68],[0,.375,.8],.03,.03),k:.05}];
const head=[{bone:'neck3',f:limb([0,.4,.74],[0,.433,.83],.059,.056)},{bone:'head',f:egg([0,.45,.868],[.066,.058,.078]),k:.03},{bone:'head',f:limb([0,.457,.9],[0,.45,.944],.05,.038),k:.03},{bone:'head',f:egg([0,.436,.968],[.024,.03,.018]),k:.014},...both(s=>[{bone:'head',f:limb([s*.046,.487,.885],[s*.038,.485,.928],.017,.012),k:.018},{bone:'head',f:egg([s*.049,.437,.862],[.02,.028,.034]),k:.02}])];
const jaw=[{bone:'jaw',f:limb([0,.415,.86],[0,.413,.93],.044,.031)},{bone:'jaw',f:egg([0,.414,.952],[.022,.014,.022]),k:.012}];
const sockets=both(s=>[{f:egg([s*.06,.464,.908],[.0125,.0135,.0175]),k:.006},{f:egg([s*.009,.463,.984],[.004,.0036,.008]),k:.003}]);
const TOE={arm:[-.062,-.032,0,.032,.062],leg:[-.05,-.017,.017,.05]};
const legs=(s,b)=>({arm:[{bone:'arm'+b,f:limb([s*.2,.36,.28],[s*.345,.24,.42],.105,.088)},{bone:'fore'+b,f:limb([s*.35,.225,.435],[s*.335,.07,.455],.088,.077),k:.04},{bone:'fore'+b,f:egg([s*.335,.045,.47],[.092,.05,.1]),k:.03},{bone:'fore'+b,f:egg([s*.385,.215,.44],[.05,.06,.06]),k:.04}],
  leg:[{bone:'thigh'+b,f:limb([s*.2,.32,-.28],[s*.32,.21,-.33],.12,.1)},{bone:'shin'+b,f:limb([s*.32,.2,-.335],[s*.325,.07,-.385],.093,.084),k:.05},{bone:'shin'+b,f:egg([s*.325,.045,-.375],[.09,.048,.1]),k:.03}]});
const tail=[{bone:'tail',f:limb([0,.27,-.44],[0,.2,-.6],.055,.03)},{bone:'tail',f:limb([0,.2,-.6],[.02,.155,-.645],.03,.012),k:.02}];
const HORN=[.235,.2,.155],SKIN=[.175,.156,.13],BEAK=[.105,.083,.062],NAIL=[.16,.13,.1];
function paint(p,n,name){const [x,y,z]=p,ax=abs(x),w=noise(x*14,y*14,z*14),b=noise(x*4+3,y*4,z*4);let col=SKIN,big=0,kind=2;
  if(name==='nail')return {color:NAIL.map(c=>Math.sqrt(c*(.7+.6*w))),fur:0,kind:3,comb:[0,1,0]};
  if(name==='shell'){kind=n[1]<-.8||dome(p)<-.045?2:1;if(kind===2)return {color:HORN.map(c=>Math.sqrt(c*.32)),fur:0,kind:0,comb:[0,1,0]};const [e,m]=plateAt(p);col=HORN.map(c=>c*(.78+.34*b+.12*w)*(y<RIM?.86:mix(1.12,.92,smooth(0,.12,m))))}
  else if(name==='arm'){big=smooth(.02,.12,(ax-.3)+(z-.36)*.9+.1*(.3-y))*smooth(.02,.06,y);}
  else if(name==='leg'){big=.55*smooth(.2,.08,y)}
  else if(name==='head'||name==='jaw'){const beak=smooth(.938,.954,z+(name==='jaw'?.012:0)-.35*max(0,y-.455));col=SKIN.map((c,i)=>mix(c*1.06,BEAK[i],beak));if(beak>.5)kind=3;big=.35*smooth(.46,.49,y);const eye=min(...[1,-1].map(s=>V.len(V.sub(p,[s*.057,.464,.908]))));if(eye<.0155){col=SKIN.map(c=>c*.3);kind=0}else if(eye<.022)col=SKIN.map(c=>c*.72)}
  if(kind===2)col=col.map(c=>c*(.8+.36*w)*(.8+.35*b)*(n[1]<-.3?.7:1));
  return {color:col.map(c=>Math.sqrt(max(0,c))),fur:big,kind,comb:[0,1,0]}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms}),floor=f=>p=>max(f(p),.002-p[1]);
  const body=[{bone:'body',f:()=>0}];add('shell',shell,[-.58,.12,-.74],[.58,.82,.74],.0235,body);
  add('neck',skinOf(neck,[],p=>.013*(noise(p[0]*9,p[1]*9,p[2]*30)-.5)),[-.17,.15,.1],[.17,.5,.86],.0155,neck);add('head',skinOf(head,sockets),[-.09,.35,.74],[.09,.53,1.02],.0082,head);add('jaw',skinOf(jaw),[-.07,.35,.79],[.07,.48,1],.0085,jaw);
  for(const [s,b] of [[1,'L'],[-1,'R']]){const l=legs(s,b),lo=s>0?.04:-.52;add('arm',floor(skinOf(l.arm,[],p=>.006*(noise(p[0]*16,p[1]*16,p[2]*16)-.5))),[lo,-.03,.12],[lo+.48,.5,.62],.0155,l.arm);add('leg',floor(skinOf(l.leg,[],p=>.006*(noise(p[0]*16,p[1]*16,p[2]*16)-.5))),[lo,-.03,-.52],[lo+.48,.48,-.12],.0165,l.leg)}
  // his nails: five before, four behind
  for(const [s,b] of [[1,'L'],[-1,'R']])for(const [k,x,z,bone] of [['arm',.335,.55,'fore'],['leg',.325,-.292,'shin']])for(const i of TOE[k]){const q=z-abs(i)*(k==='arm'?.5:.42),o=s*x+i;parts.push(rigid(tube([[o,.034,q-.02],[o+i*.05,.038,q+.012],[o+i*.12,.024,q+.034],[o+i*.16,.006,q+.044]],v=>.0165*pow(1-v*.86,.75),7,7),'nail',bone+b))}
  add('tail',skinOf(tail),[-.08,.1,-.68],[.08,.35,-.36],.013,tail);
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.035,box:[[-.7,-.1,-.8],[.7,.95,1.1]]}}
