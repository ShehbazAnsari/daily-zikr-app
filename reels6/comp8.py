import comp7,comp6 as c6,comp5 as c5
from comp7 import *
SC='/home/claude/daily-zikr-app/assets/';BaseReel=Tour.__bases__[0]
S_=lambda n:f'scenes/{n}.jpg'
Z=lambda y,z=1.55:(z,195,y)
def beat(k,caps,clips,cam,x=0):return (k,caps,clips,cam,x,G)
R.update({
'x1':(G,[beat('x1a',[(0,'Which *tasbeeh*|sound is|*yours?*')],[('t0',0,0)],[(0,)+F1(480),(1.7,)+F1(480),(2.3,)+A]),
 beat('x1b',[(0,'*1.* Sukoon'),(.95,'*2.* Olive wood'),(1.7,'*3.* Aqeeq'),(2.45,'*4.* Steel'),(3.2,'*5.* Crystal')],[('t3',0,.95)],[(0,1.2,195,540),(4,1.6,195,560)],3.4),
 beat('x1c',[(0,'*8 sounds.* All free.'),(2.3,'Comment|*your number*')],[('b1',0,0),('b7',.8,0),('b6',1.6,0),('b8',2.4,0)],[(0,1.45,195,430),(2.2,1.45,195,430),(2.9,)+A],.4)]),
'x2':(G,[beat('x2a',[(0,'Sofe par baithe|*Qibla* kidhar|hai?')],[('n1',0,0)],[(0,)+F1(300),(2.0,)+F1(300),(2.7,)+A]),
 beat('x2b',[(0,'*Compass* kholiye|aur ghoom jaiye')],[('n2',0,-.2)],[(0,)+A,(.9,)+A,(1.5,1.6,195,300)],.5),
 beat('x2c',[(0,'*Ghar, hotel, safar*'),(1.8,'har jagah|*kaam aaye*')],[('n2',0,1.2)],[(0,1.72,195,300),(1.6,1.72,195,300),(2.4,)+A],.3)]),
'x3':(G,[beat('x3a',[(0,'*Years* of|missed|*prayers?*'),(2.0,"Don't keep it|*in your head*")],[('n1',0,0)],[(0,)+F1(420),(1.9,)+F1(420),(2.6,)+A]),
 beat('x3b',[(0,'Add the time|*just once*')],[('n3',0,-.1)],[(0,)+A,(1.0,)+A,(1.7,1.45,195,420)],1.1),
 beat('x3c',[(0,'Make them up|*one by one*'),(1.9,'Zahra *keeps|the count*')],[('n3',0,2.2)],[(0,1.6,195,600),(1.8,1.6,195,600),(2.6,)+A],.3)]),
'x4':(G,[beat('x4a',[(0,'Those days|*of the month?*'),(2.0,'No app should make|you *feel guilty*')],[('n4',0,-9)],[(0,)+F1(420),(1.9,)+F1(420),(2.6,)+A]),
 beat('x4b',[(0,'Tap *Rest Days*')],[('n4',0,0)],[(0,1.5,195,540),(1.7,1.5,195,540),(2.4,)+A],1.1),
 beat('x4c',[(0,'Alerts go *quiet*'),(1.55,'Your *streak|stays safe*')],[('n5',0,0)],[(0,1.5,195,540),(.6,1.5,195,540),(1.3,1.6,195,400),(2.4,1.6,195,400),(3.0,)+A],.4)]),
'x5':(P,[beat('x5a',[(0,'Hospital bag me|sab kya *bhool*|jaate hain?')],[('m0',0,0)],[(0,)+F1(420),(2.0,)+F1(420),(2.7,)+A]),
 beat('x5b',[(0,'*17 cheezon* ki|tayyar list'),(2.4,'Rakhte jaiye|*tick karte jaiye*')],[('m3b',0,-.4)],[(0,)+A,(1.3,)+A,(2.0,1.55,195,480),(3.8,1.55,195,480),(4.4,)+A],.3),
 beat('x5c',[(0,'Saath me|*wiladat ki duayein*')],[('m3',0,0)],[(0,1.4,195,330),(1.2,1.4,195,330),(1.9,)+A],.7)]),
'x6':(G,[beat('x6a',[(0,'Too *shy* to ask|how to *pray?*'),(1.9,'Learn it *quietly*,|at home')],[('n1',0,0),('n2b',1.9,0)],[(0,)+F1(330),(1.8,)+F1(330),(2.4,)+A]),
 beat('x6b',[(0,'*Every position*'),(1.2,'What to say, and|*what it means*')],[('n2b',0,.7)],[(0,)+A,(.5,)+A,(1.2,1.5,195,560)],.4),
 beat('x6c',[(0,'For *men* and|for *women*')],[('n2b',0,1.9)],[(0,1.6,195,300),(1.4,1.6,195,300),(2.0,)+A],.7)]),
'x7':(P,[beat('x7a',[(0,'What would you|write to a *baby*|*you never met?*')],[('m0',0,0)],[(0,)+F1(420),(2.1,)+F1(420),(2.8,)+A]),
 beat('x7b',[(0,'*One line* today|another tomorrow')],[('m4c',0,-.1)],[(0,)+A,(.5,)+A,(1.1,1.55,195,320)],1.0),
 beat('x7c',[(0,'It stays *only|on your phone*'),(1.8,'One day, *read it|to them*')],[('m4c',0,2.7)],[(0,1.6,195,330),(1.7,1.6,195,330),(2.4,)+A],.5)]),
'x8':(G,[beat('x8a',[(0,"It's *Friday.*|Read *Al-Kahf*|yet?")],[('f1',0,0)],[(0,)+F1(480),(2.0,)+F1(480),(2.7,)+A]),
 beat('x8b',[(0,'On your *home screen*|every Friday'),(2.0,'Nothing to|*remember*')],[('f1',0,.5)],[(0,)+A,(.6,)+A,(1.3,1.72,140,484)],.2),
 beat('x8c',[(0,'One tap,|and *you begin*')],[('f2',0,0)],[(0,1.72,140,484),(.8,1.72,140,484),(1.4,)+A],1.6)]),
'x9':(V,[beat('x9a',[(0,'Allah ke *99 naam*|aapko *kitne*|yaad hain?')],[('d4',0,.5)],[(0,)+F1(420),(2.0,)+F1(420),(2.7,)+A]),
 beat('x9b',[(0,'Har naam, uske|*matlab* ke saath')],[('d4',0,-.3)],[(0,)+A,(1.0,)+A,(1.7,1.5,195,420)],.8),
 beat('x9c',[(0,'Roz sirf *teen*'),(1.6,'Qareeb *ek mahine*|me poore')],[('d4',0,1.6)],[(0,1.6,195,380),(1.5,1.6,195,380),(2.3,)+A],.5)]),
'x10':(V,[beat('x10a',[(0,'Is your *heart|heavy* tonight?')],[('d0',0,0)],[(0,)+F1(420),(1.8,)+F1(420),(2.4,)+A],.5),
 beat('x10b',[(0,'Choose what|*you feel*')],[('d1',0,-.8)],[(0,1.3,195,480),(1.6,1.3,195,480),(2.2,)+A],1.0),
 beat('x10c',[(0,'The dua and|its *meaning*'),(1.7,'And *where it|comes from*')],[('d1',0,1.4)],[(0,1.66,195,340),(1.6,1.66,195,340),(2.2,1.66,195,520),(3.4,1.66,195,520),(4.0,)+A],.7)]),
'x11':(G,[beat('x11a',[(0,'Which prayer|did you *miss*|*most?*')],[('n1',0,0)],[(0,)+F1(420),(2.0,)+F1(420),(2.7,)+A]),
 beat('x11b',[(0,'*Every Sunday*'),(1.3,'Your *whole week*|in one look')],[('h4',0,-.4)],[(0,1.6,230,330),(1.0,1.6,230,330),(1.7,)+A],.4),
 beat('x11c',[(0,'Your *best day*'),(1.5,'And what needs|*a little love*')],[('h4',0,2.6)],[(0,1.5,195,480),(1.6,1.5,195,600),(3.2,1.5,195,600),(3.9,)+A],.3)]),
'x12':(V,[beat('x12a',[(0,'Your *zakat:*|correct, or|*just a guess?*')],[('gz',0,0)],[(0,)+F1(330),(2.0,)+F1(330),(2.7,)+A]),
 beat('x12b',[(0,'*Cash, gold, silver*'),(2.2,'Zahra *works|it out*')],[('gz',0,.3)],[(0,)+A,(.9,)+A,(1.6,1.5,195,480)],.4),
 beat('x12c',[(0,'For your own case,|*ask a scholar* too')],[('gz',0,3)],[(0,1.5,195,360),(1.4,1.5,195,360),(2.1,)+A],.5)]),
'x13':(G,[beat('x13a',[(0,'*Nani ki zabaan*|me Islamic app?|*Ji haan!*')],[('l1',0,0),('l2',.8,0),('l3',1.6,0),('l4',2.4,0)],[(0,)+F1(480),(2.0,)+F1(480),(2.7,)+A]),
 beat('x13b',[(0,'*Hindi, Urdu,|Bangla, Tamil*'),(2.5,'aur *11* zabanein')],[('s1',0,0),('l2',2.4,0),('l5',3.0,0),('l6',3.6,0)],[(0,)+A,(.9,)+A,(1.5,1.45,195,430),(2.4,1.45,195,430),(3.0,)+A],.3),
 beat('x13c',[(0,'Likhai jitni|chahein, *utni badi*')],[('s2',0,0)],[(0,1.2,195,250),(.7,1.6,195,250)],1.1)]),
'x14':(B,[beat('x14a',[(0,'Every *bead*|opens a|*different world*')],[('t0',0,.2)],[(0,)+F1(440),(1.7,)+F1(440),(2.3,)+A]),
 beat('x14b',[(0,'*Amber*'),(.75,'*Feroza*'),(1.45,'*Jade*'),(2.15,'*Murano glass*')],[('b7',0,0),('b1',.75,0),('b3',1.45,0),('b6',2.15,0)],[(0,1.5,195,430),(9,1.7,195,430)],.4),
 beat('x14c',[(0,'By day,|the *morning sky*'),(2.1,'At night,|the *stars*')],[('b5',0,0),('b2',1.0,0),('b8',2.1,0),('b9',3.0,0)],[(0,)+A,(1.8,1.25,195,430),(2.1,1.25,195,430),(4,1.6,195,430)],.3),
 beat('x14d',[(0,'*12 beads.* All free.'),(1.9,'Which world|is *yours?*')],[('b4',0,0),('b1',.7,0),('b6',1.4,0),('t0',2.0,0)],[(0,1.5,195,430),(1.8,1.5,195,430),(2.4,)+A],.5)]),
'x15':(N,[beat('x15a',[(0,'Give me *3 minutes*|before you|*sleep*')],[('hm',0,0)],[(0,)+F1(300),(1.6,)+F1(300),(2.2,)+A]),
 beat('x15b',[(0,'*Surah Mulk*|is already waiting')],[('hm',0,0)],[(0,)+A,(.6,)+A,(1.3,1.72,140,480)],.3),
 beat('x15c',[(0,'Then the *duas|before sleep*')],[('d2b',0,0)],[(0,)+A,(1.2,)+A,(2.0,1.4,195,480)],.4),
 beat('x15d',[(0,'Now phone down.|*Sleep in peace*')],[('b8',0,0)],[(0,1.5,195,430),(1.2,1.5,195,430),(2.0,)+A],.6)]),
'x16':(G,[beat('x16a',[(0,'*Ammi* ko|*chashma* nahi|mil raha?')],[('s2',0,-9)],[(0,)+F1(250),(2.0,)+F1(250),(2.6,)+A]),
 beat('x16b',[(0,'Bas ek tap,|aur *dua badi*')],[('s2',0,.2)],[(0,1.2,195,250),(.6,1.6,195,250)],1.4),
 beat('x16c',[(0,'Aaj *Ammi ko*|zaroor *dikhaiye*')],[('d1',0,1.0)],[(0,1.6,195,340),(1.4,1.6,195,340),(2.1,)+A],.6)]),
'x17':(B,[beat('x17a',[(0,'*33, 33, 34.*|Ever *lost*|*count?*')],[('t4',0,-9)],[(0,)+F1(440),(3.0,)+F1(440),(3.6,)+A]),
 beat('x17b',[(0,'Zahra counts it,|*bead by bead*')],[('t4',0,0)],[(0,)+A,(.5,)+A,(1.2,1.45,195,440)],.8),
 beat('x17c',[(0,'*Hear* every bead'),(1.5,'Even with your|*eyes closed*')],[('b9',0,0),('b7',1.5,0),('b3',2.6,0)],[(0,1.6,195,430),(1.4,1.6,195,430),(2.4,)+A],.6)]),
'x18':(G,[beat('x18a',[(0,'The *Islamic app*|we always|*wanted*')],[('hy',0,0),('hm',1.4,0)],[(0,)+F1(300),(1.9,)+F1(300),(2.6,)+A]),
 beat('x18b',[(0,'*Quran*'),(.75,'*Prayer times*'),(1.75,'*Tasbeeh & Duas*'),(2.9,'One *calm place*')],[('q2',0,0),('n1',.7,.9),('t0',1.7,.2),('d1',2.3,1.2),('hy',2.9,0)],[(0,1.4,195,330),(.7,1.4,195,330),(1.3,)+A],.2),
 beat('x18c',[(0,'*No Ads.*|No sign-up.')],[('hm',0,0)],[(0,1.6,195,300),(1.0,1.6,195,300),(1.6,)+A],.5),
 beat('x18d',[(0,'What should|*we add?*'),(1.2,'Tell us in|the *comments*')],[('e1',0,0),('m0',1.2,0)],[(0,)+A,(1.0,)+A,(2.4,1.3,195,400)],.5)])})
# scene behind every reel (one, or one per part, cycled)
SCN={'home':['green_day','gold_night'],'quran':['wood_day','wood_night'],'tasbeeh':['violet_night','rose_night','blue_night'],'duas':['dua_night'],'mothers':['rose_day','rose_night'],'namaz':['blue_night','violet_night'],'settings':['green_night','gold_night'],'city':['white_night','blue_night'],
'tourA':['gold_night','green_night','warm_night','blue_night'],'tourC':['gold_night','green_night','wood_night','violet_night','dua_night','blue_night','rose_night','white_night'],'ramE':['warm_night','violet_night','red_night'],'jumE':['green_night','wood_night','white_night'],
'x1':['violet_night','rose_night'],'x2':['warm_night'],'x3':['blue_night'],'x4':['violet_night','rose_night'],'x5':['rose_day'],'x6':['wood_night'],'x7':['rose_night'],'x8':['warm_night','green_night'],'x9':['gold_night'],'x10':['dua_night'],'x11':['green_night'],'x12':['red_night'],'x13':['green_day'],'x14':['rose_night','violet_night','gold_night','blue_night'],'x15':['white_night'],'x16':['wood_day'],'x17':['red_night'],'x18':['gold_night','violet_night','green_night']}
HIN=('home','quran','tasbeeh','duas','mothers','namaz','settings','city','x2','x5','x9','x13','x16')
_E=c6.END;c6.END=lambda n:('endslow' if n in HIN else 'Zend') if n[0]=='x' and n[1:].isdigit() else _E(n);END=c6.END
# a plain dark Android phone: no brand, a thin metal edge and a small camera hole
_n=Image.new('RGB',(c5.fw,c5.fh),(112,118,126));_q=ImageDraw.Draw(_n);_q.rounded_rectangle((5,5,c5.fw-6,c5.fh-6),109,fill=(34,36,40));_q.rounded_rectangle((11,11,c5.fw-12,c5.fh-12),104,fill=(6,6,8));c5.BEZ=np.asarray(_n).copy()
BW,BH=1210,2150
FN='/home/claude/daily-zikr-app/node_modules/@expo-google-fonts/cormorant-garamond/700Bold/CormorantGaramond_700Bold.ttf'
# the words in the app's own title letters, with the little gold line and diamond under them
def text(txt,size,maxw,gap,box=760):
    size=int(size*1.24);gap=0;im=Image.new('RGBA',(W,box));sh=Image.new('RGBA',(W,box));d=ImageDraw.Draw(im);ds=ImageDraw.Draw(sh);y=30
    for line in txt.split('|'):
        parts=line.split('*');sz=size
        while True:
            f=ImageFont.truetype(FN,sz,layout_engine=ImageFont.Layout.RAQM);ft=['lnum'];tw=sum(d.textlength(p,font=f,features=ft) for p in parts)
            if tw<maxw:break
            sz-=2
        x=(W-tw)/2
        for i,p in enumerate(parts):
            c=((246,213,136) if i%2 else CREAM)+(255,);ds.text((x,y+4),p,font=f,features=ft,fill=(0,0,0,200),stroke_width=6,stroke_fill=(0,0,0,130));d.text((x,y),p,font=f,features=ft,fill=c,stroke_width=1,stroke_fill=c);x+=d.textlength(p,font=f,features=ft)
        y+=int(size*1.0)+gap
    if size<100:
        y+=26;cx=W//2
        for q in range(120):
            a=int(230*(1-q/120));d.line([(cx+26+q,y),(cx+27+q,y)],fill=(233,200,119,a),width=3);d.line([(cx-26-q,y),(cx-27-q,y)],fill=(233,200,119,a),width=3)
        d.polygon([(cx,y-9),(cx+9,y),(cx,y+9),(cx-9,y)],fill=(233,200,119,255));y+=8
    a=np.asarray(Image.alpha_composite(sh.filter(ImageFilter.GaussianBlur(10)),im)).astype(np.float32);h=int(y+30);a=a[:h];return a[...,:3],a[...,3:]/255
c6.text=text;comp7.text=text
def brand():
    im=Image.new('RGBA',(W,130));d=ImageDraw.Draw(im);f=ImageFont.truetype(ALX,66);w=d.textlength('Zahra',font=f);d.text(((W-w)/2,22),'Zahra',font=f,fill=(239,207,135,255));y=68
    for sg in(-1,1):
        x=W/2+sg*(w/2+34);d.polygon([(x,y-8),(x+8,y),(x,y+8),(x-8,y)],fill=(233,200,119,255))
        for q in range(110):d.line([(x+sg*(20+q),y),(x+sg*(21+q),y)],fill=(233,200,119,int(220*(1-q/110))),width=2)
    a=np.asarray(im).astype(np.float32);return a[...,:3],a[...,3:]/255
BR=brand()
TON=dict(green=((20,80,63),(9,38,30)),maroon=((104,24,36),(42,8,16)),navy=((32,48,112),(10,16,46)),violet=((74,42,108),(26,13,46)),purple=((80,54,136),(24,14,50)),rose=((130,62,84),(52,18,34)),teal=((18,66,78),(9,24,46)))
def tone(c):
    if c in('f2',):return 'maroon'
    if c in('f3','f6','f7','ay'):return 'violet'
    if c in('f4',):return 'navy'
    if c in('ga',):return 'teal'
    return dict(h='green',f='green',s='green',l='green',q='maroon',t='navy',b='navy',d='violet',z='violet',g='violet',m='rose',n='purple',p='purple',e='teal',r='teal').get(c[0],'green')
_fl=cv2.resize(cv2.imread(SC+'ui/flowers.webp',cv2.IMREAD_UNCHANGED),None,fx=1,fy=1)[...,3] if cv2.imread(SC+'ui/flowers.webp',cv2.IMREAD_UNCHANGED).shape[2]==4 else cv2.imread(SC+'ui/flowers.webp',0)
_SC={}
def scene(n,ton):
    if (n,ton) in _SC:return _SC[n,ton]
    im=cv2.cvtColor(cv2.imread(SC+S_(n)),cv2.COLOR_BGR2RGB);im=cv2.GaussianBlur(cv2.resize(im,(BW,BH),interpolation=cv2.INTER_CUBIC),(0,0),1.2).astype(np.float32)
    A_,B_=[np.array(c,np.float32) for c in TON[ton]];day=n.endswith('day');L=(im@np.array([.3,.59,.11],np.float32))[...,None]/255;L=L*(.62 if day else 1.05)
    hi=np.clip(A_*1.55+70,0,255);col=np.where(L<.5,B_*.55+(A_*1.15-B_*.55)*L*2,A_*1.15+(hi-A_*1.15)*(L*2-1));im=im*(.8 if not day else .6)*.34+col*.66
    y=np.linspace(0,1,BH)[:,None,None].astype(np.float32);v=np.interp(y,[0,.2,.42,.75,1],[.88,.74,.22,.16,.72]).astype(np.float32);t=A_*(1-y)+B_*y;im=im*(1-v)+t*v
    k=760;f=cv2.resize(_fl,(k,int(k*_fl.shape[0]/_fl.shape[1])),interpolation=cv2.INTER_AREA);f=np.tile(f,(BH//f.shape[0]+1,BW//k+1))[:BH,:BW,None].astype(np.float32)/255*.11;im=im*(1-f)+np.array([233,200,119],np.float32)*f
    _SC[n,ton]=np.clip(im+np.random.default_rng(3).normal(0,1,im.shape),0,255).astype(np.uint8);return _SC[n,ton]
class Reel8(BaseReel):
    def __init__(s,name):
        super().__init__(name);s.name=name;comp7.LIVE[0]=True;s.sc=[scene(SCN[name][i%len(SCN[name])],tone(p[0][2][0][0])) for i,p in enumerate(s.pl)]
        if len(s.caps[0])>1:s.s0=s.caps[0][1][1];s.caps[0][1]=(s.caps[0][1][0],None)
        if name[0]=='x' and len(s.pl[0][0][1])>1:s.s0=text(s.pl[0][0][1][1][1],68,960,18)
    def back(s,k,t):
        z=.92+.035*math.sin(t*.42+k)+.02*k%.04;x=(BW*z-W)/2+14*math.sin(t*.31+k);y=(BH*z-H)*(.5+.4*math.sin(t*.23+k))
        x=min(max(x,0),max(0,BW*z-W));y=min(max(y,0),max(0,BH*z-H))
        return cv2.warpAffine(s.sc[k%len(s.sc)],np.float32([[z,0,-x],[0,z,-y]]),(W,H),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    def ui(s,t):
        u=super().ui(t);n=[g for g in s.seg if g[0]<=t+1e-6][-1][1];x=58 if n[0] in 'tb' else UW//2;u=u.copy() if not u.flags.writeable else u
        cv2.circle(u,(x,36 if n[0] in 'tb' else 34),17,(5,5,7),-1,cv2.LINE_AA);cv2.circle(u,(x-3,33 if n[0] in 'tb' else 31),6,(34,44,66),-1,cv2.LINE_AA);return u
    def draw(s,t):
        if t>s.te+XF:return endf(t-s.te,s.T-s.te)
        tt=min(t,s.te-.001);k=max(i for i,p in enumerate(s.pl) if p[1]<=tt+1e-6);q=tt-s.pl[k][1];s.bg=s.back(k,t)
        if k and q<.4:a=ease(q/.4);s.bg=cv2.addWeighted(s.bg,a,s.back(k-1,t),1-a,0)
        PUNCH[0]=1+(.085*(1-ease(q/.42)) if k and q<.42 else 0)
        if k==0:
            b,t0,d=s.pl[0];h0=max(1.5,b[3][1][0]);m=1-ease((q-h0)/.7);e=ease(q/.7);z=(1.16-.16*e)*(1+.02*q);hc=(z,195,254-70*(1-e));c=tuple(x+(y-x)*(1-m) for x,y in zip(hc,_c8(b[3],q)))
            f=phone(s.bg,s.ui(tt),c);z0=min(1,max(0,(c[0]-1.06)/.12))*(1-m);f=clear(f,s.bg,z0);h=s.caps[0][0][1][0].shape[0]
            put(f,s.caps[0][0][1],440-h/2,m,(1-m)*-70);put(f,s.s0,176,ease((q-h0-.35)/.3)*(1-ease((q-d+.12)/.12)))
        else:f=super().draw(t)
        PUNCH[0]=1
        if t<=s.te:put(f,BR,64,1 if t<s.te else 0)
        if s.name=='tourC' and t<s.te:
            T=[s.pl[i][1] if i<len(s.pl) else s.te for i in PARTS];x0,x1,g=64,1016,12;w=(x1-x0-6*g)/7
            for i in range(7):
                a=x0+i*(w+g);p=min(1,max(0,(t-T[i])/(T[i+1]-T[i])));cv2.line(f,(int(a),52),(int(a+w),52),(180,174,158),7,cv2.LINE_AA)
                if p>0:cv2.line(f,(int(a),52),(int(a+w*p),52),(246,214,138),7,cv2.LINE_AA)
        return f
PUNCH=[1];_c8=c6.cam
c6.cam=lambda k,t:(lambda c:(c[0]*PUNCH[0],c[1],c[2]))(_c8(k,t))
c6.Reel=Reel8
if __name__=='__main__':
    for n in sys.argv[2].split(','):(c6.stills if sys.argv[1]=='s' else c6.video)(n)
