import cv2,numpy as np,json,subprocess,sys,math,wave,os
from PIL import Image,ImageDraw,ImageFont,ImageFilter
cv2.setNumThreads(1)
W,H,F=1080,1920,30;FD='/home/claude/reelwork/';MAN=FD+'Manrope_600SemiBold.ttf';ALX=FD+'AlexBrush_400Regular.ttf'
GOLD=(240,208,132);CREAM=(255,248,232);UW,UH=936,2026
def ease(t):
    x=max(0,min(1,t));return x*x*x*(x*(6*x-15)+10)
# a camera key: (second, zoom, focus x, focus y) with x,y in app points (390x844); zoom 1 = the whole phone
A=(1,195,422)
def full(y=422):return (1.72,195,y)
R={
'home':((18,78,60),(5,24,20),[
 ('h0','Ek app jo|*din aur raat*|ke saath badalti hai',[('h0',0)],[(0,)+full(300),(2.6,)+full(300),(3.6,)+A]),
 ('h1','Subah *Yaseen*, raat *Mulk*|Jumme ko *Al-Kahf*',[('h1a',0),('h1b',1.75),('h1c',3.25)],[(0,)+A,(.9,1.72,140,480),(4.4,1.72,140,480),(5.2,)+A]),
 ('h2','Agli *Namaz* ka waqt|aur *Qibla*',[('h2',0)],[(0,1.5,195,480),(.62,1.5,195,480),(1.15,1.72,195,208)]),
 ('h3','Har hafte aapki|*poori report*',[('h3',0)],[(0,)+A,(9,)+A])]),
'quran':((104,24,34),(34,8,12),[
 ('q0','Quran *kahan tak*|padha tha?',[('q0',0)],[(0,1.72,195,480),(2.8,1.72,195,500),(3.9,)+A]),
 ('q1','Ek tap,|*wahi safha* khul gaya',[('q1',0)],[(0,1.5,195,330),(.85,1.5,195,330),(1.5,)+A]),
 ('q2','Poora Quran,|*rangeen Tajweed* ke saath',[('q2',0)],[(0,)+A,(1.3,1.66,195,208),(3.6,1.72,195,208)]),
 ('q3','Roz ka *goal* aur|aakhri *5 tilawatein*',[('q3',.35),('q3b',2.1)],[(0,)+A,(9,)+A])]),
'tasbeeh':((26,38,92),(6,8,28),[
 ('t0','Aisi *tasbeeh*|mobile me|nahi dekhi hogi',[('t0',0)],[(0,)+full(480),(2.5,)+full(480),(3.5,)+A]),
 ('t1','Har tap par|*dana chalta hai*',[('t1',0)],[(0,1.0,195,422),(1.0,1.5,195,440),(3.6,1.5,195,440)]),
 ('t2','*12 beads*, har ek ka|apna *nazara*',[('t2',.35),('t2b',1.55),('t2c',2.2),('t2e',2.85),('t2d',3.5)],[(0,)+A,(9,)+A]),
 ('t3','*Tasbeeh-e-Fatima* ya|apna koi bhi zikr',[('t3',0),('t3b',1.75)],[(0,)+A,(9,)+A])]),
'duas':((58,32,96),(16,8,34),[
 ('d0','Dil *pareshan* hai?|Kaun si dua|padhein?',[('d0',0)],[(0,)+full(420),(2.3,)+full(420),(3.3,)+A]),
 ('d1','Pareshani, qarz, rizq:|har dua *hawale ke saath*',[('d1',0)],[(0,)+A,(1.4,)+A,(2.3,1.42,195,400)]),
 ('d2','Subah shaam ke *Adhkar*|Allah ke *99 naam*',[('d2',0),('d2b',1.95)],[(0,)+A,(9,)+A]),
 ('d3','*Zakat* ka hisaab|aur roz *ek ayah*',[('d3',0),('d3b',1.5)],[(0,)+A,(1.9,)+A,(2.7,1.42,195,640)])]),
'mothers':((122,56,78),(44,16,28),[
 ('m0','*Maa* banne wali hain?|Yeh hissa|*aapke liye* hai',[('m0',0)],[(0,)+full(420),(2.5,)+full(420),(3.5,)+A]),
 ('m1','Aapka *hafta* aur|padhne ke liye *9 surah*',[('m1',0)],[(0,1.42,195,300),(1.0,1.42,195,300),(1.8,)+A]),
 ('m2','*Wiladat ki duayein* aur|hospital bag ki list',[('m2',0),('m2b',1.7)],[(0,)+A,(9,)+A]),
 ('m3','Bachche ke *naam* aur|uske liye *aapke khat*',[('m3',0),('m3b',1.5)],[(0,)+A,(9,)+A])])}
def vo(n):
    w=wave.open(f'v/{n}.wav');return w.getnframes()/w.getframerate()
XF=.28;LEAD=.18
def plan(name):
    out=[];t=0
    for b in R[name][2]:
        d=vo(b[0])+LEAD+.22;out.append((b,t,d));t+=d
    return out,t,t+vo('end')+.7     # beats, start of the end card, whole length
def text(txt,size,maxw,gap,box=700):
    im=Image.new('RGBA',(W,box));sh=Image.new('RGBA',(W,box));d=ImageDraw.Draw(im);ds=ImageDraw.Draw(sh);y=30
    for line in txt.split('|'):
        parts=line.split('*');sz=size
        while True:
            f=ImageFont.truetype(MAN,sz);tw=sum(d.textlength(p,font=f) for p in parts)
            if tw<maxw:break
            sz-=2
        x=(W-tw)/2
        for i,p in enumerate(parts):
            ds.text((x,y+4),p,font=f,fill=(0,0,0,235),stroke_width=6,stroke_fill=(0,0,0,150));d.text((x,y),p,font=f,fill=(GOLD if i%2 else CREAM)+(255,),stroke_width=1,stroke_fill=(GOLD if i%2 else CREAM)+(255,));x+=d.textlength(p,font=f)
        y+=size+gap
    a=np.asarray(Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)),im)).astype(np.float32);h=int(y+30);a=a[:h];return a[...,:3],a[...,3:]/255
def put(fr,cap,y,al,dy=0):
    if al<=0:return
    rgb,a=cap;y=int(round(y+dy));h=rgb.shape[0];r=fr[y:y+h].astype(np.float32);fr[y:y+h]=(r+(rgb-r)*a*al).astype(np.uint8)
PAD=26;SW=600            # the phone's screen is 600 px wide when it is shown whole
BASE=SW/UW;CY=1130       # the middle of the whole phone on the frame
fw,fh=UW+2*PAD,UH+2*PAD
def rr(rad,x0,y0,x1,y1):
    m=Image.new('L',(fw,fh),0);ImageDraw.Draw(m).rounded_rectangle((x0,y0,x1,y1),rad,fill=255);return np.asarray(m.filter(ImageFilter.GaussianBlur(.8)))
OUT=rr(112,2,2,fw-3,fh-3);IN=cv2.merge([rr(92,PAD,PAD,PAD+UW-1,PAD+UH-1)]*3)
_b=Image.new('RGB',(fw,fh),(201,162,77));ImageDraw.Draw(_b).rounded_rectangle((7,7,fw-8,fh-8),108,fill=(17,16,19));BEZ=np.asarray(_b).copy()
class Clip:
    def __init__(s,n):s.d=f'ui/{n}';j=json.load(open(s.d+'/ev.json'));s.n=j['n'];s.ev=j['ev'];s.last=None
    def at(s,t):
        i=max(0,min(s.n-1,int(round(t*F))))
        u=cv2.cvtColor(cv2.imread(f'{s.d}/{i:04d}.jpg'),cv2.COLOR_BGR2RGB)[:UH,:UW];k=UW/390
        for _,n0,x,y in s.ev:
            q=(i-n0+5)/F
            if 0<=q<.6:
                p=(int(x*k),int(y*k));o=u.copy();cv2.circle(o,p,int(26+58*ease(q/.5)),(255,236,180),6,cv2.LINE_AA);cv2.circle(o,p,30,(255,255,255),-1,cv2.LINE_AA);al=.7*(1-ease((q-.22)/.36))*min(1,q/.1);u=cv2.addWeighted(o,al,u,1-al,0)
        return u
def cam(keys,t):
    if t<=keys[0][0]:return keys[0][1:]
    for a,b in zip(keys,keys[1:]):
        if t<b[0]:
            e=ease((t-a[0])/(b[0]-a[0]));return tuple(p+(q-p)*e for p,q in zip(a[1:],b[1:]))
    return keys[-1][1:]
def ground(a,b):
    y=np.linspace(0,1,H)[:,None,None];xx,yy=np.meshgrid(np.arange(W)/W-.5,np.arange(H)/H-.5);bg=np.array(a)*(1-y)+np.array(b)*y+np.exp(-(xx**2*5+yy**2*6))[...,None]*np.array([90,68,30])*.5
    return np.clip(bg+np.random.default_rng(3).normal(0,1.2,bg.shape),0,255).astype(np.uint8)
def phone(bg,u,c):
    z,fx,fy=c;s=BASE*z;w=ease((z-1)/.6)
    ph=BEZ.copy();ph[PAD:PAD+UH,PAD:PAD+UW]=u
    ph=cv2.multiply(ph,IN,scale=1/255)+cv2.multiply(BEZ,255-IN,scale=1/255)
    if s<.8:ph=cv2.GaussianBlur(ph,(0,0),.42/s)
    # the focus point goes to the middle of the space that is free under the words
    tx,ty=W/2,CY+(1000-CY)*w;k=UW/390
    M=np.float32([[s,0,tx-s*(PAD+fx*k)],[0,s,ty-s*(PAD+fy*k)]])
    im=cv2.warpAffine(ph,M,(W,H),flags=cv2.INTER_LINEAR);al=cv2.warpAffine(OUT,M,(W,H),flags=cv2.INTER_LINEAR)
    sh=cv2.warpAffine(cv2.resize(OUT,None,fx=.125,fy=.125),np.float32([[s,0,(M[0,2])/8],[0,s,(M[1,2]+34)/8]]),(W//8,H//8));sh=cv2.resize(cv2.GaussianBlur(sh,(0,0),5),(W,H))
    f=cv2.multiply(bg,cv2.merge([255-(sh*.62).astype(np.uint8)]*3),scale=1/255);a=cv2.merge([al]*3)
    return cv2.add(cv2.multiply(im,a,scale=1/255),cv2.multiply(f,255-a,scale=1/255))
TOP=np.repeat(np.repeat((255*np.clip((474-np.arange(H))/44,0,1)).astype(np.uint8)[:,None,None],W,1),3,2)
def clear(f,bg,z):
    if z<=.01:return f
    a=cv2.convertScaleAbs(TOP,alpha=z);return cv2.add(cv2.multiply(bg,a,scale=1/255),cv2.multiply(f,255-a,scale=1/255))
def endcard(a,b):
    im=Image.fromarray(ground(a,b)).convert('RGBA');ic=Image.open('/home/claude/daily-zikr-app/assets/icon.png').convert('RGBA').resize((300,300),Image.LANCZOS);m=Image.new('L',(600,600),0);ImageDraw.Draw(m).rounded_rectangle((0,0,600,600),136,fill=255);m=m.resize((300,300),Image.LANCZOS)
    sh=Image.new('RGBA',(W,H));ImageDraw.Draw(sh).rounded_rectangle((390,480,690,780),68,fill=(0,0,0,170));im=Image.alpha_composite(im,sh.filter(ImageFilter.GaussianBlur(26)));im.paste(ic,(390,462),m)
    d=ImageDraw.Draw(im);c=lambda t,y,f,col:d.text(((W-d.textlength(t,font=f))/2,y),t,font=f,fill=col)
    c('Zahra',800,ImageFont.truetype(ALX,200),GOLD);f=ImageFont.truetype(MAN,64);w1,w2=d.textlength('Free',font=f)+90,d.textlength('No ads',font=f)+90;x=(W-w1-w2-28)/2
    for t,w in(('Free',w1),('No ads',w2)):d.rounded_rectangle((x,1070,x+w,1186),58,outline=GOLD,width=3);d.text((x+45,1084),t,font=f,fill=CREAM);x+=w+28
    f=ImageFont.truetype(MAN,46);w=d.textlength('Coming soon',font=f);d.rounded_rectangle(((W-w)/2-48,1246,(W+w)/2+48,1342),48,fill=(233,200,119));c('Coming soon',1262,f,(30,24,10));return np.asarray(im.convert('RGB')).copy()
class Reel:
    def __init__(s,name):
        s.a,s.b,_=R[name];s.pl,s.te,s.T=plan(name);s.bg=ground(s.a,s.b);s.end=endcard(s.a,s.b);s.cl={};s.caps=[text(b[1],104 if i==0 else 66,960,22 if i==0 else 18) for i,(b,_,_) in enumerate(s.pl)]
    def clip(s,n):
        if n not in s.cl:s.cl[n]=Clip(n)
        return s.cl[n]
    def ui(s,t):      # the app's picture at t: a short cross-fade wherever one recording follows another
        seg=[(t0+(c[1] if j else 0),c[0],(c[1] if j==0 else 0)) for b,t0,_ in s.pl for j,c in enumerate(b[2])]
        i=max(k for k,g in enumerate(seg) if g[0]<=t+1e-6);t0,n,skip=seg[i];u=s.clip(n).at(t-t0+skip)
        if i and t-t0<.2:
            p0,pn,ps=seg[i-1];v=s.clip(pn).at(t-p0+ps);u=cv2.addWeighted(u,ease((t-t0)/.2),v,1-ease((t-t0)/.2),0)
        return u
    def draw(s,t):
        if t>s.te+XF:return s.endf(t)
        tt=min(t,s.te-.001);k=max(i for i,p in enumerate(s.pl) if p[1]<=tt+1e-6);b,t0,d=s.pl[k];q=tt-t0;c=cam(b[3],q)
        if k and q<.5:   # never a jump of the camera between two parts
            pb,p0,pd=s.pl[k-1];pc=cam(pb[3],pd);e=ease(q/.5);c=tuple(x+(y-x)*e for x,y in zip(pc,c))
        f=phone(s.bg,s.ui(tt),c)
        if k==0:
            m=1-ease((q-(b[3][1][0]))/.7);f=cv2.convertScaleAbs(f,alpha=1-.52*m) if m>0 else f
            h=s.caps[0][0].shape[0];put(f,s.caps[0],760-h/2,ease((q+.12)/.3)*m,(1-m)*-60)
            if m<1:f=clear(f,s.bg,(1-m)*ease((c[0]-1)/.3))
            put(f,s.small0(),190,1-m if q>b[3][1][0]+.35 else 0)
        else:
            z=min(1,(c[0]-1)/.12)
            f=clear(f,s.bg,z)
            put(f,s.caps[k],190,ease((q-.05)/.3)*(1-ease((q-d+.14)/.14)),(1-ease((q-.05)/.3))*22)
        if t>s.te:f=cv2.addWeighted(s.endf(t),ease((t-s.te)/XF),f,1-ease((t-s.te)/XF),0)
        return f
    def small0(s):
        if not hasattr(s,'s0'):
            w=s.pl[0][0][1].split('|');s.s0=text('|'.join([w[0]+' '+w[1],w[2]] if len(w)==3 else w),62,960,18)
        return s.s0
    def endf(s,t):
        z=1.05-.05*ease((t-s.te)/1.2);f=cv2.warpAffine(s.end,np.float32([[z,0,W/2*(1-z)],[0,z,H*.42*(1-z)]]),(W,H),borderMode=cv2.BORDER_REPLICATE)
        return f if t<s.T-.3 else cv2.convertScaleAbs(f,alpha=max(0,(s.T-t)/.3))
def stills(name):
    r=Reel(name);L=[]
    for b,t0,d in r.pl:L+=[r.draw(t0+d*q) for q in((.02,.45,.93) if b is r.pl[0][0] else (.3,.7))]
    L.append(r.draw(r.te+1.5));cv2.imwrite(f'/tmp/s_{name}.jpg',cv2.hconcat([cv2.resize(x,(234,416),interpolation=cv2.INTER_AREA) for x in L])[...,::-1]);cv2.imwrite(f'/tmp/f_{name}.jpg',L[4][...,::-1]);print(name,round(r.T,1),len(L))
def video(name):
    r=Reel(name);ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',f'{name}.tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(round(r.T*F)):ff.stdin.write(r.draw(i/F).tobytes())
    ff.stdin.close();assert ff.wait()==0;os.rename(f'{name}.tmp.mp4',f'{name}.v.mp4');print(name,'video',round(r.T,1),flush=True)
if __name__=='__main__':
    for n in sys.argv[2].split(','):(stills if sys.argv[1]=='s' else video)(n)
