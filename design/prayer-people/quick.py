# fast look: matplotlib-free, a small z-buffer picture of the posed body in a grey suit
import sys,cv2
from poses import *
def look(P,F,az,sz=420,c=None,span=1.9,cols=None):
    a=np.radians(az);cam=np.array([[np.cos(a),np.sin(a),0],[0,0,1],[-np.sin(a),np.cos(a),0]]);c=V(0,0,.85) if c is None else c;Q=(P-c)@cam.T
    x=(Q[:,0]/span+.5)*sz;y=(.5-Q[:,1]/span)*sz;z=Q[:,2];im=np.full((sz,sz,3),235,np.uint8)
    o=np.argsort([z[f].mean() for f in F])[::-1];L=nrm(V(-.4,.7,-.6))
    for i in o:
        f=F[i];n=np.cross(Q[f[1]]-Q[f[0]],Q[f[2]]-Q[f[0]]);l=np.linalg.norm(n);
        if l==0:continue
        s=.35+.65*abs(np.dot(n/l,L));cv2.fillPoly(im,[np.stack([x[f],y[f]],1).astype(np.int32)],tuple(int(v*s) for v in(cols[i] if cols is not None else(170,190,215))))
    return im
if __name__=='__main__':
    out=[]
    for w in sys.argv[1]:
        b=Base(w);fi=[i for i,g in enumerate(b.fg) if g in('body','helper-tights')];
        fi=[i for i in fi if not(b.fg[i]=='body' and not (b.W[b.F[i]][:,[j for j,n in enumerate(b.names) if 'Hand' in n or n in('Head','Neck') or 'Foot' in n or 'Toe' in n]].sum(1).mean()>.5))]
        Fs=[b.F[i] for i in fi];cl=[(140,170,220) if b.fg[i]=='body' else (190,190,190) for i in fi]
        for az in(0,60):
            row=[]
            for n in sys.argv[2].split(','):
                q=Posed(b,pose(b,n,w));low=n not in('qiyam','takbir','rising','ruku');row.append(look(q.P,Fs,az,340,V(0,-.05,.45) if low else V(0,0,.87),1.25 if low else 1.95,cl))
                if az==0:print(w,n,round(q.twLeft),round(q.twRight),'low',q.P[b.groups['body'],2].min().round(3))
            out.append(np.hstack(row))
    cv2.imwrite('/tmp/q.png',np.vstack(out))
