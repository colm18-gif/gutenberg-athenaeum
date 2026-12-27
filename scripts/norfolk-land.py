#!/usr/bin/env python3
"""Makes Kingston on Norfolk Island for norfolk-land.js, a third of its real size and in its true proportions: from Arthur's Vale and Flagstaff
Hill, over the plain with the convicts' buildings, to Emily Bay, Point Hunter, the cemetery and Bloody Bridge, with the reef, and the rest of
the island and Phillip Island coarsely beyond. Run by hand:
  python3 -I scripts/norfolk-land.py <Copernicus tile> <OpenStreetMap table> [preview folder]
It wants numpy, scipy, pillow, tifffile and imagecodecs. The tile is Copernicus_DSM_COG_10_S30_00_E167_00_DEM.tif (heights every 30 m, from
copernicus-dem-30m.s3.amazonaws.com); the table is api.openstreetmap.org/api/0.6/map.json?bbox=167.93,-29.07,168.0,-29.02.
It writes assets/norfolk: land.bin.gz (as scripts/tristan-land.py does), ground.jpg (the ground from above, the evening sun in it) and sky.jpg.
x runs along Quality Row, a little south of east, and z down to the sea, from the middle of the library's house, which stands in the last plot of
the row, where the map has only a ruin. Heights: (c) DLR e.V. 2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under
COPERNICUS by the European Union and ESA; all rights reserved. Coast, reef, tracks, walls and houses: (c) OpenStreetMap contributors, ODbL 1.0."""
import sys,json,math,gzip,os,heapq
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
import tifffile
TIF,OSM=sys.argv[1:3];SEE=sys.argv[3] if len(sys.argv)>3 else None
SCALE=1/3;STEP=2.5;LAT,LON=-29.05595,167.96447;A=math.radians(7.64);cA,sA=math.cos(A),math.sin(A);TURN=math.atan2(-sA,-cA)
MX=111320*math.cos(math.radians(29.056));MY=110860.
def local(lat,lon):
    e,s=(np.asarray(lon)-LON)*MX*SCALE,-(np.asarray(lat)-LAT)*MY*SCALE;return e*cA+s*sA,-e*sA+s*cA
def world(x,z):
    e,s=x*cA-z*sA,x*sA+z*cA;return LAT-s/SCALE/MY,LON+e/SCALE/MX
spot=lambda la,lo:tuple(map(float,local(la,lo)))
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rng=np.random.default_rng(1788);P=rng.random((256,256))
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
x0,x1,z0,z1=-480.,345.,-265.,315.;nx,nz=int((x1-x0)/STEP)+1,int((z1-z0)/STEP)+1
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
# (the coast is cut by the table's edge to the north, and closed there: the land lies between)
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
wood_=area(('natural','wood'),('landuse','forest'));scrub=area(('natural','scrub'));fair=area(('golf','fairway'),('golf','green'),('golf','tee'));open_=area(('natural','grassland'),('landuse','meadow'))
REEF=line(next(q for g,q in W if g.get('subsea')=='reef'));PIER=min((line(q) for g,q in W if g.get('man_made')=='pier'),key=lambda l:math.dist(l.mean(0),(-320,119)))
PIEREND=tuple(map(float,PIER[np.argsort(PIER[:,1])[-4:]].mean(0)*.75+PIER.mean(0)*.25));rd=near_line([REEF]);pier=at(mask([PIER]))
# the lagoon is what the reef shuts in
bar=Image.new('L',(nx*3,nz*3),0);ImageDraw.Draw(bar).line([((x-x0)/STEP*3,(z-z0)/STEP*3) for x,z in REEF],fill=1,width=3)
sea2=~np.repeat(np.repeat(shore>0,3,0),3,1);lab=nd.label(sea2&(np.asarray(bar)==0))[0];lx,lz=spot(-29.0594,167.9583);lagoon=(lab==lab[int((lz-z0)/STEP*3),int((lx-x0)/STEP*3)])[::3,::3];print('lagoon',lagoon.sum()*STEP*STEP)
if lagoon.sum()*STEP*STEP>60000:rz=np.interp(gx,*(lambda w:(w[np.argsort(w[:,0])][:,0],w[np.argsort(w[:,0])][:,1]))(REEF[REEF[:,0]<-45]));lagoon=(shore<0)&(gz<rz)&(gx>-318)&(gx<12)&(gz>90)&((gx<-66)|(gz<226))
# --- the heights ---
tif=tifffile.imread(TIF).astype(float);n_=tif.shape[0]
def survey(a,x,z,order=1):
    la,lo=world(x,z);return nd.map_coordinates(a,[(-29-la)*n_,(lo-167)*n_],order=order,mode='nearest')
cut=tif[:520,3150:].copy();rr,cc=np.mgrid[0:520,3150:n_];wx,wz=local(-29-rr/n_,167+cc/n_);inb=(wx>x0)&(wx<x1)&(wz>z0)&(wz<z1);sea_=nd.map_coordinates(fine,[(wz-z0)/STEP*F,(wx-x0)/STEP*F],order=1,mode='nearest')<0
low=np.where((sea_&inb)|(cut<.8),np.nan,cut);idx=nd.distance_transform_edt(np.isnan(low),return_distances=False,return_indices=True);cut2=low[tuple(idx)];la,lo=world(gx,gz)
real=nd.map_coordinates(cut2,[(-29-la)*n_,(lo-167)*n_-3150],order=3,mode='nearest');h=np.maximum(real,.6)*SCALE
# (the satellite sees roofs and tree tops: the plain and the lawns are smoothed)
flat_=smooth(16,7,nd.gaussian_filter(real,5));h=h*(1-flat_)+nd.gaussian_filter(h,3.2)*flat_
sy,sx=np.gradient(nd.gaussian_filter(h,1.2),STEP);steep=np.hypot(sx,sy)
h=h+fbm(gx/24,gz/24,4)*.45*smooth(3,14,shore)*(.35+1.5*smooth(.3,.9,steep))+np.abs(vn(gx/8+3,gz/8))*-1.7*smooth(.5,1.1,steep)*smooth(2,8,shore)+1.1*fbm(gx/9,gz/9,3)*smooth(.45,1,steep)
streams=[line(q) for g,q in W if g.get('waterway')=='stream' and len(q)>1];gulch=near_line(streams);h=h-.75*smooth(3.4,.6,gulch)*smooth(1,6,shore)
h=np.where(pond&(shore>0),h-.5,h)
cliff=smooth(5,12,nd.gaussian_filter(h,2.))*(~sand)
# the land goes down to the sea: gently at the beaches, over rock ledges elsewhere
h=np.where(shore>0,np.minimum(h,np.where(nd.binary_dilation(sand,iterations=2),.1+shore*.17,.3+shore*(1.3+.8*vn(gx/13,gz/13))+.4*np.maximum(shore,0)**1.5)),-.35-np.minimum(-shore,40)*.17)
h=np.where(lagoon,np.maximum(h,-.75-.35*vn(gx/12,gz/12)),h)
reef=smooth(3.6,2.0,rd+1.3*fbm(gx/7,gz/7,3))*(shore<-.5);h=np.where(reef>0,h*(1-reef)+(-.02+.13*fbm(gx/3.1,gz/3.1,3))*reef,h)
h=np.where(pier,.72,h)
# --- the tracks ---
KEEP={'path':1.0,'footway':.9,'steps':.9,'track':1.3,'residential':1.5,'unclassified':1.7,'secondary':1.8,'tertiary':1.8};ways=[]
inbox=lambda l:l[(l[:,0]>x0+14)&(l[:,0]<x1-14)&(l[:,1]>z0+14)&(l[:,1]<z1-14)]
for t,q in W:
    if t.get('highway') in KEEP and len(q)>1 and (t.get('service')!='driveway' or math.dist(line(q).mean(0),(-106,70))<6):
        k=inbox(line(q))
        if len(k)>1:ways.append([t.get('name') or '',t['highway'],k,None])
def even(l,s=1.5):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
allpts=np.concatenate([even(w[2]) for w in ways if w[1]=='secondary'])
def nearest(x,z,far=0):
    d=np.hypot(allpts[:,0]-x,allpts[:,1]-z);d=np.where(d<far,1e9,d);return allpts[int(d.argmin())]
JUNCTION=[float(v) for v in nearest(0,17)];print('junction',JUNCTION)
ways.append(['To the house','path',np.array([[0,13.4],[0,(13.4+JUNCTION[1])/2],JUNCTION],float),None])
extra=[]
def lead(name,*pts):ways.append([name,'path',np.array(pts,float),None])
near_way=lambda x,z:(lambda P:tuple(map(float,P[int(np.hypot(P[:,0]-x,P[:,1]-z).argmin())])))(np.concatenate([even(w[2]) for w in ways if w[1] in('secondary','unclassified') or len(w[2])>12]))
GAOLGATE=spot(-29.05822,167.95735);STAR=spot(-29.05768,167.95697)
MILL=spot(-29.05044,167.9534);GOV=(-78.,49.);SALT=spot(-29.05985,167.96098);CEM=spot(-29.0570,167.9674);LONE=spot(-29.06196,167.96191)
for n,p in (('To Government House',(GOV[0],GOV[1]+7)),('To the salt house',(SALT[0]-1,SALT[1]-6)),('Along the pier',PIEREND),('To the graves',CEM),('To the watermill',(MILL[0]+7,MILL[1]+4)),('To the lookout',spot(-29.05484,167.96408)),('To the point',LONE)):
    q=near_way(*p);d=math.dist(p,q)
    if d>1:lead(n,q,[(p[0]*2+q[0])/3,(p[1]*2+q[1])/3],p)
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
pad=lambda p:(np.abs(p[:,0])<6.6)&(p[:,1]>-6)&(p[:,1]<13)
tracks=[(w[0],w[1],even(w[2]),w[3]) for w in ways];tracks=[(n,k,(p if n=='To the house' else p[~pad(p)]),e) for n,k,p,e in tracks];tracks=[t for t in tracks if len(t[2])>1]
# the ground the house and its garden stand on: level, and falling to the gate as the garden always has (norfolk-island.js, `bankY`)
hs=float(survey(cut2 if False else tif,np.array([0.]),np.array([4.]))[0]);base=round(hs*SCALE*4)/4+.25
bank=lambda n:-.38-.05*np.maximum(n-4,0);yard=np.where(gz<5.6,0.,bank(gz-2.5));d=np.maximum(np.maximum(np.abs(gx)-9.5,0),np.maximum(np.maximum(-gz-4.2,gz-13.6),0));k=smooth(8,0,d);h=h*(1-k)+(base+np.where(gz<5.6,0,yard))*k
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.);climb=np.zeros(h.shape,bool);soft=nd.gaussian_filter(h,1.5)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),5,mode='nearest');half=KEEP[k]
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/6)**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
        if k in('path','footway','steps'):climb[i0:i1,j0:j1]|=d<4
k=smooth(4.2,.9,road)*(shore>0);h=np.where((ww>1e-6)&~pier,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
inn=(np.abs(gx)<7.6)&(gz>-5.2)&(gz<13.4);h=np.where(inn,base+np.where(gz<5.6,-.03,yard),h);h=np.where((shore>0)&~pier,np.maximum(h,.1),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);edge=(gx>x0+12)&(gx<x1-12)&(gz>z0+12)&(gz<z1-12)
ok=(shore>.8)&edge&~pond&((steep<.8)|(road<np.where(climb,1.6,1.1)));names=nd.label(ok,np.ones((3,3)))[0];walk=names==names[int(round((9-z0)/STEP)),int(round(-x0/STEP))]
n1=fbm(gx/60+4,gz/60,4);n2=fbm(gx/13,gz/13+8,3);deep_=smooth(-.4,-2.2,h-nd.gaussian_filter(h,9))
woods=np.clip(np.where(wood_,1.,0)+.8*scrub+.9*smooth(.2,.5,deep_)*(h>6)+.35*smooth(.45,.9,steep)*(h>4),0,1)*smooth(3,9,shore)*(~fair)*(~sand);woods=np.where(open_&~wood_,woods*.12,woods)
rock=np.maximum(smooth(.95,1.6,steep+.3*n2),smooth(3.2,1.,shore)*(~nd.binary_dilation(sand,iterations=1)))*(~pier);lawn=np.clip(fair*1.+smooth(16,7,nd.gaussian_filter(real,3)),0,1)*(1-woods)
# --- the houses ---
want={'pier':PIEREND,'flagstaff':spot(-29.05634,167.95363),'church':spot(-29.05572,167.9575),'gaol':(STAR[0]+1,STAR[1]+11),'sirius':spot(-29.05842,167.95765),'salthouse':(SALT[0]-1,SALT[1]-7),'emily':spot(-29.05975,167.96290),'lonepine':LONE,
 'cemetery':CEM,'bridge':spot(-29.05607,167.97151),'lookout':spot(-29.05484,167.96408),'vale':(MILL[0]+7,MILL[1]+4),'government':(GOV[0],GOV[1]+7)}
# The great buildings, each in its own place and of its own size: the commissariat store that is now the church, the two barracks, and Government House.
kept=[[-227.8,12.2,11.,5.4,0.,'church',4],[-203.,7.6,10.3,4.4,0.,'old barracks',3],[-122.5,5.4,9.2,4.2,0.,'new barracks',3],[-78.,48.6,8.6,6.,0.,'government',5]];named={};row=lambda x,z:-150<x<-14 and -9<z<12
found=[]
for t,q in W:
    if t.get('building') and len(q)>3 or t.get('name') in('Watermill',):
        l=line(q)[:-1];c=l.mean(0);s=np.roll(l,-1,0)-l;L=np.hypot(*s.T);i=int(L.argmax());a=math.atan2(s[i][1],s[i][0]);u=np.array([math.cos(a),math.sin(a)]);v=np.array([-u[1],u[0]]);found.append([*map(float,c),float(np.ptp(l@u)),float(np.ptp(l@v)),a,t.get('name','')])
for x,z,w,d,a,n in sorted(found,key=lambda q:-q[2]*q[3]):
    if not(x0+18<x<x1-18 and z0+18<z<z1-18) or abs(x)<12 and -9<z<15 or w*d<5 and not n or n in('Watermill','Commissariat Store Museum') or math.dist((x,z),GOV)<9 or -200<x<-185 and z<20 or math.dist((x,z),(-122,6))<6.5:
        if n:named[n]=[round(x,2),round(z,2),round(w,2),round(d,2),round(-a if math.cos(a)<0 else math.pi-a,3)]
        continue
    if d>w:w,d,a=d,w,a+math.pi/2
    town=z>70 and x<-150;
    k_=6 if n in('Pier Store','HMS Sirius Museum') else 0 if row(x,z) and w*d>16 and x>-122 or 14<x<30 and 20<z<40 else 1 if town or row(x,z) or -160<x<130 and z>-20 else 2
    W_,D_=(min(7.4,max(6.4,w)),min(5.6,max(4.8,d))) if k_==0 else (max(5.4,w),max(3.9,d)) if k_==6 else (min(8,max(3.4,w)),min(5.2,max(2.9,d))) if k_==1 else (min(9,max(5.6,w*1.2)),min(5.6,max(4.,d*1.2)))
    P_=np.array([[x,z]]);r_=max(W_,D_)/2
    if sample(road,P_)[0]<1. or sample(shore,P_)[0]<3 and not town or any(math.dist((x,z),k[:2])<(r_+max(k[2],k[3])/2)*.86 for k in kept) or any(math.dist((x,z),v)<r_+1.2 for v in want.values()):continue
    # fronts look down to the sea
    y=-a;y=y if math.cos(y)>0 else y+math.pi;kept.append([round(x,2),round(z,2),round(W_,2),round(D_,2),round(math.remainder(y,2*math.pi),3),n,k_])
# --- the walls the convicts built, and what is left of their other buildings ---
walls=[];tall_=lambda m:(3.0 if m[1]>60 and -262<m[0]<-196 else 2.5 if m[0]<-101 and m[1]<20 else 1.45)
def lay(l,tall,skip):
    for a,c in zip(l,l[1:]):
        D=float(np.hypot(*(c-a)));n=max(1,int(round(D/2.4)))
        if D<.35:continue
        for i in range(n):
            u,v=a+(c-a)*i/n,a+(c-a)*(i+1)/n;m_=(u+v)/2
            if skip(m_):continue
            walls.append([float(m_[0]),float(m_[1]),D/n,math.atan2(c[1]-a[1],c[0]-a[0]),tall(m_)])
off=lambda m_:sample(road,m_[None])[0]<.2 or abs(m_[0])<10.5 and -7<m_[1]<15.5 or not(x0+15<m_[0]<x1-15 and z0+15<m_[1]<z1-15)
gates=[];
for t,q in W:
    if t.get('barrier') in('wall','retaining_wall') and len(q)>1:lay(line(q),tall_,lambda m:off(m) or math.dist(m,GAOLGATE)<1.9 or any(math.dist(m,g)<1.5 for g in gates))
    elif t.get('historic')=='ruins' and len(q)>3 and not(abs(line(q)[:,0].mean())<14 and abs(line(q)[:,1].mean())<16):
        c=line(q).mean(0);r3=np.random.default_rng(int(abs(c[0]*7)));lay(line(q),lambda m:.65+1.1*r3.random(),lambda m:not(x0+15<m[0]<x1-15 and z0+15<m[1]<z1-15) or r3.random()<.16 or math.dist(m,want['gaol'])<3)
FENCE=[line(q) for t,q in W if t.get('landuse')=='cemetery'][0]
hd=np.full(h.shape,99.)
for x,z,w,d,*_ in kept:
    q=np.hypot(gx-x,gz-z)-max(w,d)/2;hd=np.minimum(hd,q);v=float(sample(h,np.array([[x,z]]))[0]);k=smooth(2.6,.5,q)*(~pier);h=h*(1-k)+v*k
walls=[q for q in walls if all(math.hypot(q[0]-k[0],q[1]-k[1])>min(k[2],k[3])*.5+.35 for k in kept)]
allowed=nd.binary_erosion(walk);stands={}
for k_,(x,z) in want.items():
    if k_=='pier':stands[k_]=[x,z];continue
    m=np.where(allowed,np.hypot(gx-x,gz-z),1e9)
    if m.min()>5:m=np.where(walk,np.hypot(gx-x,gz-z),1e9)
    i,j=np.unravel_index(m.argmin(),m.shape);stands[k_]=[float(gx[i,j]),float(gz[i,j])]
    if m[i,j]>5:print('  far to',k_,round(float(m[i,j]),1))
walls=[q for q in walls if all(math.hypot(q[0]-v[0],q[1]-v[1])>1.6+q[2]/2 for v in stands.values())]
im=Image.new('L',(nx*F,nz*F),255);dr=ImageDraw.Draw(im)
for x,z,l,a,_ in walls:dr.line([((x-math.cos(a)*l/2-x0)/STEP*F,(z-math.sin(a)*l/2-z0)/STEP*F),((x+math.cos(a)*l/2-x0)/STEP*F,(z+math.sin(a)*l/2-z0)/STEP*F)],fill=0)
wallfine=nd.distance_transform_edt(np.asarray(im))*STEP/F
if SEE:
    lit=np.clip(.6+(sx*.6+sy*.5)*.5,.1,1.1);c=np.stack([90+70*rock,120-20*rock-45*woods,60+40*rock],-1)*lit[...,None]*1.3;c=np.where(sand[...,None],[225,205,150],c);c=np.where((shore>0)[...,None],c,np.where(lagoon[...,None],[70,150,160],[40,70,100]));c=np.where((reef>.4)[...,None],[150,120,90],c);c=np.where((walk|(shore<=0))[...,None],c,c*.62);f=5
    im=Image.fromarray(np.uint8(np.clip(c,0,255))).resize((nx*f,nz*f),1);dr=ImageDraw.Draw(im);q=lambda x,z:((x-x0)/STEP*f,(z-z0)/STEP*f)
    for n,k_,p,_ in tracks:dr.line([q(*a) for a in p],fill=(240,200,130) if k_ not in('path','footway','steps') else (255,120,90),width=2)
    for x,z,l,a,t_ in walls:dr.line([q(x-math.cos(a)*l/2,z-math.sin(a)*l/2),q(x+math.cos(a)*l/2,z+math.sin(a)*l/2)],fill=(255,255,255) if t_>2 else (190,190,190))
    for a in kept:x,y=q(a[0],a[1]);dr.rectangle([x-5,y-4,x+5,y+4],fill=[(255,255,255),(90,60,60),(40,40,140),(200,60,40),(255,200,0),(0,200,255),(200,60,40)][a[6]])
    for n,(x,z) in stands.items():x,y=q(x,z);dr.ellipse([x-4,y-4,x+4,y+4],fill=(255,0,255));dr.text((x+6,y-6),n,fill=(255,255,255))
    x,y=q(0,0);dr.rectangle([x-8,y-6,x+8,y+6],outline=(255,240,0));im.save(SEE+'/plan2.png')
if SEE:print('plain',sorted([q for q in kept if q[1]>-12 and q[0]>-440],key=lambda q:q[0]))
print('grid',nx,nz,'house at',base,'highest',h.max(),'walkable',round(float(walk.sum()/(shore>0).sum()),2),'houses',len(kept),'of',len(found),'walls',len(walls))
# --- signposts: where the ways to them part ---
pts=[];link={}
def join(a,b):d=math.dist(pts[a],pts[b]);link.setdefault(a,{})[b]=d;link.setdefault(b,{})[a]=d
for n,k,p,e in tracks:
    first=len(pts);pts+= [tuple(map(float,q)) for q in p]
    for i in range(first+1,len(pts)):join(i-1,i)
P0=np.array(pts);bins={}
for i,q in enumerate(pts):bins.setdefault((int(q[0]//4),int(q[1]//4)),[]).append(i)
for i,q in enumerate(pts):
    c=(int(q[0]//4),int(q[1]//4))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for j in bins.get((c[0]+a,c[1]+b),[]):
                if j>i+3 and math.dist(q,pts[j])<2.6:join(i,j)
hub=[int(np.hypot(P0[:,0],P0[:,1]-13.4).argmin())];gate=int(np.hypot(P0[:,0]-JUNCTION[0],P0[:,1]-JUNCTION[1]).argmin())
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
    if math.dist(pts[i],JUNCTION)<20:continue
    H_=[a for k_ in routes if (a:=heading(i,routes[k_][1])) is not None];n=[]
    for a in H_:
        if all(abs(math.remainder(a-b,2*math.pi))>.7 for b in n):n.append(a)
    if len(n)>=3:cand.append((len(n),i))
posts=[[*pts[gate],gate]];cand.sort(key=lambda c:(-c[0],routes['pier'][0].get(c[1],0)))
for n,i in cand:
    if all(math.dist(pts[i],q[:2])>40 for q in posts):posts.append([*pts[i],i])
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
# The first post stands across the row, where it is seen from the table through the door and the gate.
signs[0]=[2.6,JUNCTION[1]+4.4]+list(signs[0][2:])
# --- what grows: the island's own pine, in rows, in woods and alone; the lower trees of the gullies; and flax on the cliffs ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-4.5 for v in stands.values()]+[np.hypot(gx-q[0],gz-q[1])-1.8 for q in signs])
bare=(np.maximum(np.abs(gx)-9.5,np.maximum(-gz-7,gz-30))>0)
T=[];cells={}
def plant(x,z,k,s,gap):
    if not(x0+4<x<x1-4 and z0+4<z<z1-4):return
    c=(int(x//12),int(z//12))
    for a in(-1,0,1):
        for b in(-1,0,1):
            for X,Z in cells.get((c[0]+a,c[1]+b),[]):
                if math.hypot(X-x,Z-z)<gap:return
    P_=np.array([[x,z]])
    if sample(wallfine_,P_)[0]<.7 or pier[int(round((z-z0)/STEP)),int(round((x-x0)/STEP))]:return
    if sample(road,P_)[0]<1.2 or sample(hd,P_)[0]<.9 or sample(clear,P_)[0]<0 or not bare[int(round((z-z0)/STEP)),int(round((x-x0)/STEP))]:return
    cells.setdefault(c,[]).append((x,z));T.append([x,z,k,s])
wallfine_=np.pad(wallfine,((0,F),(0,F)),mode='edge')[::F,::F][:nz,:nx]
r2=np.random.default_rng(1774)
for t,q in W:
    if t.get('natural')=='tree_row' and 'Araucaria' in t.get('species',''):
        for x,z in even(line(q),4.6):plant(x+r2.normal()*.3,z+r2.normal()*.3,0,.85+.3*r2.random(),3)
for t,p in PT:
    if t.get('natural')=='tree' and t.get('name')!='Lone Pine':plant(*spot(*p),0,.75+.5*r2.random(),3)
for u,v,q,s_ in r2.random((52000,4)):
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP));w=woods[i,j]
    if shore[i,j]<2.5 or fair[i,j] or sand[i,j] or wet[i,j] or steep[i,j]>1.5:continue
    if w>.25 and q<.3*w:
        plant(x,z,0 if s_<(.75 if -120<x<60 and z>110 else .3) else 1,.6+.6*((s_*7)%1),3.1)
    elif q<.006 and h[i,j]>4:plant(x,z,0,.7+.5*s_,7)
    elif shore[i,j]<13 and h[i,j]>2 and q<.2:plant(x,z,2,.7+.6*s_,1.7)
from collections import Counter
print('plants',len(T),Counter(t[2] for t in T))
# --- the ground from above, the low sun in it ---
PXM=.4;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(a,GI,order=o,mode='nearest').astype(np.float32);X=(X+x0).astype(np.float32);Z=(Z+z0).astype(np.float32)
Hs=up(nd.gaussian_filter(h,.6),3);RO=up(np.minimum(road,30));RK=up(rock.astype(float));WD=up(woods);LW=up(lawn);GU=up(np.minimum(gulch,30));RF=up(reef);LG=up(nd.gaussian_filter(lagoon.astype(float),2.2));PR=up(pier.astype(float))
big=lambda a:nd.map_coordinates(a.astype(np.float32),[(Z-z0)/STEP*F,(X-x0)/STEP*F],order=1,mode='nearest').astype(np.float32);SH=big(fine);BE=big(mask([line(q) for g,q in W if g.get('natural')=='beach']));WT=big(mask([line(q) for g,q in W if g.get('natural') in('wetland','water')]));WL=big(wallfine)
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(298);sunv=(math.sin(B)*cA-math.cos(B)*sA,-math.sin(B)*sA-math.cos(B)*cA);ALT=math.radians(24)
R=Hs+.2*f1*(1+3*RK)+.09*f2*(1+3*RK);dz,dx=np.gradient(R,PXM);nrm=1/np.sqrt(1+dx*dx+dz*dz);lit=np.clip((-dx*sunv[0]*math.cos(ALT)-dz*sunv[1]*math.cos(ALT)+math.sin(ALT))*nrm,0,1.2)
canopy=np.zeros_like(Hs);yy,xx=(Z-z0)/PXM,(X-x0)/PXM
for x,z,k,s_ in T:
    r=[1.9,1.7,.6][k]*s_;cx,cz=(x-x0-sunv[0]*r*.9)/PXM,(z-z0-sunv[1]*r*.9)/PXM;q=int(r*1.8/PXM)+1;i0,i1,j0,j1=max(0,int(cz)-q),min(gh,int(cz)+q+1),max(0,int(cx)-q),min(gw,int(cx)+q+1)
    if i0<i1 and j0<j1:d=np.hypot(xx[i0:i1,j0:j1]-cx,yy[i0:i1,j0:j1]-cz)*PXM/(r*1.4);canopy[i0:i1,j0:j1]=np.maximum(canopy[i0:i1,j0:j1],smooth(1.05,.35,d+.3*f2[i0:i1,j0:j1]))
for x,z,w,d,a,*_ in kept:  # a house's shadow, away from the sun
    r=max(w,d)*.62;cx,cz=x-sunv[0]*2.4,z-sunv[1]*2.4;q=int(9/PXM);i,j=int((cz-z0)/PXM),int((cx-x0)/PXM);s=np.s_[max(0,i-q):i+q,max(0,j-q):j+q];dd=np.hypot(X[s]-cx,Z[s]-cz);canopy[s]=np.maximum(canopy[s],smooth(r*1.25,r*.7,dd))
canopy=np.maximum(canopy,smooth(1.5,.2,np.abs(WL))*.55)
shade=np.zeros_like(Hs);t=1.5;small=Hs[::2,::2];sh2=np.zeros_like(small)
while t<150:
    q=nd.shift(small,(-sunv[1]*t/PXM/2,-sunv[0]*t/PXM/2),order=0,mode='nearest')-(small+t*math.tan(ALT));sh2=np.maximum(sh2,smooth(-.2-.01*t,.5+.02*t,q));t*=1.09;t+=.8
shade=nd.zoom(sh2,2,order=1)[:gh,:gw];shade=np.pad(shade,((0,gh-shade.shape[0]),(0,gw-shade.shape[1])),mode='edge')
sunlit=lit*(1-shade);hollow=np.clip((nd.gaussian_filter(Hs,14)-Hs)*.13,-.18,.3)
C=lambda *c:np.array(c,np.float32);mix=lambda a,b,t:a+(b-a)*t[...,None].astype(np.float32);flat=lambda c:np.broadcast_to(c,(gh,gw,3))
turf=mix(flat(C(86,100,54)),C(120,120,70),smooth(-.25,.35,f1+.6*f3));mown=mix(flat(C(98,116,62)),C(122,128,74),smooth(-.3,.4,f3+.4*f1));under_=mix(flat(C(54,62,36)),C(78,72,46),smooth(-.3,.3,f1+.4*f3))
col=mix(turf,mown,np.clip(LW,0,1)*.8);col=mix(col,under_,np.clip(WD*1.3+.3*f1,0,1));col=mix(col,C(70,82,46),np.clip(WT,0,1)*.8*smooth(-.3,.3,f1+.3))
# the cliffs are of red-brown tuff and dark basalt; the rock of the low shore is sand turned to stone
tuff=mix(flat(C(84,62,48)),C(142,96,66),smooth(-.3,.45,fbm(X/5,(Z+Hs*2)/5,4)+.6*vn(Hs*.8+f1*2,f3*4)));sandstone=mix(flat(C(92,82,64)),C(148,132,100),smooth(-.3,.4,f1+.5*f2));pale=smooth(7,3,Hs)*smooth(-215,-190,X)
stone=mix(tuff,sandstone,pale);col=mix(col,stone,smooth(.3,.7,RK+.4*f1));col=mix(col,C(74,66,50),smooth(1.5,.3,GU+.8*f1)*.8)
col=mix(col,mix(flat(C(176,154,112)),C(198,178,136),smooth(-.4,.4,f3+.3*f2)),smooth(.35,.65,BE+.35*f1));col=mix(col,C(128,108,78),smooth(1.6,.2,SH+.8*f1)*.5*smooth(.3,.7,BE))
col=mix(col,C(112,102,88),smooth(.5,-.3,RO+.45*f1+.2*f2)*.9);col=mix(col,C(118,120,68),smooth(.35,.0,np.abs(RO-.8)+.8*np.abs(f1))*.45);col=mix(col,C(118,108,88),smooth(.4,.7,PR));col=col*(1+.16*f2+.10*f1)[...,None]
amb,warm=C(.47,.51,.60),C(1.,.84,.62);col=col*(amb*(1-hollow)[...,None]*(1-.3*canopy)[...,None]+warm*(sunlit*(1-.6*canopy))[...,None]*1.2)
under=mix(flat(C(40,40,38)),C(62,58,50),smooth(-.1,.2,f1));under=mix(under,C(132,128,100),np.clip(LG,0,1)*smooth(-.2,.3,f1+.3));coral=mix(flat(C(66,58,42)),C(122,104,72),smooth(-.3,.4,f2+.7*f1));under=mix(under,coral,smooth(.2,.55,RF+.2*f1));col=np.where((SH<0)[...,None]&(PR<.5)[...,None],under*(1+.15*f1)[...,None],col)
lum=nd.gaussian_filter(amb.mean()*(1-hollow)+warm.mean()*sunlit,3);light=nd.map_coordinates(lum,[(gz-z0)/PXM,(gx-x0)/PXM],order=1,mode='nearest')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/norfolk',exist_ok=True);img.save('assets/norfolk/ground.jpg',quality=72,optimize=True,progressive=True)
# --- the rest of the island, and Phillip Island, coarsely ---
fs=24.;fx0,fz0=-1776.,-2376.;fnx,fnz=122,220;gX,gZ=np.meshgrid(fx0+np.arange(fnx)*fs,fz0+np.arange(fnz)*fs);la,lo=world(gX,gZ);rows,cols=(-29-la)*n_,(lo-167)*n_
north=tifffile.imread(sys.argv[4]).astype(float)[-400:] if len(sys.argv)>4 else np.zeros((400,n_));whole=np.vstack([north,tif]);far=nd.map_coordinates(nd.maximum_filter(np.where(whole<1,0,whole),2),[rows+400,cols],order=1,mode='constant')*SCALE
box=(gX>x0+5)&(gX<x1-5)&(gZ>z0+5)&(gZ<z1-5);rim=(gX>x0-fs)&(gX<x1+fs)&(gZ>z0-fs)&(gZ<z1+fs);far=np.where(far<.7,-30,far);far=np.where(rim&(far>0),far-2.2,far);nep=(gZ>430)&(gZ<760)&(gX>-260)&(gX<260)
ins=(gX>x0+fs*1.2)&(gX<x1-fs*1.2)&(gZ>z0+fs*1.2)&(gZ<z1-fs*1.2);far=np.where(ins|nep,-30,far)
ng=8.;nxx,nzz=-200.,470.;NX,NZ=44,36;aX,aZ=np.meshgrid(nxx+np.arange(NX)*ng,nzz+np.arange(NZ)*ng);nh=survey(np.where(tif<.8,-4,tif),aX,aZ)*SCALE;print('nepean',nh.max(),[float(v) for v in (aX[nh>0].min(),aX[nh>0].max(),aZ[nh>0].min(),aZ[nh>0].max())])
# --- all that norfolk-land.js reads ---
info={'nx':nx,'nz':nz,'step':STEP,'x0':x0,'z0':z0,'square':base,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':round(TURN,4),'trees':len(T),'houses':kept,'spots':stands,'signs':signs,
 'walls':[[round(v,2) for v in q] for q in walls],'wreck':[round(v,1) for v in spot(-29.06028,167.955)],'pier':[[round(float(a),2),round(float(b),2)] for a,b in PIER],'named':named,'gate':[round(v,2) for v in GAOLGATE],'mill':[round(v,2) for v in MILL],'gov':[round(v,2) for v in GOV],'salt':[round(v,2) for v in SALT],'lone':[round(v,2) for v in LONE],'fence':[[round(float(a),1),round(float(b),1)] for a,b in FENCE],'nepean':{'nx':NX,'nz':NZ,'step':ng,'x0':nxx,'z0':nzz,'h':[round(float(v),1) for v in nh.ravel()]},'far':{'nx':fnx,'nz':fnz,'step':fs,'x0':fx0,'z0':fz0},
 'tracks':[[n,k,[[round(float(a),1),round(float(b),1)] for a,b in p[::4]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
wallcoarse=at(np.pad(wallfine,((0,F),(0,F)),mode='edge'))
ground=np.where((np.abs(gx)<8)&(gz>-5)&(gz<13),0,np.clip(255*(1-rock)*smooth(.3,1.8,road)*smooth(1.5,5,shore)*smooth(-.5,1.2,hd)*(~nd.binary_dilation(sand))*(1-.55*lawn)*(.45+.55*np.clip(woods*1.4,0,1)),0,255)).astype(np.uint8)
seen=np.where(shore>0,shore,np.maximum(shore,-np.maximum(rd-2.2,0)-.05));seen=np.where(lagoon,np.maximum(np.minimum(shore,-1.6),-5.6-1.2*fbm(gx/14,gz/14,2)),seen);seen=np.where(reef>.55,np.where(lagoon,-3.,-.5),seen)
dist=np.clip(128+seen*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,127)*256).astype('<i2').tobytes() if h.max()<127 else None
if body is None:
    info['tall']=128;head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4);body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,250)*128).astype('<i2').tobytes()
body+=np.array([[ (t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
body+=b' '*(-len(body)%2)+np.round(far*32).astype('<i2').tobytes()
gz2=gzip.compress(body,9,mtime=0);open('assets/norfolk/land.bin.gz','wb').write(gz2);print('land',len(body),len(gz2),'ground',img.size,os.path.getsize('assets/norfolk/ground.jpg'),'far highest',far.max())
if SEE:img.save(SEE+'/ground2.png')
# --- the sky: a clear autumn evening. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.3)**2);low=C(196,196,192)+(C(244,214,168)-C(196,196,192))*warmth[...,None];mid=C(150,174,194);high=C(66,104,146)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(.04,.42,c1+.25*c2-.05)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.4)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.2+.3*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.62);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/norfolk/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/norfolk/sky.jpg'))
