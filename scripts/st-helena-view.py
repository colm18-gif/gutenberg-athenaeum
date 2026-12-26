#!/usr/bin/env python3
"""Paints the view all round the lawn of Plantation House (assets/pictures/sthelena-view.jpg) for st-helena.js. Run by hand:
  python3 scripts/st-helena-view.py [width, 6144]
The land is a height map, seen from the lawn and washed in like a watercolour of the 1790s: rolling hills after Daniell's
drawing of the governor's house, which hangs in the garden room, the house itself north-east among its trees, Norfolk
pines, Diana's Peak in cloud to the south, and the sea far below in the west under a hazy sun. The picture runs north,
east, south, west; its top is .6 up and its foot .4 down for every metre out."""
import sys,math,random
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
OUT=6144 if len(sys.argv)<2 else int(sys.argv[1]);K=OUT/6144;W,H=int(6144*K),int(768*K);HZ=.6*H;PX=H*1.0  # pixels for each unit of slope
EYE=1.72;rng=np.random.default_rng(7);random.seed(11)
P=rng.random((256,256)).astype(np.float32)
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
# hills: bearing, distance, height, breadth
HILLS=[(9,900,95,250),(24,760,92,190),(47,900,165,300),(70,1500,235,430),(100,1150,175,330),(128,1700,300,480),(160,2100,400,620),(188,1900,455,560),(214,1700,330,430),(232,1100,120,260),(318,1250,95,330),(342,1700,130,420),(290,2600,40,420),(256,2900,20,300)]
def land(x,y):  # x east, y north
    r=np.hypot(x,y);west=np.clip((-x*.96+y*.12)/np.maximum(r,1),0,1)
    h=-.13*np.maximum(r-34,0)*west**1.2-.035*np.maximum(r-60,0)*np.exp(-((np.arctan2(x,y)-.0)/.5)**2)*np.exp(-r/700)
    for b,d,t,w in HILLS:
        cx,cy=d*math.sin(math.radians(b)),d*math.cos(math.radians(b));q=np.hypot(x-cx,y-cy)/w;h=h+t*np.exp(-q**2.2)
    h=h+smooth(70,900,r)*(70*fbm(x/620,y/620,3)-34*np.abs(vn(x/330+4,y/330))+9*fbm(x/90,y/90,3))+smooth(30,160,r)*2.6*fbm(x/60,y/60,2)
    hx,hy=HOUSE;q=np.hypot(x-hx,y-hy);h=h*(1-np.exp(-(q/70)**4))+8.5*np.exp(-(q/70)**4)
    return h-smooth(30,50,r)*.5*(1-smooth(50,110,r))
HB=math.radians(33);HD=150;HOUSE=(HD*math.sin(HB),HD*math.cos(HB));SEA=-470
az=np.linspace(0,2*np.pi,W,endpoint=False);sa,ca=np.sin(az),np.cos(az)
R=np.concatenate([np.geomspace(26,400,420),np.geomspace(403,7000,560),np.geomspace(7100,60000,60)]);tan=np.empty((len(R),W),np.float32)
for i,r in enumerate(R):tan[i]=(np.maximum(land(r*sa,r*ca),SEA)-EYE)/r
top=np.maximum.accumulate(tan,0);rows=np.arange(H);slope=(HZ-rows-.5)/PX
hit=np.empty((H,W),np.int32)
for c in range(W):hit[:,c]=np.searchsorted(top[:,c],slope,'left')
land_=hit<len(R);i=np.minimum(hit,len(R)-1);j=np.maximum(i-1,0);cols=np.arange(W)[None,:]
t0,t1=top[j,cols],top[i,cols];f=np.clip((slope[:,None]-t0)/np.maximum(t1-t0,1e-6),0,1);r=R[j]*(1-f)+R[i]*f;r=np.where(hit==0,np.minimum(EYE/np.maximum(-slope[:,None],1e-3),26),r)
x,y=r*sa,r*ca
# --- the sky: mist, thin cloud, the sun behind it in the west ---
u=az[None,:]/(2*np.pi);v=np.maximum(slope,0)[:,None];per=lambda s,o:(np.sin(az)*s+o)[None,:]
low,high=np.array([226,219,203.]),np.array([150,163,176.]);sky=low+(high-low)*smooth(-.02,.62,v)[...,None]
cl=fbm(per(3.2,20)+0*v,np.cos(az)[None,:]*3.2+v*9+40,5);cl2=fbm(per(9,60),np.cos(az)[None,:]*9+v*26,4)
band=smooth(-.12,.42,cl+.35*cl2)*np.clip(1.15-v*1.2,.0,1);sky=sky+(np.array([238,234,224.])-sky)*(band*.62)[...,None];sky=sky-(smooth(.05,.5,-cl+.2*cl2)*8)[...,None]
d=np.hypot((np.angle(np.exp(1j*(az-math.radians(262)))))[None,:],(v-.2)*1.1);sky=sky+(np.array([255,244,216.])-sky)*(.85*np.exp(-(d/.2)**2)+.3*np.exp(-(d/.75)**2))[...,None]
TOP=np.array([152,164,176.]);sky=sky+(TOP-sky)*smooth(.42,.6,v)[...,None]
# --- the land, washed in ---
e=np.maximum(r*.004,.6);h0=land(x,y);gx=(land(x+e,y)-h0)/e;gy=(land(x,y+e)-h0)/e;n=1/np.sqrt(1+gx*gx+gy*gy);sun=np.array([-.72,-.12,.52]);sun/=np.linalg.norm(sun)
lit=np.clip((-gx*sun[0]-gy*sun[1]+sun[2])*n,0,1);steep=1-n
g1=fbm(x/140,y/140,4);g2=fbm(x/22,y/22,3);g3=vn(x/(r*.012+.4),y/(r*.012+.4))
pas,dry,dark,rock=[np.array(c,float) for c in ([124,134,84],[160,152,102],[78,94,62],[128,112,90])]
col=pas+(dry-pas)*smooth(-.1,.5,g1+.35*g2)[...,None];scrub=smooth(.02,.32,fbm(x/75+9,y/75,4)+.25*g3+.9*steep-.12)*smooth(120,420,r);col=col+(dark-col)*(scrub*.72)[...,None]
col=col+(rock-col)*(smooth(.16,.34,steep)*.55*smooth(300,900,r))[...,None]
shadow=smooth(-.05,.35,fbm(x/900+3,y/900+8,3));tone=(.5+.72*lit)*(1-.2*shadow)*(1+.07*g3)*(1+.09*g2);col=col*tone[...,None]
near=smooth(110,26,r);col=col+(np.array([112,120,70.])*(1+.06*g3+.1*g2)[...,None]-col)*near[...,None]
sea=(h0<=SEA+1);col=np.where(sea[...,None],np.array([138,156,168.])+(np.array([232,222,198.])-np.array([138,156,168.]))*(.12+.88*np.exp(-(np.angle(np.exp(1j*(az-math.radians(262))))/.16)**2)[None,:]*(.75+.25*vn(y/60,slope[:,None]*900)))[...,None],col)
haze=(1-np.exp(-(r/2700)**1.15))*np.where(sea,.55,1);mist=np.clip(smooth(215,410,h0+55*fbm(x/420,y/420,4)),0,1);air=sky*0+np.array([206,207,200.]);col=col+(air-col)*np.clip(haze*.9,0,1)[...,None];col=col+(sky*.7+np.array([232,230,222.])*.3-col)*mist[...,None]
# the far edge of a hill is a little darker where the wash dried
edge=np.zeros((H,W));lr=np.log(r);edge[1:]=np.clip((lr[:-1]-lr[1:])*1.0,0,.6);edge=np.where(land_,edge,0);edge=np.maximum(edge,np.roll(edge,1,0)*.6);col*=(1-.32*np.clip(edge*2,0,1)*(1-haze)*(1-mist))[...,None]
img=np.where(land_[...,None],col,sky)
im=Image.fromarray(np.clip(img,0,255).astype(np.uint8)).filter(ImageFilter.MedianFilter(3))
# --- trees and the house, painted over at twice the size, from the furthest in ---
Z=2;big=im.resize((W*Z,H*Z),Image.LANCZOS);D=ImageDraw.Draw(big,'RGBA')
def place(b,d):
    X,Y=d*math.sin(b),d*math.cos(b);h=float(land(np.array([X]),np.array([Y]))[0]);c=int(b/(2*math.pi)*W)%W;k=int(np.searchsorted(R,d*.97));t=(h-EYE)/d
    return (b/(2*math.pi)*W*Z,(HZ-t*PX)*Z,PX*Z/d,h,top[max(k-1,0),c]-t)
def haz(c,d,s=1.0):
    q=(1-math.exp(-(d/2700)**1.15))*.9;return tuple(int(min(255,max(0,c[i]*s*(1-q)+(206,207,200)[i]*q))) for i in range(3))
def dab(x,y,a,b,c,al=255):D.ellipse((x-a,y-b,x+a,y+b),fill=c+(al,))
def broad(b,d,ht,seed):
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.5 or h>330:return
    q=random.Random(seed);w=ht*q.uniform(.55,.8);base=q.choice([(74,88,56),(84,94,56),(66,82,58),(92,96,58)])
    D.line((x,y,x+m*.2,y-m*ht*.25),fill=haz((70,58,44),d)+(255,),width=max(1,int(m*.35)));clumps=[(q.uniform(-.62,.62),q.uniform(.24,.92)) for _ in range(9)]
    for k in range(int(min(420,40+m*ht*2.2))):
        cx,cy=clumps[k%9];X=cx*w+q.gauss(0,.17)*w;Y=cy*ht+q.gauss(0,.1)*ht;s=m*q.uniform(.28,.62)*(1 if d<300 else 1.7);l=.62+.5*(Y/ht-cy+.12)*3-.28*(X-cx*w)/w*1.6+q.uniform(-.12,.12)
        dab(x+X*m,y-Y*m,max(.8,s),max(.7,s*.7),haz(base,d,max(.42,min(1.5,l+.12))),235)
def pine(b,d,ht,seed):  # a Norfolk pine: a mast, and level tiers that turn up at the ends
    x,y,m,h,hid=place(b,d)
    if hid*d>ht*.4 or h>330:return
    q=random.Random(seed);n=int(ht*.95);trunk=haz((72,62,50),d)+(255,);D.line((x,y,x,y-ht*m),fill=trunk,width=max(1,int(m*.34)))
    for k in range(n):
        f=(k+.6)/n;Y=(.1+.9*f)*ht;L=ht*.235*(1-f)**.8*q.uniform(.82,1.12)+.25
        for s in (-1,1):
            for t in range(3):
                w=L*(1-.27*t)*(1 if t else 1.0);dy=q.uniform(-.1,.1);sh=(.62 if s>0 else 1.02)*(1-.14*t)+q.uniform(-.06,.06)  # the light is in the west
                if math.cos(b)<0:sh=1.64-sh
                pts=[(x+s*w*u*m,y-(Y+dy-.13*L*math.sin(u*2.2)+.30*L*max(0,u-.45)**1.2+t*.13)*m) for u in (0,.25,.5,.75,1)];c=haz((70,92,60),d,max(.45,sh))
                D.line(pts,fill=c+(250,),width=max(1,int(m*.26)),joint='curve')
                if m>3:
                    for (px,py) in pts[1:]:
                        for z in range(3):dab(px+q.uniform(-.25,.25)*m,py-q.uniform(-.05,.2)*m,m*.17,m*.1,haz((78,104,64),d,max(.45,sh+q.uniform(-.15,.2))),220)
def house(b,d):
    x,y,m,h,_=place(b,d);y+=.4*m;wall=(226,218,198);side=(188,180,162);roof=(126,122,118);R_=lambda a,b_,c,e,f:D.rectangle((x+a*m,y-e*m,x+c*m,y-b_*m),fill=f+(255,))
    D.ellipse((x-24*m,y-1.0*m,x+24*m,y+1.6*m),fill=(96,104,64,150))
    def block(a,c,ht,sto,bays,door=False):
        R_(a,0,c,ht,wall);R_(a,0,a+.35,ht,(238,231,212));R_(c-.7,0,c,ht,side);R_(a-.3,ht-.28,c+.3,ht+.1,(236,230,214));R_(a-.3,ht-.42,c+.3,ht-.28,(160,152,136))
        D.polygon([(x+(a-.4)*m,y-(ht+.1)*m),(x+(a+1.6)*m,y-(ht+2.1)*m),(x+(c-1.6)*m,y-(ht+2.1)*m),(x+(c+.4)*m,y-(ht+.1)*m)],fill=roof+(255,));D.line((x+(a+1.6)*m,y-(ht+2.1)*m,x+(c-1.6)*m,y-(ht+2.1)*m),fill=(156,152,146,255),width=max(1,int(.15*m)))
        for s in range(sto):
            for k in range(bays):
                wx=a+(c-a)*(k+.5)/bays;wy=.9+s*3.5
                if door and s==0 and k==bays//2:continue
                R_(wx-.62,wy-.12,wx+.62,wy+2.0,(240,234,218));R_(wx-.5,wy,wx+.5,wy+1.9,(70,78,82));R_(wx-.5,wy+.9,wx+.5,wy+1.0,(206,202,190));R_(wx-.05,wy,wx+.05,wy+1.9,(206,202,190));R_(wx-.62,wy+2.0,wx+.62,wy+2.12,(168,160,142))
    block(-18.5,-9.4,4.2,1,3);block(9.4,18.5,4.2,1,3)
    for cx in (-6.2,6.2):R_(cx-.7,8.4,cx+.7,10.6,(176,166,148));R_(cx-.8,10.5,cx+.8,10.75,(150,140,124))
    block(-9.6,9.6,7.4,2,9,True)
    R_(-.95,0,.95,2.7,(58,66,58));R_(-1.9,2.9,1.9,3.35,(240,234,218))
    for cx in (-1.7,-1.1,1.1,1.7):R_(cx-.14,0,cx+.14,2.95,(242,236,222))
    D.polygon([(x-2.1*m,y-3.35*m),(x,y-4.3*m),(x+2.1*m,y-3.35*m)],fill=(236,229,212,255))
    for k in range(3):R_(-2.4-.3*k,-.2-.2*k,2.4+.3*k,-.2*k,(214,206,188))
T=[]
for k in range(5200):  # copses along the folds of the hills
    b=random.uniform(0,2*math.pi);d=math.exp(random.uniform(math.log(170),math.log(2600)));X,Y=d*math.sin(b),d*math.cos(b)
    if fbm(np.array([X/170.+30]),np.array([Y/170.]),3)[0]>.2 and math.hypot(X-HOUSE[0],Y-HOUSE[1])>75:T.append((d,broad,b,random.uniform(6,12)))
for k in range(46):  # the trees behind and beside the house
    s=random.choice([-1,1]);T.append((HD+random.uniform(6,46),broad,HB+random.uniform(-.21,.21),random.uniform(10,16)));T.append((HD+random.uniform(-26,14),broad,HB+s*random.uniform(.155,.36),random.uniform(6,12)))
for b,d,ht in [(9,120,27),(13,138,24),(19.5,165,30),(46,175,31),(49,150,25),(54,128,28),(352,96,24),(347,150,27),(330,210,26),(78,88,26),(83,120,24),(96,170,28),(118,105,27),(123,150,24),(150,190,26),(186,120,25),(205,85,24),(211,130,27),(238,170,24),(300,140,22),(304,175,25),(64,230,28),(68,250,26),(170,260,28)]:T.append((d,pine,math.radians(b),ht))
T.append((HD,None,0,0))
for k,(d,fn,b,ht) in enumerate(sorted(T,key=lambda q:-q[0])):house(HB,HD) if fn is None else fn(b,d,ht,k)
# the governor's paddock fence, white posts and rails, across the foot of the house's lawn
last=None
for k in range(-64,65):
    b=HB+k*.0085;d=92/math.cos(k*.0085);x_,y_,m,_,hid=place(b,d);D.line((x_,y_,x_,y_-1.15*m),fill=(224,218,200,255),width=max(2,int(.13*m)))
    if last:
        for q in (.5,1.0):D.line((last[0],last[1]-q*m,x_,y_-q*m),fill=(216,210,192,255),width=max(1,int(.08*m)))
    last=(x_,y_)
im=big.resize((W,H),Image.LANCZOS)
# --- paper: a grain, and the wash settling in it ---
a=np.asarray(im).astype(float);yy,xx=np.mgrid[0:H,0:W];g=fbm(xx/2.6/K,yy/2.6/K,3)*7+fbm(xx/46/K,yy/46/K,3)*7;a=a*.96+np.array([196,186,160.])*.04+g[...,None];a=np.concatenate([a,a[:,:2]],1)[:,:W]
Image.fromarray(np.clip(a,0,255).astype(np.uint8)).save('assets/pictures/sthelena-view.jpg',quality=80,optimize=True,progressive=True)
print(W,H,'foot colour',a[int(H*.70):int(H*.74)].mean((0,1)).round(),'top',a[:4].mean((0,1)).round())
