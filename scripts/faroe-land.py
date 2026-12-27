#!/usr/bin/env python3
"""Makes the south of Streymoy for faroe-land.js, a seventh of its real size: from Kirkjubøur, where the farmhouse stands, over the hill by the old
footpaths to Tórshavn, and round by Velbastaður, with Hestur, Koltur, Sandoy and Nólsoy coarsely beyond. Two places are drawn larger than the rest,
or their houses would be no bigger than boxes: Kirkjubøur and the old town about Tinganes, each spread from its middle (`lens`). Run by hand:
  python3 -I scripts/faroe-land.py <folder with the height tiles> <OpenStreetMap table> [preview folder]
It wants numpy, scipy, pillow, tifffile and imagecodecs. The tiles are Copernicus_DSM_COG_10_N61_00_W007_00_DEM.tif, N62_00_W007, N61_00_W008 and
N62_00_W008 (heights every 30 m, from copernicus-dem-30m.s3.amazonaws.com), saved as N61.tif, N62.tif, W8.tif and W8b.tif; the table is
api.openstreetmap.org/api/0.6/map.json for -6.87,61.93,-6.73,62.03 in pieces, put together. It writes assets/faroe: land.bin.gz (as
scripts/tristan-land.py does), ground.jpg (the ground from above, the evening sun in it) and sky.jpg. x and z are from the middle of the roykstova;
its yard looks down the fjord, ten degrees west of south, so the ground is turned by as much. Heights: (c) DLR e.V. 2010-2014 and (c) Airbus Defence
and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast, roads, walls and houses: (c)
OpenStreetMap contributors, ODbL 1.0."""
import sys,json,math,gzip,os,heapq
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
import tifffile
TIFS,OSM=sys.argv[1:3];SEE=sys.argv[3] if len(sys.argv)>3 else None
SCALE=1/7;STEP=4.;LAT,LON=61.95192,-6.79278;A=math.radians(10);cA,sA=math.cos(A),math.sin(A);TURN=math.atan2(-sA,-cA)
MX=111320*math.cos(math.radians(61.98));MY=111440.
def flat_(lat,lon):
    e,s=(np.asarray(lon,float)-LON)*MX*SCALE,-(np.asarray(lat,float)-LAT)*MY*SCALE;return e*cA+s*sA,-e*sA+s*cA
# A place drawn larger: everything stands `K` metres further from its middle, those near by in the measure of how near they are.
class lens:
    def __init__(s,c,K,a):s.c=c;s.r=np.r_[0,np.geomspace(.01,60000,6000)];s.R=s.r+K*(1-np.exp(-s.r/a))
    def go(s,x,z,a,b):dx,dz=x-s.c[0],z-s.c[1];r=np.hypot(dx,dz);k=np.where(r<1e-9,b[1]/a[1],np.interp(r,a,b)/np.maximum(r,1e-9));return s.c[0]+dx*k,s.c[1]+dz*k
    def out(s,x,z):return s.go(x,z,s.r,s.R)
    def back(s,x,z):return s.go(x,z,s.R,s.r)
FARM=lens((0.,0.),40.,11.);TOWN=lens(tuple(map(float,FARM.out(*flat_(62.0086,-6.7700)))),46.,24.);O=TOWN.out(0.,0.)
def local(lat,lon):
    x,z=TOWN.out(*FARM.out(*flat_(lat,lon)));return x-O[0],z-O[1]
def world(x,z):
    x,z=FARM.back(*TOWN.back(np.asarray(x,float)+O[0],np.asarray(z,float)+O[1]));e,s=x*cA-z*sA,x*sA+z*cA;return LAT-s/SCALE/MY,LON+e/SCALE/MX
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
T_=spot(62.0086,-6.7700);print('Tórshavn at',T_,'Velbastaður at',spot(61.98223,-6.85576))
x0,x1,z0,z1=-664.,200.,-1168.,100.;nx,nz=int((x1-x0)/STEP)+1,int((z1-z0)/STEP)+1
loose=[line(q) for t,q in W if t.get('natural')=='coastline' and not all(o<-6.858 and a<61.972 for a,o in q)];pieces=[]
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
# (the coast is cut by the table's edges to the west and north, and closed to the north: the land lies between)
def closed(c):
    if np.hypot(*(c[0]-c[-1]))<1:return c
    return np.concatenate([c,[[c[-1][0],-6000],[c[0][0],-6000]]])
print('coast',[(len(c),c[0].round(),c[-1].round()) for c in pieces])
m=mask([closed(c) for c in pieces]);fine=(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*STEP/F;shore=at(fine)
gx,gz=np.meshgrid(x0+np.arange(nx)*STEP,z0+np.arange(nz)*STEP)
def near_line(ls,f=F):  # how far from each point of the grid to the nearest of some lines
    im=Image.new('L',(nx*f,nz*f),255);d=ImageDraw.Draw(im)
    for l in ls:d.line([((x-x0)/STEP*f,(z-z0)/STEP*f) for x,z in l],fill=0,width=1)
    a=np.asarray(im);return (nd.distance_transform_edt(a)*STEP/f)[::f,::f][:nz,:nx] if a.min()==0 else np.full(gx.shape,999.)
area=lambda *t:at(mask([line(q) for g,q in W if len(q)>3 and any(g.get(k)==v for k,v in t)]))
sand,wet,pond=area(('natural','beach')),area(('natural','wetland')),area(('natural','water'))
wood_=area(('natural','wood'),('landuse','forest'));fair=area(('leisure','pitch'),('leisure','park'),('leisure','golf_course'));grass_=area(('landuse','meadow'),('landuse','farmland'),('landuse','grass'))
# --- the heights ---
rd=lambda n:tifffile.imread(f'{TIFS}/{n}.tif').astype(float);tif=np.hstack([np.vstack([rd('W8b'),rd('W8')]),np.vstack([rd('N62'),rd('N61')])]);RL,CL=3600,tif.shape[1]//2
to=lambda la,lo:[(63-la)*RL-.5,(lo+8)*CL-.5]
R0,R1,C0,C1=3380,3960,CL+100,CL+620;cut=tif[R0:R1,C0:C1].copy();rr,cc=np.mgrid[R0:R1,C0:C1];wx,wz=local(63-(rr+.5)/RL,-8+(cc+.5)/CL);inb=(wx>x0)&(wx<x1)&(wz>z0)&(wz<z1);sea_=nd.map_coordinates(fine,[(wz-z0)/STEP*F,(wx-x0)/STEP*F],order=1,mode='nearest')<0
low=np.where((sea_&inb)|(cut<.8),np.nan,cut);idx=nd.distance_transform_edt(np.isnan(low),return_distances=False,return_indices=True);cut2=low[tuple(idx)];la,lo=world(gx,gz);q=to(la,lo)
real=nd.map_coordinates(cut2,[q[0]-R0,q[1]-C0],order=3,mode='nearest');h=np.maximum(real,.8)*SCALE
# (the satellite sees roofs: where it is not steep the ground is smoothed)
sy,sx=np.gradient(nd.gaussian_filter(h,2.),STEP);flat=smooth(.45,.15,np.hypot(sx,sy));h=h*(1-flat)+nd.gaussian_filter(h,1.6)*flat
sy,sx=np.gradient(nd.gaussian_filter(h,1.2),STEP);steep=np.hypot(sx,sy)
# The islands are laid down in beds of basalt, one on another, and every hillside goes up in steps: a wall of rock, a shelf of grass.
BED=4.6;w_=h/BED+.35*vn(gx/90,gz/90);st=(np.floor(w_)+smooth(.45,.95,w_-np.floor(w_))-w_)*BED;h=h+st*.62*smooth(.16,.42,steep)*smooth(2,10,shore)
h=h+fbm(gx/24,gz/24,4)*.55*smooth(3,14,shore)*(.4+1.2*smooth(.3,.9,steep))
streams=[line(q) for g,q in W if g.get('waterway') in('stream','river') and len(q)>1 and not g.get('tunnel')];gulch=near_line(streams);h=h-.7*smooth(3.4,.6,gulch)*smooth(1,6,shore)
lab,n_=nd.label(pond&(shore>0))
for i in range(1,n_+1):m_=lab==i;h[m_]=np.median(h[m_])-.2
cliff=smooth(5,12,nd.gaussian_filter(h,2.))
# the land goes down to the sea over ledges of rock
h=np.where(shore>0,np.minimum(h,.3+shore*(1.6+.9*vn(gx/13,gz/13))+.4*np.maximum(shore,0)**1.5),-.35-np.minimum(-shore,40)*.17)
# --- the tracks ---
KEEP={'path':.9,'footway':1.,'pedestrian':1.2,'steps':.9,'track':1.3,'residential':1.3,'unclassified':1.4,'service':1.1,'secondary':1.8,'tertiary':1.7,'primary':1.9};ways=[]
inbox=lambda l:l[(l[:,0]>x0+14)&(l[:,0]<x1-14)&(l[:,1]>z0+14)&(l[:,1]<z1-14)]
BUILT=lambda p:p[1]<-690  # Tórshavn and what has grown round it: of its streets only the great ones, and those of the old town
for t,q in W:
    y=t.get('highway')
    if y not in KEEP or len(q)<2 or t.get('tunnel')=='yes' or t.get('service') in('driveway','parking_aisle') or t.get('footway') in('sidewalk','crossing'):continue
    k=inbox(line(q))
    if len(k)<2:continue
    c=k.mean(0);D=math.dist(c,T_);near_=math.hypot(*c)<46;long_=float(np.hypot(*np.diff(k,axis=0).T).sum())
    if BUILT(c):
        if D<66:
            if y=='service' or y in('footway','path','steps') and long_<9 and t.get('name')!='Gongin':continue
        elif y not in('primary','secondary','tertiary') and not(y=='path' and long_>60):continue
    elif y in('service','footway') and not near_ or near_ and long_<7:continue
    ways.append([t.get('name') or '',y,k,None])
def even(l,s=1.5):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
allpts=np.concatenate([even(w[2]) for w in ways])
def nearest(x,z,far=0):
    d=np.hypot(allpts[:,0]-x,allpts[:,1]-z);d=np.where(d<far,1e9,d);return allpts[int(d.argmin())]
# only what can be walked to from the yard: a road that touches none of the others leads nowhere
_=[even(w[2]) for w in ways];main={int(np.argmin([np.hypot(l[:,0],l[:,1]-16).min() for l in _]))};grew=True
while grew:
    grew=False
    for i,l in enumerate(_):
        if i not in main and any(np.hypot(l[None,:,0]-_[j][:,None,0],l[None,:,1]-_[j][:,None,1]).min()<2.2 for j in main if (l.min(0)-3<_[j].max(0)).all() and (l.max(0)+3>_[j].min(0)).all()):main.add(i);grew=True
print('roads joined',len(main),'of',len(ways));ways=[w for i,w in enumerate(ways) if i in main]
near_way=lambda x,z:(lambda P:tuple(map(float,P[int(np.hypot(P[:,0]-x,P[:,1]-z).argmin())])))(np.concatenate([even(w[2]) for w in ways]))
def lead(name,*pts):ways.append([name,'path',np.array(pts,float),None])
P_={k:spot(*v) for k,v in {'church':(61.95163,-6.7932),'cathedral':(61.95185,-6.79215),'likhus':(61.95152,-6.7899),'cave':(61.95285,-6.78915),'islet':(61.95135,-6.7947),'ferry':(61.96243,-6.8186),'velbastadur':(61.98223,-6.8555),'porkeris':(61.97640,-6.7858),
 'reynsmulalag':(61.9958,-6.8135),'kongavardi':(61.98808,-6.80046),'argir':(61.9962,-6.7712),'tinganes':(62.00760,-6.76855),'havnarkirkja':(62.00950,-6.77110),'library':(62.01060,-6.77300),'skansin':(62.00788,-6.76323)}.items()}
print('want',{k:[round(a) for a in v] for k,v in P_.items()})
JUNCTION=[0.,14.];jn=list(map(float,near_way(0,15)));print('nearest way to the gate',jn)
ways.append(['To the yard','path',np.array([[0,6.6],[0,10.],JUNCTION,jn],float),None])
for k,p in P_.items():
    q=near_way(*p);d=math.dist(p,q)
    if d>1.5:lead('To '+k,q,[(p[0]*2+q[0])/3,(p[1]*2+q[1])/3],p)
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
pad=lambda p:(np.abs(p[:,0])<6.6)&(p[:,1]>-5.4)&(p[:,1]<6.6)
tracks=[(w[0],w[1],even(w[2]),w[3]) for w in ways];tracks=[(n,k,(p if n=='To the yard' else p[~pad(p)]),e) for n,k,p,e in tracks];tracks=[t for t in tracks if len(t[2])>1]
# the farm stands level, a little over the shore; so do the church and the cathedral beside it
hs=float(np.median(h[(np.abs(gx)<8)&(np.abs(gz)<8)]));base=max(2.5,round(hs*4)/4);print('the farm lay at',hs)
def level(cx,cz,w,d,y,soft):
    global h
    e=np.maximum(np.maximum(np.abs(gx-cx)-w,0),np.maximum(np.abs(gz-cz)-d,0));k=smooth(soft,0,e)*(shore>-2);h=h*(1-k)+y*k
level(0,1,9.5,9.5,base,16);level(*P_['cathedral'],9,6,base-.1,8);level(*P_['church'],7,5,base-.55,7)
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.);climb=np.zeros(h.shape,bool);soft=nd.gaussian_filter(h,1.5)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),5,mode='nearest');half=KEEP[k]
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/6)**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
        if k in('path','footway','steps'):climb[i0:i1,j0:j1]|=d<4
k=smooth(4.2,.9,road)*(shore>0);h=np.where(ww>1e-6,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
inn=(np.abs(gx)<8.2)&(gz>-6.4)&(gz<8.2);h=np.where(inn,base-.03,h);h=np.where(shore>0,np.maximum(h,.1),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);edge=(gx>x0+12)&(gx<x1-12)&(gz>z0+12)&(gz<z1-12)
ok=(shore>.8)&edge&~pond&((steep<.8)|(road<np.where(climb,1.8,1.3)));names=nd.label(ok,np.ones((3,3)))[0];walk=names==names[int(round((12-z0)/STEP)),int(round(-x0/STEP))]
n1=fbm(gx/60+4,gz/60,4);n2=fbm(gx/13,gz/13+8,3);deep_=smooth(-.4,-2.2,h-nd.gaussian_filter(h,9))
# the infield, manured and mown, lies about each village inside its wall; all above is outfield, rough and wet, and over it bare fell
V_=[(0,0,64),(*spot(61.9545,-6.7995),52),(*spot(61.98284,-6.85522),96),(*spot(61.9775,-6.8385),60)];infield=np.clip(sum(smooth(1.05,.75,np.hypot(gx-a,(gz-b)*1.15)/r+.18*n1) for a,b,r in V_),0,1)*smooth(.75,.4,steep)*smooth(24,14,h)
fell=smooth(30,44,h+9*n1);woods=np.where(wood_,1.,0)*smooth(3,9,shore)*(~fair);green=1-fell
rock=np.maximum(smooth(.62,1.15,steep+.3*n2),smooth(3.2,1.,shore));lawn=np.clip(fair*1.+infield,0,1)*(1-woods);lawn=np.where((np.abs(gx)<9)&(gz>-7)&(gz<9),1,lawn)
# --- the houses ---
want={**P_};want['islet']=(-40,22);want['church']=(P_['church'][0]+7.2,P_['church'][1]+1);want['cathedral']=(P_['cathedral'][0]-2,P_['cathedral'][1]+8);want['havnarkirkja']=(P_['havnarkirkja'][0],P_['havnarkirkja'][1])
kept=[];named={};found=[]
for t,q in W:
    if t.get('building') and len(q)>3:
        l=line(q)[:-1];c=l.mean(0);s_=np.roll(l,-1,0)-l;L=np.hypot(*s_.T);i=int(L.argmax());a=math.atan2(s_[i][1],s_[i][0]);u_=np.array([math.cos(a),math.sin(a)]);v=np.array([-u_[1],u_[0]]);found.append([*map(float,c),float(np.ptp(l@u_)),float(np.ptp(l@v)),a,t.get('name','')])
big_={'Ólavskirkjan':('church',3,9.4,4.6),'Havnar Kirkja':('havnarkirkja',4,9.6,5.4),'Argja Kirkja':('argir',4,7.4,4.4)}
RP=np.concatenate([p for n,k,p,e in tracks]);rng2=np.random.default_rng(1659)
def face(x,z,a):  # the side of a house that looks at the nearest road
    P=RP[np.hypot(RP[:,0]-x,RP[:,1]-z).argmin()];b=math.atan2(P[0]-x,P[1]-z);y=-a;return min((y+i*math.pi/2 for i in range(4)),key=lambda v:abs(math.remainder(v-b,2*math.pi)))
for x,z,w,d,a,n in found:
    if n in big_:
        key,k_,W_,D_=big_[n];kept.append([round(x,2),round(z,2),W_,D_,round(math.remainder(-a,2*math.pi),3),n,k_])
# The houses are where they are, as many as there is room for, each larger than it should be and standing back from its road: tarred, with turf on
# the roof, in the villages and the old town; red on the point of Tinganes; painted, under iron, everywhere else.
KD=P_['cathedral'];tip=spot(62.0073,-6.7685)
for x,z,w,d,a,n in sorted(found,key=lambda q:-min(q[2]*q[3],60)):
    if n in big_ or not(x0+18<x<x1-18 and z0+18<z<z1-18) or -9<x<9 and -10<z<17 or math.dist((x,z),KD)<13 or w*d<1.2:continue
    if -6<x<14 and 6<z<60:continue   # the view from the yard down the fjord is kept
    D=math.dist((x,z),T_);old=D<44;village=z>-690;point=old and (x-T_[0])*(tip[0]-T_[0])+(z-T_[1])*(tip[1]-T_[1])>.05*math.dist(tip,T_)**2 and math.dist((x,z),tip)<40
    k_=2 if point else (0 if rng2.random()<.72 else 1) if old else (0 if rng2.random()<(.8 if math.hypot(x,z)<60 else .3) else 1) if village else 5 if w*d>62 and rng2.random()<.8 else 1
    W_,D_={0:(4.6+1.5*rng2.random(),3.5),1:(4.6+1.2*rng2.random(),4.),2:(5.2+1.6*rng2.random(),3.7),5:(min(15.,max(8.,w)),min(9.,max(5.5,d)))}[k_];y=face(x,z,a);pt=np.array([[x,z]]);r_=W_/2
    gap=float(sample(road,pt)[0]);dx_,dz_=math.sin(y),math.cos(y)
    if gap<D_/2+.4:x-=dx_*(D_/2+.5-gap);z-=dz_*(D_/2+.5-gap);pt=np.array([[x,z]])
    if sample(road,pt)[0]<D_/2+.1 or sample(shore,pt)[0]<3.2 or sample(steep,pt)[0]>.6:continue
    if any(math.dist((x,z),k[:2])<(r_+max(k[2],k[3])/2)*(.86 if old else 1.12 if village else 1.3) for k in kept) or any(math.dist((x,z),v)<r_+2. for v in want.values()):continue
    if not village and not old and rng2.random()<.5:continue
    if math.dist((x,z),want['reynsmulalag'])<85:continue  # the meetings were held out on the hill, by themselves
    kept.append([round(x,2),round(z,2),round(W_,2),round(D_,2),round(math.remainder(y,2*math.pi),3),n,[1,1,6,7,8][int(rng2.random()*5)] if k_==1 else k_])
print('old town',sum(math.dist(k[:2],T_)<44 for k in kept),'by the farm',sum(math.hypot(*k[:2])<60 for k in kept))
# --- the walls: the ramparts of Skansin, and the dry-stone walls ---
walls=[];K_=P_['skansin'];tall_=lambda m:1.9 if math.dist(m,K_)<30 else .85
def lay(l,tall,skip):
    for a,c in zip(l,l[1:]):
        D=float(np.hypot(*(c-a)));n=max(1,int(round(D/2.4)))
        if D<.35:continue
        for i in range(n):
            u,v=a+(c-a)*i/n,a+(c-a)*(i+1)/n;m_=(u+v)/2
            if skip(m_):continue
            walls.append([float(m_[0]),float(m_[1]),D/n,math.atan2(c[1]-a[1],c[0]-a[0]),tall(m_)])
off=lambda m_:sample(road,m_[None])[0]<.2 or abs(m_[0])<8 and -8<m_[1]<8 or not(x0+15<m_[0]<x1-15 and z0+15<m_[1]<z1-15)
for t,q in W:
    if t.get('barrier') in('wall','retaining_wall') and len(q)>1 and 'Cathedral' not in t.get('name',''):
        l=line(q);c=l.mean(0)
        if t.get('historic')=='fort' or not BUILT(c) or math.dist(c,T_)<60 and math.dist(c,K_)>30:lay(l,tall_,off)
# (the wall about the infield above the farm is the library's: such a wall parts infield from outfield at every village)
print('walls',len(walls),'fort',sum(math.dist(w[:2],K_)<30 for w in walls))
hd=np.full(h.shape,99.)
for x,z,w,d,*_ in kept:
    q=np.hypot(gx-x,gz-z)-max(w,d)/2;hd=np.minimum(hd,q);v=float(sample(h,np.array([[x,z]]))[0]);k=smooth(2.6,.5,q);h=h*(1-k)+v*k
walls=[q for q in walls if all(math.hypot(q[0]-k[0],q[1]-k[1])>min(k[2],k[3])*.5+.35 for k in kept)]
CATH=[round(P_['cathedral'][0],2),round(P_['cathedral'][1],2),14.6,6.4]
walls=[q for q in walls if math.dist(q[:2],CATH[:2])>10]
allowed=nd.binary_erosion(walk);stands={}
for k_,(x,z) in want.items():
    m=np.where(allowed,np.hypot(gx-x,gz-z),1e9)
    if m.min()>5:m=np.where(walk,np.hypot(gx-x,gz-z),1e9)
    i,j=np.unravel_index(m.argmin(),m.shape);stands[k_]=[float(gx[i,j]),float(gz[i,j])]
    if m[i,j]>5:print('  far to',k_,round(float(m[i,j]),1))
walls=[q for q in walls if all(math.hypot(q[0]-v[0],q[1]-v[1])>1.6+q[2]/2 for v in stands.values())]
im=Image.new('L',(nx*F,nz*F),255);dr=ImageDraw.Draw(im)
for x,z,l,a,_ in walls:dr.line([((x-math.cos(a)*l/2-x0)/STEP*F,(z-math.sin(a)*l/2-z0)/STEP*F),((x+math.cos(a)*l/2-x0)/STEP*F,(z+math.sin(a)*l/2-z0)/STEP*F)],fill=0)
wallfine=nd.distance_transform_edt(np.asarray(im))*STEP/F
if SEE:
    lit=np.clip(.6+(sx*.6+sy*.5)*.5,.1,1.1);c=np.stack([90+70*rock,120-20*rock-45*woods,60+40*rock],-1)*lit[...,None]*1.3;c=np.where((shore>0)[...,None],c,[40,70,100]);c=np.where((walk|(shore<=0))[...,None],c,c*.62);f=4
    im=Image.fromarray(np.uint8(np.clip(c,0,255))).resize((nx*f,nz*f),1);dr=ImageDraw.Draw(im);q=lambda x,z:((x-x0)/STEP*f,(z-z0)/STEP*f)
    for n,k_,p,_ in tracks:dr.line([q(*a) for a in p],fill=(240,200,130) if k_ not in('path','footway','steps') else (255,120,90),width=2)
    for x,z,l,a,t_ in walls:dr.line([q(x-math.cos(a)*l/2,z-math.sin(a)*l/2),q(x+math.cos(a)*l/2,z+math.sin(a)*l/2)],fill=(255,255,255) if t_>2 else (190,190,190))
    for a in kept:x,y=q(a[0],a[1]);dr.rectangle([x-5,y-4,x+5,y+4],fill=[(255,255,255),(90,60,60),(40,40,140),(200,60,40),(255,200,0),(0,200,255),(200,60,40),(255,255,120),(120,255,120),(255,220,220),(220,220,255)][a[6]])
    for n,(x,z) in stands.items():x,y=q(x,z);dr.ellipse([x-4,y-4,x+4,y+4],fill=(255,0,255));dr.text((x+6,y-6),n,fill=(255,255,255))
    x,y=q(0,0);dr.rectangle([x-8,y-6,x+8,y+6],outline=(255,240,0));im.save(SEE+'/plan2.png')
print('grid',nx,nz,'house at',base,'highest',h.max(),'walkable',round(float(walk.sum()/(shore>0).sum()),2),'houses',len(kept),'of',len(found),'walls',len(walls))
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
hub=[int(np.hypot(P0[:,0],P0[:,1]-7).argmin())];gate=int(np.hypot(P0[:,0]-JUNCTION[0],P0[:,1]-JUNCTION[1]).argmin())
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
posts=[[*pts[gate],gate]];cand.sort(key=lambda c:(-c[0],routes['tinganes'][0].get(c[1],0)))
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
    if i==gate:a=None
    for arm in arms:arm[1].sort(key=lambda q:q[1])
    # beside the track, not on it
    best=max(((min(np.hypot(P0[:,0]-(x+math.sin(t)*2.6),P0[:,1]-(z+math.cos(t)*2.6))),t) for t in np.arange(0,6.28,.4)));signs.append([round(x+math.sin(best[1])*2.6,1),round(z+math.cos(best[1])*2.6,1),arms,None if a is None else round(a,2)])
print('stands',stands);print('from the square',{k:round(D.get(hub[0],-1)) for k,(D,n) in routes.items()});print('signs',len(signs),[(q[0],q[1],[len(a[1]) for a in q[2]]) for q in signs])
# The first post stands a little beside the way, where it is seen from the hearth through the door and the gate.
signs[0]=[1.7,12.6]+list(signs[0][2:])
# --- what grows: hardly a tree; those there are were planted behind walls in Tórshavn, and stand low ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-4.5 for v in stands.values()]+[np.hypot(gx-q[0],gz-q[1])-1.8 for q in signs])
bare=(np.maximum(np.abs(gx)-12,np.maximum(-gz-12,gz-60))>0)
T=[];cells={}
def plant(x,z,k,s,gap):
    if not(x0+4<x<x1-4 and z0+4<z<z1-4):return
    c=(int(x//12),int(z//12))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for X,Z in cells.get((c[0]+a,c[1]+b),[]):
                if math.hypot(X-x,Z-z)<gap:return
    P_=np.array([[x,z]])
    if sample(wallfine_,P_)[0]<.7:return
    if sample(road,P_)[0]<1.2 or sample(hd,P_)[0]<.9 or sample(clear,P_)[0]<0 or not bare[int(round((z-z0)/STEP)),int(round((x-x0)/STEP))]:return
    cells.setdefault(c,[]).append((x,z));T.append([x,z,k,s])
wallfine_=np.pad(wallfine,((0,F),(0,F)),mode='edge')[::F,::F][:nz,:nx]
r2=np.random.default_rng(1774)
for u,v,q,s_ in r2.random((52000,4)):
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP))
    if shore[i,j]<4 or steep[i,j]>1.2:continue
    if woods[i,j]>.25 and q<.5:plant(x,z,0 if s_<.55 else 1,.55+.5*((s_*7)%1),2.7)
    elif z<-690 and hd[i,j]<5 and q<.12:plant(x,z,1,.4+.3*s_,5)
from collections import Counter
print('plants',len(T),Counter(t[2] for t in T))
# --- the ground from above, the low sun in it ---
PXM=.6;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(a,GI,order=o,mode='nearest').astype(np.float32);X=(X+x0).astype(np.float32);Z=(Z+z0).astype(np.float32)
Hs=up(nd.gaussian_filter(h,.6),3);RO=up(np.minimum(road,30));RK=up(rock.astype(float));WD=up(woods);LW=up(lawn);GU=up(np.minimum(gulch,30));GR=up(green);PD=up(pond.astype(float));CL_=up(climb.astype(float))
big=lambda a:nd.map_coordinates(a.astype(np.float32),[(Z-z0)/STEP*F,(X-x0)/STEP*F],order=1,mode='nearest').astype(np.float32);SH=big(fine);WL=big(wallfine)
# the roads are painted from their own lines: on the ground's four-metre squares a footpath is lost between two points
for half_ in sorted(set(KEEP.values())):
    dry=np.ones((gh,gw),bool)
    for n,k,p,e in tracks:
        if KEEP[k]!=half_:continue
        L_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t_=np.arange(0,L_[-1],PXM*.7);i_=((np.interp(t_,L_,p[:,1])-z0)/PXM).astype(int);j_=((np.interp(t_,L_,p[:,0])-x0)/PXM).astype(int);o_=(i_>=0)&(j_>=0)&(i_<gh)&(j_<gw);dry[i_[o_],j_[o_]]=False
    if not dry.all():RO=np.minimum(RO,nd.distance_transform_edt(dry)*PXM-half_)
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(310);sunv=(math.sin(B)*cA-math.cos(B)*sA,-math.sin(B)*sA-math.cos(B)*cA);ALT=math.radians(10.5)
R=Hs+.2*f1*(1+3*RK)+.09*f2*(1+3*RK);dz,dx=np.gradient(R,PXM);nrm=1/np.sqrt(1+dx*dx+dz*dz);lit=np.clip((-dx*sunv[0]*math.cos(ALT)-dz*sunv[1]*math.cos(ALT)+math.sin(ALT))*nrm,0,1.2)
lit=np.minimum(1.02,lit*2.45)
canopy=np.zeros_like(Hs);yy,xx=(Z-z0)/PXM,(X-x0)/PXM
for x,z,k,s_ in T:
    r=[1.5,1.5,.6][k]*s_;cx,cz=(x-x0-sunv[0]*r*.9)/PXM,(z-z0-sunv[1]*r*.9)/PXM;q=int(r*1.8/PXM)+1;i0,i1,j0,j1=max(0,int(cz)-q),min(gh,int(cz)+q+1),max(0,int(cx)-q),min(gw,int(cx)+q+1)
    if i0<i1 and j0<j1:d=np.hypot(xx[i0:i1,j0:j1]-cx,yy[i0:i1,j0:j1]-cz)*PXM/(r*1.4);canopy[i0:i1,j0:j1]=np.maximum(canopy[i0:i1,j0:j1],smooth(1.05,.35,d+.3*f2[i0:i1,j0:j1]))
for x,z,w,d,a,*_ in kept:  # a house's shadow, away from the sun
    r=max(w,d)*.62;cx,cz=x-sunv[0]*2.4,z-sunv[1]*2.4;q=int(9/PXM);i,j=int((cz-z0)/PXM),int((cx-x0)/PXM);s=np.s_[max(0,i-q):i+q,max(0,j-q):j+q];dd=np.hypot(X[s]-cx,Z[s]-cz);canopy[s]=np.maximum(canopy[s],smooth(r*1.25,r*.7,dd))
canopy=np.maximum(canopy,smooth(1.5,.2,np.abs(WL))*.55)
shade=np.zeros_like(Hs);t=1.5;small=Hs[::2,::2];sh2=np.zeros_like(small)
while t<220:
    q=nd.shift(small,(-sunv[1]*t/PXM/2,-sunv[0]*t/PXM/2),order=0,mode='nearest')-(small+t*math.tan(ALT));sh2=np.maximum(sh2,smooth(-.2-.01*t,.5+.02*t,q));t*=1.09;t+=.8
shade=nd.zoom(sh2,2,order=1)[:gh,:gw];shade=np.pad(shade,((0,gh-shade.shape[0]),(0,gw-shade.shape[1])),mode='edge')
sunlit=lit*(1-shade);hollow=np.clip((nd.gaussian_filter(Hs,14)-Hs)*.13,-.18,.3)
C=lambda *c:np.array(c,np.float32);mix=lambda a,b,t:a+(b-a)*t[...,None].astype(np.float32);flat=lambda c:np.broadcast_to(c,(gh,gw,3))
turf=mix(flat(C(76,98,46)),C(106,114,60),smooth(-.25,.35,f1+.7*f3));mown=mix(flat(C(82,116,48)),C(108,134,62),smooth(-.3,.4,f3+.4*f1));under_=mix(flat(C(46,58,34)),C(66,64,42),smooth(-.3,.3,f1+.4*f3))
turf=mix(turf,C(94,82,50),smooth(.15,.55,f3-.5*f1)*.42);col=mix(turf,mown,np.clip(LW,0,1)*.9);col=mix(col,under_,np.clip(WD*1.3+.3*f1,0,1))
# the fell: gravel and grey moss, with little between the stones
waste=mix(flat(C(104,100,86)),C(128,120,98),smooth(-.35,.4,f3+.5*f1));waste=mix(waste,C(96,102,60),smooth(.0,.45,f1-.3*f3)*.7);col=mix(waste,col,np.clip(GR,0,1))
# the beds of basalt, dark walls between shelves of grass
band=smooth(.40,.52,(Hs/BED+.35*vn(X/90,Z/90))%1)*smooth(1.,.86,(Hs/BED+.35*vn(X/90,Z/90))%1);stone=mix(flat(C(58,56,54)),C(92,86,78),smooth(-.35,.45,f1+.5*f3));col=mix(col,stone,np.clip(smooth(.35,.75,RK+.35*f1)*(.35+.65*band)+smooth(.12,.4,RK+.2*f1)*band*.45,0,1))
col=mix(col,C(52,50,42),smooth(1.4,.3,GU+.8*f1)*.85);col=mix(col,C(170,176,170),smooth(.55,.1,GU+.6*f1)*.35)
foot=mix(flat(C(134,124,106)),C(150,136,108),np.clip(CL_,0,1));col=mix(col,foot,smooth(.55,-.35,RO+.28*f1+.12*f2)*.95);col=mix(col,C(104,118,58),smooth(.35,.0,np.abs(RO-.8)+.8*np.abs(f1))*.45);col=col*(1+.16*f2+.10*f1)[...,None]
amb,warm=C(.47,.51,.64),C(1.0,.78,.56);col=col*(amb*(1-hollow)[...,None]*(1-.3*canopy)[...,None]+warm*(sunlit*(1-.6*canopy))[...,None]*1.1)
col=mix(col,C(120,140,158)*1.,smooth(.45,.75,PD))
under=mix(flat(C(34,36,36)),C(54,54,48),smooth(-.1,.2,f1));col=np.where((SH<0)[...,None],under*(1+.15*f1)[...,None],col)
lum=nd.gaussian_filter(amb.mean()*(1-hollow)+warm.mean()*sunlit,3);light=nd.map_coordinates(lum,[(gz-z0)/PXM,(gx-x0)/PXM],order=1,mode='nearest')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/faroe',exist_ok=True);img.save('assets/faroe/ground.jpg',quality=72,optimize=True,progressive=True)
# --- the rest of the island and its neighbours, coarsely ---
fs=32.;fx0,fz0=-2560.,-2240.;fnx,fnz=146,140;gX,gZ=np.meshgrid(fx0+np.arange(fnx)*fs,fz0+np.arange(fnz)*fs);la,lo=world(gX,gZ)
far=nd.map_coordinates(nd.maximum_filter(np.where(tif<1,0,tif),3),to(la,lo),order=1,mode='constant')*SCALE
rim=(gX>x0-fs)&(gX<x1+fs)&(gZ>z0-fs)&(gZ<z1+fs);far=np.where(far<.7,-30,far);far=np.where(rim&(far>0),far-3.4,far);ins=(gX>x0+fs*1.2)&(gX<x1-fs*1.2)&(gZ>z0+fs*1.2)&(gZ<z1-fs*1.2);far=np.where(ins,-30,far)
# --- all that faroe-land.js reads ---
# no wall runs across a way, and Skansin's rampart is left open where its path goes in
def off_way(w,room=1.35):
    c,s,l=math.cos(w[3]),math.sin(w[3]),w[2]/2;d=RP-np.array(w[:2]);u=np.clip(d[:,0]*c+d[:,1]*s,-l,l);return np.hypot(d[:,0]-u*c,d[:,1]-u*s).min()>room
walls=[w for w in walls if off_way(w)]
info={'nx':nx,'nz':nz,'step':STEP,'x0':x0,'z0':z0,'square':base,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':round(TURN,4),'trees':len(T),'houses':kept,'spots':stands,'signs':signs,
 'walls':[[round(v,2) for v in q] for q in walls],'cathedral':CATH,'at':{k:[round(v,2) for v in p] for k,p in P_.items()},'cairns':[[round(v,1) for v in spot(*c)] for t,c in PT if t.get('man_made')=='cairn'],'islet':[round(v,1) for v in spot(61.9492,-6.7985)],'town':[round(v,1) for v in T_],'far':{'nx':fnx,'nz':fnz,'step':fs,'x0':fx0,'z0':fz0},
 'tracks':[[n,k,[[round(float(a),1),round(float(b),1)] for a,b in p[::4]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
wallcoarse=at(np.pad(wallfine,((0,F),(0,F)),mode='edge'))
ground=np.where((np.abs(gx)<9)&(gz>-7)&(gz<9),0,np.clip(255*(1-rock)*smooth(.3,1.8,road)*smooth(1.5,5,shore)*smooth(-.5,1.2,hd)*(.25+.75*green)*(1-.25*lawn)*(1-.5*fell),0,255)).astype(np.uint8)
seen=shore
dist=np.clip(128+seen*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,127)*256).astype('<i2').tobytes() if h.max()<127 else None
if body is None:
    info['tall']=128;head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4);body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,250)*128).astype('<i2').tobytes()
body+=np.array([[ (t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
body+=b' '*(-len(body)%2)+np.round(far*32).astype('<i2').tobytes()
gz2=gzip.compress(body,9,mtime=0);open('assets/faroe/land.bin.gz','wb').write(gz2);print('land',len(body),len(gz2),'ground',img.size,os.path.getsize('assets/faroe/ground.jpg'),'far highest',far.max())
if SEE:img.save(SEE+'/ground2.png')
# --- the sky: a light night at midsummer, the sun low in the north-west. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.05)**2);low=C(198,184,192)+(C(250,198,136)-C(198,184,192))*warmth[...,None];mid=C(140,148,178);high=C(54,70,112)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(-.04,.36,c1+.25*c2-.02)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.4)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.2+.3*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.62);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/faroe/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/faroe/sky.jpg'))
