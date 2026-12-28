"""python3 sculpt/build.py  ->  public/models.bin + public/models.json"""
import json,sys,time,os
from multiprocessing import Pool
import numpy as np
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from sdf import build
from models3 import M
def run(n):
    try: return n,build(M[n]),None
    except Exception as e: return n,None,repr(e)
if __name__=='__main__':
    t0=time.time(); blob=bytearray(); man={}; tot=0
    with Pool(4) as p: res=p.map(run,list(M),chunksize=1)
    bad=[(n,e) for n,_,e in res if e]
    if bad: print('FAILED',bad); sys.exit(1)
    for n,parts,_ in res:
        man[n]={}
        for k,(piv,v,N,c,f) in parts.items():
            v=v-np.array(piv); s=float(np.abs(v).max()); 
            arrs=[(v/s*32767).round().astype('<i2'),(N*127).round().astype('i1'),(np.clip(np.c_[c[:,:3]**(1/2.2),c[:,3]],0,1)*255).round().astype('u1'),f.astype('<u2')]
            assert len(v)<65536; off=[]
            for a in arrs:
                while len(blob)%4: blob.append(0)
                off.append(len(blob)); blob+=a.tobytes()
            man[n][k]=dict(p=[round(float(x),4) for x in piv],s=s,v=len(v),i=f.size,o=off); tot+=len(f)
    out=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
    open(out+'/models.bin','wb').write(blob); json.dump(man,open(out+'/models.json','w'),separators=(',',':'))
    print(len(M),'models',tot,'tris',len(blob)//1024,'KB',round(time.time()-t0),'s')
