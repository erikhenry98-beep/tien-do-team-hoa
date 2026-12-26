import sys;sys.path.insert(0,'/tmp/de')
import numpy as np,struct,time
from skimage.measure import marching_cubes
import fast_simplification as fs
sys.argv=['x','.0125'];import importlib;N=importlib.import_module("nan-de")
V=.0125;t=time.time()
gx,gy,gz=np.arange(-1.3,1.85,V),np.arange(-.08,3.2,V),np.arange(0,.62,V)
G=[a.astype(np.float32) for a in np.meshgrid(gx,gy,gz,indexing='ij')]
from concurrent.futures import ThreadPoolExecutor as T
with T(4) as e:D=np.concatenate(list(e.map(lambda i:N.full(*[a[i] for a in G]),np.array_split(np.arange(len(gx)),4))))
F=np.concatenate([D[:,:,:0:-1],D],2);v,f,_,_=marching_cubes(F,0,spacing=(V,V,V));v+=[gx[0],gy[0],-gz[-1]]
v,f=fs.simplify(v.astype(np.float32),f.astype(np.int32),target_count=20000,agg=4)
print('luoi',v.shape,f.shape,time.time()-t)
S=lambda p:N.full(p[:,0],p[:,1],np.abs(p[:,2]))
def grad(p,h=.004):return np.stack([S(p+np.eye(3)[i]*h)-S(p-np.eye(3)[i]*h) for i in range(3)],1)
n=grad(v);n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-9
v=v-n*S(v)[:,None]*.9
# huong mat luoi dung chieu
fn=np.cross(v[f[:,1]]-v[f[:,0]],v[f[:,2]]-v[f[:,0]]);
if (fn*n[f[:,0]]).sum(1).mean()<0:f=f[:,::-1]
ao=np.ones(len(v));
rng=np.random.default_rng(1);dirs=rng.normal(size=(14,3));dirs/=np.linalg.norm(dirs,axis=1,keepdims=True);oc=np.zeros(len(v))
for d in dirs:
    d2=n+.9*d;d2/=np.linalg.norm(d2,axis=1,keepdims=True)+1e-6
    for h in(.05,.16):oc+=np.clip(1-S(v+d2*h)/(h*.8),0,1)/28
ao=np.clip(1-oc*1.25,0,1)
cv=np.clip(.5+(S(v+n*.02)+S(v-n*.02)-0)*0+0.5*np.tanh(sum((S(v+np.eye(3)[i]*.025)+S(v-np.eye(3)[i]*.025)) for i in range(3))/.025*.5-.0)*1.0,0,1)
# trong so xuong
X,Y,Z=v[:,0],v[:,1],np.abs(v[:,2]);bn=list(N.B);d=np.full((len(v),len(bn)),9.)
for p in N.P:i=bn.index(p[1]);d[:,i]=np.minimum(d[:,i],N.sd(p,X,Y,Z))
hs=N.horn(X,Y,Z);ih=bn.index('head');eye=np.sqrt((X-1.352)**2+(Y-2.165)**2+(Z-.112)**2)-.031;d[:,ih]=np.minimum(d[:,ih],np.minimum(hs,eye))
w=np.exp(-(d-d.min(1,keepdims=True))*24);w[hs<.012]=0;w[hs<.012,ih]=1
al=(X-.60)*N.KD[0]+(Y-1.53)*N.KD[1]-N.KS
idx=np.argsort(-w,1)[:,:3];ww=np.take_along_axis(w,idx,1);ww[ww<.03]=0;ww/=ww.sum(1,keepdims=True)
bid=idx+np.where((idx>=5)&(v[:,2:3]<0),8,0)
rb=np.clip((1.86-v[:,1])/.14,0,1)*((v[:,0]>1.24)&(v[:,1]<1.86)&(v[:,1]>1.3)&(ww[:,0]>.5));sel=rb>0;bid[sel,0]=3;bid[sel,1]=21;ww[sel]=np.stack([1-rb[sel],rb[sel],0*rb[sel]],1)
W=np.round(ww*255).astype(int);W[:,0]=255-W[:,1]-W[:,2]
# chat lieu
m=np.zeros(len(v),int);m[(hs<.006)]=1
hoof=np.min([N.sd(p,X,Y,Z) for p in N.P if p[7]==2],0);m[(hoof<.006)&(Y<.10)]=2;m[eye<.004]=3
allnk=np.min([N.sd(p,X,Y,Z) for p in N.P if p[1]=='neck'],0);m[(np.abs(al)<.047)&(allnk>.018)&(allnk<.075)&(Y>1.45)]=4
med=N.sd(('e','n',np.array([1.09,1.60,0]),np.array([.03,.085,.085]),N.radians(-43),0,0,5),X,Y,Z);m[med<.006]=5
ss=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
fur=.49+.0*X;fur+=.5*ss(.1,.6,X)*ss(1.35,1.75,Y);fur+=.35*ss(.55,.85,X)*(1-ss(1.2,1.5,Y))*ss(.9,1.1,Y)
fur*=.25+.75*ss(.55,1.0,Y);hd=ss(1.12,1.28,X)*ss(1.75,1.9,Y);fur=fur*(1-hd)+.16*hd
bd=ss(1.86,1.76,Y)*0+((X>1.24)&(Y<1.84)&(Y>1.3));fur=np.where(bd,1.,fur);fur=np.where((X<-.93)&(Y>1.5),.7,fur);fur[m>0]=0
o=np.zeros(len(v),np.dtype([('p','<i2',3),('ao','u1'),('cv','u1'),('n','i1',3),('fur','u1'),('b','u1',3),('m','u1'),('w','u1',3),('z','u1')]))
o['p']=np.round(v*8000);o['ao']=ao*255;o['cv']=cv*255;o['n']=np.round(n*127);o['fur']=np.clip(fur,0,1)*255;o['b']=bid;o['m']=m;o['w']=W
f=f[np.lexsort((v[f[:,0],0],))]
open('/tmp/de/de.bin','wb').write(struct.pack('<II',len(v),f.size)+o.tobytes()+f.astype('<u2').tobytes())
print(o.dtype.itemsize,'ao',ao.mean(),'cv',cv.mean(),cv.std(),np.bincount(m),time.time()-t)
