// Clio, after the photographs of her in assets/pictures: sixteen, black with brown lights in it, thick-coated, broad in the
// head, a ragged white bib, white toes in front and longer socks behind. She faces +x, y up, standing, about 1.4 units
// from chest to rump (game.js draws her at 0.78).
import {limb,egg,squash,turned,skinOf,mesh,trim,noise,mix,smooth,hill,V} from './sculpt.mjs';
export const JOINTS={root:[-.42,.72,0],loin:[-.18,.78,0],chest:[.2,.78,0],neck:[.46,.84,0],head:[.62,1.0,0],
  armL:[.38,.66,-.115],foreL:[.3,.42,-.125],pawL:[.36,.12,-.12],armR:[.38,.66,.115],foreR:[.3,.42,.125],pawR:[.36,.12,.12],
  thighL:[-.4,.68,-.12],shinL:[-.24,.42,-.155],hockL:[-.52,.24,-.13],toeL:[-.47,.07,-.13],thighR:[-.4,.68,.12],shinR:[-.24,.42,.155],hockR:[-.52,.24,.13],toeR:[-.47,.07,.13],
  t1:[-.6,.78,0],t2:[-.76,.8,0],t3:[-.92,.83,0],t4:[-1.08,.87,0],t5:[-1.24,.92,0],t6:[-1.38,.98,0]};
export const PARENT={root:null,loin:'root',chest:'loin',neck:'chest',head:'neck',armL:'chest',foreL:'armL',pawL:'foreL',armR:'chest',foreR:'armR',pawR:'foreR',thighL:'root',shinL:'thighL',hockL:'shinL',toeL:'hockL',thighR:'root',shinR:'thighR',hockR:'shinR',toeR:'hockR',t1:'root',t2:'t1',t3:'t2',t4:'t3',t5:'t4',t6:'t5'};
const J=JOINTS,H=[.72,1.1,0];
const both=fn=>[-1,1].flatMap(s=>fn(s,s<0?'L':'R'));
const trunk=[
  {bone:'root',f:egg([-.44,.68,0],[.225,.205,.18])},{bone:'loin',f:egg([-.16,.68,0],[.3,.2,.185]),k:.18},{bone:'chest',f:egg([.2,.69,0],[.28,.215,.175]),k:.18},
  {bone:'chest',f:egg([.36,.74,0],[.15,.19,.145]),k:.16,soft:.08},{bone:'neck',f:limb([.4,.82,0],[.6,.98,0],.165,.135),k:.16,soft:.09},{bone:'head',f:egg([.66,1.08,0],[.13,.13,.14]),k:.06},
  ...['t1','t2','t3','t4','t5','t6'].map((b,i,a)=>({bone:b,f:limb(J[b],a[i+1]?J[a[i+1]]:[-1.5,1.05,0],[.062,.056,.058,.06,.058,.05][i],[.056,.058,.06,.058,.05,.026][i]),k:i?.03:.12})),
  ...both((s,b)=>[{bone:'arm'+b,f:limb([.36,.68,s*.095],[.3,.42,s*.122],.115,.07),k:.09},{bone:'fore'+b,f:limb([.3,.42,s*.122],[.36,.13,s*.12],.066,.047),k:.05},{bone:'paw'+b,f:limb([.36,.13,s*.12],[.38,.06,s*.12],.047,.045),k:.04},
    {bone:'thigh'+b,f:limb([-.42,.64,s*.1],[-.27,.44,s*.142],.165,.1),k:.09},{bone:'shin'+b,f:limb([-.27,.42,s*.145],[-.5,.25,s*.13],.088,.047),k:.06},{bone:'hock'+b,f:limb([-.52,.24,s*.13],[-.48,.07,s*.13],.044,.045),k:.03}])];
const paws=both((s,b)=>[['paw',.36,.12,.5],['toe',-.48,.13,-.34]].map(([k,x,z,tx])=>({name:'paw',s,x,z,forms:[{bone:(k==='paw'?'paw':'hock')+b,f:limb([x,.16,s*z],[x+.02,.06,s*z],.046,.046)},{bone:k+b,f:egg([x+.065,.043,s*z],[.088,.043,.058]),k:.03},
  ...[-1.5,-.5,.5,1.5].map(i=>({bone:k+b,f:egg([x+.138-.012*i*i*.6,.034,s*z+i*.0265],[.034,.031,.0175]),k:.008}))]})));
const ear=s=>{const a=[.7,1.185,s*.096],t=[.69,1.338,s*.168],n=[.78,.12,s*.6];return {solid:squash(limb(a,t,.092,.02),V.mul(V.add(a,t),.5),n,.3),hollow:squash(limb(V.add(a,[.034,.03,s*.022]),V.add(t,[.03,-.024,s*.01]),.066,.008),V.add(V.mul(V.add(a,t),.5),[.032,0,s*.022]),n,.4)}};
export const EYE=s=>[.853,1.117,s*.073];
const headForms=[{bone:'neck',f:limb([.5,.88,0],[.62,1.0,0],.14,.12)},{bone:'head',f:egg([.7,1.1,0],[.155,.145,.158]),k:.08},{bone:'head',f:egg([.77,1.075,0],[.13,.105,.145]),k:.06},
  ...both(s=>[{bone:'head',f:egg([.76,1.035,s*.082],[.09,.068,.062]),k:.05},{bone:'head',f:egg([.892,1.032,s*.032],[.047,.036,.036]),k:.03},{bone:'head',f:limb([.8,1.165,s*.045],[.845,1.15,s*.09],.026,.018),k:.03},{bone:'head',f:ear(s).solid,k:.03}]),
  {bone:'head',f:limb([.82,1.13,0],[.915,1.063,0],.046,.027),k:.04},{bone:'head',f:egg([.93,1.052,0],[.016,.0135,.02]),k:.012},{bone:'head',f:egg([.88,.997,0],[.036,.022,.032]),k:.02}];
const headCuts=[...both(s=>[{f:ear(s).hollow,k:.012},{f:egg([.868,1.117,s*.077],[.038,.0315,.034]),k:.012}]),{f:limb([.94,1.035,0],[.925,1.012,0],.004,.004),k:.008},...both(s=>[{f:limb([.93,1.011,0],[.882,1.007,s*.05],.0035,.003),k:.008},{f:egg([.945,1.05,s*.012],[.006,.004,.005]),k:.004}])];
const wet=p=>noise(p[0]*9,p[1]*9,p[2]*9)*.6+noise(p[0]*22+5,p[1]*22,p[2]*22)*.4;
const BLACK=[.034,.03,.03],BROWN=[.085,.052,.038],WHITE=[.9,.87,.82],PINK=[.24,.15,.14],NOSE=[.02,.014,.013];
function paint(p,n,name){const [x,y,z]=p,w=wet(p),az=Math.abs(z);let col=BLACK.map((c,i)=>mix(c,BROWN[i],smooth(.45,.8,w)*(.35+.65*smooth(.8,.35,y)))),fur=.62,white=0;
  let comb=[-1,-.35,0];// the coat lies back and down
  if(name==='trunk'||name==='head'&&x<.72&&y<1.02){// the bib: broad under the chin, ragged below
    const front=smooth(.05,.4,n[0]*.9+(n[1]<0?-n[1]*.6:0)+.1),edge=.085*(noise(z*34,y*13,3)-.5)+.03*(noise(z*80,y*30,9)-.5);white=front*smooth(.0,.03,.118+edge*1.3-az-.16*Math.max(0,.74-y))*smooth(.0,.04,y-.52+edge*1.6)*smooth(.0,.03,1.0-y)*(x>.36?1:0);
    fur=.62+.3*white;
    if(x<-1.4)comb=[-1,.4,0];if(y<.55&&x<.3&&x>-.3)fur=.8;// thicker underneath
    if(x<-.5&&y>.6)fur=.85;}
  const leg=y<.45&&x>-.62;if(leg&&(name==='trunk'||name==='paw')){comb=[-.3,-1,0];const back=x<-.05,top=(back?.27:.115)+.05*(noise(x*30,z*30,y*10)-.5);if(x>-.62&&(x>.2||x<-.38)){white=Math.max(white,smooth(top+.012,top-.012,y));fur=mix(.2,.62,smooth(.15,.45,y))}}
  if(name==='paw'){if(x<0)white=1;fur=.13*smooth(-.75,-.2,n[1])}
  if(name==='head'){const f=smooth(.7,.86,x);fur=mix(.52,.17,f);if(y<1.03&&x<.74)fur=.8;if(az>.13&&x>.68&&x<.82&&y<1.1)fur=.45;// cheek ruff
    comb=[-1,y>1.1?.15:-.45,z*3.2];const chin=smooth(.027,.014,Math.hypot((x-.885)*.7,y-.992,z*.75));const lip=smooth(.02,.012,Math.hypot(x-.925,(y-1.022)*1.1,z-.012));white=Math.max(x>.74?0:white,chin,lip*.25);
    for(const s of [-1,1]){const h=ear(s).hollow(p);if(y>1.19){fur=.09;if(h<.011&&n[0]>-.2){col=PINK.map(c=>c*.8);fur=.02;if(Math.abs(z)<.115&&y<1.27){fur=.35;col=[.17,.145,.13];comb=[.2,1,s]}}}
      if(x>.7&&y<1.2)col=col.map(c=>c*mix(1,.62,smooth(.7,.82,x)));const e=Math.hypot(x-.862,y-1.117,z-s*.074);if(e<.05){fur=Math.min(fur,.12*smooth(.034,.05,e));if(e<.037)col=[.03,.026,.024]}}
    if(Math.hypot(x-.94,(y-1.053)*1.25,z*.85)<.0215){fur=0;white=0;col=NOSE}
    if(y<1.05&&y>1.0&&x>.88&&az>.004)fur=Math.min(fur,.09)}
  return {color:col.map((c,i)=>Math.sqrt(mix(c,WHITE[i],white))),fur,kind:white>.5?1:0,comb}}
export default function make(q=1){const body=skinOf(trunk),head=skinOf(headForms,headCuts);const parts=[];
  const b=mesh(body,[-1.6,.1,-.36],[.86,1.24,.36],.0285*q);parts.push({...trim(b,p=>!(p[1]<.115)&&!(p[0]>.7&&p[1]>.98)),name:'trunk',forms:trunk});
  parts.push({...trim(mesh(head,[.46,.72,-.24],[.98,1.46,.24],.0128*q),p=>p[0]+p[1]>1.52),name:'head',forms:headForms});
  for(const w of paws.flat())parts.push({...trim(mesh(skinOf(w.forms),[w.x-.08,-.02,w.s*w.z-.08],[w.x+.2,.24,w.s*w.z+.08],.0118*q),p=>p[1]<.17),name:'paw',forms:w.forms});
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.034,box:[[-1.7,-.1,-.5],[1.1,1.6,.5]]}}
