import sys,os,json;sys.path.insert(0,'/home/claude/qa')
from lib import *
PORT=int(sys.argv[1]);only=sys.argv[2].split(',')
FPS=30;B='/home/claude/i9'
M='2026-12-28T08:10:00+05:30';N='2026-12-28T21:10:00+05:30';J='2027-01-01T14:10:00+05:30'
PRE='''for(let d=1;d<28;d++)s.prayLog['2026-12-'+String(d).padStart(2,'0')]=[31,31,30,31,29,31,31][d%7];
const h=3600e3,n0=s.lastReadAt;s.quran.history=[{from:108,to:114,at:n0},{from:98,to:107,at:n0-25*h},{from:440,to:446,at:n0-49*h},{from:581,to:586,at:n0-71*h},{from:292,to:297,at:n0-96*h}];'''.replace('\n','')
LANG={'l1':'hi','l2':'ur','l3':'bn','l4':'ar','l5':'tr','l6':'fr','l7':'id'}
NOPLACE={'p0','p2'}
class Rec:
    def __init__(s,pw,name,when=M,mode='day',setup=None,extra=''):
        s.name=name;s.a=App(pw,B,PORT,LANG.get(name,'en'),mode,390,844,when=when,place=name not in NOPLACE,scale=2.4,patch="const k='dailyzikr:state:v1',s=JSON.parse(localStorage[k]);s.tapHint=1;s.placeAsked=true;s.prayLog={'2026-12-20':31,'2026-12-21':31,'2026-12-22':30,'2026-12-23':31,'2026-12-24':31,'2026-12-25':31,'2026-12-26':29,'2026-12-27':31};"+PRE+extra+"localStorage[k]=JSON.stringify(s)");s.p=s.a.p;s.n=0;s.d=f'ui/{name}';os.makedirs(s.d,exist_ok=True);s.ev=[]
        if setup:setup(s.a)
        s.p.wait_for_timeout(500 if not getattr(s.a,'fast',0) else 1);s.p.clock.pause_at((s.a.ev('()=>Date.now()')+50)/1000);s.p.clock.run_for(600 if not getattr(s.a,'fast',0) else 1)
    def go(s,sec,each=None):
        N=round(sec*FPS)
        for i in range(N):
            if each:each(i,N)
            s.p.clock.run_for(33 if s.n%3 else 34);s.p.screenshot(path=f'{s.d}/{s.n:04d}.jpg',type='jpeg',quality=93,scale='device');s.n+=1
    def tap(s,rx,last=False):
        r=s.a.ev("([rx,last])=>{const l=[...document.querySelectorAll(__sel+',[aria-label]')].filter(e=>__vis(e)&&__onscreen(e)&&new RegExp(rx).test(__name(e)));const e=last?l.at(-1):l[0];if(!e)return null;const b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]}",[rx,last])
        assert r,(rx,[x[1][:50] for x in s.a.ev('()=>__list()')]);s.ev.append(['tap',s.n,*r,rx]);s.p.touchscreen.tap(*r)
    def scroll(s,dy,sec):
        def e(i,n):
            k=lambda t:t*t*(3-2*t);d=dy*(k((i+1)/n)-k(i/n));s.a.ev("d=>{const l=[...document.querySelectorAll('div')].filter(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&__vis(e)&&__onscreen(e)).filter(e=>document.elementsFromPoint(195,420).includes(e)).sort((a,b)=>b.clientHeight-a.clientHeight)[0];if(!l)return;window.__acc=(window.__acc||0)+d;const q=Math.trunc(window.__acc);window.__acc-=q;l.scrollTop+=q}",d)
        s.go(sec,e)
    def end(s):json.dump(dict(n=s.n,ev=s.ev),open(s.d+'/ev.json','w'));print(s.name,s.n,s.a.err[:2],flush=True);s.a.close()

def T(i,*cl):
    def f(a):
        a.tab(i,1300)
        for c in cl:
            if callable(c):c(a);continue
            r=a.click(c,1500)
            if not r:print('MISSING',c,[x[1][:40] for x in a.ev('()=>__list()')])
    return f
def bead(n):return T(2,'^Beads & Scenes','^%s$'%n,'^Close$')
def taps(r,k,gap):
    for _ in range(k):r.tap('^Count\\.');r.go(gap)
still=lambda sec:lambda r:r.go(sec)
def h3(r):r.go(.55);r.tap('^Continue reading');r.go(2.7)
def h4(r):r.go(.5);r.tap('streak');r.go(1.0);r.scroll(230,1.0);r.go(1.2)
def h5(r):r.go(.35);r.tap('^Settings');r.go(1.1);r.scroll(760,1.1);r.go(.5)
def q1(r):r.go(.3);r.scroll(560,1.1);r.go(3.2)
def q3(r):r.go(.35);r.tap('^Goal');r.go(.95);r.tap('^Pages$');r.go(1.5)
def q4(r):r.go(.35);r.tap('^Para 2: Add');r.go(.7)
def q4b(r):r.go(.15);r.tap('^Favourites$');r.go(.6);r.scroll(200,.9);r.go(.3)
def t0(r):r.go(.25);taps(r,8,.5)
def tt(r):r.go(.1);taps(r,2,.55)
def t3(r):
    r.go(.3);r.tap('^Sound and vib');r.go(.8)
    for x in('Sukoon','Zaytoon','Aqeeq','Steel','Billor'):r.tap('^Sound: '+x);r.go(.75)
    r.go(.4)
def t4(r):r.go(.2);r.tap('^Tasbeeh-e-Fatima');r.go(.45);taps(r,2,.5)
def t4b(r):r.go(.15);r.tap('^Zikr counter');r.go(1.9)
def d0(r):r.go(.6);r.scroll(260,2.8);r.go(.3)
def d1(r):r.go(.25);r.tap('^Anxiety');r.go(4.2)
def d2(r):r.go(.1);r.tap('^Morning adhkar');r.go(1.4)
def d2b(r):r.go(.1);r.tap('^Before sleep');r.go(1.5)
def d3(r):r.go(.1);r.tap('^Sunnah');r.go(1.0);r.tap('^Eating');r.go(1.0);r.scroll(200,.7);r.go(.3)
def d4(r):r.go(.1);r.tap('^99 Names');r.go(.7);r.scroll(300,.8);r.go(.2)
def d4b(r):r.go(.1);r.tap('^Duas for kids');r.go(1.7)
def d5(r):r.go(.45);r.tap('^Ramadan');r.go(3.0)
def m1(r):r.go(.35);r.tap('^Week 23');r.go(.8);r.tap('^\\+ day');r.go(.35);r.tap('^\\+ day');r.go(.35);r.tap('^Save');r.go(1.0)
def m2(r):r.go(.35);r.tap('^Surah Luqman: Mark');r.go(1.4)
def m2b(r):r.go(.15);r.tap('See all nine');r.go(2.2)
def m3(r):r.go(.15);r.tap('^Labour duas');r.go(1.7)
def m3b(r):r.go(.15);r.tap('^Hospital bag');r.go(.8);r.tap('Hospital file');r.go(.35);r.tap('ID and ins');r.go(1.0)
def m4(r):r.go(.1);r.tap('^Baby names');r.go(.6);r.scroll(170,.8)
def m4b(r):r.go(.1);r.tap('^Letters to baby');r.go(.5);r.a.ev("()=>{const e=[...document.querySelectorAll('textarea')].find(__vis);e&&e.focus()}");
def m4c(r):
    m4b(r);x="Dear little one, today I made dua for you."
    for i in range(0,len(x),2):r.p.keyboard.type(x[i:i+2]);r.go(.05)
    r.go(.7)
def m5(r):r.go(.1);r.tap('^After the birth');r.go(.6);r.scroll(300,.8);r.go(1.2)
def n0(r):r.go(1.5);r.tap('^Namaz');r.go(2.4)
def n1(r):r.go(.3);r.scroll(330,1.0);r.go(.6);r.tap('^Dhuhr prayed');r.go(2.0)
def n2(r):r.go(.1);r.tap('^Open compass|^Qibla');r.go(1.5)
def n2b(r):r.go(.1);r.tap('^How to pray');r.go(.6);r.scroll(260,.8);r.go(.4)
def n3(r):r.go(.3);r.tap('^Qaza');r.go(.8);r.tap('^Add missed');r.go(1.8)
def n4(r):r.go(.55);r.tap('^Rest Days');r.go(2.0)
def n5(r):r.go(.45);r.tap('^Start Rest');r.go(3.0)
sc=lambda y:lambda a:(a.ev("y=>{const l=[...document.querySelectorAll('div')].filter(e=>e.scrollHeight>e.clientHeight+20&&/auto|scroll/.test(getComputedStyle(e).overflowY)&&__vis(e)&&__onscreen(e)).filter(e=>document.elementsFromPoint(195,420).includes(e)).sort((a,b)=>b.clientHeight-a.clientHeight)[0];l.scrollTop=y}",y),a.w8(500))
W='2026-12-28T18:40:00+05:30';Z='2026-12-28T13:05:00+05:30';AU="s.theme='auto';"
FR="s.streak.lastDate='2027-01-01';s.tasbeehDays['2027-01-01']={n:100,r:1};"
PR="s.prayed.done=[true,false,false,false,false];"
def day(x):return (tt,M,'day',bead(x))
def nig(x):return (tt,N,'night',bead(x))
NZ=T(0,'^Namaz')
S={'hy':(still(2.4),M,'day',None,AU),'hw':(still(2.4),W,'night',None,AU),'hm':(still(2.4),N,'night',None,AU),'hk':(still(2.4),J,'day',None,AU+FR),
'h3':(h3,),'h4':(h4,),'h5':(h5,),
'q0':(still(4),M,'day',T(1)),'q1':(q1,M,'day',T(1)),'q2':(still(3.4),M,'day',T(0,'^Continue reading')),'q3':(q3,M,'day',T(1)),'q4':(q4,M,'day',T(1,sc(900))),'q4b':(q4b,M,'day',T(1)),
't0':(t0,M,'day',T(2)),'t3':(t3,M,'day',T(2)),'t4':(t4,M,'day',T(2)),'t4b':(t4b,M,'day',T(2)),
'b1':day('Feroza'),'b2':day('Ruby'),'b3':day('Jade'),'b4':day('Topaz'),'b5':day('Olive wood'),'b6':day('Murano glass'),'b7':nig('Amber'),'b8':nig('Diamond'),'b9':nig('Aqeeq'),
'd0':(d0,N,'night',T(3)),'d1':(d1,M,'day',T(3)),'d2':(d2,M,'day',T(3)),'d2b':(d2b,N,'night',T(3)),'d3':(d3,M,'day',T(3)),'d4':(d4,M,'day',T(3)),'d4b':(d4b,M,'day',T(3)),'d5':(d5,M,'day',T(3,sc(700))),
'm0':(still(4),M,'day',T(4)),'m1':(m1,M,'day',T(4)),'m2':(m2,M,'day',T(4,sc(170))),'m2b':(m2b,M,'day',T(4,sc(60))),'m3':(m3,M,'day',T(4,'^Duas & Tools')),'m3b':(m3b,M,'day',T(4,'^Duas & Tools',sc(200))),'m4':(m4,M,'day',T(4,'^Duas & Tools')),'m4c':(m4c,M,'day',T(4,'^Duas & Tools')),'m5':(m5,M,'day',T(4,'^Duas & Tools',sc(200))),
'n0':(n0,Z,'day',None,PR),'n1':(n1,Z,'day',NZ,PR),'n2':(n2,Z,'day',NZ,PR),'n2b':(n2b,Z,'day',NZ,PR),'n3':(n3,Z,'day',NZ,PR),'n4':(n4,Z,'day',NZ,PR),'n5':(n5,Z,'day',T(0,'^Namaz','^Rest Days'),PR)}

def fast(a):a.p.reload(wait_until='commit');a.p.wait_for_selector('[role=tab]',state='attached');a.fast=1
def s1(r):r.go(.35);r.tap('^Settings');r.go(1.0);r.tap('^हिन्दी');r.go(1.5)
NB="()=>{const f=()=>{for(const e of document.querySelectorAll('[role=button],button,[role=link],a')){const n=__name(e);if(/^Notifications are off|^Write to us|@|^Privacy policy/.test(n))e.style.display='none'}};f();new MutationObserver(f).observe(document.body,{childList:true,subtree:true})}"
def st(y):return lambda a:(a.click('^Settings',1500),a.ev(NB),sc(y)(a))
def s2(r):r.go(.9);r.tap('^Large text');r.go(.75);r.tap('^Extra large');r.go(1.3)
def s3(r):r.go(.3);r.tap('^Night$');r.go(.85);r.tap('^Auto by time');r.go(1.4)
def s4(r):r.go(.4);r.scroll(330,.9);r.go(.4)
def s4b(r):r.go(.35);r.tap('^Fajr notif');r.go(.5);r.tap('^Fajr notif');r.go(1.2)
def s5(r):r.go(.5);r.tap('^Plus 1 day');r.go(.7);r.tap('^No change');r.go(1.2)
def s6(r):r.go(4)
def p0(r):r.go(9)
def p2(r):
    r.go(1.5);r.tap('^Pick my city');r.go(.8);r.a.ev("()=>document.querySelector('input').focus()")
    for c in 'Luck':r.p.keyboard.type(c);r.go(.12)
    r.go(.4);r.tap('^Lucknow');r.go(2.2)
def p4(r):r.go(.4);r.tap('^Namaz');r.go(1.3);r.scroll(330,.9);r.go(.4);r.tap('^Dhuhr prayed');r.go(1.3)
def p5(r):r.go(1.0);r.tap('^Location|^Change');r.go(2.2)
def p6(r):r.go(.2);r.tap('^Settings$',True);r.go(.9);r.scroll(330,.6);r.go(.3);r.tap('^Shafi');r.go(.8);r.tap('^Hanafi');r.go(1.0)
PA="s.placeAsked=false;"+PR
S.update({**{f'l{i}':(still(1.6),M,'day') for i in range(1,8)},'s1':(s1,),'s2':(s2,M,'day',st(870)),'s3':(s3,M,'day',st(560)),'s4':(s4,M,'day',st(1060)),'s4b':(s4b,M,'day',st(1880)),'s5':(s5,M,'day',st(2010)),'s6':(s6,M,'day',st(2270)),
'p0':(p0,Z,'day',fast,PA),'p2':(p2,Z,'day',lambda a:a.w8(2500),PA),'p3':(still(3.5),Z,'day',None,PR),'p4':(p4,Z,'day',None,PR+"s.prayer.lat=26.8467;s.prayer.lon=80.9462;s.prayer.place='Lucknow';"),'p5':(p5,Z,'day',NZ,PR+"s.prayer.lat=26.8467;s.prayer.lon=80.9462;s.prayer.place='Lucknow';"),'p6':(p6,Z,'day',NZ,PR+"s.prayer.lat=26.8467;s.prayer.lon=80.9462;s.prayer.place='Lucknow';")})
S['p3']=(still(3.5),Z,'day',None,PR+"s.prayer.lat=26.8467;s.prayer.lon=80.9462;s.prayer.place='Lucknow';")

RM='2027-02-14T17:50:00+05:30'
def r2(r):r.go(.7);r.scroll(260,1.2);r.go(1.2)
S.update({'r1':(still(3),RM,'day'),'r2':(r2,RM,'day',T(3,'^Ramadan'))})
def ay(r):r.go(.35);r.tap('^Ayah of the day');r.go(2.2)
def gd(r):r.go(.35);r.tap('^Good Deeds');r.go(.9);r.tap('^Send|^Give|^Salawat',False) if 0 else None;r.go(1.3)
def s7(r):r.go(4.2)
S.update({'ay':(ay,M,'day',T(3),"s.prayer.lat=51.5;s.prayer.lon=-0.12;s.prayer.country='GB';s.prayer.place='London';"),'gd':(gd,M,'day',T(3)),'s7':(s7,M,'day',st(1120))})
D0="s.fasts={1448:Array(30).fill('').map((x,i)=>i<NF?'f':'')};s.taraweeh={1448:Array(30).fill(0).map((x,i)=>i<NT?1:0)};s.khatam={1448:Array(30).fill(0).map((x,i)=>i<NP?i+1:0)};for(let d=8;d<29;d++)s.prayLog['2027-02-'+String(d).padStart(2,'0')]=d<DD?31:0;s.theme='auto';s.streak.lastDate='LD';s.qaza={owed:3,done:1};s.prayed={date:'TD',done:[true,true,true,false,false]};s.tasbeehDays['LD']={n:100,r:1};"
def rd(f,t,p,ld,td,dd=14):return D0.replace('NF',str(f)).replace('NT',str(t)).replace('NP',str(p)).replace('LD',ld).replace('TD',td).replace('DD',str(dd))
IF='2027-02-14T17:50:00+05:30';SE='2027-02-14T04:35:00+05:30';QD='2027-03-05T21:30:00+05:30';ED='2027-03-10T09:00:00+05:30';EN='2027-03-10T21:00:00+05:30'
XI=rd(5,5,5,'2027-02-13','2027-02-14');XQ=rd(25,24,25,'2027-03-04','2027-03-05',29);XE=rd(30,30,30,'2027-03-09','2027-03-10',29)
OR='Open Ramadan'
def e3(r):r.go(.45);r.tap("^I'm fasting");r.go(2.2)
def e4(r):r.go(.3);r.ev.append(['tap',r.n,110,268,OR]);r.p.touchscreen.tap(110,268);r.go(.8);r.tap('^Roza');r.go(.6);r.tap('^Taraweeh');r.go(2.2)
def e5(r):r.go(.2);r.tap('^30 days');r.go(.5);r.scroll(330,1.0);r.go(2.0)
def e6(r):r.go(.3);r.tap('^Quran in Ramadan');r.go(1.1);r.tap('^Read Para 6');r.go(3.0)
def e7(r):r.go(.25);r.tap('^Dua at iftar');r.go(3.0)
def e7b(r):r.go(.25);r.tap('^Dua for Lay');r.go(3.0)
def e8(r):r.go(.4);r.tap('^Made up .1$',True);r.go(2.0)
FX="s.theme='auto';s.streak.lastDate='2027-01-01';s.tasbeehDays['2027-01-01']={n:100,r:1};"
def f2(r):r.go(.45);r.tap('^Surah Al-Kahf');r.go(4.2)
def f3(r):r.go(.5);r.tap('^Jumu.ah Mub');r.go(1.3);r.scroll(1150,1.6);r.go(1.8)
def f4(r):r.go(.45);r.tap('^Open Tasbeeh');r.go(1.0);taps(r,5,.5)
FM='2027-01-01T09:10:00+05:30'
S.update({'e1':(still(5),IF,'day',None,XI),'e2':(still(3.5),SE,'night',None,XI),'e3':(e3,IF,'day',None,XI),'e4':(e4,IF,'day',None,XI),'e5':(e5,IF,'day',T(0,OR),XI),'e6':(e6,IF,'day',None,XI),'e7':(e7,IF,'day',None,XI),'e7b':(e7b,QD,'night',None,XQ),'e8':(e8,IF,'day',T(0,OR,'^Qaza'),XI),'e9':(still(4),ED,'day',None,XE),'e9b':(still(4),EN,'night',None,XE),'ea':(still(4),M,'day',st(1390)),
'f1':(still(4),J,'day',None,FX),'f2':(f2,J,'day',None,FX),'f3':(f3,J,'day',None,FX),'f4':(f4,J,'day',T(0,'^Jumu.ah Mub',sc(520)),FX),'f5':(still(4),FM,'day',None,FX),'f6':(still(6),M,'day',st(1290)),'f7':(still(4),J,'day',T(0,'^Jumu.ah Mub',sc(900)),FX)})
PD='2027-01-30T10:00:00+05:30'
def ga(r):r.go(.8);r.tap('^Ramadan in');r.go(1.2);r.scroll(200,1.2);r.go(.6)
def gb(r):r.go(.3);r.tap('^Share your Ram');r.go(3.6)
def gc(r):r.go(.3);r.scroll(340,1.6);r.go(1.2);r.scroll(-340,1.2);r.go(.6)
def gz(r):r.go(.2);r.scroll(420,2.2);r.go(1.2)
S.update({'ga':(ga,PD,'day',None,rd(0,0,0,'2027-01-29','2027-01-30')),'gb':(gb,ED,'day',T(0,'Eid Mubarak','^30 days'),XE),'gz':(gz,IF,'day',T(3,'^Zakat'),XI),'gc':(gc,J,'day',T(3),FX)})
if __name__=='__main__':
  with sync_playwright() as pw:
    for k in [k for k in S if k[0] in only or k in only]:
        try:
            f,*a=S[k];r=Rec(pw,k,*a);f(r);r.end()
        except Exception as e:
            print('FAIL',k,str(e)[:500],flush=True)
            try:r.a.close()
            except Exception:pass
