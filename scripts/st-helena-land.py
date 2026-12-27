#!/usr/bin/env python3
"""Makes the middle of St Helena for st-helena-land.js, a sixth of its real size and in its true proportions: from Jamestown and Rupert's Bay up
the valleys to Plantation House, High Knoll and St Paul's, and over by the Tomb to Longwood and Deadwood Plain, with the rest of the island coarsely
beyond. Run by hand:
  python3 -I scripts/st-helena-land.py <Copernicus tile> <OpenStreetMap table> [preview folder]
It wants numpy, scipy, pillow, tifffile and imagecodecs. The tile is Copernicus_DSM_COG_10_S16_00_W006_00_DEM.tif (heights every 30 m, from
copernicus-dem-30m.s3.amazonaws.com); the table is api.openstreetmap.org/api/0.6/map.json for -5.75,-15.97,-5.71,-15.91 and -5.71,-15.97,-5.665,-15.91,
put together. It writes assets/st-helena: land.bin.gz (as scripts/tristan-land.py does), ground.jpg (the ground from above, the afternoon sun in it)
and sky.jpg. x is east and z south, from the middle of the library's garden room, at the corner of Plantation House's paddock. Heights: (c) DLR e.V.
2010-2014 and (c) Airbus Defence and Space GmbH 2014-2018, provided under COPERNICUS by the European Union and ESA; all rights reserved. Coast,
roads, walls and houses: (c) OpenStreetMap contributors, ODbL 1.0."""
import sys,json,math,gzip,os,heapq
import numpy as np
from scipy import ndimage as nd
from PIL import Image,ImageDraw
import tifffile
TIF,OSM=sys.argv[1:3];SEE=sys.argv[3] if len(sys.argv)>3 else None
SCALE=1/6;STEP=4.;LAT,LON=-15.95583,-5.72176;A=0.;cA,sA=math.cos(A),math.sin(A);TURN=math.atan2(-sA,-cA)
MX=111320*math.cos(math.radians(15.95));MY=110680.
def local(lat,lon):
    e,s=(np.asarray(lon)-LON)*MX*SCALE,-(np.asarray(lat)-LAT)*MY*SCALE;return e*cA+s*sA,-e*sA+s*cA
def world(x,z):
    e,s=x*cA-z*sA,x*sA+z*cA;return LAT-s/SCALE/MY,LON+e/SCALE/MX
spot=lambda la,lo:tuple(map(float,local(la,lo)))
smooth=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rng=np.random.default_rng(1502);P=rng.random((256,256))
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
x0,x1,z0,z1=-350.,790.,-744.,152.;nx,nz=int((x1-x0)/STEP)+1,int((z1-z0)/STEP)+1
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
# (the coast is cut by the table's edges to the west and east, and closed to the south: the land lies between)
def closed(c):
    if np.hypot(*(c[0]-c[-1]))<1:return c
    return np.concatenate([c,[[c[-1][0],6000],[c[0][0],6000]]])
print('coast',[(len(c),c[0].round(),c[-1].round()) for c in pieces])
m=mask([closed(c) for c in pieces]);fine=(nd.distance_transform_edt(m)-nd.distance_transform_edt(~m))*STEP/F;shore=at(fine)
gx,gz=np.meshgrid(x0+np.arange(nx)*STEP,z0+np.arange(nz)*STEP)
def near_line(ls,f=F):  # how far from each point of the grid to the nearest of some lines
    im=Image.new('L',(nx*f,nz*f),255);d=ImageDraw.Draw(im)
    for l in ls:d.line([((x-x0)/STEP*f,(z-z0)/STEP*f) for x,z in l],fill=0,width=1)
    a=np.asarray(im);return (nd.distance_transform_edt(a)*STEP/f)[::f,::f][:nz,:nx] if a.min()==0 else np.full(gx.shape,999.)
area=lambda *t:at(mask([line(q) for g,q in W if len(q)>3 and any(g.get(k)==v for k,v in t)]))
sand,wet,pond=area(('natural','beach')),area(('natural','wetland')),area(('natural','water'))
wood_=area(('natural','wood'),('landuse','forest'));scrub=area(('natural','scrub'));fair=area(('leisure','pitch'),('leisure','park'));open_=area(('natural','grassland'),('landuse','meadow'),('landuse','farmland'),('landuse','grass'))
# --- the heights ---
tif=tifffile.imread(TIF).astype(float);n_=tif.shape[0]
def survey(a,x,z,order=1):
    la,lo=world(x,z);return nd.map_coordinates(a,[(-15-la)*n_,(lo+6)*n_],order=order,mode='nearest')
R0,R1,C0,C1=3240,3560,880,1260;cut=tif[R0:R1,C0:C1].copy();rr,cc=np.mgrid[R0:R1,C0:C1];wx,wz=local(-15-rr/n_,-6+cc/n_);inb=(wx>x0)&(wx<x1)&(wz>z0)&(wz<z1);sea_=nd.map_coordinates(fine,[(wz-z0)/STEP*F,(wx-x0)/STEP*F],order=1,mode='nearest')<0
low=np.where((sea_&inb)|(cut<.8),np.nan,cut);idx=nd.distance_transform_edt(np.isnan(low),return_distances=False,return_indices=True);cut2=low[tuple(idx)];la,lo=world(gx,gz)
real=nd.map_coordinates(cut2,[(-15-la)*n_-R0,(lo+6)*n_-C0],order=3,mode='nearest');h=np.maximum(real,.6)*SCALE
# (the satellite sees roofs and tree tops: where it is not steep the ground is smoothed)
sy,sx=np.gradient(nd.gaussian_filter(h,2.),STEP);flat_=smooth(.45,.15,np.hypot(sx,sy));h=h*(1-flat_)+nd.gaussian_filter(h,1.5)*flat_
sy,sx=np.gradient(nd.gaussian_filter(h,1.2),STEP);steep=np.hypot(sx,sy)
h=h+fbm(gx/24,gz/24,4)*.6*smooth(3,14,shore)*(.35+1.5*smooth(.3,.9,steep))+np.abs(vn(gx/8+3,gz/8))*-2.6*smooth(.5,1.1,steep)*smooth(2,8,shore)+1.1*fbm(gx/9,gz/9,3)*smooth(.45,1,steep)
streams=[line(q) for g,q in W if g.get('waterway')=='stream' and len(q)>1];gulch=near_line(streams);h=h-.75*smooth(3.4,.6,gulch)*smooth(1,6,shore)
h=np.where(pond&(shore>0),h-.5,h)
cliff=smooth(5,12,nd.gaussian_filter(h,2.))*(~sand)
# the land goes down to the sea: gently at the beaches, over rock ledges elsewhere
h=np.where(shore>0,np.minimum(h,np.where(nd.binary_dilation(sand,iterations=2),.1+shore*.17,.3+shore*(2.4+1.2*vn(gx/13,gz/13))+.4*np.maximum(shore,0)**1.5)),-.35-np.minimum(-shore,40)*.17)
# --- the tracks ---
KEEP={'path':1.0,'living_street':1.6,'footway':.9,'steps':.9,'track':1.3,'residential':1.3,'unclassified':1.4,'service':1.1,'secondary':1.8,'tertiary':1.9};ways=[];TOWN=('Main Street','Napoleon Street','Market Street','Side Path','Ladder Hill Road')
inbox=lambda l:l[(l[:,0]>x0+14)&(l[:,0]<x1-14)&(l[:,1]>z0+14)&(l[:,1]<z1-14)]
for t,q in W:
    if t.get('highway') in KEEP and len(q)>1 and t.get('service') not in('driveway','parking_aisle') and (t['highway']!='service' or np.hypot(*(line(q)-[9,3]).T).min()<14 or t.get('name')):
        k=inbox(line(q))
        if t['highway'] in('residential','service','footway','path','unclassified') and len(k) and k[:,1].max()<-455 and 38<k[:,0].mean()<150 and k[:,1].min()>-600 and t.get('name') not in TOWN and np.hypot(*(k[-1]-k[0]))<60:continue
        if len(k)>1:ways.append([t.get('name') or '',t['highway'],k,None])
def even(l,s=1.5):
    d=np.r_[0,np.cumsum(np.hypot(np.diff(l[:,0]),np.diff(l[:,1])))];n=max(2,int(d[-1]/s)+1);t=np.linspace(0,d[-1],n);return np.stack([np.interp(t,d,l[:,0]),np.interp(t,d,l[:,1])],1)
allpts=np.concatenate([even(w[2]) for w in ways])
def nearest(x,z,far=0):
    d=np.hypot(allpts[:,0]-x,allpts[:,1]-z);d=np.where(d<far,1e9,d);return allpts[int(d.argmin())]
JUNCTION=None
# only what can be walked to from the paddock: a road that touches none of the others leads nowhere
_=[even(w[2]) for w in ways];main={int(np.argmin([np.hypot(l[:,0]-10,l[:,1]+30).min() for l in _]))};grew=True
while grew:
    grew=False
    for i,l in enumerate(_):
        if i not in main and any(np.hypot(l[None,:,0]-_[j][:,None,0],l[None,:,1]-_[j][:,None,1]).min()<2.2 for j in main if (l.min(0)-3<_[j].max(0)).all() and (l.max(0)+3>_[j].min(0)).all()):main.add(i);grew=True
print('roads joined',len(main),'of',len(ways));ways=[w for i,w in enumerate(ways) if i in main]
near_way=lambda x,z:(lambda P:tuple(map(float,P[int(np.hypot(P[:,0]-x,P[:,1]-z).argmin())])))(np.concatenate([even(w[2]) for w in ways]))
def lead(name,*pts):ways.append([name,'path',np.array(pts,float),None])
HOUSE=(17.,-6.);LADDER=next(line(q) for t,q in W if t.get('name')=="Jacob's Ladder");LADDER=LADDER[np.argsort(LADDER[:,0])]
P_={k:spot(*v) for k,v in {'plantation':(-15.95535,-5.72081),'cathedral':(-15.95683,-5.72024),'knoll':(-15.94373,-5.71669),'ladder':(-15.92613,-5.71987),'castle':(-15.92468,-5.71832),'church':(-15.92523,-5.71800),'ruperts':(-15.92212,-5.71086),
 'briars':(-15.94345,-5.7097),'waterfall':(-15.94785,-5.71515),'tomb':(-15.95921,-5.6982),'halley':(-15.96195,-5.69946),'longwood':(-15.94996,-5.68305),'deadwood':(-15.93663,-5.68751),'boers':(-15.95717,-5.71604)}.items()}
print('want',{k:[round(a) for a in v] for k,v in P_.items()},'ladder',LADDER.round(1).tolist())
JUNCTION=list(map(float,near_way(0,-24)));print('junction',JUNCTION)
ways.append(['To the paddock','path',np.array([[0,-14.5],[0,-17.5],JUNCTION],float),None])
ways.append(["Jacob's Ladder",'steps',np.array([near_way(*LADDER[0]),LADDER[0],LADDER[-1],near_way(*LADDER[-1])],float),None])
for k,p in P_.items():
    if k in('plantation',):continue
    q=near_way(*p);d=math.dist(p,q)
    if d>1.5:lead('To '+k,q,[(p[0]*2+q[0])/3,(p[1]*2+q[1])/3],p)
sample=lambda a,p,order=1:nd.map_coordinates(a,[(p[:,1]-z0)/STEP,(p[:,0]-x0)/STEP],order=order,mode='nearest')
pad=lambda p:(np.abs(p[:,0])<9.6)&(p[:,1]>-15)&(p[:,1]<4)
tracks=[(w[0],w[1],even(w[2]),w[3]) for w in ways];tracks=[(n,k,(p if n=='To the paddock' else p[~pad(p)]),e) for n,k,p,e in tracks];tracks=[t for t in tracks if len(t[2])>1]
# the paddock is level, and the house beside it
hs=float(np.median(h[(np.abs(gx)<9)&(gz>-14)&(gz<2)]));base=round(hs*4)/4;d=np.maximum(np.maximum(np.maximum(-gx-10,gx-24),0),np.maximum(np.maximum(-gz-16,gz-4.4),0));k=smooth(16,0,d);h=h*(1-k)+base*k
ww=np.zeros_like(h);wh=np.zeros_like(h);road=np.full(h.shape,99.);climb=np.zeros(h.shape,bool);soft=nd.gaussian_filter(h,1.5)
for n,k,p,e in tracks:
    y=nd.gaussian_filter1d(sample(soft,p),5,mode='nearest');half=KEEP[k]
    for (x,z),v in zip(p,y):
        i0,i1=max(0,int((z-z0)/STEP)-3),int((z-z0)/STEP)+5;j0,j1=max(0,int((x-x0)/STEP)-3),int((x-x0)/STEP)+5
        d=np.hypot(gx[i0:i1,j0:j1]-x,gz[i0:i1,j0:j1]-z);w=np.maximum(0,1-d/6)**3;ww[i0:i1,j0:j1]+=w;wh[i0:i1,j0:j1]+=w*v;road[i0:i1,j0:j1]=np.minimum(road[i0:i1,j0:j1],d-half)
        if k in('path','footway','steps'):climb[i0:i1,j0:j1]|=d<4
k=smooth(4.2,.9,road)*(shore>0);h=np.where(ww>1e-6,h*(1-k)+wh/np.maximum(ww,1e-9)*k,h)
# the Heart Shaped Waterfall comes over a cliff that the survey, a point every thirty metres, has as a slope
FALL=(100.,-141.);k=smooth(17,9,np.abs(gz-FALL[1]))*smooth(80,90,gx)*smooth(126,114,gx);h=h*(1-k)+np.where(gx<FALL[0]-5,83.5,68.6+.05*np.abs(gz-FALL[1]))*k
# Jacob's Ladder goes straight up the side of the valley, as it does
u=LADDER[-1]-LADDER[0];LL=float(np.hypot(*u));u/=LL;ya,yb=[float(v) for v in sample(nd.gaussian_filter(h,1.),np.array([LADDER[0]-u*2,LADDER[-1]+u*3]))];tt=(gx-LADDER[0][0])*u[0]+(gz-LADDER[0][1])*u[1];oo=np.abs((gx-LADDER[0][0])*-u[1]+(gz-LADDER[0][1])*u[0]);
print('ladder',LL,ya,yb);lad=(tt>-7)&(tt<LL+7)&(oo<3.4);k=smooth(13,7,oo)*smooth(-9,-4,tt)*smooth(LL+9,LL+4,tt);h=h*(1-k)+(ya+(yb-ya)*np.clip(tt/LL,0,1))*k;road=np.where(lad,np.minimum(road,oo-1.5),road)
inn=(np.abs(gx)<10.2)&(gz>-15.4)&(gz<4.4);h=np.where(inn,base-.03,h);h=np.where(shore>0,np.maximum(h,.1),h)
# --- where one can walk ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);edge=(gx>x0+12)&(gx<x1-12)&(gz>z0+12)&(gz<z1-12)
ok=(shore>.8)&edge&~pond&((steep<.75)|(road<np.where(climb,1.8,1.3)));names=nd.label(ok,np.ones((3,3)))[0];walk=names==names[int(round((-8-z0)/STEP)),int(round(-x0/STEP))]
n1=fbm(gx/60+4,gz/60,4);n2=fbm(gx/13,gz/13+8,3);deep_=smooth(-.4,-2.2,h-nd.gaussian_filter(h,9))
green=smooth(48,74,h+9*n1);woods=np.clip(np.where(wood_,1.,0)+.45*scrub*green+(.5*smooth(.3,.9,deep_)+.42*smooth(.45,.9,steep)+.30*smooth(.05,.3,n1))*green,0,1)*smooth(3,9,shore)*(~fair);woods=np.where(open_&~wood_,woods*.25,woods)
rock=np.maximum(smooth(.8,1.45,steep+.3*n2+.25*(1-green)),smooth(3.2,1.,shore)*(~nd.binary_dilation(sand,iterations=1)));lawn=np.clip(fair*1.+open_*.7*green,0,1)*(1-woods)*green;lawn=np.where((np.abs(gx-7)<17)&(gz>-16)&(gz<4),1,lawn)
# --- the houses ---
want={**P_,'plantation':(HOUSE[0]-1,HOUSE[1]-6.5),'longwood':(P_['longwood'][0]-9,P_['longwood'][1]+4),'briars':(P_['briars'][0]+5,P_['briars'][1]+4),'cathedral':(P_['cathedral'][0]-7,P_['cathedral'][1]+3),'church':(P_['church'][0]+3.4,P_['church'][1]+1),'tomb':(P_['tomb'][0],P_['tomb'][1]-5),'knoll':(P_['knoll'][0]+3,P_['knoll'][1]+10)}
# The great buildings, each in its own place and somewhat larger than it should be: Plantation House, Longwood, St Paul's, St James's, the Castle, the Briars.
kept=[];named={};found=[]
for t,q in W:
    if t.get('building') and len(q)>3:
        l=line(q)[:-1];c=l.mean(0);s_=np.roll(l,-1,0)-l;L=np.hypot(*s_.T);i=int(L.argmax());a=math.atan2(s_[i][1],s_[i][0]);u_=np.array([math.cos(a),math.sin(a)]);v=np.array([-u_[1],u_[0]]);found.append([*map(float,c),float(np.ptp(l@u_)),float(np.ptp(l@v)),a,t.get('name','')])
big_={'Plantation House':('plantation',3,13.,8.),'Longwood House':('longwood',4,13.,6.4),'St. Paul’s Cathedral':('cathedral',5,9.6,5.),"Saint James' Church":('church',6,8.6,4.6),'The Castle':('castle',7,11.,5.),'Pavillon des Briars':('briars',8,5.4,4.4)}
RP=np.concatenate([p for n,k,p,e in tracks]);rng2=np.random.default_rng(1659)
def face(x,z,a):  # the side of a house that looks at the nearest road
    P=RP[np.hypot(RP[:,0]-x,RP[:,1]-z).argmin()];b=math.atan2(P[0]-x,P[1]-z);y=-a;return min((y+i*math.pi/2 for i in range(4)),key=lambda v:abs(math.remainder(v-b,2*math.pi)))
for x,z,w,d,a,n in found:
    if n in big_:
        key,k_,W_,D_=big_[n]
        if k_==3:x,z=HOUSE
        y=0. if k_==3 else face(x,z,a);
        if k_==3:y=math.pi
        kept.append([round(x,2),round(z,2),W_,D_,round(math.remainder(y,2*math.pi),3),key,k_])
# Jamestown's streets are lined on both sides, house against house, as they are; the houses themselves are the library's
for n,k,p,e in tracks:
    if n not in('Main Street','Napoleon Street','Market Street'):continue
    for side in(-1,1):
        t_=2.6
        L_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        while t_<L_[-1]-2:
            W_=4.6+1.9*rng2.random();q=np.array([np.interp(t_+W_/2,L_,p[:,0]),np.interp(t_+W_/2,L_,p[:,1])]);b=np.array([np.interp(t_+W_/2+1,L_,p[:,0]),np.interp(t_+W_/2+1,L_,p[:,1])])-np.array([np.interp(t_+W_/2-1,L_,p[:,0]),np.interp(t_+W_/2-1,L_,p[:,1])]);b/=max(1e-6,np.hypot(*b));o_=np.array([-b[1],b[0]])*side
            c=q+o_*(KEEP[k]+2.75);t_+=W_*.55;pt=c[None]
            if sample(road,pt)[0]<2.1 or sample(road,(c+o_*1.9)[None])[0]<.2 or any(math.dist(c,k2[:2])<(W_+k2[2])/2+.12 for k2 in kept) or any(math.dist(c,v)<4.4 for v in want.values()) or sample(shore,pt)[0]<5 or oo[int((c[1]-z0)/STEP),int((c[0]-x0)/STEP)]<5 and lad[int((c[1]-z0)/STEP),int((c[0]-x0)/STEP)]:continue
            kept.append([round(float(c[0]),2),round(float(c[1]),2),round(W_,2),4.2,round(math.remainder(math.atan2(-o_[0],-o_[1]),2*math.pi),3),n,[0,9,10][int(rng2.random()*3)]])
print('in the town',sum(k[6] in(0,9,10) for k in kept))
for x,z,w,d,a,n in sorted(found,key=lambda q:-q[2]*q[3]):
    if n in big_ or not(x0+18<x<x1-18 and z0+18<z<z1-18) or -14<x<30 and -26<z<9 or w*d<1.6:continue
    if 36<x<100 and z<-583 or math.dist((x,z),spot(-15.92457,-5.71835))<8:continue   # the wharf, and the way through the arch, are kept clear
    town=z<-455 and 45<x<110;k_=0 if town and (rng2.random()<.75) else 1 if rng2.random()<.7 else 2
    W_,D_=[(5.6+1.6*rng2.random(),4.),(6.+1.4*rng2.random(),4.2),(4.4+rng2.random(),3.4)][k_];y=face(x,z,a);pt=np.array([[x,z]]);r_=W_/2
    # it stands back from the road it faces
    gap=float(sample(road,pt)[0]);dx_,dz_=math.sin(y),math.cos(y)
    if gap<D_/2+.5:x-=dx_*(D_/2+.6-gap);z-=dz_*(D_/2+.6-gap);pt=np.array([[x,z]])
    if sample(road,pt)[0]<D_/2+.2 or sample(shore,pt)[0]<4 or sample(steep,pt)[0]>.62:continue
    if any(math.dist((x,z),k[:2])<(r_+max(k[2],k[3])/2)*(.9 if town else 1.25) for k in kept) or any(math.dist((x,z),v)<r_+2.2 for v in want.values()) or oo[int((z-z0)/STEP),int((x-x0)/STEP)]<5 and lad[int((z-z0)/STEP),int((x-x0)/STEP)]:continue
    if not town and rng2.random()<.5:continue
    kept.append([round(x,2),round(z,2),round(W_,2),round(D_,2),round(math.remainder(y,2*math.pi),3),n,k_ or [0,9,10][int(rng2.random()*3)]])
# --- the walls: High Knoll Fort, the sea wall of Jamestown, and what holds up the roads ---
walls=[];K_=P_['knoll'];tall_=lambda m:4.2 if math.dist(m,K_)<40 else 2.9 if m[1]<-540 else 1.1
def lay(l,tall,skip):
    for a,c in zip(l,l[1:]):
        D=float(np.hypot(*(c-a)));n=max(1,int(round(D/2.4)))
        if D<.35:continue
        for i in range(n):
            u,v=a+(c-a)*i/n,a+(c-a)*(i+1)/n;m_=(u+v)/2
            if skip(m_):continue
            walls.append([float(m_[0]),float(m_[1]),D/n,math.atan2(c[1]-a[1],c[0]-a[0]),tall(m_)])
off=lambda m_:sample(road,m_[None])[0]<.2 or abs(m_[0])<14 and -18<m_[1]<6 or not(x0+15<m_[0]<x1-15 and z0+15<m_[1]<z1-15)
for t,q in W:
    if t.get('barrier') in('wall','retaining_wall','city_wall') and len(q)>1:lay(line(q),tall_,off)
FORT=[l for t,q in W if t.get('barrier')=='city_wall' or t.get('historic') or t.get('military') for l in [line(q)] if np.hypot(*(l.mean(0)-K_))<40];print('fort',[(len(l),l.min(0).round(),l.max(0).round()) for l in FORT],'walls near',sum(math.dist(w[:2],K_)<40 for w in walls))
hd=np.full(h.shape,99.)
for x,z,w,d,*_ in kept:
    q=np.hypot(gx-x,gz-z)-max(w,d)/2;hd=np.minimum(hd,q);v=float(sample(h,np.array([[x,z]]))[0]);k=smooth(2.6,.5,q);h=h*(1-k)+v*k
walls=[q for q in walls if all(math.hypot(q[0]-k[0],q[1]-k[1])>min(k[2],k[3])*.5+.35 for k in kept)]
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
hub=[int(np.hypot(P0[:,0],P0[:,1]+14.5).argmin())];gate=int(np.hypot(P0[:,0]-JUNCTION[0],P0[:,1]-JUNCTION[1]).argmin())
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
posts=[[*pts[gate],gate]];cand.sort(key=lambda c:(-c[0],routes['castle'][0].get(c[1],0)))
for n,i in cand:
    if all(math.dist(pts[i],q[:2])>55 for q in posts):posts.append([*pts[i],i])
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
# The first post stands across the road, where it is seen from the garden room over the paddock's gate.
signs[0]=[0.,-21.6]+list(signs[0][2:])
# --- what grows: the island's own pine, in rows, in woods and alone; the lower trees of the gullies; and flax on the cliffs ---
sy,sx=np.gradient(h,STEP);steep=np.hypot(sx,sy);clear=np.minimum.reduce([np.hypot(gx-v[0],gz-v[1])-4.5 for v in stands.values()]+[np.hypot(gx-q[0],gz-q[1])-1.8 for q in signs])
bare=(np.maximum(np.maximum(-gx-12,gx-26),np.maximum(-gz-26,gz-6))>0)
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
    x,z=x0+u*(nx-1)*STEP,z0+v*(nz-1)*STEP;i,j=int(round((z-z0)/STEP)),int(round((x-x0)/STEP));w=woods[i,j]
    if shore[i,j]<2.5 or steep[i,j]>1.7:continue
    G=green[i,j]
    if w>.25 and q<.34*w:plant(x,z,0 if s_<.16 else 1,.6+.65*((s_*7)%1),3.6)
    elif q<.004*G:plant(x,z,0 if s_<.3 else 1,.7+.5*s_,9)
    elif q<.022*G and n2[i,j]>.05:plant(x,z,2,.7+.6*s_,2.)
    elif G<.4 and q<.006 and deep_[i,j]>.2:plant(x,z,1,.5+.3*s_,6)
from collections import Counter
print('plants',len(T),Counter(t[2] for t in T))
# --- the ground from above, the low sun in it ---
PXM=.6;gw,gh=int((nx-1)*STEP/PXM),int((nz-1)*STEP/PXM);X,Z=np.meshgrid((np.arange(gw)+.5)*PXM,(np.arange(gh)+.5)*PXM);GI=[Z/STEP,X/STEP];up=lambda a,o=1:nd.map_coordinates(a,GI,order=o,mode='nearest').astype(np.float32);X=(X+x0).astype(np.float32);Z=(Z+z0).astype(np.float32)
Hs=up(nd.gaussian_filter(h,.6),3);RO=up(np.minimum(road,30));RK=up(rock.astype(float));WD=up(woods);LW=up(lawn);GU=up(np.minimum(gulch,30));GR=up(green)
big=lambda a:nd.map_coordinates(a.astype(np.float32),[(Z-z0)/STEP*F,(X-x0)/STEP*F],order=1,mode='nearest').astype(np.float32);SH=big(fine);WL=big(wallfine)
# the roads are painted from their own lines: on the ground's four-metre squares a footpath is lost between two points
for half_ in sorted(set(KEEP.values())):
    dry=np.ones((gh,gw),bool)
    for n,k,p,e in tracks:
        if KEEP[k]!=half_:continue
        L_=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))];t_=np.arange(0,L_[-1],PXM*.7);i_=((np.interp(t_,L_,p[:,1])-z0)/PXM).astype(int);j_=((np.interp(t_,L_,p[:,0])-x0)/PXM).astype(int);o_=(i_>=0)&(j_>=0)&(i_<gh)&(j_<gw);dry[i_[o_],j_[o_]]=False
    if not dry.all():RO=np.minimum(RO,nd.distance_transform_edt(dry)*PXM-half_)
f1=fbm(X/9,Z/9,4);f2=fbm(X/2.2+9,Z/2.2,3);f3=fbm(X/30+2,Z/30+7,4)
B=math.radians(292);sunv=(math.sin(B)*cA-math.cos(B)*sA,-math.sin(B)*sA-math.cos(B)*cA);ALT=math.radians(30)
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
col=mix(turf,mown,np.clip(LW,0,1)*.8);col=mix(col,under_,np.clip(WD*1.3+.3*f1,0,1));
# below the green heights the island is bare: ash, clay and old lava, red, purple and grey
waste=mix(flat(C(104,84,66)),C(134,106,82),smooth(-.35,.4,f3+.5*f1));waste=mix(waste,C(98,96,62),smooth(.0,.45,f1-.3*f3)*.6);col=mix(waste,col,np.clip(GR+.5*np.clip(WD,0,1),0,1))
band=vn(Hs*.55+f1*2,f3*3)+.5*vn(Hs*1.7+f1*2+9,f3*5);tuff=mix(flat(C(66,56,52)),C(122,88,70),smooth(-.35,.45,band+.5*f1));stone=mix(tuff,C(86,80,78),smooth(.1,.5,f3+.3*f2)*.6);col=mix(col,stone,smooth(.3,.7,RK+.4*f1))
col=mix(col,C(74,66,50),smooth(1.5,.3,GU+.8*f1)*.8)
col=mix(col,C(134,122,103),smooth(.55,-.35,RO+.28*f1+.12*f2)*.95);col=mix(col,C(118,120,68),smooth(.35,.0,np.abs(RO-.8)+.8*np.abs(f1))*.45);col=col*(1+.16*f2+.10*f1)[...,None]
amb,warm=C(.47,.51,.60),C(1.,.84,.62);col=col*(amb*(1-hollow)[...,None]*(1-.3*canopy)[...,None]+warm*(sunlit*(1-.6*canopy))[...,None]*1.2)
under=mix(flat(C(40,40,38)),C(62,58,50),smooth(-.1,.2,f1));col=np.where((SH<0)[...,None],under*(1+.15*f1)[...,None],col)
lum=nd.gaussian_filter(amb.mean()*(1-hollow)+warm.mean()*sunlit,3);light=nd.map_coordinates(lum,[(gz-z0)/PXM,(gx-x0)/PXM],order=1,mode='nearest')
img=Image.fromarray(np.uint8(np.clip(col,0,255)));os.makedirs('assets/st-helena',exist_ok=True);img.save('assets/st-helena/ground.jpg',quality=72,optimize=True,progressive=True)
# --- the rest of the island, coarsely ---
fs=24.;fx0,fz0=-1608.,-1200.;fnx,fnz=140,120;gX,gZ=np.meshgrid(fx0+np.arange(fnx)*fs,fz0+np.arange(fnz)*fs);la,lo=world(gX,gZ);rows,cols=(-15-la)*n_,(lo+6)*n_
whole=np.vstack([tif,np.repeat(np.zeros((1,n_)),400,0)]);SOUTH=tifffile.imread(sys.argv[4]).astype(float)[:400] if len(sys.argv)>4 else whole[n_:];whole[n_:]=SOUTH
far=nd.map_coordinates(nd.maximum_filter(np.where(whole<1,0,whole),2),[rows,cols],order=1,mode='constant')*SCALE
rim=(gX>x0-fs)&(gX<x1+fs)&(gZ>z0-fs)&(gZ<z1+fs);far=np.where(far<.7,-30,far);far=np.where(rim&(far>0),far-3.4,far);ins=(gX>x0+fs*1.2)&(gX<x1-fs*1.2)&(gZ>z0+fs*1.2)&(gZ<z1-fs*1.2);far=np.where(ins,-30,far)
# --- all that st-helena-land.js reads ---
info={'nx':nx,'nz':nz,'step':STEP,'x0':x0,'z0':z0,'square':base,'sun':[round(sunv[0],4),round(sunv[1],4)],'turn':round(TURN,4),'trees':len(T),'houses':kept,'spots':stands,'signs':signs,
 'walls':[[round(v,2) for v in q] for q in walls],'ladder':[[round(float(v),2) for v in LADDER[0]],[round(float(v),2) for v in LADDER[-1]],round(ya,2),round(yb,2)],'knoll':[round(v,2) for v in K_],'tomb':[round(v,2) for v in P_['tomb']],'fall':list(FALL),'arch':[round(v,2) for v in spot(-15.92457,-5.71835)],'mills':[[round(v,1) for v in spot(*c)] for t,c in PT if t.get('generator:source')=='wind'],'boers':[round(v,2) for v in P_['boers']],'far':{'nx':fnx,'nz':fnz,'step':fs,'x0':fx0,'z0':fz0},
 'tracks':[[n,k,[[round(float(a),1),round(float(b),1)] for a,b in p[::4]]+[[round(float(p[-1][0]),1),round(float(p[-1][1]),1)]]] for n,k,p,e in tracks]}
head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4)
wallcoarse=at(np.pad(wallfine,((0,F),(0,F)),mode='edge'))
ground=np.where((np.abs(gx-7)<19)&(gz>-16)&(gz<5),0,np.clip(255*(1-rock)*smooth(.3,1.8,road)*smooth(1.5,5,shore)*smooth(-.5,1.2,hd)*(.25+.75*green)*(1-.55*lawn)*(.45+.55*np.clip(woods*1.4,0,1)),0,255)).astype(np.uint8)
seen=shore
dist=np.clip(128+seen*4,0,255).astype(np.uint8)
body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,127)*256).astype('<i2').tobytes() if h.max()<127 else None
if body is None:
    info['tall']=128;head=json.dumps(info,ensure_ascii=False,separators=(',',':')).encode();head+=b' '*(-len(head)%4);body=len(head).to_bytes(4,'little')+head+np.round(np.clip(h,-120,250)*128).astype('<i2').tobytes()
body+=np.array([[ (t[0]-x0)*32,(t[1]-z0)*32,t[2],t[3]*1000] for t in T]).round().astype('<u2').tobytes()+(walk*255).astype(np.uint8).tobytes()+ground.tobytes()+dist.tobytes()+np.clip(light*150,0,255).astype(np.uint8).tobytes()
body+=b' '*(-len(body)%2)+np.round(far*32).astype('<i2').tobytes()
gz2=gzip.compress(body,9,mtime=0);open('assets/st-helena/land.bin.gz','wb').write(gz2);print('land',len(body),len(gz2),'ground',img.size,os.path.getsize('assets/st-helena/ground.jpg'),'far highest',far.max())
if SEE:img.save(SEE+'/ground2.png')
# --- the sky: a hazy afternoon, the cloud on the heights. Across, once round from the island's +z towards +x; up, from just under the horizon to overhead ---
w_,h_=2048,640;az=np.linspace(0,2*math.pi,w_,endpoint=False)[None,:];el=((1-np.arange(h_)/(h_-1))**1.7*92-2)[:,None];saz=math.atan2(sunv[0],sunv[1]);off=np.angle(np.exp(1j*(az-saz)));e=np.radians(el);dome=1/np.maximum(np.sin(np.maximum(e,.02)),.02)
warmth=np.exp(-(off/1.3)**2);low=C(196,196,192)+(C(244,214,168)-C(196,196,192))*warmth[...,None];mid=C(150,174,194);high=C(66,104,146)
sky=np.broadcast_to(low,(h_,w_,3)).copy();sky=sky+(mid-sky)*smooth(0,17,el)[...,None];sky=sky+(high-sky)*smooth(12,70,el)[...,None]
r_=np.minimum(dome,14.);u_,v_=np.sin(az)*np.cos(e)*r_,np.cos(az)*np.cos(e)*r_;c1=fbm(u_*1.15+40,v_*1.15+11,6);c2=fbm(u_*3.1+7,v_*3.1+3,4);cl=smooth(-.04,.36,c1+.25*c2-.02)*smooth(1.5,9,el);cl=cl*(1-.35*smooth(50,85,el))
edge=smooth(.0,.16,c1+.25*c2-.06)*smooth(.42,.12,c1+.25*c2-.05)*smooth(1.5,9,el);body=C(168,172,182)+(C(226,190,156)-C(168,172,182))*warmth[...,None];sky=sky+(body-sky)*(cl*.4)[...,None];sky=sky+(C(246,232,208)-sky)*(edge*(.2+.3*warmth))[...,None]
low_=fbm(np.sin(az)*5+9,np.cos(az)*5+el*.42,5);bank=smooth(.02,.3,low_)*smooth(.6,2.4,el)*smooth(9,4,el);sky=sky+(C(206,196,190)+(C(250,220,176)-C(206,196,190))*warmth[...,None]-sky)*(bank*.6)[...,None]
d=np.hypot(off*np.cos(e),e-ALT*.62);sky=sky+(C(255,236,196)-sky)*(.75*np.exp(-(d/.16)**2)+.3*np.exp(-(d/.6)**2))[...,None];sky=sky+(C(255,250,232)-sky)*smooth(.034,.026,d)[...,None]
Image.fromarray(np.uint8(np.clip(sky,0,255))).save('assets/st-helena/sky.jpg',quality=84,optimize=True,progressive=True);print('sky',os.path.getsize('assets/st-helena/sky.jpg'))
