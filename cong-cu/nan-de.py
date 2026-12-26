import numpy as np, sys, time
from math import cos,sin,radians
V=float(sys.argv[1]) if len(sys.argv)>1 else .02
B=dict(pel=0,chest=1,neck=2,head=3,tail=4,F1=5,F2=6,F3=7,F4=8,R1=9,R2=10,R3=11,R4=12) # trai: +0, phai: chan +8
P=[]
def ell(b,c,r,rz=0,k=.05,ry=0,m=0):P.append(('e',b,np.array(c,float),np.array(r,float),radians(rz),radians(ry),k,m))
def cap(b,a,c,ra,rb,k=.05,m=0):P.append(('c',b,np.array(a,float),np.array(c,float),ra,rb,k,m))
# than
ell('chest',(.30,1.33,0),(.53,.43,.335))
ell('pel',(-.22,1.38,0),(.50,.285,.27),4,.12)
ell('pel',(-.66,1.42,0),(.34,.30,.27),-8,.12)
ell('chest',(.68,1.27,0),(.28,.36,.31),0,.1)
ell('chest',(.40,1.65,0),(.34,.16,.13),-4,.1)
# co bap than
ell('chest',(.46,1.58,.20),(.17,.28,.11),-20,.055)
ell('F1',(.58,1.36,.275),(.205,.35,.165),12,.055)
ell('F1',(.35,1.17,.275),(.21,.22,.135),-35,.03)
ell('chest',(.86,1.24,.14),(.14,.23,.15),0,.055)
ell('chest',(.06,1.42,.25),(.36,.19,.09),14,.055)
for i in range(3):ell('chest',(.10-.13*i,1.17+.03*i,.235-.012*i),(.085,.10,.05),30,.05)
ell('pel',(-.36,1.20,.165),(.27,.10,.075),-14,.055)
ell('R1',(-.70,1.47,.20),(.28,.23,.155),-28,.055)
ell('R1',(-.52,1.15,.245),(.20,.33,.165),-14,.055)
ell('R1',(-.85,1.18,.22),(.155,.32,.14),10,.055)
ell('R1',(-.69,1.05,.265),(.12,.23,.11),0,.055)
# chan sau
cap('R2',(-.55,.96,.215),(-.84,.61,.2),.158,.078,.05)
ell('R2',(-.71,.86,.245),(.115,.20,.10),-38,.03)
ell('R2',(-.60,.80,.225),(.06,.16,.065),-42,.03)
ell('R2',(-.875,.585,.2),(.066,.09,.055),20,.03)
cap('R3',(-.865,.55,.2),(-.80,.19,.2),.072,.060,.03)
cap('R3',(-.90,.50,.2),(-.84,.22,.2),.026,.026,.025)
ell('R4',(-.80,.175,.2),(.076,.068,.068),0,.03)
cap('R4',(-.80,.16,.2),(-.75,.075,.2),.052,.056,.03)
for s in(-1,1):ell('R4',(-.725,.05,.2+.036*s),(.098,.062,.036),-14,.006,0,2)
# chan truoc
cap('F2',(.49,1.04,.225),(.57,.59,.205),.155,.082,.05)
ell('F2',(.59,.92,.255),(.09,.20,.09),6,.028)
ell('F2',(.445,.91,.245),(.075,.18,.08),10,.028)
ell('F3',(.578,.565,.205),(.078,.092,.074),0,.03)
cap('F3',(.572,.55,.205),(.572,.19,.2),.069,.058,.03)
cap('F3',(.535,.50,.205),(.54,.22,.2),.024,.024,.025)
ell('F4',(.572,.175,.2),(.074,.068,.068),0,.03)
cap('F4',(.575,.16,.2),(.625,.075,.2),.051,.056,.03)
for s in(-1,1):ell('F4',(.65,.05,.2+.036*s),(.10,.062,.036),-14,.006,0,2)
# co
cap('neck',(.60,1.53,0),(1.09,2.06,0),.335,.205,.10)
cap('neck',(.40,1.72,0),(1.02,2.19,0),.13,.095,.06)
cap('neck',(.80,1.36,.10),(1.16,1.98,.075),.13,.065,.055)
cap('neck',(.56,1.60,.15),(1.08,2.12,.09),.10,.055,.055)
# dau
ell('head',(1.21,2.165,0),(.20,.175,.135),-25,.05)
cap('head',(1.30,2.12,0),(1.60,1.885,0),.128,.088,.05)
ell('head',(1.645,1.865,0),(.066,.080,.080),-35,.03)
ell('head',(1.50,1.855,0),(.150,.052,.062),-36,.02)
ell('head',(1.27,2.01,.062),(.145,.10,.065),-45,.04)
ell('head',(1.335,2.228,.088),(.095,.034,.038),-34,.025)
ell('head',(1.46,2.055,0),(.19,.055,.055),-39,.03)
ell('head',(1.085,2.17,.235),(.060,.036,.14),-10,.03,32)
# sung lon uon ra sau
H=np.array([(1.17,2.26,.062),(1.165,2.50,.085),(1.09,2.74,.125),(.93,2.93,.18),(.71,3.02,.245),(.48,3.0,.31),(.28,2.88,.37),(.14,2.70,.415)],float)
# rau
cap('head',(1.42,1.90,0),(1.41,1.70,0),.082,.068,.05);cap('head',(1.41,1.70,0),(1.31,1.44,0),.066,.012,.03)
cap('tail',(-.93,1.56,0),(-1.10,1.79,0),.075,.035,.04)
# khan va mat day chuyen
KA=np.array([.60,1.53,0]);KD=np.array([.679,.734,0]);KS=.40
def sd(p,X,Y,Z):
    if p[0]=='e':
        _,b,c,r,a,ry,k,m=p;x,y,z=X-c[0],Y-c[1],Z-c[2]
        if a:x,y=x*cos(a)+y*sin(a),-x*sin(a)+y*cos(a)
        if ry:x,z=x*cos(ry)+z*sin(ry),-x*sin(ry)+z*cos(ry)
        k0=np.sqrt((x/r[0])**2+(y/r[1])**2+(z/r[2])**2);k1=np.sqrt((x/r[0]**2)**2+(y/r[1]**2)**2+(z/r[2]**2)**2)
        return k0*(k0-1)/np.maximum(k1,1e-6)
    _,b,a,c,ra,rb,k,m=p;d=c-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1)
    return np.sqrt((X-a[0]-t*d[0])**2+(Y-a[1]-t*d[1])**2+(Z-a[2]-t*d[2])**2)-(ra+(rb-ra)*t)
def smin(a,b,k):h=np.maximum(k-np.abs(a-b),0)/k;return np.minimum(a,b)-h*h*k*.25
# duong cong sung chia nho
def cong(p,n):
    q=np.vstack([2*p[0]-p[1],p,2*p[-1]-p[-2]]);o=[]
    for s in np.linspace(0,len(p)-1-1e-6,n):
        i=int(s);u=s-i;a,b,c,d=q[i:i+4];o.append(.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u**3))
    return np.array(o)
HC=cong(H,29)
def horn(X,Y,Z):
    D=np.full(X.shape,9.,np.float32);n=len(HC)-1
    for i in range(n):
        a,c=HC[i],HC[i+1];d=c-a;t=np.clip(((X-a[0])*d[0]+(Y-a[1])*d[1]+(Z-a[2])*d[2])/(d@d),0,1);s=(i+t)/n
        r=(.098*(1-s)**.62+.012)*(1+.11*np.abs(np.sin(s*46))*(1-s)**.5)
        e=(X-a[0]-t*d[0]);D=np.minimum(D,np.sqrt(e*e+(Y-a[1]-t*d[1])**2+((Z-a[2]-t*d[2])*1.25)**2)-r)
    return D
def full(X,Y,Z,only=None):
    D=None
    for p in P:
        if only and p[1]!=only:continue
        d=sd(p,X,Y,Z).astype(np.float32);D=d if D is None else smin(D,d,p[6])
    if only in(None,'neck'):
        x,y=X-KA[0],Y-KA[1];al=x*KD[0]+y*KD[1]-KS
        nk=np.minimum(sd(P[[i for i,p in enumerate(P) if p[1]=='neck'][0]],X,Y,Z),np.minimum(*[sd(p,X,Y,Z) for p in [p for p in P if p[1]=='neck'][1:3]]))
        D=smin(D,np.maximum(nk-.040,np.abs(al)-.042),.012)
        m=('e','neck',np.array([1.09,1.60,0]),np.array([.03,.085,.085]),radians(-43),0,0,5);D=np.minimum(D,sd(m,X,Y,Z))
    if only in(None,'head'):
        D=smin(D,horn(X,Y,Z),.02)
        e=np.sqrt((X-1.352)**2+(Y-2.165)**2+(Z-.112)**2)
        D=np.maximum(D,-(e-.036)) if only is None else D;D=np.minimum(D,e-.031)
    return D
if __name__=='__main__':
    t=time.time();gx,gy,gz=np.arange(-1.3,1.85,V),np.arange(-.08,3.2,V),np.arange(0,.62,V)
    X,Y,Z=np.meshgrid(gx,gy,gz,indexing='ij');X,Y,Z=[a.astype(np.float32) for a in(X,Y,Z)]
    D=full(X,Y,Z);np.save('/tmp/de/D.npy',D);print(D.shape,time.time()-t)
    # xem nhanh: canh ben, truoc, cheo
    from PIL import Image
    F=np.concatenate([D[:,:,:0:-1],D],2)
    def nhin(F):
        ins=F<0;hit=ins.any(2);i=np.argmax(ins[:,:,::-1],2);i=F.shape[2]-1-i
        g=np.gradient(F);ii,jj=np.indices(hit.shape);n=np.stack([q[ii,jj,i] for q in g],-1);n/=np.linalg.norm(n,axis=-1,keepdims=True)+1e-6
        l=np.array([.5,.75,.45]);l/=np.linalg.norm(l);s=np.clip(n@l,0,1)*.8+.12+.12*n[...,1];s[~hit]=.0
        return (np.clip(s,0,1)*255).astype(np.uint8).T[::-1]
    a=nhin(F);b=nhin(F.transpose(2,1,0));im=np.concatenate([a,b],1);im=Image.fromarray(im);im.resize((im.width*900//im.height,900)).save('/tmp/de/xem.png')
