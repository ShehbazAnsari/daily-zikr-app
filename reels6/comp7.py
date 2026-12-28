import comp6 as c6;from comp6 import *
T1=('hy',0,0)
R.update({
'tourA':(G,[
 ('A0',[(0,'One app|from *Fajr*|until you *sleep*')],[('hy',0,0),('hw',1.1,0),('hm',2.0,0)],[(0,)+F1(300),(2.5,)+F1(300),(3.2,)+A],.1,G),
 ('A1',[(0,'Set your *city* once'),(2.6,'Your *prayer times*|are ready')],[('p2',0,.35),('p3',3.1,0)],[(0,1.4,195,600),(1.1,1.4,195,600),(1.8,)+A,(3.0,)+A,(3.7,1.6,140,560)],.4,G),
 ('A2',[(0,'Morning:|*Surah Yaseen*'),(3.4,'and your|*morning duas*')],[('hy',0,0),('d2',3.3,0)],[(0,)+A,(.4,)+A,(1.2,1.72,140,480),(3.1,1.72,140,480),(3.6,)+A],.15,G),
 ('A3',[(0,'Continue from|*the exact page*'),(4.0,'In colored|*Tajweed*')],[('h3',0,-.4)],[(0,1.6,195,230),(1.05,1.6,195,230),(1.9,)+A,(3.9,)+A,(4.7,1.66,195,208)],.35,Rd),
 ('A4',[(0,'Prayed *Dhuhr?*|One tap')],[('n1',0,.5)],[(0,)+A,(.9,)+A,(1.6,1.45,195,360)],.6,N),
 ('A5',[(0,'Feeling *anxious?*'),(1.6,'A dua with its *source*|and *meaning*')],[('d1',0,-.6)],[(0,)+A,(1.6,)+A,(2.3,1.66,195,340),(3.0,1.66,195,340),(4.6,1.66,195,520)],.2,V),
 ('A6',[(0,'After Maghrib|*Al-Waqiah*'),(2.3,'Before sleep|*Al-Mulk*')],[('hw',0,0),('hm',2.3,0)],[(0,)+A,(.7,1.72,140,480),(9,1.72,140,480)],.1,G),
 ('A7',[(0,'A few quiet minutes|of *tasbeeh*')],[('b7',0,0),('b8',1.55,0),('b9',2.95,0)],[(0,1.35,195,440),(5,1.55,195,440)],1.5,B),
 ('A8',[(0,'Every Sunday|*your week*')],[('h4',0,.2)],[(0,)+A,(9,)+A],.35,G),
 ('A9',[(0,'For *expecting mothers*|a space of their own')],[('m2',0,0),('m4c',1.7,.1)],[(0,1.3,195,430),(1.5,1.3,195,430),(2.2,1.3,195,330)],.3,P),
 ('A10',[(0,'In *Ramadan*'),(1.3,'*Suhoor, iftar*|and every fast')],[('r1',0,0),('r2',2.4,.3)],[(0,1.4,195,330),(2.0,1.4,195,330),(2.7,)+A],.2,G)]),
'tourB':(B,[
 ('B0',[(0,'How many|*Islamic apps*|do you have?'),(2.75,'You may only need|*one*')],[('hy',0,0),('q0',.75,0),('t0',1.4,.4),('d0',2.1,0),('m0',2.75,0)],[(0,)+F1(420),(2.3,)+F1(420),(3.1,)+A],.15,G),
 ('B1',[(0,'Full Quran|in colored *Tajweed*'),(2.9,'A daily *goal*'),(4.3,'Your last *5 readings*|saved')],[('q2',0,0),('q3',2.75,.1),('q1',4.3,.2)],[(0,)+A,(1.1,1.66,195,208),(2.4,1.66,195,208),(3.0,)+A,(5.1,)+A,(5.7,1.5,195,360)],.6,Rd),
 ('B2',[(0,'*Prayer times*|for your city'),(1.85,'*Qibla*'),(2.85,'Missed *(Qaza)* prayers'),(3.95,'How to pray|*step by step*')],[('n1',0,0),('n2',1.8,-.05),('n3',2.8,.75),('n2b',3.95,0)],[(0,)+A,(1.35,)+A,(1.85,1.5,195,290),(2.75,1.5,195,290),(3.25,)+A,(9,)+A],.45,N),
 ('B3',[(0,'For women:|*Rest Days*'),(1.8,'Alerts quiet|*streak safe*')],[('n4',0,0),('n5',1.75,0)],[(0,)+A,(.8,)+A,(1.4,1.4,195,540),(2.3,1.4,195,540),(3.0,1.5,195,400)],.3,N),
 ('B4',[(0,'Tasbeeh that|*feels real*'),(1.95,'*12* kinds of beads'),(3.5,'*8* sounds')],[('t0',0,.1),('b1',1.1,0),('b2',1.75,0),('b6',2.4,0),('b8',3.0,0),('t3',3.6,.95)],[(0,1.4,195,430),(3.4,1.5,195,430),(3.9,1.4,195,540)],1.9,B),
 ('B5',[(0,'Duas for *sleep, food*|*travel & worry*'),(3.4,'*99 Names* of Allah'),(5.1,'*Zakat* calculator')],[('d2b',0,0),('d3',1.05,0),('d4',3.3,0),('zk',5.1,0)],[(0,)+A,(9,)+A],.2,V),
 ('B6',[(0,'Expecting a *baby?*'),(1.65,'Follow *your week*'),(2.9,'Pack your|*hospital bag*'),(4.7,'Write *letters*|to your little one')],[('m0',0,0),('m2b',1.65,0),('m3b',2.85,.1),('m4c',4.6,.1)],[(0,1.35,195,330),(1.3,1.35,195,330),(1.9,)+A,(4.6,)+A,(5.3,1.4,195,330)],.35,P),
 ('B7',[(0,'In *Ramadan*'),(1.0,'*Suhoor, iftar*|& Fasting tracker')],[('r1',0,0),('r2',2.0,.3)],[(0,1.35,195,330),(1.5,1.35,195,330),(2.2,)+A],.25,G),
 ('B8',[(0,'*15* languages'),(1.45,'Your data stays|*on your phone*')],[('l2',0,0),('l1',.45,0),('l5',.95,0),('s6',1.5,0)],[(0,)+A,(1.4,)+A,(2.0,1.45,195,540)],.2,G)])})
_b=dict((b[0],b) for b in R['tourB'][1])
R['tourC']=(G,[
 ('C0',[(0,'Prayers. Quran.|Duas.|*One app?*'),(3.4,'What if one app|*remembered it all?*')],[('n1',0,0),('q0',1.04,0),('d0',2.22,0),('hy',3.4,0),('hm',4.5,0)],[(0,)+F1(420),(2.9,)+F1(420),(3.6,)+A],.15,G),
 ('C1',[(0,'*Home* changes|with your day'),(2.9,'Morning:|*Surah Yaseen*'),(4.9,'After Maghrib:|*Al-Waqiah*'),(6.9,'At night:|*Al-Mulk*')],[('hy',0,0),('hw',4.9,0),('hm',6.9,0)],[(0,)+A,(2.5,)+A,(3.2,1.72,140,480),(9,1.72,140,480)],.2,G),
 ('C2',[(0,'Your *streak*|grows every day'),(1.8,'Every Sunday:|your *whole week*')],[('h4',0,-.7)],[(0,1.6,230,330),(1.3,1.6,230,330),(2.1,)+A],.2,G),
 ('C3',[(0,'Full *Quran*|in colored *Tajweed*'),(2.55,'Opens on the|*exact page* you left')],[('q2',0,0)],[(0,)+A,(.9,1.66,195,208),(2.3,1.66,195,208),(3.1,)+A],.2,Rd),
 ('C4',[(0,'A daily *goal*:|minutes or pages'),(2.75,'Star your|*favourites*'),(4.25,'Your last *5 readings*|saved')],[('q3',0,0),('q4',2.75,0),('q4b',3.6,0),('q1',4.3,.2)],[(0,)+A,(1.0,)+A,(1.6,1.5,195,540),(2.6,1.45,195,470),(3.4,1.45,195,470),(4.0,)+A,(5.1,)+A,(5.7,1.5,195,360)],.6,Rd),
 ('C5',[(0,'*Tasbeeh* that|feels real'),(2.0,'*12* kinds of beads'),(3.4,'Each with|*its own scene*')],[('t0',0,.1),('b1',1.9,0),('b2',2.4,0),('b3',2.9,0),('b6',3.4,0),('b9',3.95,0),('b8',4.5,0)],[(0,1.4,195,430),(3.2,1.4,195,430),(4.0,)+A],.45,B),
 ('C6',[(0,'*8* sounds'),(2.6,'*Tasbeeh-e-Fatima*|or any zikr')],[('t3',0,.7),('t4',2.6,0),('t4b',3.7,0)],[(0,1.4,195,540),(2.3,1.4,195,540),(2.9,)+A],1.6,B),
 ('C7',[(0,'*Duas* for|every moment'),(1.65,'With the *source*|and the *meaning*')],[('d1',0,-.4)],[(0,)+A,(1.4,)+A,(2.0,1.66,195,340),(2.7,1.66,195,340),(3.9,1.66,195,520)],.3,V),
 ('C8',[(0,'*Morning & Evening*'),(1.15,'*Before sleep*'),(2.15,'*Duas for kids*'),(3.3,'*99 Names* of Allah')],[('d2',0,0),('d2b',1.1,0),('d4b',2.1,0),('d4',3.25,0)],[(0,)+A,(9,)+A],.3,V),
 ('C9',[(0,'An *ayah*|for every day'),(1.7,'*Good Deeds*|to tick'),(3.0,'*Zakat* calculator')],[('ay',0,0),('gd',1.65,0),('zk',3.0,0)],[(0,)+A,(9,)+A],.35,V),
 ('C10',[(0,'Set your *city* once'),(1.7,'*Prayer times*'),(2.75,'*Qibla*'),(3.5,'Missed *(Qaza)*|prayers')],[('p2',0,1.2),('n1',1.65,.9),('n2',2.75,-.05),('n3',3.5,.3)],[(0,1.3,195,560),(1.2,1.3,195,560),(1.75,)+A,(2.75,1.5,195,290),(3.4,1.5,195,290),(3.8,)+A],.4,N),
 ('C11',[(0,'New to prayer?|*Step by step* guide')],[('n2b',0,-.7)],[(0,)+A,(9,)+A],.1,N),
 _b['B3'],_b['B6'],_b['B7'],
 ('C15',[(0,'Now, *Settings*'),(1.55,'*15* languages'),(3.6,'Text as *big*|as you like')],[('s1',0,0),('l2',2.35,0),('l5',2.8,0),('l3',3.2,0),('s2',3.6,-.1)],[(0,)+A,(1.4,)+A,(1.8,1.3,195,430),(2.3,)+A,(3.5,)+A,(4.0,1.55,195,250)],.75,G),
 ('C16',[(0,'*Day & Night* theme|changes by itself'),(3.05,'Choose your|*reminders*')],[('s3',0,-.6),('s4b',3.05,-.2)],[(0,)+A,(2.9,)+A,(3.6,1.5,195,330)],.35,G),
 ('C17',[(0,'Every morning at 7:|an ayah on your *lock screen*')],[('s7',0,0)],[(0,)+A,(.3,)+A,(.9,1.5,195,270),(9,1.5,195,270)],.2,G),
 ('C18',[(0,'Correct the|*Islamic date*'),(1.65,'*Back up*|your progress'),(3.2,'Your data stays|*on your phone*')],[('s5',0,0),('s6',1.65,0)],[(0,1.5,195,430),(1.4,1.5,195,430),(1.9,1.45,195,330),(3.0,1.45,195,330),(3.6,1.45,195,560)],.3,G)])
R['ramadan']=(G,[
 ('r0',[(0,'Sehri kab khatam?|Iftar me *kitna waqt?*'),(3.1,'Baar baar|*poochna nahi*')],[('e2',0,0),('e1',1.5,0),('e2',3.1,.5),('e1',4.4,.5)],[(0,)+F1(330),(2.7,)+F1(330),(3.4,)+A],.1,G),
 ('r1',[(0,'*Ramadan* me Home|apne aap badle'),(3.9,'*Iftar* me kitna waqt,|saamne')],[('hy',0,0),('e1',1.3,0)],[(0,)+A,(3.4,)+A,(4.2,1.55,195,330)],.15,G),
 ('r2',[(0,'Raat me *Sehri* ka waqt'),(1.65,'Dono ke *Reminder* bhi')],[('e2',0,0),('ea',1.65,0)],[(0,1.55,195,330),(1.45,1.55,195,330),(2.0,1.5,195,500)],.35,G),
 ('r3',[(0,'Roza rakha?|*Ek tap*')],[('e3',0,.1)],[(0,1.55,195,330),(9,1.55,195,330)],.5,G),
 ('r4',[(0,'*Taraweeh, Namaz, Quran*|sab par tick')],[('e4',0,0)],[(0,)+A,(.7,)+A,(1.2,1.3,195,600),(9,1.3,195,600)],.9,V),
 ('r5',[(0,'Poore *30 din*|ka hisaab')],[('e5',0,-.1)],[(0,)+A,(9,)+A],.4,V),
 ('r6',[(0,'*30 paare*|apni raftaar se'),(2.4,'Aage ya peeche,|*sab pata*')],[('e6',0,0)],[(0,)+A,(1.6,)+A,(2.2,1.35,195,420),(9,1.35,195,420)],.15,Rd),
 ('r7',[(0,'*Iftar* ki dua'),(1.5,'Aakhri 10 raaton me|*Laylatul Qadr* ki dua')],[('e7',0,.1),('e7b',1.5,0)],[(0,)+A,(2.4,)+A,(3.1,1.45,195,430)],.4,G),
 ('r8',[(0,'Chhoote *rozon* ka'),(1.55,'aur *Zakat* ka hisaab')],[('e8',0,0),('zk',1.55,0)],[(0,1.35,195,560),(1.3,1.35,195,560),(1.8,)+A],.3,V),
 ('r9',[(0,'Aur phir...|*Eid Mubarak!*'),(2.1,'*Takbeer* ke saath|Home bhi Eid manaye')],[('e9',0,0),('e9b',3.9,0)],[(0,)+A,(.3,)+A,(1.0,1.55,195,330),(3.3,1.55,195,330),(4.2,)+A],.5,G)])
R['jumuah']=(G,[
 ('j0',[(0,'Jumme ko|*Surah Al-Kahf*|bhool jaate hain?')],[('hy',0,0),('f1',1.4,0)],[(0,)+F1(480),(2.4,)+F1(480),(3.1,)+A],.45,G),
 ('j1',[(0,'*Jumme* ke din Home|apne aap badle')],[('hy',0,.3),('f1',1.5,.3)],[(0,)+A,(9,)+A],.3,G),
 ('j2',[(0,'*Al-Kahf* sabse aage'),(1.6,'Dabaiye aur|*padhna shuru*')],[('f2',0,-1.3)],[(0,1.72,140,484),(1.75,1.72,140,484),(2.4,)+A,(4.0,1.3,195,440)],1.3,Rd),
 ('j3',[(0,'Jumme ka *apna page*'),(1.45,'*Ghusl*, achche kapde,|jaldi masjid')],[('f3',0,-.1)],[(0,1.4,195,300),(.55,1.4,195,300),(1.1,)+A,(3.0,)+A,(3.6,1.45,195,660)],.35,V),
 ('j4',[(0,'*Durood Shareef*|padhiye'),(1.6,'Ginti *Tasbeeh* par')],[('f4',0,0)],[(0,)+A,(2.0,)+A,(2.7,1.35,195,440)],1.0,B),
 ('j5',[(0,'*Jumma* ka waqt|aapke sheher ka')],[('f5',0,0)],[(0,)+A,(.5,)+A,(1.2,1.72,140,640),(9,1.72,140,640)],.45,N),
 ('j6',[(0,'Subah *Kahf* ka|Reminder'),(2.0,'Maghrib se *1 ghanta pehle*:|dua ki qabooliyat ki ghadi')],[('f6',0,0),('f7',2.6,0)],[(0,)+A,(.3,)+A,(.9,1.5,195,520),(2.4,1.5,195,520),(3.1,1.45,195,330)],.5,V)])
for _n,_x in(('ramadan',.45),('jumuah',.5)):R[_n]=(R[_n][0],[b[:4]+(b[4]+_x,)+b[5:] for b in R[_n][1]])
R['ramE']=(G,[
 ('R0',[(0,'How long|*until iftar?*'),(1.45,'We ask it|*all day long*')],[('e1',0,0),('e2',1.9,0)],[(0,)+F1(330),(1.1,)+F1(330),(1.8,)+A,(3.4,1.3,195,330)],0,G),
 ('RA',[(0,'2 weeks before:|*get ready*')],[('ga',0,-.1)],[(0,)+A,(9,1.15,195,422)],0,V),
 ('R1',[(0,'*Ramadan* begins:|Home changes'),(2.75,'Counts down|to *iftar*')],[('hy',0,0),('e1',1.0,0),('e4',3.6,0)],[(0,)+A,(1.4,)+A,(2.6,1.55,195,330),(3.9,1.55,195,330),(4.7,)+A],0,G),
 ('R2',[(0,'At night:|time to *suhoor*'),(2.1,'*Reminders*|for both')],[('e2',0,0),('ea',2.1,0)],[(0,1.3,195,330),(1.8,1.6,195,330),(2.5,1.35,195,500),(3.9,1.55,195,500)],0,G),
 ('R3',[(0,'Fasting today?|*One tap*')],[('e3',0,-.35)],[(0,1.4,195,330),(1.9,1.6,195,330)],0,G),
 ('R4',[(0,'*Taraweeh, prayers,|Quran:* tick as you go')],[('e4',0,.75)],[(0,)+A,(.5,)+A,(1.2,1.3,195,600),(3.4,1.42,195,600)],0,V),
 ('R5',[(0,'All *30 days*|in one tracker')],[('e5',0,-.1)],[(0,)+A,(1.9,)+A,(3.7,1.25,195,520)],0,V),
 ('R6',[(0,'*30 paras*|at your own pace'),(2.5,'Ahead or behind?|*You always know*')],[('e6',0,0)],[(0,)+A,(1.5,)+A,(2.4,1.3,195,400),(4.8,1.45,195,330)],0,Rd),
 ('R7',[(0,'Dua *at iftar*'),(1.85,'In the last 10 nights:|dua for *Laylatul Qadr*')],[('e7',0,.1),('e7b',2.0,0)],[(0,)+A,(1.8,1.25,195,430),(2.8,)+A,(3.7,1.4,195,430),(5.4,1.5,195,430)],0,G),
 ('R8',[(0,'Missed a fast?|*Keep count*'),(2.6,'And your|*Zakat*, worked out')],[('e8',0,-.7),('gz',2.6,0)],[(0,1.2,195,560),(2.3,1.42,195,560),(3.0,)+A,(4.4,1.12,195,460)],0,V),
 ('RC',[(0,'Works *without internet*')],[('f2',0,-.1)],[(0,)+A,(9,1.3,195,440)],0,Rd),
 ('RB',[(0,'Share your month|*as a picture*')],[('gb',0,0)],[(0,)+A,(1.6,1.1,195,500),(3.8,1.35,195,540)],0,G),
 ('R9',[(0,'And then...|*Eid Mubarak!*')],[('e9',0,0),('e9b',2.0,0)],[(0,)+A,(.9,1.5,195,330),(2.4,1.6,195,330),(3.8,)+A],.35,G)])
R['jumE']=(G,[
 ('J0',[(0,'Friday again:|forgot *Surah Al-Kahf?*'),(2.75,'It happens|*so easily*')],[('hy',0,0),('f1',2.3,0)],[(0,)+F1(480),(2.0,)+F1(480),(2.75,)+A,(4.2,1.12,195,422)],0,G),
 ('J1',[(0,"On *Jumu'ah*|Home changes itself"),(2.9,'Al-Kahf,|*right in front*')],[('hy',0,.9),('f1',1.3,0)],[(0,)+A,(2.4,)+A,(3.4,1.6,140,484),(4.9,1.72,140,484)],0,G),
 ('J2',[(0,"One tap and|*you're reading*")],[('f2',0,-.1)],[(0,1.72,140,484),(.6,1.72,140,484),(1.3,)+A,(2.4,1.3,195,440)],.25,Rd),
 ('J3',[(0,'A page *just for Friday*'),(2.3,'*Sunnahs* of the day'),(3.9,'Best clothes,|*early to the masjid*')],[('f3',0,0)],[(0,1.4,195,300),(.55,1.4,195,300),(1.2,)+A,(3.4,)+A,(4.4,1.35,195,640),(7.2,1.5,195,680)],0,V),
 ('J4',[(0,'Send your *salawat*'),(2.9,'The beads|*keep count*')],[('f7',0,0),('f4',1.9,0)],[(0,1.15,195,200),(1.8,1.35,195,120),(2.6,)+A,(5.2,1.35,195,440)],.35,B),
 ('J5',[(0,"When *Jumu'ah* begins|in your city")],[('f5',0,0)],[(0,1.3,150,560),(2.3,1.72,140,640)],0,N),
 ('J6',[(0,'Morning reminder:|*Surah Al-Kahf*'),(2.7,'An hour|*before Maghrib*'),(5.0,'The hour when|*duas are accepted*')],[('f6',0,0),('f1',2.7,.4),('f7',4.9,0)],[(0,1.2,195,520),(2.4,1.6,195,520),(3.1,)+A,(4.7,1.15,195,422),(5.4,1.3,195,330),(8.0,1.55,195,330)],0,V),
 ('J7',[(0,'Works|*without internet*')],[('gc',0,0)],[(0,)+A,(3.8,1.12,195,422)],.35,G)])
_c0=c6.cam;LIVE=[False]
def _cam(k,t):
    # never quite still: a very slow, even push in, so nothing on the screen ever stands
    c=_c0(k,t);return (c[0]*(1+.014*t),c[1],c[2]+3*t) if LIVE[0] else c
c6.cam=_cam
# seven parts, as a thin line at the top that fills up: shows how much is still to come
PARTS=[0,3,5,7,10,13,15,19]
class Tour(Reel):
    def __init__(s,name):
        super().__init__(name);s.name=name;LIVE[0]=name in('ramE','jumE');s.gr=[ground(*p[0][5]) for p in s.pl]
        w=s.pl[0][0][1][0][1].split('|');s.s0=s.caps[0][1][1] if len(s.caps[0])>1 else s.s0
        if len(s.caps[0])>1:s.caps[0][1]=(s.caps[0][1][0],None);s.s0=text(s.pl[0][0][1][1][1],68,960,18)
    def draw(s,t):
        tt=min(t,s.te-.001);k=max(i for i,p in enumerate(s.pl) if p[1]<=tt+1e-6);q=tt-s.pl[k][1];s.bg=s.gr[k]
        if k and q<.45 and s.pl[k][0][5]!=s.pl[k-1][0][5]:a=ease(q/.45);s.bg=cv2.addWeighted(s.gr[k],a,s.gr[k-1],1-a,0)
        f=super().draw(t)
        if s.name=='tourC' and t<s.te:
            T=[s.pl[i][1] if i<len(s.pl) else s.te for i in PARTS];x0,x1,g=64,1016,12;w=(x1-x0-6*g)/7
            for i in range(7):
                a=x0+i*(w+g);p=min(1,max(0,(t-T[i])/(T[i+1]-T[i])));cv2.line(f,(int(a),146),(int(a+w),146),tuple(int(c*.35+140*.35) for c in (255,240,210)),7,cv2.LINE_AA)
                if p>0:cv2.line(f,(int(a),146),(int(a+w*p),146),(246,214,138),7,cv2.LINE_AA)
        return f
c6.Reel=Tour
if __name__=='__main__':
    for n in sys.argv[2].split(','):(c6.stills if sys.argv[1]=='s' else c6.video)(n)
