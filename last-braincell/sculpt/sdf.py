"""Tiny sculpting kit: signed-distance primitives -> smooth meshes with painted vertex colour and baked AO.
Y is up, characters face +Z. A primitive with k>0 melts into the previous chunk; k=0 starts a crisp new chunk."""
import numpy as np
from skimage.measure import marching_cubes
import fast_simplification

def hexc(h):
    h=h.lstrip('#'); h=h if len(h)==6 else ''.join(x*2 for x in h); c=np.array([int(h[i:i+2],16)/255 for i in (0,2,4)]); return c**2.2   # to linear
def rot(r):
    x,y,z=np.radians(r); cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return np.array([[cz,-sz,0],[sz,cz,0],[0,0,1]])@np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])@np.array([[1,0,0],[0,cx,-sx],[0,sx,cx]])
L=lambda v:np.linalg.norm(v,axis=-1)

class P:
    def __init__(s,f,c,rad,col,k=0,gloss=.15,sub=False,r=(0,0,0),res=None,tris=None):
        s.f,s.c,s.rad,s.k,s.gloss,s.sub,s.R,s.res,s.tris=f,np.array(c,float),rad,k,gloss,sub,rot(r),res,tris
        s.col=col if callable(col) else hexc(col)
    def d(s,p): return s.f((p-s.c)@s.R)
    def paint(s,p):
        if callable(s.col): return s.col((p-s.c)@s.R)
        return np.broadcast_to(s.col,p.shape)

def S(c,r,col,/,**k): return P(lambda p:L(p)-r,c,r,col,**k)
def E(c,r,col,/,**k):
    a=np.array(r,float)
    def f(p):
        k0=L(p/a); k1=L(p/(a*a)); return k0*(k0-1)/np.maximum(k1,1e-9)
    return P(f,c,a.max(),col,**k)
def C(a,b,r1,r2,col,**k):
    a=np.array(a,float); b=np.array(b,float); m=(a+b)/2; A=a-m; B=b-m
    def f(p):
        t=np.clip(((p-A)@(B-A))/max(((B-A)**2).sum(),1e-9),0,1); return L(p-A-t[...,None]*(B-A))-(r1+(r2-r1)*t)
    return P(f,m,L(A)+max(r1,r2),col,**k)
def B(c,h,rd,col,**k):
    h=np.array(h,float)
    def f(p):
        q=np.abs(p)-h+rd; return L(np.maximum(q,0))+np.minimum(q.max(-1),0)-rd
    return P(f,c,L(h),col,**k)
def Y(c,r,h,rd,col,/,top=None,**k):
    """Cylinder/cone along Y, half height h, bottom radius r, top radius `top`, edge rounding rd."""
    t=r if top is None else top
    def f(p):
        R=r+(t-r)*np.clip((p[...,1]+h)/(2*h),0,1); q=np.stack([L(p[...,[0,2]])-R+rd,np.abs(p[...,1])-h+rd],-1)
        s=1/np.sqrt(1+((r-t)/(2*h))**2)
        return (L(np.maximum(q,0))+np.minimum(q.max(-1),0)-rd)*s
    return P(f,c,np.hypot(max(r,t),h),col,**k)
def T(c,R,r,col,/,**k): return P(lambda p:np.hypot(L(p[...,[0,2]])-R,p[...,1])-r,c,R+r,col,**k)
def STAR(c,R,r,n,h,col,/,**k):
    """Rounded star/gear prism, spikes around Z."""
    def f(p):
        a=np.arctan2(p[...,0],p[...,1]); w=(np.cos(a*n)+1)/2; rr=r+(R-r)*w**1.3
        q=np.stack([(L(p[...,:2])-rr)*.6,np.abs(p[...,2])-h],-1); return L(np.maximum(q,0))+np.minimum(q.max(-1),0)-.02
    return P(f,c,np.hypot(R,h)+.03,col,**k)

# painters
def stripes(a,b,axis=1,f=10,w=0,ph=0):
    a,b=hexc(a),hexc(b); return lambda p:np.where((np.sin(p[...,axis]*f+ph)>w)[...,None],a,b)
def spots(a,b,f=9,t=.55):
    a,b=hexc(a),hexc(b); return lambda p:np.where((np.sin(p[...,0]*f+1)*np.sin(p[...,1]*f*1.1+2)*np.sin(p[...,2]*f*.9+.6)>t*.5)[...,None],b,a)
def grad(a,b,lo,hi,axis=1):
    a,b=hexc(a),hexc(b)
    def f(p): return a+(b-a)*np.clip((p[...,axis:axis+1]-lo)/(hi-lo),0,1)
    f.hard=0; return f
def holes(a,b,rows=.2,per=.2):
    """Neat colander holes on a dome: dots spaced evenly by latitude and longitude."""
    a,b=hexc(a),hexc(b)
    def f(p):
        r=np.maximum(L(p),1e-6); th=np.arccos(np.clip(p[...,1]/r,-1,1)); k=np.maximum(np.round(th/rows),1); n=np.round(2*np.pi*np.sin(k*rows)/per); ph=np.arctan2(p[...,0],p[...,2])/(2*np.pi)*n
        d=np.hypot(th-k*rows,(ph-np.round(ph))/n*2*np.pi*np.sin(th)); return np.where(((d<.052)&(th>.25))[...,None],b,a)
    f.hard=2; return f
def split(a,b,axis=1,at=0):
    a,b=hexc(a),hexc(b); return lambda p:np.where(p[...,axis:axis+1]<at,a,b)

def eye(c,r,look=(0,0),lid=None,iris='#1b1420',ps=.55):
    """Glossy bulging eye with pupil, sparkle and optional sleepy lid."""
    x,y,z=c; lx,ly=look; n=np.array([lx,ly,1.]); n/=L(n); q=np.array(c)+n*r*.62
    out=[S(c,r,'#fffdf5',gloss=.95,tris=260),S(q,r*ps,iris,gloss=.98,tris=160),
         S(q+np.array([-.22,.28,.42])*r,r*.15,'#ffffff',gloss=1,tris=40)]
    if lid: out.append(P(lambda p:np.maximum(L(p)-r*1.1,-(p[...,1]-r*.28)),c,r*1.1,lid,r=(-12,0,0),tris=160))
    return out
def mouth(c,w,h,open=True,teeth=True):
    x,y,z=c
    if not open: return [C((x-w,y,z),(x,y-h,z+.02),.022,.026,'#3a1522',tris=60),C((x,y-h,z+.02),(x+w,y,z),.026,.022,'#3a1522',tris=60,k=.02)]
    o=[E(c,(w,h,.05),'#4a1020',gloss=.5,tris=160),E((x,y-h*.45,z+.025),(w*.6,h*.42,.045),'#ff6d86',gloss=.7,tris=90)]
    if teeth: o.append(B((x,y+h*.62,z+.03),(w*.55,h*.24,.03),.02,'#fffbe9',gloss=.8,tris=70))
    return o

def flat(l):
    for i in l:
        if isinstance(i,(list,tuple)): yield from flat(i)
        else: yield i

def build(parts,detail=1.0):
    """parts: {name:(pivot,[prims])} -> {name:(pivot,verts,normals,rgba,faces)}"""
    chunks=[]
    for name,(piv,prims) in parts.items():
        cur=None
        for p in flat(prims):
            if (p.k>0 or p.sub) and cur is not None: cur[1].append(p)
            else: cur=(name,[p]); chunks.append(cur)
    def field(ch,p,col=False):
        d=ch[0].d(p); c=ch[0].paint(p).copy() if col else None; g=np.full(d.shape,ch[0].gloss) if col else None
        for q in ch[1:]:
            e=q.d(p)
            if q.sub:
                if col:
                    m=-e>d-.012; c[m]=q.paint(p)[m]
                k=max(q.k,.01); h=np.clip(.5-.5*(d+e)/k,0,1); d=d+(-e-d)*h+k*h*(1-h); continue
            h=np.clip(.5+.5*(d-e)/q.k,0,1)
            if col:
                w=np.clip(.5+.5*(d-e)/(q.k*.3),0,1); c=c+(q.paint(p)-c)*w[...,None]; g=g+(q.gloss-g)*w
            d=d+(e-d)*h-q.k*h*(1-h)
        return (d,c,g) if col else d
    boxes=[(np.min([q.c-q.rad for q in ch if not q.sub],0),np.max([q.c+q.rad for q in ch if not q.sub],0)) for _,ch in chunks]
    raw=[]
    for (name,ch),(lo,hi) in zip(chunks,boxes):
        n=ch[0].res or (56 if len(ch)>1 else 34); ext=hi-lo; h=ext.max()/n; lo=lo-2.5*h; dims=np.ceil((hi-lo)/h+2.5).astype(int)
        g=np.stack(np.meshgrid(*[lo[i]+h*np.arange(dims[i]) for i in range(3)],indexing='ij'),-1)
        f=field(ch,g)
        if f.min()>=0: raise ValueError(f'empty chunk in {name}')
        v,t,_,_=marching_cubes(f,0); v=v*h+lo; t=t[:,::-1]
        want=int((ch[0].tris or (1500 if len(ch)>1 else 420))*detail*(max([1]+[{0:1,1:3.2,2:6}[getattr(q.col,'hard',1)] for q in ch if callable(q.col)])))
        if len(t)>want: v,t=fast_simplification.simplify(v.astype(np.float32),t.astype(np.int32),1-want/len(t)); v=v.astype(float)
        e=h*.35; N=np.stack([field(ch,v+np.eye(3)[i]*e)-field(ch,v-np.eye(3)[i]*e) for i in range(3)],-1); N/=np.maximum(L(N),1e-9)[:,None]
        _,c,gl=field(ch,v,True); raw.append([name,v,N,c,gl,t])
    # fix winding once per chunk, then bake AO against the whole model
    out={}
    for r in raw:
        name,v,N,c,gl,t=r; fn=np.cross(v[t[:,1]]-v[t[:,0]],v[t[:,2]]-v[t[:,0]])
        if (fn*N[t[:,0]]).sum()<0: t=t[:,::-1]
        ao=np.ones(len(v))
        for s,w in ((.04,1.1),(.1,.75),(.2,.45)):
            p=v+N*s; d=np.full(len(v),s)
            for (nm,ch),(lo,hi) in zip(chunks,boxes):
                m=((p>lo-s)&(p<hi+s)).all(1)
                if m.any(): d[m]=np.minimum(d[m],field(ch,p[m]))
            ao-=w*np.clip(s-d,0,s)/s*.42
        c=np.clip(c,0,1)*np.clip(ao,.3,1)[:,None]
        o=out.setdefault(name,[[],[],[],[],0]); 
        o[0].append(v);o[1].append(N);o[2].append(np.c_[c,gl]);o[3].append(t+o[4]);o[4]+=len(v)
    return {n:(parts[n][0],np.concatenate(o[0]),np.concatenate(o[1]),np.concatenate(o[2]),np.concatenate(o[3])) for n,o in out.items()}
