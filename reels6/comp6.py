import sys;sys.path.insert(0,'/home/claude/reels5')
import comp5 as c5;from comp5 import *
A=(1,195,422)
G=((18,78,60),(5,24,20));Rd=((104,24,34),(34,8,12));B=((26,38,92),(6,8,28));V=((58,32,96),(16,8,34));P=((122,56,78),(44,16,28));N=((74,50,124),(24,14,50))
F1=lambda y:(1.72,195,y)
# beat: voice, words [(at, text)], clips [(name, at, skip)], camera keys, extra seconds after the voice
R={
'home':(G,[
 ('h0',[(0,'Home screen jo|waqt ke saath|*khud badalti hai*')],[('hy',0,0),('hw',1.0,0),('hm',1.95,0),('hk',2.9,0)],[(0,)+F1(300),(2.7,)+F1(300),(3.6,)+A],0),
 ('h1',[(0,'Din me|*Surah Yaseen*'),('a','Maghrib ke baad|*Al-Waqiah*'),('b','Raat me|*Al-Mulk*'),('c','Jumme ko|*Al-Kahf*')],[('hy',0,.2),('hw','a',.2),('hm','b',.2),('hk','c',.2)],[(0,)+A,(.7,1.72,140,480),(9,1.72,140,480)],0),
 ('h2',[(0,'Din aur raat ki theme|*apne aap*')],[('hy',0,.4),('hm',1.05,.4)],[(0,1.72,140,190),(9,1.72,140,190)],.1),
 ('h3',[(0,'*Continue reading:*|jahan chhoda tha, wahin se')],[('h3',0,0)],[(0,1.6,195,230),(.6,1.6,195,230),(1.5,)+A],0),
 ('h4',[(0,'*Streak* dabaiye|poore *hafte ki report*')],[('h4',0,0)],[(0,1.6,230,330),(.55,1.6,230,330),(1.3,)+A],0),
 ('h5',[(0,'Settings me|*15 bhashayein* & Reminders')],[('h5',0,0)],[(0,)+A,(9,)+A],.15)]),
'quran':(Rd,[
 ('q0',[(0,'Quran *kahan tak*|padha tha?')],[('q0',0,0)],[(0,1.72,195,480),(2.3,1.72,195,500),(3.2,)+A],0),
 ('q1',[(0,'Aakhri *5 tilawatein*|yaad rakhta hai'),(2.1,'*Din, waqt, para, surah*|sab ke saath')],[('q1',0,0)],[(0,)+A,(1.4,)+A,(2.2,1.6,195,330),(9,1.6,195,400)],.7),
 ('q2',[(0,'Poora Quran|*rangeen Tajweed* me')],[('q2',0,0)],[(0,)+A,(1.1,1.66,195,208),(3.2,1.72,195,208)],.35),
 ('q3',[(0,'Roz ka *goal*|minute ya page me')],[('q3',0,0)],[(0,)+A,(.9,)+A,(1.6,1.5,195,560),(9,1.5,195,560)],.45),
 ('q4',[(0,'Star dabaiye|*Favourites* me rakhiye')],[('q4',0,0),('q4b',1.0,0)],[(0,1.45,195,470),(.8,1.45,195,470),(1.5,)+A],.65)]),
'tasbeeh':(B,[
 ('t0',[(0,'Itni *khoobsurat*|tasbeeh|dekhi hai kabhi?')],[('t0',0,0)],[(0,)+F1(480),(2.1,)+F1(480),(3.0,)+A],.2),
 ('t1',[(0,'*12 tarah ke dane*|sab free')],[('b1',0,0),('b2',.55,0),('b3',1.1,0),('b4',1.65,0),('b5',2.2,0),('b6',2.75,0)],[(0,1.5,195,400),(9,1.72,195,400)],.2),
 ('t2',[(0,'Har dane ka|*apna nazara*'),(1.7,'*Din* ka alag|*raat* ka alag')],[('b1',0,.3),('b3',.85,.3),('b2',1.7,.3),('b9',2.5,.3),('b8',3.25,.3)],[(0,)+A,(9,)+A],.4),
 ('t3',[(0,'*8 tarah ki awaaz*|suniye')],[('t3',0,0)],[(0,)+A,(.7,)+A,(1.3,1.45,195,540),(9,1.45,195,540)],3.4),
 ('t4',[(0,'*Tasbeeh-e-Fatima* ya|apna koi bhi zikr')],[('t4',0,0),('t4b',1.55,0)],[(0,)+A,(9,)+A],.35)]),
'duas':(V,[
 ('d0',[(0,'Dil *pareshan* hai?|Dua dhoondhne ki|zaroorat nahi')],[('d0',0,0)],[(0,)+F1(420),(2.2,)+F1(420),(3.1,)+A],0),
 ('d1',[(0,'Har dua ke saath|*hawala*'),(1.45,'*Arabi*, talaffuz aur|*aasan matlab*')],[('d1',0,0)],[(0,)+A,(.6,)+A,(1.3,1.66,195,340),(1.9,1.66,195,340),(3.6,1.66,195,520)],.5),
 ('d2',[(0,'*Subah shaam*|aur *sone ke* Adhkar')],[('d2',0,0),('d2b',1.0,0)],[(0,)+A,(9,)+A],.25),
 ('d3',[(0,'Khana, safar, ghar:|har kaam ki *Sunnat*')],[('d3',0,0)],[(0,)+A,(9,)+A],.3),
 ('d4',[(0,'Allah ke *99 naam*|aur *bachchon ki duayein*')],[('d4',0,0),('d4b',1.5,0)],[(0,)+A,(9,)+A],.3),
 ('d5',[(0,'*Ramadan* ka hissa|Ramadan me khulega')],[('d5',0,0)],[(0,)+A,(.7,)+A,(1.5,1.4,195,400),(9,1.4,195,400)],.1)]),
'mothers':(P,[
 ('m0',[(0,'*Maa* banne wali hain?|Yeh hissa sirf|*aapke liye* hai')],[('m0',0,0)],[(0,)+F1(420),(2.2,)+F1(420),(3.1,)+A],0),
 ('m1',[(0,'Tareekh daliye|apna *hafta* dekhiye')],[('m1',0,0)],[(0,)+A,(.5,)+A,(1.1,1.4,195,560),(1.75,1.4,195,560),(2.4,)+A],.35),
 ('m2',[(0,'Roz ki surah par *tick*'),(1.5,'Poore *9 mahine* ka|record')],[('m2',0,0),('m2b',1.6,0)],[(0,1.4,195,430),(1.4,1.4,195,430),(2.1,)+A],.45),
 ('m3',[(0,'*Wiladat ki duayein*'),(1.4,'*Hospital bag* ki list')],[('m3',0,0),('m3b',1.4,0)],[(0,)+A,(9,)+A],.5),
 ('m4',[(0,'Bachche ke *pyare naam*'),(1.3,'Uske liye|*aapke khat*')],[('m4',0,0),('m4c',1.3,0)],[(0,)+A,(1.4,)+A,(2.1,1.5,195,330),(9,1.5,195,330)],.6),
 ('m5',[(0,'Paidaish ke baad ki|*sunnatein*')],[('m5',0,0)],[(0,)+A,(9,)+A],.4)]),
'namaz':(N,[
 ('n0',[(0,'*Namaz* ka poora|hisaab, bas|*ek tap* par')],[('n0',0,0)],[(0,)+F1(470),(1.6,)+F1(470),(2.4,)+A],.75),
 ('n1',[(0,'Aapke *sheher ka waqt*'),(1.6,'Namaz padhi?|*Tick* kijiye')],[('n1',0,0)],[(0,)+A,(1.0,)+A,(1.7,1.45,195,360),(9,1.45,195,360)],.3),
 ('n2',[(0,'*Qible* ka rukh'),(1.25,'Namaz ka|*poora tareeqa*')],[('n2',0,0),('n2b',1.25,0)],[(0,)+A,(.3,)+A,(.7,1.5,195,290),(1.25,1.5,195,290),(1.9,)+A],.3),
 ('n3',[(0,'Chhooti hui *Qaza*|namazon ka hisaab')],[('n3',0,0)],[(0,)+A,(9,)+A],.35),
 ('n4',[(0,'Behnon ke liye|*Rest Days*')],[('n4',0,0)],[(0,)+A,(.75,)+A,(1.4,1.45,195,540),(9,1.45,195,540)],.45),
 ('n5',[(0,'Un dino *alert band*'),(1.5,'Aur *streak safe*')],[('n5',0,0)],[(0,1.45,195,540),(.5,1.45,195,540),(1.2,1.5,195,400),(9,1.5,195,400)],.35)])}
R.update({
'settings':(G,[
 ('s0',[(0,'*15 bhashayein*|yaani Zahra|*aapki zabaan* me')],[('l1',0,0),('l2',.6,0),('l3',1.2,0),('l4',1.8,0),('l5',2.45,0),('l6',3.05,0),('l7',3.6,0)],[(0,)+F1(480),(1.9,)+F1(480),(2.6,)+A],0),
 ('s1',[(0,'Settings kholiye|*zabaan chuniye*')],[('s1',0,-.3)],[(0,)+A,(1.2,)+A,(1.75,1.45,195,430),(9,1.45,195,430)],0),
 ('s2',[(0,'Dua ka text|*chhota lage?*'),(2.05,'Ek tap me|*bada*')],[('s2',0,-1.05)],[(0,)+A,(.7,1.55,195,250),(9,1.55,195,250)],.15),
 ('s3',[(0,'*Din ya raat*|theme *khud badle*')],[('s3',0,-.5)],[(0,)+A,(9,)+A],.05),
 ('s4',[(0,'Surah ke *Reminders*'),(1.45,'*Paanchon namaz* ke alert')],[('s4',0,0),('s4b',1.45,0)],[(0,)+A,(1.5,)+A,(2.1,1.5,195,330),(9,1.5,195,330)],0),
 ('s5',[(0,'*Hijri tareekh*|apne hisaab se')],[('s5',0,-.3)],[(0,1.5,195,430),(9,1.5,195,430)],0),
 ('s6',[(0,'*Backup* lijiye'),(1.3,'Saara data|*sirf aapke phone me*')],[('s6',0,0)],[(0,1.45,195,330),(1.3,1.45,195,330),(2.0,1.45,195,560),(9,1.45,195,560)],0)]),
'city':(N,[
 ('p0',[(0,'Namaz ka *sahi waqt?*|Bas ek baar|*sheher set kijiye*')],[('p0',0,.95)],[(0,)+F1(480),(2.4,)+F1(480),(3.1,)+A],0),
 ('p1',[(0,'Pehli baar kholte hi|*yeh card* aayega')],[('p0',0,4.6)],[(0,)+A,(.9,1.45,195,600),(9,1.45,195,600)],0),
 ('p2',[(0,'*Apni location* dabaiye'),(1.75,'Ya apna *sheher|khud* chuniye')],[('p2',0,-.45)],[(0,1.45,195,600),(1.9,1.45,195,600),(2.6,)+A],.7),
 ('p3',[(0,'Ab Home par|*agli namaz ka waqt*')],[('p3',0,0)],[(0,)+A,(.5,)+A,(1.3,1.72,140,560),(9,1.72,140,560)],0),
 ('p4',[(0,'Ab yeh *tile* dabaiye'),(1.6,'*Paanchon waqt*|aur *Qibla*'),(3.3,'Aur roz ka|*tick*')],[('p4',0,-.65)],[(0,1.6,140,560),(1.05,1.6,140,560),(1.7,)+A,(3.0,)+A,(3.6,1.45,195,430)],.35),
 ('p5',[(0,'Sheher badalna ho?|*Change* dabaiye')],[('p5',0,-.8)],[(0,1.6,195,250),(1.6,1.6,195,250),(2.3,)+A],.35)])})
CUT={'a':1.35,'b':2.95,'c':3.95}
cut=lambda x:CUT[x] if isinstance(x,str) else x
for k,(g,bs) in R.items():R[k]=(g,[(a,[(cut(t),w) for t,w in ws],[(n,cut(t),s) for n,t,s in cl],cm,x) for a,ws,cl,cm,x in bs])
def vo(n):
    import soundfile as sf
    return sf.info(f'v/{n}.wav').duration
XF=.35;LEAD=.12;GAP=.16;TAIL=.75
END=lambda n:{'settings':'endslow','city':'endslow','tourA':'Aend','tourB':'Bend','tourC':'Bend','ramE':'Zend','jumE':'Zend','ramadan':'endslow','jumuah':'endslow'}.get(n,'end')
def plan(name):
    global GAP
    GAP=.1 if name in('ramE','jumE') else .34 if name in('settings','city','tourA','tourB','tourC','ramadan','jumuah') else .16;out=[];t=0
    for b in R[name][1]:
        d=vo(b[0])+LEAD+GAP+b[4];out.append((b,t,d));t+=d
    return out,t,t+vo(END(name))+TAIL+(1.2 if name=='tourC' else .5 if name in('ramE','jumE') else 0)
_sp=cv2.cvtColor(cv2.imread('splash.png'),cv2.COLOR_BGR2RGB).astype(np.float32);CR=np.array([255,242,213],np.float32)
def splash():
    s=.84;im=cv2.warpAffine(_sp,np.float32([[s,0,540*(1-s)],[0,s,-62]]),(W,H),flags=cv2.INTER_AREA,borderValue=CR.tolist())
    cy=734*s-62;yy,xx=np.mgrid[0:H,0:W].astype(np.float32);r=np.hypot(xx-540,yy-cy);glow=np.exp(-(r/520)**2)[...,None]*np.array([-3,-10,-26],np.float32)
    m=np.clip((400-r)/14,0,1)[...,None];base=CR+glow;fl=(im-base)*m;rest=base+(im-base)*(1-m)*np.clip((np.abs(im-CR).max(2)-6)/14,0,1)[...,None]
    d=lambda:Image.new('RGBA',(W,H));f1=ImageFont.truetype(MAN,54);f2=ImageFont.truetype(MAN,52);INK=(20,80,63)
    a=d();q=ImageDraw.Draw(a);w1,w2=q.textlength('Free',font=f1)+150,q.textlength('No Ads',font=f1)+150;x=(W-w1-w2-26)/2
    for t,w in(('Free',w1),('No Ads',w2)):
        q.rounded_rectangle((x,1352,x+w,1460),54,fill=(255,250,236,255),outline=(184,137,47,255),width=3);cx,cy2=x+52,1406;q.ellipse((cx-22,cy2-22,cx+22,cy2+22),fill=INK+(255,));q.line([(cx-10,cy2),(cx-3,cy2+8),(cx+11,cy2-9)],fill=(255,248,232,255),width=5,joint='curve');q.text((x+94,1370),t,font=f1,fill=INK+(255,));x+=w+26
    b=d();q=ImageDraw.Draw(b);w=q.textlength('Coming soon',font=f2);x0=(W-w)/2-74
    sh=d();ImageDraw.Draw(sh).rounded_rectangle((x0,1506,W-x0,1622),58,fill=(60,40,0,120));b=Image.alpha_composite(b,sh.filter(ImageFilter.GaussianBlur(16)));q=ImageDraw.Draw(b)
    q.rounded_rectangle((x0,1496,W-x0,1612),58,fill=INK+(255,));q.rounded_rectangle((x0+8,1504,W-x0-8,1604),50,outline=(233,200,119,255),width=2);q.text(((W-w)/2,1517),'Coming soon',font=f2,fill=(246,222,154,255))
    return rest,fl,cy,[np.asarray(z).astype(np.float32) for z in(a,b)]
SPL=None
def endf(u,T):
    global SPL
    if SPL is None:SPL=splash()
    rest,fl,cy,pills=SPL;e=1-(1-min(1,u/1.15))**3;M=cv2.getRotationMatrix2D((540,cy),(1-e)*32,.45+.55*e);f=rest+cv2.warpAffine(fl,M,(W,H),flags=cv2.INTER_LINEAR)*min(1,.25+e)
    for i,p in enumerate(pills):
        a=ease((u-.55-.35*i)/.4)
        if a>0:
            y=int((1-a)*36);q=np.roll(p,y,0) if y else p;al=q[1330:1700,:,3:]/255*a;f[1330:1700]=f[1330:1700]*(1-al)+q[1330:1700,:,:3]*al
    f=np.clip(f,0,255).astype(np.uint8);return f if T-u>.25 else cv2.convertScaleAbs(f,alpha=max(0,(T-u)/.25))
_ci=Clip.__init__
def _i(s,n):_ci(s,n);s.ev=[e[:4] for e in s.ev]
Clip.__init__=_i
class Reel:
    def __init__(s,name):
        s.a,s.b=R[name][0];s.pl,s.te,s.T=plan(name);s.bg=ground(s.a,s.b);s.cl={}
        s.caps=[[(t,text(w,104 if i==0 else 68,960,22 if i==0 else 18)) for t,w in b[1]] for i,(b,_,_) in enumerate(s.pl)]
        w=s.pl[0][0][1][0][1].split('|');s.s0=text('|'.join([w[0]+' '+w[1],w[2]] if len(w)==3 else w),64,960,18)
        s.seg=[(t0+c[1],c[0],c[2]) for b,t0,_ in s.pl for c in b[2]]
    def clip(s,n):
        if n not in s.cl:s.cl[n]=Clip(n)
        return s.cl[n]
    def ui(s,t):
        i=max(k for k,g in enumerate(s.seg) if g[0]<=t+1e-6);t0,n,sk=s.seg[i];u=s.clip(n).at(t-t0+sk)
        if i and t-t0<.18:
            p0,pn,ps=s.seg[i-1];a=ease((t-t0)/.18);u=cv2.addWeighted(u,a,s.clip(pn).at(t-p0+ps),1-a,0)
        return u
    def draw(s,t):
        if t>s.te+XF:return endf(t-s.te,s.T-s.te)
        tt=min(t,s.te-.001);k=max(i for i,p in enumerate(s.pl) if p[1]<=tt+1e-6);b,t0,d=s.pl[k];q=tt-t0;c=cam(b[3],q)
        if k and q<.5:
            pb,p0,pd=s.pl[k-1];pc=cam(pb[3],pd);e=ease(q/.5);c=tuple(x+(y-x)*e for x,y in zip(pc,c))
        f=phone(s.bg,s.ui(tt),c);z=min(1,max(0,(c[0]-1)/.12))
        if k==0:
            h0=b[3][1][0];m=1-ease((q-h0)/.7)
            if m>0:f=cv2.convertScaleAbs(f,alpha=1-.5*m)
            h=s.caps[0][0][1][0].shape[0];put(f,s.caps[0][0][1],760-h/2,m,(1-m)*-60)
            if m<1:f=clear(f,s.bg,(1-m)*z)
            put(f,s.s0,190,ease((q-h0-.35)/.3)*(1-ease((q-d+.12)/.12)))
        else:
            f=clear(f,s.bg,z);L=s.caps[k]
            for i,(at,cp) in enumerate(L):
                en=L[i+1][0] if i+1<len(L) else d
                if at<=q<en:put(f,cp,176,ease((q-at-.02)/.25)*(1-ease((q-en+.12)/.12)),(1-ease((q-at)/.28))*22)
        if t>s.te:a=ease((t-s.te)/XF);f=cv2.addWeighted(endf(t-s.te,99),a,f,1-a,0)
        return f
def stills(name):
    r=Reel(name);L=[]
    for i,(b,t0,d) in enumerate(r.pl):L+=[r.draw(t0+d*q) for q in((0,.95) if i==0 else (.3,.62,.92))]
    L+=[r.draw(r.te+.45),r.draw(r.te+2)];cv2.imwrite(f'/tmp/s_{name}.jpg',cv2.hconcat([cv2.resize(x,(126,224),interpolation=cv2.INTER_AREA) for x in L]+[np.zeros((224,126,3),np.uint8)]*max(0,40-len(L)))[...,::-1]);cv2.imwrite(f'/tmp/e_{name}.jpg',L[-1][...,::-1]);print(name,round(r.T,1),len(L),flush=True)
def video(name):
    r=Reel(name);ff=subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-','-c:v','libx264','-crf','18','-preset','veryfast','-pix_fmt','yuv420p',f'{name}.tmp.mp4'],stdin=subprocess.PIPE)
    for i in range(round(r.T*F)):ff.stdin.write(r.draw(i/F).tobytes())
    ff.stdin.close();assert ff.wait()==0;os.rename(f'{name}.tmp.mp4',f'{name}.v.mp4');print(name,'video',round(r.T,1),flush=True)
if __name__=='__main__':
    for n in sys.argv[2].split(','):(stills if sys.argv[1]=='s' else video)(n)
