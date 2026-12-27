#!/usr/bin/env python3
"""Makes the north and west of Floreana for galapagos-land.js, a ninth of its real size: from Post Office Bay by the old trail up through the dry
wood to the green hills, down the road to Puerto Velasco Ibarra, and along the shore to Punta Cormorant; with the rest of the island coarsely
beyond. Three places are drawn larger than the rest, or there would be no room in them: the beach at Post Office Bay, the village, and the Asilo de
la Paz, each spread from its middle (`lens`). Run by hand:
  python3 -I scripts/galapagos-land.py <the height tile> <OpenStreetMap table> [preview folder]
It wants numpy, scipy, pillow, tifffile and imagecodecs. The tile is Copernicus_DSM_COG_10_S02_00_W091_00_DEM.tif (heights every 30 m, from
copernicus-dem-30m.s3.amazonaws.com); the table is api.openstreetmap.org/api/0.6/map.json for -90.50,-1.33,-90.40,-1.20 in pieces, put together. It
writes assets/galapagos: land.bin.gz (as scripts/tristan-land.py does), ground.jpg (the ground from above, the evening sun in it) and sky.jpg.
x and z are from the middle of the shelter; +z is north, where the sea is, and so +x is west. Heights: (c) DLR e.V. 2010-2014 and (c) Airbus
Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, paths and houses: (c)
OpenStreetMap contributors, ODbL 1.0."""
import sys,json,math,gzip,os,heapq
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
import tifffile
TIF,OSM=sys.argv[1:3];SEE=sys.argv[3] if len(sys.argv)>3 else None
SCALE=1/9;STEP=4.;LAT,LON=-1.23690,-90.44935;TURN=0.
MX=111320*math.cos(math.radians(1.27));MY=110575.
def flat_(lat,lon):return -(np.asarray(lon,float)-LON)*MX*SCALE,(np.asarray(lat,float)-LAT)*MY*SCALE
# A place drawn larger: everything stands `K` metres further from its middle, those near by in the measure of how near they are.
class lens:
    def __init__(s,c,K,a):s.c=c;s.r=np.r_[0,np.geomspace(.01,60000,6000)];s.R=s.r+K*(1-np.exp(-s.r/a))
    def go(s,x,z,a,b):dx,dz=x-s.c[0],z-s.c[1];r=np.hypot(dx,dz);k=np.where(r<1e-9,b[1]/a[1],np.interp(r,a,b)/np.maximum(r,1e-9));return s.c[0]+dx*k,s.c[1]+dz*k
    def out(s,x,z):return s.go(x,z,s.r,s.R)
    def back(s,x,z):return s.go(x,z,s.R,s.r)
V0,A0=(-1.27470,-90.48745),(-1.31430,-90.45400)
BAY=lens((0.,0.),32.,9.);TOWN=lens(tuple(map(float,BAY.out(*flat_(*V0)))),44.,20.);ASILO=lens(tuple(map(float,TOWN.out(*BAY.out(*flat_(*A0))))),30.,9.);ALL=[BAY,TOWN,ASILO]
def put_(x,z):
    for l in ALL:x,z=l.out(x,z)
    return x,z
O=put_(0.,0.)
def local(lat,lon):
    x,z=put_(*flat_(lat,lon));return x-O[0],z-O[1]
def world(x,z):
    x,z=np.asarray(x,float)+O[0],np.asarray(z,float)+O[1]
    for l in ALL[::-1]:x,z=l.back(x,z)
    return LAT+z/SCALE/MY,LON-x/SCALE/MX
spot=lambda la,lo:tuple(map(float,local(la,lo)))
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rng=np.random.default_rng(1298);P=rng.random((256,256))
def vn(x,y):
    X=np.floor(x).astype(int);Y=np.floor(y).astype(int);f=x-X;g=y-Y;f=f*f*(3-2*f);g=g*g*(3-2*g);a=lambda i,j:P[(X+i)&255,(Y+j)&255]
    return ((a(0,0)*(1-f)+a(1,0)*f)*(1-g)+(a(0,1)*(1-f)+a(1,1)*f)*g)*2-1
def fbm(x,y,n=5):
    s=0;a=.5
    for i in range(n):s=s+a*vn(x+i*17.3,y+i*9.1);x=x*2.03;y=y*2.03;a*=.5
    return s
# --- the map ---
E=json.load(open(OSM))['elements'];N={e['id']:(e['lat'],e['lon']) for e in E if e['type']=='node'}
W=[(e.get('tags') or {},[N[n] for n in e['nodes'] if n in N]) for e in E if e['type']=='way']
PT=[(e['tags'],(e['lat'],e['lon'])) for e in E if e['type']=='node' and e.get('tags')]
line=lambda q:np.stack(local([a for a,b in q],[b for a,b in q]),1)
T_=spot(*V0);S_=spot(*A0);print('village at',T_,'asilo at',S_,'cormorant',spot(-1.2225,-90.4255),'barrel',spot(-1.23668,-90.44862))
x0,x1,z0,z1=-496.,684.,-1136.,372.;nx,nz=int((x1-x0)/STEP)+1,int((z1-z0)/STEP)+1
loose=[line(q) for t,q in W if t.get('natural')=='coastline'];pieces=[]
while loose:
    a=loose.pop();grew=True
    while grew:
        grew=False
        for i,b in enumerate(loose):
            if np.hypot(*(a[-1]-b[0]))<.05:a=np.concatenate([a,b[1:]]);loose.pop(i);grew=True;break
            if np.hypot(*(b[-1]-a[0]))<.05:a=np.concatenate([b,a[1:]]);loose.pop(i);grew=True;break
    pieces.append(a)
F=6
def mask(polys,f=F):
    im=Image.new('L',(nx*f,nz*f));d=ImageDraw.Draw(im)
    for p in polys:
        if len(p)>2:d.polygon([((x-x0)/STEP*f,(z-z0)/STEP*f) for x,z in p],fill=255)
    return np.asarray(im)>0
at=lambda a:a[::F,::F][:nz,:nx]
# (the island's shore is cut by the table's edges, in the south-west and the south-east, and closed far to the south)
isles=[c for c in pieces if np.hypot(*(c[0]-c[-1]))<1];shore_=[c for c in pieces if np.hypot(*(c[0]-c[-1]))>=1]
print('coast',[(len(c),c[0].round(),c[-1].round()) for c in pieces])
m=mask(isles+[np.concatenate([c,[[c[-1][0],-9000],[c[0][0],-9000]]]) for c in shore_]);fine=(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*STEP/F
# (before the shelter the beach runs straight, as it was laid by hand)
fZ,fX=np.mgrid[0:nz*F,0:nx*F];fX=x0+fX*STEP/F;fZ=z0+fZ*STEP/F;w_=smooth(30,15,np.abs(fX))*smooth(-14,2,fZ)*smooth(70,40,fZ);fine=fine*(1-w_)+(12.9-fZ)*w_;del fX,fZ;shore=at(fine)
gx,gz=np.meshgrid(x0+np.arange(nx)*STEP,z0+np.arange(nz)*STEP)
def near_line(ls,f=F):  # how far from each point of the grid to the nearest of some lines
    im=Image.new('L',(nx*f,nz*f),255);d=ImageDraw.Draw(im)
    for l in ls:d.line([((x-x0)/STEP*f,(z-z0)/STEP*f) for x,z in l],fill=0,width=1)
    a=np.asarray(im);return (nd.distance_transform_edt(a)*STEP/f)[::f,::f][:nz,:nx] if a.min()==0 else np.full(gx.shape,999.)
area=lambda *t:at(mask([line(q) for g,q in W if len(q)>3 and any(g.get(k)==v for k,v in t)]))
sand,pond=area(('natural','beach')),area(('natural','water'))
wood_=area(('natural','wood'),('landuse','forest'));farm=area(('landuse','meadow'),('landuse','farmland'),('landuse','farmyard'))
# --- the heights ---
tif=tifffile.imread(TIF).astype(float);RL=3600
to=lambda la,lo:[(-1-la)*RL-.5,(lo+91)*RL-.5]
R0,R1,C0,C1=700,1230,1760,2180;cut=tif[R0:R1,C0:C1].copy();rr,cc=np.mgrid[R0:R1,C0:C1];wx,wz=local(-1-(rr+.5)/RL,-91+(cc+.5)/RL);inb=(wx>x0)&(wx<x1)&(wz>z0)&(wz<z1);sea_=nd.map_coordinates(fine,[(wz-z0)/STEP*F,(wx-x0)/STEP*F],order=1,mode='nearest')<0
low=np.where((sea_&inb)|(cut<.8),np.nan,cut);idx=nd.distance_transform_edt(np.isnan(low),return_distances=False,return_indices=True);cut2=low[tuple(idx)];la,lo=world(gx,gz);q=to(la,lo)
real=nd.map_coordinates(cut2,[q[0]-R0,q[1]-C0],order=3,mode='nearest');h=np.maximum(real,.8)*SCALE
sy,sx=np.gradient(nd.gaussian_filter(h,2.),STEP);flat=smooth(.4,.15,np.hypot(sx,sy));h=h*(1-flat)+nd.gaussian_filter(h,1.3)*flat
sy,sx=np.gradient(nd.gaussian_filter(h,1.2),STEP);steep=np.hypot(sx,sy)
# old lava, broken and wrinkled, more so near the shore
h=h+(fbm(gx/22,gz/22,4)*.75+.35*np.abs(fbm(gx/9+4,gz/9,3)))*smooth(3,16,shore)*(1-.55*smooth(24,34,h))
# the Baroness's lookout: a small steep hill on the shore, which the survey hardly sees
LK=spot(-1.23118,-90.43992);d=np.hypot(gx-LK[0],gz-LK[1]);h=h+5.2*smooth(26,5,d)*smooth(0,7,shore)
lab,n_=nd.label(pond&(shore>0));LAG=spot(-1.2278,-90.4283)
for i in range(1,n_+1):
    m_=lab==i;big_p=m_.sum()>60;v=.5 if big_p else float(np.median(h[m_]))-.2;h[m_]=v
    if big_p:rim_=nd.distance_transform_edt(~m_)*STEP;h=np.where(~m_,h*smooth(0,26,rim_)+(v+.35+.03*rim_)*(1-smooth(0,26,rim_)),h)
h=np.where(shore>0,np.minimum(h,np.where(sand,.12+shore*.09,.3+shore*(.75+.4*vn(gx/13,gz/13))+.4*np.maximum(shore,0)**1.5)),np.where(shore>-3,-.02+.12*shore,-.38-np.minimum(-shore-3,40)*.14))
# --- the tracks ---
KEEP={'path':.9,'footway':.9,'track':1.1,'residential':1.3,'unclassified':1.4,'service':1.1,'tertiary':1.5,'primary':1.6};ways=[]
inbox=lambda l:l[(l[:,0]>x0+14)&(l[:,0]<x1-14)&(l[:,1]>z0+14)&(l[:,1]<z1-14)]
for t,q in W:
    y=t.get('highway')
    if y not in KEEP or len(q)<2:continue
    k=inbox(line(q))
    if len(k)<2:continue
    c=k.mean(0);D=math.dist(c,T_);long_=float(np.hypot(*np.diff(k,axis=0).T).sum())
    if y in('footway','service','track') and long_<(16 if D<90 else 12) and t.get('surface')!='gravel' :continue
    if D<95 and y=='track':continue
    ways.append([t.get('name') or '',y,k,None])
def even(l,s=1.5):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
allpts=np.concatenate([even(w[2]) for w in ways])
def nearest(x,z,far=0):
    d=np.hypot(allpts[:,0]-x,allpts[:,1]-z);d=np.where(d<far,1e9,d);return allpts[int(d.argmin())]
def lead(name,*pts):ways.append([name,'path',np.array(pts,float),None])
near_way=lambda x,z:(lambda P:tuple(map(float,P[int(np.hypot(P[:,0]-x,P[:,1]-z).argmin())])))(np.concatenate([even(w[2]) for w in ways]))
# The library's own: a path from the Baroness's lookout along the shore to Punta Cormorant, where in life one goes by boat.
ways.append(['To Punta Cormorant','path',np.array([spot(*p) for p in [(-1.23105,-90.44196),(-1.23160,-90.4412),(-1.23205,-90.4400),(-1.2320,-90.4384),(-1.2302,-90.4362),(-1.2279,-90.4338),(-1.2268,-90.4312),(-1.22635,-90.4294),(-1.2264052,-90.4283497)]]),None])
HOME=[(0.,4.),(-4.,6.),(-8.,7.6),(-12.,7.8),(-17.,6.6),(-21.,4.)];JUNCTION=[0,0]
bay=[w for w in ways if np.hypot(w[2][:,0],w[2][:,1]).min()<34];jn=list(map(float,near_way(*HOME[-1])));JUNCTION=[-9.6,7.8];print('nearest way',jn)
up=list(map(float,near_way(-13.,-14.)));print('nearest way up',up)
ways.append(['To the shelter','path',np.array(HOME+[jn],float),None]);ways.append(['To the shelter','path',np.array([(-9.6,7.8),(-12.2,4.),(-13.2,-1.),(-13.,-7.),(-13.,-14.),up],float),None])
P_={k:spot(*v) for k,v in {'norwegians':(-1.23760,-90.44905),'tube':(-1.2379,-90.44677),'baroness':(-1.23123,-90.43988),'cormorant':(-1.22535,-90.4281),'flamingos':(-1.22705,-90.4266),'turtles':(-1.2283,-90.42375),
 'fire':(-1.2560,-90.44660),'allieri':(-1.28822,-90.45030),'pajas':(-1.29520,-90.45775),'plain':(-1.3052,-90.4468),'asilo':(-1.31463,-90.45396),'cave':(-1.31388,-90.45383),'village':(-1.27405,-90.48885),'loberia':(-1.28340,-90.49275),'crown':(-1.2252,-90.42560)}.items()}
print('want',{k:[round(a) for a in v] for k,v in P_.items()})
_=[even(w[2]) for w in ways];main={len(ways)-1,len(ways)-2};grew=True
while grew:
    grew=False
    for i,l in enumerate(_):
        if i not in main and any(np.hypot(l[None,:,0]-_[j][:,None,0],l[None,:,1]-_[j][:,None,1]).min()<3.2 for j in main if (l.min(0)-4<_[j].max(0)).all() and (l.max(0)+4>_[j].min(0)).all()):main.add(i);grew=True
print('ways joined',len(main),'of',len(ways),[(w[0],w[1],w[2].mean(0).round()) for i,w in enumerate(ways) if i not in main]);ways=[w for i,w in enumerate(ways) if i in main]
for k,p in P_.items():
    q=near_way(*p);d=math.dist(p,q)
    if d>1.5:lead('To '+k,q,[(p[0]*2+q[0])/3,(p[1]*2+q[1])/3],p)
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
pad=lambda p:(np.abs(p[:,0])<5.2)&(p[:,1]>-3.4)&(p[:,1]<6.6)
tracks=[(w[0],w[1],even(w[2]),w[3]) for w in ways];tracks=[(n,k,(p if n=='To the shelter' else p[~pad(p)]),e) for n,k,p,e in tracks];tracks=[t for t in tracks if len(t[2])>1]
base=.25
def level(cx,cz,w,d,y,soft):
    global h
    e=np.maximum(np.maximum(np.abs(gx-cx)-w,0),np.maximum(np.abs(gz-cz)-d,0));k=smooth(soft,0,e)*(shore>-2);h=h*(1-k)+y*k
level(0,1.5,11,9,base,18)
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.);climb=np.zeros(h.shape,bool);soft=nd.gaussian_filter(h,1.5)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),5,mode='nearest');half=KEEP[k]
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/6)**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
        if k in('path','footway','steps'):climb[i0:i1,j0:j1]|=d<4
k=smooth(4.2,.9,road)*(shore>0);h=np.where(ww>1e-6,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
# (the beach by the shelter is laid by hand, and goes down into the sea)
inn=(np.abs(gx)<14.5)&(gz>-7)&(gz<17);h=np.where(inn,np.where(gz>8,base-.05-.75*np.maximum(gz-9.6,0)**2/9,base-.03),h);h=np.where((shore>0)&~inn,np.maximum(h,np.minimum(.5,.05+.12*shore)),h)
h=np.where(pond&(road>0),np.minimum(h,np.where(np.hypot(gx-LAG[0],gz-LAG[1])<60,.5,h)),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);edge=(gx>x0+12)&(gx<x1-12)&(gz>z0+12)&(gz<z1-12)
ok=(shore>.8)&edge&~(pond&(road>1))&((steep<.8)|(road<np.where(climb,1.8,1.3)));names=nd.label(ok,np.ones((3,3)))[0];walk=names==names[int(round((-8-z0)/STEP)),int(round((4-x0)/STEP))]
n1=fbm(gx/60+4,gz/60,4);n2=fbm(gx/13,gz/13+8,3)
# Dry and grey below; green above, where the garua lies: the wood gives way to it between two hundred and three hundred metres.
green=smooth(23,33,h+6*n1);farms=np.where(farm,1.,0);woods=(.25+.75*smooth(.3,.7,nd.gaussian_filter(wood_.astype(float),7)+.3*n1+.15*n2))*green*(1-farms)
rock=np.maximum(smooth(.6,1.1,steep+.3*n2),smooth(4.2,1.,shore)*(~sand));rock=np.maximum(rock,smooth(.22,.5,n2+.4*n1)*.75*smooth(12,4,h))
lawn=np.clip(farms*1.,0,1)
# --- the houses ---
want={**P_};want['village']=(P_['village'][0],P_['village'][1]);want['pajas']=P_['pajas']
kept=[];found=[]
for t,q in W:
    if t.get('building') and len(q)>3:
        l=line(q)[:-1];c=l.mean(0);s_=np.roll(l,-1,0)-l;L=np.hypot(*s_.T);i=int(L.argmax());a=math.atan2(s_[i][1],s_[i][0]);u_=np.array([math.cos(a),math.sin(a)]);v=np.array([-u_[1],u_[0]]);found.append([*map(float,c),float(np.ptp(l@u_)),float(np.ptp(l@v)),a,t.get('name','')])
RP=np.concatenate([p for n,k,p,e in tracks]);rng2=np.random.default_rng(1832)
def face(x,z,a):  # the side of a house that looks at the nearest road
    P=RP[np.hypot(RP[:,0]-x,RP[:,1]-z).argmin()];b=math.atan2(P[0]-x,P[1]-z);y=-a;return min((y+i*math.pi/2 for i in range(4)),key=lambda v:abs(math.remainder(v-b,2*math.pi)))
# The houses are where they are, as many as there is room for, each larger than it should be.
for x,z,w,d,a,n in sorted(found,key=lambda q:(0 if 'Iglesia' in q[5] else 1,-min(q[2]*q[3],60))):
    if not(x0+18<x<x1-18 and z0+18<z<z1-18) or math.hypot(x,z)<60 or w*d<.35:continue
    D=math.dist((x,z),T_);church='Iglesia' in n;k_=3 if church else 2 if D>150 else int(rng2.random()*2)
    W_,D_=(5.6,4.4) if church else (5.0+1.4*rng2.random(),4.0) if k_==2 else (4.2+1.4*rng2.random(),3.6);y=face(x,z,a);pt=np.array([[x,z]])
    gap=float(sample(road,pt)[0]);dx_,dz_=math.sin(y),math.cos(y)
    if gap<D_/2+.4:x-=dx_*(D_/2+.5-gap);z-=dz_*(D_/2+.5-gap);pt=np.array([[x,z]])
    if sample(road,pt)[0]<D_/2+.1 or sample(shore,pt)[0]<3.2 or sample(steep,pt)[0]>.6:continue
    if any(math.dist((x,z),k[:2])<(W_/2+max(k[2],k[3])/2)*1.12 for k in kept) or any(math.dist((x,z),v)<W_/2+2.5 for v in want.values()):continue
    kept.append([round(x,2),round(z,2),round(W_,2),round(D_,2),round(math.remainder(y,2*math.pi),3),n,k_])
print('village',sum(math.dist(k[:2],T_)<110 for k in kept),'church',[k for k in kept if k[6]==3])
hd=np.full(h.shape,99.);walls=[]
for x,z,w,d,*_ in kept:
    q=np.hypot(gx-x,gz-z)-max(w,d)/2;hd=np.minimum(hd,q);v=float(sample(h,np.array([[x,z]]))[0]);k=smooth(2.6,.5,q);h=h*(1-k)+v*k
allowed=nd.binary_erosion(walk);stands={}
for k_,(x,z) in want.items():
    m=np.where(allowed,np.hypot(gx-x,gz-z),1e9)
    if m.min()>5:m=np.where(walk,np.hypot(gx-x,gz-z),1e9)
    i,j=np.unravel_index(m.argmin(),m.shape);stands[k_]=[float(gx[i,j]),float(gz[i,j])]
    if m[i,j]>5:print('  far to',k_,round(float(m[i,j]),1))
if SEE:
    lit=np.clip(.6+(sx*.6+sy*.5)*.5,.1,1.1);c=np.stack([90+70*rock,120-20*rock-45*woods,60+40*rock],-1)*lit[...,None]*1.3;c=np.where((shore>0)[...,None],c,[40,70,100]);c=np.where((walk|(shore<=0))[...,None],c,c*.62);f=4
    im=Image.fromarray(np.uint8(np.clip(c,0,255))).resize((nx*f,nz*f),1);dr=ImageDraw.Draw(im);q=lambda x,z:((x-x0)/STEP*f,(z-z0)/STEP*f)
    for n,k_,p,_ in tracks:dr.line([q(*a) for a in p],fill=(240,200,130) if k_ not in('path','footway','steps') else (255,120,90),width=2)
    for x,z,l,a,t_ in walls:dr.line([q(x-math.cos(a)*l/2,z-math.sin(a)*l/2),q(x+math.cos(a)*l/2,z+math.sin(a)*l/2)],fill=(255,255,255) if t_>2 else (190,190,190))
    for a in kept:x,y=q(a[0],a[1]);dr.rectangle([x-5,y-4,x+5,y+4],fill=[(255,255,255),(90,60,60),(40,40,140),(200,60,40),(255,200,0),(0,200,255),(200,60,40),(255,255,120),(120,255,120),(255,220,220),(220,220,255)][a[6]])
    for n,(x,z) in stands.items():x,y=q(x,z);dr.ellipse([x-4,y-4,x+4,y+4],fill=(255,0,255));dr.text((x+6,y-6),n,fill=(255,255,255))
    x,y=q(0,0);dr.rectangle([x-8,y-6,x+8,y+6],outline=(255,240,0));im.save(SEE+'/plan2.png')
print('grid',nx,nz,'highest',h.max(),'walkable',round(float(walk.sum()/(shore>0).sum()),2),'houses',len(kept),'of',len(found))
# --- signposts: where the ways to them part ---
pts=[];link={};own_=[]
def join(a,b):d=math.dist(pts[a],pts[b]);link.setdefault(a,{})[b]=d;link.setdefault(b,{})[a]=d
for n,k,p,e in tracks:
    first=len(pts);own_+=[first]*len(p);pts+= [tuple(map(float,q)) for q in p]
    for i in range(first+1,len(pts)):join(i-1,i)
P0=np.array(pts);bins={}
for i,q in enumerate(pts):bins.setdefault((int(q[0]//4),int(q[1]//4)),[]).append(i)
for i,q in enumerate(pts):
    c=(int(q[0]//4),int(q[1]//4))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for j in bins.get((c[0]+a,c[1]+b),[]):
                if j>i and (own_[j]!=own_[i] or j>i+3) and math.dist(q,pts[j])<2.6:join(i,j)
hub=[int(np.hypot(P0[:,0]-HOME[0][0],P0[:,1]-HOME[0][1]).argmin())];gate=int(np.hypot(P0[:,0]-JUNCTION[0],P0[:,1]-JUNCTION[1]).argmin())
def ways_to(x,z):
    s_=int(np.where(P0[:,0]==P0[:,0],np.hypot(P0[:,0]-x,P0[:,1]-z),9).argmin());D={s_:float(np.hypot(*(P0[s_]-[x,z])))};nxt={};Q=[(D[s_],s_)]
    while Q:
        d,i=heapq.heappop(Q)
        if d>D[i]:continue
        for j,w in link.get(i,{}).items():
            if d+w<D.get(j,1e9):D[j]=d+w;nxt[j]=i;heapq.heappush(Q,(d+w,j))
    return D,nxt
routes={k:ways_to(*v) for k,v in stands.items()};
def heading(i,nxt):
    j=i;t=0
    while j in nxt and t<7:t+=math.dist(pts[j],pts[nxt[j]]);j=nxt[j]
    return math.atan2(pts[j][0]-pts[i][0],pts[j][1]-pts[i][1]) if t>1 else None
used=set()
for k_,(D,nxt) in routes.items():
    i=hub[0]
    while i in nxt:used.add(i);i=nxt[i]
cand=[]
for i in used:
    if math.dist(pts[i],JUNCTION)<26:continue
    H_=[a for k_ in routes if (a:=heading(i,routes[k_][1])) is not None];n=[]
    for a in H_:
        if all(abs(math.remainder(a-b,2*math.pi))>.7 for b in n):n.append(a)
    if len(n)>=3:cand.append((len(n),i))
posts=[[*pts[gate],gate]];cand.sort(key=lambda c:(-c[0],routes['village'][0].get(c[1],0)))
for n,i in cand:
    if all(math.dist(pts[i],q[:2])>62 for q in posts):posts.append([*pts[i],i])
signs=[]
for x,z,i in posts:
    arms=[]
    for k_,(D,nxt) in routes.items():
        a=heading(i,nxt)
        if a is None:continue
        for arm in arms:
            if abs(math.remainder(arm[0]-a,2*math.pi))<.5:arm[1].append([k_,round(D[i])]);break
        else:arms.append([round(a,2),[[k_,round(D[i])]]])
    a=heading(i,ways_to(0,0)[1])
    
    for arm in arms:arm[1].sort(key=lambda q:q[1])
    # beside the track, not on it
    best=max(((min(np.hypot(P0[:,0]-(x+math.sin(t)*2.6),P0[:,1]-(z+math.cos(t)*2.6))),t) for t in np.arange(0,6.28,.4)));signs.append([round(x+math.sin(best[1])*2.6,1),round(z+math.cos(best[1])*2.6,1),arms,None if a is None else round(a,2)])
print('stands',stands);print('from the square',{k:round(D.get(hub[0],-1)) for k,(D,n) in routes.items()});print('signs',len(signs),[(q[0],q[1],[len(a[1]) for a in q[2]]) for q in signs])
# --- what grows: palo santo, leafless and grey, on all the dry side; prickly pears among it; and scalesia, the daisy that grew into a tree, above ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-4.5 for v in stands.values()]+[np.hypot(gx-q[0],gz-q[1])-1.8 for q in signs])
bare=(np.maximum(np.abs(gx)-15,np.maximum(-gz-9,gz-40))>0)
T=[];cells={}
def plant(x,z,k,s,gap):
    if not(x0+4<x<x1-4 and z0+4<z<z1-4):return
    c=(int(x//12),int(z//12))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for X,Z in cells.get((c[0]+a,c[1]+b),[]):
                if math.hypot(X-x,Z-z)<gap:return
    P_=np.array([[x,z]])
    if sample(road,P_)[0]<1.2 or sample(hd,P_)[0]<.9 or sample(clear,P_)[0]<0 or not bare[int(round((z-z0)/STEP)),int(round((x-x0)/STEP))]:return
    cells.setdefault(c,[]).append((x,z));T.append([x,z,k,s])
r2=np.random.default_rng(1774)
for u,v,q,s_ in r2.random((64000,4)):
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP))
    if shore[i,j]<5 or steep[i,j]>1.1 or sand[i,j] or pond[i,j]:continue
    town=math.dist((x,z),T_)<95
    if green[i,j]>.5:
        if q<.75*woods[i,j]+.05-.04*farms[i,j]:plant(x,z,1,.7+.5*s_,3.4)
    elif q<(.10 if town else .13):plant(x,z,2,.65+.6*s_,7)
    elif q<(.16 if town else .5*(1-.5*rock[i,j])):plant(x,z,0,.6+.55*s_,4.2)
from collections import Counter
print('plants',len(T),Counter(t[2] for t in T))
# --- the ground from above, the low sun in it ---
PXM=.8;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(a,GI,order=o,mode='nearest').astype(np.float32);X=(X+x0).astype(np.float32);Z=(Z+z0).astype(np.float32)
Hs=up(nd.gaussian_filter(h,.6),3);RO=up(np.minimum(road,30));RK=up(rock.astype(float));WD=up(woods);LW=up(lawn);SN=up(sand.astype(float));GR=up(green);PD=up(pond.astype(float));CL_=up(climb.astype(float))
big=lambda a:nd.map_coordinates(a.astype(np.float32),[(Z-z0)/STEP*F,(X-x0)/STEP*F],order=1,mode='nearest').astype(np.float32);SH=big(fine)
# the roads are painted from their own lines: on the ground's four-metre squares a footpath is lost between two points
for half_ in sorted(set(KEEP.values())):
    dry=np.ones((gh,gw),bool)
    for n,k,p,e in tracks:
        if KEEP[k]!=half_:continue
        L_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t_=np.arange(0,L_[-1],PXM*.7);i_=((np.interp(t_,L_,p[:,1])-z0)/PXM).astype(int);j_=((np.interp(t_,L_,p[:,0])-x0)/PXM).astype(int);o_=(i_>=0)&(j_>=0)&(i_<gh)&(j_<gw);dry[i_[o_],j_[o_]]=False
    if not dry.all():RO=np.minimum(RO,nd.distance_transform_edt(dry)*PXM-half_)
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(274);sunv=(-math.sin(B),math.cos(B));ALT=math.radians(12)
R=Hs+.2*f1*(1+3*RK)+.09*f2*(1+3*RK);dz,dx=np.gradient(R,PXM);nrm=1/np.sqrt(1+dx*dx+dz*dz);lit=np.clip((-dx*sunv[0]*math.cos(ALT)-dz*sunv[1]*math.cos(ALT)+math.sin(ALT))*nrm,0,1.2)
lit=np.minimum(1.02,lit*2.45)
canopy=np.zeros_like(Hs);yy,xx=(Z-z0)/PXM,(X-x0)/PXM
for x,z,k,s_ in T:
    r=[1.1,1.7,.7][k]*s_;cx,cz=(x-x0-sunv[0]*r*.9)/PXM,(z-z0-sunv[1]*r*.9)/PXM;q=int(r*1.8/PXM)+1;i0,i1,j0,j1=max(0,int(cz)-q),min(gh,int(cz)+q+1),max(0,int(cx)-q),min(gw,int(cx)+q+1)
    if i0<i1 and j0<j1:d=np.hypot(xx[i0:i1,j0:j1]-cx,yy[i0:i1,j0:j1]-cz)*PXM/(r*1.4);canopy[i0:i1,j0:j1]=np.maximum(canopy[i0:i1,j0:j1],smooth(1.05,.35,d+.3*f2[i0:i1,j0:j1]))
for x,z,w,d,a,*_ in kept:  # a house's shadow, away from the sun
    r=max(w,d)*.62;cx,cz=x-sunv[0]*2.4,z-sunv[1]*2.4;q=int(9/PXM);i,j=int((cz-z0)/PXM),int((cx-x0)/PXM);s=np.s_[max(0,i-q):i+q,max(0,j-q):j+q];dd=np.hypot(X[s]-cx,Z[s]-cz);canopy[s]=np.maximum(canopy[s],smooth(r*1.25,r*.7,dd))
shade=np.zeros_like(Hs);t=1.5;small=Hs[::2,::2];sh2=np.zeros_like(small)
while t<220:
    q=nd.shift(small,(-sunv[1]*t/PXM/2,-sunv[0]*t/PXM/2),order=0,mode='nearest')-(small+t*math.tan(ALT));sh2=np.maximum(sh2,smooth(-.2-.01*t,.5+.02*t,q));t*=1.09;t+=.8
shade=nd.zoom(sh2,2,order=1)[:gh,:gw];shade=np.pad(shade,((0,gh-shade.shape[0]),(0,gw-shade.shape[1])),mode='edge')
sunlit=lit*(1-shade);hollow=np.clip((nd.gaussian_filter(Hs,14)-Hs)*.13,-.18,.3)
C=lambda *c:np.array(c,np.float32);mix=lambda a,b,t:a+(b-a)*t[...,None].astype(np.float32);flat=lambda c:np.broadcast_to(c,(gh,gw,3))
# below, red-brown earth and grey lava between bare trees; above, ferns and grass
dry_=mix(flat(C(98,86,70)),C(122,104,82),smooth(-.3,.4,f1+.5*f3));dry_=mix(dry_,C(84,82,78),smooth(.0,.4,f3-.4*f1)*.6);dry_=mix(dry_,C(118,112,84),smooth(.1,.5,f2-.3*f3)*.45)
wet_=mix(flat(C(70,92,44)),C(98,110,54),smooth(-.3,.35,f1+.6*f3));field=mix(flat(C(92,116,50)),C(118,126,60),smooth(-.3,.4,f3+.4*f1));under_=mix(flat(C(48,60,34)),C(66,70,40),smooth(-.3,.3,f1+.4*f3))
wet_=mix(wet_,field,np.clip(LW,0,1)*.9);wet_=mix(wet_,under_,np.clip(WD*1.1+.3*f1-.1,0,1));col=mix(dry_,wet_,np.clip(GR*1.15+.2*f1*(GR>.03)*(GR<.97),0,1))
stone=mix(flat(C(48,46,46)),C(84,78,74),smooth(-.35,.45,f1+.5*f3));stone=mix(stone,C(98,66,52),smooth(.1,.5,f3+.3*f1)*.5*smooth(3,8,Hs));col=mix(col,stone,smooth(.3,.75,RK+.4*f1))
# three beaches of three colours: brown at the post office, green with olivine and white, either side of Punta Cormorant; and the village's is black
bz=lambda k,r:smooth(r,r*.6,np.hypot(X-P_[k][0],Z-P_[k][1]));SN=np.maximum(SN,smooth(34,22,np.hypot(X-P_['cormorant'][0],Z-P_['cormorant'][1])+3*f1)*smooth(13,8,SH+2*f1));sc=flat(C(128,108,82));sc=mix(sc,C(98,116,60),bz('cormorant',60));sc=mix(sc,C(214,206,186),bz('turtles',60));col=mix(col,sc*(1+.05*f2)[...,None],smooth(.35,.65,SN+.15*f1))
col=mix(col,C(58,54,52),smooth(.4,.7,bz('village',46)*smooth(7,3,SH)))
foot=mix(flat(C(150,128,100)),C(158,130,96),np.clip(CL_,0,1));col=mix(col,foot,smooth(.55,-.35,RO+.28*f1+.12*f2)*.9);col=col*(1+.16*f2+.10*f1)[...,None]
amb,warm=C(.50,.50,.60),C(1.0,.78,.55);col=col*(amb*(1-hollow)[...,None]*(1-.3*canopy)[...,None]+warm*(sunlit*(1-.55*canopy))[...,None]*1.1)
col=mix(col,C(134,112,104),smooth(.42,.6,PD));under=mix(flat(C(40,44,42)),C(74,74,62),smooth(-.1,.2,f1));col=np.where((SH<0)[...,None],under*(1+.15*f1)[...,None],col)
lum=nd.gaussian_filter(amb.mean()*(1-hollow)+warm.mean()*sunlit,3);light=nd.map_coordinates(lum,[(gz-z0)/PXM,(gx-x0)/PXM],order=1,mode='nearest')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/galapagos',exist_ok=True);img.save('assets/galapagos/ground.jpg',quality=70,optimize=True,progressive=True)
# --- the rest of the island, coarsely ---
fs=32.;fx0,fz0=-1296.,-1584.;fnx,fnz=86,72;gX,gZ=np.meshgrid(fx0+np.arange(fnx)*fs,fz0+np.arange(fnz)*fs);la,lo=world(gX,gZ)
far=nd.map_coordinates(nd.maximum_filter(np.where(tif<1,0,tif),3),to(la,lo),order=1,mode='constant')*SCALE
rim=(gX>x0-fs)&(gX<x1+fs)&(gZ>z0-fs)&(gZ<z1+fs);far=np.where(far<.5,-30,far);far=np.where(rim&(far>0),far-3.4,far);ins=(gX>x0+fs*1.2)&(gX<x1-fs*1.2)&(gZ>z0+fs*1.2)&(gZ<z1-fs*1.2);far=np.where(ins,-30,far)
# --- all that galapagos-land.js reads ---
info={'nx':nx,'nz':nz,'step':STEP,'x0':x0,'z0':z0,'square':base,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':TURN,'trees':len(T),'houses':kept,'spots':stands,'signs':signs,'home':HOME,
 'at':{k:[round(v,2) for v in p] for k,p in P_.items()},'devils':[round(v,1) for v in spot(-1.2162,-90.4231)],'pitch':[round(v,1) for v in spot(-1.23540,-90.44865)],'champion':[round(v,1) for v in spot(-1.2378,-90.3848)],'lagoon':[round(v,1) for v in LAG],'town':[round(v,1) for v in T_],'far':{'nx':fnx,'nz':fnz,'step':fs,'x0':fx0,'z0':fz0},
 'tracks':[[n,k,[[round(float(a),1),round(float(b),1)] for a,b in p[::4]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
ground=np.where((np.abs(gx)<15)&(gz>-8)&(gz<17),0,np.clip(255*(1-.8*rock)*smooth(.3,1.8,road)*smooth(1.5,5,shore)*smooth(-.5,1.2,hd)*(1-.9*sand)*(~pond)*(.16+.84*green),0,255)).astype(np.uint8)
seen=np.where(pond&(np.hypot(gx-LAG[0],gz-LAG[1])<90),6,shore)
dist=np.clip(128+seen*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,127)*256).astype('<i2').tobytes() if h.max()<127 else None
if body is None:
    info['tall']=128;head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4);body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,250)*128).astype('<i2').tobytes()
body+=np.array([[ (t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
body+=b' '*(-len(body)%2)+np.round(far*32).astype('<i2').tobytes()
gz2=gzip.compress(body,9,mtime=0);open('assets/galapagos/land.bin.gz','wb').write(gz2);print('land',len(body),len(gz2),'ground',img.size,os.path.getsize('assets/galapagos/ground.jpg'),'far highest',far.max())
if SEE:img.save(SEE+'/ground2.png')
# --- the sky: a dry evening, the sun low in the west. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.05)**2);low=C(196,176,166)+(C(252,186,112)-C(196,176,166))*warmth[...,None];mid=C(138,146,168);high=C(58,74,112)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(-.04,.36,c1+.25*c2-.02)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.4)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.2+.3*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.8);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/galapagos/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/galapagos/sky.jpg'))
