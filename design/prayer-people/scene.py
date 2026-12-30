import bpy,sys,math,os,time
sys.path.insert(0,'/home/claude/p3')
from poses import *
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
from skimage.measure import marching_cubes
from mathutils import Vector
LOW=('sajdah','jalsa','salam','dua','tasbeeh')
def hx(h): return tuple(((int(h[i:i+2],16)/255)**2.2) for i in(1,3,5))+(1,)
def mat(name,col,rough=.7,sheen=0,sss=0,bump=None,emit=0,metal=0,spec=.4,ssc=(1,.35,.2)):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree.nodes;b=n['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=hx(col) if isinstance(col,str) else col;I['Roughness'].default_value=rough;I['Metallic'].default_value=metal;I['Specular IOR Level'].default_value=spec
    if sheen: I['Sheen Weight'].default_value=sheen;I['Sheen Roughness'].default_value=.45
    if sss: I['Subsurface Weight'].default_value=sss;I['Subsurface Radius'].default_value=ssc;I['Subsurface Scale'].default_value=.012
    if emit: I['Emission Color'].default_value=I['Base Color'].default_value;I['Emission Strength'].default_value=emit
    if bump:
        sc,st,dist=bump;t=n.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=sc;t.inputs['Detail'].default_value=3;c=n.new('ShaderNodeTexCoord');u=n.new('ShaderNodeBump');u.inputs['Strength'].default_value=st;u.inputs['Distance'].default_value=dist
        L=m.node_tree.links;L.new(c.outputs['Object'],t.inputs['Vector']);L.new(t.outputs['Fac'],u.inputs['Height']);L.new(u.outputs['Normal'],I['Normal'])
    return m
def obj(name,P,F,m=None,smooth=True):
    me=bpy.data.meshes.new(name);me.from_pydata([tuple(map(float,p)) for p in P],[],[tuple(map(int,f)) for f in F]);me.update()
    if smooth: me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o)
    if m: me.materials.append(m)
    return o
def pick(P,F,keep):   # faces whose corners are all kept, reindexed
    f=[x for x in F if all(keep[i] for i in x)];u=sorted({i for x in f for i in x});r={a:i for i,a in enumerate(u)};return P[u],[[r[i] for i in x] for x in f],np.array(u)
def surf(groups,h=.013,sm=.9):
    """outer skin round point clouds [(points,radius or radii)]"""
    A=np.concatenate([p for p,_ in groups]);R=max(np.max(r) for _,r in groups);lo=A.min(0)-R-.05;hi=A.max(0)+R+.05;n=np.ceil((hi-lo)/h).astype(int)
    G=np.stack(np.meshgrid(*[lo[i]+h*np.arange(n[i]) for i in range(3)],indexing='ij'),-1).reshape(-1,3);d=np.full(len(G),1.)
    for p,r in groups:
        r=np.broadcast_to(np.asarray(r,float),(len(p),))
        for q in np.unique(np.round(r,3)): 
            s=np.round(r,3)==q;dd,_=cKDTree(p[s]).query(G,distance_upper_bound=q+.06,workers=2);d=np.minimum(d,np.minimum(dd,q+.06)-q)
    d=gaussian_filter(d.reshape(n),sm);v,f,_,_=marching_cubes(d,0,spacing=(h,)*3);v+=lo
    # the outer piece only
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    c=connected_components(coo_matrix((np.ones(len(f)*2),(np.r_[f[:,0],f[:,1]],np.r_[f[:,1],f[:,2]])),shape=(len(v),)*2),directed=False)[1]
    ext=[(np.ptp(v[c==k],axis=0).prod(),k) for k in np.unique(c)];k=max(ext)[1];m=c==k;P,F,_=pick(v,f.tolist(),m);
    return P,F
def seg(a,b,n=14): return a+(b-a)*np.linspace(0,1,n)[:,None]
def quad(a,b,c,d,n=14): return np.concatenate([seg(a+(d-a)*t,b+(c-b)*t,n) for t in np.linspace(0,1,n)])
def dense(P,F):
    o=[P[sorted({i for f in F for i in f})]]
    for f in F:
        q=P[f];o.append(q.mean(0)[None]);o.append((q+np.roll(q,1,0))/2)
    return np.concatenate(o)
def trim(P,F,it=30):   # clean edges: every open rim is evened out along itself
    from collections import Counter,defaultdict
    E=lambda f:[tuple(sorted((f[i],f[(i+1)%len(f)]))) for i in range(len(f))]
    for _ in range(3):
        c=Counter();[c.update(E(f)) for f in F];G=[f for f in F if sum(c[e]==1 for e in E(f))<2]
        if len(G)==len(F):break
        F=G
    c=Counter();[c.update(E(f)) for f in F];nb=defaultdict(list);full=defaultdict(set)
    for (a,b),n in c.items():
        full[a].add(b);full[b].add(a)
        if n==1: nb[a].append(b);nb[b].append(a)
    P=P.copy();ids=np.array([i for i in nb if len(nb[i])==2]);N=np.array([nb[i] for i in ids])
    ring=[i for i in {x for a in nb for x in full[a]} if i not in nb]
    for k in range(it):
        P[ids]=.5*P[ids]+.25*P[N[:,0]]+.25*P[N[:,1]]
        if k%3==0:
            for i in ring: P[i]=.5*P[i]+.5*P[list(full[i])].mean(0)
    u=sorted({i for f in F for i in f});m={a:i for i,a in enumerate(u)};return P[u],[[m[i] for i in f] for f in F]
def remesh(P,F,size):   # even quads for the cloth
    o=obj('tmp',P,F);bpy.context.view_layer.objects.active=o;m=o.modifiers.new('r','REMESH');m.mode='VOXEL';m.voxel_size=size
    s=o.modifiers.new('s','SMOOTH');s.iterations=4;s.factor=.5
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();V_=np.array([v.co[:] for v in e.vertices]);F_=[list(p.vertices) for p in e.polygons];bpy.data.objects.remove(o);return V_,F_
def collide(o,th=.006,fr=12):
    o.modifiers.new('c','COLLISION');c=o.collision;c.thickness_outer=th;c.thickness_inner=.05;c.cloth_friction=fr;c.damping=.6
def cloth(o,pins,frames=40,shrink=-.05,q=7,bendk=.4,mass=.25,tens=14,selfc=False):
    g=o.vertex_groups.new(name='pin')
    for i,w in pins: g.add([int(i)],w,'REPLACE')
    m=o.modifiers.new('cloth','CLOTH');s=m.settings;s.quality=q;s.mass=mass;s.tension_stiffness=tens;s.compression_stiffness=tens;s.shear_stiffness=5;s.bending_stiffness=bendk;s.air_damping=2;s.vertex_group_mass='pin';s.shrink_min=shrink;s.pin_stiffness=1
    c=m.collision_settings;c.collision_quality=3;c.distance_min=.005;c.use_self_collision=selfc;c.self_distance_min=.004
    m.point_cache.frame_start=1;m.point_cache.frame_end=frames
def run(frames):
    s=bpy.context.scene;s.frame_start=1;s.frame_end=frames
    for f in range(1,frames+1): s.frame_set(f)
def freeze(o,extra=None):
    e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh();P=np.array([v.co[:] for v in e.vertices]);F=[list(p.vertices) for p in e.polygons];m=o.data.materials[0] if o.data.materials else None;n=o.name;bpy.data.objects.remove(o);return obj(n,P,F,m),P,F
def finish(o,th=.004,sub=1):
    s=o.modifiers.new('sm','SMOOTH');s.iterations=7;s.factor=.5
    if th: t=o.modifiers.new('t','SOLIDIFY');t.thickness=th;t.offset=-1
    if sub: u=o.modifiers.new('u','SUBSURF');u.levels=sub;u.render_levels=sub
def hair(name,R,D,L,rad,m,curl=.0,seg_=4,seed=1):
    """short hairs: roots, directions, lengths"""
    rn=np.random.RandomState(seed);n=len(R);h=bpy.data.hair_curves.new(name);h.add_curves([seg_]*n);t=np.linspace(0,1,seg_)
    P=R[:,None]+D[:,None]*(L[:,None]*t)[...,None]+rn.normal(size=(n,1,3))*curl*(L[:,None]*t**2)[...,None]
    h.points.foreach_set('position',P.reshape(-1).astype(np.float32));a=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT');a.data.foreach_set('value',np.tile(rad*(1-.75*t),n).astype(np.float32))
    o=bpy.data.objects.new(name,h);h.materials.append(m);bpy.context.collection.objects.link(o);return o
def scatter(P,F,n,seed=0):
    rn=np.random.RandomState(seed);T=np.array([[f[0],f[i],f[i+1]] for f in F for i in range(1,len(f)-1)]);A=P[T];N=np.cross(A[:,1]-A[:,0],A[:,2]-A[:,0]);a=np.linalg.norm(N,axis=1);k=rn.choice(len(T),n,p=a/a.sum());u,v=rn.rand(2,n);s=u+v>1;u[s],v[s]=1-u[s],1-v[s]
    return A[k,0]+(A[k,1]-A[k,0])*u[:,None]+(A[k,2]-A[k,0])*v[:,None],N[k]/a[k][:,None],T[k]
def person(who,name):
    b=Base(who);p=pose(b,name,who);q=Posed(b,p);P=q.P;w=who=='w';low=name in LOW;sit=low and name!='sajdah';k=b.P[b.groups['body'],2].max()/1.744
    skin=mat('skin','#C98F66' if not w else '#DDA582',.48,sss=.22,spec=.35,bump=(420,.05,.0006))
    robe=mat('robe','#EFE9DB' if not w else '#8F3F5C',.85,sheen=.35,bump=(900,.12,.0008));veil=mat('veil','#F3DCD6',.85,sheen=.4,bump=(900,.1,.0006));gold=mat('gold','#C9983A',.35,metal=.8);dark=mat('hair','#24150D',.5,spec=.35)
    body=[i for i,g in enumerate(b.fg) if g=='body'];idx=lambda *n:[b.names.index(x) for x in b.names if any(y in x for y in n)]
    hw=b.W[:,idx('Hand')].sum(1);hs=hw+b.W[:,idx('ForeArm')].sum(1);fw=b.W[:,idx('Foot','Toe')].sum(1);hd=b.W[:,idx('Head','Neck')].sum(1)
    keep=(hs>.35)|(fw>.02)|(hd>.02)
    # skin that shows: hands with a little wrist, head, feet
    BF=[b.F[i] for i in body];Pv,Fv,uv=pick(P,BF,keep);S=obj('skin',Pv,Fv,skin);S.modifiers.new('u','SUBSURF').render_levels=2;S.modifiers['u'].levels=1
    lash=mat('lash','#140B08',.6)
    for a in 'lr':
        for z_ in '12':
            g=set(b.groups[f'helper-{a}-eyelashes-{z_}'].tolist());f=[x for x in b.F if all(i in g for i in x)];lp,lf,_=pick(P,f,np.array([i in g for i in range(len(P))]));o=obj('lash',lp,lf,lash);o.modifiers.new('t','SOLIDIFY').thickness=.0005
    L0=(b.P[uv]-b.H['Head']);ey=np.mean([(b.P[b.groups[f'helper-{a}-eye']].mean(0)-b.H['Head']) for a in 'lr'],axis=0)
    hb=b.groups['body'];hh=(b.P[hb][b.W[hb,b.names.index('Head')]>.9]-b.H['Head'])[:,2].min()-ey[2];mz=ey+V(0,0,hh*(.63 if not w else .62));lx,ly,lz_=L0[:,0],L0[:,1]-ey[1],L0[:,2]-mz[2];hm=hd[uv]>.9
    tint=np.exp(-(lx/.022)**4-((lz_)/.0095)**4)*hm*(ly<-.005);ck=np.exp(-((np.abs(lx)-.043)/.018)**2-((L0[:,2]-ey[2]+.036)/.016)**2)*hm*(ly<.03);print('mouth',mz-ey)
    for nm,vv_ in(('tint',tint),('cheek',ck)): at=S.data.attributes.new(nm,'FLOAT','POINT');at.data.foreach_set('value',vv_.astype(np.float32))
    nt=skin.node_tree;nn=nt.nodes;prev=None
    for nm,co,st in(('tint','#A9564A' if not w else '#C0605C',.6 if not w else .75),('cheek','#C4705A' if not w else '#DF8A7C',.22 if not w else .38)):
        a_=nn.new('ShaderNodeAttribute');a_.attribute_name=nm;mu=nn.new('ShaderNodeMath');mu.operation='MULTIPLY';mu.inputs[1].default_value=st;nt.links.new(a_.outputs['Fac'],mu.inputs[0]);mx=nn.new('ShaderNodeMix');mx.data_type='RGBA';nt.links.new(mu.outputs[0],mx.inputs[0])
        mx.inputs[6].default_value=nn['Principled BSDF'].inputs['Base Color'].default_value;mx.inputs[7].default_value=hx(co)
        if prev: nt.links.new(prev.outputs[2],mx.inputs[6])
        prev=mx
    nt.links.new(prev.outputs[2],nn['Principled BSDF'].inputs['Base Color'])
    # nails, a touch lighter, are left to the skin; eyes
    for a in('l','r'):
        g=b.groups[f'helper-{a}-eye'];s=set(g.tolist());f=[x for x in b.F if x[0] in s and all(i in s for i in x)];r={v:i for i,v in enumerate(g)};E=P[g]
        rest=b.P[g];c0=rest.mean(0);fwd=V(0,-1,-.42 if name not in('takbir','rising','ruku') else -.12);fwd=nrm(fwd);dd=(rest-c0);rr=np.linalg.norm(dd,axis=1).max()
        # an eyeball of our own, so the iris is round and clean
        c=q.at('Head',c0);R=q.R['Head'];bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=rr*1.0,location=tuple(c));o=bpy.context.object;bpy.ops.object.shade_smooth()
        z=Vector(R@fwd);o.rotation_mode='QUATERNION';o.rotation_quaternion=z.to_track_quat('Z','Y')
        m=bpy.data.materials.new('eye');m.use_nodes=True;nt=m.node_tree;nn=nt.nodes;bs=nn['Principled BSDF'];bs.inputs['Roughness'].default_value=.08
        tc=nn.new('ShaderNodeTexCoord');sx=nn.new('ShaderNodeSeparateXYZ');cr=nn.new('ShaderNodeValToRGB');nt.links.new(tc.outputs['Object'],sx.inputs[0]);mr=nn.new('ShaderNodeMapRange');mr.inputs['From Min'].default_value=rr*.6;mr.inputs['From Max'].default_value=rr;nt.links.new(sx.outputs['Z'],mr.inputs['Value']);nt.links.new(mr.outputs[0],cr.inputs[0]);nt.links.new(cr.outputs[0],bs.inputs['Base Color'])
        e=cr.color_ramp;e.elements[0].position=0;e.elements[0].color=hx('#F2EAE2');e.elements[1].position=1;e.elements[1].color=hx('#050303')
        for ps,co in((.62,'#F2EAE2'),(.66,'#1C0F08'),(.70,'#5A3116'),(.88,'#3A1D0C'),(.91,'#050303')): x=e.elements.new(ps);x.color=hx(co)
        o.data.materials.append(m)
    # collider: the whole body, plain
    C=obj('col',*pick(P,BF,np.ones(len(P),bool))[:2]);C.hide_render=True;collide(C)
    fl=obj('floorcol',[(-3,-3,.012),(3,-3,.012),(3,3,.012),(-3,3,.012)],[(0,1,2,3)]);fl.hide_render=True;collide(fl,.004,20)
    # --- robe
    TF=[b.F[i] for i,g in enumerate(b.fg) if g=='helper-tights'];LS,RS=q.Left,q.Right
    bp=dense(P,[f for f in BF if hd[f].mean()<.35 and hw[f].mean()<.3 and fw[f].mean()<.3])
    pel=q.X['Hips'];sp2=q.X['Spine2'];nk=q.X['Neck'];G=[(bp,.017)]
    G.append((seg(LS['sh'],RS['sh'],20),.07*k))
    for s in(LS,RS):
        G.append((seg(s['sh'],s['elbow'],24),np.linspace(.07,.066,24)*k));cu=.058 if not w else .062;G.append((seg(s['elbow'],s['wrist'],24),np.linspace(.064,cu,24)*k))
    nG=len(G)
    if not low:
        top=(LS['hip']+RS['hip'])/2;bot=(LS['ankle']+RS['ankle'])/2;bot=V(bot[0],bot[1]-.02,.05);r1=.09;
        for t in np.linspace(0,1,40):
            c=top+(bot-top)*t;wx=(.085+.05*t*(1 if not w else 1.5))*k;rr=(.115+.035*t*(1 if not w else 1.6))*k;G.append((seg(c-V(wx,0,0),c+V(wx,0,0),10),round(rr,3)))
    else:
        G.append((quad(LS['hip'],RS['hip'],RS['knee'],LS['knee']),.092*k));G.append((quad(LS['knee'],RS['knee'],RS['ankle'],LS['ankle']),.062*k))
        if sit: G.append((quad(LS['hip'],RS['hip'],RS['ankle'],LS['ankle']),.075*k))
        if w:
            G.append((quad(LS['knee']+V(.04,-.02,0),RS['knee']+V(-.04,-.02,0),RS['ankle']+V(-.05,.05,0),LS['ankle']+V(.05,.05,0)),.06*k))
            if not sit: G.append((quad(LS['hip'],RS['hip'],RS['ankle'],LS['ankle']),.08*k))
    skirt=G[nG:];Rv,Rf=surf(G);Rv,Rf=remesh(Rv,Rf,.0155)
    ins=np.zeros(len(Rv),bool)
    for p_,r_ in skirt: ins|=cKDTree(p_).query(Rv)[0]<np.max(r_)+.006
    if low:
        lg=(b.W[:,idx('UpLeg','LeftLeg','RightLeg')].sum(1)>.5)&(np.arange(len(P))<13380);ins|=cKDTree(P[lg]).query(Rv)[0]<.024
    keep=np.ones(len(Rv),bool);dn=nrm(nk-sp2);cz=np.dot(Rv-(nk+dn*.012),dn);near=np.linalg.norm(Rv-nk,axis=1)<.17;keep&=~((cz>0)&near)
    for s in(LS,RS):
        d=nrm(s['wrist']-s['elbow']);t=(Rv-s['wrist'])@d;r=np.linalg.norm(Rv-s['wrist'],axis=1);keep&=~((t>-.004)&(r<.115)&(np.linalg.norm(np.cross(Rv-s['wrist'],d),axis=1)<.085)&~ins)
        d=nrm(s['ankle']-s['knee']);t=(Rv-s['ankle'])@d;r=np.linalg.norm(Rv-s['ankle'],axis=1)
        if low: keep&=~((t>(-.03 if not w else .05))&(r<.2)&(np.linalg.norm(np.cross(Rv-s['ankle'],d),axis=1)<.12))
    if not low: keep&=Rv[:,2]>(.062 if not w else .03)
    else: Rv[:,2]=np.maximum(Rv[:,2],.02)
    Rv,Rf,_=pick(Rv,Rf,keep);Rv,Rf=trim(Rv,Rf);ro=obj('robe',Rv,Rf,robe)
    cz=np.dot(Rv-nk,dn);pins=[(i,1.) for i in np.where((np.abs(cz)<.03)&(np.linalg.norm(Rv-nk,axis=1)<.17))[0]]
    for s in(LS,RS):
        d=nrm(s['wrist']-s['elbow']);t=(Rv-s['wrist'])@d;c=np.linalg.norm(np.cross(Rv-s['wrist'],d),axis=1);pins+=[(i,.9) for i in np.where((t>-.03)&(t<.05)&(c<.09))[0]]
    cloth(ro,pins,36,-.06 if not low else -.05);run(36);ro,Rp,Rf=freeze(ro)
    HR=q.R['Head'];hc=q.X['Head'];loc=lambda X:(X-hc)@HR   # head's own axes: x side, -y front, z up
    hv=(hd>.5)&(np.arange(len(P))<13380);top=loc(P[hv])[:,2].max();headp=dense(P,[f for f in BF if hd[f].mean()>.6])
    eyez=np.mean([ (b.P[b.groups[f'helper-{a}-eye']].mean(0)-b.H['Head'])[2] for a in 'lr']);eyey=np.mean([(b.P[b.groups[f'helper-{a}-eye']].mean(0)-b.H['Head'])[1] for a in 'lr']);chin=loc(P[hv&(b.W[:,b.names.index('Head')]>.9)])[:,2].min()
    H_=dict(top=top,eyez=eyez,eyey=eyey,chin=chin);print(name,H_)
    if not w:
        bpy.data.objects.remove(fl)
        # cap
        l=loc(headp);m=l[:,2]>eyez+.055+.1*0-(l[:,1]-eyey)*.12;cv,cf=surf([(headp[m],.012)],.006,1.2);L=loc(cv);lim=eyez+.062-(L[:,1]-eyey)*.12
        cv,cf=remesh(cv,cf,.007);L=loc(cv);lim=eyez+.064-(L[:,1]-eyey)*.12
        # flat-topped, as a kufi is
        ks=L[:,2]>lim;zt=eyez+.064+.082;L2=L.copy();o=L2[:,2]>zt-.02;L2[o,2]=zt-.02+(L2[o,2]-zt+.02)*.45;cv=L2@HR.T+hc
        cv,cf,_=pick(cv,cf,ks);cv,cf=trim(cv,cf);cap=obj('cap',cv,cf,mat('cap','#FBF8F0',.9,sheen=.3,bump=(260,.5,.002)));finish(cap,.004)
        # hair under the cap, beard, brows
        hf=[f for f in BF if hd[f].mean()>.6];hp,hn,hi=scatter(P,hf,230000,3);l=loc(hp);n=hn@HR
        x,y,z=np.abs(l[:,0]),l[:,1]-eyey,l[:,2]-eyez;H=chin-eyez   # H below the eyes (negative)
        yfront=y.min()
        return dict(b=b,q=q,P=P,BF=BF,hp=hp,hn=hn,l=l,n=n,x=x,y=y,z=z,H=H,HR=HR,hc=hc,dark=dark,skin=S,robe=ro,gold=gold,eyey=eyey,eyez=eyez)
    # --- scarf
    hf=[f for f in BF if hd[f].mean()>.6]
    l=loc(headp);x,y,z=l[:,0],l[:,1]-eyey,l[:,2]-eyez;fz=(eyez+chin)/2-eyez+.024
    ra=lambda X:((loc(X)[:,0]/.074)**2+((loc(X)[:,2]-eyez-fz)/.090)**2)
    G=[(headp,.013)];G.append((seg(hc+HR@V(0,.03,.02),nk,12),.092*k));G.append((Rp[np.linalg.norm(Rp-nk,axis=1)<.17*k],.026));rn=nk+nrm(sp2-nk)*.02
    if not low and name!='ruku':   # standing: a loose cape that falls straight from the shoulders
        vv,vf=surf(G,.008);vv,vf=remesh(vv,vf,.0085);L=loc(vv);keep=~((ra(vv)<1)&(L[:,1]-eyey<.055))&(vv[:,2]>nk[2]-.03);vv,vf,_=pick(vv,vf,keep);vv,vf=trim(vv,vf,45);ve=obj('veil',vv,vf,veil);finish(ve,.004)
        fa=np.min([cKDTree(seg(s_['elbow'],s_['wrist'],40)).query(Rp)[0] for s_ in(LS,RS)],axis=0);Q=Rp[fa>.082]
        nt_,nz=144,40;hem={'qiyam':.205,'takbir':.292,'rising':.33}[name]*k;c0=V(nk[0],nk[1]+.012,0);th=np.linspace(0,2*np.pi,nt_,endpoint=False);zz=nk[2]+.055*k-np.linspace(0,1,nz)*(hem+.055*k)
        Qt=np.arctan2(Q[:,0]-c0[0],-(Q[:,1]-c0[1]))%(2*np.pi);Qr=np.hypot(Q[:,0]-c0[0],Q[:,1]-c0[1]);Rg=np.zeros((nz,nt_))
        for i,z_ in enumerate(zz):
            m=np.abs(Q[:,2]-z_)<.014
            for j,t_ in enumerate(th):
                dt=np.abs((Qt[m]-t_+np.pi)%(2*np.pi)-np.pi);h_=Qr[m][dt<.11]
                Rg[i,j]=h_.max() if len(h_) else 0
        from scipy.ndimage import gaussian_filter1d as g1,maximum_filter1d as mx1
        Rg=np.maximum.accumulate(Rg,0);Rg=np.maximum(Rg,(.078+.05*np.linspace(0,1,nz)[:,None]));Rg=mx1(Rg,9,axis=1,mode='wrap')
        # straight between the shoulders, as hanging cloth is: the hull of each ring
        from scipy.spatial import ConvexHull
        for i in range(nz):
            pt=np.stack([Rg[i]*np.sin(th),-Rg[i]*np.cos(th)],1);hu=pt[ConvexHull(pt).vertices];n_=np.roll(hu,-1,0)
            for j in range(nt_):
                u=V(np.sin(th[j]),-np.cos(th[j]));e=n_-hu;den=u[0]*e[:,1]-u[1]*e[:,0];den=np.where(abs(den)<1e-12,1e-12,den);tt=(hu[:,0]*e[:,1]-hu[:,1]*e[:,0])/den;ss=(hu[:,0]*u[1]-hu[:,1]*u[0])/den;ok=(tt>0)&(ss>-1e-6)&(ss<1+1e-6);Rg[i,j]=tt[ok].max() if ok.any() else Rg[i,j]
        Rg=g1(g1(Rg,2.2,axis=1,mode='wrap'),1.6,axis=0,mode='nearest')+.011;tt=np.linspace(0,1,nz)[:,None]
        Rg+=(tt**1.5)*(.0065*np.sin(11*th+1.1*np.sin(2*th))+.004*np.sin(19*th+.7))[None]
        zh=zz[:,None]-(tt**3)*(.022*np.cos(th)**2+.004*np.sin(11*th))[None]
        cp=np.stack([c0[0]+Rg*np.sin(th),c0[1]-Rg*np.cos(th),zh],-1).reshape(-1,3);cf=[[i*nt_+j,i*nt_+(j+1)%nt_,(i+1)*nt_+(j+1)%nt_,(i+1)*nt_+j] for i in range(nz-1) for j in range(nt_)]
        ca=obj('cape',cp,cf,veil);finish(ca,.004);bpy.data.objects.remove(fl);bpy.data.objects.remove(ro);ro=obj('robe',*pick(Rp,Rf,np.linalg.norm(Rp-nk,axis=1)>.115)[:2],robe)
        hp,hn,hi=scatter(P,hf,400000,3);l=loc(hp);n=hn@HR
        return dict(b=b,q=q,P=P,BF=BF,hp=hp,hn=hn,l=l,n=n,x=np.abs(l[:,0]),y=l[:,1]-eyey,z=l[:,2]-eyez,H=chin-eyez,HR=HR,hc=hc,dark=dark,skin=S,robe=ro,gold=gold,eyey=eyey,eyez=eyez)
    d=np.linalg.norm(Rp-nk,axis=1);reach=(.43 if name not in('qiyam','takbir') else .31 if name=='qiyam' else .36)*k
    fa=np.min([cKDTree(seg(s_['elbow']+(s_['wrist']-s_['elbow'])*-.1,s_['wrist'],40)).query(Rp)[0] for s_ in(LS,RS)],axis=0)
    if low or name=='ruku': fa=fa+9
    G.append((Rp[(fa>.078)&(d<reach+.03)&(np.abs((Rp-nk)@nrm(np.cross(dn,V(0,-1,0.001))))<9)],.02));G.append((seg(LS['sh'],RS['sh'],14),.09*k))
    Rn=np.zeros_like(Rp)
    for f in Rf:
        nn=np.cross(Rp[f[2]]-Rp[f[0]],Rp[f[-1]]-Rp[f[1]]) if len(f)>3 else np.cross(Rp[f[1]]-Rp[f[0]],Rp[f[2]]-Rp[f[0]]);Rn[f]+=nn
    Rn/=np.linalg.norm(Rn,axis=1)[:,None]+1e-9
    if np.mean(np.einsum('ij,ij->i',Rn,Rp-Rp.mean(0)))<0: Rn=-Rn
    T_=cKDTree(Rp);vv,vf=surf(G,.011);vv,vf=remesh(vv,vf,.0125);L=loc(vv);front=L[:,1]-eyey<.055
    keep=~((ra(vv)<1)&front);d=np.linalg.norm(vv-nk,axis=1);nn_=cKDTree(Rp).query(vv)[0]
    keep&=~((d>reach)&(((vv-hc)@HR[:,2]<-.02)|(np.linalg.norm(vv-hc,axis=1)>.32)));
    # inside faces that touch the robe from within are not there: only the outer skin is kept
    ax=(sp2+q.X['Hips'])/2;cyl=lambda X:np.stack([np.arctan2(X[:,0]-ax[0],-(X[:,1]-ax[1]))*.16,X[:,2]],1);rad=lambda X:np.hypot(X[:,0]-ax[0],X[:,1]-ax[1])
    good=np.where(fa>.078)[0];CT=cKDTree(cyl(Rp[good]));rr_=rad(Rp[good])
    def robe_r(X): dd,ii=CT.query(cyl(X),k=14);v_=rr_[ii];v_[dd>.03]=0;return v_.max(1)
    zlim=nk[2]-.085*k
    keep&=~((vv[:,2]<zlim)&(rad(vv)<robe_r(vv)+.002))
    vv,vf,_=pick(vv,vf,keep)
    from scipy.sparse import coo_matrix;from scipy.sparse.csgraph import connected_components
    e=np.array([(f[i],f[i-1]) for f in vf for i in range(len(f))]);lab=connected_components(coo_matrix((np.ones(len(e)),(e[:,0],e[:,1])),shape=(len(vv),)*2),directed=False)[1];vv,vf,_=pick(vv,vf,lab==np.bincount(lab).argmax())
    vv,vf=trim(vv,vf,45);
    # largest piece
    ve=obj('veil',vv,vf,veil);collide(ro,.004,10);r=ra(vv);L=loc(vv)
    pins=[(i,1.) for i in np.where((r<1.35)&(L[:,1]-eyey<.07))[0]]+[(i,.5) for i in np.where((L[:,2]>eyez+.03)&(np.linalg.norm(vv-hc,axis=1)<.25))[0]]
    cloth(ve,pins,32,-.03);run(32);ve,Vp,Vf=freeze(ve)
    d=np.linalg.norm(Rp-nk,axis=1);cov=(cKDTree(Vp).query(Rp)[0]<.05)&(d<reach-.12)&(fa>.10);Dr=~((d<.21*k)|cov)
    if not low and name!='ruku':
        for _ in range(2):
            want=robe_r(Vp)+.013;h_=rad(Vp);m=(Vp[:,2]<zlim)&(h_<want)&(want-h_<.09);w_=np.clip((zlim-Vp[:,2])/.04,0,1);f_=1+(want-h_)/np.maximum(h_,.02)*w_
            Vp[m,0]=ax[0]+(Vp[m,0]-ax[0])*f_[m];Vp[m,1]=ax[1]+(Vp[m,1]-ax[1])*f_[m]
    ve.data.vertices.foreach_set('co',Vp.reshape(-1));ve.data.update()
    bpy.data.objects.remove(fl);finish(ve,.004);bpy.data.objects.remove(ro);ro=obj('robe',*pick(Rp,Rf,Dr)[:2],robe)
    hp,hn,hi=scatter(P,hf,400000,3);l=loc(hp);n=hn@HR
    return dict(b=b,q=q,P=P,BF=BF,hp=hp,hn=hn,l=l,n=n,x=np.abs(l[:,0]),y=l[:,1]-eyey,z=l[:,2]-eyez,H=chin-eyez,HR=HR,hc=hc,dark=dark,skin=S,robe=ro,gold=gold,eyey=eyey,eyez=eyez)
def face(d,who):
    x,y,z,n,l=d['x'],d['y'],d['z'],d['n'],d['l'];HR,hc=d['HR'],d['hc'];rn=np.random.RandomState(5);sx=np.sign(l[:,0]);w=who=='w'
    out=lambda m,D,L,rad,c,nm:hair(nm,d['hp'][m],np.stack([v/np.linalg.norm(v) for v in (D@HR.T)]),L,rad,d['dark'],c)
    # brows: an arc over each eye
    t=np.clip((x-.014)/(.052-.014),0,1);bz=.0255+.007*np.sin(t*2.3)-.004*t;th=(.0046 if not w else .0024)*(1-.6*t);m=(x>.011)&(x<.056)&(np.abs(z-bz)<th)&(n[:,1]<-.1)
    i=np.where(m)[0]
    D=np.stack([sx[i]*1.,np.full(len(i),-.12),.35-.6*t[i]],1)+n[i]*.25;out(i,D,.0075*(.7+.5*rn.rand(len(i))),.00042,.12,'brow')
    if not w:
        H=d['H'];mouth=H*.60
        jaw=(z<H*.42+.0)&(z>H-.06)
        cheek=z<np.interp(x,[0,.03,.045,.06,.075,.09],[H*.80,H*.72,H*.62,H*.45,H*.18,H*.05])
        must=(x<.034)&(z<H*.475-.25*x)&(z>H*.555-.35*x)&(n[:,1]<-.2)
        be=((cheek&(y<.085)&(z>H*1.22))|((y>.052-.10*np.clip(z,0,1))&(y<.082)&(z<.062)&(z>-.05)&(x>.055)))
        i=np.where(be)[0];D=n[i]*.75+np.stack([0*i,0*i-.12,0*i-.85],1);ln=np.interp(z[i],[H*1.2,H*.95,H*.6,H*.1],[.012,.019,.013,.006])*(.75+.4*rn.rand(len(i)));out(i,D,ln,.00042,.22,'beard')
        i=np.where(must)[0];D=n[i]*.45+np.stack([sx[i]*.8,0*i,0*i-.75],1);out(i,D,.010*(.7+.5*rn.rand(len(i))),.0004,.15,'moustache')
        i=np.where((z>-.045)&(z<.09)&(y>.078)&(z>-.02-.4*(y-.1)))[0];D=n[i]*.35+np.stack([0*i,0*i+.3,0*i-1.],1);out(i,D,.011*(.7+.4*rn.rand(len(i))),.0004,.1,'hair')
    print('hairs',{o.name:len(o.data.curves) for o in bpy.data.objects if o.type=='CURVES'})
def room(night,low):
    s=bpy.context.scene;W=bpy.data.worlds.new('w');s.world=W;W.use_nodes=True;W.node_tree.nodes['Background'].inputs[0].default_value=hx('#FFE7C8' if not night else '#5A64B8');W.node_tree.nodes['Background'].inputs[1].default_value=.30 if not night else .16
    def img(m,f,sc,colA=None,colB=None,bump=.004,uv=False):
        nt=m.node_tree;n=nt.nodes;b=n['Principled BSDF'];t=n.new('ShaderNodeTexImage');t.image=bpy.data.images.load('/home/claude/p3/'+f);c=n.new('ShaderNodeTexCoord');mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=sc;nt.links.new(c.outputs['UV' if uv else 'Object'],mp.inputs[0]);nt.links.new(mp.outputs[0],t.inputs[0])
        if colA: r=n.new('ShaderNodeValToRGB');r.color_ramp.elements[0].color=hx(colA);r.color_ramp.elements[0].position=.3;r.color_ramp.elements[1].color=hx(colB);r.color_ramp.elements[1].position=.75;nt.links.new(t.outputs[0],r.inputs[0]);nt.links.new(r.outputs[0],b.inputs['Base Color'])
        else: nt.links.new(t.outputs[0],b.inputs['Base Color'])
        u=n.new('ShaderNodeBump');u.inputs['Distance'].default_value=bump;nt.links.new(t.outputs[0],u.inputs['Height']);nt.links.new(u.outputs[0],b.inputs['Normal'])
    def box(c,h,m,bev=.0):
        bpy.ops.mesh.primitive_cube_add(size=2,location=c);o=bpy.context.object;o.scale=h;bpy.ops.object.transform_apply(location=False,rotation=False);o.data.materials.append(m)
        if bev: q=o.modifiers.new('b','BEVEL');q.width=bev;q.segments=3
        return o
    X=2.3
    # wall with arched windows (runs along the way the person faces)
    wm=mat('wall','#D9A878',.85);img(wm,'wall.png',(1.05,1.05,1.05),'#E2BC8E' if not night else '#8E7FB0','#B87C4B' if not night else '#C9A15A',.006)
    # object coords on the wall: (y,z)
    ys=[-3.9,-1.7,.5,2.7,4.9]
    P=[];F=[]
    def arch(y0,hw=.62,z0=.55,zs=1.75,n=20): return [(y0-hw,z0),(y0-hw,zs)]+[(y0-hw*math.cos(math.pi*i/n),zs+hw*1.25*math.sin(math.pi*i/n)**.9) for i in range(1,n)]+[(y0+hw,zs),(y0+hw,z0)]
    import bmesh
    cu=bpy.data.curves.new('wall','CURVE');cu.dimensions='2D';cu.fill_mode='BOTH';cu.extrude=.09
    def loop(pts): sp=cu.splines.new('POLY');sp.points.add(len(pts)-1);[setattr(sp.points[i],'co',(p[0],p[1],0,1)) for i,p in enumerate(pts)];sp.use_cyclic_u=True
    loop([(-9,0),(9,0),(9,4.6),(-9,4.6)]);[loop(arch(y)) for y in ys]
    wo=bpy.data.objects.new('wall',cu);bpy.context.collection.objects.link(wo);wo.rotation_euler=(math.pi/2,0,math.pi/2);wo.location=(X,0,0);cu.materials.append(wm)
    tm=mat('trim','#D8AE5E' if not night else '#B99250',.4,metal=.55)
    for y in ys:
        c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=.028;a=arch(y);sp=c.splines.new('POLY');sp.points.add(len(a)-1)
        for i,p in enumerate(a): sp.points[i].co=(X-.1,p[0],p[1],1)
        sp.use_cyclic_u=True;o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(tm)
        for dy in(-.31,0,.31): box((X+.02,y+dy,1.5),(.012,.012,1.2),tm)
        for z in(.95,1.35,1.75,2.1): box((X+.02,y,z),(.012,.62,.012),tm)
    sky=mat('sky','#FFF1D6' if not night else '#26367E',1,emit=2.1 if not night else .55);o=box((X+1.2,0,2),(.02,12,3),sky);o.visible_shadow=False
    st=mat('stone','#F1E4CC' if not night else '#B9AFD2',.5)
    for y in(-2.8,-.6,1.6,3.8):
        bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=.13,depth=2.5,location=(X-.42,y,1.45));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(st)
        for z,r,h,m in((.13,.21,.26,st),(.3,.165,.05,tm),(2.62,.17,.06,tm),(2.78,.22,.24,st)):
            bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=h,location=(X-.42,y,z));o=bpy.context.object;o.data.materials.append(m);q=o.modifiers.new('b','BEVEL');q.width=.02;q.segments=3
    box((X-.42,0,3.05),(.2,9,.16),st,.03);box((X-.1,0,.42),(.03,9,.03),tm)
    # carpet with rows
    gm=mat('carpet','#0B4635' if not night else '#1B4650',.95,sheen=.08,bump=(500,.6,.004));box((0,0,-.02),(9,9,.02),gm)
    for xx in(-2.2,-.95+0.02,.95,1.75): box((xx,0,.0008),(.018,9,.0008),mat('line','#C6A052',.8))
    rm=mat('rug','#7A1D2F',.95,sheen=.4);img(rm,'rug.png',(1,1,1),bump=.0015,uv=True)
    rl=1.32 if not low else 1.5;yc=-.02 if not low else .13;o=obj('rug',[(-.41,yc+rl/2,.0),(.41,yc+rl/2,0),(.41,yc-rl/2,0),(-.41,yc-rl/2,0)],[(0,1,2,3)],rm,False);u=o.data.uv_layers.new();
    for i,c in enumerate([(1,0),(0,0),(0,1),(1,1)]): u.data[i].uv=c
    q=o.modifiers.new('s','SOLIDIFY');q.thickness=.010;q.offset=1
    if o.data.polygons[0].normal.z<0: q.offset=-1
    # lanterns
    gl=mat('glow','#FFC46B',1,emit=9 if night else 5)
    for y in(-1.75,.42):
        c=(X-.95,y,1.98);
        for z,r1,r2,h in((.19,.09,.015,.12),(.125,.1,.1,.02),(-.125,.09,.09,.02),(-.17,.08,.02,.07)): bpy.ops.mesh.primitive_cone_add(vertices=8,radius1=r1 if z>0 else r2,radius2=r2 if z>0 else r1,depth=h,location=(c[0],c[1],c[2]+z));bpy.context.object.data.materials.append(tm)
        for i in range(8): a=i*math.pi/4;bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.006,depth=.25,location=(c[0]+.09*math.cos(a),c[1]+.09*math.sin(a),c[2]));bpy.context.object.data.materials.append(tm)
        bpy.ops.mesh.primitive_uv_sphere_add(radius=.055,location=c);bpy.context.object.scale=(1,1,1.4);bpy.context.object.data.materials.append(gl)
        bpy.ops.mesh.primitive_cylinder_add(vertices=8,radius=.005,depth=1.6,location=(c[0],c[1],c[2]+1.04));bpy.context.object.data.materials.append(tm)
        L=bpy.data.lights.new('l','POINT');L.energy=22 if night else 5;L.color=(1,.66,.32);L.shadow_soft_size=.08;o=bpy.data.objects.new('l',L);o.location=(c[0]-.14,c[1],c[2]);bpy.context.collection.objects.link(o)
    def area(loc,to,e,sz,col):
        L=bpy.data.lights.new('a','AREA');L.energy=e;L.size=sz;L.color=col;o=bpy.data.objects.new('a',L);o.location=loc;o.rotation_euler=(Vector(to)-Vector(loc)).to_track_quat('-Z','Y').to_euler();bpy.context.collection.objects.link(o)
    t=(0,-.05,.5 if low else 1.0)
    if not night: area((-2.6,-3.4,3.3),t,150,1.1,(1,.86,.66));area((-3.6,1.6,1.8),t,60,2.5,(.88,.92,1));area((1.2,1.8,2.7),t,70,.9,(1,.80,.55))
    else: area((-2.4,-3.0,3.0),t,100,1.0,(1,.74,.46));area((-3.6,1.6,1.8),t,30,2.5,(.55,.62,1));area((1.2,1.8,2.7),t,60,.9,(.55,.66,1))
    return
def camera(low,wide=True,fx=.60):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);bpy.context.scene.camera=o;a=math.radians(38);D=5.2
    t=Vector((0,-.02 if not low else -.03,.88 if not low else (.44 if low=='sajdah' else .50)));dr=Vector((-math.cos(a),-math.sin(a),.10 if not low else .20)).normalized();o.location=t+dr*D;o.rotation_euler=(-dr).to_track_quat('-Z','Y').to_euler()
    c.lens=36*D/(3.75 if not low else 2.5);c.sensor_width=36;c.shift_x=-(fx-.5);c.dof.use_dof=True;c.dof.focus_distance=D-.12;c.dof.aperture_fstop=.9;return o
def render(path,w=760,h=400,spp=48):
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.device='CPU';s.cycles.samples=spp;s.cycles.use_denoising=True;s.cycles.use_adaptive_sampling=True;s.cycles.max_bounces=5;s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=False
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast';s.view_settings.exposure=-.12;s.render.image_settings.file_format='PNG';s.render.filepath=path
    t=time.time();bpy.ops.render.render(write_still=True);print('render',round(time.time()-t))
def beads(d):
    m=mat('bead','#7A2E1E',.18,spec=.6);q=d['q'];a=(q.X['RightHandIndex2']+q.X['RightHandMiddle2'])/2+q.R['RightHand']@V(0,0,0);side=nrm(V(-math.sin(math.radians(38)),math.cos(math.radians(38)),0))
    legs=d['robe'];P=np.array([v.co[:] for v in legs.data.vertices]);T=cKDTree(P[:,:2]);n=33
    for i in range(n+1):
        t=2*math.pi*i/n;h=.165;c=a+side*.030*math.sin(t)*(1.1-.3*math.cos(t))+V(0,0,-h/2+h/2*math.cos(t)-.004)+V(-.012,-.012,0)
        if i==n: c=a+V(-.012,-.012,-h-.012)
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=.0056 if i<n else .0085,location=tuple(c));o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m)
def make(who,name,nights=(0,1),**k):
    bpy.ops.wm.read_factory_settings(use_empty=True);t=time.time();low=name in LOW;d=person(who,name);face(d,who)
    if name=='tasbeeh': beads(d)
    finish(d['robe'],.004);mine=set(o.name for o in bpy.data.objects);print('built',round(time.time()-t))
    for n in nights:
        for o in list(bpy.data.objects):
            if o.name not in mine: bpy.data.objects.remove(o)
        room(bool(n),low);camera('sajdah' if name=='sajdah' else low);render(f'/home/claude/p3/final/{who}_{name}_{n}.png',**k)
if __name__=='__main__':
    os.makedirs('/home/claude/p3/final',exist_ok=True)
    make(sys.argv[1],sys.argv[2],[int(x) for x in sys.argv[3]],**(dict(spp=10) if len(sys.argv)>4 else {}))
