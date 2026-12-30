from body import *
# native frame: facing -y, right hand on -x, z up. m = scale of the person
F=V(0,-1,0);U=V(0,0,1);RT=V(-1,0,0)
def bend(d): return rot(V(1,0,0),d)     # + leans forward
FLAT=dict(all=(4,5,3));REST=dict(all=(14,18,10));SOFT=dict(Index=(8,12,8),Middle=(11,14,9),Ring=(14,16,10),Pinky=(16,18,11))
def _kneel(b,p,sd,sg,ax,az,k,kx=None):
    n='Left' if sg==1 else 'Right';H=b.H;S=p['hip']+p['pel']@(H[n+'UpLeg']-H['Hips']);l1=np.linalg.norm(H[n+'Leg']-H[n+'UpLeg']);l2=np.linalg.norm(H[n+'Foot']-H[n+'Leg'])
    kz=.072*k;kx=(kx or .12)*k*sg;ky=S[1]-np.sqrt(max(l1**2-(S[2]-kz)**2-(S[0]-kx)**2,0));A=V(ax*k*sg,0,az*k);A[1]=ky+np.sqrt(l2**2-(kz-A[2])**2-(kx-A[0])**2)
    u=nrm(A-S);K=V(kx,ky,kz);p[sd].update(ankle=A,knee=K-S-u*np.dot(K-S,u))
def pose(b,name,who):
    k=b.P[b.groups['body'],2].max()/1.744*(1.0);w=who=='w';H=b.H
    I=np.eye(3);lx=H['LeftFoot'][0];hz=H['Hips'][2]
    def arm(sg,wrist,pole,dir,palm,**kw):
        m=V(sg,1,1);return dict(wrist=np.asarray(wrist,float)*m*V(k,k,k),pole=np.asarray(pole,float)*m,dir=np.asarray(dir,float)*m,palm=np.asarray(palm,float)*m,**kw)
    def legs(p,sg,ankle,knee,foot,sole,toe=I):
        m=V(sg,1,1);p.update(ankle=np.asarray(ankle,float)*m*k,knee=np.asarray(knee,float)*m,foot=np.asarray(foot,float)*m,sole=np.asarray(sole,float)*m,toe=toe)
    def stand(ls,spine=(0,0,0),pel=0,hip=None):
        p=dict(hip=V(0,H['Hips'][1],hz-.006*k) if hip is None else np.asarray(hip,float)*k,pel=bend(pel),sp=[bend(pel+x) for x in np.cumsum(spine)]);return p
    fx=.105 if not w else .085;az=H['LeftFoot'][2]/k
    if name in('qiyam','takbir','rising'):
        p=stand(None,(1,0,0));
        for sd,sg in(('L',1),('R',-1)):
            y=-.02
            if name=='qiyam':
                z=(1.0 if not w else 1.18);yy=-.2 if not w else -.205
                if sg==-1: p[sd]=arm(sg,(.085,yy-.045,z+.012),(1,.35,-.55),(-1,-.12,-.06),(0.1,1,0),curl=dict(all=(16,30,22)),thumb=(10,10,10),spread=3)
                else: p[sd]=arm(sg,(.115,yy+.005,z-.012),(1,.35,-.55),(-1,-.1,.02),(.1,1,0),curl=SOFT,spread=2)
            elif name=='takbir':
                p[sd]=arm(sg,(.17,-.10,1.475) if not w else (.185,-.14,1.37),(1,.1,-.9),(-.02,.06,1),(-.12,-1,0),curl=FLAT,spread=3,shrug=6)
            else: p[sd]=arm(sg,(.315,-.035,.85) if not w else (.30,-.045,.83),(.6,.8,0),(-.06,-.1,-1),(-1,.12,0),curl=SOFT,spread=2)
            legs(p[sd],sg,(fx,-.012,az),(.08,-1,0),(.12,-1,0),(0,0,-1))
        hp={'qiyam':26,'takbir':3,'rising':6}[name];p['neck']=bend(hp*.4);p['head']=bend(hp)
    elif name=='ruku':
        a=78 if not w else 62
        p=stand(None,(4,4,2),pel=a,hip=(0,.10,.945 if not w else .935));
        for sd,sg in(('L',1),('R',-1)):
            p[sd]=arm(sg,(.13,-.138,.575) if not w else (.115,-.140,.63),(1,.1,.1),(-.05,-.02,-1),(0,1,-.05),curl=dict(all=(12,20,14)),spread=9 if not w else 3,thumbin=-12)
            legs(p[sd],sg,(fx,-.012,az),(.05,-1,0),(.12,-1,0),(0,0,-1))
        p['neck']=bend(a+2);p['head']=bend(a+3 if not w else a+8)
    elif name=='sajdah':
        hip=V(0,.16,.505 if not w else .385)*k;pt=(98,107,114,119,117,122) if not w else (99,106,111,115,114,121)
        def mk(d):
            q=[bend(x+d) for x in pt[:4]];p=dict(hip=hip,pel=bend(pt[0]+d*.5),sp=q[1:],neck=bend(pt[4]+d),head=bend(pt[5]))
            for sd,sg in(('L',1),('R',-1)):
                y=(-.33 if not w else -.33)
                p[sd]=arm(sg,(.205,y,.04) if not w else (.17,y,.04),(1,.55,.75) if not w else (1,.6,.06),(-.1,-1,-.03),(0,0,-1),curl=FLAT,spread=1.5)
                kneel(p,sd,sg,.11 if not w else .115,.17 if not w else .07);p[sd].update(foot=V(0,.3,-1) if not w else V(0,1,-.12),sole=V(0,1,.3) if not w else V(0,.1,1),toe=rot(V(1,0,0),-62) if not w else I)
            return p
        kneel=lambda p,sd,sg,ax,az_:_kneel(b,p,sd,sg,ax,az_,k)
        lo,hi=-25,25;hv=np.where(b.W[:,b.names.index('Head')]>.5)[0];hv=hv[hv<13380]
        for _ in range(12):
            m=(lo+hi)/2;z=Posed(b,mk(m)).P[hv,2].min()
            if z>.004: lo=m
            else: hi=m
        p=mk(m)
    else:   # sitting on the heels
        p=dict(hip=V(0,.14,.24 if not w else .225)*k,pel=bend(-3),sp=[bend(1),bend(3),bend(3)],neck=bend(10),head=bend(20))
        for sd,sg in(('L',1),('R',-1)):
            p[sd]=arm(sg,(.145,-.075,.284) if not w else (.125,-.07,.272),(1,.55,-.1),(-.05,-1,-.34),(0,.3,-1),curl=SOFT,spread=2);_kneel(b,p,sd,sg,.1,.065,k,.15 if not w else .12)
            p[sd].update(foot=V(-sg*.12,1,-.12),sole=V(0,.1,1),toe=I)
        if name=='salam': y=68;Y=rot(U,-y);p['neck']=rot(U,-y*.4)@bend(6);p['head']=Y@bend(8)
        if name=='dua':
            for sd,sg in(('L',1),('R',-1)):
                o=p[sd];p[sd]=arm(sg,(.07,-.275,.475 if not w else .46),(.75,.5,-1),(-.05,-.78,.6),(-.18,.55,.8),curl=dict(all=(10,12,8)),spread=1);p[sd].update({q:o[q] for q in('ankle','knee','foot','sole','toe')})
            p['neck']=bend(9);p['head']=bend(16)
        if name=='tasbeeh':
            o=p['R'];p['R']=arm(-1,(.13,-.15,.40),(1,.5,-.6),(-.18,-1,.02),(-.85,0,-.5),curl=dict(Index=(38,45,25),Middle=(48,55,30),Ring=(54,60,32),Pinky=(58,62,34)),thumb=(18,16,12),spread=0);p['R'].update({q:o[q] for q in('ankle','knee','foot','sole','toe')})
    return p
