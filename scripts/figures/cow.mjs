// One of Norfolk Island's cattle, grazing: red and white, short-horned, its head down in the grass. It does not move: norfolk-land.js stands
// the whole herd from it in one mesh. Faces +z, in metres.
import {limb,egg,squash,skinOf,mesh,noise,mix,smooth} from './sculpt.mjs';
export const JOINTS={body:[0,.9,0]},PARENT={body:null};
const b='body',both=fn=>[1,-1].flatMap(fn);
const trunk=[{bone:b,f:egg([0,.86,-.06],[.31,.35,.62])},{bone:b,f:egg([0,.95,-.56],[.255,.27,.27]),k:.14},{bone:b,f:limb([0,1.13,.42],[0,1.12,-.62],.12,.13),k:.12},{bone:b,f:egg([0,.86,.44],[.235,.36,.27]),k:.14},{bone:b,f:limb([0,1.0,.55],[0,.6,1.02],.2,.125),k:.14},{bone:b,f:limb([0,.68,.52],[0,.52,.86],.085,.06),k:.1},
  ...both(s=>[{bone:b,f:egg([s*.17,.86,-.58],[.115,.27,.19]),k:.09},{bone:b,f:egg([s*.18,.8,.42],[.085,.24,.15]),k:.08},{bone:b,f:egg([s*.2,1.1,-.5],[.06,.05,.07]),k:.07}]),{bone:b,f:egg([0,.56,-.42],[.115,.1,.13]),k:.05},{bone:b,f:limb([0,1.16,-.8],[0,.95,-.9],.035,.022),k:.05},{bone:b,f:limb([0,.95,-.9],[.015,.5,-.9],.02,.015),k:.02},{bone:b,f:egg([.015,.4,-.9],[.032,.11,.032]),k:.03}];
const legs=both(s=>[{bone:b,f:limb([s*.17,.66,.42],[s*.15,.38,.45],.075,.052)},{bone:b,f:limb([s*.15,.38,.45],[s*.15,.09,.43],.038,.034),k:.03},{bone:b,f:limb([s*.15,.08,.44],[s*.15,.035,.465],.046,.052),k:.02},{bone:b,f:limb([s*.17,.7,-.6],[s*.16,.46,-.75],.095,.05)},{bone:b,f:limb([s*.16,.46,-.75],[s*.155,.09,-.7],.042,.036),k:.03},{bone:b,f:limb([s*.155,.08,-.69],[s*.155,.035,-.665],.046,.052),k:.02}]);
const head=[{bone:b,f:limb([0,.6,1.02],[0,.42,1.16],.125,.115)},{bone:b,f:limb([0,.42,1.16],[0,.16,1.29],.1,.07),k:.05},{bone:b,f:squash(egg([0,.115,1.31],[.082,.062,.06]),[0,.115,1.31],[1,0,0],1),k:.03},...both(s=>[{bone:b,f:egg([s*.088,.45,1.17],[.026,.03,.03]),k:.025},{bone:b,f:squash(limb([s*.1,.6,1.04],[s*.27,.57,1.0],.045,.022),[s*.18,.585,1.02],[0,1,.4],.4),k:.02},{bone:b,f:limb([s*.07,.66,1.08],[s*.17,.7,1.13],.026,.018),k:.015},{bone:b,f:limb([s*.17,.7,1.13],[s*.2,.76,1.17],.017,.006),k:.01}])];
const hide=p=>.01*(noise(p[0]*9,p[1]*9,p[2]*9)-.5);
function paint(p,n,name){const w=noise(p[0]*26,p[1]*26,p[2]*26),RED=[.25,.105,.055],WHITE=[.56,.5,.42],patch=smooth(.5,.56,noise(p[0]*2.6+4,p[1]*2.4,p[2]*2.1+1)+.32*smooth(.72,.4,p[1])-.06);let c=RED.map((v,i)=>mix(v,WHITE[i],patch)*(.82+.32*w)*(.72+.4*smooth(.3,1.1,p[1])));
  if(name==='legs')c=p[1]<.06?[.04,.034,.03]:WHITE.map((v,i)=>mix(v,RED[i],smooth(.45,.6,p[1]))*(.72+.4*w));
  if(name==='head'){const x=Math.abs(p[0]),e=Math.hypot(x-.112,p[1]-.45,p[2]-1.175),blaze=smooth(.06,.035,x)*smooth(.62,.5,p[1]);c=RED.map((v,i)=>mix(v,WHITE[i],blaze)*(.8+.35*w));if(p[1]<.17)c=[.34,.23,.19].map(v=>v*(.8+.3*w));if(e<.02||p[2]>1.345&&Math.abs(x-.035)<.013&&p[1]>.1)c=[.02,.016,.014];if(p[1]>.67&&x>.09)c=[.45,.4,.3]}
  if(name==='trunk'&&p[2]<-.85&&p[1]<.5)c=[.5,.44,.36].map(v=>v*(.7+.4*w));
  return {color:c.map(v=>Math.sqrt(Math.max(0,v))),fur:0,kind:1,comb:[0,1,0]}}
export default function make(q=1){q*=1.75;
  const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms});add('trunk',skinOf(trunk,[],hide),[-.4,.24,-1.02],[.4,1.36,1.2],.058,trunk);for(const s of [1,-1]){const l=legs.slice(s>0?0:6,s>0?6:12);for(const [a,z] of [[.3,.6],[-.92,-.46]])add('legs',p=>Math.max(skinOf(l)(p),.001-p[1]),[s>0?.02:-.32,-.03,a],[s>0?.32:-.02,.76,z],.034,l)}add('head',skinOf(head),[-.33,.02,.86],[.33,.82,1.42],.032,head);
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.05,box:[[-.42,-.1,-1.05],[.42,1.4,1.45]]}}
