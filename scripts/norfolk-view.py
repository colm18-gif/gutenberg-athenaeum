#!/usr/bin/env python3
"""Paints the view all round the house on Norfolk Island (assets/pictures/norfolk-view.jpg) for norfolk-island.js, and the bay again with
the tide in (norfolk-tide.jpg). Run by hand:
  python3 -I scripts/norfolk-view.py [width, 6144] [where to put them]
As scripts/tristan-view.py: Kingston is a height map, seen from the front wall of a house in Quality Row and washed in like a watercolour,
after the pictures in the room (Kingston in 1848, Government House, the photographs of 1898). The green falls away south to Slaughter
Bay; the roofless gaol is by the shore, the barracks and the commissariat west of it, Government House on its rise to the east and the pines
of Point Hunter beyond; Nepean Island lies low off the reef and Phillip Island, bare and red, behind it. Distances are drawn in, so that the
reef can be seen. The big picture is at low water; the second is the piece of it from `TA` to `TB` (degrees from north, by the east) and
`TT` to `TF` (rows, of 768) at high water, and norfolk-island.js (`TIDE_AT`) lays it over the first. The picture runs north, east, south,
west; its top is .6 up and its foot .4 down for every metre out. `near` is the ground about the house: norfolk-island.js (`bankY`) has it too."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);DEST='assets/pictures' if len(sys.argv)<3 else sys.argv[2];K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0
TA,TB,TT,TF=112,262,462,630
EYE=1.72;SEA=-22.;P=np.random.default_rng(56).random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SUN=math.radians(279)
def near(x,y):  # x east, y north, in metres from the middle of the house's front wall
    return -.38-.05*np.maximum(-y-4,0)-.2*np.maximum(-y-12,0)+.05*np.maximum(y-4,0)
def shore(x):  # how far south the shore is
    return 134+16*np.sin(x/85.+.6)+7*np.sin(x/31.)+150*smooth(150,330,x)*smooth(620,430,x)-40*smooth(-130,-230,x)+70*smooth(-250,-330,x)
def coast(x,y):  # how far inside the shore
    s=y+shore(x)+5*vn(x/22,y/22);return np.where(x<-300,np.minimum(s,(x+560)*.9+60*fbm(y/90,2+0*y,3)),np.where(x>500,np.minimum(s,(760-x)*.8+30*fbm(y/90,5+0*y,3)),s))
def nepean(x,y):
    q=np.hypot((x-130)/128,(y+760)/58);w=1+.12*fbm(x/50,y/50,3);return 25*np.maximum(1-(q*w)**5,0)**.6*(.8+.25*np.clip((x-20)/200,0,1)+.2*fbm(x/40,3+0*y,3))
def phillip(x,y):
    q=np.hypot((x+250)/830,(y+4900)/520);w=1+.3*fbm(x/420,y/420,4);p=np.maximum(1-q*w,0);return 420*p**.8*(.72+.5*np.exp(-((x+20)/330)**2)-.14*np.abs(vn(x/130,y/260))+.12*fbm(x/200,y/200,4))
def land(x,y):
    r=np.hypot(x,y);s=coast(x,y)
    h=SEA+1.1+.5*fbm(x/30,y/30,3)+20.4*np.clip((s-5+9*fbm(x/70,y/70,3))/130,0,1)**1.15  # the green, falling to the shore
    up=np.maximum(y-20-60*smooth(0,-260,x)*0,0);spur=np.abs(vn(x/105+.4,y/420))**.8
    hill=(74+22*fbm(x/260,4+0*x,3))*smooth(18,250,up+52*fbm(x/120,y/150,3)+34*spur)*(.62+.38*spur)
    flag=52*np.exp(-((x+392)/105)**2-((y+62)/120)**2)+10*np.exp(-((x-172)/60)**2-((y+58)/42)**2)  # Flagstaff Hill in the west, and Government House's rise
    head=np.where(x>300,9*smooth(330,430,x)*smooth(0,40,s),0)
    h=h+hill+flag+head+(1.6*fbm(x/40,y/40,4)+.3*fbm(x/8,y/8,3))*smooth(20,60,r)
    c=smooth(22,64,r);h=near(x,y)*(1-c)+h*c
    isle=np.maximum(nepean(x,y),phillip(x,y));w=SEA+(h-SEA)*np.clip(s/9,0,1)**.5
    return np.where(s>0,w,np.where(isle>.05,SEA+isle,SEA+np.maximum(s,-40)*.1))
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(3.4,900,560),np.geomspace(905,6000,300),np.geomspace(6100,60000,30)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca) if r<6050 else SEA+0*sa,SEA)-EYE)/r
for i,r in enumerate(R[:220]):tan[i]=np.where((np.abs(r*sa)<4.7)&(r*ca>-3.5)&(r*ca<5.4),-9,tan[i])  # the house itself is built, not painted
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX;hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),3.4),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-SUN)))[None,:]
# --- the sky of an autumn evening: a bank of cloud far out over the sea, high streaks, the sun going down behind Flagstaff Hill ---
v=np.maximum(slope,0)[:,None];warm=np.exp(-(off/1.2)**2)
low=np.array([178,172,168.])+(np.array([232,186,134.])-np.array([178,172,168.]))*warm[...,None];mid,high=np.array([156,164,174.]),np.array([92,114,142.])
sky=low+(mid-low)*smooth(-.02,.2,v)[...,None];sky=sky+(high-sky)*smooth(.12,.56,v)[...,None];sunny=np.exp(-(off/.9)**2-(v/.4)**2)[...,None]
heap=fbm(np.sin(az)[None,:]*7+3,np.cos(az)[None,:]*7+v*9,5)+.4*fbm(np.sin(az)[None,:]*24,np.cos(az)[None,:]*24+v*34,4);bank=smooth(.02,.16,heap*.75+.24-np.abs(v-.055)*3.1)*smooth(.004,.02,v)
lit_=smooth(-.2,.45,heap+(v-.06)*6);cloud=np.array([140,140,154.])+(np.array([232,212,192.])-np.array([140,140,154.]))*lit_[...,None];cloud=cloud+(np.array([250,204,150.])-cloud)*(sunny*.45);sky=sky+(cloud-sky)*(bank*.8)[...,None]
st=fbm(np.sin(az)[None,:]*2.2+5,np.cos(az)[None,:]*2.2+v*17+20,5)+.3*fbm(np.sin(az)[None,:]*8,np.cos(az)[None,:]*8+v*50,4);streak=smooth(.04,.34,st)*smooth(.13,.22,v)*smooth(.56,.36,v);sky=sky+(np.array([206,200,196.])+(np.array([246,204,158.])-np.array([206,200,196.]))*sunny-sky)*(streak*.6)[...,None]
d=np.hypot(off,(v-.215)*1.05);sky=sky+(np.array([252,218,156.])-sky)*(.8*np.exp(-(d/.13)**2)+.36*np.exp(-(d/.5)**2))[...,None];disc=smooth(.0245,.0215,d);sky=sky+(np.array([255,242,208.])-sky)*disc[...,None]
TOP=np.array([88,108,136.]);sky=sky+(TOP-sky)*smooth(.4,.59,v)[...,None]
# --- the land ---
e=np.maximum(r*.0028,.2);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([math.sin(SUN)*.88,math.cos(SUN)*.88,.46]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n;s=coast(x,y)
g1=fbm(x/60,y/60,4);g2=fbm(x/8,y/8,3);g3=vn(x/(r*.012+.05),y/(r*.012+.05));g4=vn(x/(r*.004+.02),y/(r*.004+.02))
grass,dry,fern,rock,pale,sand=[np.array(c,float) for c in ([96,116,60],[136,134,78],[66,82,46],[78,70,60],[150,136,108],[196,178,142])]
col=grass+(dry-grass)*smooth(-.1,.45,g1+.5*g2+.2*smooth(10,120,y))[...,None];col=col+(fern-col)*(smooth(.1,.5,fbm(x/75+9,y/75,4)+.35*smooth(.02,.12,steep))*smooth(30,120,y)*.8)[...,None]
cliff=smooth(.22,.42,steep+.1*g2)*smooth(90,20,s);col=col+((rock+(pale-rock)*smooth(-.2,.4,fbm(x/60,h0/7,3))[...,None])-col)*(cliff*.9)[...,None]
beach=smooth(17,9,s+4*g2);col=col+(sand-col)*(beach*(1-cliff))[...,None]
isle=(s<=0)&(h0>SEA+.3);red=np.array([150,92,66.])+(np.array([176,128,90.])-np.array([150,92,66.]))*smooth(-.3,.3,fbm(x/190,h0/50,4))[...,None];red=red+(np.array([104,104,66.])-red)*(smooth(.05,.4,fbm(x/260+4,h0/70,4))*.75)[...,None]
lime=np.array([158,146,118.])+(np.array([108,114,66.])-np.array([158,146,118.]))*smooth(SEA+13,SEA+19,h0+3*g2)[...,None];lime=lime*(.86+.2*vn(x/9,h0/2.2))[...,None];col=np.where((isle&(y<-2500))[...,None],red,np.where(isle[...,None],lime,col))
WAY=[(-420,-44),(-300,-40),(-180,-30),(-90,-19),(-30,-15.5),(0,-15),(34,-16),(90,-22),(170,-30),(260,-70),(330,-150)];dist=np.full(r.shape,1e9)
for (ax,ay),(bx,by) in list(zip(WAY,WAY[1:]))+[((-86,-19),(-104,-112)),((-104,-112),(-200,-104)),((-200,-104),(-290,-120)),((90,-22),(150,60)),((150,60),(130,170))]:
    L=(bx-ax)**2+(by-ay)**2;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L,0,1);dist=np.minimum(dist,np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay)))
col=col+(np.array([160,136,98.])-col)*(smooth(2.1+r*.003,.8,dist+.5*g2)*.85)[...,None]
creek=np.abs(y+74+9*np.sin(x/33.)+4*np.sin(x/12.));col=col+(np.array([132,138,136.])-col)*(smooth(1.6+r*.004,.6,creek)*(s>6)*(x>-190)*(x<120)*.8)[...,None]
turf=smooth(34,18,r);blade=vn(az[None,:]*W/2.6,r*3.1);col=col+(np.array([92,108,56.])*(1+.2*blade+.25*g2)[...,None]-col)*(turf*.85)[...,None]
tone=(.42+1.1*lit)*(1+.18*g3*smooth(1500,60,r))*(1+.12*g4*smooth(500,8,r));col=col*tone[...,None]*(np.array([1.1,.99,.84])+(np.array([.82,.93,1.1])-np.array([1.1,.99,.84]))*smooth(.55,.12,lit)[...,None])
# --- the sea, inside the reef and outside it, at low water and at high ---
sea=(s<=0)&(h0<=SEA+.3);out=-s;ends=smooth(-330,-250,x)*smooth(470,360,x);q=out+7*fbm(x/26,y/26,4)+9*np.sin(x/47.);shelf=smooth(34,42,q)*smooth(97,88,q)*ends;blk=fbm(x/9,y/5,4)+.5*vn(x/2.6,y/1.6)
sl=np.maximum(-slope,1e-4)[:,None];wide=np.array([40,74,94.]);far=np.array([128,146,158.])+(np.array([206,172,132.])-np.array([128,146,158.]))*warm[...,None]
swell=vn(x/(18+r*.035),y/(7+r*.012));chop=vn(x/(3.5+r*.011)+7,y/(1.6+r*.004));glass=np.clip(np.exp(-sl/.05)*.9+.16*swell*np.exp(-r/2500)+.1*chop*np.exp(-r/1500),0,1);deep=wide+(far-wide)*glass[...,None]
road=np.exp(-(off/(.05+.55*sl))**2)*smooth(-.35,.5,swell*.5+chop*.8)
def water(tide):
    c=deep.copy();lag=smooth(100,60,q)*ends;shal=np.array([96,146,140.])+(np.array([150,170,146.])-np.array([96,146,140.]))*smooth(22,4,out)[...,None];shal=shal*(1+.07*chop+.05*swell)[...,None]
    c=c+(shal-c)*(lag*(.86-.24*tide))[...,None]
    dry_=smooth(-.34,-.12,blk+.3*np.sin(q/9))*shelf*(1-tide);stone=np.array([92,80,60.])+(np.array([146,130,96.])-np.array([92,80,60.]))*smooth(-.1,.5,blk)[...,None];stone=stone+(np.array([86,96,58.])-stone)*(smooth(.0,.5,fbm(x/19,y/19,3))*.6)[...,None];stone=stone*(1+.16*g3)[...,None];c=c+(stone-c)*dry_[...,None]
    if tide:c=c+(np.array([78,122,122.])-c)*(shelf*.4)[...,None]
    white=lambda a,c_:c_+(np.array([232,226,212.])-c_)*np.clip(a,0,1)[...,None]
    for o,wd,a in ((98,6,.95),(108,5,.7),(122,6,.5),(146,7,.3)) if not tide else ((92,9,.95),(74,9,.72),(52,8,.5),(110,7,.7),(132,8,.42),(160,8,.26)):
        k=q+5*vn(x/11+o,y/11)-o;c=white(np.exp(-(k/wd)**2)*a*smooth(-.5,.4,vn(x/5+o,y/4)+.7*vn(x/23,y/23+o))*(.35+.65*ends),c)
    k=out+2.4*vn(x/12,y/12);c=white(np.exp(-((k-2)/2.4)**2)*(.85 if tide else .5)*smooth(-.6,.3,vn(x/6,y/6)),c)
    ie=np.minimum(nepean(x*1.0,y)+0,1);c=white(smooth(1.35,1.0,np.hypot((x-130)/128,(y+760)/58)+.12*vn(x/14,y/14))*(ie<=.05)*.7,c)
    return c+(np.array([252,216,158.])-c)*(road*.7)[...,None]
hz=(1-np.exp(-(r/9500)**1.05))*np.where(sea,.12,1.0);air=np.array([158,166,180.])+(np.array([224,186,146.])-np.array([158,166,180.]))*warm[...,None]
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_&~sea,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);edge=(1-.34*np.clip(edge*2,0,1)*(1-hz))[...,None]
def washed(tide):
    c=np.where(sea[...,None],water(tide),col);c=(c+(air-c)*np.clip(hz,0,1)[...,None])*edge;return np.where(land_[...,None],c,sky)
# --- pines, houses, the gaol and the cattle, painted over at twice the size, from the furthest in ---
Z=2;D=None;MID=[None]  # a thing over the picture's edge keeps to one side of it
def at(X,Y,h=None):
    b=math.atan2(X,Y)%(2*math.pi);d=math.hypot(X,Y);h=float(land(np.array([X]),np.array([Y]))[0]) if h is None else h;c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    bx=b if MID[0] is None else MID[0]+math.remainder(b-MID[0],2*math.pi)
    return (bx/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t,d,b)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/9500)**1.05));return tuple(int(min(255,max(0,c[i]*s*(1-q)+(162,166,174)[i]*q))) for i in range(3))
SIDE=lambda b:1 if math.sin(SUN-b)>0 else -1  # which side of a thing the light is on
def pine(X,Y,ht,seed):  # a Norfolk pine: a mast, and tiers of boughs that turn up at their ends
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.8:return
    q=random.Random(seed);l=SIDE(b);tiers=max(6,min(26,int(ht*m/9)));w=ht*q.uniform(.17,.23)
    D.line([(x,y),(x,y-ht*m)],fill=haz((66,60,50),d)+(255,),width=max(1,int(.022*ht*m)))
    for k in range(tiers):
        t=(k+.3)/tiers;yy=y-(.12+.87*t)*ht*m;L=w*(1-t)**.72*m+.02*ht*m
        for j in range(3 if ht*m<70 else 7):
            a=q.uniform(-1,1) if j>1 else (-1,1)[j];X_=x+a*L*q.uniform(.86,1.08);up=ht*m*.025*abs(a);wd=max(1,int(ht*m/tiers*.38));g=q.uniform(.75,1.15)*(1.35 if a*l>.2 else .8);c=haz((52,70,46),d,g)+(245,)
            D.line([(x,yy),(x+(X_-x)*.55,yy+up*.7),(X_,yy-up*.5)],fill=c,width=wd,joint='curve')
            if m*ht>150:
                for u in range(9):f_=.25+.75*u/8;px,py=x+(X_-x)*f_,yy+up*(.7 if f_<.7 else -.2);D.line([(px,py),(px+q.uniform(-.2,.3)*wd*2*(1 if a>0 else -1),py-wd*q.uniform(.7,1.5))],fill=haz((60,80,50),d,g*q.uniform(.8,1.3))+(230,),width=max(1,wd//4))
def box3(X,Y,w,dp,turn):
    ca_,sa_=math.cos(turn),math.sin(turn);h=at(X,Y)[3];MID[0]=at(X,Y)[6];return lambda a,c,z:at(X+a*ca_-c*sa_,Y+a*sa_+c*ca_,h+z)[:2]
def sides(X,Y,w,dp,turn):
    ca_,sa_=math.cos(turn),math.sin(turn);A=[(-w/2,-dp/2),(w/2,-dp/2),(w/2,dp/2),(-w/2,dp/2)]
    for i in range(4):
        (a,c),(a2,c2)=A[i],A[(i+1)%4];nx,ny=c2-c,a-a2;nX,nY=nx*ca_-ny*sa_,nx*sa_+ny*ca_;mX,mY=X+(a+a2)/2*ca_-(c+c2)/2*sa_,Y+(a+a2)/2*sa_+(c+c2)/2*ca_
        yield a,c,a2,c2,nX*mX+nY*mY<0,max(.56,min(1.14,.7+.5*(nX*math.sin(SUN)+nY*math.cos(SUN))/math.hypot(nX,nY)))
def house(X,Y,w,dp,ht,roof,wall,turn=0,floors=1,verandah=False):  # hipped, of stone, with sashes
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.8:return
    P3=box3(X,Y,w,dp,turn)
    for a,c,a2,c2,seen,l in sides(X,Y,w,dp,turn):
        if not seen:continue
        D.polygon([P3(a,c,-1),P3(a2,c2,-1),P3(a2,c2,ht),P3(a,c,ht)],fill=haz(wall,d,l)+(255,));n_=math.hypot(a2-a,c2-c);k=max(1,int(n_/2.7));F=ht/floors;mk=lambda u,z:P3(a+(a2-a)*u,c+(c2-c)*u,z)
        for _ in range(int(min(400,n_*m*1.2))):
            u,z,e_=random.random(),random.uniform(0,ht-.3),.4/n_
            if u+e_<1:D.polygon([mk(u,z),mk(u+e_,z),mk(u+e_,z+.26),mk(u,z+.26)],fill=haz(wall,d,l*random.uniform(.84,1.14))+(120,))
        for fl in range(floors):
            for q in range(k):
                u=(q+.5)/k;e_=.5/n_;door=fl==0 and q==k//2;D.polygon([mk(u-e_*1.3,F*fl+(0 if door else .8)),mk(u+e_*1.3,F*fl+(0 if door else .8)),mk(u+e_*1.3,F*fl+F*.86),mk(u-e_*1.3,F*fl+F*.86)],fill=haz((196,188,168),d,l)+(255,));D.polygon([mk(u-e_,F*fl+(0 if door else .95)),mk(u+e_,F*fl+(0 if door else .95)),mk(u+e_,F*fl+F*.82),mk(u-e_,F*fl+F*.82)],fill=haz((58,58,58),d)+(255,))
    o=.4;rg=max(0,w/2-dp/2);tp=ht+dp*.3;E=[(-w/2-o,-dp/2-o),(w/2+o,-dp/2-o),(w/2+o,dp/2+o),(-w/2-o,dp/2+o)];T_=[(-rg,0),(rg,0)];ca_,sa_=math.cos(turn),math.sin(turn);S=[]
    for (p,q,tt,nx,ny) in ((0,1,(1,0),0,-1),(1,2,(1,),1,0),(2,3,(0,1),0,1),(3,0,(0,),-1,0)):
        nX,nY=nx*ca_-ny*sa_,nx*sa_+ny*ca_;S.append((math.hypot(X+nX*dp/2,Y+nY*dp/2),[P3(*E[p],ht),P3(*E[q],ht)]+[P3(*T_[g],tp) for g in tt],max(.5,min(1.2,.82+.42*(nX*math.sin(SUN)+nY*math.cos(SUN))))))
    for _,p,l in sorted(S,reverse=True,key=lambda g:g[0]):
        D.polygon(p,fill=haz(roof,d,l)+(255,))
        for k in range(int(min(240,m*12))):
            u,v_=random.random(),random.uniform(0,.9);mx=lambda A_,B_,t:(A_[0]*(1-t)+B_[0]*t,A_[1]*(1-t)+B_[1]*t);a_=mx(mx(p[0],p[1],u),mx(p[-1],p[2],u),v_);D.line([a_,(a_[0]+.35*m,a_[1])],fill=haz(roof,d,l*random.uniform(.7,1.3))+(170,),width=max(1,int(.07*m)))
    for e_ in ((-1,1) if w>9 else (1,)):
        cx_,cy_=P3(e_*(rg*.8+.4),0,tp-.5);D.rectangle((cx_-.45*m,cy_-1.7*m,cx_+.45*m,cy_),fill=haz(wall,d,.8)+(255,));D.rectangle((cx_-.55*m,cy_-1.8*m,cx_+.55*m,cy_-1.55*m),fill=haz(wall,d,.95)+(255,))
def ruin(X,Y,w,dp,ht,turn,seed,holes=True):  # walls with no roof, the sky or the green through their windows
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.8:return
    P3=box3(X,Y,w,dp,turn);q=random.Random(seed);wall=(172,156,122)
    for a,c,a2,c2,seen,l in sorted(sides(X,Y,w,dp,turn),key=lambda g:g[4]):
        n_=math.hypot(a2-a,c2-c);N=max(4,int(n_/1.4));l=l if seen else 1.5-l;mk=lambda u,z:P3(a+(a2-a)*u,c+(c2-c)*u,z);crest=[ht*(1-.28*max(0,q.gauss(0,.6))) for _ in range(N+1)]
        D.polygon([mk(0,-1)]+[mk(k/N,crest[k]) for k in range(N+1)]+[mk(1,-1)],fill=haz(wall,d,l)+(255,))
        D.line([mk(k/N,crest[k]) for k in range(N+1)],fill=haz((206,192,158),d,l)+(255,),width=max(1,int(.3*m)))
        for _ in range(int(min(300,n_*m))):u,z=q.random(),q.uniform(0,ht*.7);e_=.5/n_;D.line([mk(u,z),mk(min(1,u+e_),z)],fill=haz(wall,d,l*q.uniform(.75,1.2))+(150,),width=max(1,int(.2*m)))
        if holes:
            for k in range(1,int(n_/4)):u=k/int(n_/4);e_=.55/n_;D.polygon([mk(u-e_,.9),mk(u+e_,.9),mk(u+e_,ht*.62),mk(u-e_,ht*.62)],fill=haz((72,70,54) if seen else (120,118,84),d)+(255,))
def wall(pts,h=1.3,c=(150,138,110)):
    for (ax,ay),(bx,by) in zip(pts,pts[1:]):
        n=max(2,int(math.hypot(bx-ax,by-ay)/2.5));P_=[at(ax+(bx-ax)*k/n,ay+(by-ay)*k/n) for k in range(n+1)]
        for p,q_ in zip(P_,P_[1:]):
            if p[4]*p[5]>h or q_[4]*q_[5]>h or abs(p[0]-q_[0])>W*Z*.3:continue
            g=random.uniform(.85,1.12);D.polygon([(p[0],p[1]+1),(q_[0],q_[1]+1),(q_[0],q_[1]-h*q_[2]),(p[0],p[1]-h*p[2])],fill=haz(c,p[5],g*.78)+(255,))
            for _ in range(int(min(26,p[2]*1.1))):
                u,z=random.random(),random.uniform(0,h-.15);X_=p[0]+(q_[0]-p[0])*u;Y_=p[1]+(q_[1]-p[1])*u-z*p[2];D.rectangle((X_,Y_-.17*p[2],X_+.4*p[2],Y_),fill=haz(c,p[5],g*random.uniform(.62,.95))+(150,))
            D.line([(p[0],p[1]-h*p[2]),(q_[0],q_[1]-h*q_[2])],fill=haz((190,178,146),p[5],g)+(255,),width=max(1,int(.2*p[2])))
def beast(X,Y,l,c_,seed):
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>l*.3:return
    q=random.Random(seed);f=q.choice([-1,1]);u=l*m;c=haz(c_,d)
    for k in (-.36,-.26,.24,.34):D.line([(x+k*u,y-.3*u),(x+k*u,y)],fill=haz(tuple(int(v*.7) for v in c_),d)+(255,),width=max(1,int(.06*u)))
    D.ellipse((x-.5*u,y-.62*u,x+.45*u,y-.2*u),fill=c+(255,));D.ellipse((x-.44*u,y-.6*u,x+.36*u,y-.42*u),fill=haz(c_,d,1.35)+(150,));D.ellipse((x+f*.52*u-.14*u,y-.27*u,x+f*.52*u+.14*u,y-.09*u),fill=haz(c_,d,.85)+(255,))
def staff(X,Y,ht):
    x,y,m,h,hid,d,b=at(X,Y);D.line([(x,y),(x,y-ht*m)],fill=haz((206,198,180),d)+(255,),width=max(1,int(.3*m)));D.line([(x-2.4*m,y-ht*.72*m),(x+2.4*m,y-ht*.72*m)],fill=haz((190,182,164),d)+(255,),width=max(1,int(.2*m)))
    for e_ in (-1,1):D.line([(x,y-ht*.9*m),(x+e_*3.4*m,y)],fill=haz((90,84,74),d)+(150,),width=1)
STONE,SHINGLE,SLATE=(190,174,138),(104,96,86),(112,112,110)
def things():
    T=[];add=lambda X,Y,fn,*a:T.append((math.hypot(X,Y),fn,(X,Y)+a))
    # Quality Row, either side; the commissariat and the barracks; Government House; the gaol by the shore; the pier's store and the salt house
    for X,Y,tn in ((-36,5,.03),(-66,6,-.02),(-97,4,.04),(37,6,-.03),(68,8,.03),(101,10,-.04)):
        add(X,Y,house,13.5,8.4,3.5,SHINGLE,STONE,tn);T.append((math.hypot(X,Y-9),wall,([(X-10,Y-4),(X-10,Y-14),(X+10,Y-14),(X+10,Y-4)],)))
    add(-168,-26,house,20,12,10.5,SLATE,STONE,.2,3);add(-150,-62,house,34,11,7.4,SLATE,STONE,.12,2);add(-206,-48,house,18,9,4,SHINGLE,STONE,.3);add(172,-60,house,34,16,4.6,SLATE,(198,186,154),-.35);add(196,-52,house,14,9,4,SLATE,STONE,-.35);staff(0,0,0) if 0 else add(148,-70,staff,17)
    T.append((150,wall,([(-190,-44),(-130,-46),(-126,-80),(-186,-78),(-190,-44)],3.2)))
    g=[(-134,-84),(-88,-78),(-66,-100),(-82,-118),(-130,-112),(-134,-84)];T.append((103,wall,(g[2:],3.2)));T.append((92,wall,(g[:3],3.2)))
    for k,(X,Y,w,dp) in enumerate(((-120,-97,16,9),(-96,-94,14,8),(-104,-107,20,7),(-83,-104,8,8))):add(X,Y,ruin,w,dp,5.4,.15*(k-1),k+4)
    add(-158,-104,ruin,16,8,5.6,.1,31);add(-232,-112,house,13,8,4.4,SHINGLE,STONE,.1);add(94,-112,ruin,9,7,4.6,-.2,44);add(-262,-126,house,10,7,3.6,SHINGLE,STONE,.3)
    q=random.Random(1788)
    for k,(X,Y) in enumerate([(-41,-27),(27,-38),(58,-30),(62,-46),(-118,-40),(118,-84),(124,-92),(131,-86),(-20,46),(28,40),(-60,40),(-8,70),(74,46)]):add(X,Y,pine,q.uniform(17,27),k+1)
    for cx_,cy_,s1,s2,n_ in ((216,-86,34,20,17),(262,-128,40,26,20),(420,-190,60,40,34),(500,-160,60,50,24),(150,-34,20,8,6),(-250,-60,24,16,7),(-430,-60,60,40,14),(-120,190,90,30,20),(90,210,90,30,20),(260,190,70,50,22),(-320,180,80,60,20)):
        for _ in range(n_):
            X,Y=q.gauss(cx_,s1*.6),q.gauss(cy_,s2*.6)
            if coast(np.array([X]),np.array([Y]))[0]>12:add(X,Y,pine,q.uniform(15,30),q.randrange(9999))
    for _ in range(330):  # all along the tops of the hills
        b=q.uniform(-1.75,1.75);d=q.uniform(230,620);X,Y=d*math.sin(b),d*math.cos(b)
        if Y>30 and coast(np.array([X]),np.array([Y]))[0]>14 and land(np.array([X]),np.array([Y]))[0]>34-20*q.random():add(X,Y,pine,q.uniform(14,28),q.randrange(9999))
    for X in (60,95,128,160,205):add(X,-762+6*math.sin(X),pine,q.uniform(9,14),X)
    for k in range(30):
        X,Y=q.uniform(-190,170),q.uniform(-116,-34)
        if coast(np.array([X]),np.array([Y]))[0]>16 and not(-142<X<-60 and Y<-72) and math.hypot(X,Y)>58:add(X,Y,beast,2.5,q.choice([(104,62,42),(70,52,42),(176,160,132)]),k)
    T.append((62,wall,([(56,-26),(66,-62),(80,-104)],1.0)));T.append((70,wall,([(66,-62),(118,-52)],1.0)));T.append((60,wall,([(-52,-24),(-58,-58),(-88,-66)],1.0)))
    return sorted(T,key=lambda t:-t[0])
def paint(tide):
    global D
    random.seed(1856);im=Image.fromarray(np.clip(washed(tide),0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3));big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
    for d,fn,a in things():MID[0]=None;fn(*a);MID[0]=None
    im=big.resize((W,H),Image.LANCZOS)
    # paper: a grain, and the wash settling in it
    a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*6+fbm(xx/46/K,yy/46/K,3)*6;a=a*.96+np.array([186,170,144.])*.04+g[...,None];return Image.fromarray(np.clip(a,0,255).astype(np.uint8))
lo=paint(0);lo.save(DEST+'/norfolk-view.jpg',quality=76,optimize=True,progressive=True)
paint(1).crop((round(W*TA/360),round(TT*K),round(W*TB/360),round(TF*K))).save(DEST+'/norfolk-tide.jpg',quality=80,optimize=True,progressive=True)
