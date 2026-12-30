# A person from the CC0 MakeHuman base: shape, skeleton, own posing (numpy), eyes and hands included.
import numpy as np,json,gzip,os
D='/home/claude/ref/mpfb2/src/mpfb/data/'
def nrm(v): v=np.asarray(v,float); return v/np.linalg.norm(v)
def V(*a): return np.array(a,float)
class Base:
    def __init__(s,who):
        P=[];F=[];grp=None;s.fg=[];UV=[]
        for l in open(D+'3dobjs/base.obj'):
            if l.startswith('v '):P.append([float(x) for x in l.split()[1:4]])
            elif l.startswith('g '):grp=l.split()[1]
            elif l.startswith('f '):F.append([int(x.split('/')[0])-1 for x in l.split()[1:]]);s.fg.append(grp)
        P=np.array(P);s.F=F
        def add(p,w):
            nonlocal P
            f=D+'targets/'+p+'.target.gz'
            for l in gzip.open(f,'rt'):
                if l[0]=='#' or not l.strip():continue
                a=l.split();P[int(a[0])]+=w*np.array([float(a[1]),float(a[2]),float(a[3])])
        g='male' if who=='m' else 'female'
        for r,w in(('caucasian',.5),('asian',.3),('african',.2)): add(f'macrodetails/{r}-{g}-young',w)
        add(f'macrodetails/universal-{g}-young-averagemuscle-averageweight',1)
        add(f'macrodetails/proportions/{g}-young-averagemuscle-averageweight-idealproportions',.6 if who=='m' else .3)
        for a in 'lr': add(f'eyes/{a}-eye-scale-incr',.55 if who=='m' else .75)
        e='expression/units/caucasian/'
        s.close=lambda:None
        cl=.30 if who=='m' else .26
        for a in('left','right'): add(e+f'eye-{a}-closure',cl)
        add(e+'mouth-corner-puller',.22);
        P=P*.1; P=np.stack([P[:,0],-P[:,2],P[:,1]],1)      # to z up, facing -y
        s.groups={k:np.concatenate([np.arange(a,b+1) for a,b in v]) for k,v in json.load(open(D+'mesh_metadata/basemesh_vertex_groups.json')).items()}
        z0=P[s.groups['body'],2].min();P[:,2]-=z0
        s.P=P;s.who=who
        # slightly larger head, as in an animated film
        rig=json.load(open(D+'rigs/standard/rig.mixamo.json'));rig=rig.get('bones',rig)
        def pt(j):
            if j['strategy']=='CUBE':return s.P[s.groups[j['cube_name']]].mean(0)
            return s.P[j['vertex_indices']].mean(0)
        n=lambda k:k.replace('mixamorig:','')
        s.par={n(k):n(v['parent']) or None for k,v in rig.items()}
        W=json.load(open(D+'rigs/standard/weights.mixamo.json'))['weights']
        s.names=[];
        def visit(p):
            for k in s.par:
                if s.par[k]==p:s.names.append(k);visit(k)
        visit(None)
        s.W=np.zeros((len(P),len(s.names)))
        for k,v in W.items():
            i=s.names.index(n(k))
            for a,b in v:s.W[a,i]=b
        t=s.W.sum(1);miss=t<1e-6
        for h in('helper-l-eye','helper-r-eye'): s.W[s.groups[h]]=0;s.W[s.groups[h],s.names.index('Head')]=1
        t=s.W.sum(1);s.W[t>0]/=t[t>0][:,None]
        hd=pt(rig['mixamorig:Head']['head']);sc=1.09 if who=='m' else 1.1
        w=s.W[:,s.names.index('Head')][:,None];s.P=s.P+w*(s.P-hd)*(sc-1)
        s.H={n(k):pt(v['head']) for k,v in rig.items()};s.T={n(k):pt(v['tail']) for k,v in rig.items()}
def fr(d,f):
    d=nrm(d);f=np.asarray(f,float);f=nrm(f-d*np.dot(f,d));return np.stack([d,f,np.cross(d,f)],1)
def rot(ax,deg):
    ax=nrm(ax);a=np.radians(deg);K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]);return np.eye(3)+np.sin(a)*K+(1-np.cos(a))*K@K
def half(A,B):   # rotation midway
    R=B@A.T;t=np.clip((np.trace(R)-1)/2,-1,1);a=np.degrees(np.arccos(t))
    if a<1e-3:return A
    ax=np.array([R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1]]);
    if np.linalg.norm(ax)<1e-6:return A
    return rot(ax,a/2)@A
def ik(S,T,l1,l2,pole):
    v=T-S;d=np.linalg.norm(v);d=min(d,(l1+l2)*.999);u=nrm(v);a=(l1*l1-l2*l2+d*d)/(2*d);h=np.sqrt(max(l1*l1-a*a,0));p=np.asarray(pole,float);p=nrm(p-u*np.dot(p,u));E=S+u*a+p*h;return E,S+u*d
class Posed:
    """pose: dict(hip, pelvis R, spine list, head R, per side: wrist, pole, palm, dir, fingers; ankle, knee pole, foot dir, sole)"""
    def __init__(s,b,p):
        R={};X={}
        R['Hips']=p['pel'];X['Hips']=np.asarray(p['hip'],float)
        def child(k,Rk):
            q=b.par[k];X[k]=X[q]+R[q]@(b.H[k]-b.H[q]);R[k]=Rk
        child('Spine',p['sp'][0]);child('Spine1',p['sp'][1]);child('Spine2',p['sp'][2]);child('Neck',p['neck']);child('Head',p['head'])
        for sd,sg in(('Left',1),('Right',-1)):
            a=p['L' if sg==1 else 'R'];up=R['Spine2']
            child(sd+'Shoulder',up@rot(V(0,1,0),-sg*a.get('shrug',0))@rot(V(0,0,1),-sg*a.get('fwd',0)))
            S=X[sd+'Shoulder']+R[sd+'Shoulder']@(b.H[sd+'Arm']-b.H[sd+'Shoulder'])
            l1=np.linalg.norm(b.H[sd+'ForeArm']-b.H[sd+'Arm']);l2=np.linalg.norm(b.H[sd+'Hand']-b.H[sd+'ForeArm'])
            E,Wr=ik(S,np.asarray(a['wrist'],float),l1,l2,a['pole'])
            r1=nrm(b.H[sd+'ForeArm']-b.H[sd+'Arm']);r2=nrm(b.H[sd+'Hand']-b.H[sd+'ForeArm']);n0=nrm(np.cross(r1,r2))
            u=nrm(Wr-S);pp=np.asarray(a['pole'],float);pp=nrm(pp-u*np.dot(u,pp));n1=-np.cross(u,pp)
            child(sd+'Arm',fr(E-S,n1)@fr(r1,n0).T)
            hr=nrm(b.H[sd+'HandMiddle1']-b.H[sd+'Hand']);p0=-sg*np.cross(b.H[sd+'HandIndex1']-b.H[sd+'Hand'],b.H[sd+'HandPinky1']-b.H[sd+'Hand']);p0=nrm(p0-hr*np.dot(p0,hr))
            F0=fr(hr,p0);F1=fr(a['dir'],a['palm']);HR=F1@F0.T
            free=fr(Wr-E,n1)@fr(r2,n0).T
            q0=fr(r2,p0)[:,1];tied=fr(Wr-E,F1[:,1])@fr(r2,p0).T if abs(np.dot(nrm(Wr-E),F1[:,1]))<.9 else free
            s.__dict__['tw'+sd]=np.degrees(np.arccos(np.clip((np.trace(tied@free.T)-1)/2,-1,1)))
            child(sd+'ForeArm',half(half(free,tied),tied));child(sd+'Hand',HR)
            side=sg*np.cross(hr,p0)                      # toward the little finger or the thumb, in the palm
            for f in('Index','Middle','Ring','Pinky'):
                c=a.get('curl',{});c=c.get(f,c.get('all',(6,8,5)));sp=a.get('spread',0)*{'Index':1,'Middle':.2,'Ring':-.55,'Pinky':-1.3}[f]+a.get('side',0)
                acc=0;Q=HR;J=[b.H[sd+f'Hand{f}{i}'] for i in(1,2,3)]+[b.T[sd+f'Hand{f}3']]
                for i in(0,1,2):
                    d=F0.T@nrm(J[i+1]-J[i]);lat=np.arctan2(d[2],d[0]) if i==0 else None
                    cur=np.degrees(np.arctan2(d[1],np.hypot(d[0],d[2])));acc+=c[i]
                    if i==0: L0=np.degrees(lat);T=rot(V(0,1,0),L0)     # turn that lays the finger along the hand
                    # wanted: lateral angle sp*(sign), curl acc
                    want=lambda l,c_:np.array([np.cos(np.radians(c_))*np.cos(np.radians(l)),np.sin(np.radians(c_)),np.cos(np.radians(c_))*np.sin(np.radians(l))])
                    sgn=sg
                    A0=fr(d,V(0,1,0) if abs(d[1])<.95 else V(1,0,0));w1=want(sgn*sp,min(acc,85) if False else acc)
                    ax=np.cross(want(sgn*sp,0),V(0,1,0));A1=np.stack([w1,np.cross(ax,w1),ax],1)
                    ax0=np.cross(want(L0,0),V(0,1,0));d2=want(L0,cur);A0=np.stack([d2,np.cross(ax0,d2),ax0],1)
                    child(sd+f'Hand{f}{i+1}',F1@A1@A0.T@F0.T)
            t=a.get('thumb',(0,0,0));acc=0;base=rot(F1[:,1],-sg*a.get('thumbin',0))@rot(F1[:,0],sg*a.get('thumbroll',0))@HR
            tb=[b.H[sd+'HandThumb2'],b.H[sd+'HandThumb3'],b.T[sd+'HandThumb3']];tax=nrm(np.cross(tb[1]-tb[0],p0));
            for i in(1,2,3): acc+=t[i-1];child(sd+f'HandThumb{i}',base@rot(tax,acc))
            # leg
            S=X['Hips']+R['Hips']@(b.H[sd+'UpLeg']-b.H['Hips']);l1=np.linalg.norm(b.H[sd+'Leg']-b.H[sd+'UpLeg']);l2=np.linalg.norm(b.H[sd+'Foot']-b.H[sd+'Leg'])
            K,An=ik(S,np.asarray(a['ankle'],float),l1,l2,a['knee'])
            r1=nrm(b.H[sd+'Leg']-b.H[sd+'UpLeg']);r2=nrm(b.H[sd+'Foot']-b.H[sd+'Leg'])
            u=nrm(An-S);pp=np.asarray(a['knee'],float);pp=nrm(pp-u*np.dot(u,pp));n1=-np.cross(u,pp);n0=V(1,0,0)
            X[sd+'UpLeg']=S;R[sd+'UpLeg']=fr(K-S,n1)@fr(r1,n0).T;child(sd+'Leg',fr(An-K,n1)@fr(r2,n0).T)
            FR=fr(a['foot'],a['sole'])@fr(V(0,-1,0),V(0,0,-1)).T;child(sd+'Foot',FR);child(sd+'ToeBase',a.get('toe',np.eye(3))@FR)
            s.__dict__[sd]=dict(sh=S,elbow=E,wrist=Wr,knee=K,ankle=An,hip=S)
        s.R=R;s.X=X
        O=np.zeros_like(b.P)
        for i,k in enumerate(b.names):
            w=b.W[:,i];m=w>0;O[m]+=w[m][:,None]*((b.P[m]-b.H[k])@R[k].T+X[k])
        s.P=O;s.b=b
    def at(s,k,p): return s.X[k]+s.R[k]@(np.asarray(p,float)-s.b.H[k])   # a rest point carried by a bone
