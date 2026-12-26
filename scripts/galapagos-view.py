#!/usr/bin/env python3
"""Paints the view all round the beach at Post Office Bay (assets/pictures/galapagos-view.jpg) for galapagos-island.js. Run by hand:
  python3 scripts/galapagos-view.py [width, 6144]
As scripts/st-helena-view.py: the land is a height map, seen from the beach and washed in like a watercolour of the 1830s.
Behind, the dry plain of Floreana with its old craters, grey palo santo and prickly pears; two low points of black lava round
the bay; other islands on the horizon, a whale-ship at anchor, and the sun going down over the western point. The picture runs
north, east, south, west; its top is .6 up and its foot .4 down for every metre out."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0
EYE=1.72;rng=np.random.default_rng(35);random.seed(1835)
P=rng.random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
SEA=-.25;SUN=math.radians(266)
# craters: bearing, distance, height, breadth, how much of the top is gone
CONES=[(11,2100,300,1150,.3),(345,2700,430,1700,.22),(33,1350,150,520,.36),(56,2400,260,900,.32),(323,1250,130,470,.38),(301,1900,170,650,.32),(22,800,56,230,.42),(76,1500,96,480,.34)]
# islands: bearing, distance, height, breadth
ISLES=[(150,1500,46,170,.35),(157,1720,22,120,.1),(196,2600,90,300,.3),(207,5200,170,900,.2),(226,9000,420,2300,.16),(128,7000,260,1500,.2)]
def coast(x,y):  # how far inside the shore, in metres
    e=np.maximum(x-15,0);w=np.maximum(-x-15,0)
    line=-6.2-.42*np.minimum(e,150)-.10*np.maximum(e-150,0)-.24*np.minimum(w,130)-.03*np.maximum(w-130,0)+3.5*vn(x/23,x*0+3)*smooth(12,40,np.abs(x))+16*vn(x/95,x*0+8)*smooth(40,160,np.abs(x))
    end=np.minimum(330-x,x+250)+4*np.maximum(y-70,0)  # both points end
    return np.minimum(y-line,end*.8+18*vn(y/40,y*0+5))
def cone(x,y,b,d,t,w,cut):
    cx,cy=d*math.sin(math.radians(b)),d*math.cos(math.radians(b));dx,dy=x-cx,y-cy;q=np.hypot(dx,dy)/w*(1+.16*fbm(x/(w*.5)+b,y/(w*.5),4))
    side=np.maximum(1-q,0)**1.35;rim=(1-cut)**1.35;return t*np.where(q<cut,rim-.5*rim*(1-(q/cut)**2),side)/rim
def land(x,y):
    r=np.hypot(x,y);s=coast(x,y);h=SEA+np.where(s>0,.25*smooth(0,3,s)+1.6*smooth(8,70,s)+.018*np.maximum(s-40,0)+smooth(4,30,s)*(.35*np.abs(vn(x/3.1,y/3.1))+1.5*np.maximum(fbm(x/26,y/26,3),0)),s*.12)
    for c in CONES:h=np.where(s>0,h+cone(x,y,*c)*smooth(0,300,s),h)
    h=np.where(s>0,h+smooth(300,1200,r)*22*fbm(x/260,y/260,4),h)
    for c in ISLES:h=np.maximum(h,cone(x,y,*c)-3+smooth(600,900,r)*5*fbm(x/60,y/60,3))
    return h
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(4.2,300,520),np.geomspace(303,6000,460),np.geomspace(6100,60000,60)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca),SEA)-EYE)/r
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX
hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),4.2),r)
x,y=r*sa,r*ca;off=np.angle(np.exp(1j*(az-SUN)))[None,:]
# --- the sky: a long low evening, bars of cloud over the sea, the sun under them ---
v=np.maximum(slope,0)[:,None];per=lambda s,o:(np.sin(az)*s+o)[None,:]
low,mid,high=np.array([214,186,146.]),np.array([170,160,150.]),np.array([98,108,124.]);sky=low+(mid-low)*smooth(-.02,.17,v)[...,None];sky=sky+(high-sky)*smooth(.1,.56,v)[...,None]
sky=sky-np.array([22,14,2.])*(1-np.exp(-(off/1.3)**2))[...,None]*smooth(.3,0,v)[...,None]
cl=fbm(per(2.4,20)+0*v,np.cos(az)[None,:]*2.4+v*17+40,5);cl2=fbm(per(8,60),np.cos(az)[None,:]*8+v*46,4)
bar=smooth(.0,.42,cl+.32*cl2)*np.clip(1.1-v*1.3,0,1);sunny=np.exp(-(off/.75)**2-(v/.35)**2);dark=np.array([112,108,114.])+(np.array([150,112,88.])-np.array([112,108,114.]))*sunny[...,None];sky=sky+(dark-sky)*(bar*.6)[...,None]
rim=smooth(.0,.14,cl+.32*cl2)*smooth(.3,.12,cl+.32*cl2);sky=sky+(np.array([246,206,150.])-sky)*(rim*.55*np.exp(-(off/.9)**2)*smooth(.5,.05,v))[...,None]
d=np.hypot(off,(v-.052)*1.1);sky=sky+(np.array([250,214,150.])-sky)*(.8*np.exp(-(d/.13)**2)+.36*np.exp(-(d/.5)**2))[...,None];disc=smooth(.0245,.0215,d);sky=sky+(np.array([255,238,196.])-sky)*disc[...,None]
TOP=np.array([92,102,118.]);sky=sky+(TOP-sky)*smooth(.4,.59,v)[...,None]
# --- the land ---
e=np.maximum(r*.004,.12);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([math.sin(SUN)*.94,math.cos(SUN)*.94,.33]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n;s=coast(x,y)
g1=fbm(x/90,y/90,4);g2=fbm(x/9,y/9,3);g3=vn(x/(r*.012+.05),y/(r*.012+.05));g4=vn(x/(r*.004+.02),y/(r*.004+.02))
ash,scrub,red,lava,sand=[np.array(c,float) for c in ([126,112,84],[92,94,70],[122,82,58],[50,46,44],[78,70,62])]
col=ash+(scrub-ash)*smooth(-.12,.34,g1+.4*g2)[...,None];col=col+(red-col)*(smooth(.1,.3,steep)*.55*smooth(200,600,r))[...,None]
flow=np.maximum(smooth(26,2,s-7*g2),.8*smooth(.12,.42,fbm(x/55+9,y/55,4)));col=col+(lava-col)*flow[...,None]
beach=smooth(24,10,r)*smooth(-1,0,s);col=col+(sand*(1+.12*g3)[...,None]-col)*beach[...,None]
tone=(.44+1.05*lit)*(1+.16*g3*smooth(1500,60,r))*(1+.1*g4*smooth(400,8,r));col=col*tone[...,None]*(np.array([1.06,.99,.9])+(np.array([.84,.93,1.1])-np.array([1.06,.99,.9]))*smooth(.5,.12,lit)[...,None])
# --- the sea: it takes the sky's colour further out, and the sun's road lies on it ---
sea=(s<=0)&(h0<=SEA+.02);sl=np.maximum(-slope,1e-4)[:,None];near=np.array([50,62,64.]);far=np.array([146,138,124.])-np.array([26,14,-4.])*(1-np.exp(-(off/1.2)**2))[...,None]
swell=vn(x/(.9+r*.055),y/(.35+r*.02));chop=vn(x/(.22+r*.02)+7,y/(.1+r*.007));glass=np.clip(np.exp(-sl/.055)+.2*swell*np.exp(-r/260)+.13*chop*smooth(700,20,r),0,1);water=near+(far-near)*glass[...,None]
road=np.exp(-(off/(.035+.35*sl))**2)*smooth(-.35,.5,swell*.5+chop*.8+.55*np.exp(-sl/.03));water=water+(np.array([250,214,156.])-water)*(road*.82)[...,None]
wash=smooth(-7,-.3,s+1.7*vn(x/2.3,y/2.3))*smooth(.02,.5,vn(x/.34+3,y/.2)*.6+.5*vn(x/1.4,s*2.2)+.12);water=water+(np.array([188,184,172.])-water)*(np.clip(wash,0,1)*.24*smooth(420,60,r))[...,None]
line=smooth(-2.6-r*.012,-.2,s);water=water+(np.array([176,170,156.])-water)*(line*.55*smooth(-.5,.4,g3))[...,None]
col=np.where(sea[...,None],water,col)
hz=(1-np.exp(-(r/5200)**1.05))*np.where(sea,.25,.95);air=np.array([176,158,140.])+(np.array([222,182,136.])-np.array([176,158,140.]))*np.exp(-(off/.8)**2)[...,None];col=col+(air-col)*np.clip(hz,0,1)[...,None]
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_&~sea,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);col*=(1-.3*np.clip(edge*2,0,1)*(1-hz))[...,None]
img=np.where(land_[...,None],col,sky)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
# --- trees and the ship, painted over at twice the size, from the furthest in ---
Z=2;big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
def place(b,d):
    X,Y=d*math.sin(b),d*math.cos(b);h=float(land(np.array([X]),np.array([Y]))[0]);c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    return (b/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/5200)**1.05))*.95;return tuple(int(min(255,max(0,c[i]*s*(1-q)+(176,158,140)[i]*q))) for i in range(3))
def west(b,side):return 1.0+.28*side*(1 if math.cos(b)>0 else -1)*-1  # the light comes from the west
def palo(b,d,ht,seed):  # a palo santo: a grey, leafless, much-forked tree
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.45:return
    q=random.Random(seed)
    def fork(px,py,a,l,w,k):
        ex,ey=px+math.sin(a)*l*m,py-math.cos(a)*l*m;c=haz((150,140,124) if q.random()>.4 else (112,102,92),d,q.uniform(.82,1.08));D.line((px,py,ex,ey),fill=c+(235,),width=max(1,int(w*m)))
        if k and l*m>1.6:
            for t in range(q.choice((2,2,3))):fork(ex,ey,a+q.uniform(-.75,.75),l*q.uniform(.6,.85),w*.62,k-1)
    for t in range(q.choice((1,2,2))):fork(x+q.uniform(-.1,.1)*m,y,q.uniform(-.4,.4),ht*.34,.16,4 if m>4 else 2)
def pear(b,d,ht,seed):  # a prickly pear grown to a tree
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.4:return
    q=random.Random(seed);D.line((x,y,x+q.uniform(-.1,.1)*m,y-ht*.62*m),fill=haz((104,70,50),d)+(255,),width=max(1,int(.26*m)))
    for k in range(20):
        a=q.uniform(-1,1);u=q.random();X=x+a*ht*.34*m;Y=y-ht*(.55+.42*u*(1-.5*a*a))*m;w,l=.13*m*q.uniform(.7,1.2),.21*m*q.uniform(.8,1.2);D.ellipse((X-w,Y-l,X+w,Y+l),fill=haz((84,98,62),d,q.uniform(.6,1.0)*(1.15 if a*(1 if math.cos(b)>0 else -1)<0 else .85))+(255,))
def bushy(b,d,ht,seed):
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.5:return
    q=random.Random(seed);base=q.choice([(92,94,68),(110,102,76),(78,82,62)])
    for k in range(int(8+min(40,m*ht*2))):
        X=x+q.gauss(0,.42)*ht*m;Y=y-abs(q.gauss(.25,.3))*ht*m;w=max(.8,.14*m*ht);D.ellipse((X-w,Y-w*.7,X+w,Y+w*.7),fill=haz(base,d,q.uniform(.55,1.1))+(230,))
def ship(b,d):  # a whale-ship at anchor, sails furled, her boats on their davits
    x,y,m=b/(2*math.pi)*W*Z,(HZ+(EYE-SEA)/d*PX)*Z,PX*Z/d;L=lambda pts,c,w:D.line([(x+a*m,y-h*m) for a,h in pts],fill=c,width=max(1,int(w*m)),joint='curve')
    poly=lambda pts,c:D.polygon([(x+a*m,y-h*m) for a,h in pts],fill=c)
    for k in range(26):  # her reflection, broken
        yy=-.35*k;w=16*(1-k/34)*random.uniform(.65,1);o=random.uniform(-1,1);D.line((x+(o-w)*m,y-yy*m,x+(o+w)*m,y-yy*m),fill=(34,32,34,int(120*(1-k/26))),width=max(1,int(.2*m)))
    hull=[(-17,4.6),(-16.2,.4),(-15,0),(14,0),(15.6,1.2),(17.4,4.9),(12,4.0),(2,3.6),(-9,3.9)];poly(hull,(36,31,30,255));poly([(-16.7,3.6),(-16.55,2.6),(16.2,2.5),(16.8,3.6),(2,2.75),(-9,2.95)],(158,146,124,255))
    for k in range(9):poly([(-13.5+k*3.2,3.05),(-13.5+k*3.2,2.55),(-12.5+k*3.2,2.55),(-12.5+k*3.2,3.05)],(40,34,32,255))
    L([(17,4.7),(24.5,7.6)],(58,46,38,255),.45);dk,rope=(56,45,38,255),(66,56,50,150)
    for mx,ht in ((-10.5,21),(1,27),(10.5,24.5)):
        L([(mx,3),(mx-.3,ht)],dk,.42);
        for hh,yw in ((.36,6.6),(.56,5.4),(.74,4.0),(.88,2.7)):
            if mx<-10 and hh<.4:continue
            Y=3+(ht-3)*hh;L([(mx-yw,Y),(mx+yw,Y+.1)],dk,.24);L([(mx-yw*.93,Y+.32),(mx-yw*.45,Y+.46),(mx,Y+.55),(mx+yw*.45,Y+.46),(mx+yw*.93,Y+.36)],(178,164,136,255),.5)
            L([(mx-yw,Y),(mx,Y+2.6)],rope,.06);L([(mx+yw,Y),(mx,Y+2.6)],rope,.06)
        for o in (-3.2,-2.4,-1.6,1.6,2.4,3.2):L([(mx+o,3.7),(mx-.1,3+(ht-3)*.6)],rope,.07)
        L([(mx,ht-.5),(mx+9.5,3.8+(ht-3)*.42)],rope,.07)
    L([(24.3,7.5),(10.4,23)],rope,.08);L([(21,6.3),(10.4,16)],rope,.08);L([(-10.6,6),(-18,6.6)],dk,.26);L([(-10.7,10.4),(-17,14)],dk,.22)
    for bx in (-11.5,-4,5):L([(bx-2.6,5.2),(bx-2.3,4.7),(bx+2.3,4.7),(bx+2.6,5.2)],(176,164,140,255),.5);L([(bx-2,4.6),(bx-2,6.1)],dk,.12);L([(bx+2,4.6),(bx+2,6.1)],dk,.12)
    poly([(-9,3.8),(-9,5),(-6.4,5),(-6.4,3.7)],(120,104,86,255));L([(17,3.6),(26,-.0)],(48,42,40,190),.09)
T=[]
def grow(fn,n,a,b_,lo,hi,m0=0):
    k=0
    while k<n:
        b=random.uniform(0,2*math.pi);d=math.exp(random.uniform(math.log(a),math.log(b_)));X,Y=d*math.sin(b),d*math.cos(b)
        if coast(np.array([X]),np.array([Y]))[0]<m0:
            k+=.05;continue
        T.append((d,fn,b,random.uniform(lo,hi)));k+=1
grow(palo,1500,34,1500,3.4,6.2,16);grow(pear,130,32,420,3,5.4,8);grow(bushy,900,26,900,.6,1.6,9)
for k,(d,fn,b,ht) in enumerate(sorted(T,key=lambda q:-q[0])):fn(b,d,ht,k)
ship(math.radians(172),310)
im=big.resize((W,H),Image.LANCZOS)
# --- paper: a grain, and the wash settling in it ---
a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*6+fbm(xx/46/K,yy/46/K,3)*6;a=a*.96+np.array([186,170,144.])*.04+g[...,None]
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save('assets/pictures/galapagos-view.jpg',quality=78,optimize=True,progressive=True)
print(W,H,'top',a[:4].mean((0,1)).round(),'foot north',a[int(H*.7),:W//12].mean(0).round(),'south',a[int(H*.7),W//2-200:W//2+200].mean(0).round())
