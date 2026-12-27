#!/usr/bin/env python3
"""Paints the view all round the square at Adamstown (assets/pictures/pitcairn-view.jpg) for pitcairn-island.js. Run by hand:
  python3 -I scripts/pitcairn-view.py [width, 6144]
As scripts/galapagos-view.py: the land is a height map, seen from the square and washed in like a watercolour of the 1830s, after
Beechey's chart and profile (1829) and Lady Belcher's Bounty Bay (1870), both in the hall. The square is some seventy metres over
the sea: behind it the ridge; below the wall the Hill of Difficulty going down to the bay, with the peak that stands over the
place where the Bounty was burned; the sun just up over the sea. The picture runs north, east, south, west; its top is .6 up and
its foot .4 down for every metre out. `near` is the bank about the square: pitcairn-island.js (`bankY`) has the same, and lays
this picture on it."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);DEST='assets/pictures/pitcairn-view.jpg' if len(sys.argv)<3 else sys.argv[2];K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0
EYE=1.72;SEA=-70.;rng=np.random.default_rng(90);random.seed(1790)
P=rng.random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SUN=math.radians(127)
def near(x,y):  # x east, y north, in metres from the middle of the square
    d=-y;n=np.maximum(y-7.5,0);e=np.maximum(np.abs(x)-13,0)
    return -smooth(6.6,7.4,d)*(.345*d-1.72)+.15*n*n/(n+2)-.1*e*e/(e+3)
def coast(x,y):  # how far inside the shore
    q=np.sqrt(((x+430)/1330)**2+((y-560)/930)**2);s=(1-q)*930
    s=s-105*np.exp(-((x+8)/88)**2-((y+300)/130)**2)+95*np.exp(-((x+190)/75)**2-((y+400)/110)**2)+60*np.exp(-((x-210)/70)**2-((y+330)/110)**2)
    return s+24*fbm(x/110+3,y/110,3)+5*vn(x/14,y/14)
def peak(x,y,b,d,t,wa,wb,ax):  # height t; breadth wa on the steep side (towards ax), wb on the other
    dx,dy=x-d*math.sin(math.radians(b)),y-d*math.cos(math.radians(b));a=np.arctan2(dx,dy)-math.radians(ax);w=wb+(wa-wb)*(.5+.5*np.cos(a))**.8;q=np.hypot(dx,dy)/w*(1+.2*fbm(x/60+b,y/60,4))
    return t*np.maximum(1-q,0)**.9*(1-.34*np.abs(vn(a*5+b,q*2.2))*smooth(0,.25,q))
STACKS=[(133,640,34,30),(130.5,672,22,26),(136.5,655,15,20),(128,700,12,22),(158,470,9,16),(196,560,11,20),(199,590,7,14)]
def land(x,y):
    r=np.hypot(x,y);s=coast(x,y);d=np.maximum(-6.9-y,0)
    v=np.exp(-((x+2)/85)**2)*(y<0);far=-66*(1-np.exp(-d/170.))*(1-v)+v*np.maximum(1.72+y*(.345-.0002*np.minimum(-y,400)),SEA)
    n=np.maximum(y-7.5,0);far=far+52*(1-np.exp(-n/340.))+225*np.exp(-((y-860-120*np.sin(x/420.))/300)**2)*(.8+.6*fbm(x/300,y/900+4,4))*smooth(-2300,-1500,x)*smooth(1100,250,x)
    far=far-.13*np.maximum(x-20,0)*smooth(330,120,y)-.03*np.maximum(-x-60,0)+smooth(60,400,r)*((26*smooth(-60,60,y)+7)*(1-v)*fbm(x/170,y/170,5)-30*np.abs(vn(x/95+7,y/300))*smooth(150,700,y))
    far=far+peak(x,y,207,345,96,52,215,120)+peak(x,y,151,330,34,60,150,160)
    leaf=np.abs(vn(x/6.5,y/6.5))*4.6+np.abs(vn(x/2.7,y/2.7))*1.9;far=far+leaf*(1-.93*v*smooth(235,190,-y))*smooth(26,44,r)*smooth(12,45,s)*(.35+.65*smooth(-.25,.15,fbm(x/70+5,y/70,3)))
    w=smooth(24,60,r);h=near(x,y)*(1-w)+far*w
    # cliffs: whatever the height inland, it comes down to the sea in some thirty metres, and in the bay to a beach
    bay=np.exp(-((x+8)/70)**2-((y+290)/120)**2);h=np.where(s>0,SEA+(h-SEA)*np.clip(s/(26+90*bay),0,1)**(.5+.6*bay)+.8*smooth(14,2,s),SEA+np.maximum(s,-40)*.1)
    for b,dd,t,wd in STACKS:
        q=np.hypot(x-dd*math.sin(math.radians(b)),y-dd*math.cos(math.radians(b)))/wd*(1+.5*fbm(x/11+b,y/11,3));h=np.maximum(h,SEA-2+(t+2)*np.maximum(1-q,0)**.6)
    return h
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(4.2,700,640),np.geomspace(704,2600,330),np.geomspace(2650,60000,50)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca) if r<2650 else SEA+0*sa,SEA)-EYE)/r
for i,r in enumerate(R[:300]):tan[i]=np.where((np.abs(r*sa)<13)&(r*ca>-7.4)&(r*ca<7.5),-9,tan[i])  # the square itself is built, not painted
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX
hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),4.2),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-SUN)))[None,:]
# --- the sky: first light, warm over the sea to the east and still blue overhead, with small cloud on the ridge ---
v=np.maximum(slope,0)[:,None];per=lambda s,o:(np.sin(az)*s+o)[None,:];warm=np.exp(-(off/1.15)**2)
low=np.array([176,166,160.])+(np.array([226,182,136.])-np.array([176,166,160.]))*warm[...,None];mid,high=np.array([150,152,160.]),np.array([84,100,128.])
sky=low+(mid-low)*smooth(-.02,.2,v)[...,None];sky=sky+(high-sky)*smooth(.12,.56,v)[...,None]
cl=fbm(per(2.2,20)+0*v,np.cos(az)[None,:]*2.2+v*11+40,5);cl2=fbm(per(9,60),np.cos(az)[None,:]*9+v*34,4);n_=cl+.36*cl2
body=smooth(.05,.36,n_)*np.clip(1.15-v*1.5,0,1)*smooth(.015,.06,v);sunny=np.exp(-(off/.85)**2-(v/.4)**2)[...,None];dark=np.array([122,122,134.])+(np.array([176,128,102.])-np.array([122,122,134.]))*sunny;sky=sky+(dark-sky)*(body*.62)[...,None]
rim=smooth(-.03,.1,n_)*smooth(.26,.1,n_)*smooth(.55,.08,v)*smooth(.01,.05,v);sky=sky+(np.array([222,206,190.])+(np.array([252,206,150.])-np.array([222,206,190.]))*sunny-sky)*(rim*(.22+.4*sunny[...,0]))[...,None]
d=np.hypot(off,(v-.046)*1.1);sky=sky+(np.array([252,216,150.])-sky)*(.85*np.exp(-(d/.12)**2)+.4*np.exp(-(d/.5)**2))[...,None];disc=smooth(.0245,.0215,d);sky=sky+(np.array([255,240,204.])-sky)*disc[...,None]
TOP=np.array([80,95,122.]);sky=sky+(TOP-sky)*smooth(.4,.59,v)[...,None]
# --- the land ---
e=np.maximum(r*.0028,.2);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([math.sin(SUN)*.9,math.cos(SUN)*.9,.42]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n;s=coast(x,y)
g1=fbm(x/80,y/80,4);g2=fbm(x/8,y/8,3);g3=vn(x/(r*.012+.05),y/(r*.012+.05));g4=vn(x/(r*.004+.02),y/(r*.004+.02))
wood,light,grass,red,rock,pale,sand=[np.array(c,float) for c in ([52,66,42],[78,88,54],[108,104,66],[122,74,52],[70,62,58],[122,102,84],[128,112,92])]
col=wood+(light-wood)*smooth(-.2,.35,g1+.5*g2)[...,None];open_=smooth(.12,.32,fbm(x/70+5,y/70,3)*-1+.1);col=col+(grass-col)*(open_*.75)[...,None]
col=col+(red-col)*(smooth(.18,.36,g1-.3*g2)*.4*smooth(70,260,r))[...,None]
cliff=smooth(.3,.52,steep)*np.maximum(smooth(80,20,s),smooth(250,380,r)*(y<0));face=rock+(pale-rock)*smooth(-.2,.4,fbm(x/7+y/9,h0/13,5)*1.3)[...,None];col=col+(face-col)*cliff[...,None]
# the way down: the Hill of Difficulty, cut into the red earth
WAY=[(4,-24),(14,-48),(-12,-78),(18,-112),(-8,-146),(20,-182),(2,-214),(14,-240)];dist=np.full(r.shape,1e9)
for (ax,ay),(bx,by) in zip(WAY,WAY[1:]):
    L=(bx-ax)**2+(by-ay)**2;t=np.clip(((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L,0,1);dist=np.minimum(dist,np.hypot(x-ax-t*(bx-ax),y-ay-t*(by-ay)))
col=col+(np.array([148,92,62.])-col)*(smooth(3.4,1.6,dist+.8*g2)*.9)[...,None]
turf=smooth(34,20,r);blade=vn(az[None,:]*W/2.6,r*3.1);col=col+(np.array([80,86,50.])*(1+.2*blade+.25*g2)[...,None]-col)*(turf*.85)[...,None]
beach=smooth(20,6,s)*smooth(9,2,h0-SEA);col=col+(sand-col)*beach[...,None]
tone=(.42+1.12*lit)*(1+.18*g3*smooth(1500,60,r))*(1+.12*g4*smooth(500,8,r));col=col*tone[...,None]*(np.array([1.1,.99,.86])+(np.array([.8,.93,1.12])-np.array([1.1,.99,.86]))*smooth(.55,.12,lit)[...,None])
# --- the sea, from the height of the village ---
sea=(s<=0)&(h0<=SEA+.3);sl=np.maximum(-slope,1e-4)[:,None];close=np.array([44,64,74.]);far=np.array([124,130,136.])+(np.array([188,152,120.])-np.array([124,130,136.]))*warm[...,None]
swell=vn(x/(16+r*.035),y/(7+r*.012));chop=vn(x/(3.5+r*.011)+7,y/(1.6+r*.004));glass=np.clip(np.exp(-sl/.05)*.9+.16*swell*np.exp(-r/2500)+.1*chop*np.exp(-r/1500),0,1);water=close+(far-close)*glass[...,None]
shoal=smooth(-75,-5,s+14*vn(x/30,y/30));water=water+(np.array([70,104,102.])-water)*(shoal*.6)[...,None]
road=np.exp(-(off/(.05+.55*sl))**2)*smooth(-.35,.5,swell*.5+chop*.8+.6*np.exp(-sl/.025));water=water+(np.array([252,212,152.])-water)*(road*.82)[...,None]
near_=s.copy()
for b,dd,t,wd in STACKS:near_=np.maximum(near_,(wd*.95-np.hypot(x-dd*math.sin(math.radians(b)),y-dd*math.cos(math.radians(b)))))
for k,(o,wd,a) in enumerate([(-3,5,.95),(-17,5,.6),(-34,6,.42),(-56,7,.24)]):
    q=near_+4.5*vn(x/12+k*5,y/12)-o;water=water+(np.array([206,204,194.])-water)*(np.exp(-(q/wd)**2)*a*smooth(-.55,.35,vn(x/4+k,y/4)+.6*vn(x/17,y/17+k)))[...,None]
col=np.where(sea[...,None],water,col)
hz=(1-np.exp(-(r/5200)**1.05))*np.where(sea,.12,1.0);air=np.array([150,154,166.])+(np.array([220,180,142.])-np.array([150,154,166.]))*warm[...,None];col=col+(air-col)*np.clip(hz,0,1)[...,None]
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_&~sea,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);col*=(1-.34*np.clip(edge*2,0,1)*(1-hz))[...,None]
img=np.where(land_[...,None],col,sky)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
# --- trees, houses and boats, painted over at twice the size, from the furthest in ---
Z=2;big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
MID=[None]  # a house over the picture's edge keeps to one side of it
def at(X,Y,h=None):
    b=math.atan2(X,Y)%(2*math.pi);d=math.hypot(X,Y);h=float(land(np.array([X]),np.array([Y]))[0]) if h is None else h;c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    bx=b if MID[0] is None else MID[0]+math.remainder(b-MID[0],2*math.pi)
    return (bx/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t,d,b)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/5200)**1.05));return tuple(int(min(255,max(0,c[i]*s*(1-q)+(158,156,160)[i]*q))) for i in range(3))
def east(b):return 1 if math.cos(b)>0 else -1  # which side of a thing the light is on
def palm(X,Y,ht,seed):
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.6:return
    q=random.Random(seed);lean=q.uniform(-.22,.22);pts=[(x+lean*ht*m*t*t,y-ht*m*t) for t in (0,.25,.5,.75,1)];D.line(pts,fill=haz((104,88,68),d)+(255,),width=max(1,int(.24*m)),joint='curve');tx,ty=pts[-1]
    for k in range(15):
        a=k/15*2*math.pi+q.uniform(-.2,.2);l=ht*.34*q.uniform(.8,1.1);up=.75+.55*math.sin(a*2+seed);c=haz(q.choice([(74,86,44),(92,98,50),(58,70,38)]),d,1.2 if math.cos(a)*east(b)>0 else .75);P_=[]
        for t in (0,.25,.5,.75,1):P_.append((tx+math.cos(a)*l*t*m,ty-(up*l*t-1.05*l*t*t)*m))
        D.line(P_,fill=c+(255,),width=max(1,int(.13*m)),joint='curve')
        if m>5:
            for t in range(1,14):
                u=t/14;i=min(3,int(u*4));w=u*4-i;px,py=P_[i][0]*(1-w)+P_[i+1][0]*w,P_[i][1]*(1-w)+P_[i+1][1]*w;D.line((px,py,px+math.cos(a)*.16*m,py+.62*m*math.sin(math.pi*(.15+.8*u))),fill=c+(235,),width=max(1,int(.05*m)))
def tree(X,Y,ht,seed):  # banyan, miro, breadfruit: a round dark head
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.6:return
    q=random.Random(seed);base=q.choice([(56,72,38),(72,84,44),(50,64,40),(88,94,50)]);D.line((x,y,x,y-ht*.5*m),fill=haz((74,60,46),d)+(255,),width=max(1,int(.35*m)));e=east(b)
    for k in range(int(26+min(420,m*ht*4))):
        a=q.uniform(0,2*math.pi);u=math.sqrt(q.random());X_=math.cos(a)*u*.46*ht;Y_=ht*(.62+.33*math.sin(a)*u);s_=.72+.42*(X_*e/ht+.4)+.45*(Y_/ht-.6);w=max(.8,m*ht*(.05 if m*ht>40 else .085)*q.uniform(.6,1.2));D.ellipse((x+X_*m-w,y-Y_*m-w*.75,x+X_*m+w,y-Y_*m+w*.75),fill=haz(base,d,s_*q.uniform(.72,1.28))+(225,))
def house(X,Y,w,dp,ht,roof,wall,turn):
    x,y,m,h,hid,d,b=at(X,Y)
    if hid*d>ht*.8:return
    MID[0]=b;ca_,sa_=math.cos(turn),math.sin(turn);P3=lambda a,c,z:(lambda q:(q[0],q[1]))(at(X+a*ca_-c*sa_,Y+a*sa_+c*ca_,h+z))
    A=[(-w/2,-dp/2),(w/2,-dp/2),(w/2,dp/2),(-w/2,dp/2)];faces=[]
    for i in range(4):
        (a,c),(a2,c2)=A[i],A[(i+1)%4];nx,ny=(c2-c),-(a2-a);nX,nY=nx*ca_-ny*sa_,nx*sa_+ny*ca_
        if nX*X+nY*Y<0:
            l=max(.35,min(1.1,.62+.55*(nX*math.sin(SUN)+nY*math.cos(SUN))/math.hypot(nX,nY)));faces.append(([P3(a,c,-1),P3(a2,c2,-1),P3(a2,c2,ht),P3(a,c,ht)]+([P3((a+a2)/2,(c+c2)/2,ht+dp*.34)] if i in(1,3) else []),l,(a,c,a2,c2)))
    for poly,l,(a,c,a2,c2) in faces:
        if len(poly)==5:poly=[poly[0],poly[1],poly[2],poly[4],poly[3]]
        D.polygon(poly,fill=haz(wall,d,l)+(255,))
        for t in (.25,.62):
            p=[P3(a+(a2-a)*u,c+(c2-c)*u,z) for u,z in ((t,.9),(t+.12,.9),(t+.12,ht-.5),(t,ht-.5))];D.polygon(p,fill=haz((52,46,42),d)+(255,))
    o=.5;rd=[]
    for sgn in (-1,1):
        p=[P3(-w/2-o,sgn*(dp/2+o),ht-.2),P3(w/2+o,sgn*(dp/2+o),ht-.2),P3(w/2+o,0,ht+dp*.36),P3(-w/2-o,0,ht+dp*.36)];nX,nY=-sgn*sa_,sgn*ca_;rd.append((math.hypot(X-sa_*sgn*dp/2,Y+ca_*sgn*dp/2),p,max(.5,min(1.15,.8+.4*(nX*math.sin(SUN)+nY*math.cos(SUN))))))
    for _,p,l in sorted(rd,reverse=True,key=lambda q:q[0]):D.polygon(p,fill=haz(roof,d,l)+(255,))
def longboat(X,Y,turn,n=6):
    ca_,sa_=math.cos(turn),math.sin(turn);P3=lambda a,c,z:at(X+a*ca_-c*sa_,Y+a*sa_+c*ca_,SEA+z)[:2]
    D.polygon([P3(-6,0,1.7),P3(-4,-1.1,1),P3(3,-1.2,.9),P3(6,0,1.8),P3(3,1.2,.9),P3(-4,1.1,1)],fill=(60,44,34,255));D.line([P3(-6,0,1.8),P3(-4,-1.2,1.1),P3(3,-1.3,1),P3(6,0,1.9)],fill=(196,186,166,255),width=2)
    for k in range(n):
        a=-3.6+k*1.4;p=P3(a,0,1);m=PX*Z/math.hypot(X,Y);D.ellipse((p[0]-.35*m,p[1]-1.5*m,p[0]+.35*m,p[1]),fill=(76,62,52,255))
        for sgn in (-1,1):D.line([P3(a,sgn,1),P3(a-.8,sgn*4.2,.1)],fill=(150,134,110,230),width=1)
T=[]
def grow(fn,n,a,b_,lo,hi,m0,where=lambda X,Y:True):
    k=0
    while k<n:
        b=random.uniform(0,2*math.pi);d=math.exp(random.uniform(math.log(a),math.log(b_)));X,Y=d*math.sin(b),d*math.cos(b)
        dw=min(math.hypot(X-(ax+t*(bx-ax)),Y-(ay+t*(by-ay))) for (ax,ay),(bx,by) in zip(WAY,WAY[1:]) for t in (0,.25,.5,.75,1))
        if coast(np.array([X]),np.array([Y]))[0]<m0 or not where(X,Y) or (dw<9 and d>26):
            k+=.05;continue
        T.append((d,fn,(X,Y,random.uniform(lo,hi))));k+=1
def low_(X,Y):  # the look down to the bay is kept open, and most of the way to the sunrise
    b=math.degrees(math.atan2(X,Y))%360;d=math.hypot(X,Y);return not(98<b<166 and d<330 and random.random()<.86) and (Y>-10 or abs(X)>14+.3*d or Y<-222)
grow(tree,1500,44,900,3,7,22,low_);grow(palm,300,40,480,6,10.5,14,low_);grow(palm,26,250,330,6,9,4,lambda X,Y:Y<-215 and abs(X)<60)
RED,GREY,CREAM=(128,62,46),(124,120,114),(164,154,134)
for X,Y,w,dp,ht,rf,t in [(-46,30,11,6,2.8,RED,.3),(-78,14,9,6,2.7,GREY,-.2),(-62,62,12,6,2.8,GREY,.5),(38,46,10,6,2.7,RED,-.35),(74,28,11,6,2.8,GREY,.15),(98,66,10,6,2.7,RED,.4),(-120,48,10,6,2.7,RED,0),(6,92,12,6,2.8,GREY,.1),(-104,-22,10,6,2.7,GREY,.25),(-40,128,10,6,2.7,RED,-.2),(130,20,10,6,2.7,GREY,.2)]:T.append((math.hypot(X,Y),None,(X,Y,w,dp,ht,rf,CREAM,t)))
SHEDS=[(-20,-250,12,6,3,GREY,CREAM,1.35),(-33,-244,11,6,3,RED,CREAM,1.35)]
for q in SHEDS:T.append((math.hypot(q[0],q[1]),None,q))
for k,(d,fn,a) in enumerate(sorted(T,key=lambda q:-q[0])):
    MID[0]=None
    if fn:fn(*a,k)
    else:house(*a);MID[0]=None
# the landing: a short stone jetty, a boat drawn up, two more coming in through the surf
P3=lambda X,Y,z:at(X,Y,SEA+z)[:2];J=[(20,-224),(24,-224),(31,-262),(27.5,-262)]
D.polygon([P3(*J[0],2),P3(*J[3],1.5),P3(*J[3],-.4),P3(*J[0],0)],fill=(62,56,54,255));D.polygon([P3(*J[3],1.5),P3(*J[2],1.5),P3(*J[2],-.4),P3(*J[3],-.4)],fill=(54,50,50,255));D.polygon([P3(X,Y,1.5+.5*(k<2)) for k,(X,Y) in enumerate(J)],fill=(120,110,98,255))
for k in range(60):
    t=random.random();X,Y=27.5-7.5*(1-t)+random.uniform(-.3,3.6),-262+38*(1-t);x_,y_=P3(X,Y,1.7);D.ellipse((x_-3,y_-1,x_+3,y_+1),fill=(92,84,76,120))
longboat(2,-330,1.9);longboat(38,-392,1.75);longboat(-3,-231,1.2,0)
im=big.resize((W,H),Image.LANCZOS)
# --- paper: a grain, and the wash settling in it ---
a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*6+fbm(xx/46/K,yy/46/K,3)*6;a=a*.96+np.array([186,170,144.])*.04+g[...,None]
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save(DEST,quality=78,optimize=True,progressive=True)
print(W,H,'top',a[:4].mean((0,1)).round())
