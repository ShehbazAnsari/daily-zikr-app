# comp8's look, sharp: the phone and scene stand quite still between camera moves (Instagram
# squeezes anything that always moves until it blurs), no mixed frames, a clean cut edge, bt709 and high quality.
import comp8,comp7,comp6 as c6,comp5 as c5,cv2,numpy as np,subprocess,os,sys
from comp5 import W,H,F,UW,UH,PAD,BASE,CY,OUT,IN,fw,fh,ease
cv2.setNumThreads(1)
BK=c5.BEZ
_c0=comp7._c0                                    # camera without the endless drift
def cam8(k,t):
    c=_c0(k,t);return c
comp8._c8=cam8
c6.cam=lambda k,t:(lambda c:(c[0]*comp8.PUNCH[0],c[1],c[2]))(cam8(k,t))
def sharp(im,a):
    b=cv2.GaussianBlur(im,(0,0),1.1);return cv2.addWeighted(im,1+a,b,-a,0)
_last={}
def phone(bg,u,c):
    z,fx,fy=c;s=BASE*z;w=ease((z-1)/.6);ph=BK.copy();ph[PAD:PAD+UH,PAD:PAD+UW]=u
    ph=cv2.add(cv2.multiply(ph,IN,scale=1/255),cv2.multiply(BK,255-IN,scale=1/255))
    tx,ty=W/2,CY+(1000-CY)*w;k=UW/390;X=tx-s*(PAD+fx*k);Y=ty-s*(PAD+fy*k)
    # scaled properly once, then only shifted: small letters stay clean
    nw,nh=round(fw*s),round(fh*s);it=cv2.INTER_AREA if s<1 else cv2.INTER_CUBIC
    ph=sharp(cv2.resize(ph,(nw,nh),interpolation=it),.45 if s<1 else .6)
    key=(nw,nh)
    if key not in _last:_last.clear();_last[key]=cv2.resize(OUT,(nw,nh),interpolation=it)
    al=_last[key];same=phone.c is not None and max(abs(a-b) for a,b in zip(phone.c,c))<1e-4;phone.c=c
    if same:X,Y=round(X),round(Y)
    M=np.float32([[1,0,X],[0,1,Y]]);im=cv2.warpAffine(ph,M,(W,H),flags=cv2.INTER_LINEAR);al=cv2.warpAffine(al,M,(W,H),flags=cv2.INTER_LINEAR)
    sh=cv2.warpAffine(cv2.resize(OUT,None,fx=.125,fy=.125),np.float32([[s,0,X/8],[0,s,(Y+34)/8]]),(W//8,H//8));sh=cv2.resize(cv2.GaussianBlur(sh,(0,0),5),(W,H))
    f=cv2.multiply(bg,cv2.merge([255-(sh*.62).astype(np.uint8)]*3),scale=1/255);a=cv2.merge([al]*3)
    return cv2.add(cv2.multiply(im,a,scale=1/255),cv2.multiply(f,255-a,scale=1/255))
phone.c=None
# close up, the phone ends at the words with a clean edge and a thin gold line, not in a haze
EDGE=470
def clear(f,bg,z):
    if z<=.01:return f
    m=np.zeros((H,1,1),np.float32);m[:EDGE]=z;b=f[:EDGE].astype(np.float32);f[:EDGE]=(b+(bg[:EDGE].astype(np.float32)-b)*z).astype(np.uint8)
    line=f[EDGE:EDGE+3].astype(np.float32);x=np.abs(np.arange(W)-W/2)/(W/2);g=(np.clip(1.15-x,0,1)*z)[None,:,None];f[EDGE:EDGE+3]=(line+(np.array([233,200,119],np.float32)-line)*g).astype(np.uint8);return f
for m in(c5,c6,comp7,comp8):m.phone=phone;m.clear=clear
class Reel9(comp8.Reel8):
    def __init__(s,n):
        super().__init__(n);comp7.LIVE[0]=False
    def back(s,k,t):
        im=s.sc[k%len(s.sc)];y=(im.shape[0]-H)//2;x=(im.shape[1]-W)//2;return im[y:y+H,x:x+W].copy()
    def ui(s,t):                                 # one recording follows the other with a clean cut
        i=max(k for k,g in enumerate(s.seg) if g[0]<=t+1e-6);t0,n,sk=s.seg[i];u=s.clip(n).at(t-t0+sk).copy()
        l=n[0] in 'tb';x=58 if l else UW//2;cv2.circle(u,(x,36 if l else 34),17,(5,5,7),-1,cv2.LINE_AA);cv2.circle(u,(x-3,33 if l else 31),6,(34,44,66),-1,cv2.LINE_AA);return u
c6.Reel=Reel9
def video(name,a=0,b=None,out=None):
    r=Reel9(name);out=out or name
    ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-','-vf','scale=in_range=full:out_range=tv:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,format=yuv420p','-c:v','libx264','-crf','13','-maxrate','14M','-bufsize','28M','-preset','fast','-g','30','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-color_range','tv','-movflags','+faststart',f'{out}.tmp.mp4'],stdin=subprocess.PIPE)
    n=round(r.T*F)
    for i in range(int(a*F),min(n,int(b*F)) if b else n):ff.stdin.write(r.draw(i/F).tobytes())
    ff.stdin.close();assert ff.wait()==0;os.rename(f'{out}.tmp.mp4',f'{out}.v9.mp4');print(name,round(r.T,1),flush=True)
if __name__=='__main__':
    for n in sys.argv[1].split(','):video(n)
