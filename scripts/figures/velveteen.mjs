// The Velveteen Rabbit, on the little table in the Evening Room (late-rooms.js), as Margery Williams has him: fat and bunchy, his coat
// spotted brown and white, thread whiskers, ears lined with pink sateen, boot-button eyes; and no hind legs, for the back of him is made
// all in one piece, like a pincushion. Faces +z, in metres, sitting. residents.js wears him out as he is loved. Kinds: 0 the
// velveteen's brown, 1 its white, 2 thread, 3 the sateen.
import {limb,egg,squash,skinOf,mesh,noise,mix,smooth,hill,V} from './sculpt.mjs';
export const JOINTS={body:[0,.08,0],head:[0,.185,.01],earL:[.024,.285,.0],earR:[-.024,.285,.0],tipL:[.036,.35,-.008],tipR:[-.036,.35,-.008]},PARENT={body:null,head:'body',earL:'head',earR:'head',tipL:'earL',tipR:'earR'};
export const EYE=s=>[s*.043,.247,.062];
const both=fn=>[1,-1].flatMap(s=>fn(s,s>0?'L':'R')),B=(bone,f,k)=>({bone,f,k});
const forms=[B('body',egg([0,.075,-.012],[.093,.079,.098])),B('body',egg([0,.125,0],[.07,.075,.068]),.05),
  ...both(s=>[B('body',limb([s*.052,.138,.04],[s*.052,.06,.088],.0235,.022),.014),B('body',egg([s*.052,.026,.098],[.024,.025,.03]),.022)]),B('body',egg([0,.066,-.108],[.028,.028,.025]),.008),
  B('head',egg([0,.236,.012],[.06,.056,.063]),.022),B('head',egg([0,.2195,.062],[.034,.0275,.03]),.024),...both(s=>[B('head',egg([s*.031,.221,.035],[.027,.027,.031]),.02)])];
// Seams, where the pieces were sewn together: down the middle of him before and behind, round the neck, and round each paw.
const seam=p=>{const x=Math.abs(p[0]),y=p[1],z=p[2];let d=y<.185?x:y>.262||z<.0?x:1;d=Math.min(d,Math.abs(y-.184-.12*z)+(z>.09?1:0));return Math.min(d,z>.07&&y<.1&&x>.024?Math.abs(y-.05):1)};
const puck=p=>{const x=Math.abs(p[0]);return .0014*Math.sin((p[1]+p[2])*330)*hill(seam(p),.012)*(x<.1?1:0)};
const ear=(s,b)=>{const root=[s*.022,.272,.004],mid=[s*.036,.35,-.008],tip=[s*.045,.43,-.022],face=V.norm([s*.28,.12,1]),c=V.mul(V.add(root,tip),.5);return {face,forms:[B('ear'+b,squash(limb(root,mid,.0165,.0255),c,face,.34)),B('tip'+b,squash(limb(mid,tip,.0255,.012),c,face,.34),.02)]}};
const BROWN=[.23,.12,.055],WHITE=[.68,.62,.5],PINK=[.56,.31,.27],THREAD=[.07,.035,.025];
const SPOTS=[[.05,.27,-.02,.052],[-.045,.225,.045,.034],[-.075,.1,-.05,.062],[.08,.11,.0,.05],[.02,.09,-.1,.055],[-.03,.165,-.05,.045],[.052,.05,.1,.03],[-.05,.13,.05,.03]];
function paint(p,n,name){const [x,y,z]=p,ax=Math.abs(x),w=noise(x*45,y*45,z*45),m=(a,c,t)=>a.map((q,i)=>mix(q,c[i],t));let d=1;for(const [a,b,c,r] of SPOTS)d=Math.min(d,V.len(V.sub(p,[a,b,c]))-r);const brown=smooth(.004,-.004,d+.018*(w-.5));
  let col=m(WHITE,BROWN,brown),kind=brown>.5?0:1,fur=.8,comb=[0,-1,-.2];
  if(name==='ear'){const inside=V.dot(n,ear(Math.sign(x),'').face)>.45&&y>.288;if(inside)return {color:PINK.map(c=>Math.sqrt(c*(.85+.25*noise(x*20,y*60,z*20)))),fur:0,kind:3,comb:[0,1,0]};col=m(BROWN,WHITE,x>0?0:.0);kind=0}
  else{col=m(col,THREAD,.55*smooth(.0032,.0012,seam(p)));if(seam(p)<.004)fur=.15;
    const nose=Math.hypot(ax,(y-.2275)*1.25);if(z>.082&&nose<.0085){col=THREAD.map((c,i)=>c*[3.2,2.2,2.4][i]);fur=0;kind=2}
    else if(z>.078&&(ax<.0014&&y<.221&&y>.209||Math.abs(y-(.205+ax*.35))<.0016&&ax<.016)){col=THREAD;fur=0;kind=2}
    // three stitches to a paw, for toes
    else if(z>.11&&y<.036&&[-.009,0,.009].some(o=>Math.abs(ax-.052-o)<.0013)){col=THREAD;fur=0;kind=2}}
  return {color:col.map(c=>Math.sqrt(c*(.86+.26*w))),fur,kind,comb:V.norm(comb)}}
export default function make(q=1){const parts=[],add=(name,f,lo,hi,h,forms)=>parts.push({...mesh(f,lo,hi,h*q),name,forms});
  add('skin',p=>Math.max(skinOf(forms,[],p=>puck(p)-.0032*hill(seam(p),.0028)+.0016*(noise(p[0]*28,p[1]*28,p[2]*28)-.5))(p),.001-p[1]),[-.12,-.01,-.15],[.12,.31,.15],.0052,forms);
  for(const [s,b] of [[1,'L'],[-1,'R']]){const e=ear(s,b);add('ear',skinOf(e.forms),[Math.min(0,s*.08),.24,-.06],[Math.max(0,s*.08),.46,.04],.0052,e.forms)}
  return {parts,joints:JOINTS,parent:PARENT,paint,soft:.018,box:[[-.2,-.05,-.2],[.2,.5,.2]]}}
