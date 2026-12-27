import subprocess,math,os,tempfile
import numpy as np
class S:
    def __init__(s,w,h,aa=2): s.L=[f'size {w} {h} {aa}'];s.w=w;s.h=h;s.nm=0;s.mats={}
    def a(s,*x): s.L.append(' '.join(str(round(k,4)) if isinstance(k,float) else str(k) for k in x))
    def mat(s,col,spec=.15,rough=.7,emit=0,tex=0,col2=(0,0,0),ts=1):
        k=(tuple(col),spec,rough,emit,tex,tuple(col2),ts)
        if k not in s.mats: s.a('mat',*col,spec,rough,emit,tex,*col2,ts);s.mats[k]=s.nm;s.nm+=1
        return s.mats[k]
    def g(s,m,k=0): s.a('g',m,k)
    def cone(s,a,b,r1,r2,fold=0,nf=0): s.a('cone',*a,*b,r1,r2,fold,nf)
    def ell(s,c,r,rx=0,ry=0,rz=0): s.a('ell',*c,*r,rx,ry,rz)
    def box(s,c,b,r=.01,rx=0,ry=0,rz=0): s.a('box',*c,*b,r,rx,ry,rz)
    def ring(s,c,ax,R,r):
        ax=np.array(ax,float);ax/=np.linalg.norm(ax);q=math.degrees(math.acos(max(-1,min(1,ax[1]))));y=math.degrees(math.atan2(ax[2],ax[0]));s.a('tor',*c,R,r,0,-y,-q)
    def render(s,crop=None):
        L=list(s.L)
        if crop:L.append('crop %d %d %d %d'%crop)
        f=tempfile.mktemp();open(f,'w').write('\n'.join(L)+'\n');o=f+'.rgb'
        subprocess.run(['/home/claude/r3d/r',f,o],check=True)
        im=np.fromfile(o,np.uint8).reshape(s.h,s.w,3);os.remove(f);os.remove(o);return im
def hexc(h):  # sRGB hex to linear
    return tuple(((int(h[i:i+2],16)/255)**2.2) for i in(1,3,5))
V=lambda *a:np.array(a,float)
SKIN='#D9A47E';HS=1.16
# --- poses: joints, facing +x, y up. l/r = +z / -z
def P(**k): return {a:V(*b) for a,b in k.items()}
STAND=dict(pel=(0,.94,0),chest=(.01,1.28,0),neck=(.02,1.47,0),head=(.04,1.62,0),shl=(0,1.41,.18),shr=(0,1.41,-.18),kl=(.03,.5,.1),kr=(.03,.5,-.1),al=(0,.07,.1),ar=(0,.07,-.1),tl=(.17,.03,.11),tr=(.17,.03,-.11))
SIT=dict(pel=(-.08,.27,0),chest=(-.03,.62,0),neck=(0,.8,0),head=(.05,.95,0),shl=(-.02,.745,.18),shr=(-.02,.745,-.18),kl=(.36,.12,.15),kr=(.36,.12,-.15),al=(-.1,.08,.11),ar=(-.1,.08,-.11),tl=(-.24,.04,.09),tr=(-.24,.04,-.09))
POSES={
 'qiyam':P(**STAND,el=(.02,1.14,.27),er=(.02,1.14,-.27),wl=(.2,1.16,.05),wr=(.21,1.18,-.03)),
 'takbir':P(**STAND,el=(.12,1.2,.31),er=(.12,1.2,-.31),wl=(.13,1.5,.2),wr=(.13,1.5,-.2)),
 'rising':P(**STAND,el=(-.02,1.13,.25),er=(-.02,1.13,-.25),wl=(.05,.88,.24),wr=(.05,.88,-.24)),
 'ruku':P(pel=(-.16,.93,0),chest=(.22,.99,0),neck=(.42,1.0,0),head=(.58,.98,0),shl=(.36,.99,.18),shr=(.36,.99,-.18),kl=(.0,.5,.1),kr=(.0,.5,-.1),al=(-.02,.07,.1),ar=(-.02,.07,-.1),tl=(.15,.03,.11),tr=(.15,.03,-.11),el=(.24,.74,.23),er=(.24,.74,-.23),wl=(.07,.53,.13),wr=(.07,.53,-.13)),
 'sajdah':P(pel=(-.1,.5,0),chest=(.22,.36,0),neck=(.42,.25,0),head=(.56,.135,0),shl=(.36,.31,.18),shr=(.36,.31,-.18),kl=(.0,.08,.12),kr=(.0,.08,-.12),al=(-.44,.1,.1),ar=(-.44,.1,-.1),tl=(-.5,.03,.1),tr=(-.5,.03,-.1),el=(.3,.2,.33),er=(.3,.2,-.33),wl=(.52,.045,.27),wr=(.52,.045,-.27)),
 'jalsa':P(**SIT,el=(.03,.47,.25),er=(.03,.47,-.25),wl=(.25,.275,.14),wr=(.25,.275,-.14)),
 'dua':P(**SIT,el=(.06,.5,.24),er=(.06,.5,-.24),wl=(.27,.66,.08),wr=(.27,.66,-.08)),
}
POSES['w_qiyam']=dict(POSES['qiyam'],el=V(.05,1.17,.27),er=V(.05,1.17,-.27),wl=V(.21,1.27,.05),wr=V(.22,1.29,-.03))
POSES['w_sajdah']=dict(POSES['sajdah'],pel=V(-.2,.36,0),chest=V(.12,.29,0),neck=V(.36,.22,0),head=V(.5,.135,0),shl=V(.28,.27,.18),shr=V(.28,.27,-.18),el=V(.24,.1,.27),er=V(.24,.1,-.27),wl=V(.48,.045,.2),wr=V(.48,.045,-.2))
POSES['salam']=dict(POSES['jalsa']);POSES['tasbeeh']=dict(POSES['jalsa'],wr=V(.27,.45,-.05),er=V(.05,.46,-.24))
def head(s,p,n,yaw=0,pitch=0,skin=SKIN,beard=None,sc=1,ears=True):
    """head centre p; yaw around y (deg, + turns to +z), pitch (deg, + looks down)"""
    y=math.radians(yaw);q=math.radians(pitch);f=V(math.cos(y)*math.cos(q),-math.sin(q),math.sin(y)*math.cos(q));u=V(math.cos(y)*math.sin(q),math.cos(q),math.sin(y)*math.sin(q));r=np.cross(f,u)
    sc=sc*HS;p=p+u*.02*sc
    at=lambda a,b,c:p+(f*a+u*b+r*c)*sc
    sk=s.mat(hexc(skin),-.12,.6)
    s.g(sk,.03);s.cone(at(-.012,.02,0),at(.022,-.05,0),.098*sc,.068*sc);s.cone(at(.088,.0,0),at(.102,-.03,0),.011*sc,.017*sc)
    s.cone(at(-.01,-.05,0),n,.052*sc,.056*sc)
    for c in((1,-1) if ears else ()): s.ell(at(-.012,-.015,.097*c),(.02*sc,.03*sc,.012*sc),0,-yaw,0)
    return at,f,u,r
def hand(s,w,d,skin=SKIN,sc=1,up=None):
    s.g(s.mat(hexc(skin),-.12,.6),.02);d=d/np.linalg.norm(d);s.cone(w,w+d*.075*sc,.034*sc,.03*sc);s.cone(w+d*.07*sc,w+d*.135*sc,.027*sc,.014*sc)
def man(s,pose,at0=V(0,0,0),yaw=0,pitch=0,robe='#F3EEE2',cap='#FFFFFF',band='#C9A24D',beard='#2A1C16',skin=SKIN,vest=None,sc=1):
    J={k:v*sc+at0 for k,v in(POSES[pose] if isinstance(pose,str) else pose).items()}
    r=s.mat(hexc(robe),.06,.9,0,5);sit=J['pel'][1]-at0[1]<.6*sc;low=J['head'][1]-at0[1]<.3*sc
    s.g(r,.07*sc)
    s.cone(J['pel'],J['chest'],.152*sc,.158*sc);s.cone(J['chest'],(J['shl']+J['shr'])/2,.15*sc,.115*sc);s.cone(J['shl'],J['shr'],.078*sc,.078*sc);s.cone((J['shl']+J['shr'])/2,J['neck'],.09*sc,.058*sc)
    if not sit:
        bot=(J['al']+J['ar'])/2+V(0,.03,0)*sc
        s.cone(J['pel'],bot,.158*sc,.205*sc,.03*sc,11)
    elif low:
        for a in'lr': s.cone(J['pel']+V(0,0,.07 if a=='l' else -.07)*sc,J['k'+a],.14*sc,.1*sc);s.cone(J['k'+a],J['a'+a],.09*sc,.07*sc)
        s.cone(J['pel'],(J['al']+J['ar'])/2+V(.1,.02,0)*sc,.13*sc,.13*sc,.02*sc,9)
    else:
        for a in'lr': s.cone(J['pel']+V(.02,-.04,.08 if a=='l' else -.08)*sc,J['k'+a],.135*sc,.1*sc);s.cone(J['k'+a],J['a'+a],.085*sc,.075*sc)
        s.ell((J['pel']+J['kl']+J['kr'])/3+V(-.06,-.08,0)*sc,(.33*sc,.1*sc,.27*sc))
    for a in'lr':
        s.cone(J['sh'+a],J['e'+a],.074*sc,.062*sc);d=J['w'+a]-J['e'+a];s.cone(J['e'+a],J['w'+a]-d*.1,.06*sc,.056*sc,.008*sc,7)
    if vest:
        s.g(s.mat(hexc(vest),.1,.8,0,5),.06*sc);s.cone(J['pel']+(J['chest']-J['pel'])*.1,J['chest'],.166*sc,.17*sc);s.cone(J['chest'],(J['shl']+J['shr'])/2,.164*sc,.128*sc)
    # collar line and cuffs
    s.g(s.mat(hexc(band),.4,.4),0)
    for a in'lr':
        d=J['w'+a]-J['e'+a];d/=np.linalg.norm(d);s.ring(J['w'+a]-d*.004*sc,d,.0565*sc,.0045*sc)
    at,f,u,rt=head(s,J['head'],J['neck'],yaw,pitch,skin,sc=sc)
    if beard: s.g(s.mat(hexc(beard),.1,.9,0,5),.03*sc*HS);s.cone(at(.055,-.062,0),at(.06,-.115,0),.05*sc*HS,.03*sc*HS);[s.cone(at(.03,-.055,.045*c),at(-.005,0,.088*c),.034*sc*HS,.014*sc*HS) for c in(1,-1)]
    s.g(s.mat(hexc(beard or '#2A1C16'),.1,.9),.02*sc*HS);s.cone(at(-.05,.0,0),at(-.035,.03,0),.078*sc*HS,.09*sc*HS)
    s.g(s.mat(hexc(cap),.1,.8,0,5),.012*sc*HS);s.cone(at(-.022,.052,0),at(-.026,.088,0),.099*sc*HS,.085*sc*HS)
    s.g(s.mat(hexc(band),.4,.4),0);s.ring(at(-.021,.05,0),u,.0985*sc*HS,.0045*sc)
    fe=s.mat(hexc(skin),-.12,.6)
    if J['tl'] is not None:
        s.g(fe,.02*sc)
        for a in'lr': s.cone(J['a'+a]+V(0,-.015,0)*sc,J['t'+a],.042*sc,.03*sc)
    hands(s,J,pose,skin,sc)
    return J
def hands(s,J,pose,skin,sc=1):
    for a in'lr':
        z=1 if a=='l' else -1;w=J['w'+a]
        d={'qiyam':V(.35,.12,-1*z),'takbir':V(.12,1,0),'ruku':V(-.1,-1,0),'sajdah':V(1,-.05,-.12*z),'rising':V(.1,-1,0),'dua':V(.75,.62,-.05*z),'jalsa':V(1,-.22,0),'salam':V(1,-.22,0),'tasbeeh':V(1,-.22,0) if a=='l' else V(.9,.3,.25)}.get(pose.replace('w_','') if isinstance(pose,str) else '',None)
        if d is None: d=J.get('h'+a,J['w'+a]-J['e'+a])
        hand(s,w,d,skin,sc)
def woman(s,pose,at0=V(0,0,0),yaw=0,pitch=0,robe='#9A4C68',khi='#F1D6D2',skin='#E3B493',tex=0,col2='#FFFFFF',belly=0,sc=1,long=True,trim='#C9A24D'):
    J={k:v*sc+at0 for k,v in(POSES[pose] if isinstance(pose,str) else pose).items()}
    sit=J['pel'][1]-at0[1]<.6*sc;low=J['head'][1]-at0[1]<.3*sc
    r=s.mat(hexc(robe),.06,.9,0,tex or 5,hexc(col2),.11 if tex==9 else 1);k=s.mat(hexc(khi),.06,.9,0,5)
    s.g(r,.08*sc);s.cone(J['pel'],J['chest'],.158*sc,.145*sc);s.cone(J['shl'],J['shr'],.07*sc,.07*sc)
    if belly: s.ell(J['pel']+(J['chest']-J['pel'])*.42+V(.1,0,0)*sc,(.17*sc*belly,.18*sc*belly,.165*sc*belly))
    if not sit: s.cone(J['pel'],(J['al']+J['ar'])/2+V(0,.02,0)*sc,.165*sc,.25*sc,.035*sc,12)
    elif low:
        for a in'lr': s.cone(J['pel']+V(0,0,.07 if a=='l' else -.07)*sc,J['k'+a],.15*sc,.11*sc);s.cone(J['k'+a],J['a'+a],.1*sc,.08*sc)
        s.cone(J['pel'],(J['al']+J['ar'])/2+V(0,.02,0)*sc,.15*sc,.15*sc,.03*sc,10)
    else:
        for a in'lr': s.cone(J['pel']+V(.02,-.04,.08 if a=='l' else -.08)*sc,J['k'+a],.145*sc,.11*sc);s.cone(J['k'+a],J['a'+a],.09*sc,.08*sc)
        s.ell((J['pel']+J['kl']+J['kr'])/3+V(-.08,-.09,0)*sc,(.38*sc,.11*sc,.31*sc))
    for a in'lr': s.cone(J['sh'+a],J['e'+a],.07*sc,.066*sc);d=J['w'+a]-J['e'+a];s.cone(J['e'+a],J['w'+a]-d*.05,.066*sc,.06*sc,.008*sc,7)
    at,f,u,rt=head(s,J['head'],J['neck'],yaw,pitch,skin,sc=sc,ears=False)
    # the scarf: round the head, open at the face, falling over shoulders and chest
    s.g(k,.05*sc);s.cone(at(-.034,.03,0),at(-.03,-.055,0),.113*sc*HS,.1*sc*HS);s.cone(at(-.02,-.09,0),J['neck']+(J['chest']-J['neck'])*.25,.1*sc,.125*sc)
    s.cone(J['neck'],J['neck']+(J['chest']-J['neck'])*(1.25 if long else .75),.12*sc,(.2 if long else .165)*sc,.018*sc,13);s.cone(J['shl'],J['shr'],.085*sc,.085*sc)
    if long and not low:
        for a in'lr': s.cone(J['sh'+a],J['sh'+a]+(J['e'+a]-J['sh'+a])*.8,.088*sc,.098*sc)
    s.a('cone',*at(.045,-.095,0),*at(.03,-.12,0),.045*sc,.06*sc,0,0)
    s.g(s.mat(hexc(skin),-.12,.6),.02*sc)
    for a in'lr': s.cone(J['a'+a]+V(0,-.015,0)*sc,J['t'+a],.036*sc,.026*sc)
    hands(s,J,pose,skin,sc);return J
def masjid(s,night=False,wide=True):
    wall='#C98F62' if not night else '#5B4F8C';w2='#7A4527' if not night else '#D3A54B'
    s.g(s.mat(hexc('#6E1F2E'),.02,1,0,1,hexc('#2B1238'),1.0),0);s.box((.08,.008,0),(.7,.008,.42),.004)
    s.g(s.mat(hexc('#174A40'),.02,1,0,4,hexc('#B98F45'),1.7),0);s.a('plane',0,0,0,0,1,0)
    wm=s.mat(hexc(wall),.05,.9,0,2,hexc(w2),.42)
    s.g(wm,0);s.a('arch',-2.65,1.7,-2.1,8.6,1.8,.12,.62,1.25,4.0,-1.35,0,0,0)
    s.g(s.mat(hexc('#C79A45'),.5,.35),0)
    s.a('box',-5.2,1.05,-1.98,5.35,.02,.02,.005,0,0,0);s.a('box',4.6,1.05,-1.98,2.5,.02,.02,.005,0,0,0);s.a('box',1.35,2.93,-1.98,4.6,.03,.03,.005,0,0,0)
    # window bars and sky
    s.g(s.mat(hexc('#B98A3C') if not night else hexc('#8A7336'),.4,.4),0)
    for x in(-.3,0,.3): s.a('box',1.35+x,1.4,-2.12,.012,1.5,.012,.003,0,0,0)
    for y in(.8,1.25,1.7): s.a('box',1.35,y,-2.12,.62,.012,.012,.003,0,0,0)
    s.g(s.mat(hexc('#FFD9A0' if not night else '#33407E'),0,1,1.35 if not night else 1.0,6 if not night else 7,hexc('#8FC0E8' if not night else '#0B1130'),.4),0);s.a('box',1.35,1.6,-3.2,4,2.4,.02,0,0,0,0)
    # pillar
    s.g(s.mat(hexc('#EADBC0' if not night else '#8D82B4'),.25,.4),.03)
    for x in(-3.6,-1.35,2.95): s.a('cyl',x,1.5,-1.75,.13,1.6,0,0,0);s.a('cyl',x,.12,-1.75,.2,.12,0,0,0);s.a('cyl',x,2.5,-1.75,.19,.06,0,0,0)
    s.g(s.mat(hexc('#D3A54B'),.6,.3),0)
    for x in(-3.6,-1.35,2.95): s.a('tor',x,.3,-1.75,.15,.022,0,0,0);s.a('tor',x,2.38,-1.75,.145,.022,0,0,0)
    # hanging lantern
    lx,ly,lz=-.62,1.5,-1.25
    s.g(s.mat(hexc('#C9973B'),.7,.25),0);s.cone(V(lx,ly+.2,lz),V(lx,3.4,lz),.006,.006);s.cone(V(lx,ly+.12,lz),V(lx,ly+.22,lz),.075,.012);s.a('tor',lx,ly+.1,lz,.085,.012,0,0,0);s.a('tor',lx,ly-.1,lz,.075,.012,0,0,0);s.cone(V(lx,ly-.11,lz),V(lx,ly-.18,lz),.05,.008)
    for i in range(6):
        a=i*math.pi/3;s.cone(V(lx+.085*math.cos(a),ly+.1,lz+.085*math.sin(a)),V(lx+.075*math.cos(a),ly-.1,lz+.075*math.sin(a)),.006,.006)
    s.g(s.mat(hexc('#FFC765'),0,1,2.4 if night else 1.7),.02);s.ell((lx,ly,lz),(.045,.075,.045))
def light(s,night=False):
    if night: s.a('sun',.45,.62,.55,*hexc('#A9B6FF'),1.15);s.a('amb',*hexc('#8E8AD0'),*hexc('#6A4A5A'),.62,.55);s.a('light',-.5,1.95,-.9,*hexc('#FFB45A'),1.15);s.a('light',.9,1.5,1.6,*hexc('#FFC98A'),.75)
    else: s.a('sun',.62,.72,.42,*hexc('#FFDCA6'),1.75);s.a('amb',*hexc('#CFE0F2'),*hexc('#B9805A'),.5,.3);s.a('light',1.4,1.5,-1.6,*hexc('#FFD9A0'),.5)
    s.a('fog',*hexc('#F3D9B0' if not night else '#1B1C44'),.0006)
def save(im,p):
    from PIL import Image;Image.fromarray(im).save(p)
